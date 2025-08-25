// server/services/symbols.js
import axios from 'axios';

const cgCache = new Map();
export async function searchCryptoList(q) {
  const key = 'cg:list';
  let list = cgCache.get(key);
  if (!list || list.expires < Date.now()) {
    const { data } = await axios.get('https://api.coingecko.com/api/v3/coins/list');
    list = { data, expires: Date.now() + 24 * 60 * 60 * 1000 };
    cgCache.set(key, list);
  }
  const needle = (q || '').toLowerCase();
  return list.data
    .filter((c) => c.id.includes(needle) || c.symbol.includes(needle) || c.name.toLowerCase().includes(needle))
    .slice(0, 20);
}

export async function searchStocks(q) {
  if (!q) return [];
  const { data } = await axios.get('https://www.alphavantage.co/query', {
    params: { function: 'SYMBOL_SEARCH', keywords: q, apikey: process.env.ALPHAVANTAGE_API_KEY },
  });
  return (data?.bestMatches || []).slice(0, 10).map((m) => ({
    symbol: m['1. symbol'],
    name: m['2. name'],
    region: m['4. region'],
    currency: m['8. currency'],
  }));
}
