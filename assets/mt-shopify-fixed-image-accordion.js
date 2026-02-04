class FixedImageAccordion extends HTMLElement {
  constructor() {
    super();
    this.accordion = this.querySelector('.fixed-image-accordion');
    this.scrollWrapper = this.querySelector('.fixed-image-accordion__scroll-wrapper');
    this.scrollSections = this.querySelectorAll('.fixed-image-accordion__scroll-section');
    this.items = this.querySelectorAll('.fixed-image-accordion__item');
    this.titles = this.querySelectorAll('.fixed-image-accordion__title');
    this.bodies = this.querySelectorAll('.fixed-image-accordion__body');

    this.currentIndex = 0;
    this.itemCount = this.scrollSections.length;
    this.sectionHeight = 100; // vh单位，每个section占用的视口高度
    this.ended = false; // 标记是否已经到达组件末端
    this.container = null;
    this.isClickTriggered = false; // 标记是否是点击触发的切换
    this.clickTimeout = null; // 点击后的延时器

    this.handleScroll = this.handleScroll.bind(this);

    this.init();
  }

  init() {
    this.isMobile = window.innerWidth <= 989;

    // 设置组件的最小高度，确保有足够空间让container sticky工作
    const totalHeight = Math.max(this.itemCount * this.sectionHeight, 300); // 至少300vh
    if (this.accordion) this.accordion.style.minHeight = `${totalHeight}vh`;

    // 确保sticky容器有正确的样式（移动端和PC端都需要）
    this.container = this.accordion ? this.accordion.querySelector('.fixed-image-accordion__container') : null;
    if (this.container) {
      // 初始使用 sticky，必要时在滚动到组件末尾时释放（恢复为 static）
      this.container.style.position = 'sticky';
      this.container.style.top = '0';
      this.container.style.zIndex = '10';
    }

    // 初始化第一张图片为激活状态
    if (this.scrollSections.length > 0) {
      this.scrollSections[0].classList.add('active');
    }

    // 移动端和PC端都监听页面滚动
    this.bindScrollEvents();

    // 监听窗口大小变化
    window.addEventListener('resize', this.handleResize.bind(this));

    // 点击标题也可以切换
    this.titles.forEach((title, index) => {
      title.addEventListener('click', () => {
        this.handleTitleClick(index);
      });
    });
  }

  bindScrollEvents() {
    // 移除旧监听以避免重复绑定
    window.removeEventListener('scroll', this.handleScroll);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  handleScroll() {
    // 使用 requestAnimationFrame 节流
    if (this._ticking) return;
    this._ticking = true;
    requestAnimationFrame(() => {
      this.updateActiveSection();
      this._ticking = false;
    });
  }

  updateActiveSection() {
    if (!this.accordion) return;
    
    // 如果是点击触发的切换，暂时跳过自动更新
    if (this.isClickTriggered) return;
    
    const accordionRect = this.accordion.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    // 计算当前滚动进度
    const scrollStart = -accordionRect.top;
    const scrollRange = Math.max(0, accordionRect.height - viewportHeight);

    // 如果滚动已经到达或超过组件的尾部，释放 sticky 并保持最后一张为激活态，允许页面继续向下滚动退出组件
    if (scrollRange > 0 && scrollStart >= scrollRange - 1) {
      if (!this.ended) {
        this.ended = true;
        if (this.container) {
          this.container.style.position = 'static';
        }
      }

      const lastIndex = Math.max(0, this.itemCount - 1);
      if (this.currentIndex !== lastIndex) this.switchToItem(lastIndex);
      return;
    } else if (this.ended && scrollStart < scrollRange - 1) {
      // 从末端返回时，重新启用 sticky
      this.ended = false;
      if (this.container) {
        this.container.style.position = 'sticky';
        this.container.style.top = '0';
      }
    }

    const scrollProgress = scrollRange === 0 ? 0 : Math.max(0, Math.min(1, scrollStart / scrollRange));
    const newIndex = Math.floor(scrollProgress * this.itemCount);
    const clampedIndex = Math.max(0, Math.min(this.itemCount - 1, newIndex));

    if (clampedIndex !== this.currentIndex) {
      this.switchToItem(clampedIndex);
    }
  }

// --- 替换：FixedImageAccordion.handleTitleClick ---
handleTitleClick(index) {
  // 标记为点击触发，禁用自动滚动更新
  this.isClickTriggered = true;

  // 清除之前的延时器 / 监听器
  if (this.clickTimeout) {
    clearTimeout(this.clickTimeout);
  }
  if (this._scrollEndHandler) {
    window.removeEventListener('scroll', this._scrollEndHandler);
    this._scrollEndHandler = null;
  }

  // 立即切换显示（视觉响应即时），但实际上页面会平滑滚动到对应位置
  this.switchToItem(index);

  // 确保 container 恢复 sticky（若之前被释放）
  if (this.container) {
    this.container.style.position = 'sticky';
    this.container.style.top = '0';
    this.ended = false;
  }

  // 计算目标页面滚动位置：使组件从新的位置继续滚动
  const accordionRect = this.accordion.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const scrollRange = Math.max(0, accordionRect.height - viewportHeight);

  // 当只有 1 节时直接对齐顶部
  let desiredScrollStart = 0;
  if (this.itemCount > 1) {
    // 将 index 映射到 [0,1] 的位置（末项对应 scrollRange）
    const t = Math.min(1, Math.max(0, index / (this.itemCount - 1)));
    desiredScrollStart = t * scrollRange;
  }

  // target 页面 scrollTop（绝对坐标）
  const targetY = window.scrollY + accordionRect.top + desiredScrollStart;

  // 平滑滚动到目标（现代浏览器支持）
  window.scrollTo({ top: Math.max(0, Math.floor(targetY)), behavior: 'smooth' });

  // 在滚动过程中监听，判断何时到达目标
  const onScrollEnd = () => {
    // 当页面接近目标位置时认为滚动结束
    if (Math.abs(window.scrollY - targetY) <= 6) {
      // 等额外一点时间以确保 layout 稳定
      setTimeout(() => {
        this.isClickTriggered = false;
      }, 80);

      // 清理监听
      if (this._scrollEndHandler) {
        window.removeEventListener('scroll', this._scrollEndHandler);
        this._scrollEndHandler = null;
      }
      if (this.clickTimeout) {
        clearTimeout(this.clickTimeout);
        this.clickTimeout = null;
      }
    }
  };

  // 保存并绑定监听，passive:true 不影响性能
  this._scrollEndHandler = onScrollEnd;
  window.addEventListener('scroll', this._scrollEndHandler, { passive: true });

  // 兜底：最多 1200ms 后恢复（防止用户禁用 smooth 或移动设备行为差异）
  this.clickTimeout = setTimeout(() => {
    this.isClickTriggered = false;
    if (this._scrollEndHandler) {
      window.removeEventListener('scroll', this._scrollEndHandler);
      this._scrollEndHandler = null;
    }
    this.clickTimeout = null;
  }, 1200);
}


  switchToItem(index) {
    if (index === this.currentIndex) return;

    // 暂停之前的视频
    const prevSection = this.scrollSections[this.currentIndex];
    if (prevSection) {
      const prevVideo = prevSection.querySelector('.fixed-image-accordion__video');
      if (prevVideo) prevVideo.pause();
    }

    this.currentIndex = index;

    // 切换图片/视频显示 - 淡入淡出效果
    this.scrollSections.forEach((section, i) => {
      section.classList.toggle('active', i === index);
    });

    // 切换标题状态
    this.titles.forEach((title, i) => {
      title.classList.toggle('active', i === index);
    });

    // 切换内容显示
    this.bodies.forEach((body, i) => {
      body.classList.toggle('active', i === index);
    });

    // 播放当前视频（如果有并且允许自动播放）
    const currentSection = this.scrollSections[index];
    if (currentSection) {
      const currentVideo = currentSection.querySelector('.fixed-image-accordion__video');
      if (currentVideo && currentVideo.hasAttribute('autoplay')) {
        currentVideo.play().catch(() => {});
      }
    }
  }

  handleResize() {
    this.isMobile = window.innerWidth <= 989;
    // 窗口大小变化时重新绑定事件
    this.bindScrollEvents();
  }
}

// 初始化所有组件（custom element）
if (!customElements.get('fixed-image-accordion')) {
  customElements.define('fixed-image-accordion', FixedImageAccordion);
}

// 对于非 custom element 的情况
document.addEventListener('DOMContentLoaded', () => {
  const accordions = document.querySelectorAll('.fixed-image-accordion');
  accordions.forEach(accordion => {
    if (!accordion.initialized) {
      new FixedImageAccordionInit(accordion);
      accordion.initialized = true;
    }
  });
});

class FixedImageAccordionInit {
  constructor(element) {
    this.accordion = element;
    this.scrollWrapper = element.querySelector('.fixed-image-accordion__scroll-wrapper');
    this.scrollSections = element.querySelectorAll('.fixed-image-accordion__scroll-section');
    this.items = element.querySelectorAll('.fixed-image-accordion__item');
    this.titles = element.querySelectorAll('.fixed-image-accordion__title');
    this.bodies = element.querySelectorAll('.fixed-image-accordion__body');

    this.currentIndex = 0;
    this.itemCount = this.scrollSections.length;
    this.sectionHeight = 100; // vh单位
    this.isMobile = window.innerWidth <= 989;
    this.ended = false;
    this.container = null;
    this.isClickTriggered = false; // 标记是否是点击触发的切换
    this.clickTimeout = null; // 点击后的延时器

    this.handleScroll = this.handleScroll.bind(this);

    this.init();
  }

  init() {
    const totalHeight = Math.max(this.itemCount * this.sectionHeight, 300);
    if (this.accordion) this.accordion.style.minHeight = `${totalHeight}vh`;

    this.container = this.accordion ? this.accordion.querySelector('.fixed-image-accordion__container') : null;
    if (this.container) {
      this.container.style.position = 'sticky';
      this.container.style.top = '0';
      this.container.style.zIndex = '10';
    }

    if (this.scrollSections.length > 0) this.scrollSections[0].classList.add('active');

    this.bindScrollEvents();

    this.titles.forEach((title, index) => {
      title.addEventListener('click', () => {
        this.handleTitleClick(index);
      });
    });

    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth <= 989;
      this.bindScrollEvents();
    });
  }

  bindScrollEvents() {
    window.removeEventListener('scroll', this.handleScroll);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  handleScroll() {
    if (this._ticking) return;
    this._ticking = true;
    requestAnimationFrame(() => {
      this.updateActiveSection();
      this._ticking = false;
    });
  }

  updateActiveSection() {
    if (!this.accordion) return;
    
    // 如果是点击触发的切换，暂时跳过自动更新
    if (this.isClickTriggered) return;
    
    const accordionRect = this.accordion.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    const scrollStart = -accordionRect.top;
    const scrollRange = Math.max(0, accordionRect.height - viewportHeight);

    if (scrollRange > 0 && scrollStart >= scrollRange - 1) {
      if (!this.ended) {
        this.ended = true;
        if (this.container) this.container.style.position = 'static';
      }

      const lastIndex = Math.max(0, this.itemCount - 1);
      if (this.currentIndex !== lastIndex) this.switchToItem(lastIndex);
      return;
    } else if (this.ended && scrollStart < scrollRange - 1) {
      this.ended = false;
      if (this.container) {
        this.container.style.position = 'sticky';
        this.container.style.top = '0';
      }
    }

    const scrollProgress = scrollRange === 0 ? 0 : Math.max(0, Math.min(1, scrollStart / scrollRange));
    const newIndex = Math.floor(scrollProgress * this.itemCount);
    const clampedIndex = Math.max(0, Math.min(this.itemCount - 1, newIndex));

    if (clampedIndex !== this.currentIndex) {
      this.switchToItem(clampedIndex);
    }
  }

// --- 替换：FixedImageAccordionInit.handleTitleClick ---
handleTitleClick(index) {
  // 标记为点击触发，禁用自动滚动更新
  this.isClickTriggered = true;

  // 清除之前的延时器 / 监听器
  if (this.clickTimeout) {
    clearTimeout(this.clickTimeout);
  }
  if (this._scrollEndHandler) {
    window.removeEventListener('scroll', this._scrollEndHandler);
    this._scrollEndHandler = null;
  }

  // 立即切换显示
  this.switchToItem(index);

  // 确保 container 恢复 sticky（若之前被释放）
  if (this.container) {
    this.container.style.position = 'sticky';
    this.container.style.top = '0';
    this.ended = false;
  }

  // 计算目标页面滚动位置
  const accordionRect = this.accordion.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const scrollRange = Math.max(0, accordionRect.height - viewportHeight);

  let desiredScrollStart = 0;
  if (this.itemCount > 1) {
    const t = Math.min(1, Math.max(0, index / (this.itemCount - 1)));
    desiredScrollStart = t * scrollRange;
  }

  const targetY = window.scrollY + accordionRect.top + desiredScrollStart;

  window.scrollTo({ top: Math.max(0, Math.floor(targetY)), behavior: 'smooth' });

  const onScrollEnd = () => {
    if (Math.abs(window.scrollY - targetY) <= 6) {
      setTimeout(() => {
        this.isClickTriggered = false;
      }, 80);

      if (this._scrollEndHandler) {
        window.removeEventListener('scroll', this._scrollEndHandler);
        this._scrollEndHandler = null;
      }
      if (this.clickTimeout) {
        clearTimeout(this.clickTimeout);
        this.clickTimeout = null;
      }
    }
  };

  this._scrollEndHandler = onScrollEnd;
  window.addEventListener('scroll', this._scrollEndHandler, { passive: true });

  this.clickTimeout = setTimeout(() => {
    this.isClickTriggered = false;
    if (this._scrollEndHandler) {
      window.removeEventListener('scroll', this._scrollEndHandler);
      this._scrollEndHandler = null;
    }
    this.clickTimeout = null;
  }, 1200);
}


  switchToItem(index) {
    if (index === this.currentIndex) return;

    const prevSection = this.scrollSections[this.currentIndex];
    if (prevSection) {
      const prevVideo = prevSection.querySelector('.fixed-image-accordion__video');
      if (prevVideo) prevVideo.pause();
    }

    this.currentIndex = index;

    this.scrollSections.forEach((section, i) => {
      section.classList.toggle('active', i === index);
    });

    this.titles.forEach((title, i) => {
      title.classList.toggle('active', i === index);
    });

    this.bodies.forEach((body, i) => {
      body.classList.toggle('active', i === index);
    });

    const currentSection = this.scrollSections[index];
    if (currentSection) {
      const currentVideo = currentSection.querySelector('.fixed-image-accordion__video');
      if (currentVideo && currentVideo.hasAttribute('autoplay')) {
        currentVideo.play().catch(() => {});
      }
    }
  }
}