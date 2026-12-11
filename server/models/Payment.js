const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    method: { type: String, enum: ['COD', 'UPI', 'CARD'], required: true },
    gateway: { type: String, default: 'GreenBuddyTestGateway' },
    gatewaySessionId: { type: String, required: true, unique: true },
    transactionRef: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'confirmed', 'failed'],
      default: 'created',
    },
    confirmedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
