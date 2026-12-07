// WaekNaew: serves the site (index.html) AND the sync backend, in one Cloudflare Worker + Durable Object
// Routes: GET /api/config, POST /api/config (admin), POST /api/auth, GET /api/live (WebSocket)

const CHUNK = 100 * 1024; // Durable Object values are limited in size, so config is stored in chunks
const enc = new TextEncoder();

function cors(req, env) {
  const allow = (env.ALLOWED_ORIGIN || "*").trim();
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}
const json = (data, status, h) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...h } });

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function makeToken(env) {
  const exp = Date.now() + 12 * 3600 * 1000;
  return exp + "." + (await hmac(env.ADMIN_PASSWORD, "wn:" + exp));
}
async function checkToken(env, req) {
  const t = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const [exp, sig] = t.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEq(sig, await hmac(env.ADMIN_PASSWORD, "wn:" + exp));
}

export default {
  async fetch(req, env) {
    const h = cors(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);
    // everything that is not /api/* is the website itself (index.html)
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    if (!env.ADMIN_PASSWORD) return json({ error: "ADMIN_PASSWORD is not set" }, 500, h);
    const room = env.ROOM.get(env.ROOM.idFromName("main"));

    if (url.pathname === "/api/auth" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const pw = String(body.password || "");
      if (!safeEq(await hmac("pw", pw), await hmac("pw", env.ADMIN_PASSWORD)))
        return json({ error: "รหัสผ่านไม่ถูกต้อง" }, 401, h);
      return json({ token: await makeToken(env) }, 200, h);
    }
    if (url.pathname === "/api/config" && req.method === "GET") {
      const r = await room.fetch("https://do/get");
      return new Response(r.body, { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...h } });
    }
    if (url.pathname === "/api/config" && req.method === "POST") {
      if (!(await checkToken(env, req))) return json({ error: "unauthorized" }, 401, h);
      const text = await req.text();
      if (text.length > 8 * 1024 * 1024) return json({ error: "too large" }, 413, h);
      try { JSON.parse(text); } catch { return json({ error: "bad json" }, 400, h); }
      await room.fetch("https://do/put", { method: "POST", body: text });
      return json({ ok: true }, 200, h);
    }
    if (url.pathname === "/api/live") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected websocket", { status: 426, headers: h });
      return room.fetch("https://do/live", req);
    }
    return json({ error: "not found" }, 404, h);
  },
};

export class Room {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/get") {
      const n = (await this.state.storage.get("n")) || 0;
      if (!n) return new Response('{"config":null}');
      let s = "";
      for (let i = 0; i < n; i++) s += (await this.state.storage.get("c" + i)) || "";
      return new Response('{"config":' + s + "}");
    }
    if (url.pathname === "/put") {
      const text = await req.text();
      const old = (await this.state.storage.get("n")) || 0;
      const n = Math.ceil(text.length / CHUNK);
      for (let i = 0; i < n; i++) await this.state.storage.put("c" + i, text.slice(i * CHUNK, (i + 1) * CHUNK));
      await this.state.storage.put("n", n);
      for (let i = n; i < old; i++) await this.state.storage.delete("c" + i);
      const msg = JSON.stringify({ type: "config-updated", t: Date.now() });
      for (const ws of this.state.getWebSockets()) { try { ws.send(msg); } catch {} }
      return new Response("ok");
    }
    if (url.pathname === "/live") {
      const pair = new WebSocketPair();
      this.state.acceptWebSocket(pair[1]);
      pair[1].send(JSON.stringify({ type: "ready" }));
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response("not found", { status: 404 });
  }
  webSocketMessage(ws, msg) { if (msg === "ping") ws.send("pong"); }
  webSocketClose(ws) { try { ws.close(); } catch {} }
}
