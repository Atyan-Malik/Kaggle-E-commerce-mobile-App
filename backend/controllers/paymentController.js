const stripe = require('../config/stripe');
const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/payments/create-payment-intent
// Reads the user's current cart from Supabase (never trust a client-sent
// total), computes the amount server-side, and creates a Stripe PaymentIntent.
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { data: cartItems, error } = await supabaseAdmin
    .from('cart_items')
    .select('quantity, product:products(id, price, stock, name)')
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ success: false, message: error.message });
  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Your cart is empty' });
  }

  for (const item of cartItems) {
    if (item.product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `${item.product.name} is out of stock`,
      });
    }
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 75 ? 0 : 6.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));
  const amountInCents = Math.round(total * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: 'usd',
    automatic_payment_methods: { enabled: true },
    metadata: { userId: req.user.id, userEmail: req.user.email || '' },
  });

  res.json({
    success: true,
    data: {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      subtotal: Number(subtotal.toFixed(2)),
      shipping,
      tax,
      total,
    },
  });
});

// POST /api/payments/confirm-order
// Called by the app right after Stripe confirms the payment on-device.
// Creates the order + order_items rows, decrements stock, clears the cart.
// (The webhook below is the source of truth for payment status in production.)
const confirmOrder = asyncHandler(async (req, res) => {
  const { paymentIntentId, shippingAddress } = req.body;

  if (!paymentIntentId) {
    return res.status(400).json({ success: false, message: 'paymentIntentId is required' });
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status !== 'succeeded') {
    return res.status(400).json({ success: false, message: 'Payment has not succeeded yet' });
  }

  const { data: cartItems, error: cartError } = await supabaseAdmin
    .from('cart_items')
    .select('quantity, size, color, product:products(id, price, name)')
    .eq('user_id', req.user.id);

  if (cartError) return res.status(400).json({ success: false, message: cartError.message });

  const total = paymentIntent.amount / 100;

  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert({
      user_id: req.user.id,
      total,
      status: 'paid',
      payment_intent_id: paymentIntentId,
      shipping_address: shippingAddress || null,
    })
    .select()
    .single();

  if (orderError) return res.status(400).json({ success: false, message: orderError.message });

  const orderItemsPayload = cartItems.map((item) => ({
    order_id: order.id,
    product_id: item.product.id,
    quantity: item.quantity,
    price: item.product.price,
    size: item.size,
    color: item.color,
  }));

  const { error: itemsError } = await supabaseAdmin.from('order_items').insert(orderItemsPayload);
  if (itemsError) return res.status(400).json({ success: false, message: itemsError.message });

  // Decrement stock for each purchased product
  for (const item of cartItems) {
    await supabaseAdmin.rpc('decrement_stock', {
      p_product_id: item.product.id,
      p_quantity: item.quantity,
    });
  }

  await supabaseAdmin.from('cart_items').delete().eq('user_id', req.user.id);

  res.status(201).json({ success: true, data: order });
});

// POST /api/payments/webhook
// Stripe calls this directly. Used as the authoritative record of payment
// events (useful for handling async payment methods, refunds, disputes...).
const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const intent = event.data.object;
      await supabaseAdmin
        .from('orders')
        .update({ status: 'paid' })
        .eq('payment_intent_id', intent.id);
      break;
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      await supabaseAdmin
        .from('orders')
        .update({ status: 'payment_failed' })
        .eq('payment_intent_id', intent.id);
      break;
    }
    default:
      break;
  }

  res.json({ received: true });
});

module.exports = { createPaymentIntent, confirmOrder, stripeWebhook };
