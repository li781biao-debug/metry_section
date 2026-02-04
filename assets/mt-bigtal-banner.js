/**
 * MT Digital Banner Component
 * Advanced slider with multiple transition effects
 */

class MTBigtalBanner {
  constructor(element) {
    this.banner = element;
    this.slides = Array.from(this.banner.querySelectorAll('.banner-slide'));
    this.currentIndex = 0;
    this.isTransitioning = false;
    this.autoplayTimer = null;
    
    // Get section settings
    this.sectionId = this.banner.dataset.sectionId;
    this.autoplay = this.banner.closest('.section-mt-bigtal-banner')?.dataset?.autoplay !== 'false';
    this.autoplaySpeed = parseInt(this.banner.closest('.section-mt-bigtal-banner')?.dataset?.autoplaySpeed || '5000');
    
    this.init();
  }

  init() {
    if (this.slides.length <= 1) return;

    this.setupNavigation();
    this.setupDots();
    this.setupKeyboard();
    this.setupTouch();
    
    if (this.autoplay) {
      this.startAutoplay();
      this.setupAutoplayPause();
    }

    // Ensure first slide is properly displayed
    this.slides[0].classList.add('active');
  }

  setupNavigation() {
    const prevBtn = this.banner.querySelector('.banner-nav.prev');
    const nextBtn = this.banner.querySelector('.banner-nav.next');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.previousSlide());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextSlide());
    }
  }

  setupDots() {
    const dots = this.banner.querySelectorAll('.banner-dots .dot');
    
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        if (!this.isTransitioning && index !== this.currentIndex) {
          this.goToSlide(index);
        }
      });
    });
  }

  setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        this.previousSlide();
      } else if (e.key === 'ArrowRight') {
        this.nextSlide();
      }
    });
  }

  setupTouch() {
    let touchStartX = 0;
    let touchEndX = 0;

    this.banner.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    this.banner.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe(touchStartX, touchEndX);
    }, { passive: true });
  }

  handleSwipe(startX, endX) {
    const swipeThreshold = 50;
    const diff = startX - endX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.nextSlide();
      } else {
        this.previousSlide();
      }
    }
  }

  setupAutoplayPause() {
    this.banner.addEventListener('mouseenter', () => {
      this.stopAutoplay();
    });

    this.banner.addEventListener('mouseleave', () => {
      if (this.autoplay) {
        this.startAutoplay();
      }
    });
  }

  startAutoplay() {
    this.stopAutoplay();
    this.autoplayTimer = setInterval(() => {
      this.nextSlide();
    }, this.autoplaySpeed);
  }

  stopAutoplay() {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  nextSlide() {
    if (this.isTransitioning) return;
    const nextIndex = (this.currentIndex + 1) % this.slides.length;
    this.goToSlide(nextIndex);
  }

  previousSlide() {
    if (this.isTransitioning) return;
    const prevIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
    this.goToSlide(prevIndex);
  }

  goToSlide(targetIndex) {
    if (this.isTransitioning || targetIndex === this.currentIndex) return;

    // Reset any leftover inline visibility/styles on content wrappers and tile grids
    this.slides.forEach(slide => {
      const cw = slide.querySelector('.content-wrapper');
      if (cw) cw.style.visibility = '';
      const tg = slide.querySelector('.tile-grid');
      if (tg) {
        tg.classList.remove('active');
        tg.__run = 0;
        tg.__finalized = false;
        tg.__finalListeners = tg.__finalListeners || [];
        // remove any previously attached listeners
        const oldTiles = Array.from(tg.querySelectorAll('.tile'));
        oldTiles.forEach(t => {
          if (tg.__finalListeners.length) tg.__finalListeners.forEach(fn => t.removeEventListener('animationend', fn));
        });
        tg.__finalListeners = [];
        // reset tile inline styles
        oldTiles.forEach(t => {
          t.classList.remove('animate');
          t.style.backgroundImage = '';
          t.style.backgroundSize = '';
          t.style.backgroundPosition = '';
          t.style.backgroundRepeat = '';
        });
      }
    });

    this.isTransitioning = true;
    
    const currentSlide = this.slides[this.currentIndex];
    const targetSlide = this.slides[targetIndex];
    const transitionType = targetSlide.dataset.transition;

    // Update dots
    this.updateDots(targetIndex);

    // Execute transition based on type
    if (transitionType === 'tile') {
      this.tileTransition(currentSlide, targetSlide, targetIndex);
    } else {
      this.slideTransition(currentSlide, targetSlide, targetIndex);
    }
  }

  slideTransition(currentSlide, targetSlide, targetIndex) {
    // Slide transition: push from left to right
    // Ensure any hidden content wrappers are restored for both slides
    const currContent = currentSlide && currentSlide.querySelector('.content-wrapper');
    const targetContent = targetSlide && targetSlide.querySelector('.content-wrapper');
    if (currContent) currContent.style.visibility = '';
    if (targetContent) targetContent.style.visibility = '';

    currentSlide.classList.add('slide-out');
    targetSlide.classList.add('active');
    
    setTimeout(() => {
      currentSlide.classList.remove('active', 'slide-out');
      this.currentIndex = targetIndex;
      this.isTransitioning = false;
    }, 1600);  // 增加到 1600ms，匹配 CSS 过渡时间
  }

  tileTransition(currentSlide, targetSlide, targetIndex) {
    // Clean up any previous tile state on target slide to avoid leftover hidden content
    const existingTileGrid = targetSlide.querySelector('.tile-grid');
    if (existingTileGrid) {
      // reset run flags
      existingTileGrid.__run = 0;
      existingTileGrid.__finalized = false;
      existingTileGrid.__finalListeners = existingTileGrid.__finalListeners || [];

      // remove active class
      existingTileGrid.classList.remove('active');

      // remove any animate classes and inline styles on tiles
      const oldTiles = Array.from(existingTileGrid.querySelectorAll('.tile'));
      oldTiles.forEach(t => {
        t.classList.remove('animate');
        t.style.backgroundImage = '';
        t.style.backgroundSize = '';
        t.style.backgroundPosition = '';
        t.style.backgroundRepeat = '';
        // remove any attached listeners stored previously
        if (existingTileGrid.__finalListeners) {
          existingTileGrid.__finalListeners.forEach(fn => t.removeEventListener('animationend', fn));
        }
      });
      existingTileGrid.__finalListeners = [];
    }

    // Ensure content wrapper visible in case it was left hidden
    const ensureContent = targetSlide.querySelector('.content-wrapper');
    if (ensureContent) ensureContent.style.visibility = '';

    // Phase 1: Fade out current text
    currentSlide.classList.add('fade-out-text');

    setTimeout(() => {
      // Prepare transition
      currentSlide.classList.remove('active', 'fade-out-text');
      targetSlide.classList.add('transitioning');

      const targetImage = targetSlide.querySelector('.banner-image.desktop-image img, .banner-image.mobile-image img');
      const tileGridLocal = targetSlide.querySelector('.tile-grid');
      const tiles = tileGridLocal ? Array.from(tileGridLocal.querySelectorAll('.tile')) : [];

      if (!tileGridLocal || tiles.length === 0) {
        // fallback - ensure content wrapper visible
        const fallbackContent = targetSlide.querySelector('.content-wrapper');
        if (fallbackContent) fallbackContent.style.visibility = '';
        targetSlide.classList.add('active');
        targetSlide.classList.remove('transitioning');
        this.currentIndex = targetIndex;
        this.isTransitioning = false;
        return;
      }

      // Ensure image is loaded before using it as background to avoid jump
      const imageSrc = targetImage ? targetImage.src : null;
      const proceedWithTiles = () => {
        // Mark this run with an id so finalize logic only applies to this run
        tileGridLocal.__run = (tileGridLocal.__run || 0) + 1;
        const runId = tileGridLocal.__run;
        tileGridLocal.__finalized = false;

        // Hide underlying img while tiles reveal to prevent double-render jump
        if (targetImage) targetImage.style.visibility = 'hidden';
        // Temporarily hide content wrapper to avoid layout shifts while tiles animate
        const contentWrapper = targetSlide.querySelector('.content-wrapper');
        if (contentWrapper) {
          contentWrapper.style.opacity = '0';
          contentWrapper.style.pointerEvents = 'none';
        }

        // Calculate grid and tile sizes in pixels for precise mapping
        const gridRect = tileGridLocal.getBoundingClientRect();
        const columns = 6;
        const rows = 4;
        const tileWidth = Math.round(gridRect.width / columns);
        const tileHeight = Math.round(gridRect.height / rows);

        // Calculate how the image is scaled in `object-fit: cover` within the container
        const imgNaturalWidth = targetImage && targetImage.naturalWidth ? targetImage.naturalWidth : gridRect.width;
        const imgNaturalHeight = targetImage && targetImage.naturalHeight ? targetImage.naturalHeight : gridRect.height;
        const imgRatio = imgNaturalWidth / imgNaturalHeight;
        const containerRatio = gridRect.width / gridRect.height;
        let scaledWidth, scaledHeight;
        if (imgRatio > containerRatio) {
          // image is wider than container: height matches, width overflows
          scaledHeight = Math.round(gridRect.height);
          scaledWidth = Math.round(scaledHeight * imgRatio);
        } else {
          // image is taller or equal: width matches, height overflows
          scaledWidth = Math.round(gridRect.width);
          scaledHeight = Math.round(scaledWidth / imgRatio);
        }

        // Offsets because cover centers the image
        const offsetX = Math.round(Math.max(0, (scaledWidth - gridRect.width) / 2));
        const offsetY = Math.round(Math.max(0, (scaledHeight - gridRect.height) / 2));

        // prepare to collect listeners so we can remove them later
        const runListeners = [];

        tiles.forEach((tile, idx) => {
          const col = idx % columns;
          const row = Math.floor(idx / columns);

          tile.style.backgroundImage = imageSrc ? `url(${imageSrc})` : '';
          tile.style.backgroundRepeat = 'no-repeat';
          // Use the scaled size to match object-fit: cover rendering
          tile.style.backgroundSize = `${scaledWidth}px ${scaledHeight}px`;
          // Calculate position including centering offset
          const posX = offsetX + col * tileWidth;
          const posY = offsetY + row * tileHeight;
          tile.style.backgroundPosition = `-${posX}px -${posY}px`;
        });

        // Show tile grid
        tileGridLocal.classList.add('active');

        // Trigger animation (tiles have CSS animation which uses per-tile delays)
        // Add animate class slightly delayed to allow layout to settle
        setTimeout(() => {
          tiles.forEach(tile => tile.classList.add('animate'));

          // Listen for animationend on tiles to know when all are finished
          let finishedCount = 0;
          const onTileEnd = (e) => {
            // ignore events from older runs
            if (tileGridLocal.__run !== runId) return;
            finishedCount += 1;
            if (finishedCount >= tiles.length) {
              finalizeTiles();
            }
          };

          tiles.forEach(tile => {
            tile.addEventListener('animationend', onTileEnd);
            runListeners.push(onTileEnd);
          });

          // store listeners so we can remove if needed next run
          tileGridLocal.__finalListeners = runListeners;

          // Fallback timeout in case animationend doesn't fire
          const fallbackTimeout = setTimeout(() => {
            // ignore if run changed
            if (tileGridLocal.__run === runId) finalizeTiles();
          }, 3000);

          const finalizeTiles = () => {
            // only finalize for current run
            if (tileGridLocal.__run !== runId) return;
            // avoid double finalize
            if (tileGridLocal.__finalized) return;
            tileGridLocal.__finalized = true;
            clearTimeout(fallbackTimeout);

            // Reveal final slide image and cleanup
            if (targetImage) targetImage.style.visibility = '';
            // Restore content wrapper visibility and allow its CSS transitions to run
            if (contentWrapper) {
              // small timeout to let image become visible first for smoother fade
              setTimeout(() => {
                contentWrapper.style.opacity = '';
                contentWrapper.style.pointerEvents = '';
              }, 20);
            }
            targetSlide.classList.add('active');
            targetSlide.classList.remove('transitioning');
            tileGridLocal.classList.remove('active');

            // Reset tiles and remove listeners
            tiles.forEach(tile => {
              tile.classList.remove('animate');
              tile.style.backgroundImage = '';
              tile.style.backgroundSize = '';
              tile.style.backgroundPosition = '';
              tile.style.backgroundRepeat = '';
              tile.removeEventListener('animationend', onTileEnd);
            });

            this.currentIndex = targetIndex;
            this.isTransitioning = false;
          };
        }, 150);

        // End of proceedWithTiles
      };

      if (imageSrc) {
        // Preload image to ensure it's ready for background usage
        const img = new Image();
        img.onload = proceedWithTiles;
        img.onerror = proceedWithTiles; // proceed anyway to avoid locking
        img.src = imageSrc;
      } else {
        proceedWithTiles();
      }
    }, 800); // keep fade-out delay
  }

  updateDots(targetIndex) {
    const dots = this.banner.querySelectorAll('.banner-dots .dot');
    dots.forEach((dot, index) => {
      if (index === targetIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  destroy() {
    this.stopAutoplay();
    // Additional cleanup if needed
  }
}

// Initialize all banners on the page
function initBanners() {
  const banners = document.querySelectorAll('.mt-bigtal-banner');
  banners.forEach(banner => {
    new MTBigtalBanner(banner);
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBanners);
} else {
  initBanners();
}

// Shopify section events
if (typeof Shopify !== 'undefined' && Shopify.designMode) {
  document.addEventListener('shopify:section:load', function(event) {
    const banner = event.target.querySelector('.mt-bigtal-banner');
    if (banner) {
      new MTBigtalBanner(banner);
    }
  });

  document.addEventListener('shopify:section:unload', function(event) {
    const banner = event.target.querySelector('.mt-bigtal-banner');
    if (banner && banner.bannerInstance) {
      banner.bannerInstance.destroy();
    }
  });
}
