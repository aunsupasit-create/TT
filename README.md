# 📈 Portfolio Alert — คู่มือติดตั้ง

เว็บ Dashboard หุ้นส่วนตัว + ระบบแจ้งเตือนผ่าน LINE อัตโนมัติ

---

## 🚀 Deploy ใน 10 นาที

### ขั้นที่ 1 — รับ LINE Notify Token

1. ไปที่ **https://notify-bot.line.me/th/**
2. กด **"เข้าสู่ระบบด้วย LINE"**
3. เลื่อนลงมาที่ **"สร้าง token สำหรับตัวเอง"**
4. ตั้งชื่อว่า `Portfolio Alert`
5. เลือก **"1-on-1 chat with LINE Notify"** (แจ้งเตือนส่วนตัว)
   หรือเลือกกลุ่ม LINE ถ้าอยากแจ้งเพื่อนด้วย
6. กด **"Generate token"** → คัดลอก Token

### ขั้นที่ 2 — Upload โค้ดขึ้น GitHub

1. ไปที่ **github.com** → New repository
2. ตั้งชื่อว่า `portfolio-alert`
3. เปิด repository → กด **"Upload files"**
4. ลาก folder `portfolio-alert` ทั้งหมดขึ้นไป
5. กด **"Commit changes"**

### ขั้นที่ 3 — Deploy บน Vercel (ฟรี)

1. ไปที่ **vercel.com** → Sign up ด้วย GitHub
2. กด **"New Project"** → เลือก repo `portfolio-alert`
3. ไปที่ **Environment Variables** → เพิ่ม:
   - Key: `LINE_NOTIFY_TOKEN` → Value: Token ที่ได้จากขั้นที่ 1
   - Key: `CRON_SECRET` → Value: พิมพ์ random text อะไรก็ได้ เช่น `mySecret123`
4. กด **"Deploy"** → รอ 1-2 นาที
5. ได้ URL เว็บ เช่น `https://portfolio-alert-xxx.vercel.app`

---

## ✏️ แก้ไขข้อมูลพอร์ต

เปิดไฟล์ `lib/portfolio.js` แล้วแก้ค่าเหล่านี้:

```js
{ 
  ticker: 'PLTR',
  shares: 5,          // ← จำนวนหุ้นที่ถือจริง
  entryMin: 125,      // ← ราคาต่ำสุดของโซนซื้อ
  entryMax: 126,      // ← ราคาสูงสุดของโซนซื้อ
  stopLoss: 122.68,   // ← จุดหนีตาย
  takeProfit: 136,    // ← จุดทำกำไร
  dcaEnabled: false,  // ← true = แจ้งเตือน DCA ด้วย
}
```

---

## 🔔 ระบบแจ้งเตือนอัตโนมัติ

| เวลา | สิ่งที่เกิดขึ้น |
|------|----------------|
| ทุก 5 นาที (วันจันทร์-ศุกร์) | ตรวจสอบราคา entry/stop/TP |
| วันที่ 1 ของทุกเดือน 09:00 น. | ส่ง DCA Reminder |
| ราคาถึงโซน Entry | ส่ง LINE ทันที |
| ราคาชน Stop Loss | ส่ง LINE ทันที |
| ราคาถึง Take Profit | ส่ง LINE ทันที |

---

## 📱 วิธีแจ้งเพื่อน

1. สร้างกลุ่ม LINE กับเพื่อนที่ต้องการแจ้ง
2. เพิ่ม **LINE Notify** เข้ากลุ่ม
3. ตอน Generate token → เลือกกลุ่มนั้น
4. ใส่ Token นั้นแทน Token ส่วนตัว

---

## 🛠️ รัน Development (ทดสอบใน localhost)

```bash
npm install
cp .env.example .env.local
# แก้ .env.local ใส่ token จริง
npm run dev
# เปิด http://localhost:3000
```
