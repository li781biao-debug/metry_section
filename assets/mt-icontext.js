class MTIconText {
  constructor(container) {
    this.container = container;
    this.itemsWrapper = container.querySelector('.mt-icontext-items-wrapper');
    this.items = Array.from(container.querySelectorAll('.mt-icontext-item'));
    this.dotsContainer = container.querySelector('.mt-icontext-dots');
    this.currentIndex = 0;
    this.isInitialized = false;
    this.scrollTimeout = null;

    this.init();
  }

  init() {
    if (!this.itemsWrapper || this.items.length === 0) return;

    // 只在移动端初始化
    if (window.innerWidth <= 768) {
      this.setupMobile();
    }

    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 768 && !this.isInitialized) {
        this.setupMobile();
      } else if (window.innerWidth > 768 && this.isInitialized) {
        this.destroyMobile();
      }
    });
  }

  setupMobile() {
    this.isInitialized = true;
    
    // 创建导航点
    this.createDots();

    // 绑定滚动事件 - 使用节流
    this.itemsWrapper.addEventListener('scroll', this.throttledHandleScroll.bind(this));

    // 初始化第一个项目的动画
    requestAnimationFrame(() => {
      this.activateItem(0);
    });

    // 支持触摸滑动
    this.setupTouchEvents();
  }

  destroyMobile() {
    this.isInitialized = false;
    
    // 移除所有激活状态
    this.items.forEach(item => item.classList.remove('active'));
    
    // 清空导航点
    if (this.dotsContainer) {
      this.dotsContainer.innerHTML = '';
    }
  }

  createDots() {
    if (!this.dotsContainer) return;

    this.dotsContainer.innerHTML = '';
    
    this.items.forEach((item, index) => {
      const dot = document.createElement('div');
      dot.classList.add('mt-icontext-dot');
      if (index === 0) {
        dot.classList.add('active');
      }
      
      dot.addEventListener('click', () => {
        this.scrollToItem(index);
      });
      
      this.dotsContainer.appendChild(dot);
    });

    this.dots = Array.from(this.dotsContainer.querySelectorAll('.mt-icontext-dot'));
  }

  // 节流滚动处理
  throttledHandleScroll() {
    if (this.scrollTimeout) {
      return;
    }
    
    this.scrollTimeout = setTimeout(() => {
      this.handleScroll();
      this.scrollTimeout = null;
    }, 50);
  }

  handleScroll() {
    if (!this.itemsWrapper) return;

    const scrollLeft = this.itemsWrapper.scrollLeft;
    const itemWidth = this.items[0].offsetWidth;
    const newIndex = Math.round(scrollLeft / itemWidth);

    if (newIndex !== this.currentIndex && newIndex >= 0 && newIndex < this.items.length) {
      this.currentIndex = newIndex;
      this.updateDots();
      this.activateItem(newIndex);
    }
  }

  activateItem(index) {
    // 快速移除之前所有项目的激活状态
    this.items.forEach((item, i) => {
      if (i !== index) {
        item.classList.remove('active');
      }
    });

    // 激活当前项目
    if (this.items[index]) {
      // 使用 requestAnimationFrame 确保动画流畅
      requestAnimationFrame(() => {
        this.items[index].classList.add('active');
      });
    }
  }

  updateDots() {
    if (!this.dots) return;

    this.dots.forEach((dot, index) => {
      if (index === this.currentIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  scrollToItem(index) {
    if (!this.itemsWrapper || !this.items[index]) return;

    const itemWidth = this.items[0].offsetWidth;
    const scrollLeft = itemWidth * index;

    this.itemsWrapper.scrollTo({
      left: scrollLeft,
      behavior: 'smooth'
    });
  }

  setupTouchEvents() {
    let startX = 0;
    let scrollLeft = 0;
    let isDown = false;

    this.itemsWrapper.addEventListener('touchstart', (e) => {
      isDown = true;
      startX = e.touches[0].pageX - this.itemsWrapper.offsetLeft;
      scrollLeft = this.itemsWrapper.scrollLeft;
    }, { passive: true });

    this.itemsWrapper.addEventListener('touchend', () => {
      isDown = false;
    }, { passive: true });

    this.itemsWrapper.addEventListener('touchmove', (e) => {
      if (!isDown) return;
      const x = e.touches[0].pageX - this.itemsWrapper.offsetLeft;
      const walk = (x - startX) * 1.5;
      this.itemsWrapper.scrollLeft = scrollLeft - walk;
    }, { passive: true });
  }
}

// 初始化所有 MT Icon Text 组件
document.addEventListener('DOMContentLoaded', () => {
  const containers = document.querySelectorAll('.mt-icontext-container');
  containers.forEach(container => {
    new MTIconText(container);
  });
});

// Shopify 主题编辑器支持
if (typeof Shopify !== 'undefined' && Shopify.designMode) {
  document.addEventListener('shopify:section:load', (event) => {
    const container = event.target.querySelector('.mt-icontext-container');
    if (container) {
      new MTIconText(container);
    }
  });
}
