/**
 * Brand Carousel - 品牌轮播自动滚动
 * 只保留自动轮播功能，简化版本
 */

(function() {
  'use strict';

  // ==================== 配置 ====================
  const CONFIG = {
    mobileBreakpoint: 768,
    carouselSpeed: {
      mobile: 60, // px/s
      desktop: 60  // px/s
    },
    visibilityCacheDuration: 200 // ms
  };

  // ==================== 工具函数 ====================
  const Utils = {
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },

    isMobile() {
      return window.innerWidth <= CONFIG.mobileBreakpoint;
    }
  };

  // ==================== 品牌轮播 ====================
  class BrandCarousel {
    constructor(carouselWrapper, carouselTrack, direction) {
      this.carouselWrapper = carouselWrapper;
      this.carouselTrack = carouselTrack;
      this.direction = direction; // -1: 左, 1: 右
      this.items = carouselTrack.querySelectorAll('.mt-brand-carousel-item');
      this.baseItemCount = Math.max(1, Math.floor(this.items.length / 2));
      this.rafId = null;
      this.offset = 0;
      this.loopDistance = 0;
      this.lastX = null;
      this.cachedVisibility = true;
      this.visibilityCacheTime = 0;
    }

    async init() {
      if (this.items.length === 0) return;

      this.carouselTrack._baseItemCount = this.baseItemCount;
      await this.waitForImages();
      this.computeLoopDistance();
      this.startLoop();
      this.setupResizeHandler();
    }

    async waitForImages() {
      const images = this.carouselTrack.querySelectorAll('.mt-brand-image');
      if (images.length === 0) return;

      const loadPromises = Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });
      });

      await Promise.all(loadPromises);
      await Utils.delay(100);
    }

    computeLoopDistance() {
      const style = getComputedStyle(this.carouselTrack);
      const gap = parseInt(style.gap || '0', 10);
      const viewportWidth = window.innerWidth || 1024;
      let allItems = this.carouselTrack.querySelectorAll('.mt-brand-carousel-item');
      const groupSize = this.baseItemCount;

      if (groupSize === 0) return;

      const baseItems = Array.from(allItems).slice(0, groupSize);
      const groupWidth = baseItems.reduce((w, item, idx) => {
        return w + item.offsetWidth + (idx < baseItems.length - 1 ? gap : 0);
      }, 0);

      if (groupWidth === 0) return;

      // 克隆足够的内容
      const minTotalWidth = Math.max(viewportWidth * 3, groupWidth * 3);
      const neededGroups = Math.ceil(minTotalWidth / groupWidth);
      const currentGroups = Math.floor(allItems.length / groupSize);

      for (let i = currentGroups; i < neededGroups && i < 20; i++) {
        baseItems.forEach(item => {
          this.carouselTrack.appendChild(item.cloneNode(true));
        });
        allItems = this.carouselTrack.querySelectorAll('.mt-brand-carousel-item');
      }

      this.loopDistance = groupWidth;
      this.offset = this.direction > 0 ? -this.loopDistance : 0;
      this.updateTransform();
    }

    updateTransform() {
      const x = Math.round(this.offset);
      if (this.lastX !== x) {
        this.carouselTrack.style.transform = `translate3d(${x}px,0,0)`;
        this.carouselTrack.style.webkitTransform = `translate3d(${x}px,0,0)`;
        this.carouselTrack.style.willChange = 'transform';
        this.lastX = x;
      }
    }

    startLoop() {
      if (this.rafId) return;
      this.lastTs = null;
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    loop(ts) {
      if (!this.lastTs) this.lastTs = ts;
      const dt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;

      // 移动端可见性检查
      if (Utils.isMobile()) {
        const now = performance.now();
        if ((now - this.visibilityCacheTime) > CONFIG.visibilityCacheDuration) {
          const rect = this.carouselWrapper.getBoundingClientRect();
          const vh = window.innerHeight || 0;
          this.cachedVisibility = rect.bottom > -vh * 0.5 && rect.top < vh * 1.5;
          this.visibilityCacheTime = now;
        }
        if (!this.cachedVisibility) {
          this.rafId = requestAnimationFrame((t) => this.loop(t));
          return;
        }
      }

      const speed = CONFIG.carouselSpeed[Utils.isMobile() ? 'mobile' : 'desktop'];
      this.offset += this.direction * speed * dt;

      if (this.loopDistance === 0) {
        this.computeLoopDistance();
        if (this.loopDistance === 0) {
          this.rafId = requestAnimationFrame((t) => this.loop(t));
          return;
        }
      }

      // 循环重置
      if (this.loopDistance > 0) {
        if (this.direction < 0) {
          while (this.offset < -this.loopDistance) {
            this.offset += this.loopDistance;
          }
        } else {
          while (this.offset > 0) {
            this.offset -= this.loopDistance;
          }
        }
      }

      this.updateTransform();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    setupResizeHandler() {
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.loopDistance = 0;
          this.computeLoopDistance();
        }, 250);
      });
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
      }
    }
  }

  // ==================== 初始化 ====================
  function initBrandCarousels() {
    const sections = document.querySelectorAll('.mt-brand-carousel-section');
    
    sections.forEach(section => {
      const carouselWrapper = section.querySelector('.mt-brand-carousel-wrapper');
      if (!carouselWrapper) return;

      // 初始化第一条轮播（向左）
      const track1 = carouselWrapper.querySelector('.mt-brand-carousel-track:not(.mt-brand-carousel-track-2)');
      if (track1) {
        const carousel1 = new BrandCarousel(carouselWrapper, track1, -1);
        carousel1.init();
      }

      // 初始化第二条轮播（向右）
      const track2 = carouselWrapper.querySelector('.mt-brand-carousel-track-2');
      if (track2) {
        const carousel2 = new BrandCarousel(carouselWrapper, track2, 1);
        carousel2.init();
      }
    });
  }

  // ==================== 页面加载完成后初始化 ====================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBrandCarousels);
  } else {
    initBrandCarousels();
  }

})();

