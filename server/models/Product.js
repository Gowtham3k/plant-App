const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    environment: {
      type: String,
      enum: ['indoor', 'outdoor', 'both'],
      default: 'indoor',
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 95 },
    images: { type: [String], default: [] },
    height: { type: String, default: '30 - 45 cm' },
    potSize: { type: String, default: '6 inch Ceramic / Nursery Pot' },
    sunlight: { type: String, default: 'Bright, indirect sunlight' },
    wateringFrequency: { type: String, default: 'Every 4-6 days' },
    careInstructions: { type: String, default: '' },
    stock: { type: Number, required: true, min: 0, default: 25 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    popularityScore: { type: Number, default: 100 },
    featured: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
