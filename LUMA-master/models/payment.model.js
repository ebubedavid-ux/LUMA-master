const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  tx_ref: { type: String, required: true, unique: true },
  transactionId: { type: String }, // Flutterwave transaction ID
  amount: { type: Number, required: true },
  currency: { type: String, default: 'NGN' },
  email: { type: String, required: true },
  name: { type: String, required: true },
  // phone_number: { type: String, required: true },
  payment_link: { type: String },
  status: { 
    type: String, 
    enum: ['pending', 'successful', 'failed', 'error'],
    default: 'pending' 
  },
  payment_response: { type: Object },
  
  // Additional fields for event payments
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  eventId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Event' 
  },
  ticketType: { type: String },
  quantity: { type: Number, default: 1 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Index for faster queries
PaymentSchema.index({ userId: 1, status: 1 });
PaymentSchema.index({ eventId: 1, status: 1 });
// PaymentSchema.index({ tx_ref: 1 });

module.exports = mongoose.model('Payment', PaymentSchema);