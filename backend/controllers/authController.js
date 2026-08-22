const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// Most auth (signup/login/token refresh) actually happens directly on the
// mobile client via the Supabase JS SDK. These endpoints are optional
// server-side wrappers, useful if you want to keep the Supabase keys off
// the client entirely, or add custom logic (e.g. welcome emails).

const signup = asyncHandler(async (req, res) => {
  const { email, password, fullName } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const { data, error } = await supabaseAdmin.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName || '' } },
  });

  if (error) return res.status(400).json({ success: false, message: error.message });

  // Create a matching profile row
  if (data.user) {
    await supabaseAdmin.from('profiles').insert({
      id: data.user.id,
      full_name: fullName || '',
      email,
    });
  }

  res.status(201).json({ success: true, data });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });

  if (error) return res.status(401).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

const logout = asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1];
  await supabaseAdmin.auth.admin.signOut(token);
  res.json({ success: true, message: 'Logged out' });
});

const getProfile = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', req.user.id)
    .single();

  if (error) return res.status(404).json({ success: false, message: 'Profile not found' });

  res.json({ success: true, data });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, address, city, country, avatarUrl } = req.body;

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({
      full_name: fullName,
      phone,
      address,
      city,
      country,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', req.user.id)
    .select()
    .single();

  if (error) return res.status(400).json({ success: false, message: error.message });

  res.json({ success: true, data });
});

module.exports = { signup, login, logout, getProfile, updateProfile };
