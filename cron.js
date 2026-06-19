import { PORTFOLIO } from '../../lib/portfolio';
import { fetchPrices, sendLineNotify, checkAlerts } from '../../lib/utils';

// Cron job endpoint - เรียกโดย Vercel ตามตารางใน vercel.json
export default async function handler(req, res) {
  // ป้องกัน unauthorized access (Vercel จะส่ง Authorization header)
  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}` && process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const tickers = PORTFOLIO.map((s) => s.ticker);
    const prices = await fetchPrices(tickers);

    const alertMessages = [];
    PORTFOLIO.forEach((stock) => {
      const alerts = checkAlerts(stock, prices);
      alerts.forEach((a) => alertMessages.push(a.msg));
    });

    if (alertMessages.length > 0) {
      const msg = `🔔 Portfolio Alert (Auto-check)\n\n${alertMessages.join('\n')}\n\n⏰ ${new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}`;
      await sendLineNotify(msg);
    }

    // DCA reminder ทุกวันที่ 1 ของเดือน
    const now = new Date();
    if (now.getDate() === 1) {
      const dcaStocks = PORTFOLIO.filter((s) => s.dcaEnabled);
      let dcaMsg = `📅 DCA Reminder!\n\nถึงเวลาซื้อ ETF รายเดือนแล้ว\n`;
      dcaStocks.forEach((s) => {
        const p = prices[s.ticker];
        dcaMsg += `• ${s.ticker}: $${p ? p.price.toFixed(2) : '—'}\n`;
      });
      await sendLineNotify(dcaMsg);
    }

    return res.json({ ok: true, alerts: alertMessages.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
