const { supabaseAdmin } = require('../config/supabase');

// Verifies the Supabase access token sent by the mobile app in the
// Authorization: Bearer <token> header, and attaches req.user.
const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Missing authorization token' });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    req.user = data.user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { requireAuth };
