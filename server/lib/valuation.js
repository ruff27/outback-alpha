// server/lib/valuation.js
import { getMarketSimple } from '../services/coingecko.js';
import { getQuote } from '../services/alphavantage.js';

const cache = new Map();
const get = k => (cache.get(k)?.expires > Date.now() ? cache.get(k).data : null);
const set = (k, v, ttl = 30_000) => cache.set(k, { data: v, expires: Date.now() + ttl });

export async function getPositions(transactions) {
  // group by symbol
  const bySymbol = {};
  for (const tx of transactions) (bySymbol[tx.symbol] ||= []).push(tx);

  const symbolsCrypto = Object.entries(bySymbol)
    .filter(([, txs]) => txs[0].assetType === 'crypto')
    .map(([s]) => s)
    .join(',');

  const cgPrices =
    symbolsCrypto
      ? (await (async () => {
          const key = `cg:${symbolsCrypto}`;
          const cached = get(key);
          if (cached) return cached;
          const p = await getMarketSimple(symbolsCrypto, 'usd');
          set(key, p);
          return p;
        })())
      : {};

  const positions = [];

  for (const [symbol, txs] of Object.entries(bySymbol)) {
    // net quantity + gross “cost” tracker (fees included in cost / deducted from proceeds)
    let qty = 0;
    let cost = 0;

    for (const tx of txs) {
      const fee = tx.fee || 0;
      if (tx.side === 'BUY') {
        qty += tx.quantity;
        cost += tx.quantity * tx.price + fee;
      } else {
        qty -= tx.quantity;
        cost -= tx.quantity * tx.price - fee;
      }
    }
    if (qty <= 0) continue;

    // live price
    let price = 0;
    if (txs[0].assetType === 'crypto') {
      price = cgPrices?.[symbol]?.usd || 0;
    } else {
      const key = `av:${symbol}`;
      const cached = get(key);
      let q = cached;
      if (!q) {
        q = await getQuote(symbol);
        set(key, q, 60_000);
      }
      price = q['05. price'] ? parseFloat(q['05. price']) : 0;
    }

    const value = qty * price;
    const pl = value - cost;

    positions.push({
      symbol,
      assetType: txs[0].assetType,
      qty: Number(qty.toFixed(8)),
      price,
      cost,
      value,
      pl,
    });
  }

  return positions.sort((a, b) => b.value - a.value);
}
