(function() {
  'use strict';

  class MtCycleSection {
    constructor(section) {
      this.section = section;
      this.progressItems = Array.from(section.querySelectorAll('.mt-cycle-progress-item'));
      this.textItems = Array.from(section.querySelectorAll('.mt-cycle-text-item'));
      this.imageItems = Array.from(section.querySelectorAll('.mt-cycle-image-item'));
      this.currentIndex = 0;
      this.autoplayInterval = parseInt(section.dataset.autoplayInterval);
      this.progressColor = section.dataset.progressColor || '#ffffff';
      this.progressBars = [];
      this.progressTimer = null;
      this.startTime = null;
      this.isPaused = false;

      if (this.progressItems.length === 0) return;

      this.init();
    }

    init() {
      // 设置进度条颜色
      this.section.style.setProperty('--mt-progress-color', this.progressColor);

      // 初始化进度条
      this.progressItems.forEach((item, index) => {
        const progressFill = item.querySelector('.mt-cycle-progress-fill');
        if (progressFill) {
          this.progressBars.push({
            element: progressFill,
            item: item
          });
        }
      });

      // 如果只有一个item，不需要轮播
      if (this.progressItems.length <= 1) {
        if (this.progressBars.length > 0) {
          if (this.isMobile()) {
            this.progressBars[0].element.style.width = '100%';
          } else {
            this.progressBars[0].element.style.height = '100%';
          }
        }
        return;
      }

      // 启动自动轮播
      if (this.autoplayInterval > 0) {
        this.startAutoplay();
      }

      // 鼠标悬停暂停
    //   this.section.addEventListener('mouseenter', () => {
    //     this.pauseAutoplay();
    //   });

      this.section.addEventListener('mouseleave', () => {
        this.resumeAutoplay();
      });

      // 触摸事件支持（移动端）
      let touchStartX = 0;
      let touchEndX = 0;

      this.section.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        this.pauseAutoplay();
      });

      this.section.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        this.handleSwipe();
        setTimeout(() => {
          this.resumeAutoplay();
        }, 1000);
      });

      // 点击进度条切换
      this.progressItems.forEach((item, index) => {
        item.addEventListener('click', () => {
          this.goToSlide(index);
        });
      });

      // 点击文字切换
      this.textItems.forEach((item, index) => {
        item.addEventListener('click', () => {
          this.goToSlide(index);
        });
        // 添加鼠标样式
        item.style.cursor = 'pointer';
      });
    }

    startAutoplay() {
      if (this.autoplayInterval <= 0) return;

      this.isPaused = false;
      this.goToSlide(this.currentIndex);
      this.updateProgress();
    }

    pauseAutoplay() {
      this.isPaused = true;
      if (this.progressTimer) {
        cancelAnimationFrame(this.progressTimer);
        this.progressTimer = null;
      }
    }

    resumeAutoplay() {
      if (this.autoplayInterval <= 0) return;
      this.isPaused = false;
      this.startAutoplay();
    }

    goToSlide(index) {
      if (index < 0 || index >= this.progressItems.length) return;

      // 移除所有active类
      this.progressItems.forEach(item => {
        item.classList.remove('mt-cycle-progress-item--active');
      });
      this.textItems.forEach(item => {
        item.classList.remove('mt-cycle-text-item--active');
      });
      this.imageItems.forEach(item => {
        item.classList.remove('mt-cycle-image-item--active');
      });

      // 重置所有进度条
      this.progressBars.forEach(bar => {
        if (this.isMobile()) {
          bar.element.style.width = '0%';
        } else {
          bar.element.style.height = '0%';
        }
      });

      // 设置当前slide
      this.currentIndex = index;
      if (this.progressItems[this.currentIndex]) {
        this.progressItems[this.currentIndex].classList.add('mt-cycle-progress-item--active');
      }
      if (this.textItems[this.currentIndex]) {
        this.textItems[this.currentIndex].classList.add('mt-cycle-text-item--active');
      }
      if (this.imageItems[this.currentIndex]) {
        this.imageItems[this.currentIndex].classList.add('mt-cycle-image-item--active');
      }

      // 移动端切换时，让文字跳转到可视范围（仅水平滚动）
      if (this.textItems[this.currentIndex] && this.isMobile()) {
        setTimeout(() => {
          // 找到文字列表的滚动容器
          const textList = this.textItems[this.currentIndex].closest('.mt-cycle-text-list');
          if (textList) {
            const item = this.textItems[this.currentIndex];
            const containerRect = textList.getBoundingClientRect();
            const itemRect = item.getBoundingClientRect();
            
            // 计算需要滚动的距离，使当前项居中
            const scrollLeft = textList.scrollLeft;
            const itemOffsetLeft = item.offsetLeft;
            const itemWidth = item.offsetWidth;
            const containerWidth = textList.offsetWidth;
            
            // 计算目标滚动位置（使项居中）
            const targetScrollLeft = itemOffsetLeft - (containerWidth / 2) + (itemWidth / 2);
            
            // 平滑滚动到目标位置（仅水平滚动）
            textList.scrollTo({
              left: targetScrollLeft,
              behavior: 'smooth'
            });
          }
        }, 100);
      }

      // 重新开始进度
      this.startTime = Date.now();
      this.updateProgress();
    }

    isMobile() {
      return window.innerWidth <= 750;
    }

    updateProgress() {
      if (this.isPaused || this.autoplayInterval <= 0) return;

      const update = () => {
        if (this.isPaused) return;

        const elapsed = (Date.now() - this.startTime) / 1000; // 秒
        const progress = Math.min((elapsed / this.autoplayInterval) * 100, 100);

        if (this.progressBars[this.currentIndex]) {
          if (this.isMobile()) {
            this.progressBars[this.currentIndex].element.style.width = `${progress}%`;
          } else {
            this.progressBars[this.currentIndex].element.style.height = `${progress}%`;
          }
        }

        if (progress >= 100) {
          // 切换到下一个slide
          this.nextSlide();
        } else {
          this.progressTimer = requestAnimationFrame(update);
        }
      };

      this.progressTimer = requestAnimationFrame(update);
    }

    nextSlide() {
      const nextIndex = (this.currentIndex + 1) % this.progressItems.length;
      this.goToSlide(nextIndex);
    }

    prevSlide() {
      const prevIndex = (this.currentIndex - 1 + this.progressItems.length) % this.progressItems.length;
      this.goToSlide(prevIndex);
    }

    handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // 向左滑动，下一个
          this.nextSlide();
        } else {
          // 向右滑动，上一个
          this.prevSlide();
        }
      }
    }
  }

  // 初始化所有cycle sections
  function initCycleSections() {
    const sections = document.querySelectorAll('.mt-cycle-section');
    sections.forEach(section => {
      new MtCycleSection(section);
    });
  }

  // DOM加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCycleSections);
  } else {
    initCycleSections();
  }

  // Shopify主题编辑器支持
  if (typeof Shopify !== 'undefined' && Shopify.designMode) {
    document.addEventListener('shopify:section:load', function(event) {
      const section = event.detail.querySelector('.mt-cycle-section');
      if (section) {
        new MtCycleSection(section);
      }
    });

    document.addEventListener('shopify:section:reorder', function() {
      initCycleSections();
    });
  }
})();
