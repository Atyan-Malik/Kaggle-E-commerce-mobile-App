const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/orders - order history for the logged in user
const getOrders = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*, order_items(*, product:products(name, image_url))')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

// GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*, order_items(*, product:products(name, image_url))')
    .eq('id', id)
    .eq('user_id', req.user.id)
    .single();

  if (error) return res.status(404).json({ success: false, message: 'Order not found' });

  res.json({ success: true, data });
});

module.exports = { getOrders, getOrderById };
