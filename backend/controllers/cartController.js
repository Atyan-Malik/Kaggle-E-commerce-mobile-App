const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/cart - returns the user's cart with product details + computed totals
const getCart = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('cart_items')
    .select('id, quantity, size, color, product:products(id, name, price, image_url, stock)')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: true });

  if (error) return res.status(400).json({ success: false, message: error.message });

  const subtotal = data.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  res.json({
    success: true,
    data: {
      items: data,
      itemCount: data.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: Number(subtotal.toFixed(2)),
    },
  });
});

// POST /api/cart - add item (or bump quantity if it already exists)
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, size = null, color = null } = req.body;

  if (!productId) {
    return res.status(400).json({ success: false, message: 'productId is required' });
  }

  // Check stock
  const { data: product, error: productError } = await supabaseAdmin
    .from('products')
    .select('id, stock')
    .eq('id', productId)
    .single();

  if (productError || !product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: 'Not enough stock available' });
  }

  // Does this exact variant already exist in the cart?
  const { data: existing } = await supabaseAdmin
    .from('cart_items')
    .select('id, quantity')
    .eq('user_id', req.user.id)
    .eq('product_id', productId)
    .eq('size', size)
    .eq('color', color)
    .maybeSingle();

  let result;
  if (existing) {
    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity: existing.quantity + Number(quantity) })
      .eq('id', existing.id)
      .select()
      .single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    result = data;
  } else {
    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .insert({
        user_id: req.user.id,
        product_id: productId,
        quantity,
        size,
        color,
      })
      .select()
      .single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    result = data;
  }

  res.status(201).json({ success: true, data: result });
});

// PUT /api/cart/:itemId - update quantity of a cart item
const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    return res.status(400).json({ success: false, message: 'quantity must be at least 1' });
  }

  const { data, error } = await supabaseAdmin
    .from('cart_items')
    .update({ quantity })
    .eq('id', itemId)
    .eq('user_id', req.user.id)
    .select()
    .single();

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

// DELETE /api/cart/:itemId
const removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  const { error } = await supabaseAdmin
    .from('cart_items')
    .delete()
    .eq('id', itemId)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, message: 'Item removed from cart' });
});

// DELETE /api/cart - clear the entire cart (used after checkout)
const clearCart = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin.from('cart_items').delete().eq('user_id', req.user.id);

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
