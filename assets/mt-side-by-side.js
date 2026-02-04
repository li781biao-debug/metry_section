class ImageComparison {
  constructor(element) {
    this.container = element;
    this.slider = element.querySelector('.image-comparison__slider');
    this.afterImage = element.querySelector('.image-comparison__after');
    this.button = element.querySelector('.image-comparison__button');
    
    this.isDragging = false;
    this.currentPosition = 50; // 默认50%位置
    
    this.init();
  }

  init() {
    if (!this.slider || !this.afterImage) return;

    // 绑定事件
    this.bindEvents();
    
    // 设置初始位置
    this.updatePosition(this.currentPosition);
  }

  bindEvents() {
    // 鼠标事件
    this.slider.addEventListener('mousedown', this.startDragging.bind(this));
    document.addEventListener('mousemove', this.onDrag.bind(this));
    document.addEventListener('mouseup', this.stopDragging.bind(this));

    // 触摸事件
    this.slider.addEventListener('touchstart', this.startDragging.bind(this), { passive: false });
    document.addEventListener('touchmove', this.onDrag.bind(this), { passive: false });
    document.addEventListener('touchend', this.stopDragging.bind(this));

    // 防止默认的拖拽行为
    this.container.addEventListener('dragstart', (e) => e.preventDefault());
  }

  startDragging(e) {
    e.preventDefault();
    this.isDragging = true;
    this.container.style.cursor = 'ew-resize';
    
    // 添加拖拽时的类
    this.container.classList.add('is-dragging');
  }

  stopDragging() {
    this.isDragging = false;
    this.container.style.cursor = '';
    this.container.classList.remove('is-dragging');
  }

  onDrag(e) {
    if (!this.isDragging) return;
    
    e.preventDefault();
    
    // 获取鼠标或触摸位置
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    
    // 计算位置百分比
    const rect = this.container.getBoundingClientRect();
    const offsetX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
    
    this.updatePosition(percentage);
  }

  updatePosition(percentage) {
    this.currentPosition = percentage;
    
    // 更新滑块位置
    this.slider.style.left = `${percentage}%`;
    
    // 更新after图片的裁剪
    // clip-path: inset(top right bottom left)
    const rightClip = 100 - percentage;
    this.afterImage.style.clipPath = `inset(0 ${rightClip}% 0 0)`;
  }
}

// 初始化所有图片对比组件
function initImageComparisons() {
  const comparisons = document.querySelectorAll('.image-comparison');
  comparisons.forEach(element => {
    new ImageComparison(element);
  });
}

// DOM加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initImageComparisons);
} else {
  initImageComparisons();
}

// 支持动态添加的组件
if (typeof Shopify !== 'undefined' && Shopify.designMode) {
  document.addEventListener('shopify:section:load', () => {
    initImageComparisons();
  });
}
