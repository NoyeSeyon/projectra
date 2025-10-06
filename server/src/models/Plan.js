import mongoose from 'mongoose';

const PlanSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  priceMonthly: { type: Number, required: true },
  priceYearly: { type: Number, required: true },
  features: [String],
  maxUsers: { type: Number, default: 1 },
  maxProjects: { type: Number, default: 1 },
  maxStorage: { type: Number, default: 1 }, // in GB
  isPopular: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  payHerePlanId: { type: String },
}, { timestamps: true });

export const Plan = mongoose.model('Plan', PlanSchema);
