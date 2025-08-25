// server/services/coingecko.js
import axios from 'axios';
import { getCache, setCache } from '../lib/cache.js';

const BASE = 'https://api.coingecko.com/api/v3';

export async function getTopMarkets(limit=20, vs='usd'){
  const { data } = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
    params: { vs_currency: vs, order:'market_cap_desc', per_page: limit, page:1, price_change_percentage:'24h' }
  });
  return data.map(r => ({
    id: r.id, symbol: r.symbol, name: r.name,
    price: r.current_price, change24h: r.price_change_percentage_24h, image: r.image
  }));
}

// Simple price for multiple ids
export async function getMarketSimple(ids = 'bitcoin,ethereum', vsCurrency = 'usd') {
  const key = `cg:simple:${ids}:${vsCurrency}`;
  const cached = getCache(key);
  if (cached) return cached;

  const { data } = await axios.get(`${BASE}/simple/price`, {
    params: {
      ids,
      vs_currencies: vsCurrency,
      include_24hr_change: true,
    },
  });

  setCache(key, data, Number(process.env.CACHE_TTL_SECONDS) || 30);
  return data;
}

// OHLC array: [[timestamp, open, high, low, close], ...]
export async function getOHLC(id = 'bitcoin', vsCurrency = 'usd', days = 1) {
  const key = `cg:ohlc:${id}:${vsCurrency}:${days}`;
  const cached = getCache(key);
  if (cached) return cached;

  const { data } = await axios.get(`${BASE}/coins/${id}/ohlc`, {
    params: { vs_currency: vsCurrency, days },
  });

  setCache(key, data, Number(process.env.CACHE_TTL_SECONDS) || 30);
  return data;
}
