const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const {
  createPaymentIntent,
  confirmOrder,
  stripeWebhook,
} = require('../controllers/paymentController');

// NOTE: this route receives the RAW body (configured in server.js) because
// Stripe needs the raw payload to verify the webhook signature.
router.post('/webhook', stripeWebhook);

router.use(requireAuth);
router.post('/create-payment-intent', createPaymentIntent);
router.post('/confirm-order', confirmOrder);

module.exports = router;
