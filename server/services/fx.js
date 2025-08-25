// server/services/fx.js
import axios from 'axios';

const cache = new Map();
export async function getUsdAudRate() {
  const hit = cache.get('USDAUD');
  if (hit && hit.expires > Date.now()) return hit.rate;
  const url = 'https://www.alphavantage.co/query';
  const { data } = await axios.get(url, {
    params: { function: 'CURRENCY_EXCHANGE_RATE', from_currency: 'USD', to_currency: 'AUD', apikey: process.env.ALPHAVANTAGE_API_KEY },
  });
  const rate = parseFloat(data?.['Realtime Currency Exchange Rate']?.['5. Exchange Rate'] || '1');
  cache.set('USDAUD', { rate, expires: Date.now() + 10 * 60 * 1000 });
  return rate;
}
