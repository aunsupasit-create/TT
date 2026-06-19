// ========================================
// แก้ไขข้อมูลพอร์ตของคุณที่นี่
// ========================================

export const PORTFOLIO = [
  // Core Growth
  { group: 'Core Growth', ticker: 'NVDA', shares: 1, role: 'รันเทรนด์เทคโนโลยีหลัก',  entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Core Growth', ticker: 'GOOGL', shares: 1, role: 'บิ๊กเทคกระแสเงินสดแกร่ง', entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Core Growth', ticker: 'QQQM',  shares: 1, role: 'ETF Nasdaq 100',           entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: true  },
  { group: 'Core Growth', ticker: 'VOO',   shares: 1, role: 'ETF S&P 500',              entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: true  },
  // Defensive
  { group: 'Defensive',   ticker: 'JNJ',   shares: 1, role: 'กองหลังหลบภัย',           entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'LLY',   shares: 1, role: 'กองหลังหลบภัย',           entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'LITE',  shares: 1, role: 'Telecom/Optical',          entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'QCOM',  shares: 1, role: 'Chip+Telecom ตั้งรับ',    entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'SMH',   shares: 1, role: 'ETF Semiconductor',        entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'TSM',   shares: 1, role: 'Foundry หลักโลก',         entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  { group: 'Defensive',   ticker: 'V',     shares: 1, role: 'Fintech ตั้งรับ',          entryMin: null,   entryMax: null,   stopLoss: null,  takeProfit: null,  dcaEnabled: false },
  // Watchlist
  { group: 'Satellite',   ticker: 'MRVL',  shares: 0, role: 'เก็งกำไร Custom Silicon', entryMin: 300,    entryMax: 304,    stopLoss: 288,   takeProfit: 316,   dcaEnabled: false },
  { group: 'Momentum',    ticker: 'PLTR',  shares: 0, role: 'สไนเปอร์เก็งกำไร',        entryMin: 125,    entryMax: 126,    stopLoss: 122.68,takeProfit: 136,   dcaEnabled: false },
];

// ========================================
// ตั้งค่าการแจ้งเตือน DCA
// ========================================
export const DCA_CONFIG = {
  dayOfMonth: 1,        // แจ้งเตือนวันที่ 1 ของทุกเดือน
  tickers: ['QQQM', 'VOO'],
  amountUSD: 100,       // จำนวนเงิน DCA ต่อครั้ง (USD)
};

// ========================================
// LINE Notify Token
// ตั้งค่าใน .env.local → LINE_NOTIFY_TOKEN=xxxxx
// รับ Token ได้ที่ https://notify-bot.line.me/th/
// ========================================
