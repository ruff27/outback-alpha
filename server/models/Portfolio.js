import mongoose from 'mongoose';


const HoldingSchema = new mongoose.Schema({
    symbol: String,
    assetType: { type: String, enum: ['crypto', 'stock'] },
    quantity: Number,
});


const PortfolioSchema = new mongoose.Schema({
    name: { type: String, default: 'Default' },
    currency: { type: String, default: 'AUD' },
    holdings: [HoldingSchema],
});

export default mongoose.model('Portfolio', PortfolioSchema);