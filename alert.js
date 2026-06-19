import { PORTFOLIO, DCA_CONFIG } from '../../lib/portfolio';
import { fetchPrices, sendLineNotify, checkAlerts } from '../../lib/utils';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { lineToken, mode } = req.body; // mode: 'check' | 'dca' | 'test'

  try {
    const tickers = PORTFOLIO.map((s) => s.ticker);
    const prices = await fetchPrices(tickers);

    const messages = [];

    // --- TEST MODE ---
    if (mode === 'test') {
      await sendLineNotify('✅ ทดสอบการแจ้งเตือน Portfolio Alert ทำงานปกติ!', lineToken);
      return res.json({ ok: true, message: 'ส่งข้อความทดสอบแล้ว' });
    }

    // --- DCA REMINDER ---
    if (mode === 'dca') {
      const dcaStocks = PORTFOLIO.filter((s) => s.dcaEnabled);
      let dcaMsg = `📅 ถึงเวลา DCA แล้ว!\n`;
      dcaStocks.forEach((s) => {
        const p = prices[s.ticker];
        dcaMsg += `• ${s.ticker}: $${p ? p.price.toFixed(2) : '—'} → ซื้อ $${DCA_CONFIG.amountUSD}\n`;
      });
      dcaMsg += `\n💡 DCA สม่ำเสมอ ไม่ต้องรอจังหวะ`;
      messages.push(dcaMsg);
    }

    // --- PRICE ALERTS ---
    const alertMessages = [];
    PORTFOLIO.forEach((stock) => {
      const alerts = checkAlerts(stock, prices);
      alerts.forEach((a) => alertMessages.push(a.msg));
    });

    if (alertMessages.length > 0) {
      const alertMsg = `🔔 Portfolio Alert!\n\n${alertMessages.join('\n')}\n\n⏰ ${new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })}`;
      messages.push(alertMsg);
    }

    // ส่งทุก message ผ่าน LINE
    const token = lineToken || process.env.LINE_NOTIFY_TOKEN;
    for (const msg of messages) {
      await sendLineNotify(msg, token);
    }

    return res.json({
      ok: true,
      alertCount: alertMessages.length,
      prices,
      alerts: alertMessages,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
