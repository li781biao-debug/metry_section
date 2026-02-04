/**
 * MT Select Products Component
 * 实现PC端按钮切换和移动端滑动切换的产品展示
 */

class MTSelectProducts {
  constructor(section) {
    this.section = section;
    this.swiperContainer = section.querySelector('.products-swiper');
    this.wrapper = section.querySelector('.swiper-wrapper');
    this.slides = Array.from(section.querySelectorAll('.swiper-slide'));
    this.prevBtn = section.querySelector('.prev-btn');
    this.nextBtn = section.querySelector('.next-btn');
    this.progressFill = section.querySelector('.progress-fill');
    
    this.currentIndex = 0;
    this.slideWidth = 0;
    this.gap = 30;
    this.slidesPerView = this.getSlidesPerView();
    
    // 触摸/拖动相关
    this.isDragging = false;
    this.startPos = 0;
    this.currentTranslate = 0;
    this.prevTranslate = 0;
    this.animationID = null;

    this.init();
  }

  init() {
    if (!this.swiperContainer || this.slides.length === 0) return;
    
    this.setupSwiper();
    this.bindEvents();
    this.updateSlideWidth();
    this.goToSlide(this.currentIndex, false);
  }

  getSlidesPerView() {
    const width = window.innerWidth;
    if (width <= 768) return 1;
    if (width <= 1024) return 3;
    return 4;
  }

  setupSwiper() {
    this.updateSlideWidth();
  }

  updateSlideWidth() {
    if (!this.wrapper) return;
    
    const containerWidth = this.swiperContainer.offsetWidth;
    this.slidesPerView = this.getSlidesPerView();
    
    // 尝试从第一个 slide 的计算样式读取 margin-right 作为间距
    let computedGap = 0;
    if (this.slides.length > 0) {
      const cs = window.getComputedStyle(this.slides[0]);
      computedGap = parseFloat(cs.marginRight) || 0;
    }
    
    // 根据屏幕大小设置间距（优先使用从 CSS 读取到的值）
    if (this.slidesPerView === 1) {
      // 移动端：露出下一张一部分
      const peek = 60;
      this.gap = computedGap || 15; // 如果 CSS 没设置，回退到 15px（你的移动端新值）
      this.slideWidth = containerWidth - peek;
    } else {
      this.gap = computedGap || 20; // 如果 CSS 没设置，回退到 20px（你的 PC 新值）
      this.slideWidth = (containerWidth - (this.gap * (this.slidesPerView - 1))) / this.slidesPerView;
    }
    
    // 应用宽度到所有slides；如果 CSS 已经设置了 margin-right，则不覆盖它
    this.slides.forEach((slide) => {
      slide.style.width = `${this.slideWidth}px`;
      if (computedGap === 0) {
        slide.style.marginRight = `${this.gap}px`;
      } else {
        // 清除内联 margin-right，使用 CSS 中定义的间距
        slide.style.marginRight = '';
      }
    });

    // 更新进度条
    this.updateProgress();
  }

  bindEvents() {
    // PC端导航按钮
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.prevSlide());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.nextSlide());
    }

    // 颜色选择器事件
    this.bindColorSwatches();

    // 触摸/拖动事件
    this.wrapper.addEventListener('mousedown', (e) => this.touchStart(e));
    this.wrapper.addEventListener('touchstart', (e) => this.touchStart(e), { passive: true });
    
    this.wrapper.addEventListener('mousemove', (e) => this.touchMove(e));
    this.wrapper.addEventListener('touchmove', (e) => this.touchMove(e), { passive: true });
    
    this.wrapper.addEventListener('mouseup', () => this.touchEnd());
    this.wrapper.addEventListener('touchend', () => this.touchEnd());
    this.wrapper.addEventListener('mouseleave', () => this.touchEnd());
    
    // 防止链接拖动
    this.wrapper.addEventListener('click', (e) => {
      if (this.isDragging) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // 窗口大小改变
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.updateSlideWidth();
        this.goToSlide(this.currentIndex, false);
      }, 250);
    });

    // 键盘导航
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        this.prevSlide();
      } else if (e.key === 'ArrowRight') {
        this.nextSlide();
      }
    });
  }

  touchStart(event) {
    this.isDragging = true;
    this.startPos = this.getPositionX(event);
    this.animationID = requestAnimationFrame(() => this.animation());
    this.wrapper.style.cursor = 'grabbing';
  }

  touchMove(event) {
    if (!this.isDragging) return;
    
    const currentPosition = this.getPositionX(event);
    this.currentTranslate = this.prevTranslate + currentPosition - this.startPos;
  }

  touchEnd() {
    if (!this.isDragging) return;
    
    this.isDragging = false;
    cancelAnimationFrame(this.animationID);
    this.wrapper.style.cursor = 'grab';
    
    const movedBy = this.currentTranslate - this.prevTranslate;
    
    // 判断是否需要切换slide
    if (movedBy < -50 && this.currentIndex < this.getMaxIndex()) {
      this.currentIndex += 1;
    } else if (movedBy > 50 && this.currentIndex > 0) {
      this.currentIndex -= 1;
    }
    
    this.goToSlide(this.currentIndex);
  }

  getPositionX(event) {
    return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
  }

  animation() {
    if (!this.isDragging) return;
    this.setSliderPosition();
    this.animationID = requestAnimationFrame(() => this.animation());
  }

  prevSlide() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.goToSlide(this.currentIndex);
    }
  }

  nextSlide() {
    if (this.currentIndex < this.getMaxIndex()) {
      this.currentIndex++;
      this.goToSlide(this.currentIndex);
    }
  }

  getMaxIndex() {
    return Math.max(0, this.slides.length - this.slidesPerView);
  }

  goToSlide(index, animated = true) {
    this.currentIndex = Math.max(0, Math.min(index, this.getMaxIndex()));

    // 计算目标 translate（基于索引）
    const desired = -(this.currentIndex * (this.slideWidth + this.gap));

    // 计算所有 slides 总宽度并得出最大可滚动的 translate（负数或 0）
    const containerWidth = this.swiperContainer.offsetWidth;
    const totalSlidesWidth = (this.slides.length * this.slideWidth) + ((this.slides.length - 1) * this.gap);
    const maxTranslate = Math.min(0, containerWidth - totalSlidesWidth);

    // 将目标 translate 限制在 [maxTranslate, 0] 区间，避免右侧留白
    this.currentTranslate = Math.max(maxTranslate, Math.min(0, desired));
    this.prevTranslate = this.currentTranslate;

    this.wrapper.style.transition = animated ? 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none';
    this.setSliderPosition();
    this.updateButtons();
    this.updateProgress();
  }

  setSliderPosition() {
    this.wrapper.style.transform = `translateX(${this.currentTranslate}px)`;
  }

  updateButtons() {
    if (!this.prevBtn || !this.nextBtn) return;
    
    // 更新按钮状态
    this.prevBtn.disabled = this.currentIndex === 0;
    this.nextBtn.disabled = this.currentIndex >= this.getMaxIndex();
  }

  updateProgress() {
    if (!this.progressFill) return;
    
    const maxIndex = this.getMaxIndex();
    if (maxIndex === 0) {
      this.progressFill.style.width = '100%';
      return;
    }
    
    const progress = ((this.currentIndex + 1) / (maxIndex + 1)) * 100;
    this.progressFill.style.width = `${Math.min(progress, 100)}%`;
  }

  bindColorSwatches() {
    // 为每个产品卡片绑定颜色选择事件
    const productCards = this.section.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
      const productColors = card.querySelector('.product-colors');
      const colorSwatches = card.querySelectorAll('.color-swatch');
      const mainImage = card.querySelector('.product-main-image');
      
      // 如果没有颜色选择器容器或没有颜色选择器或没有主图片，则跳过
      if (!productColors || !mainImage || colorSwatches.length === 0) return;
      
      // 检查是否有有效的颜色选择器（检查背景色是否设置）
      const validSwatches = Array.from(colorSwatches).filter(swatch => {
        const bgColor = window.getComputedStyle(swatch).backgroundColor;
        return bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent';
      });
      
      // 如果没有有效的颜色选择器，隐藏整个颜色选择容器
      if (validSwatches.length === 0) {
        productColors.style.display = 'none';
        return;
      }
      
      colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', (e) => {
          e.preventDefault();
          
          // 检查当前颜色选择器是否有效
          const bgColor = window.getComputedStyle(swatch).backgroundColor;
          if (!bgColor || bgColor === 'rgba(0, 0, 0, 0)' || bgColor === 'transparent') {
            return; // 无效的颜色选择器，不处理点击
          }
          
          // 移除其他颜色的active状态
          colorSwatches.forEach(s => s.classList.remove('active'));
          
          // 添加当前颜色的active状态
          swatch.classList.add('active');
          
          // 切换图片
          const newImageSrc = swatch.getAttribute('data-image');
          if (newImageSrc && newImageSrc.trim() !== '' && newImageSrc !== 'undefined') {
            mainImage.src = newImageSrc;
            mainImage.srcset = `
              ${newImageSrc.replace('.jpg', '_400x.jpg').replace('.png', '_400x.png')} 400w,
              ${newImageSrc.replace('.jpg', '_600x.jpg').replace('.png', '_600x.png')} 600w,
              ${newImageSrc.replace('.jpg', '_800x.jpg').replace('.png', '_800x.png')} 800w
            `;
          } else {
            // 如果没有设置图片，恢复原始图片
            const originalSrc = mainImage.getAttribute('data-original-src');
            if (originalSrc) {
              mainImage.src = originalSrc;
            }
          }
        });
      });
    });
  }
}

// 初始化所有实例
document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('.mt-select-products-section');
  sections.forEach(section => {
    new MTSelectProducts(section);
  });
});

// Shopify theme editor 支持
if (typeof Shopify !== 'undefined' && Shopify.designMode) {
  document.addEventListener('shopify:section:load', (event) => {
    const section = event.target.querySelector('.mt-select-products-section');
    if (section) {
      new MTSelectProducts(section);
    }
  });

  document.addEventListener('shopify:section:reorder', () => {
    const sections = document.querySelectorAll('.mt-select-products-section');
    sections.forEach(section => {
      new MTSelectProducts(section);
    });
  });
}
