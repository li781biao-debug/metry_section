/**
 * MT Product Introduction - Tab切换功能
 */
class MtProductIntroduction {
  constructor(container) {
    this.container = container;
    this.tabs = container.querySelectorAll('.mt-product-introduction__tab');
    this.tabContents = container.querySelectorAll('.mt-product-introduction__tab-content');
    this.init();
  }

  init() {
    if (this.tabs.length === 0 || this.tabContents.length === 0) {
      return;
    }

    // 绑定Tab点击事件
    this.tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        this.switchTab(index);
      });
    });

    // 键盘导航支持
    this.tabs.forEach((tab) => {
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const index = Array.from(this.tabs).indexOf(tab);
          this.switchTab(index);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const currentIndex = Array.from(this.tabs).indexOf(tab);
          const direction = e.key === 'ArrowLeft' ? -1 : 1;
          const newIndex = (currentIndex + direction + this.tabs.length) % this.tabs.length;
          this.switchTab(newIndex);
          this.tabs[newIndex].focus();
        }
      });
    });
  }

  switchTab(index) {
    if (index < 0 || index >= this.tabs.length) {
      return;
    }

    // 移除所有活动状态
    this.tabs.forEach((tab) => {
      tab.classList.remove('is-active');
      tab.setAttribute('aria-selected', 'false');
    });

    this.tabContents.forEach((content) => {
      content.classList.remove('is-active');
    });

    // 激活选中的Tab和内容
    const selectedTab = this.tabs[index];
    const selectedContent = this.tabContents[index];

    if (selectedTab && selectedContent) {
      selectedTab.classList.add('is-active');
      selectedTab.setAttribute('aria-selected', 'true');
      selectedContent.classList.add('is-active');
    }
  }
}

// 初始化所有实例
document.addEventListener('DOMContentLoaded', () => {
  const containers = document.querySelectorAll('[data-mt-product-introduction]');
  containers.forEach((container) => {
    new MtProductIntroduction(container);
  });
});

// 支持动态加载的内容
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const containers = document.querySelectorAll('[data-mt-product-introduction]');
    containers.forEach((container) => {
      new MtProductIntroduction(container);
    });
  });
} else {
  const containers = document.querySelectorAll('[data-mt-product-introduction]');
  containers.forEach((container) => {
    new MtProductIntroduction(container);
  });
}

