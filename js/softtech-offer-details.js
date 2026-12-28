(function () {
  var OFFER_MATCHERS = [
    { test: /lenovo/i, terms: ['lenovo', 'laptop'], catHref: '/laptop-notebook', catLabel: 'Explore All Laptops' },
    { test: /laptop|winter/i, terms: ['laptop'], catHref: '/laptop-notebook', catLabel: 'Explore All Laptops' },
    { test: /dahua/i, terms: ['dahua', 'monitor'], catHref: '/monitor', catLabel: 'Explore All Monitors' },
    { test: /titan\s*army/i, terms: ['titan', 'monitor'], catHref: '/monitor', catLabel: 'Explore All Monitors' },
    { test: /monitor/i, terms: ['monitor'], catHref: '/monitor', catLabel: 'Explore All Monitors' },
    { test: /xprinter/i, terms: ['xprinter', 'printer'], catHref: '/office-equipment', catLabel: 'Explore Printers & POS' },
    { test: /pantum/i, terms: ['pantum', 'printer'], catHref: '/office-equipment', catLabel: 'Explore Printers' },
    { test: /hp.*printer|smart tank|ink tank/i, terms: ['hp', 'printer'], catHref: '/office-equipment', catLabel: 'Explore HP Printers' },
    { test: /logitech/i, terms: ['logitech'], catHref: '/accessories', catLabel: 'Explore Accessories' },
    { test: /optoma|projector/i, terms: ['projector', 'optoma'], catHref: '/office-equipment', catLabel: 'Explore Projectors' },
    { test: /hohem|gimbal/i, terms: ['gimbal', 'hohem'], catHref: '/camera', catLabel: 'Explore Camera Gear' },
    { test: /totolink|router/i, terms: ['router', 'totolink'], catHref: '/networking', catLabel: 'Explore Networking' },
    { test: /12\.12|city it|mega fair/i, terms: [], catHref: '/laptop-notebook', catLabel: 'Browse Full Catalog' }
  ];

  function getMatchRule(title) {
    for (var i = 0; i < OFFER_MATCHERS.length; i++) {
      if (OFFER_MATCHERS[i].test.test(title)) return OFFER_MATCHERS[i];
    }
    return { terms: [], catHref: '/laptop-notebook', catLabel: 'Browse All Products' };
  }

  function findEligibleProducts(title) {
    var cat = window.SOFTTECH_CATALOG;
    if (!cat || !Array.isArray(cat.products) || !cat.products.length) return [];

    var rule = getMatchRule(title);
    var results = [];

    if (rule.terms.length) {
      results = cat.products.filter(function (p) {
        var hay = ((p.name || '') + ' ' + (p.brand || '') + ' ' + (p.category || '') + ' ' + (p.slug || '')).toLowerCase();
        return rule.terms.every(function (t) { return hay.indexOf(t) !== -1; });
      });

      if (results.length < 4) {
        var broad = cat.products.filter(function (p) {
          var hay = ((p.name || '') + ' ' + (p.brand || '') + ' ' + (p.category || '') + ' ' + (p.slug || '')).toLowerCase();
          return rule.terms.some(function (t) { return hay.indexOf(t) !== -1; });
        });
        broad.forEach(function (p) {
          if (results.indexOf(p) === -1) results.push(p);
        });
      }
    }

    if (!results.length) {
      // Flagship / storewide campaigns: showcase top featured products with real pricing
      results = cat.products.filter(function (p) { return (p.price || 0) > 0; }).slice(0, 8);
    } else {
      // Keep priced / in-stock items ahead of 0-price (Out Of Stock / Up Coming / Call for Price)
      results = results.slice().sort(function (a, b) {
        var ap = (a.price || 0) > 0 ? 0 : 1;
        var bp = (b.price || 0) > 0 ? 0 : 1;
        return ap - bp;
      });
    }

    return results.slice(0, 8);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildModal() {
    var existing = document.getElementById('st-offer-modal');
    if (existing) return existing;

    var modal = document.createElement('div');
    modal.id = 'st-offer-modal';
    modal.className = 'st-offer-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'st-om-title');
    modal.innerHTML =
      '<div class="st-om-backdrop" data-close-offer="1"></div>' +
      '<div class="st-om-dialog">' +
        '<button type="button" class="st-om-close" data-close-offer="1" aria-label="Close offer details">' +
          '<i class="material-icons">close</i>' +
        '</button>' +
        '<div class="st-om-body" id="st-om-body"></div>' +
      '</div>';

    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-offer]')) {
        closeModal();
        return;
      }
      var addBtn = e.target.closest('[data-om-add]');
      if (addBtn && window.SOFTTECH_ACTIONS) {
        e.preventDefault();
        window.SOFTTECH_ACTIONS.addToCart(addBtn.getAttribute('data-om-add'), 1);
        return;
      }
      var buyBtn = e.target.closest('[data-om-buy]');
      if (buyBtn && window.SOFTTECH_ACTIONS) {
        e.preventDefault();
        var added = window.SOFTTECH_ACTIONS.addToCart(buyBtn.getAttribute('data-om-buy'), 1);
        if (added) window.location.href = '/checkout/cart';
        return;
      }
      var cmpBtn = e.target.closest('[data-om-cmp]');
      if (cmpBtn && window.SOFTTECH_ACTIONS) {
        e.preventDefault();
        window.SOFTTECH_ACTIONS.addToCompare(cmpBtn.getAttribute('data-om-cmp'));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    return modal;
  }

  function closeModal() {
    var modal = document.getElementById('st-offer-modal');
    if (modal) modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  function extractOfferData(cardEl) {
    var titleEl = cardEl.querySelector('.title');
    var descEl = cardEl.querySelector('.short-desc');
    var imgEl = cardEl.querySelector('img');
    var timeEls = cardEl.querySelectorAll('time');
    var outletEl = cardEl.querySelector('[itemprop="availableAtOrFrom"]');
    var linkEl = cardEl.querySelector('.view-details') || cardEl.querySelector('a');

    var dateText = '';
    if (timeEls.length >= 2) {
      dateText = timeEls[0].textContent.trim() + ' – ' + timeEls[1].textContent.trim();
    } else if (timeEls.length === 1) {
      dateText = timeEls[0].textContent.trim();
    }

    return {
      title: titleEl ? titleEl.textContent.trim() : 'Special Offer',
      desc: descEl ? descEl.textContent.trim() : 'Explore official warranty hardware included in this promotion.',
      image: imgEl ? imgEl.getAttribute('src') : '/img/hero-laptop.jpg',
      dates: dateText || 'Limited Time Offer',
      outlet: outletEl ? outletEl.textContent.trim().replace(/\s+/g, ' ') : 'All Soft Tech Outlets',
      href: linkEl ? (linkEl.getAttribute('href') || '') : ''
    };
  }

  function openOffer(data) {
    var modal = buildModal();
    var body = document.getElementById('st-om-body');
    var rule = getMatchRule(data.title);
    var products = findEligibleProducts(data.title);

    var productsHtml = products.length
      ? '<div class="st-om-grid">' +
          products.map(function (p) {
            var slug = escapeHtml(p.slug);
            var img = escapeHtml(p.image || '/img/soft-tech.svg');
            var name = escapeHtml(p.name);
            var price = escapeHtml(p.priceText || ((p.price || 0).toLocaleString('en-US') + '৳'));
            return '<div class="st-om-prod">' +
              '<a href="/' + slug + '" class="st-om-prod-img">' +
                '<img src="' + img + '" alt="' + name + '" loading="lazy">' +
              '</a>' +
              '<div class="st-om-prod-info">' +
                '<a href="/' + slug + '" class="st-om-prod-name">' + name + '</a>' +
                '<div class="st-om-prod-price">' + price + '</div>' +
                '<div class="st-om-prod-actions">' +
                  '<button type="button" class="st-om-btn-primary" data-om-buy="' + slug + '">Buy Now</button>' +
                  '<button type="button" class="st-om-btn-ghost" data-om-add="' + slug + '" title="Add to Cart"><i class="material-icons">add_shopping_cart</i></button>' +
                  '<button type="button" class="st-om-btn-ghost" data-om-cmp="' + slug + '" title="Compare"><i class="material-icons">library_add</i></button>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>'
      : '<p class="st-om-empty">Browse our catalog to see all products included in this campaign.</p>';

    body.innerHTML =
      '<div class="st-om-hero">' +
        '<div class="st-om-hero-img"><img src="' + escapeHtml(data.image) + '" alt="' + escapeHtml(data.title) + '"></div>' +
        '<div class="st-om-hero-meta">' +
          '<div class="st-om-kicker">Soft Tech Campaign Details</div>' +
          '<h2 id="st-om-title">' + escapeHtml(data.title) + '</h2>' +
          '<p class="st-om-desc">' + escapeHtml(data.desc) + '</p>' +
          '<div class="st-om-facts">' +
            '<span><i class="material-icons">date_range</i>' + escapeHtml(data.dates) + '</span>' +
            '<span><i class="material-icons">store</i>' + escapeHtml(data.outlet) + '</span>' +
            '<span><i class="material-icons">verified_user</i>Official Warranty</span>' +
          '</div>' +
          '<div class="st-om-hero-ctas">' +
            '<a href="' + escapeHtml(rule.catHref) + '" class="btn">' + escapeHtml(rule.catLabel) + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="st-om-products-wrap">' +
        '<div class="st-om-section-head">' +
          '<h3>Eligible Products</h3>' +
          '<span>' + products.length + ' items ready to order</span>' +
        '</div>' +
        productsHtml +
      '</div>';

    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function init() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.offer-page .offer'));
    if (!cards.length) return;

    cards.forEach(function (card) {
      var data = extractOfferData(card);
      card.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          openOffer(data);
        });
      });
    });

    // Auto-open specific offer if redirected with ?offer= or ?offer_id=
    try {
      var params = new URLSearchParams(window.location.search);
      var target = (params.get('offer') || '').toLowerCase();
      var targetId = params.get('offer_id') || '';
      if (target || targetId) {
        var matchedCard = cards.find(function (card) {
          var d = extractOfferData(card);
          var href = (d.href || '').toLowerCase();
          if (targetId && href.indexOf('offer_id=' + targetId) !== -1) return true;
          if (target && (href.indexOf(target) !== -1 || d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').indexOf(target) !== -1)) return true;
          return false;
        });
        if (matchedCard) {
          window.setTimeout(function () {
            openOffer(extractOfferData(matchedCard));
          }, 120);
        }
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
