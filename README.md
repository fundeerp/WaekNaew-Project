# WaekNaew Project

## อัปขึ้น GitHub Pages
1. อัปโหลด **ทุกไฟล์ในโฟลเดอร์นี้** ไปที่รากของ repo (index.html ต้องอยู่ราก ไม่ใช่ในโฟลเดอร์ย่อย)
   ต้องมีโฟลเดอร์ `assets/` ด้วย (logo.png, hero.mp4, default-music.mp3, app.js, boot.js)
2. Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)`
3. รอ 1–2 นาที แล้วเปิด `https://<user>.github.io/<repo>/`
4. ถ้ายังเห็นของเก่า ให้กด Ctrl+F5 (หรือล้างแคช)

## แก้เนื้อหาเว็บ
บนเว็บจริง **หลังบ้านถูกปิดโดยตั้งใจ** (GitHub Pages ไม่มีเซิร์ฟเวอร์ จึงเก็บรหัสผ่านอย่างปลอดภัยไม่ได้)
- เปิดเว็บในเครื่อง (`python -m http.server` แล้วเข้า http://localhost:8000) → กดโลโก้มุมซ้ายบน 5 ครั้งเพื่อเข้าหลังบ้าน
- แก้ในหลังบ้านแล้วกดปุ่ม **เซฟ** (มุมบนขวา) → จะโหลดไฟล์ `config.json` มาให้ นำไปวางทับใน repo แล้ว commit ขึ้น GitHub
- ถ้าเชื่อม Cloudflare Worker: กด **เซฟ** แล้วทุกอุปกรณ์ที่เปิดเว็บอยู่จะอัปเดต Realtime ทันที (การแก้ไขจะไม่ส่งขึ้นออนไลน์จนกว่าจะกดเซฟ)
- เปลี่ยนลิงก์ Discord ใน config.json (ตอนนี้ยังเป็น `YOUR_INVITE`)

## ความปลอดภัยที่ทำแล้ว
- เอา hash รหัสผ่านหลังบ้านออกจากโค้ดสาธารณะ
- Content-Security-Policy (สคริปต์รันได้เฉพาะจากเว็บตัวเอง), no-referrer
- ผู้เข้าชมทั่วไปไม่อ่านค่าที่ค้างใน localStorage (กันค่าเก่าทำให้รูป/เพลงหาย)
- **ห้ามใส่** รหัสผ่าน, Webhook URL, Bot Token ในไฟล์ใดๆ ของ repo

## เปิด Realtime (GitHub Pages + Cloudflare Worker)
1. แก้ `cloudflare/wrangler.jsonc` → `ALLOWED_ORIGIN` เป็นโดเมน GitHub ของคุณ เช่น `https://username.github.io` (ไม่มี / ท้าย)
2. ใน Terminal:
   ```
   npm install -g wrangler
   wrangler login
   cd cloudflare
   wrangler secret put ADMIN_PASSWORD      # รหัสหลังบ้าน เก็บฝั่ง Cloudflare เท่านั้น
   wrangler secret put DISCORD_WEBHOOK_URL # (ไม่บังคับ) แจ้งเตือน Discord
   wrangler deploy
   ```
3. คัดลอก URL ที่ได้ (เช่น `https://waeknaew-site.xxx.workers.dev`) ไปใส่ใน `assets/settings.js`:
   `window.WN_API = "https://waeknaew-site.xxx.workers.dev";` แล้ว commit ขึ้น GitHub
4. เปิดเว็บจริง → กดโลโก้ 5 ครั้ง → ใส่รหัส → แก้ไข → กด **เซฟ** = อัปเดตทุกอุปกรณ์ทันที
