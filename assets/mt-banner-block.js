(function () {
  'use strict';

  function initBannerBlockAnimations(scope) {
    var root = scope || document;
    var blocks = root.querySelectorAll('[class*="mt-banner-block-"] .mt-banner-block__bg');
    if (!blocks.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var bg = entry.target;
        var section = bg.closest('section');
        if (!section) return;

        if (entry.intersectionRatio >= 1) {
          section.classList.add('mt-banner-block--visible');
        }
      });
    }, {
      threshold: [1]
    });

    blocks.forEach(function (bg) {
      observer.observe(bg);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initBannerBlockAnimations(document);
    });
  } else {
    initBannerBlockAnimations(document);
  }

  document.addEventListener('shopify:section:load', function (event) {
    initBannerBlockAnimations(event.target);
  });
})();


