(function () {
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initScrollChrome() {
    // 1. Razor-thin scroll progress hairline
    var bar = document.getElementById('st-scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'st-scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }

    var ticking = false;
    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      document.body.classList.toggle('st-scrolled', scrollTop > 28);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  function initHeroCarousel() {
    var slider = document.querySelector('.home-slider');
    if (!slider) return;
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.slide'));
    if (!slides.length) return;

    // Clean up any legacy dots or inline display:none injected by site-min-66.js
    function clearLegacySliderOverrides() {
      slider.querySelectorAll('.slider-dot').forEach(function (el) { el.remove(); });
      slides.forEach(function (s) { s.style.display = 'block'; });
    }
    clearLegacySliderOverrides();
    window.setTimeout(clearLegacySliderOverrides, 120);
    window.setTimeout(clearLegacySliderOverrides, 600);

    var current = 0;
    var timer = null;
    var paused = false;

    slides.forEach(function (s, idx) {
      s.classList.toggle('is-active', idx === 0);
    });

    if (slides.length <= 1) return;

    // Navigation dots
    var dotsWrap = document.createElement('div');
    dotsWrap.className = 'st-slider-dots';
    dotsWrap.setAttribute('role', 'tablist');
    dotsWrap.setAttribute('aria-label', 'Featured slides');

    var dots = slides.map(function (_, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'st-slider-dot' + (idx === 0 ? ' is-active' : '');
      btn.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
      btn.addEventListener('click', function () { goTo(idx); });
      dotsWrap.appendChild(btn);
      return btn;
    });

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'st-slider-arrow prev';
    prevBtn.setAttribute('aria-label', 'Previous slide');
    prevBtn.innerHTML = '<i class="material-icons">chevron_left</i>';
    prevBtn.addEventListener('click', function () { goTo(current - 1); });

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'st-slider-arrow next';
    nextBtn.setAttribute('aria-label', 'Next slide');
    nextBtn.innerHTML = '<i class="material-icons">chevron_right</i>';
    nextBtn.addEventListener('click', function () { goTo(current + 1); });

    slider.appendChild(prevBtn);
    slider.appendChild(nextBtn);
    slider.appendChild(dotsWrap);

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === current);
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle('is-active', idx === current);
      });
    }

    function start() {
      if (prefersReduced) return;
      stop();
      timer = window.setInterval(function () {
        if (!paused) goTo(current + 1);
      }, 5500);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    slider.addEventListener('mouseenter', function () { paused = true; });
    slider.addEventListener('mouseleave', function () { paused = false; });
    start();
  }

  function initScrollReveals() {
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    var targets = document.querySelectorAll(
      '.r-lnk-wrap .c-card, .cat-item, .p-item, .store-finder, .m-product-frd-img, .seo-content, footer .footer-block'
    );
    if (!targets.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.classList.add('st-in');
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -32px 0px', threshold: 0.06 });

    targets.forEach(function (el, idx) {
      var rect = el.getBoundingClientRect();
      // Keep above-the-fold content visible immediately (zero-latency availability)
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('st-in');
        return;
      }
      el.classList.add('st-reveal');
      el.style.transitionDelay = ((idx % 4) * 55) + 'ms';
      io.observe(el);
    });

    // Safety fallback so nothing ever stays hidden
    window.setTimeout(function () {
      document.querySelectorAll('.st-reveal:not(.st-in)').forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('st-in');
        }
      });
    }, 1200);
  }

  function initCounterPop() {
    if (prefersReduced || !('MutationObserver' in window)) return;
    document.querySelectorAll('.mc-toggler .counter, .cmpr-toggler .counter').forEach(function (el) {
      var prev = el.textContent;
      var mo = new MutationObserver(function () {
        if (el.textContent !== prev) {
          prev = el.textContent;
          el.classList.remove('st-pop');
          void el.offsetWidth;
          el.classList.add('st-pop');
        }
      });
      mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function boot() {
    initScrollChrome();
    initHeroCarousel();
    initScrollReveals();
    initCounterPop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
