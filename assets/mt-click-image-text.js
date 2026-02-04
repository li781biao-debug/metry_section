class ClickImageText {
  constructor(section) {
    this.section = section;
    this.optionItems = Array.from(section.querySelectorAll('.option-item'));
    this.contentItems = Array.from(section.querySelectorAll('.content-item'));
    this.optionDrawers = Array.from(section.querySelectorAll('.option-drawer'));
    this.drawer = section.querySelector('.mobile-text-drawer'); // 全局底部抽屉（保留）
    this.drawerItems = Array.from(section.querySelectorAll('.drawer-text-item'));
    this.drawerHandle = section.querySelector('.drawer-handle');
    this.currentIndex = 0;
    this.mobileTextDisplay = section.dataset.mobileTextDisplay || 'overlay';

    this.init();
  }

  init() {
    // 为每个选项添加点击事件
    this.optionItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        // 如果是移动端抽屉模式，需要特殊处理
        if (this.mobileTextDisplay === 'drawer' && window.innerWidth <= 767) {
          // 如果点击的是当前激活的选项，则切换抽屉状态
          if (index === this.currentIndex) {
            this.toggleOptionDrawer(index);
            return; // 不切换内容，只切换抽屉
          }
        }
        
        this.switchContent(index);
      });

      // 支持回车/空格键触发点击
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    // 如果存在全局底部抽屉（旧实现），保留把手的切换逻辑（非首选）
    if (this.drawer && this.drawerHandle && this.mobileTextDisplay === 'drawer') {
      this.drawerHandle.addEventListener('click', () => this.toggleDrawer());
      this.drawer.addEventListener('click', (e) => {
        if (e.target === this.drawer) this.closeDrawer();
      });
    }

    // 键盘导航支持
    this.section.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.navigateNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.navigatePrev();
      }
    });

    // 使选项可获得焦点
    this.optionItems.forEach(item => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'tab');
    });

    // 确保初始状态：收起所有内联抽屉（移动端）
    this.closeAllOptionDrawers();
  }

  switchContent(index) {
    if (index === this.currentIndex) return;

    // 移除当前激活状态
    if (this.optionItems[this.currentIndex]) this.optionItems[this.currentIndex].classList.remove('active');
    if (this.contentItems[this.currentIndex]) this.contentItems[this.currentIndex].classList.remove('active');
    if (this.optionDrawers[this.currentIndex]) this.optionDrawers[this.currentIndex].classList.remove('active');
    if (this.drawerItems[this.currentIndex]) this.drawerItems[this.currentIndex].classList.remove('active');

    // 重置文字动画（如果存在）
    const prevContent = this.contentItems[this.currentIndex];
    if (prevContent) {
      const prevTitle = prevContent.querySelector('.content-title');
      const prevDesc = prevContent.querySelector('.content-description');
      if (prevTitle) { prevTitle.style.transform = 'translateY(30px)'; prevTitle.style.opacity = '0'; }
      if (prevDesc) { prevDesc.style.transform = 'translateY(30px)'; prevDesc.style.opacity = '0'; }
    }

    // 更新当前索引
    this.currentIndex = index;

    // 添加新的激活状态
    if (this.optionItems[index]) this.optionItems[index].classList.add('active');
    if (this.contentItems[index]) this.contentItems[index].classList.add('active');
    if (this.optionDrawers[index]) this.optionDrawers[index].classList.add('active');
    if (this.drawerItems[index]) this.drawerItems[index].classList.add('active');

    // 触发文字滑入动画
    setTimeout(() => {
      const newContent = this.contentItems[index];
      if (newContent) {
        const newTitle = newContent.querySelector('.content-title');
        const newDesc = newContent.querySelector('.content-description');
        if (newTitle) { newTitle.style.transform = 'translateY(0)'; newTitle.style.opacity = '1'; }
        if (newDesc) { newDesc.style.transform = 'translateY(0)'; newDesc.style.opacity = '1'; }
      }
    }, 50);

    // 如果是移动端抽屉模式，打开对应的内联抽屉
    if (this.mobileTextDisplay === 'drawer' && window.innerWidth <= 767) {
      this.openOptionDrawer(index);
    }

    // 更新焦点
    if (this.optionItems[index]) this.optionItems[index].focus();
  }

  // 内联抽屉相关方法
  openOptionDrawer(index) {
    const drawer = this.optionDrawers[index];
    if (!drawer) return;
    // 先关闭其他抽屉
    this.closeAllOptionDrawers(index);

    drawer.classList.add('active');
    // 动态设置 max-height 以实现平滑展开
    requestAnimationFrame(() => {
      const content = drawer.querySelector('.drawer-content');
      if (content) {
        drawer.style.maxHeight = content.scrollHeight + 24 + 'px'; // padding 预留
      } else {
        drawer.style.maxHeight = '200px';
      }
    });
  }

  closeOptionDrawer(index) {
    const drawer = this.optionDrawers[index];
    if (!drawer) return;
    drawer.classList.remove('active');
    // 收起时移除内联高度
    drawer.style.maxHeight = '0';
  }

  toggleOptionDrawer(index) {
    const drawer = this.optionDrawers[index];
    if (!drawer) return;
    if (drawer.classList.contains('active')) {
      this.closeOptionDrawer(index);
    } else {
      this.openOptionDrawer(index);
    }
  }

  closeAllOptionDrawers(exceptIndex) {
    this.optionDrawers.forEach((d, i) => {
      if (typeof exceptIndex === 'number' && i === exceptIndex) return;
      d.classList.remove('active');
      d.style.maxHeight = '0';
    });
  }

  // 旧的全局底部抽屉方法 - 保留兼容
  openDrawer() {
    if (this.drawer) this.drawer.classList.add('active');
  }
  closeDrawer() {
    if (this.drawer) this.drawer.classList.remove('active');
  }
  toggleDrawer() {
    if (this.drawer) this.drawer.classList.toggle('active');
  }

  navigateNext() {
    const nextIndex = (this.currentIndex + 1) % this.optionItems.length;
    this.switchContent(nextIndex);
  }

  navigatePrev() {
    const prevIndex = (this.currentIndex - 1 + this.optionItems.length) % this.optionItems.length;
    this.switchContent(prevIndex);
  }
}

// 初始化所有组件
document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('.mt-click-image-text-section');
  sections.forEach(section => {
    new ClickImageText(section);
  });
});

// 支持 Shopify 主题编辑器
if (window.Shopify && Shopify.designMode) {
  document.addEventListener('shopify:section:load', (event) => {
    const section = event.target.querySelector('.mt-click-image-text-section');
    if (section) {
      new ClickImageText(section);
    }
  });
}
