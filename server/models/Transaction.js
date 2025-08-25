import mongoose from 'mongoose';


const TxSchema = new mongoose.Schema({
  assetType: { type: String, enum: ['crypto', 'stock'], required: true },
  symbol: { type: String, required: true }, // 'bitcoin' (cg id) or 'AAPL'
  quantity: { type:Number, required:true, min: 0.00000001 },
  price: { type: Number, required: true },  // in AUD
  currency: { type: String, default: 'AUD' },
  side: { type: String, enum: ['BUY', 'SELL'], required: true },
  timestamp: { type: Date, required: true },
  fee: { type: Number, default: 0 },        // NEW
  notes: String,
}, { timestamps: true });

export default mongoose.model('Transaction', TxSchema);