import { supabase } from './supabase';

const API_URL = process.env.EXPO_PUBLIC_API_URL;
console.log('API URL:', API_URL);

// Attaches the current Supabase access token to every request so the
// backend's requireAuth middleware can identify the user.
async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(await authHeader()),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }

  return json;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

// ---------- Feature-specific helpers ----------

export const ProductsAPI = {
  list: (params = '') => api.get(`/products${params}`),
  getById: (id) => api.get(`/products/${id}`),
  search: (q) => api.get(`/products/search?q=${encodeURIComponent(q)}`),
  categories: () => api.get('/products/categories'),
};

export const CartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1, size = null, color = null) =>
    api.post('/cart', { productId, quantity, size, color }),
  updateQuantity: (itemId, quantity) => api.put(`/cart/${itemId}`, { quantity }),
  remove: (itemId) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart'),
};

export const OrdersAPI = {
  list: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
};

export const PaymentsAPI = {
  createPaymentIntent: () => api.post('/payments/create-payment-intent', {}),
  confirmOrder: (paymentIntentId, shippingAddress) =>
    api.post('/payments/confirm-order', { paymentIntentId, shippingAddress }),
};

export default api;
