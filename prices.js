import { PORTFOLIO } from '../../lib/portfolio';
import { fetchPrices } from '../../lib/utils';

export default async function handler(req, res) {
  try {
    const tickers = PORTFOLIO.map((s) => s.ticker);
    const prices = await fetchPrices(tickers);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate');
    return res.json({ ok: true, prices, updatedAt: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
