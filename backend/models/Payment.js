const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  },
  amount: {
    type: Number,
    required: [true, 'Please add amount']
  },
  currency: {
    type: String,
    default: 'INR'
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'paypal', 'bank_transfer', 'cash'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'refunded'],
    default: 'pending'
  },
  // For lecturer payments
  isLecturerPayment: {
    type: Boolean,
    default: false
  },
  lecturer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  month: String,
  year: String,
  // Verification
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  rejectionReason: String,
  // Payment gateway response
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed
  },
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);