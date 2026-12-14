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
    var dots = dotsContainer
      ? Array.prototype.slice.call(dotsContainer.querySelectorAll('.carousel-dot'))
      : [];

    function getStep() {
      if (slides.length > 1) {
        return slides[1].offsetLeft - slides[0].offsetLeft;
      }
      if (slides.length === 1) {
        return slides[0].getBoundingClientRect().width;
      }
      return 300;
    }

    function setActiveDot(index) {
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        track.scrollBy({ left: -getStep(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        track.scrollBy({ left: getStep(), behavior: 'smooth' });
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        if (slides[index]) {
          slides[index].scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          });
        }
      });
    });

    var scrollTimer = null;
    track.addEventListener('scroll', function () {
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        var step = getStep();
        if (step <= 0) return;
        var index = Math.round(track.scrollLeft / step);
        index = Math.max(0, Math.min(slides.length - 1, index));
        setActiveDot(index);
      }, 60);
    }, { passive: true });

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
