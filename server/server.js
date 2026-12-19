const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ALL_PRODUCTS, CATEGORY_IMAGES } = require('../products.js');

const PORT = Number(process.env.PORT) || 5000;
const ROOT_DIR = path.resolve(__dirname, '..');
const DB_PATH = path.join(__dirname, 'db.json');
const TOKEN_SECRET = process.env.FC_SECRET || 'farmercart-dev-secret-2026';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

const COUPONS = {
  KISAN10: { code: 'KISAN10', type: 'percent', value: 10, maxDiscount: 200, minOrder: 200, desc: '10% off up to ₹200 on orders ₹200+' },
  WELCOME50: { code: 'WELCOME50', type: 'flat', value: 50, maxDiscount: 50, minOrder: 299, desc: 'Flat ₹50 off on orders ₹299+' },
  FREEDEL: { code: 'FREEDEL', type: 'free_delivery', value: 40, maxDiscount: 40, minOrder: 1, desc: 'Free delivery on any order' }
};

function hashPassword(password, salt) {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), usedSalt, 32).toString('hex');
  return `${usedSalt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const candidateHex = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(originalHex, 'hex'), Buffer.from(candidateHex, 'hex'));
}

function createToken(user) {
  const payload = {
    id: user.id,
    name: user.name,
    mobile: user.mobile,
    email: user.email,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function createSeedDB() {
  return {
    users: [
      {
        id: 'u-admin',
        name: 'FarmerCart Admin',
        email: 'admin@farmercart.in',
        mobile: '9876543210',
        village: 'Greater Noida',
        address: 'FarmerCart Hub, Greater Noida, UP - 201310',
        role: 'admin',
        passwordHash: hashPassword('admin123'),
        createdAt: '2026-10-15T09:00:00.000Z'
      },
      {
        id: 'u-farmer-1',
        name: 'Ram Singh',
        email: 'ram.farmer@farmercart.in',
        mobile: '9000000001',
        village: 'Greater Noida',
        address: 'Village Kasna, Greater Noida',
        role: 'farmer',
        farmType: 'Fresh Crops & Seeds',
        experience: 8,
        passwordHash: hashPassword('farmer123'),
        createdAt: '2026-10-16T10:00:00.000Z'
      },
      {
        id: 'u-buyer-1',
        name: 'Utkarsh Sachan',
        email: 'utkarsh@farmercart.in',
        mobile: '9876543211',
        village: 'Greater Noida',
        address: 'Knowledge Park II, Greater Noida - 201306',
        role: 'buyer',
        passwordHash: hashPassword('buyer123'),
        createdAt: '2026-10-17T10:00:00.000Z'
      }
    ],
    products: ALL_PRODUCTS.map(p => ({ ...p, ownerId: 'u-farmer-1' })),
    reviews: [
      {
        id: 'rev-1',
        productId: 101,
        userId: 'u-buyer-1',
        author: 'Utkarsh Sachan',
        rating: 5,
        comment: 'Genuine hybrid tomato seeds, germination rate was around 90%.',
        createdAt: '2026-12-01T10:00:00.000Z'
      },
      {
        id: 'rev-2',
        productId: 201,
        userId: 'u-buyer-1',
        author: 'Ramesh Kumar',
        rating: 5,
        comment: 'Original sealed 45kg Urea bag delivered within 2 days.',
        createdAt: '2026-12-03T12:30:00.000Z'
      },
      {
        id: 'rev-3',
        productId: 401,
        userId: 'u-buyer-1',
        author: 'Anjali Sharma',
        rating: 5,
        comment: 'Sweet Malihabad Dussehri mangoes, packed very neatly.',
        createdAt: '2026-12-05T15:10:00.000Z'
      }
    ],
    carts: {},
    wishlists: {
      'u-buyer-1': [101, 202, 401]
    },
    orders: [
      {
        id: 'FC84210',
        userId: 'u-buyer-1',
        name: 'Utkarsh Sachan',
        phone: '9876543211',
        addr: 'Knowledge Park II',
        city: 'Greater Noida',
        pin: '201306',
        pay: 'Cash on Delivery (COD)',
        coupon: 'WELCOME50',
        subtotal: 508,
        discount: 50,
        delivery: 0,
        total: 458,
        items: [
          { id: 101, name: 'Tomato Seeds - Hybrid (100g)', cat: 'Seed', price: 149, qty: 2, img: 'images/seeds.svg' },
          { id: 401, name: 'Mango (Dussehri) - 1kg', cat: 'Fresh', price: 60, qty: 3, img: 'images/fresh-crops.svg' },
          { id: 402, name: 'Tomato - 1kg', cat: 'Fresh', price: 30, qty: 1, img: 'images/fresh-crops.svg' }
        ],
        status: 'Shipped',
        date: '2026-12-08, 2:15 PM',
        createdAt: '2026-12-08T08:45:00.000Z'
      }
    ],
    supportMessages: []
  };
}

function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    mobile: u.mobile,
    village: u.village || '',
    address: u.address || '',
    role: u.role
  };
}

function computeDiscount(subtotal, delivery, code) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return { valid: false, discount: 0, delivery, message: '' };
  const c = COUPONS[cleanCode];
  if (!c) return { valid: false, discount: 0, delivery, message: 'Invalid coupon code.' };
  if (subtotal < c.minOrder) {
    return { valid: false, discount: 0, delivery, message: `Minimum order of ₹${c.minOrder} required for ${cleanCode}.` };
  }
  if (c.type === 'percent') {
    const disc = Math.min(c.maxDiscount, Math.round((subtotal * c.value) / 100));
    return { valid: true, code: cleanCode, discount: disc, delivery, message: `${cleanCode} applied! You saved ₹${disc}.` };
  }
  if (c.type === 'flat') {
    return { valid: true, code: cleanCode, discount: c.value, delivery, message: `${cleanCode} applied! You saved ₹${c.value}.` };
  }
  if (c.type === 'free_delivery') {
    return { valid: true, code: cleanCode, discount: 0, delivery: 0, message: `${cleanCode} applied! Free delivery unlocked.` };
  }
  return { valid: false, discount: 0, delivery, message: 'Coupon unavailable.' };
}

function sendJSON(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Request payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req, db) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const payload = verifyToken(authHeader.slice(7).trim());
  if (!payload) return null;
  return db.users.find(u => u.id === payload.id) || null;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    if (pathname.startsWith('/api/')) {
      const db = readDB();
      const user = getAuthUser(req, db);

      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJSON(res, 200, { ok: true, service: 'farmercart-api', productsCount: db.products.length });
      }

      // AUTH
      if (req.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readBody(req);
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const mobile = String(body.mobile || '').trim();
        const village = String(body.village || '').trim();
        const address = String(body.address || '').trim();
        const role = body.role === 'farmer' ? 'farmer' : 'buyer';
        const password = String(body.password || '');

        if (!name || !/^\d{10}$/.test(mobile) || password.length < 6) {
          return sendJSON(res, 400, { error: 'Name, 10-digit mobile number, and password (min 6 chars) are required.' });
        }
        const dup = db.users.some(u => u.mobile === mobile || (email && u.email && u.email.toLowerCase() === email));
        if (dup) {
          return sendJSON(res, 409, { error: 'An account with this mobile number or email already exists.' });
        }

        const newUser = {
          id: 'u-' + Date.now(),
          name,
          email: email || `${mobile}@farmercart.in`,
          mobile,
          village: village || 'Greater Noida',
          address,
          role,
          farmType: body.farmType || '',
          experience: Number(body.experience || 0),
          passwordHash: hashPassword(password),
          createdAt: new Date().toISOString()
        };
        db.users.push(newUser);
        writeDB(db);
        return sendJSON(res, 201, { token: createToken(newUser), user: sanitizeUser(newUser) });
      }

      if (req.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readBody(req);
        const identifier = String(body.identifier || '').trim().toLowerCase();
        const password = String(body.password || '');
        const found = db.users.find(u => u.mobile === identifier || (u.email && u.email.toLowerCase() === identifier));
        if (!found || !verifyPassword(password, found.passwordHash)) {
          return sendJSON(res, 401, { error: 'Invalid mobile/email or password.' });
        }
        return sendJSON(res, 200, { token: createToken(found), user: sanitizeUser(found) });
      }

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        return sendJSON(res, 200, { user: sanitizeUser(user) });
      }

      if (req.method === 'PATCH' && pathname === '/api/auth/profile') {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        const body = await readBody(req);
        if (body.name) user.name = String(body.name).trim();
        if (body.village != null) user.village = String(body.village).trim();
        if (body.address != null) user.address = String(body.address).trim();
        writeDB(db);
        return sendJSON(res, 200, { user: sanitizeUser(user) });
      }

      // PRODUCTS
      if (req.method === 'GET' && pathname === '/api/products') {
        const cat = parsedUrl.searchParams.get('cat') || '';
        const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();
        const sort = parsedUrl.searchParams.get('sort') || '';
        const minPrice = Number(parsedUrl.searchParams.get('minPrice') || 0);
        const maxPrice = Number(parsedUrl.searchParams.get('maxPrice') || 9999999);

        let list = db.products.filter(p => {
          if (cat && p.cat !== cat) return false;
          if (p.price < minPrice || p.price > maxPrice) return false;
          if (q && !`${p.name} ${p.cat} ${p.desc || ''} ${p.farmer || ''}`.toLowerCase().includes(q)) return false;
          return true;
        });

        if (sort === 'low') list.sort((a, b) => a.price - b.price);
        if (sort === 'high') list.sort((a, b) => b.price - a.price);
        if (sort === 'rating') list.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));

        return sendJSON(res, 200, { products: list });
      }

      const productDetailMatch = pathname.match(/^\/api\/products\/(\d+)$/);
      if (req.method === 'GET' && productDetailMatch) {
        const id = Number(productDetailMatch[1]);
        const product = db.products.find(p => p.id === id);
        if (!product) return sendJSON(res, 404, { error: 'Product not found' });
        const reviews = db.reviews.filter(r => r.productId === id);
        const related = db.products.filter(p => p.cat === product.cat && p.id !== id).slice(0, 4);
        return sendJSON(res, 200, { product, reviews, related });
      }

      if (req.method === 'POST' && pathname === '/api/products') {
        if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
          return sendJSON(res, 403, { error: 'Please sign in as a Farmer Seller or Admin to list products.' });
        }
        const body = await readBody(req);
        const name = String(body.name || '').trim();
        const cat = String(body.cat || 'Fresh').trim();
        const price = Number(body.price);
        const oldVal = Number(body.old);
        if (!name || !price || price <= 0) {
          return sendJSON(res, 400, { error: 'Product name and valid selling price are required.' });
        }
        const product = {
          id: Date.now(),
          cat,
          name,
          price,
          old: oldVal > price ? oldVal : Math.round(price * 1.3),
          rating: '4.7',
          reviews: '1',
          emoji: body.emoji || '🌾',
          img: CATEGORY_IMAGES[cat] || 'images/fresh-crops.svg',
          stock: String(body.stock || 'In Stock').trim(),
          desc: String(body.desc || 'Direct farm fresh listing').trim(),
          tag: 'NEW',
          seller: 'FarmerCart',
          farmer: String(body.farmer || user.name).trim(),
          mobile: String(body.mobile || user.mobile).trim(),
          phone: String(body.mobile || user.mobile).trim(),
          village: String(body.village || user.village || 'Greater Noida').trim(),
          ownerId: user.id
        };
        db.products.unshift(product);
        writeDB(db);
        return sendJSON(res, 201, { product });
      }

      if (req.method === 'DELETE' && productDetailMatch) {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        const id = Number(productDetailMatch[1]);
        const prod = db.products.find(p => p.id === id);
        if (!prod) return sendJSON(res, 404, { error: 'Product not found' });
        if (user.role !== 'admin' && prod.ownerId !== user.id) {
          return sendJSON(res, 403, { error: 'Only Admin or the product owner can delete this listing.' });
        }
        db.products = db.products.filter(p => p.id !== id);
        writeDB(db);
        return sendJSON(res, 200, { deleted: true, id });
      }

      // REVIEWS
      const reviewRoute = pathname.match(/^\/api\/products\/(\d+)\/reviews$/);
      if (req.method === 'POST' && reviewRoute) {
        if (!user) return sendJSON(res, 401, { error: 'Please sign in to write a product review.' });
        const productId = Number(reviewRoute[1]);
        const prod = db.products.find(p => p.id === productId);
        if (!prod) return sendJSON(res, 404, { error: 'Product not found' });
        const body = await readBody(req);
        const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
        const comment = String(body.comment || '').trim();
        if (!comment) return sendJSON(res, 400, { error: 'Please write a short review comment.' });

        const review = {
          id: 'rev-' + Date.now(),
          productId,
          userId: user.id,
          author: user.name,
          rating,
          comment,
          createdAt: new Date().toISOString()
        };
        db.reviews.unshift(review);

        const prodReviews = db.reviews.filter(r => r.productId === productId);
        const avg = prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length;
        prod.rating = avg.toFixed(1);
        prod.reviews = String(prodReviews.length);
        writeDB(db);
        return sendJSON(res, 201, { review, product: prod });
      }

      // CART & WISHLIST
      if (req.method === 'GET' && pathname === '/api/cart') {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        return sendJSON(res, 200, { cart: db.carts[user.id] || [] });
      }

      if (req.method === 'PUT' && pathname === '/api/cart') {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        const body = await readBody(req);
        db.carts[user.id] = Array.isArray(body.cart) ? body.cart : [];
        writeDB(db);
        return sendJSON(res, 200, { cart: db.carts[user.id] });
      }

      if (req.method === 'GET' && pathname === '/api/wishlist') {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        const ids = db.wishlists[user.id] || [];
        const items = db.products.filter(p => ids.includes(p.id));
        return sendJSON(res, 200, { ids, items });
      }

      if (req.method === 'POST' && pathname === '/api/wishlist/toggle') {
        if (!user) return sendJSON(res, 401, { error: 'Please sign in to save items to your wishlist.' });
        const body = await readBody(req);
        const id = Number(body.productId);
        const list = db.wishlists[user.id] || [];
        const idx = list.indexOf(id);
        let added = false;
        if (idx >= 0) list.splice(idx, 1);
        else {
          list.unshift(id);
          added = true;
        }
        db.wishlists[user.id] = list;
        writeDB(db);
        return sendJSON(res, 200, { added, ids: list });
      }

      // COUPONS
      if (req.method === 'POST' && pathname === '/api/coupons/validate') {
        const body = await readBody(req);
        const subtotal = Number(body.subtotal || 0);
        const baseDelivery = subtotal >= 499 ? 0 : 40;
        const result = computeDiscount(subtotal, baseDelivery, body.code);
        return sendJSON(res, result.valid ? 200 : 400, result);
      }

      // ORDERS
      if (req.method === 'GET' && pathname === '/api/orders') {
        if (!user) return sendJSON(res, 401, { error: 'Please sign in to view your orders.' });
        const orders = user.role === 'admin'
          ? db.orders
          : db.orders.filter(o => o.userId === user.id || o.phone === user.mobile);
        return sendJSON(res, 200, { orders });
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const body = await readBody(req);
        const items = Array.isArray(body.items) ? body.items : [];
        const name = String(body.name || '').trim();
        const phone = String(body.phone || '').trim();
        const addr = String(body.addr || '').trim();
        const city = String(body.city || '').trim();
        const pin = String(body.pin || '').trim();
        const pay = String(body.pay || 'Cash on Delivery (COD)');

        if (!items.length || !name || !/^\d{10}$/.test(phone) || !addr) {
          return sendJSON(res, 400, { error: 'Cart items, name, 10-digit phone, and full address are required.' });
        }

        const verifiedItems = items.map(ci => {
          const prod = db.products.find(p => p.id === Number(ci.id));
          const price = prod ? prod.price : Number(ci.price) || 0;
          return {
            id: Number(ci.id),
            name: prod ? prod.name : ci.name,
            cat: prod ? prod.cat : (ci.cat || 'Product'),
            price,
            qty: Math.max(1, Number(ci.qty) || 1),
            img: prod ? prod.img : (ci.img || 'images/seeds.svg')
          };
        });

        const subtotal = verifiedItems.reduce((s, i) => s + i.price * i.qty, 0);
        const baseDelivery = subtotal >= 499 ? 0 : 40;
        const couponRes = body.coupon ? computeDiscount(subtotal, baseDelivery, body.coupon) : { valid: false, discount: 0, delivery: baseDelivery };
        const discount = couponRes.valid ? couponRes.discount : 0;
        const delivery = couponRes.valid ? couponRes.delivery : baseDelivery;
        const total = Math.max(0, subtotal - discount + delivery);

        const order = {
          id: 'FC' + Math.floor(10000 + Math.random() * 90000),
          userId: user ? user.id : null,
          name,
          phone,
          addr,
          city,
          pin,
          pay,
          coupon: couponRes.valid ? couponRes.code : '',
          subtotal,
          discount,
          delivery,
          total,
          items: verifiedItems,
          status: 'Ordered',
          date: new Date().toLocaleString('en-IN'),
          createdAt: new Date().toISOString()
        };

        db.orders.unshift(order);
        if (user) db.carts[user.id] = [];
        writeDB(db);
        return sendJSON(res, 201, { order });
      }

      const orderStatusRoute = pathname.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/status$/);
      if (req.method === 'PATCH' && orderStatusRoute) {
        if (!user || (user.role !== 'admin' && user.role !== 'farmer')) {
          return sendJSON(res, 403, { error: 'Admin or Farmer Seller login required to update order status.' });
        }
        const order = db.orders.find(o => o.id === orderStatusRoute[1]);
        if (!order) return sendJSON(res, 404, { error: 'Order not found' });
        const body = await readBody(req);
        const validStatuses = ['Ordered', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(body.status)) {
          return sendJSON(res, 400, { error: 'Invalid order status' });
        }
        order.status = body.status;
        writeDB(db);
        return sendJSON(res, 200, { order });
      }

      const orderCancelRoute = pathname.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/cancel$/);
      if (req.method === 'PATCH' && orderCancelRoute) {
        if (!user) return sendJSON(res, 401, { error: 'Authentication required' });
        const order = db.orders.find(o => o.id === orderCancelRoute[1]);
        if (!order) return sendJSON(res, 404, { error: 'Order not found' });
        if (user.role !== 'admin' && order.userId !== user.id && order.phone !== user.mobile) {
          return sendJSON(res, 403, { error: 'You cannot cancel someone else\'s order.' });
        }
        if (order.status !== 'Ordered') {
          return sendJSON(res, 400, { error: 'Only orders in Ordered status can be cancelled.' });
        }
        order.status = 'Cancelled';
        writeDB(db);
        return sendJSON(res, 200, { order });
      }

      // FARMERS DIRECTORY
      if (req.method === 'GET' && pathname === '/api/farmers') {
        const farmers = db.users.filter(u => u.role === 'farmer').map(u => ({
          id: u.id,
          name: u.name,
          mobile: u.mobile,
          village: u.village,
          type: u.farmType || 'All Types',
          exp: u.experience || 0
        }));
        return sendJSON(res, 200, { farmers });
      }

      // SUPPORT TICKETS
      if (req.method === 'GET' && pathname === '/api/support') {
        if (!user || user.role !== 'admin') return sendJSON(res, 403, { error: 'Admin access required' });
        return sendJSON(res, 200, { messages: db.supportMessages });
      }

      if (req.method === 'POST' && pathname === '/api/support') {
        const body = await readBody(req);
        const name = String(body.name || '').trim();
        const phone = String(body.phone || '').trim();
        const message = String(body.message || '').trim();
        if (!name || !message) return sendJSON(res, 400, { error: 'Name and message are required.' });
        const ticket = {
          id: 'SUP-' + Math.floor(1000 + Math.random() * 9000),
          name,
          phone,
          message,
          status: 'Open',
          createdAt: new Date().toISOString()
        };
        db.supportMessages.unshift(ticket);
        writeDB(db);
        return sendJSON(res, 201, { ticket });
      }

      return sendJSON(res, 404, { error: 'API endpoint not found' });
    }

    // Static files (never expose /server)
    const reqPath = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
    if (reqPath.startsWith('/server') || reqPath.includes('..')) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    const filePath = path.normalize(path.join(ROOT_DIR, reqPath));
    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      return fs.createReadStream(filePath).pipe(res);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  } catch (err) {
    sendJSON(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, () => {
  console.log(`FarmerCart API & Store server running on http://localhost:${PORT}`);
});
