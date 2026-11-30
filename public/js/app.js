/* ==========================================================================
   GYMPLY. — UI Helpers (Zero Tracking, Zero Cookies, Zero External Scripts)
   ========================================================================== */

(function () {
  'use strict';

  // 1. Mobile Navigation Toggle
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

  // 2. Modals (<dialog>) — GitHub options & iOS Coming Soon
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

  // 3. Screenshots Carousel & Lightbox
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
