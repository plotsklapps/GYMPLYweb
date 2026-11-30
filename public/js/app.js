/* ==========================================================================
   GYMPLY. — Cookieless Firebase Analytics (GA4 Consent Mode v2) & UI Helpers
   ========================================================================== */

(function () {
  'use strict';

  // 1. Cookieless Firebase Analytics (Measurement ID from Firebase project gymplyweb)
  // Consent Mode v2 with analytics_storage/ad_storage denied prevents _ga cookies
  // while still sending anonymous cookieless pageview, referrer, and click pings.
  var GA_ID = 'G-02DW4XHSJD';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted'
  });

  gtag('js', new Date());
  gtag('config', GA_ID, {
    client_storage: 'none',
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(gaScript);

  function trackEvent(eventName, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params || {});
      }
    } catch (_) {
      // Never break user interactions if analytics is blocked
    }
  }

  // Track declarative data-track click events across all pages
  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-track]');
    if (!target) return;

    var eventName = target.getAttribute('data-track') || 'ui_click';
    var badgeType = target.getAttribute('data-badge') || undefined;
    var sourceSection = target.getAttribute('data-source') || undefined;
    var action = target.getAttribute('data-action') || undefined;

    var payload = {};
    if (badgeType) payload.badge_type = badgeType;
    if (sourceSection) payload.source_screen = sourceSection;
    if (action) payload.action = action;

    trackEvent(eventName, payload);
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

  // 3. Modals (<dialog>) — GitHub options & iOS Coming Soon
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
  bindDialog('[data-open-modal="ios-modal"]', 'ios-modal');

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
          trackEvent('screenshot_zoom', { caption: lightboxCaption.textContent });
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
