// FarmerCart - Shared Utilities, Cart, Search, Language & Navigation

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
    'Become Seller': 'विक्रेता बनें',
    'My Orders': 'मेरे ऑर्डर',
    'Help': 'मदद',
    'Login': 'लॉगिन',
    'ADD TO CART': 'कार्ट में जोड़ें',
    'BUY NOW': 'अभी खरीदें',
    'Top Categories': 'मुख्य श्रेणियाँ',
    'Deals of the Day - Direct From Farmer': 'आज के विशेष ऑफर - सीधे किसान से',
    'Why FarmerCart?': 'FarmerCart क्यों चुनें?'
  };

  window.getCatalog = function () {
    const base = Array.isArray(window.ALL_PRODUCTS) ? window.ALL_PRODUCTS : [];
    const farmerProducts = JSON.parse(localStorage.getItem('fc_farmer_products') || '[]');
    const customProducts = JSON.parse(localStorage.getItem('fc_custom_products') || '[]');
    const seen = new Set();
    const merged = [];
    [...farmerProducts, ...customProducts, ...base].forEach(item => {
      if (item && item.id != null && !seen.has(String(item.id))) {
        seen.add(String(item.id));
        if (!item.img && window.CATEGORY_IMAGES) {
          item.img = window.CATEGORY_IMAGES[item.cat] || 'images/seeds.svg';
        }
        merged.push(item);
      }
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

  window.addToCart = function (id) {
    const catalog = window.getCatalog();
    const product = catalog.find(x => String(x.id) === String(id));
    if (!product) return;
    const cart = JSON.parse(localStorage.getItem('fc_cart') || '[]');
    const existing = cart.find(x => String(x.id) === String(id));
    if (existing) {
      existing.qty = (Number(existing.qty) || 1) + 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    localStorage.setItem('fc_cart', JSON.stringify(cart));
    window.updateCartCount();
    window.showToast(product.name + ' added to cart!');
  };

  window.buyNow = function (id) {
    window.addToCart(id);
    location.href = 'cart.html';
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
    const waMsg = encodeURIComponent(
      `Hello ${farmerName}, I saw your product "${p.name}" on FarmerCart for Rs ${p.price}. I want to discuss price, quantity and delivery.`
    );

    return `<article class="p-card">
      ${p.tag ? `<span class="tag ${p.tag === 'ORGANIC' ? 'tag-green' : ''}">${p.tag}</span>` : ''}
      <div class="p-media">
        <img src="${imgSrc}" alt="${p.name}" class="p-thumb" width="96" height="96" loading="lazy">
      </div>
      <span class="cat-badge">${p.cat} • ${p.stock || 'In Stock'}</span>
      <h3>${p.name}</h3>
      ${p.desc ? `<p class="cat-desc">${p.desc}</p>` : ''}
      <p class="rating-row"><span class="p-rating">${p.rating || '4.5'} ★</span> <span class="rating-count">${reviews} Ratings</span></p>
      <p class="p-price">₹${p.price} ${p.old ? `<span class="p-old">₹${p.old}</span>` : ''} ${off > 0 ? `<span class="p-off">${off}% off</span>` : ''}</p>
      ${options.showFarmer ? `<div class="farmer-box">👨‍🌾 Farmer: <strong>${farmerName}</strong><br>📍 ${village} • 📞 ${farmerMobile}</div>` : `<p class="p-seller">Seller: ${p.seller || 'FarmerCart'} • 📞 ${farmerMobile}</p>`}
      <p class="p-delivery">FREE Delivery above ₹499 • COD Available</p>
      <div class="card-actions">
        <button type="button" class="btn" onclick="addToCart(${p.id})">ADD TO CART</button>
        <button type="button" class="btn btn-buy" onclick="buyNow(${p.id})">BUY NOW</button>
      </div>
      ${options.showContact ? `<div class="contact-actions">
        <a href="tel:+91${farmerMobile}" class="contact-link call-link">📞 Call Farmer</a>
        <a href="https://wa.me/91${farmerMobile}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="contact-link wa-link">💬 WhatsApp</a>
      </div>` : ''}
    </article>`;
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.updateCartCount();
    const savedLang = localStorage.getItem('fc_lang') || 'en';
    const sel = document.getElementById('langSelect');
    if (sel) {
      sel.value = savedLang;
      sel.addEventListener('change', function () {
        window.applyLanguage(this.value);
        window.showToast(this.value === 'hi' ? 'भाषा हिन्दी में बदल दी गई' : 'Language switched to English');
      });
    }
    if (savedLang === 'hi') {
      window.applyLanguage('hi');
    }
  });
})();
