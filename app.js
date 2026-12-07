const KEY="wn_cfg_v2";
/* โหมดโฮสต์: บนเว็บจริง (GitHub Pages) หลังบ้านถูกปิด เนื้อหามาจาก config.json ใน repo */
const API=(window.WN_API||"").replace(/\/+$/,"");
const IS_LOCAL=location.protocol==="file:"||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const ICONS={home:"M3 11l9-8 9 8M5 10v10h14V10",download:"M12 3v12m0 0l-4-4m4 4l4-4M4 20h16",users:"M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14c2.2.7 3.5 2.7 3.5 6",star:"M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.500 6.6 19.500l1.2-6L3.300 9.300l6.100-.7z",link:"M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",shield:"M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z",settings:"M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M14 4v4M8 10v4M16 16v4"};
const DEF={name:"WaekNaew",logo:"assets/logo.png",sound:"",video:"assets/hero.mp4",accent:"#e11d2e",bg:"#0c0c0d",ink:"#f5eeee",invite:"https://discord.gg/YOUR_INVITE",clientId:"",redirect:"",ann:"",music:"assets/default-music.mp3",musicName:"Niagara Falls",musicArtist:"The Weeknd",cats:[
{id:"home",kind:"home",label:"หน้าหลัก",icon:"home",title:"ยินดีต้อนรับ\nสมาชิก WaekNaew ทุกท่าน",desc:"โปรเจคของพวกผม เป็น\nProject Minecraft Roleplay",foot:"ขอขอบคุณที่สนับสนุนพวกเรา\nWaekNaew Project",items:[]},
{id:"download",kind:"list",label:"ดาวน์โหลด",icon:"download",title:"ดาวน์โหลด Luncher",desc:"ดาวน์โหลด WaekNaew Luncher เวอร์ชันล่าสุด",items:[{t:"WaekNaew Luncher",d:"เวอร์ชัน 1.0 สำหรับ Windows",btn:"ดาวน์โหลด",url:""},{t:"คู่มือติดตั้ง Luncher",d:"วิธีติดตั้งทีละขั้น",btn:"อ่านคู่มือ",url:""}]},
{id:"partner",kind:"list",label:"พาสเนอร์",icon:"users",title:"พาสเนอร์",desc:"ทีมและเพื่อนที่ร่วมสร้างโปรเจกต์ไปกับเรา",items:[{t:"Partner 1",d:"ใส่รายละเอียดพาร์ทเนอร์",btn:"",url:""},{t:"Partner 2",d:"ใส่รายละเอียดพาร์ทเนอร์",btn:"",url:""}]},
{id:"project-ss",kind:"list",label:"Project SS",icon:"star",title:"Project SS",desc:"ภาพรวมและความคืบหน้าของ Project SS",items:[{t:"ตอนที่ 1: จุดเริ่มต้น",d:"เรื่องราวแรกของ Project SS",body:"ใส่เนื้อเรื่องที่นี่ ขึ้นบรรทัดใหม่ได้\n\nเพิ่มรูปประกอบได้จากหลังบ้าน",imgs:[],btn:"",url:""},{t:"ตอนที่ 2: การเดินทาง",d:"เรื่องราวต่อจากตอนแรก",body:"ใส่เนื้อเรื่องที่นี่",imgs:[],btn:"",url:""}]},
{id:"discord",kind:"discord",label:"Discord",icon:"link",title:"WaekNaew Discord",desc:"เข้าร่วมเซิร์ฟเวอร์เพื่อคุยกับทีม รับข่าวสาร และขอความช่วยเหลือ",items:[]}]};
let cfg=JSON.parse(JSON.stringify(DEF));
try{const s=IS_LOCAL&&localStorage.getItem(KEY);if(s)cfg=Object.assign(cfg,JSON.parse(s))}catch(e){}
const PK_=["music","logo","video"];
function pack(c){c=Object.assign({},c);PK_.forEach(k=>{if(c[k]&&c[k]===DEF[k])c[k]="@def"});return c}
function unpack(c){PK_.forEach(k=>{if(c[k]==="@def")c[k]=DEF[k]});return c}
const norm=c=>{c.cats=(Array.isArray(c.cats)?c.cats:[]).filter(x=>x&&x.id).map(x=>{x=Object.assign({items:[]},x);if(x.id==="discord"&&x.label==="ดิสคอส")x.label="Discord";return x});if(!c.cats.some(x=>x.kind==="home"))c.cats.unshift(JSON.parse(JSON.stringify(DEF.cats[0])));return c};
norm(unpack(cfg));
const $=id=>document.getElementById(id);
function el(t,p,...k){const e=document.createElement(t);for(const a in p||{}){const v=p[a];if(v==null)continue;if(a.startsWith("on"))e[a]=v;else if(a==="text")e.textContent=v;else e.setAttribute(a,v)}k.flat().forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e}
let remoteEnabled=false,remoteChecked=false,syncToken="",syncSocket=null,syncRetry=0,remoteSaveTimer=0;
function queueRemoteConfig(){/* ไม่ส่งอัตโนมัติ: ต้องกดปุ่ม "เซฟ" ในหลังบ้านเท่านั้น */}
async function pushRemoteConfig(){if(!remoteEnabled||!syncToken)return;try{const r=await fetch(API+"/api/config",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+syncToken},body:JSON.stringify(pack(cfg))});if(!r.ok)throw new Error("HTTP "+r.status);const e=$("sv");if(e)e.textContent="บันทึกแล้ว · Realtime ซิงก์สำเร็จ";return true}catch(e){const n=$("sv");if(n)n.textContent="บันทึกในเครื่องแล้ว · ซิงก์ออนไลน์ไม่สำเร็จ";console.warn("Remote sync failed",e);return false}}
function save(){try{const data=JSON.stringify(pack(cfg));localStorage.setItem(KEY,data);if(bc)bc.postMessage({type:"config",value:data});queueRemoteConfig();return true}catch(e){say("บันทึกไม่ได้ ไฟล์อาจใหญ่เกินไป");return false}}
let tt;function say(m){const t=$("toast");t.replaceChildren(el("span",{class:"ds"},el("i",{style:"background:#ff5f57"}),el("i",{style:"background:#febc2e"}),el("i",{style:"background:#ff9f0a"})),el("span",{text:m}));t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),3200);beep()}
const DCP="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.4-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z";
function svg(k){return k==="discord"?'<svg class="f" viewBox="0 0 24 24"><path d="'+DCP+'"/></svg>':'<svg viewBox="0 0 24 24"><path d="'+(ICONS[k]||ICONS.grid)+'"/></svg>'}
const dcTile=()=>{const t=el("div",{class:"tile",style:"background:#5865f2"});t.innerHTML=svg("discord");return t};
const safe=u=>{const v=String(u||"").trim();if(!v)return "";if(v[0]==="#")return v;try{const p=new URL(v,location.href);return p.protocol==="http:"||p.protocol==="https:"?v:""}catch(e){return ""}};
const PRK="wn_pref";let pref={click:1,notif:1,fx:1};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PRK)||"{}"))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PRK,JSON.stringify(pref))}catch(e){}};
let refreshFx=()=>{};const applyFx=()=>{document.documentElement.classList.toggle("nofx",!pref.fx);refreshFx()};applyFx();
function ping(f){if((f||pref.click)&&cfg.sound){try{new Audio(cfg.sound).play().catch(()=>{})}catch(e){}}}
function beep(){if(!pref.notif)return;try{const C=window.AudioContext||window.webkitAudioContext;ctx=ctx||new C();ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type="sine";o.frequency.setValueAtTime(880,t);o.frequency.setValueAtTime(1175,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.3)}catch(e){}}

const isAv=c=>c.avatar!==undefined?c.avatar:c.id==="partner";
function av(c,it){if(it.img)return el("img",{class:"av",src:it.img,alt:it.t||""});return isAv(c)?el("div",{class:"av",text:(it.t||"?").trim().charAt(0).toUpperCase()}):null}
const isDt=c=>c.detail!==undefined?c.detail:c.id==="project-ss";
/* Music player */
let au=null,curSrc="",ctx=null,gn=null,mini=innerWidth<600,userPaused=false,pl={},vol=0.6;
try{const v=parseFloat(localStorage.getItem("wn_vol"));if(v>=0&&v<=1)vol=v}catch(e){}
const PI={play:"M8 5v14l11-7z",pause:"M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",vd:"M4 9v6h4l5 4V5L8 9zM16 12h5",vu:"M4 9v6h4l5 4V5L8 9zM16 12h5M18.5 9.5v5",wave:"M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2",prev:"M7 5v14M19 5v14l-10-7z",next:"M17 5v14M5 5v14l10-7z"};
const si=k=>{const s=el("span");s.innerHTML='<svg viewBox="0 0 24 24"><path d="'+PI[k]+'"/></svg>';return s.firstChild};
const fm=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
function upd(){if(!au)return;if(pl.fab)pl.fab.classList.toggle("on",!au.paused);if(!pl.fill)return;const d=au.duration||0,c=au.currentTime||0;pl.fill.style.width=d?(c/d*100)+"%":"0%";pl.tl.textContent=fm(c);pl.tr.textContent=d?"-"+fm(d-c):"-:--";pl.pp.replaceChildren(si(au.paused?"play":"pause"));pl.vp.textContent="เสียง "+Math.round(vol*100)+"%"}
function setVol(v){vol=Math.max(0,Math.min(1,Math.round(v*10)/10));if(au){try{au.volume=gn?1:vol}catch(e){}}if(gn)gn.gain.value=vol;try{localStorage.setItem("wn_vol",vol)}catch(e){}upd()}
function toggle(){if(!au)return;if(au.paused){userPaused=false;if(ctx)ctx.resume();au.play().catch(()=>say("เล่นเพลงไม่ได้"))}else{userPaused=true;au.pause()}}
let tr=[],ti=0,defSrc=null;const uc={};
let idb=null;
const DB=()=>idb||(idb=new Promise((ok,no)=>{const q=indexedDB.open("wn_songs",1);q.onupgradeneeded=()=>q.result.createObjectStore("s",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
const dbDo=(m,f)=>DB().then(d=>new Promise((ok,no)=>{const t=d.transaction("s",m),r=f(t.objectStore("s"));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)}));
const getSongs=async()=>{try{return ((await dbDo("readonly",s=>s.getAll()))||[]).sort((a,b)=>a.t-b.t)}catch(e){return[]}};
async function refreshTracks(){
  const up=await getSongs(),ids=new Set(up.map(x=>x.id));
  for(const k in uc)if(!ids.has(k)){URL.revokeObjectURL(uc[k]);delete uc[k]}
  const cur=tr[ti]&&tr[ti].id,was=!!au&&!au.paused;
  tr=[];if(defSrc)tr.push({id:"def",src:defSrc});
  up.forEach(x=>{uc[x.id]=uc[x.id]||URL.createObjectURL(x.blob);tr.push({id:x.id,n:x.n,src:uc[x.id]})});
  const k=tr.findIndex(t=>t.id===cur);
  if(k>=0&&tr[k].src===curSrc){ti=k;renderPlayer()}else setTrack(k>=0?k:0,was)}
function setTrack(i,play){
  if(au){try{au.pause()}catch(e){}au.onplay=au.onpause=au.ontimeupdate=au.onloadedmetadata=au.onended=null}
  gn=null;if(!tr.length){au=null;curSrc="";renderPlayer();return}
  ti=(i+tr.length)%tr.length;const s=curSrc=tr[ti].src;
  au=new Audio();au.preload="none";
  if(/^(data|blob):/.test(s)){try{const C=window.AudioContext||window.webkitAudioContext;ctx=ctx||new C();gn=ctx.createGain();ctx.createMediaElementSource(au).connect(gn).connect(ctx.destination)}catch(e){gn=null}}
  au.src=s;setVol(vol);
  au.onplay=au.onpause=au.ontimeupdate=au.onloadedmetadata=upd;
  au.onended=()=>{if(tr.length>1)setTrack(ti+1,true);else{au.currentTime=0;au.play().catch(()=>{})}};
  if(play){if(ctx)ctx.resume();au.play().catch(()=>{})}
  renderPlayer()}
function renderPlayer(){const d=cfg.music||cfg.musicUrl||"";if(d!==defSrc){defSrc=d;refreshTracks();return}
  const m=$("mp");if(!au||!tr.length){m.hidden=true;return}
  m.hidden=false;m.className="mp "+(cfg.mpos==="l"?"l":"r");pl={};
  if(mini){const f=el("button",{class:"fab","aria-label":"เปิดเพลเยอร์",onclick:()=>{mini=false;renderPlayer()}},si("wave"));pl.fab=f;m.replaceChildren(f);upd();return}
  const t=tr[ti],multi=tr.length>1,df=t.id==="def";
  const bar=el("div",{class:"bar",onclick:e=>{const r=bar.getBoundingClientRect();if(au.duration)au.currentTime=au.duration*Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))}},pl.fill=el("i"));
  pl.tl=el("span");pl.tr=el("span");pl.vp=el("div",{class:"vp"});pl.pp=el("button",{class:"pp","aria-label":"เปิดหรือปิดเพลง",onclick:toggle});
  const nb=(k,l,n)=>el("button",{"aria-label":l,onclick:()=>{userPaused=false;setTrack(ti+n,true)}},si(k));
  m.replaceChildren(el("div",{class:"cd2"},el("div",{class:"top"},el("b",{text:df?(cfg.musicName||"เพลงประกอบเว็บ"):t.n}),el("span",{class:"ar",text:df?(cfg.musicArtist||cfg.name):cfg.name}),el("button",{class:"min","aria-label":"ย่อเพลเยอร์",onclick:()=>{mini=true;renderPlayer()}},si("wave"))),bar,el("div",{class:"tm"},pl.tl,pl.tr),el("div",{class:"cs",style:multi?"gap:16px":null},multi?nb("prev","เพลงก่อนหน้า",-1):null,el("button",{"aria-label":"ลดเสียง",onclick:()=>setVol(vol-.1)},si("vd")),pl.pp,el("button",{"aria-label":"เพิ่มเสียง",onclick:()=>setVol(vol+.1)},si("vu")),multi?nb("next","เพลงถัดไป",1):null),pl.vp));
  upd()}
let firstTap=true;
document.addEventListener("pointerdown",e=>{if(!firstTap||!au)return;if(e.target.closest("#adm,#pwm"))return;firstTap=false;if(e.target.closest("#mp"))return;if(cfg.musicAuto!==false&&au.paused&&!userPaused){if(ctx)ctx.resume();au.play().catch(()=>{})}});
function openDt(it){ping();const o=$("dt"),P=el("div",{class:"pn"});
  P.append(el("div",{class:"ph"},el("b",{text:it.t}),el("button",{class:"btn",text:"ปิด",onclick:closeDt})));
  const tx=it.body||it.d;if(tx)P.append(el("p",{class:"bd",text:tx}));
  if((it.imgs||[]).length)P.append(el("div",{class:"gal"},it.imgs.map(s=>el("img",{src:s,alt:it.t||""}))));
  o.replaceChildren(P);o.hidden=false;o.scrollTop=0}
function closeDt(){$("dt").hidden=true}
function cardEl(c,it){const dt=isDt(c),cv=dt?(it.imgs||[])[0]:null;
  const k=el("div",{class:"card"+(dt?" k":""),tabindex:dt?"0":null,role:dt?"button":null},cv?el("img",{class:"cv",src:cv,alt:""}):av(c,it),el("h3",{text:it.t}),el("p",{text:it.d}),
    it.btn?el("a",{class:"btn",href:safe(it.url)||"#"+c.id,target:it.url?"_blank":null,rel:"noopener",onclick:e=>e.stopPropagation(),text:it.btn}):null,
    dt?el("span",{class:"more",text:"อ่านเรื่องราว"}):null);
  if(dt){k.onclick=()=>openDt(it);k.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openDt(it)}}}
  return k}
function gal(it,c){const w=el("div"),r=el("div",{class:"row"});
  w.append(el("p",{class:"note",text:"รูปภาพประกอบ ("+(it.imgs||[]).length+" รูป รูปแรกใช้เป็นภาพปกการ์ด)"}));
  (it.imgs||[]).forEach((s,k)=>r.append(el("div",{},el("img",{class:"pv",src:s,alt:""}),B("ลบ",()=>{it.imgs.splice(k,1);openCat=c.id;commit();drawAdmin()},"d"))));
  w.append(r,U("เพิ่มรูปประกอบ","image/*",v=>{it.imgs=it.imgs||[];if(v)it.imgs.push(v);else it.imgs.pop()}));return w}
const SET={id:"settings",kind:"settings",label:"ตั้งค่า",icon:"settings",title:"ตั้งค่า",desc:"ปรับเสียงและเอฟเฟกต์ของเว็บ (จำค่าไว้ในเบราว์เซอร์นี้)"};
const ALLC=()=>[...cfg.cats,SET];
function setEl(){return el("div",{class:"card w"},[["click","เสียงกดปุ่ม","เล่นเสียงเมื่อกดปุ่มหรือแท็บ"],["notif","เสียงแจ้งเตือน","เล่นเสียงเมื่อมีการแจ้งเตือน"],["fx","เอฟเฟกต์","อนิเมชันและแสงพื้นหลัง"]].map(([k,t,d])=>{const i=el("input",{type:"checkbox",role:"switch","aria-label":t});i.checked=!!pref[k];i.onchange=()=>{pref[k]=i.checked?1:0;savePref();applyFx();if(k==="notif"&&pref.notif)beep();if(k==="click"&&pref.click)ping()};return el("label",{class:"tg"},el("span",{class:"tx"},el("b",{text:t}),el("small",{text:d})),i)}))}
const lines=t=>String(t||"").split("\n");
function searchEl(){
  const inp=el("input",{type:"search",placeholder:"ค้นหาโปรเจค ดาวน์โหลด…","aria-label":"ค้นหา",autocomplete:"off"}),res=el("div",{class:"sr",hidden:""}),ic=el("span");
  ic.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/></svg>';
  res.onpointerdown=e=>e.preventDefault();inp.onblur=()=>{res.hidden=true};
  inp.oninput=()=>{const q=inp.value.trim().toLowerCase();if(!q){res.hidden=true;return}
    const hits=[];cfg.cats.forEach(c=>{if(c.kind==="home")return;if((c.label||"").toLowerCase().includes(q))hits.push({c,t:c.label,s:"หมวดหมู่"});(c.items||[]).forEach(it=>{if([it.t,it.d,it.body].join(" ").toLowerCase().includes(q))hits.push({c,it,t:it.t,s:c.label})})});
    res.replaceChildren(...(hits.length?hits.slice(0,6).map(h=>el("button",{type:"button",onclick:()=>{res.hidden=true;inp.value="";if(h.it&&isDt(h.c))openDt(h.it);else location.hash=h.c.id}},h.t,el("small",{text:h.s}))):[el("div",{class:"note",style:"padding:14px 18px;margin:0",text:"ไม่พบผลลัพธ์"})]));res.hidden=false};
  return el("div",{class:"sb"},res,el("label",{},ic.firstChild,inp))}
let hv=null,hvS="";
function homeEl(c){
  const bg=el("div",{class:"hbg"});if(cfg.hero)bg.style.backgroundImage='url("'+cfg.hero+'")';
  if(cfg.video){if(!hv||hvS!==cfg.video){hv=el("video",{class:"hv","aria-hidden":"true",loop:"",preload:"metadata"});hv.muted=true;hv.setAttribute("muted","");hv.setAttribute("playsinline","");hv.src=hvS=cfg.video}
    bg.append(hv);if(!matchMedia("(prefers-reduced-motion:reduce)").matches){const v=hv,go=()=>v.play().catch(()=>{});v.oncanplay=go;go()}}
  const [f1,...f2]=lines(c.foot),ok=id=>cfg.cats.some(x=>x.id===id&&x.kind!=="home");
  const btns=[[c.b1===undefined?"เข้าดูโปรเจค":c.b1,c.b1t||"project-ss","fill"],[c.b2===undefined?"ดาวน์โหลด":c.b2,c.b2t||"download",""]].filter(([l,t])=>l&&ok(t)).map(([l,t,k])=>el("a",{class:"btn "+k,href:"#"+t,text:l}));
  const parts=[
    el("div",{class:"hl"},cfg.logo?el("img",{class:"hlogo",src:cfg.logo,alt:cfg.name}):el("div",{class:"hlogo-t",text:cfg.name})),
    el("div",{class:"hk",text:cfg.name+" Project"}),
    el("h1",{class:"ht",text:c.title}),
    c.desc?el("p",{class:"hp"},el("span",{class:"hp1",text:lines(c.desc).join(" ")})):null,
    btns.length?el("div",{class:"hb"},btns):null,
    searchEl(),
    c.foot?el("div",{class:"hd"}):null,
    c.foot?el("p",{class:"hf"},el("span",{text:f1}),f2.length?el("strong",{text:f2.join(" ")}):null):null
  ].filter(Boolean);
  parts.forEach((n,i)=>n.style.setProperty("--n",i));
  return el("div",{class:"hero"},bg,el("div",{class:"hc"},parts))}
const selIdx={};
function showEl(c){
  const root=el("div",{class:"sw"});
  if(!c.items.length){root.append(el("p",{text:"ยังไม่มีโปรเจค เพิ่มได้ในหลังบ้าน"}));return root}
  let cur=Math.min(selIdx[c.id]||0,c.items.length-1);
  const tt=el("h1",{class:"st"}),ds=el("p",{class:"sd"}),go=el("button",{class:"btn fill go",type:"button",onclick:()=>openDt(c.items[cur])},si("play"),"เข้าดูโปรเจค");
  const hero=el("div",{class:"sh"},el("div",{class:"sk",text:c.title}),tt,ds,go);
  const rail=el("div",{class:"rail"});
  const show=()=>{const it=c.items[cur];tt.textContent=it.t;ds.textContent=it.d||"";hero.classList.remove("re");void hero.offsetWidth;hero.classList.add("re");[...rail.children].forEach((n,k)=>n.classList.toggle("on",k===cur))};
  c.items.forEach((it,i)=>{const cv=(it.imgs||[])[0]||it.img;
    const th=el("button",{class:"th",type:"button"},cv?el("img",{src:cv,alt:""}):null,el("span",{text:it.t}));
    th.onclick=()=>{if(cur===i){openDt(it);return}cur=i;selIdx[c.id]=i;show();th.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"})};
    rail.append(th)});
  show();hero.classList.remove("re");
  root.append(hero,el("div",{class:"sl",text:c.title+" ทั้งหมด"}),rail);return root}
function sec(c){
  const s=el("section",{id:c.id});
  if(c.kind==="home"){s.append(homeEl(c));return s}
  if(c.kind==="settings"){s.append(el("h2",{text:c.title}),el("p",{text:c.desc}),setEl());return s}
  const sw=c.kind==="list"&&isDt(c);
  if(!sw)s.append(el(c.kind==="home"?"h1":"h2",{text:c.title}),el("p",{text:c.desc}));
  if(c.kind==="discord"){
    s.append(el("div",{class:"card w"},dcTile(),el("h3",{text:cfg.name+" Discord"}),el("div",{class:"dn",hidden:""}),el("p",{text:"เข้าร่วมเซิร์ฟเวอร์เพื่อคุยกับทีม รับข่าวสาร และขอความช่วยเหลือ"}),el("a",{class:"btn fill",href:safe(cfg.invite)||"#",target:"_blank",rel:"noopener",text:"เข้าร่วม Discord"})));
  }else if(sw){
    s.append(showEl(c));
  }else{
    s.append(el("div",{class:"grid"},c.items.map((it,i)=>{const k=cardEl(c,it);k.style.setProperty("--i",i);return k})));
  }
  return s;
}
function route(){
  const ids=ALLC().map(c=>c.id);let h=(location.hash||"#").slice(1);if(!ids.includes(h))h=ids[0];
  document.querySelectorAll("section").forEach(s=>s.classList.toggle("on",s.id===h));
  document.querySelectorAll("#dock a").forEach(a=>a.classList.toggle("on",a.dataset.t===h));
}
function renderSite(){
  const r=document.documentElement.style;r.setProperty("--red",cfg.accent);r.setProperty("--bg",cfg.bg);r.setProperty("--ink",cfg.ink);
  const lg=$("logo");lg.replaceChildren();if(cfg.logo)lg.append(el("img",{src:cfg.logo,alt:""}));lg.append(el("span",{text:cfg.name}));
  const an=$("ann");an.textContent=cfg.ann||"";an.hidden=!cfg.ann;
  $("dock").replaceChildren(...ALLC().map(c=>{const a=el("a",{href:"#"+c.id,"data-t":c.id}),i=el("span",{class:"ic"});i.innerHTML=svg(c.kind==="discord"?"discord":c.icon);a.append(i,el("span",{class:"lb",text:c.label}));return a}));
  $("main").replaceChildren(...ALLC().map(sec));renderPlayer();if(wdId!==cfg.guildId){wdId=cfg.guildId;loadWidget()}else drawWd();
  route();
}
addEventListener("hashchange",()=>{route();scrollTo(0,0)});
document.addEventListener("click",e=>{if(e.target.closest("a,button")&&!e.target.closest("#adm,#pwm,#mp"))ping()});

$("dt").onclick=e=>{if(e.target===$("dt"))closeDt()};
addEventListener("keydown",e=>{if(e.key==="Escape")closeDt()});
/* Discord login */
$("login").insertAdjacentHTML("afterbegin",svg("discord"));
$("login").onclick=()=>{
  if(!cfg.clientId){say("ตั้งค่า CLIENT_ID ในหลังบ้านก่อน");return}
  location.href=("https://discord.com/oauth2/authorize?client_id="+encodeURIComponent(cfg.clientId)+"&response_type=token&scope="+encodeURIComponent(cfg.guildId?"identify guilds.members.read":"identify")+"&redirect_uri="+encodeURIComponent(cfg.redirect||location.href.split("#")[0]));
};

/* Secret: click logo 5 times */
let n=0,lt=0;
$("logo").onclick=async()=>{const t=Date.now();n=t-lt<1500?n+1:1;lt=t;if(n>=5){n=0;if(!remoteChecked)await initRemoteSync();if(!IS_LOCAL&&!remoteEnabled){say("หลังบ้านปิดบนเว็บจริง");return}if(IS_LOCAL&&!remoteEnabled){openAdmin();return}$("pwm").hidden=false;$("pwi").value="";$("pwi").focus()}};
async function tryPw(){const password=$("pwi").value;if(!remoteChecked)await initRemoteSync();if(remoteEnabled){try{const r=await fetch(API+"/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});const j=await r.json().catch(()=>({}));if(!r.ok||!j.token)throw new Error(j.error||"รหัสผ่านไม่ถูกต้อง");syncToken=j.token;try{sessionStorage.setItem("wn_sync_token",syncToken)}catch(_){}await pushRemoteConfig();$("pwm").hidden=true;openAdmin();say("เข้าสู่หลังบ้านแล้ว · เปิด Realtime");return}catch(e){say(e.message||"เข้าสู่ระบบไม่สำเร็จ");return}}if(IS_LOCAL){$("pwm").hidden=true;openAdmin();return}say("หลังบ้านปิดบนเว็บจริง · แก้ไขผ่าน config.json ใน GitHub")}
$("pwgo").onclick=tryPw;$("pwx").onclick=()=>{$("pwm").hidden=true};
$("pwi").onkeydown=e=>{if(e.key==="Enter")tryPw()};

/* Admin */
let tab="gen",openCat=null,armed=false;
let sT=0,rT=0,renderT=0,svTxt="บันทึกอัตโนมัติ";
const flash=()=>{svTxt="บันทึกแล้ว "+new Date().toLocaleTimeString("th-TH");const e=$("sv");if(e)e.textContent=svTxt};
const flush=()=>{if(sT){clearTimeout(sT);sT=0;if(save())flash()}};
const commit=()=>{clearTimeout(sT);sT=setTimeout(flush,300);clearTimeout(renderT);renderT=setTimeout(()=>{cancelAnimationFrame(rT);rT=requestAnimationFrame(()=>{rT=0;renderSite()})},90)};
addEventListener("pagehide",flush);
function applyPackedConfig(value,persist=false){try{const raw=typeof value==="string"?JSON.parse(value):value;cfg=norm(unpack(Object.assign(JSON.parse(JSON.stringify(DEF)),raw)));if(persist)localStorage.setItem(KEY,JSON.stringify(pack(cfg)));renderSite();return true}catch(e){console.warn("Config sync parse failed",e);return false}}
addEventListener("storage",e=>{if(e.key===KEY&&e.newValue)applyPackedConfig(e.newValue,false)});
const bc=window.BroadcastChannel?new BroadcastChannel("wn"):null;if(bc)bc.onmessage=e=>{if(e.data&&e.data.type==="config"){applyPackedConfig(e.data.value,false)}else if(e.data&&e.data.type==="songs"||e.data===1)refreshTracks()};
const syncSongs=async()=>{await refreshTracks();if(bc)bc.postMessage({type:"songs"})};
function F(l,v,fn,o={}){const i=el(o.area?"textarea":"input",{type:o.type||"text"});i.value=v||"";i.oninput=()=>{fn(i.value);commit()};return el("label",{class:"f"},el("span",{text:l}),i)}
function U(l,acc,fn,max=1.5e6){const i=el("input",{type:"file",accept:acc});i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>max){say("ไฟล์ใหญ่เกิน "+(max/1e6)+"MB");i.value="";return}try{let file=f;if(f.type.startsWith("image/")&&window.createImageBitmap){const bmp=await createImageBitmap(f);const scale=Math.min(1,1800/Math.max(bmp.width,bmp.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));const x=c.getContext("2d");x.drawImage(bmp,0,0,c.width,c.height);bmp.close&&bmp.close();const blob=await new Promise(ok=>c.toBlob(ok,"image/webp",.82));if(blob&&blob.size<f.size)file=blob}const r=new FileReader();r.onload=()=>{fn(r.result);if(!save()){fn("");return}renderSite();drawAdmin()};r.onerror=()=>say("อ่านไฟล์ไม่สำเร็จ");r.readAsDataURL(file)}catch(e){say("ประมวลผลไฟล์ไม่สำเร็จ")} };return el("label",{class:"f"},el("span",{text:l}),i)}
const B=(t,fn,c)=>el("button",{class:"sm "+(c||""),text:t,onclick:fn});
async function saveAll(){
  if(sT){clearTimeout(sT);sT=0}
  if(!save())return;
  if(remoteEnabled&&syncToken){
    const ok=await pushRemoteConfig();
    say(ok?"เซฟแล้ว · อัปเดต Realtime ทุกอุปกรณ์แล้ว":"เซฟในเครื่องแล้ว แต่ส่ง Realtime ไม่สำเร็จ ลองเข้าสู่ระบบหลังบ้านใหม่");
    return}
  /* ไม่มีเซิร์ฟเวอร์ Realtime (เช่น GitHub Pages / รันในเครื่อง): ดาวน์โหลด config.json ไปวางใน repo */
  try{const b=new Blob([JSON.stringify(pack(cfg),null,2)],{type:"application/json"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="config.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}catch(e){}
  say("เซฟในเครื่องแล้ว · โหลด config.json แล้ว นำไปวางทับใน GitHub เพื่ออัปเดตเว็บจริง (Realtime ต้องใช้ Cloudflare Worker)")}
function openAdmin(){$("adm").hidden=false;drawAdmin()}
function drawAdmin(){
  const o=$("adm"),st=o.scrollTop,P=el("div",{class:"pn"});
  const T=[["gen","ทั่วไป"],["snd","เสียง"],["logo","โลโก้"],["thm","ธีม"],["cat","หมวดหมู่"],["oth","อื่นๆ"]];
  P.append(el("div",{class:"ph"},el("span",{},el("b",{text:"หลังบ้าน"}),el("small",{id:"sv",class:"note",style:"display:block;margin:2px 0 0",text:svTxt})),el("div",{class:"row"},el("button",{class:"btn fill",id:"svb",text:"เซฟ",onclick:saveAll}),el("button",{class:"btn",text:"ปิด",onclick:()=>{flush();o.hidden=true}}))),
    el("div",{class:"tabs"},T.map(([k,l])=>el("button",{class:k===tab?"on":"",text:l,onclick:()=>{tab=k;drawAdmin()}}))),TABS[tab]());
  o.replaceChildren(P);o.scrollTop=st;
}
function songsEl(){const w=el("div"),list=el("div");
  const draw=async()=>{const up=await getSongs(),rows=[];
    if(cfg.music||cfg.musicUrl)rows.push(el("div",{class:"row"},el("span",{text:"♪ "+(cfg.musicName||"เพลงเริ่มต้น")}),B("ลบ",()=>{cfg.music="";cfg.musicUrl="";commit();drawAdmin()},"d")));
    up.forEach(x=>rows.push(el("div",{class:"row"},el("span",{text:"♪ "+x.n}),B("ลบ",async()=>{try{await dbDo("readwrite",s=>s.delete(x.id))}catch(e){}await syncSongs();draw();say("ลบเพลงแล้ว")},"d"))));
    list.replaceChildren(...(rows.length?rows:[el("p",{class:"note",text:"ยังไม่มีเพลง"})]))};
  draw();
  const inp=el("input",{type:"file",accept:".mp3,audio/mpeg",multiple:"multiple"});
  inp.onchange=async()=>{let ok=0;const now=Date.now();
    for(const [k,f] of [...inp.files].entries()){
      if(!/\.mp3$/i.test(f.name)&&f.type!=="audio/mpeg"){say("รองรับเฉพาะไฟล์ MP3");continue}
      if(f.size>30e6){say("ไฟล์ใหญ่เกิน 30MB");continue}
      try{await dbDo("readwrite",s=>s.put({id:"s"+now+"_"+k,n:f.name.replace(/\.mp3$/i,""),t:now+k,blob:f}));ok++}catch(e){say("บันทึกเพลงไม่ได้")}}
    inp.value="";if(ok){await syncSongs();draw();say("เพิ่มเพลงแล้ว "+ok+" เพลง")}};
  w.append(el("p",{class:"note",text:"เพิ่ม/ลบเพลง MP3 ได้หลายเพลง เล่นต่อกันอัตโนมัติ"}),list,el("label",{class:"f"},el("span",{text:"เพิ่มเพลง (เลือกไฟล์ MP3)"}),inp));return w}
function homeF(c){const t=(l,k,def)=>{const s=el("select");cfg.cats.filter(x=>x.kind!=="home").forEach(x=>s.append(el("option",{value:x.id,text:x.label})));s.value=c[k]||def;s.onchange=()=>{c[k]=s.value;commit()};return el("label",{class:"f"},el("span",{text:l}),s)};
  return el("div",{},F("ปุ่มที่ 1 ข้อความ (ว่าง = ซ่อน)",c.b1===undefined?"เข้าดูโปรเจค":c.b1,v=>c.b1=v),t("ปุ่มที่ 1 ไปที่","b1t","project-ss"),F("ปุ่มที่ 2 ข้อความ (ว่าง = ซ่อน)",c.b2===undefined?"ดาวน์โหลด":c.b2,v=>c.b2=v),t("ปุ่มที่ 2 ไปที่","b2t","download"))}
const TABS={
gen:()=>el("div",{},F("ชื่อเว็บ",cfg.name,v=>cfg.name=v),F("ลิงก์เชิญดิสคอส",cfg.invite,v=>cfg.invite=v),F("Discord CLIENT_ID",cfg.clientId,v=>cfg.clientId=v),F("Discord REDIRECT_URI (ว่าง = ใช้ลิงก์หน้านี้)",cfg.redirect,v=>cfg.redirect=v),F("Discord Server ID (ใช้ดึงยศ)",cfg.guildId,v=>cfg.guildId=v.trim()),F("ยศ: บรรทัดละ 1 ยศ รูปแบบ ไอดียศ|ชื่อที่แสดง|สี เรียงจากยศสูงสุดก่อน",cfg.roles,v=>cfg.roles=v,{area:1}),el("p",{class:"note",text:"สถานะออนไลน์ดึงจาก Lanyard ผู้ใช้ต้องเข้าเซิร์ฟเวอร์ discord.gg/lanyard ด้วย"})),
snd:()=>{const d=el("div",{},el("p",{class:"note",text:"เสียงจะเล่นเมื่อกดปุ่มหรือแท็บ รองรับ mp3, wav, ogg ขนาดไม่เกิน 1.5MB"}),U("อัปโหลดไฟล์เสียง","audio/*",v=>cfg.sound=v));
  if(cfg.sound)d.append(el("div",{class:"row"},B("ทดลองฟัง",()=>ping(1)),B("ลบเสียง",()=>{cfg.sound="";commit();drawAdmin()},"d")));
  const ps=el("select");[["r","มุมขวา"],["l","มุมซ้าย"]].forEach(([v,t])=>ps.append(el("option",{value:v,text:t})));ps.value=cfg.mpos==="l"?"l":"r";ps.onchange=()=>{cfg.mpos=ps.value;commit()};
  const as=el("select");[["1","เล่นเองเมื่อผู้ใช้แตะหน้าเว็บครั้งแรก"],["0","รอผู้ใช้กดเล่นเอง"]].forEach(([v,t])=>as.append(el("option",{value:v,text:t})));as.value=cfg.musicAuto===false?"0":"1";as.onchange=()=>{cfg.musicAuto=as.value==="1";commit()};
  const ui=el("input",{type:"text"});ui.value=cfg.musicUrl||"";ui.onchange=()=>{cfg.musicUrl=ui.value.trim();commit()};
  d.append(el("p",{class:"note",text:"เพลงพื้นหลัง: เพลเยอร์อยู่ที่มุมจอ มีปุ่มเปิด/ปิดเพลง และเพิ่ม/ลดเสียง"}),songsEl(),el("label",{class:"f"},el("span",{text:"หรือลิงก์ไฟล์เพลง mp3"}),ui),F("ชื่อเพลง",cfg.musicName,v=>cfg.musicName=v),F("ศิลปิน",cfg.musicArtist,v=>cfg.musicArtist=v),el("label",{class:"f"},el("span",{text:"ตำแหน่งเพลเยอร์"}),ps),el("label",{class:"f"},el("span",{text:"การเล่น"}),as));
  return d},
logo:()=>{const d=el("div");if(cfg.logo)d.append(el("img",{class:"pv lg",src:cfg.logo,alt:""}));d.append(U("อัปโหลดรูปโลโก้","image/*",v=>cfg.logo=v));
  if(cfg.logo)d.append(B("ลบโลโก้",()=>{cfg.logo="";commit();drawAdmin()},"d"));return d},
thm:()=>{const d=el("div"),pr=[["แดง","#e11d2e"],["ส้ม","#f97316"],["ม่วง","#a855f7"],["ฟ้า","#0ea5e9"],["เขียว","#22c55e"],["ชมพู","#ec4899"]];
  d.append(el("div",{class:"row"},pr.map(([l,c])=>B(l,()=>{cfg.accent=c;commit();drawAdmin()}))),F("สีหลัก",cfg.accent,v=>cfg.accent=v,{type:"color"}),F("สีพื้นหลัง",cfg.bg,v=>cfg.bg=v,{type:"color"}),F("สีตัวอักษร",cfg.ink,v=>cfg.ink=v,{type:"color"}),U("ภาพพื้นหลังหน้าแรก (ไม่เกิน 3MB)","image/*",v=>cfg.hero=v,3e6),...(cfg.hero?[B("ลบภาพพื้นหลัง",()=>{cfg.hero="";commit();drawAdmin()},"d")]:[]),U("วิดีโอพื้นหลังหน้าแรก (mp4 ไม่เกิน 2.5MB)","video/mp4,video/*",v=>cfg.video=v,2.5e6),...(cfg.video?[B("ปิดวิดีโอพื้นหลัง",()=>{cfg.video="";commit();drawAdmin()},"d")]:[B("เปิดวิดีโอเริ่มต้นอีกครั้ง",()=>{cfg.video=DEF.video;commit();drawAdmin()})]));return d},
cat:()=>{
  const w=el("div");
  cfg.cats.forEach((c,i)=>{
    const d=el("details",{class:"cd"});d.open=c.id===openCat;d.ontoggle=()=>{if(d.open)openCat=c.id};
    const sel=el("select");Object.keys(ICONS).forEach(k=>sel.append(el("option",{value:k,text:k})));sel.value=c.icon;sel.onchange=()=>{c.icon=sel.value;commit()};
    const asel=el("select");[["1","แสดงกรอบรูปวงกลมทุกการ์ด"],["0","แสดงเฉพาะการ์ดที่มีรูป"]].forEach(([v,t])=>asel.append(el("option",{value:v,text:t})));asel.value=isAv(c)?"1":"0";asel.onchange=()=>{c.avatar=asel.value==="1";commit()};
    const dsel=el("select");[["1","เปิด (ชื่อเรื่อง เนื้อเรื่อง รูปประกอบ)"],["0","ปิด"]].forEach(([v,t])=>dsel.append(el("option",{value:v,text:t})));dsel.value=isDt(c)?"1":"0";dsel.onchange=()=>{c.detail=dsel.value==="1";openCat=c.id;commit();drawAdmin()};
    d.append(el("summary",{text:c.label}),F("ชื่อแท็บ",c.label,v=>c.label=v),el("label",{class:"f"},el("span",{text:"ไอคอน"}),sel),c.kind!=="list"?"":el("label",{class:"f"},el("span",{text:"กรอบรูป"}),asel),c.kind!=="list"?"":el("label",{class:"f"},el("span",{text:"แสดงแบบโปรเจค (หัวข้อใหญ่ + แถบเลื่อนดู กดเข้าไปอ่านได้)"}),dsel),F("หัวข้อ",c.title,v=>c.title=v,{area:c.kind==="home"}),F("คำอธิบาย",c.desc,v=>c.desc=v,{area:1}),c.kind==="home"?F("ข้อความท้ายหน้า",c.foot,v=>c.foot=v,{area:1}):"",c.kind==="home"?homeF(c):"");
    if(c.kind==="list"){
      c.items.forEach((it,j)=>d.append(el("div",{class:"it"},it.img?el("img",{class:"pv r",src:it.img,alt:""}):null,U("รูปวงกลม","image/*",v=>it.img=v),it.img?B("ลบรูป",()=>{it.img="";openCat=c.id;commit();drawAdmin()},"d"):null,F(isDt(c)?"ชื่อเรื่อง":"ชื่อการ์ด",it.t,v=>it.t=v),F(isDt(c)?"คำโปรยสั้นๆ (แสดงบนการ์ด)":"รายละเอียด",it.d,v=>it.d=v),isDt(c)?el("div",{},F("เนื้อเรื่อง",it.body,v=>it.body=v,{area:1}),gal(it,c)):null,F("ข้อความปุ่ม (ว่าง = ไม่มีปุ่ม)",it.btn,v=>it.btn=v),F("ลิงก์ปุ่ม",it.url,v=>it.url=v),B("ลบการ์ด",()=>{c.items.splice(j,1);openCat=c.id;commit();drawAdmin()},"d"))));
      d.append(el("div",{class:"row"},B("เพิ่มการ์ด",()=>{c.items.push({t:"การ์ดใหม่",d:"",btn:"",url:""});openCat=c.id;commit();drawAdmin()})));
    }
    const mv=(x)=>()=>{const k=i+x;if(k<0||k>=cfg.cats.length)return;[cfg.cats[i],cfg.cats[k]]=[cfg.cats[k],cfg.cats[i]];openCat=c.id;commit();drawAdmin()};
    d.append(el("div",{class:"row"},B("เลื่อนซ้าย",mv(-1)),B("เลื่อนขวา",mv(1)),c.kind==="home"?null:B("ลบหมวดหมู่",()=>{cfg.cats.splice(i,1);commit();drawAdmin()},"d")));
    w.append(d);
  });
  w.append(B("เพิ่มหมวดหมู่ใหม่",()=>{const id="c"+Date.now().toString(36);cfg.cats.push({id,kind:"list",label:"ใหม่",icon:"grid",title:"หมวดหมู่ใหม่",desc:"",items:[]});openCat=id;commit();drawAdmin()}));
  return w},
oth:()=>{
  const ex=el("textarea");ex.readOnly=true;ex.value=JSON.stringify(pack(cfg));
  const im=el("textarea");
  return el("div",{},F("ข้อความประกาศด้านบนเว็บ (ว่าง = ซ่อน)",cfg.ann,v=>cfg.ann=v,{area:1}),
    el("label",{class:"f"},el("span",{text:"สำรองข้อมูลตั้งค่า (คัดลอกเก็บไว้)"}),ex),
    el("div",{class:"row"},B("คัดลอก",()=>{ex.select();try{navigator.clipboard.writeText(ex.value);say("คัดลอกแล้ว")}catch(e){}})),
    el("label",{class:"f"},el("span",{text:"นำเข้าข้อมูลตั้งค่า"}),im),
    el("div",{class:"row"},B("นำเข้า",()=>{try{const j=JSON.parse(im.value);if(!Array.isArray(j.cats))throw 0;cfg=norm(unpack(Object.assign(JSON.parse(JSON.stringify(DEF)),j)));commit();drawAdmin();say("นำเข้าแล้ว")}catch(e){say("ข้อมูลไม่ถูกต้อง")}})),
    el("p",{class:"note",text:remoteEnabled?"Realtime เปิดอยู่: การแก้ไขจะซิงก์ไปยังอุปกรณ์ที่เปิดเว็บนี้ และแจ้งเตือนไปยัง Discord ผ่าน Worker":"โหมดไฟล์เดี่ยว: บันทึกในเบราว์เซอร์นี้และซิงก์เฉพาะแท็บ/หน้าต่างในอุปกรณ์เดียวกัน หากต้องการซิงก์ทุกอุปกรณ์และ Discord ให้ติดตั้ง Worker ในแพ็กเกจนี้"}),
    B(armed?"กดอีกครั้งเพื่อยืนยันรีเซ็ต":"รีเซ็ตทุกอย่างเป็นค่าเริ่มต้น",()=>{if(!armed){armed=true;drawAdmin();return}armed=false;cfg=JSON.parse(JSON.stringify(DEF));dbDo("readwrite",s=>s.clear()).catch(()=>{}).then(refreshTracks);commit();drawAdmin();say("รีเซ็ตแล้ว")},"d"))}
};
/* Realtime sync: Cloudflare Worker + Durable Object (optional). */
async function pullRemoteConfig(){try{const r=await fetch(API+"/api/config",{cache:"no-store"});if(!r.ok)return;const j=await r.json();if(j&&j.config)applyPackedConfig(j.config,true)}catch(e){console.warn("Realtime pull failed",e)}}
function connectRealtime(){if(!remoteEnabled||syncSocket||!/^https?:$/.test(location.protocol))return;try{const u=new URL(API?API+"/api/live":"/api/live",location.href);u.protocol=u.protocol==="https:"?"wss:":"ws:";syncSocket=new WebSocket(u);syncSocket.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.type==="config-updated"||m.type==="ready")pullRemoteConfig()}catch(_){}};syncSocket.onclose=()=>{syncSocket=null;if(remoteEnabled){clearTimeout(syncRetry);syncRetry=setTimeout(connectRealtime,5000)}};syncSocket.onerror=()=>{try{syncSocket.close()}catch(_){}}}catch(e){syncSocket=null}}
async function loadStaticConfig(){if(IS_LOCAL||!/^https?:$/.test(location.protocol))return;try{const r=await fetch("config.json",{cache:"no-cache"});if(!r.ok)return;const j=await r.json();if(j&&Array.isArray(j.cats))applyPackedConfig(j,false)}catch(e){}}
async function initRemoteSync(){if(remoteChecked)return remoteEnabled;if(!/^https?:$/.test(location.protocol)){remoteChecked=true;return false}try{const r=await fetch(API+"/api/config",{cache:"no-store"});remoteChecked=true;if(r.status===404||r.status===405){await loadStaticConfig();return false}const j=await r.json().catch(()=>null);if(!r.ok){if(j&&typeof j==="object")remoteEnabled=true;return false}if(!j||!Object.prototype.hasOwnProperty.call(j,"config"))return false;remoteEnabled=true;if(j.config)applyPackedConfig(j.config,true);try{syncToken=sessionStorage.getItem("wn_sync_token")||""}catch(_){}connectRealtime();return true}catch(e){remoteChecked=true;await loadStaticConfig();return false}}

/* Discord profile */
let me=null;
const DA="https://discord.com/api/v10",DC="https://cdn.discordapp.com";
const ST={online:["ออนไลน์","#23a55a"],idle:["ไม่อยู่","#f0b232"],dnd:["ห้ามรบกวน","#f23f43"],offline:["ออฟไลน์","#80848e"],unknown:["ไม่ทราบสถานะ","#80848e"]};
function tokGet(){try{const o=JSON.parse(localStorage.getItem("wn_tok")||"null");return o&&o.exp>Date.now()?o.t:null}catch(e){return null}}
function tokCatch(){const h=location.hash;if(h.includes("access_token=")){const p=new URLSearchParams(h.slice(1)),t=p.get("access_token");if(t){try{localStorage.setItem("wn_tok",JSON.stringify({t,exp:Date.now()+(+p.get("expires_in")||3600)*1000}))}catch(e){}}history.replaceState(null,"",location.pathname+location.search)}}
const parseRoles=()=>(cfg.roles||"").split("\n").map(l=>l.split("|").map(s=>s.trim())).filter(a=>a[0]&&a[1]).map(a=>({id:a[0],n:a[1],c:/^#[0-9a-f]{3,8}$/i.test(a[2]||"")?a[2]:"#e11d2e"}));
async function loadMe(q){const t=tokGet();if(!t){me=null;renderMe();return}
  try{const H={headers:{Authorization:"Bearer "+t}},r=await fetch(DA+"/users/@me",H);if(!r.ok)throw r.status;const u=await r.json();
    let m=null;if(cfg.guildId){try{const q=await fetch(DA+"/users/@me/guilds/"+encodeURIComponent(cfg.guildId)+"/member",H);m=q.ok?await q.json():false}catch(e){m=false}}
    const name=(m&&m.nick)||u.global_name||u.username;
    let av=u.avatar?DC+"/avatars/"+u.id+"/"+u.avatar+".png?size=256":DC+"/embed/avatars/"+Number((BigInt(u.id)>>22n)%6n)+".png";
    if(m&&m.avatar)av=DC+"/guilds/"+cfg.guildId+"/users/"+u.id+"/avatars/"+m.avatar+".png?size=256";
    let role=null;if(cfg.guildId){if(m===false)role={n:"ไม่ได้อยู่ในเซิร์ฟเวอร์",c:"#80848e"};else{const hit=parseRoles().find(x=>(m.roles||[]).includes(x.id));role=hit?{n:hit.n,c:hit.c}:{n:"สมาชิก",c:"#80848e"}}}
    me={id:u.id,name,user:u.username,av,role,st:(me&&me.id===u.id&&me.st)||"unknown"};renderMe();live();
  }catch(e){if(q&&e!==401)return;stopLive();me=null;try{localStorage.removeItem("wn_tok")}catch(_){}renderMe();say("เชื่อมต่อ Discord ไม่ได้ ลองเข้าสู่ระบบใหม่")}}
let ws=null,wsT=0,wsId="",hb=0;
function setSt(s){if(me&&me.st!==s){me.st=s;renderMe()}}
function stopLive(){clearInterval(hb);clearTimeout(wsT);wsId="";if(ws){ws.onclose=null;try{ws.close()}catch(e){}ws=null}}
function live(){if(!me||(ws&&wsId===me.id))return;stopLive();const id=wsId=me.id;
  try{ws=new WebSocket("wss://api.lanyard.rest/socket")}catch(e){return}
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
    if(m.op===1){ws.send(JSON.stringify({op:2,d:{subscribe_to_id:id}}));clearInterval(hb);hb=setInterval(()=>ws&&ws.readyState===1&&ws.send(JSON.stringify({op:3})),m.d.heartbeat_interval||30000)}
    else if(m.op===0&&m.d)setSt(m.d.discord_status||"unknown")};
  ws.onclose=()=>{clearInterval(hb);ws=null;wsT=setTimeout(()=>{if(me&&me.id===id){wsId="";live()}},5000)}}
let wd=null,wdId=null;
async function loadWidget(){if(!cfg.guildId){wd=null;return drawWd()}try{const r=await fetch("https://discord.com/api/guilds/"+encodeURIComponent(cfg.guildId)+"/widget.json");wd=r.ok?await r.json():null}catch(e){wd=null}drawWd()}
function drawWd(){document.querySelectorAll(".dn").forEach(n=>{n.hidden=!wd;if(wd)n.textContent="ออนไลน์ "+wd.presence_count+" คน · "+wd.name})}
function dot(s){const d=el("i",{class:"dot"});d.style.background=(ST[s]||ST.unknown)[1];return d}
function avEl(big){return el("span",{class:"pa"+(big?" big":"")},el("img",{src:me.av,alt:""}),dot(me.st))}
function badge(){if(!me.role)return null;const b=el("span",{class:"rb",text:me.role.n});b.style.setProperty("--rc",me.role.c);return b}
function drawPf(){const pf=$("pf");if(!me){pf.hidden=true;return}
  pf.replaceChildren(el("div",{class:"pn s pfc"},avEl(1),el("h3",{text:me.name}),el("div",{class:"un",text:"@"+me.user}),badge(),el("div",{class:"stl"},dot(me.st),(ST[me.st]||ST.unknown)[0]),el("div",{class:"row c"},el("button",{class:"btn",text:"ออกจากระบบ",onclick:logout}),el("button",{class:"btn",text:"ปิด",onclick:()=>{pf.hidden=true}}))))}
function renderMe(){const b=$("me");$("login").hidden=!!me;b.hidden=!me;if(me)b.replaceChildren(avEl(),el("span",{class:"mi"},el("b",{text:me.name}),badge()));if(!$("pf").hidden)drawPf()}
function logout(){try{localStorage.removeItem("wn_tok")}catch(e){}stopLive();me=null;$("pf").hidden=true;renderMe();say("ออกจากระบบแล้ว")}
$("me").onclick=()=>{$("pf").hidden=false;drawPf()};
$("pf").onclick=e=>{if(e.target===$("pf"))$("pf").hidden=true};
/* Lightweight animations: stop the canvas loop when disabled or the tab is hidden. */
(function(){
  $("ldn").textContent=cfg.name;if(cfg.logo)$("ldw").append(el("img",{src:cfg.logo,alt:""}));
  const hide=window.__waeknaewHideLoader||(()=>{const l=$("ld");if(l){l.classList.add("out");setTimeout(()=>l.remove(),700)}});
  setTimeout(hide,850);
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const cg=$("cg");if(matchMedia("(pointer:fine)").matches)addEventListener("pointermove",e=>{cg.style.opacity=1;cg.style.transform="translate("+(e.clientX-180)+"px,"+(e.clientY-180)+"px)"},{passive:true});
  const cv=$("fx"),x=cv&&cv.getContext("2d");if(!x)return;let W=0,H=0,P=[],raf=0;
  const mk=()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.6,v:Math.random()*.5+.2,d:Math.random()*6.28,a:Math.random()*.45+.25});
  const rs=()=>{const w=innerWidth;H=cv.height=innerHeight;if(w===W&&P.length)return;W=cv.width=w;P=Array.from({length:Math.round(Math.min(32,W/28))},mk)};
  rs();addEventListener("resize",rs,{passive:true});
  const tick=()=>{raf=0;if(!pref.fx||document.hidden)return;x.clearRect(0,0,W,H);x.fillStyle=x.shadowColor="#d4d4da";x.shadowBlur=7;for(const p of P){p.y-=p.v;p.d+=.015;p.x+=Math.sin(p.d)*.28;if(p.y<-12){p.y=H+12;p.x=Math.random()*W}x.globalAlpha=p.a*.5*(.55+.45*Math.sin(p.d*2));x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}raf=requestAnimationFrame(tick)};
  refreshFx=()=>{if(pref.fx&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);else if((!pref.fx||document.hidden)&&raf){cancelAnimationFrame(raf);raf=0;x.clearRect(0,0,W,H)}};
  document.addEventListener("visibilitychange",refreshFx);refreshFx();
})();;
try{tokCatch();renderSite();if(window.__waeknaewHideLoader)window.__waeknaewHideLoader();loadMe();initRemoteSync();}catch(e){console.error("WaekNaew startup failed",e);if(window.__waeknaewHideLoader)window.__waeknaewHideLoader();say("เริ่มต้นเว็บไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ")}
setInterval(()=>{if(!document.hidden){if(me)loadMe(1);if(cfg.guildId)loadWidget()}},90000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&me)loadMe(1)});
