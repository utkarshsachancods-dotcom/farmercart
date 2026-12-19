// FarmerCart Dual-Mode API Client
// Connects to Node.js REST API (server/server.js) when available, and seamlessly falls back to localStorage on GitHub Pages.

(function () {
  const TOKEN_KEY = 'fc_auth_token';
  const USER_KEY = 'fc_auth_user';
  const API_BASE_KEY = 'fc_api_base';
  const DB_USERS_KEY = 'fc_db_users_v2';
  const DB_CUSTOM_PRODUCTS_KEY = 'fc_db_custom_products_v2';
  const DB_DELETED_IDS_KEY = 'fc_db_deleted_ids_v2';
  const DB_REVIEWS_KEY = 'fc_db_reviews_v2';
  const DB_WISHLIST_KEY = 'fc_wishlist';
  const DB_ORDERS_KEY = 'fc_orders';
  const DB_SUPPORT_KEY = 'fc_support_tickets';

  const COUPONS = {
    KISAN10: { code: 'KISAN10', type: 'percent', value: 10, maxDiscount: 200, minOrder: 200 },
    WELCOME50: { code: 'WELCOME50', type: 'flat', value: 50, maxDiscount: 50, minOrder: 299 },
    FREEDEL: { code: 'FREEDEL', type: 'free_delivery', value: 40, maxDiscount: 40, minOrder: 1 }
  };

  const SEED_USERS = [
    { id: 'u-admin', name: 'FarmerCart Admin', email: 'admin@farmercart.in', mobile: '9876543210', village: 'Greater Noida', address: 'FarmerCart Hub, Greater Noida, UP - 201310', role: 'admin', password: 'admin123' },
    { id: 'u-farmer-1', name: 'Ram Singh', email: 'ram.farmer@farmercart.in', mobile: '9000000001', village: 'Greater Noida', address: 'Village Kasna, Greater Noida', role: 'farmer', farmType: 'Fresh Crops & Seeds', experience: 8, password: 'farmer123' },
    { id: 'u-buyer-1', name: 'Utkarsh Sachan', email: 'utkarsh@farmercart.in', mobile: '9876543211', village: 'Greater Noida', address: 'Knowledge Park II, Greater Noida - 201306', role: 'buyer', password: 'buyer123' }
  ];

  const SEED_REVIEWS = [
    { id: 'rev-1', productId: 101, author: 'Utkarsh Sachan', rating: 5, comment: 'Genuine hybrid tomato seeds, germination rate was around 90%.', createdAt: '2026-12-01T10:00:00.000Z' },
    { id: 'rev-2', productId: 201, author: 'Ramesh Kumar', rating: 5, comment: 'Original sealed 45kg Urea bag delivered within 2 days.', createdAt: '2026-12-03T12:30:00.000Z' },
    { id: 'rev-3', productId: 401, author: 'Anjali Sharma', rating: 5, comment: 'Sweet Malihabad Dussehri mangoes, packed very neatly.', createdAt: '2026-12-05T15:10:00.000Z' }
  ];

  let detectedBase = null;
  let mode = 'checking';

  function getLocalUsers() {
    const raw = localStorage.getItem(DB_USERS_KEY);
    if (!raw) {
      localStorage.setItem(DB_USERS_KEY, JSON.stringify(SEED_USERS));
      return JSON.parse(JSON.stringify(SEED_USERS));
    }
    return JSON.parse(raw);
  }

  function getLocalReviews() {
    const raw = localStorage.getItem(DB_REVIEWS_KEY);
    if (!raw) {
      localStorage.setItem(DB_REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
      return JSON.parse(JSON.stringify(SEED_REVIEWS));
    }
    return JSON.parse(raw);
  }

  function getLocalCatalog() {
    const base = Array.isArray(window.ALL_PRODUCTS) ? window.ALL_PRODUCTS : [];
    const custom = JSON.parse(localStorage.getItem(DB_CUSTOM_PRODUCTS_KEY) || '[]');
    const legacyFarmer = JSON.parse(localStorage.getItem('fc_farmer_products') || '[]');
    const legacyCustom = JSON.parse(localStorage.getItem('fc_custom_products') || '[]');
    const deleted = new Set(JSON.parse(localStorage.getItem(DB_DELETED_IDS_KEY) || '[]').map(String));
    const seen = new Set();
    const out = [];
    [...custom, ...legacyFarmer, ...legacyCustom, ...base].forEach(p => {
      if (!p || p.id == null) return;
      const key = String(p.id);
      if (deleted.has(key) || seen.has(key)) return;
      seen.add(key);
      out.push(Object.assign({}, p, {
        img: p.img || (window.CATEGORY_IMAGES && window.CATEGORY_IMAGES[p.cat]) || 'images/seeds.svg'
      }));
    });
    return out;
  }

  function computeCouponLocal(subtotal, delivery, code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) return { valid: false, discount: 0, delivery, message: '' };
    const c = COUPONS[clean];
    if (!c) return { valid: false, discount: 0, delivery, message: 'Invalid coupon code.' };
    if (subtotal < c.minOrder) return { valid: false, discount: 0, delivery, message: `Minimum order of ₹${c.minOrder} required for ${clean}.` };
    if (c.type === 'percent') {
      const disc = Math.min(c.maxDiscount, Math.round((subtotal * c.value) / 100));
      return { valid: true, code: clean, discount: disc, delivery, message: `${clean} applied! You saved ₹${disc}.` };
    }
    if (c.type === 'flat') {
      return { valid: true, code: clean, discount: c.value, delivery, message: `${clean} applied! You saved ₹${c.value}.` };
    }
    return { valid: true, code: clean, discount: 0, delivery: 0, message: `${clean} applied! Free delivery unlocked.` };
  }

  async function probeBackend() {
    const candidates = [];
    const custom = localStorage.getItem(API_BASE_KEY);
    if (custom) candidates.push(custom.replace(/\/$/, ''));
    if (location.protocol.startsWith('http')) {
      candidates.push(location.origin);
      if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        candidates.push('http://localhost:5000');
      }
    }

    for (const base of [...new Set(candidates)]) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 800);
        const res = await fetch(`${base}/api/health`, { signal: ctrl.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.service === 'farmercart-api') {
            detectedBase = base;
            mode = 'backend';
            return mode;
          }
        }
      } catch {
        // Ignore probe failures
      }
    }
    mode = 'local';
    return mode;
  }

  async function request(path, options) {
    if (mode === 'checking') await probeBackend();
    if (mode !== 'backend' || !detectedBase) throw new Error('NO_BACKEND');
    const headers = Object.assign({ 'Content-Type': 'application/json' }, (options && options.headers) || {});
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${detectedBase}${path}`, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  window.FarmerAPI = {
    async init() {
      await probeBackend();
      if (mode === 'backend' && localStorage.getItem(TOKEN_KEY)) {
        try {
          const me = await request('/api/auth/me');
          localStorage.setItem(USER_KEY, JSON.stringify(me.user));
        } catch {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }
      return mode;
    },

    getMode() { return mode; },
    getApiBase() { return detectedBase || localStorage.getItem(API_BASE_KEY) || ''; },
    setApiBase(url) {
      const clean = String(url || '').trim().replace(/\/$/, '');
      if (clean) localStorage.setItem(API_BASE_KEY, clean);
      else localStorage.removeItem(API_BASE_KEY);
      mode = 'checking';
      detectedBase = null;
    },

    getCurrentUser() {
      try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }
      catch { return null; }
    },

    logout() {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },

    async register(payload) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        const data = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return data;
      }
      const users = getLocalUsers();
      const mobile = String(payload.mobile || '').trim();
      const email = String(payload.email || '').trim().toLowerCase() || `${mobile}@farmercart.in`;
      if (!payload.name || !/^\d{10}$/.test(mobile) || String(payload.password || '').length < 6) {
        throw new Error('Name, 10-digit mobile number, and password (min 6 chars) are required.');
      }
      if (users.some(u => u.mobile === mobile || u.email.toLowerCase() === email)) {
        throw new Error('An account with this mobile number or email already exists.');
      }
      const user = {
        id: 'u-' + Date.now(),
        name: payload.name.trim(),
        email,
        mobile,
        village: (payload.village || 'Greater Noida').trim(),
        address: (payload.address || '').trim(),
        role: payload.role === 'farmer' ? 'farmer' : 'buyer',
        farmType: payload.farmType || '',
        experience: Number(payload.experience || 0),
        password: payload.password
      };
      users.push(user);
      localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));
      const safe = { id: user.id, name: user.name, email: user.email, mobile: user.mobile, village: user.village, address: user.address, role: user.role };
      localStorage.setItem(TOKEN_KEY, 'local-' + user.id);
      localStorage.setItem(USER_KEY, JSON.stringify(safe));
      return { token: 'local-' + user.id, user: safe };
    },

    async login(identifier, password) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        const data = await request('/api/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }) });
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return data;
      }
      const id = String(identifier || '').trim().toLowerCase();
      const found = getLocalUsers().find(u => u.mobile === id || (u.email && u.email.toLowerCase() === id));
      if (!found || found.password !== password) throw new Error('Invalid mobile/email or password.');
      const safe = { id: found.id, name: found.name, email: found.email, mobile: found.mobile, village: found.village || '', address: found.address || '', role: found.role };
      localStorage.setItem(TOKEN_KEY, 'local-' + found.id);
      localStorage.setItem(USER_KEY, JSON.stringify(safe));
      return { token: 'local-' + found.id, user: safe };
    },

    async getProducts() {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        const data = await request('/api/products');
        return data.products || [];
      }
      return getLocalCatalog();
    },

    async getProductDetail(id) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request(`/api/products/${id}`);
      }
      const catalog = getLocalCatalog();
      const product = catalog.find(p => String(p.id) === String(id));
      if (!product) throw new Error('Product not found');
      const reviews = getLocalReviews().filter(r => String(r.productId) === String(id));
      const related = catalog.filter(p => p.cat === product.cat && String(p.id) !== String(id)).slice(0, 4);
      return { product, reviews, related };
    },

    async createProduct(payload) {
      const current = this.getCurrentUser();
      if (!current || (current.role !== 'farmer' && current.role !== 'admin')) {
        throw new Error('Please sign in as a Farmer Seller or Admin to list products.');
      }
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request('/api/products', { method: 'POST', body: JSON.stringify(payload) });
      }
      const price = Number(payload.price);
      const oldVal = Number(payload.old);
      if (!payload.name || !price || price <= 0) throw new Error('Product name and valid selling price are required.');
      const product = {
        id: Date.now(),
        cat: payload.cat || 'Fresh',
        name: payload.name.trim(),
        price,
        old: oldVal > price ? oldVal : Math.round(price * 1.3),
        rating: '4.7',
        reviews: '1',
        img: (window.CATEGORY_IMAGES && window.CATEGORY_IMAGES[payload.cat]) || 'images/fresh-crops.svg',
        stock: payload.stock || 'In Stock',
        desc: payload.desc || 'Direct farm fresh listing',
        tag: 'NEW',
        seller: 'FarmerCart',
        farmer: payload.farmer || current.name,
        mobile: payload.mobile || current.mobile,
        village: payload.village || current.village || 'Greater Noida',
        ownerId: current.id
      };
      const custom = JSON.parse(localStorage.getItem(DB_CUSTOM_PRODUCTS_KEY) || '[]');
      custom.unshift(product);
      localStorage.setItem(DB_CUSTOM_PRODUCTS_KEY, JSON.stringify(custom));
      return { product };
    },

    async deleteProduct(id) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request(`/api/products/${id}`, { method: 'DELETE' });
      }
      const custom = JSON.parse(localStorage.getItem(DB_CUSTOM_PRODUCTS_KEY) || '[]').filter(p => String(p.id) !== String(id));
      localStorage.setItem(DB_CUSTOM_PRODUCTS_KEY, JSON.stringify(custom));
      const deleted = JSON.parse(localStorage.getItem(DB_DELETED_IDS_KEY) || '[]');
      deleted.push(Number(id));
      localStorage.setItem(DB_DELETED_IDS_KEY, JSON.stringify(deleted));
      return { deleted: true, id };
    },

    async addReview(productId, rating, comment) {
      const current = this.getCurrentUser();
      if (!current) throw new Error('Please sign in to submit a review.');
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request(`/api/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify({ rating, comment }) });
      }
      const reviews = getLocalReviews();
      const review = {
        id: 'rev-' + Date.now(),
        productId: Number(productId),
        author: current.name,
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment: String(comment || '').trim(),
        createdAt: new Date().toISOString()
      };
      reviews.unshift(review);
      localStorage.setItem(DB_REVIEWS_KEY, JSON.stringify(reviews));
      return { review };
    },

    async syncCart(cart) {
      if (mode === 'backend' && this.getCurrentUser()) {
        try { await request('/api/cart', { method: 'PUT', body: JSON.stringify({ cart }) }); } catch {}
      }
    },

    getWishlistIds() {
      try { return JSON.parse(localStorage.getItem(DB_WISHLIST_KEY) || '[]').map(Number); }
      catch { return []; }
    },

    async toggleWishlist(productId) {
      const id = Number(productId);
      if (mode === 'backend' && this.getCurrentUser()) {
        const res = await request('/api/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId: id }) });
        localStorage.setItem(DB_WISHLIST_KEY, JSON.stringify(res.ids));
        return res;
      }
      const ids = this.getWishlistIds();
      const idx = ids.indexOf(id);
      let added = false;
      if (idx >= 0) ids.splice(idx, 1);
      else { ids.unshift(id); added = true; }
      localStorage.setItem(DB_WISHLIST_KEY, JSON.stringify(ids));
      return { added, ids };
    },

    async validateCoupon(subtotal, code) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        try {
          return await request('/api/coupons/validate', { method: 'POST', body: JSON.stringify({ subtotal, code }) });
        } catch (err) {
          return { valid: false, discount: 0, delivery: subtotal >= 499 ? 0 : 40, message: err.message };
        }
      }
      return computeCouponLocal(subtotal, subtotal >= 499 ? 0 : 40, code);
    },

    async createOrder(payload) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
      }
      const subtotal = (payload.items || []).reduce((s, c) => s + c.price * (Number(c.qty) || 1), 0);
      const baseDel = subtotal >= 499 ? 0 : 40;
      const cRes = payload.coupon ? computeCouponLocal(subtotal, baseDel, payload.coupon) : { valid: false, discount: 0, delivery: baseDel };
      const discount = cRes.valid ? cRes.discount : 0;
      const delivery = cRes.valid ? cRes.delivery : baseDel;
      const order = {
        id: 'FC' + Math.floor(10000 + Math.random() * 90000),
        userId: this.getCurrentUser() ? this.getCurrentUser().id : null,
        name: payload.name,
        phone: payload.phone,
        addr: payload.addr,
        city: payload.city,
        pin: payload.pin,
        pay: payload.pay,
        coupon: cRes.valid ? cRes.code : '',
        subtotal,
        discount,
        delivery,
        total: Math.max(0, subtotal - discount + delivery),
        items: payload.items,
        status: 'Ordered',
        date: new Date().toLocaleString('en-IN')
      };
      const orders = JSON.parse(localStorage.getItem(DB_ORDERS_KEY) || '[]');
      orders.unshift(order);
      localStorage.setItem(DB_ORDERS_KEY, JSON.stringify(orders));
      localStorage.setItem('fc_cart', '[]');
      return { order };
    },

    async getOrders() {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend' && this.getCurrentUser()) {
        const data = await request('/api/orders');
        return data.orders || [];
      }
      return JSON.parse(localStorage.getItem(DB_ORDERS_KEY) || '[]');
    },

    async updateOrderStatus(orderId, status) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request(`/api/orders/${orderId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      }
      const orders = JSON.parse(localStorage.getItem(DB_ORDERS_KEY) || '[]');
      const ord = orders.find(o => o.id === orderId);
      if (ord) { ord.status = status; localStorage.setItem(DB_ORDERS_KEY, JSON.stringify(orders)); }
      return { order: ord };
    },

    async cancelOrder(orderId) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request(`/api/orders/${orderId}/cancel`, { method: 'PATCH' });
      }
      const orders = JSON.parse(localStorage.getItem(DB_ORDERS_KEY) || '[]');
      const ord = orders.find(o => o.id === orderId);
      if (ord && ord.status === 'Ordered') {
        ord.status = 'Cancelled';
        localStorage.setItem(DB_ORDERS_KEY, JSON.stringify(orders));
      }
      return { order: ord };
    },

    async getFarmers() {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        const data = await request('/api/farmers');
        return data.farmers || [];
      }
      return getLocalUsers().filter(u => u.role === 'farmer');
    },

    async submitSupport(name, phone, message) {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        return await request('/api/support', { method: 'POST', body: JSON.stringify({ name, phone, message }) });
      }
      const tickets = JSON.parse(localStorage.getItem(DB_SUPPORT_KEY) || '[]');
      const ticket = { id: 'SUP-' + Math.floor(1000 + Math.random() * 9000), name, phone, message, status: 'Open', createdAt: new Date().toISOString() };
      tickets.unshift(ticket);
      localStorage.setItem(DB_SUPPORT_KEY, JSON.stringify(tickets));
      return { ticket };
    },

    async getSupportTickets() {
      if (mode === 'checking') await probeBackend();
      if (mode === 'backend') {
        const data = await request('/api/support');
        return data.messages || [];
      }
      return JSON.parse(localStorage.getItem(DB_SUPPORT_KEY) || '[]');
    }
  };
})();
