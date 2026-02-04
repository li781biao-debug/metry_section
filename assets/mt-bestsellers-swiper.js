/**
 * Bestsellers Swiper Component
 * 实现图片轮播和文字框层的切换功能
 */

class BestsellersSwiper {
  constructor(section) {
    this.section = section;
    this.swiperContainer = section.querySelector('.bestsellers-swiper');
    this.prevBtn = section.querySelector('.prev-btn');
    this.nextBtn = section.querySelector('.next-btn');
    this.overlay = section.querySelector('.content-overlay');
    this.container = section.querySelector('.container');

    // 从 section 的 data- 属性读取后台设置（字符串 -> 数值）
    const ds = this.section.dataset || {};
    this.settingSlideWidthDesktop = ds.slideWidthDesktop ? parseFloat(ds.slideWidthDesktop) : 25; // %
    this.settingSlideWidthTablet = ds.slideWidthTablet ? parseFloat(ds.slideWidthTablet) : 33.333; // %
    this.settingSlideWidthMobilePeek = ds.slideWidthMobilePeek ? parseInt(ds.slideWidthMobilePeek, 10) : 48; // px
    this.settingSlideGap = ds.slideGap ? parseInt(ds.slideGap, 10) : 20; // px
    this.settingOverlayTargetIndex = ds.overlayTarget ? parseInt(ds.overlayTarget, 10) : 2;


    this.currentIndex = 0;
    this.slides = [];
    this.slideWidth = 0;
    this.slidesPerView = this.getSlidesPerView();
    this.isDragging = false;
    this.startPos = 0;
    this.currentTranslate = 0;
    this.prevTranslate = 0;

    this.progressFill = section.querySelector('.bestsellers-progress .progress-fill');

    this.init();
  }


  init() {
    if (!this.swiperContainer) return;
    
    this.slides = Array.from(this.swiperContainer.querySelectorAll('.swiper-slide'));
    this.wrapper = this.swiperContainer.querySelector('.swiper-wrapper');
    
    if (this.slides.length === 0) return;

    this.setupSwiper();
    this.bindEvents();
    this.updateSlideWidth();
    this.positionOverlay();
  }

  getSlidesPerView() {
    const width = window.innerWidth;
    // 如果后台提供了具体桌面/平板百分比，我们可以从中反推 slidesPerView（可选）
    if (width <= 768) return 1;
    if (width <= 1024) {
      // 以 tablet 百分比为准，算出大约可以显示多少张
      const pct = this.settingSlideWidthTablet || 33.333;
      return Math.max(1, Math.floor(100 / pct));
    }
    const pct = this.settingSlideWidthDesktop || 25;
    return Math.max(1, Math.floor(100 / pct));
  }

  setupSwiper() {
    // 设置初始位置
    this.updateSlideWidth();
    this.goToSlide(this.currentIndex, false);
  }

  updateSlideWidth() {
    if (!this.wrapper) return;
    const containerWidth = this.swiperContainer.offsetWidth;
    this.slidesPerView = this.getSlidesPerView();

    const gap = this.settingSlideGap || 20;
    // 桌面/平板：后台给的是百分比（例如 25 表示 25%）
    if (window.innerWidth > 1024) {
      // 使用后台桌面百分比作为单 slide 宽度（优先）
      const pct = this.settingSlideWidthDesktop || 25;
      this.slideWidth = Math.round((pct / 100) * containerWidth);
    } else if (window.innerWidth > 768) {
      const pct = this.settingSlideWidthTablet || 33.333;
      this.slideWidth = Math.round((pct / 100) * containerWidth);
    } else {
      // 移动端：用 containerWidth - peek (确保露出下一张)
      const peek = this.settingSlideWidthMobilePeek || Math.max(48, Math.round(containerWidth * 0.12));
      this.peek = peek;
      this.slideWidth = containerWidth - peek;
    }

    // 应用宽度和右间距
    this.slides.forEach((slide, idx) => {
      slide.style.width = `${this.slideWidth}px`;
      // 为最后一个 slide 去掉 margin-right（避免尾部多余空白）
      if (idx === this.slides.length - 1) {
        slide.style.marginRight = '0px';
      } else {
        slide.style.marginRight = `${gap}px`;
      }
    });

    // 更新 overlay 及进度条
    this.positionOverlay();
    this.updateProgress();
  }

  // 将文字覆盖层定位到指定的 slide 槽位并设置宽度（后台可控制对准第几张）
  positionOverlay() {
    if (!this.overlay || !this.container || this.slides.length === 0) return;
    // 移动端 overlay 恢复相对排版（不做绝对定位）
    if (window.innerWidth <= 768) {
      this.overlay.style.position = '';
      this.overlay.style.left = '';
      this.overlay.style.width = '';
      this.overlay.style.top = '';
      this.overlay.style.transform = '';
      return;
    }

    // 从后台设置读取目标（1-based），转为 0-based 并 clamp
    let target = (typeof this.settingOverlayTargetIndex === 'number' && !isNaN(this.settingOverlayTargetIndex))
                 ? this.settingOverlayTargetIndex - 1
                 : 1; // fallback to second slot
    target = Math.max(0, Math.min(target, this.slides.length - 1));

    const containerRect = this.container.getBoundingClientRect();
    const swiperRect = this.swiperContainer.getBoundingClientRect();
    const swiperOffsetLeft = Math.round(swiperRect.left - containerRect.left);

    // gap 与 updateSlideWidth 保持一致（使用后台设置或默认）
    const slidesPerView = this.getSlidesPerView();
    const gap = this.settingSlideGap || (slidesPerView > 1 ? 20 : 16);

    const left = swiperOffsetLeft + Math.round(target * (this.slideWidth + gap));
    const width = Math.round(this.slideWidth);

    this.overlay.style.position = 'absolute';
    this.overlay.style.left = `${left - 2}px`;
    this.overlay.style.width = `${width + 4}px`;
    this.overlay.style.top = '50%';
    this.overlay.style.transform = 'translateY(-50%)';
  }

  
  bindEvents() {
    // 导航按钮
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.prevSlide());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.nextSlide());
    }

    // 触摸/鼠标拖动事件
    this.wrapper.addEventListener('mousedown', this.touchStart.bind(this));
    this.wrapper.addEventListener('touchstart', this.touchStart.bind(this));
    
    this.wrapper.addEventListener('mousemove', this.touchMove.bind(this));
    this.wrapper.addEventListener('touchmove', this.touchMove.bind(this));
    
    this.wrapper.addEventListener('mouseup', this.touchEnd.bind(this));
    this.wrapper.addEventListener('touchend', this.touchEnd.bind(this));
    
    this.wrapper.addEventListener('mouseleave', this.touchEnd.bind(this));
    
    // 窗口大小改变
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.updateSlideWidth();
        this.goToSlide(this.currentIndex, false);
        this.positionOverlay();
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
    this.wrapper.style.cursor = 'grabbing';
    this.wrapper.style.transition = 'none';
  }

  touchMove(event) {
    if (!this.isDragging) return;
    
    const currentPosition = this.getPositionX(event);
    this.currentTranslate = this.prevTranslate + currentPosition - this.startPos;
    this.setSliderPosition();
  }

  touchEnd() {
    if (!this.isDragging) return;
    
    this.isDragging = false;
    this.wrapper.style.cursor = 'grab';
    
    const movedBy = this.currentTranslate - this.prevTranslate;
    
    // 如果移动距离超过阈值，则切换slide
    if (movedBy < -50 && this.currentIndex < this.getMaxIndex()) {
      this.currentIndex += 1;
    }
    
    if (movedBy > 50 && this.currentIndex > 0) {
      this.currentIndex -= 1;
    }
    
    this.goToSlide(this.currentIndex);
  }

  getPositionX(event) {
    return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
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
    
    // 计算translate距离
    const gap = this.settingSlideGap || (this.slidesPerView > 1 ? 20 : 16);
    this.currentTranslate = -(this.currentIndex * (this.slideWidth + gap));

    // 移动端：如果是最后一张，向右微调 translate，使不会露出空白，而是显示上一张的一点
    if (this.slidesPerView === 1 && this.peek && this.currentIndex === this.getMaxIndex()) {
      this.currentTranslate += this.peek; // 向右偏移 peek 像素
    }

    this.prevTranslate = this.currentTranslate;
    
    this.wrapper.style.transition = animated ? 'transform 0.4s ease-out' : 'none';
    this.setSliderPosition();
    this.updateButtons();
    // 重新定位 overlay（仅在初始化或 resize 时调用），PC端 overlay 不随切换移动

    // 更新进度条（如果存在）
    this.updateProgress();
  }

  setSliderPosition() {
    this.wrapper.style.transform = `translateX(${this.currentTranslate}px)`;

    // 在每次实际设置位置时同步更新进度条（以支持拖动和动画过程中的更新）
    this.updateProgress();
  }

  // 更新移动端进度条显示，根据当前索引计算百分比
  updateProgress() {
    if (!this.progressFill) return;
    // 仅在移动端显示进度（与样式保持一致）
    if (window.innerWidth > 768) {
      this.progressFill.style.width = '';
      return;
    }

    const maxIndex = this.getMaxIndex();
    let percent = 100;
    if (maxIndex > 0) {
      // 使用 (currentIndex + 1) / (maxIndex + 1) 来计算，保证第一张也有非零进度，最后一张为 100%
      percent = Math.round(((this.currentIndex + 1) / (maxIndex + 1)) * 100);
    }
    this.progressFill.style.width = `${percent}%`;
  }

  updateButtons() {
    if (!this.prevBtn || !this.nextBtn) return;
    
    // 禁用/启用按钮
    if (this.currentIndex === 0) {
      this.prevBtn.style.opacity = '0.4';
      this.prevBtn.style.cursor = 'not-allowed';
    } else {
      this.prevBtn.style.opacity = '1';
      this.prevBtn.style.cursor = 'pointer';
    }
    
    if (this.currentIndex >= this.getMaxIndex()) {
      this.nextBtn.style.opacity = '0.4';
      this.nextBtn.style.cursor = 'not-allowed';
    } else {
      this.nextBtn.style.opacity = '1';
      this.nextBtn.style.cursor = 'pointer';
    }
  }
}

// 初始化所有 Bestsellers Swiper 实例
document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('.mt-bestsellers-swiper-section');
  sections.forEach(section => {
    new BestsellersSwiper(section);
  });
});

// Shopify theme editor 支持
if (Shopify && Shopify.designMode) {
  document.addEventListener('shopify:section:load', (event) => {
    const section = event.target.querySelector('.mt-bestsellers-swiper-section');
    if (section) {
      new BestsellersSwiper(section);
    }
  });
}
