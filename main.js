// FarmerCart - Shared Utilities, Cart, Wishlist, Auth Header, Search & Language

(function () {
  const HI_MAP = {
    'Home': 'होम',
    'All Products': 'सभी उत्पाद',
    'Seeds': 'बीज',
    'Fertilizer': 'खाद',
    'Pesticides': 'कीटनाशक',
    'Fresh Crops': 'ताज़ा फसलें',
    'Grocery': 'किराना',
    'Crop Info': 'फसल जानकारी',
    'Farmer Products': 'किसान उत्पाद',
    'Wishlist': 'पसंदीदा',
    'Become Seller': 'विक्रेता बनें',
    'My Orders': 'मेरे ऑर्डर',
    'Help': 'मदद',
    'Login': 'लॉगिन',
    'Top Categories': 'मुख्य श्रेणियाँ',
    'Deals of the Day - Direct From Farmer': 'आज के विशेष ऑफर - सीधे किसान से',
    'Why FarmerCart?': 'FarmerCart क्यों चुनें?'
  };

  window.esc = function (val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  window.getCatalog = function () {
    const base = Array.isArray(window.ALL_PRODUCTS) ? window.ALL_PRODUCTS : [];
    const dbCustom = JSON.parse(localStorage.getItem('fc_db_custom_products_v2') || '[]');
    const farmerProducts = JSON.parse(localStorage.getItem('fc_farmer_products') || '[]');
    const customProducts = JSON.parse(localStorage.getItem('fc_custom_products') || '[]');
    const deleted = new Set(JSON.parse(localStorage.getItem('fc_db_deleted_ids_v2') || '[]').map(String));
    const seen = new Set();
    const merged = [];
    [...dbCustom, ...farmerProducts, ...customProducts, ...base].forEach(item => {
      if (!item || item.id == null) return;
      const key = String(item.id);
      if (deleted.has(key) || seen.has(key)) return;
      seen.add(key);
      if (!item.img && window.CATEGORY_IMAGES) {
        item.img = window.CATEGORY_IMAGES[item.cat] || 'images/seeds.svg';
      }
      merged.push(item);
    });
    return merged;
  };

  window.showToast = function (message) {
    let toast = document.getElementById('fcToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'fcToast';
      toast.className = 'fc-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window._fcToastTimer);
    window._fcToastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  };

  window.updateCartCount = function () {
    const cart = JSON.parse(localStorage.getItem('fc_cart') || '[]');
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
    document.querySelectorAll('#cartCount, .cart-count-val').forEach(el => {
      el.textContent = totalQty;
    });
  };

  window.updateWishlistCount = function () {
    const ids = window.FarmerAPI ? window.FarmerAPI.getWishlistIds() : JSON.parse(localStorage.getItem('fc_wishlist') || '[]');
    document.querySelectorAll('#wishCount').forEach(el => {
      el.textContent = ids.length;
    });
  };

  window.addToCart = function (id, qtyToAdd) {
    const qty = Math.max(1, Number(qtyToAdd) || 1);
    const catalog = window._fcLiveCatalog || window.getCatalog();
    const product = catalog.find(x => String(x.id) === String(id));
    if (!product) return;
    const cart = JSON.parse(localStorage.getItem('fc_cart') || '[]');
    const existing = cart.find(x => String(x.id) === String(id));
    if (existing) {
      existing.qty = (Number(existing.qty) || 1) + qty;
    } else {
      cart.push({ ...product, qty });
    }
    localStorage.setItem('fc_cart', JSON.stringify(cart));
    if (window.FarmerAPI) window.FarmerAPI.syncCart(cart);
    window.updateCartCount();
    window.showToast(product.name + ' added to cart!');
  };

  window.buyNow = function (id, qtyToAdd) {
    window.addToCart(id, qtyToAdd);
    location.href = 'cart.html';
  };

  window.handleWishlistClick = async function (btn, productId) {
    try {
      if (!window.FarmerAPI) return;
      const res = await window.FarmerAPI.toggleWishlist(productId);
      btn.classList.toggle('saved', res.added);
      btn.textContent = res.added ? '❤️' : '🤍';
      btn.setAttribute('aria-pressed', res.added ? 'true' : 'false');
      window.updateWishlistCount();
      window.showToast(res.added ? 'Saved to Wishlist!' : 'Removed from Wishlist');
    } catch (err) {
      window.showToast(err.message);
    }
  };

  window.searchFromHeader = function (event) {
    if (event) event.preventDefault();
    const input = document.getElementById('headerSearch');
    const query = input ? input.value.trim() : '';
    localStorage.setItem('fc_search', query);
    location.href = query ? 'available.html?q=' + encodeURIComponent(query) : 'available.html';
    return false;
  };

  window.toggleNav = function () {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('menuToggleBtn');
    if (!nav || !btn) return;
    const isOpen = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    btn.textContent = isOpen ? '✕ Close' : '☰ Menu';
  };

  window.logoutUser = function () {
    if (window.FarmerAPI) window.FarmerAPI.logout();
    window.refreshHeaderSession();
    window.showToast('Logged out successfully.');
    if (typeof window.onAuthChanged === 'function') window.onAuthChanged();
  };

  window.refreshHeaderSession = function () {
    const actions = document.querySelector('.header-actions');
    if (!actions) return;

    const user = window.FarmerAPI ? window.FarmerAPI.getCurrentUser() : null;
    const mode = window.FarmerAPI ? window.FarmerAPI.getMode() : 'local';

    let modePill = document.getElementById('fcModePill');
    if (!modePill) {
      modePill = document.createElement('span');
      modePill.id = 'fcModePill';
      modePill.className = 'mode-pill';
      actions.prepend(modePill);
    }
    modePill.textContent = mode === 'backend' ? '🟢 Backend DB' : '🟡 Demo Mode';
    modePill.classList.toggle('online', mode === 'backend');

    // Add Wishlist link in header if not already present
    if (!document.getElementById('headWishLink')) {
      const wishLink = document.createElement('a');
      wishLink.id = 'headWishLink';
      wishLink.href = 'wishlist.html';
      wishLink.className = 'head-btn';
      wishLink.innerHTML = '❤️ <span id="wishCount">0</span>';
      wishLink.title = 'My Wishlist';
      const cartBtn = actions.querySelector('.head-cart');
      if (cartBtn) actions.insertBefore(wishLink, cartBtn);
      else actions.appendChild(wishLink);
    }

    const loginBtn = actions.querySelector('a[href="login.html"]');
    let userPill = document.getElementById('fcUserPill');
    let logoutBtn = document.getElementById('fcLogoutBtn');

    if (user) {
      if (loginBtn) loginBtn.classList.add('hidden');
      if (!userPill) {
        userPill = document.createElement('span');
        userPill.id = 'fcUserPill';
        userPill.className = 'user-pill';
        actions.insertBefore(userPill, document.getElementById('headWishLink'));
      }
      userPill.textContent = `👤 ${user.name.split(' ')[0]} (${user.role})`;
      userPill.classList.remove('hidden');

      if (!logoutBtn) {
        logoutBtn = document.createElement('button');
        logoutBtn.id = 'fcLogoutBtn';
        logoutBtn.type = 'button';
        logoutBtn.className = 'head-btn';
        logoutBtn.textContent = 'Logout';
        logoutBtn.onclick = window.logoutUser;
        actions.insertBefore(logoutBtn, document.getElementById('headWishLink'));
      }
      logoutBtn.classList.remove('hidden');
    } else {
      if (loginBtn) loginBtn.classList.remove('hidden');
      if (userPill) userPill.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
    }

    window.updateWishlistCount();
  };

  window.applyLanguage = function (lang) {
    localStorage.setItem('fc_lang', lang);
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;

    document.querySelectorAll('[data-en]').forEach(el => {
      const enText = el.getAttribute('data-en');
      const hiText = el.getAttribute('data-hi') || HI_MAP[enText];
      if (lang === 'hi' && hiText) {
        el.textContent = hiText;
      } else if (enText) {
        el.textContent = enText;
      }
    });

    const headerSearch = document.getElementById('headerSearch');
    if (headerSearch) {
      headerSearch.placeholder = lang === 'hi'
        ? 'बीज, खाद, कीटनाशक, आम, टमाटर खोजें...'
        : 'Search Seeds, Fertilizer, Pesticides, Mango, Tomato...';
    }
  };

  window.renderProductCard = function (p, opts) {
    const options = opts || {};
    const off = p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    const imgSrc = p.img || (window.CATEGORY_IMAGES && window.CATEGORY_IMAGES[p.cat]) || 'images/seeds.svg';
    const farmerMobile = p.mobile || p.phone || '9876543210';
    const farmerName = p.farmer || 'FarmerCart Team';
    const village = p.village || 'Greater Noida';
    const reviews = p.reviews || '420';
    const wishIds = window.FarmerAPI ? window.FarmerAPI.getWishlistIds() : [];
    const isSaved = wishIds.includes(Number(p.id));
    const detailUrl = `product.html?id=${encodeURIComponent(p.id)}`;
    const waMsg = encodeURIComponent(
      `Hello ${farmerName}, I saw your product "${p.name}" on FarmerCart for Rs ${p.price}. I want to discuss price, quantity and delivery.`
    );

    return `<article class="p-card">
      ${p.tag ? `<span class="tag ${p.tag === 'ORGANIC' ? 'tag-green' : ''}">${window.esc(p.tag)}</span>` : ''}
      <button type="button" class="wish-btn ${isSaved ? 'saved' : ''}" aria-label="Save ${window.esc(p.name)} to wishlist" aria-pressed="${isSaved ? 'true' : 'false'}" onclick="handleWishlistClick(this, ${p.id})">${isSaved ? '❤️' : '🤍'}</button>
      <a href="${detailUrl}" class="p-media" title="View ${window.esc(p.name)}">
        <img src="${window.esc(imgSrc)}" alt="${window.esc(p.name)}" class="p-thumb" width="96" height="96" loading="lazy">
      </a>
      <span class="cat-badge">${window.esc(p.cat)} • ${window.esc(p.stock || 'In Stock')}</span>
      <h3><a href="${detailUrl}" class="p-title-link">${window.esc(p.name)}</a></h3>
      ${p.desc ? `<p class="cat-desc">${window.esc(p.desc)}</p>` : ''}
      <p class="rating-row"><span class="p-rating">${window.esc(p.rating || '4.5')} ★</span> <span class="rating-count">${window.esc(reviews)} Ratings</span></p>
      <p class="p-price">₹${p.price} ${p.old ? `<span class="p-old">₹${p.old}</span>` : ''} ${off > 0 ? `<span class="p-off">${off}% off</span>` : ''}</p>
      ${options.showFarmer ? `<div class="farmer-box">👨‍🌾 Farmer: <strong>${window.esc(farmerName)}</strong><br>📍 ${window.esc(village)} • 📞 ${window.esc(farmerMobile)}</div>` : `<p class="p-seller">Seller: ${window.esc(p.seller || 'FarmerCart')} • 📞 ${window.esc(farmerMobile)}</p>`}
      <p class="p-delivery">FREE Delivery above ₹499 • COD Available</p>
      <div class="card-actions">
        <button type="button" class="btn" onclick="addToCart(${p.id})">ADD TO CART</button>
        <button type="button" class="btn btn-buy" onclick="buyNow(${p.id})">BUY NOW</button>
      </div>
      ${options.showContact ? `<div class="contact-actions">
        <a href="tel:+91${window.esc(farmerMobile)}" class="contact-link call-link">📞 Call Farmer</a>
        <a href="https://wa.me/91${window.esc(farmerMobile)}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="contact-link wa-link">💬 WhatsApp</a>
      </div>` : ''}
    </article>`;
  };

  document.addEventListener('DOMContentLoaded', async function () {
    window.updateCartCount();
    if (window.FarmerAPI) {
      await window.FarmerAPI.init();
      try {
        const live = await window.FarmerAPI.getProducts();
        if (Array.isArray(live) && live.length) window._fcLiveCatalog = live;
      } catch {}
    }
    window.refreshHeaderSession();

    const savedLang = localStorage.getItem('fc_lang') || 'en';
    const sel = document.getElementById('langSelect');
    if (sel) {
      sel.value = savedLang;
      sel.addEventListener('change', function () {
        window.applyLanguage(this.value);
        window.showToast(this.value === 'hi' ? 'भाषा हिन्दी में बदल दी गई' : 'Language switched to English');
      });
    }
    if (savedLang === 'hi') window.applyLanguage('hi');

    if (typeof window.onFarmerCartReady === 'function') {
      window.onFarmerCartReady();
    }
  });
})();
