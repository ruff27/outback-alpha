import axios from 'axios';
import { getCache, setCache } from '../lib/cache.js';


const BASE = 'https://www.alphavantage.co/query';
const KEY = process.env.ALPHAVANTAGE_API_KEY;


export async function getQuote(symbol = 'AAPL') {
    const key = `av:quote:${symbol}`;
    const cached = getCache(key);
    if (cached) return cached;
    const { data } = await axios.get(BASE, {
        params: { function: 'GLOBAL_QUOTE', symbol, apikey: KEY }
    });
    setCache(key, data, Number(process.env.CACHE_TTL_SECONDS) || 30);
    return data;
}


export async function getDaily(symbol = 'AAPL') {
    const key = `av:daily:${symbol}`;
    const cached = getCache(key);
    if (cached) return cached;
    const { data } = await axios.get(BASE, {
        params: { function: 'TIME_SERIES_DAILY_ADJUSTED', symbol, outputsize: 'compact', apikey: KEY }
    });
    setCache(key, data, Number(process.env.CACHE_TTL_SECONDS) || 30);
    return data;
}