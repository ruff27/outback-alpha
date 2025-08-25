// server/server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';

import { getTopMarkets, getMarketSimple, getOHLC } from './services/coingecko.js';
import { getQuote, getDaily } from './services/alphavantage.js';
import Transaction from './models/Transaction.js';
import { estimateCgtFifo } from './lib/cgt.js';
import { getPositions } from './lib/valuation.js';
import { searchCryptoList, searchStocks } from './services/symbols.js';
import { Parser } from 'json2csv';
import { getStockQuote } from './services/stocks.js';

const app = express();

// ----- Middleware
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim())
  : '*';

app.use(cors({ origin: corsOrigins }));
app.use(express.json());
app.use(morgan('dev'));

// ----- Health
// Track the last Mongo error so health checks can return a hint
let lastMongoError = null;
mongoose.connection.on('error', (err) => {
  lastMongoError = err;
  console.error('\u274c Mongo connection error:', err.message || err);
});

function mongoHealthPayload() {
  const state = mongoose.connection.readyState; // 1=connected
  const payload = { mongo: state === 1 ? 'connected' : 'not_connected', state };
  if (lastMongoError) payload.lastError = lastMongoError.message || String(lastMongoError);
  return payload;
}

// Primary health route (API namespace)
app.get('/api/health/db', (_req, res) => {
  res.json(mongoHealthPayload());
});

// Alias without /api for quick checks (some tools hit /health/db)
app.get('/health/db', (_req, res) => {
  res.json(mongoHealthPayload());
});

// ----- Crypto endpoints (CoinGecko)
app.get('/api/crypto/simple', async (req, res) => {
  try {
    const { ids = 'bitcoin,ethereum', vs = 'usd' } = req.query;
    const data = await getMarketSimple(ids, vs);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/crypto/top', async (req,res)=>{
  try {
    const { limit = 20, vs = 'usd' } = req.query;
    const data = await getTopMarkets(Number(limit), vs);
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/crypto/ohlc/:id', async (req, res) => {
  try {
    const { id } = req.params; // coingecko id e.g. 'bitcoin'
    const { vs = 'usd', days = 1 } = req.query;
    const data = await getOHLC(id, vs, days);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----- Stock endpoints (Alpha Vantage)
app.get('/api/stocks/quote/:symbol', async (req, res) => {
  try {
    if (!process.env.ALPHAVANTAGE_API_KEY) {
      return res.status(400).json({ error: 'Missing ALPHAVANTAGE_API_KEY in .env' });
    }
    const data = await getQuote(req.params.symbol);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/stocks/daily/:symbol', async (req, res) => {
  try {
    if (!process.env.ALPHAVANTAGE_API_KEY) {
      return res.status(400).json({ error: 'Missing ALPHAVANTAGE_API_KEY in .env' });
    }
    const data = await getDaily(req.params.symbol);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/stocks/quotes', async (req, res) => {
  try {
    // Provide a default list of 20 if none specified
    const list = (req.query.symbols || 'AAPL,MSFT,AMZN,GOOGL,NVDA,META,TSLA,BRK.B,V,MA,JNJ,JPM,PG,HD,PEP,KO,ADBE,AVGO,DIS,NFLX')
      .split(',').map(s=>s.trim()).filter(Boolean).slice(0, 20);

    const results = [];
    for (const s of list) results.push(await getStockQuote(s));
    res.json(results);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ----- Transactions (Mongo)
app.post('/api/tx', async (req, res) => {
  try {
    const tx = await Transaction.create(req.body);
    res.json(tx);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/tx', async (_req, res) => {
  try {
    const txs = await Transaction.find().sort({ timestamp: 1 });
    res.json(txs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----- CGT (FIFO, simplified AU + fees + filters)
app.get('/api/tax/cgt', async (req, res) => {
  try {
    const { symbol, from, to } = req.query;
    const query = symbol ? { symbol } : {};

    // Pull all tx for symbol (or all symbols). We'll filter sells by window inside the estimator.
    const txs = await Transaction.find(query).sort({ timestamp: 1 }).lean();

    const out = estimateCgtFifo(txs, {
      sellsFrom: from || null,
      sellsTo: to || null,
    });

    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Portfolio positions
app.get('/api/portfolio/positions', async (_req, res) => {
  try {
    const txs = await Transaction.find().sort({ timestamp: 1 }).lean();
    const positions = await getPositions(txs);
    res.json(positions);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- Transactions CRUD (edit/delete)
app.patch('/api/tx/:id', async (req, res) => {
  try {
    const updated = await Transaction.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/tx/:id', async (req, res) => {
  try {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// --- CSV exports
app.get('/api/tx/export.csv', async (_req, res) => {
  try {
    const rows = await Transaction.find().sort({ timestamp: 1 }).lean();
    const parser = new Parser();
    const csv = parser.parse(rows);
    res.header('Content-Type', 'text/csv');
    res.attachment('transactions.csv');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/tax/cgt.csv', async (req, res) => {
  try {
    const { symbol, from, to } = req.query;
    const query = symbol ? { symbol } : {};
    const txs = await Transaction.find(query).sort({ timestamp: 1 }).lean();
    const out = estimateCgtFifo(txs, { sellsFrom: from || null, sellsTo: to || null });
    const parser = new Parser();
    const csv = parser.parse(out.disposals);
    res.header('Content-Type', 'text/csv');
    res.attachment('cgt.csv');
    res.send(csv);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/symbols/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const [stocks, crypto] = await Promise.all([searchStocks(q), searchCryptoList(q)]);
    res.json({ stocks, crypto });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/crypto/list', async (_req, res) => {
  try {
    const list = await searchCryptoList('');
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- Mongo connect & start server ---
const port = process.env.PORT || 5174;
const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('❌ No MONGO_URI found in .env! Check your .env name and value.');
  process.exit(1);
}

// Connect first, then start listening
mongoose.connect(uri)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
    app.listen(port, () => console.log(`API listening on :${port}`));
  })
  .catch((err) => {
    console.error('❌ Error connecting to MongoDB:', err.message);
    process.exit(1);
  });


// With Mongoose v7/8 these options are no-ops, but harmless:
const mongoOpts = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
};

// Graceful shutdown (optional, nice for dev)
process.on('SIGINT', async () => {
  console.log('\nShutting down…');
  await mongoose.connection.close();
  process.exit(0);
});
