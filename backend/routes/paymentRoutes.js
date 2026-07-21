const express = require('express');
const {
  createOrder,
  verifyPayment,
  getPaymentStatus
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/:id/status', getPaymentStatus);

module.exports = router;