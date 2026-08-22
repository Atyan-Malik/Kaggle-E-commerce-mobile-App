const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/products?category=&page=&limit=&sort=
const getProducts = asyncHandler(async (req, res) => {
  const { category, page = 1, limit = 20, sort = 'created_at.desc' } = req.query;
  const [sortField, sortDir] = sort.split('.');

  const from = (Number(page) - 1) * Number(limit);
  const to = from + Number(limit) - 1;

  let query = supabaseAdmin.from('products').select('*', { count: 'exact' });

  if (category) query = query.eq('category_id', category);

  query = query.order(sortField, { ascending: sortDir !== 'desc' }).range(from, to);

  const { data, error, count } = await query;

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({
    success: true,
    data,
    pagination: { page: Number(page), limit: Number(limit), total: count },
  });
});

// GET /api/products/search?q=
const searchProducts = asyncHandler(async (req, res) => {
  const { q = '' } = req.query;

  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .ilike('name', `%${q}%`)
    .limit(30);

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

// GET /api/products/categories
const getCategories = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin.from('categories').select('*').order('name');

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

// GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*, categories(name)')
    .eq('id', id)
    .single();

  if (error) return res.status(404).json({ success: false, message: 'Product not found' });

  res.json({ success: true, data });
});

module.exports = { getProducts, getProductById, getCategories, searchProducts };
