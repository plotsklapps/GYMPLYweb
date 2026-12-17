/* ==========================================================================
   GYMPLY. | UI Helpers & Cookieless PostHog EU Web Analytics
   ========================================================================== */

(function () {
  'use strict';

  // 1. Cookieless PostHog EU Analytics (production domains only)
  // Uses cookieless_mode: 'always' (zero cookies, zero localStorage/sessionStorage,
  // zero person profiles, zero session recordings).
  var host = window.location.hostname;
  var isProd = host === 'gymply.org' || host === 'www.gymply.org';

  if (isProd) {
    !function (t, e) {
      var o, n, p, r;
      e.__SV || (window.posthog = e, e._i = [], e.init = function (i, s, a) {
        function g(t, e) {
          var o = e.split('.');
          2 == o.length && (t = t[o[0]], e = o[1]);
          t[e] = function () {
            t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
          };
        }
        (p = t.createElement('script')).type = 'text/javascript';
        p.crossOrigin = 'anonymous';
        p.async = true;
        p.src = s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
        (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);
        var u = e;
        void 0 !== a ? u = e[a] = [] : a = 'posthog';
        u.people = u.people || [];
        u.toString = function (t) {
          var e = 'posthog';
          return 'posthog' !== a && (e += '.' + a), t || (e += ' (stub)'), e;
        };
        u.people.toString = function () { return u.toString(1) + '.people (stub)'; };
        o = 'init capture register register_once unregister opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing reset'.split(' ');
        for (n = 0; n < o.length; n++) g(u, o[n]);
        e._i.push([i, s, a]);
      }, e.__SV = 1);
    }(document, window.posthog || []);

    window.posthog.init('phc_sXBynh3zJHQYrB4ZBmTg65fg9oRrFC8uwKS57qCXDhrm', {
      api_host: 'https://eu.i.posthog.com',
      cookieless_mode: 'always',
      person_profiles: 'never',
      autocapture: false,
      capture_pageview: true,
      capture_pageleave: true,
      disable_session_recording: true,
      disable_surveys: true
    });
  }

  // Capture intentional button click events (data-ph-event)
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-ph-event]');
    if (!el || !window.posthog || typeof window.posthog.capture !== 'function') return;

    var eventName = el.getAttribute('data-ph-event');
    var section = el.getAttribute('data-ph-section');
    var props = section ? { section: section } : {};
    window.posthog.capture(eventName, props);
  });

  // 2. Mobile Navigation Toggle
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('is-open', !expanded);
    });

    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
      }
    });
  }

  // 3. Modals (<dialog>): GitHub options
  function bindDialog(triggerSelector, dialogId) {
    var dialog = document.getElementById(dialogId);
    if (!dialog) return;

    document.querySelectorAll(triggerSelector).forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      });
    });

    dialog.addEventListener('click', function (event) {
      var rect = dialog.getBoundingClientRect();
      var clickedBackdrop =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (clickedBackdrop || event.target.closest('[data-close-modal]')) {
        dialog.close();
      }
    });
  }

  bindDialog('[data-open-modal="github-modal"]', 'github-modal');

  // 4. Screenshots Carousel & Lightbox
  var track = document.getElementById('screenshots-track');
  var prevBtn = document.getElementById('carousel-prev');
  var nextBtn = document.getElementById('carousel-next');
  var dotsContainer = document.getElementById('carousel-dots');

  if (track) {
    var slides = Array.prototype.slice.call(track.querySelectorAll('.screenshot-slide'));
    var dots = [];
    var stopCount = slides.length;
    var currentStop = 0;

    function getStep() {
      if (slides.length > 1) {
        return slides[1].offsetLeft - slides[0].offsetLeft;
      }
      if (slides.length === 1) {
        return slides[0].getBoundingClientRect().width;
      }
      return 300;
    }

    function getMaxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function scrollToStop(index) {
      var maxScroll = getMaxScroll();
      var clamped = Math.max(0, Math.min(stopCount - 1, index));
      if (stopCount <= 1 || maxScroll <= 2) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }
      if (stopCount === slides.length && slides[clamped]) {
        slides[clamped].scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      } else {
        var targetLeft = Math.round((clamped / (stopCount - 1)) * maxScroll);
        track.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }

    function syncIndicators() {
      var maxScroll = getMaxScroll();
      if (maxScroll <= 2 || stopCount <= 1) {
        currentStop = 0;
      } else {
        var progress = track.scrollLeft / maxScroll;
        currentStop = Math.round(progress * (stopCount - 1));
        currentStop = Math.max(0, Math.min(stopCount - 1, currentStop));
      }

      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === currentStop);
        dot.setAttribute('aria-current', i === currentStop ? 'true' : 'false');
      });

      if (prevBtn) {
        prevBtn.disabled = track.scrollLeft <= 2;
      }
      if (nextBtn) {
        nextBtn.disabled = maxScroll <= 2 || track.scrollLeft >= maxScroll - 2;
      }
    }

    function rebuildDots() {
      var maxScroll = getMaxScroll();
      var step = getStep();
      var nextCount = maxScroll <= 2 || step <= 0
        ? 1
        : Math.min(slides.length, Math.max(2, Math.round(maxScroll / step) + 1));

      if (dotsContainer && nextCount !== dots.length) {
        stopCount = nextCount;
        dotsContainer.innerHTML = '';
        dots = [];
        for (var i = 0; i < stopCount; i++) {
          (function (idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'carousel-dot';
            btn.setAttribute('aria-label', 'View screenshots page ' + (idx + 1) + ' of ' + stopCount);
            btn.setAttribute('aria-current', 'false');
            btn.addEventListener('click', function () {
              scrollToStop(idx);
            });
            dotsContainer.appendChild(btn);
            dots.push(btn);
          })(i);
        }
      } else {
        stopCount = nextCount;
      }
      syncIndicators();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        scrollToStop(currentStop - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        scrollToStop(currentStop + 1);
      });
    }

    var scrollTimer = null;
    track.addEventListener('scroll', function () {
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(syncIndicators, 40);
    }, { passive: true });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuildDots, 120);
    }, { passive: true });

    rebuildDots();

    // Lightbox for full-size screenshot preview
    var lightbox = document.getElementById('screenshot-lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');

    if (lightbox && lightboxImg && lightboxCaption) {
      document.querySelectorAll('.screenshot-trigger').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var img = btn.querySelector('img');
          if (!img) return;
          lightboxImg.src = img.getAttribute('src');
          lightboxImg.alt = img.getAttribute('alt') || 'GYMPLY App Screenshot';
          lightboxCaption.textContent = btn.getAttribute('data-caption') || 'GYMPLY.';
          if (typeof lightbox.showModal === 'function') {
            lightbox.showModal();
          }
        });
      });

      lightbox.addEventListener('click', function (event) {
        var rect = lightbox.getBoundingClientRect();
        var clickedBackdrop =
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom;
        if (clickedBackdrop || event.target.closest('[data-close-modal]')) {
          lightbox.close();
        }
      });
    }
  }
})();
