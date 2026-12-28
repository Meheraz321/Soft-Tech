(function () {
  var STORAGE_CART = 'softtech_cart_v2';
  var STORAGE_COMPARE = 'softtech_compare_v2';
  var STORAGE_USER = 'softtech_user';

  function getList(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (e) {
      return [];
    }
  }

  function setList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {}
  }

  function showToast(message, type) {
    var existing = document.getElementById('softtech-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.id = 'softtech-toast';
    toast.style.cssText =
      'position:fixed;bottom:24px;right:24px;z-index:99999;max-width:360px;' +
      'background:' + (type === 'error' ? '#b91c1c' : '#0C1015') + ';' +
      'color:#fff;padding:12px 18px;border-radius:6px;font-size:14px;' +
      'box-shadow:0 8px 24px rgba(0,0,0,0.28);border:1px solid rgba(45,212,191,0.35);' +
      'display:flex;align-items:center;gap:10px;line-height:1.4;';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3500);
  }

  function resolveProduct(slugOrId) {
    if (window.SOFTTECH_CATALOG) {
      return window.SOFTTECH_CATALOG.findProduct(slugOrId);
    }
    return {
      slug: String(slugOrId || 'product'),
      name: String(slugOrId || 'Product').replace(/[-_]+/g, ' '),
      price: 0,
      priceText: '0৳',
      image: '/img/soft-tech.svg'
    };
  }

  function renderDrawers() {
    var cartItems = getList(STORAGE_CART);
    var compareSlugs = getList(STORAGE_COMPARE);

    var cartTotalCount = cartItems.reduce(function (sum, item) {
      return sum + (item.qty || 1);
    }, 0);

    document.querySelectorAll('.mc-toggler .counter').forEach(function (el) {
      el.textContent = String(cartTotalCount);
      el.setAttribute('data-count', String(cartTotalCount));
    });

    document.querySelectorAll('.cmpr-toggler .text').forEach(function (el) {
      el.textContent = 'Compare (' + compareSlugs.length + ')';
    });
    document.querySelectorAll('.cmpr-toggler .counter').forEach(function (el) {
      el.textContent = String(compareSlugs.length);
    });

    // Populate #m-cart drawer
    var mCart = document.getElementById('m-cart');
    if (mCart) {
      var mcContent = mCart.querySelector('.content');
      var mcFooter = mCart.querySelector('.footer');
      if (mcContent && mcFooter) {
        if (!cartItems.length) {
          mcContent.innerHTML = '<div style="padding:30px 15px;text-align:center;color:#666;">Your shopping cart is empty!</div>';
          mcFooter.innerHTML = '<div style="padding:12px;"><a href="/index.html" class="btn" style="width:100%;display:block;text-align:center;">Continue Shopping</a></div>';
        } else {
          var subTotal = 0;
          mcContent.innerHTML = cartItems.map(function (entry) {
            var prod = resolveProduct(entry.slug);
            var lineTotal = (prod.price || 0) * (entry.qty || 1);
            subTotal += lineTotal;
            return '<div class="item" style="display:flex;gap:10px;padding:12px 15px;border-bottom:1px solid #eee;align-items:center;">' +
              '<a href="/' + prod.slug + '" style="flex-shrink:0;"><img src="' + prod.image + '" alt="" style="width:48px;height:48px;object-fit:contain;"></a>' +
              '<div style="flex:1;min-width:0;">' +
                '<a href="/' + prod.slug + '" style="display:block;font-size:13px;font-weight:600;color:#111;margin-bottom:4px;">' + prod.name + '</a>' +
                '<div style="font-size:12px;color:#666;">' + (entry.qty || 1) + ' × <strong style="color:#0D9488;">' + prod.priceText + '</strong></div>' +
              '</div>' +
              '<span data-drawer-rm-cart="' + prod.slug + '" style="cursor:pointer;color:#999;padding:4px;" title="Remove"><i class="material-icons" style="font-size:18px;">delete</i></span>' +
            '</div>';
          }).join('');
          mcFooter.innerHTML =
            '<div style="padding:12px 15px;border-top:1px solid #eee;display:flex;justify-content:space-between;font-weight:700;font-size:14px;">' +
              '<span>Total</span><span style="color:#0D9488;">' + subTotal.toLocaleString('en-US') + '৳</span>' +
            '</div>' +
            '<div style="padding:0 15px 15px;"><a href="/checkout/cart" class="btn" style="width:100%;display:block;text-align:center;">Checkout</a></div>';
        }
      }
    }

    // Populate #cmpr-panel drawer
    var cmprPanel = document.getElementById('cmpr-panel');
    if (cmprPanel) {
      var cmContent = cmprPanel.querySelector('.content');
      var cmFooter = cmprPanel.querySelector('.footer');
      if (cmContent && cmFooter) {
        if (!compareSlugs.length) {
          cmContent.innerHTML = '<div style="padding:30px 15px;text-align:center;color:#666;">No products in compare list.</div>';
          cmFooter.innerHTML = '';
        } else {
          cmContent.innerHTML = compareSlugs.map(function (slug) {
            var prod = resolveProduct(slug);
            return '<div class="item" style="display:flex;gap:10px;padding:10px 15px;border-bottom:1px solid #eee;align-items:center;">' +
              '<div class="image"><img src="' + prod.image + '" alt="" style="width:44px;height:44px;object-fit:contain;"></div>' +
              '<div class="info" style="flex:1;"><a href="/' + prod.slug + '" class="name" style="font-size:13px;color:#111;">' + prod.name + '</a></div>' +
              '<span class="remove" data-drawer-rm-cmp="' + prod.slug + '" style="cursor:pointer;color:#999;"><i class="material-icons" style="font-size:18px;">close</i></span>' +
            '</div>';
          }).join('');
          cmFooter.innerHTML =
            '<div style="padding:12px 15px;display:flex;gap:10px;align-items:center;justify-content:space-between;">' +
              '<a href="#" class="clear-all" id="drawer-clear-cmp" style="color:#0D9488;font-size:13px;">Clear All</a>' +
              '<a href="/product/compare" class="btn" style="height:36px;line-height:36px;padding:0 16px;">Compare Now</a>' +
            '</div>';
        }
      }
    }

    // User display
    try {
      var user = JSON.parse(localStorage.getItem(STORAGE_USER) || 'null');
      if (user && user.name) {
        document.querySelectorAll('.q-actions .ac-content').forEach(function (el) {
          var h5 = el.querySelector('h5');
          if (h5 && h5.textContent.trim() === 'Account') {
            h5.textContent = user.name;
          }
        });
      }
    } catch (e) {}
  }

  function addToCart(slug, qty) {
    var prod = resolveProduct(slug);
    if (!prod.price || prod.price <= 0) {
      var status = prod.priceText || 'Out Of Stock';
      showToast('"' + prod.name + '" is currently ' + status + ' — contact us for availability.', 'error');
      return false;
    }
    var items = getList(STORAGE_CART);
    var amount = parseInt(qty, 10) || 1;
    var existing = items.find(function (i) { return i.slug === prod.slug; });
    if (existing) {
      existing.qty += amount;
    } else {
      items.push({ slug: prod.slug, qty: amount });
    }
    setList(STORAGE_CART, items);
    renderDrawers();
    showToast('Added "' + prod.name + '" to Cart.');
    return true;
  }

  function removeFromCart(slug) {
    var items = getList(STORAGE_CART).filter(function (i) { return i.slug !== slug; });
    setList(STORAGE_CART, items);
    renderDrawers();
  }

  function clearCart() {
    setList(STORAGE_CART, []);
    renderDrawers();
  }

  function addToCompare(slug) {
    var prod = resolveProduct(slug);
    var items = getList(STORAGE_COMPARE);
    if (items.indexOf(prod.slug) === -1) {
      items.push(prod.slug);
      setList(STORAGE_COMPARE, items);
    }
    renderDrawers();
    showToast('Added "' + prod.name + '" to Compare.');
  }

  function removeFromCompare(slug) {
    var items = getList(STORAGE_COMPARE).filter(function (s) { return s !== slug; });
    setList(STORAGE_COMPARE, items);
    renderDrawers();
  }

  function clearCompare() {
    setList(STORAGE_COMPARE, []);
    renderDrawers();
  }

  window.SOFTTECH_ACTIONS = {
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    getCartItems: function () { return getList(STORAGE_CART); },
    addToCompare: addToCompare,
    removeFromCompare: removeFromCompare,
    clearCompare: clearCompare,
    getCompareItems: function () { return getList(STORAGE_COMPARE); },
    showToast: showToast
  };

  function overrideLegacyHandlers() {
    if (typeof window.cart === 'object' && window.cart) {
      window.cart.add = function (productId, qty) { addToCart(String(productId), qty); };
      window.cart.reload = renderDrawers;
    }
    if (typeof window.compare === 'object' && window.compare) {
      window.compare.add = function (productId) { addToCompare(String(productId)); };
      window.compare.clear = function () { clearCompare(); };
      window.compare.reload = renderDrawers;
    }
    if (typeof window.wishlist === 'object' && window.wishlist) {
      window.wishlist.add = function () { showToast('Saved to your Soft Tech Ltd wishlist.'); };
    }
  }

  // Click handling: keep everything on-site, handle drawer actions & Buy/Compare buttons
  document.addEventListener('click', function (e) {
    var rmCart = e.target.closest('[data-drawer-rm-cart]');
    if (rmCart) {
      e.preventDefault();
      removeFromCart(rmCart.getAttribute('data-drawer-rm-cart'));
      return;
    }

    var rmCmp = e.target.closest('[data-drawer-rm-cmp]');
    if (rmCmp) {
      e.preventDefault();
      removeFromCompare(rmCmp.getAttribute('data-drawer-rm-cmp'));
      return;
    }

    if (e.target.closest('#drawer-clear-cmp')) {
      e.preventDefault();
      clearCompare();
      return;
    }

    var buyBtn = e.target.closest('[data-buy-slug]');
    if (buyBtn) {
      e.preventDefault();
      if (addToCart(buyBtn.getAttribute('data-buy-slug'), 1)) {
        window.location.href = '/checkout/cart';
      }
      return;
    }

    var cmpBtn = e.target.closest('[data-cmp-slug]');
    if (cmpBtn) {
      e.preventDefault();
      addToCompare(cmpBtn.getAttribute('data-cmp-slug'));
      return;
    }

    if (e.target.closest('.mc-toggler') || e.target.closest('.cmpr-toggler')) {
      setTimeout(renderDrawers, 30);
    }

    var anchor = e.target.closest('a');
    if (!anchor) return;
    var href = anchor.getAttribute('href') || '';
    if (!href || href === '#') {
      if (href === '#') {
        e.preventDefault();
        showToast('Soft Tech Ltd — staying on site.');
      }
      return;
    }

    // Never allow navigation away to startech.com.bd or any external domain
    if (/startech\.(com\.bd|info\.bd)/i.test(href) || (anchor.hostname && anchor.hostname !== window.location.hostname)) {
      e.preventDefault();
      if (/startech\.(com\.bd|info\.bd)/i.test(href)) {
        try {
          var u = new URL(href);
          window.location.href = u.pathname + u.search;
        } catch (err) {
          window.location.href = '/index.html';
        }
      } else {
        showToast('Soft Tech Ltd — staying on site.');
      }
      return;
    }

    // Intercept PC Builder action links so they work cleanly on-site
    if (/\/tool\/pc_builder\/(add_to_cart|save_pc|print_pc)/i.test(href)) {
      e.preventDefault();
      if (/print_pc/i.test(href)) {
        window.print();
      } else if (/add_to_cart/i.test(href)) {
        addToCart('amd-ryzen-5-8500g-gaming-pc', 1);
        window.location.href = '/checkout/cart';
      } else {
        showToast('PC build configuration saved to your browser!');
      }
    }
  }, true);

  // Intercept form submissions locally (login, register, complain, pc builder screenshot)
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    if (form.id === 'softtech-checkout-form') return;
    e.preventDefault();

    if (form.id === 'form-login') {
      var emailInput = form.querySelector('input[name="username"], input[type="text"], input[type="email"]');
      var val = emailInput ? emailInput.value.trim() : '';
      if (!val) {
        showToast('Please enter your phone or email to login.', 'error');
        return;
      }
      try {
        localStorage.setItem(STORAGE_USER, JSON.stringify({ name: val.split('@')[0] }));
      } catch (err) {}
      renderDrawers();
      showToast('Signed in to Soft Tech Ltd!');
      setTimeout(function () { window.location.href = '/index.html'; }, 700);
      return;
    }

    if (form.id === 'form-register') {
      var fnInput = form.querySelector('input[name="firstname"]');
      var firstName = fnInput ? fnInput.value.trim() : 'Member';
      try {
        localStorage.setItem(STORAGE_USER, JSON.stringify({ name: firstName || 'Member' }));
      } catch (err) {}
      renderDrawers();
      showToast('Account registered with Soft Tech Ltd!');
      setTimeout(function () { window.location.href = '/index.html'; }, 700);
      return;
    }

    showToast('Submitted on Soft Tech Ltd.');
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    renderDrawers();
    setTimeout(overrideLegacyHandlers, 150);
    setTimeout(overrideLegacyHandlers, 800);

    var searchWrap = document.getElementById('search');
    if (searchWrap) {
      var searchInput = searchWrap.querySelector('input[name="search"]');
      var searchBtn = searchWrap.querySelector('button');
      var runSearch = function (ev) {
        if (ev) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
        }
        var term = searchInput ? searchInput.value.trim() : '';
        if (!term) {
          showToast('Type a product name to search Soft Tech Ltd.');
          return;
        }
        window.location.href = '/product/search?search=' + encodeURIComponent(term);
      };
      if (searchBtn) searchBtn.addEventListener('click', runSearch, true);
      if (searchInput) {
        searchInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') runSearch(ev);
        }, true);
      }
    }
  });
})();
