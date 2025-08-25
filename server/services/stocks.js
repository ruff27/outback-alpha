import axios from 'axios';

const cache = new Map(); // key: symbol, value: {price, change, t}
export async function getStockQuote(symbol){
  const hit = cache.get(symbol);
  if (hit && Date.now() - hit.t < 60_000) return hit;
  const { data } = await axios.get('https://www.alphavantage.co/query', {
    params: { function:'GLOBAL_QUOTE', symbol, apikey: process.env.ALPHAVANTAGE_API_KEY }
  });
  const g = data?.['Global Quote'] || {};
  const price = parseFloat(g['05. price'] || '0');
  const change = parseFloat(g['10. change percent']?.replace('%','') || '0');
  const out = { symbol, price, change, t: Date.now() };
  cache.set(symbol, out);
  return out;
}
