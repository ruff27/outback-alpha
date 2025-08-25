md
# Personal Finance Dashboard (Crypto + Stocks)


## Prereqs
- Node 18+
- MongoDB (local or Atlas)
- Alpha Vantage API key (free tier)


## Setup
```bash
# in /server
cp .env.example .env
# edit .env with ALPHAVANTAGE_API_KEY and MONGO_URI
npm i
npm run dev


# in /web
cp .env.example .env
npm i
npm run dev
```
- API runs on http://localhost:5174
- Web runs on http://localhost:5173


## Notes
- CoinGecko endpoints here are keyless; please respect their rate limits.
- Alpha Vantage free tier has ~5 req/min; the backend caches responses for 30s.
- CGT logic is simplified. Extend for fees, staking income, airdrops, NFTs, and FX (AUD vs USD) handling.