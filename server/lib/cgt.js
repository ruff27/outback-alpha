// server/lib/cgt.js
// FIFO CGT with fees, held-days, discount logic, and optional sell window
export function estimateCgtFifo(transactions, opts = {}) {
  const { sellsFrom = null, sellsTo = null } = opts; // Date | null

  const results = [];

  // group by symbol
  const bySymbol = transactions.reduce((acc, tx) => {
    (acc[tx.symbol] ||= []).push(tx);
    return acc;
  }, {});

  for (const symbol of Object.keys(bySymbol)) {
    const txs = bySymbol[symbol].slice().sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const buyQueue = [];
    const sells = [];

    for (const tx of txs) {
      if (tx.side === 'BUY') {
        // include fee in cost basis
        buyQueue.push({
          quantity: tx.quantity,
          price: tx.price,
          fee: tx.fee || 0,
          timestamp: tx.timestamp,
        });
      } else if (tx.side === 'SELL') {
        // filter sells by optional window
        const t = new Date(tx.timestamp).getTime();
        const afterFrom = !sellsFrom || t >= new Date(sellsFrom).getTime();
        const beforeTo  = !sellsTo   || t <= new Date(sellsTo).getTime();
        if (afterFrom && beforeTo) sells.push(tx);
      }
    }

    for (const sell of sells) {
      let qtyToMatch = sell.quantity;
      const proceedsGross = sell.quantity * sell.price;
      const proceeds = proceedsGross - (sell.fee || 0); // subtract sell fee from proceeds

      let cost = 0;
      let matchedQty = 0;

      // qty-weighted held days
      let heldDaysWeightedSum = 0;

      while (qtyToMatch > 0 && buyQueue.length) {
        const lot = buyQueue[0];
        const matched = Math.min(qtyToMatch, lot.quantity);

        // add cost incl. a proportional part of the buy fee
        // (fee allocated by quantity consumed from the lot)
        const feePerUnit = (lot.fee || 0) / lot.quantity;
        cost += matched * (lot.price + feePerUnit);

        matchedQty += matched;

        const heldMs = new Date(sell.timestamp) - new Date(lot.timestamp);
        const heldDays = Math.floor(heldMs / (24 * 3600 * 1000));
        heldDaysWeightedSum += heldDays * matched;

        lot.quantity -= matched;
        qtyToMatch -= matched;
        if (lot.quantity <= 0) buyQueue.shift();
      }

      const rawGain = proceeds - cost; // negative => capital loss
      const heldDaysAvg = matchedQty > 0 ? Math.round(heldDaysWeightedSum / matchedQty) : 0;

      // AU 12-month rule => strictly > 12 months (365 days)
      const eligible = rawGain > 0 && heldDaysAvg > 365;
      const discountedGain = eligible ? rawGain * 0.5 : rawGain;

      results.push({
        symbol,
        date: sell.timestamp,
        proceeds,         // net of sell fee
        cost,             // includes buy fees
        matchedQty,
        unmatchedQty: qtyToMatch,
        heldDays: heldDaysAvg,
        eligible,
        discountApplied: eligible ? 0.5 : 0,
        rawGain,
        discountedGain,
        note: qtyToMatch > 0 ? `Unmatched quantity ${qtyToMatch} (no prior buys)` : undefined,
      });
    }
  }

  return {
    disposals: results,
    totals: results.reduce((acc, r) => {
      acc.proceeds += r.proceeds || 0;
      acc.cost += r.cost || 0;
      acc.rawGain += r.rawGain || 0;
      acc.discountedGain += r.discountedGain || 0;
      return acc;
    }, { proceeds: 0, cost: 0, rawGain: 0, discountedGain: 0 }),
  };
}
