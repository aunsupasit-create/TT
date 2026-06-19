/**
 * ดึงราคาหุ้นจาก Yahoo Finance (ฟรี ไม่ต้อง API key)
 */
export async function fetchPrices(tickers) {
  const symbols = tickers.join(',');
  const url = `https://query1.finance.yahoo.com/v8/finance/spark?symbols=${symbols}&range=1d&interval=5m`;
  const proxy = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;

  const res = await fetch(proxy, { next: { revalidate: 300 } }); // cache 5 min
  const json = await res.json();
  const data = JSON.parse(json.contents);
  const results = {};

  (data.spark?.result || []).forEach((s) => {
    const sym = s.symbol;
    const resp = s.response?.[0];
    const closes = resp?.indicators?.quote?.[0]?.close?.filter((v) => v != null) || [];
    if (closes.length >= 2) {
      const cur = closes[closes.length - 1];
      const open = closes[0];
      results[sym] = {
        price: cur,
        change: cur - open,
        changePct: ((cur - open) / open) * 100,
        history: closes.slice(-20),
      };
    }
  });

  return results;
}

/**
 * ส่งข้อความผ่าน LINE Notify
 */
export async function sendLineNotify(message, token) {
  const t = token || process.env.LINE_NOTIFY_TOKEN;
  if (!t) throw new Error('ไม่พบ LINE_NOTIFY_TOKEN');

  const res = await fetch('https://notify-api.line.me/api/notify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${t}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ message }),
  });

  if (!res.ok) throw new Error(`LINE API error: ${res.status}`);
  return res.json();
}

/**
 * ตรวจสอบสัญญาณซื้อ/ขาย
 */
export function checkAlerts(stock, priceData) {
  const alerts = [];
  const p = priceData[stock.ticker];
  if (!p) return alerts;

  const price = p.price;

  // Entry Zone
  if (stock.entryMin && stock.entryMax) {
    if (price >= stock.entryMin && price <= stock.entryMax) {
      alerts.push({ type: 'BUY', msg: `🟢 ${stock.ticker} เข้าโซน Entry! ราคา $${price.toFixed(2)} (โซน $${stock.entryMin}-$${stock.entryMax})` });
    }
    if (price < stock.entryMin * 0.99) {
      alerts.push({ type: 'BELOW_ENTRY', msg: `⬇️ ${stock.ticker} ราคาต่ำกว่าโซน Entry แล้ว ($${price.toFixed(2)})` });
    }
  }

  // Stop Loss
  if (stock.stopLoss && price <= stock.stopLoss) {
    alerts.push({ type: 'STOP', msg: `🔴 ${stock.ticker} ชน Stop Loss! ราคา $${price.toFixed(2)} ≤ $${stock.stopLoss}` });
  }

  // Take Profit
  if (stock.takeProfit && price >= stock.takeProfit) {
    alerts.push({ type: 'TP', msg: `🎯 ${stock.ticker} ถึง Take Profit! ราคา $${price.toFixed(2)} ≥ $${stock.takeProfit}` });
  }

  return alerts;
}
