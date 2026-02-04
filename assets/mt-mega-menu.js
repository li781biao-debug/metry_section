/**
 * MT Mega Menu JavaScript
 * 处理 Mega Menu 的交互功能
 */

(function() {
  'use strict';

  // 主命名空间
  window.MTMegaMenu = {
    instances: {},

    /**
     * 初始化 Mega Menu
     * @param {Object} options - 配置选项
     */
    init: function(options) {
      const sectionId = options.sectionId;
      if (!sectionId) {
        console.error('MTMegaMenu: sectionId is required');
        return;
      }

      // 如果已经初始化，先销毁
      if (this.instances[sectionId]) {
        this.destroy(sectionId);
      }

      const instance = {
        sectionId: sectionId,
        elements: this.getElements(sectionId),
        activeMenu: null,
        hideTimeout: null
      };

      // 绑定事件
      this.bindEvents(instance);

      // 保存实例
      this.instances[sectionId] = instance;
    },

    /**
     * 获取所有 DOM 元素
     */
    getElements: function(sectionId) {
      const wrapper = document.querySelector(`.mt-mega-menu-wrapper[data-section-id="${sectionId}"]`);
      if (!wrapper) return {};

      return {
        wrapper: wrapper,
        megaMenus: wrapper.querySelectorAll('.mt-mega-menu'),
        imageGridMenus: wrapper.querySelectorAll('.mt-image-grid-menu'),
        navLinks: document.querySelectorAll('.mt-header-nav-link')
      };
    },

    /**
     * 绑定所有事件
     */
    bindEvents: function(instance) {
      const el = instance.elements;
      if (!el.wrapper) return;

      // PC端：监听导航链接的悬浮
      el.navLinks.forEach(navLink => {
        const linkHandle = navLink.getAttribute('data-nav-link') || this.handleize(navLink.textContent.trim());
        
        // 查找对应的 mega menu
        const megaMenu = Array.from(el.megaMenus).find(menu => {
          const parentLink = menu.getAttribute('data-parent-link');
          return parentLink === linkHandle;
        });

        // 查找对应的 image grid menu
        const imageGridMenu = Array.from(el.imageGridMenus).find(menu => {
          const parentLink = menu.getAttribute('data-parent-link');
          return parentLink === linkHandle;
        });

        if (megaMenu) {
          // 将 mega menu 定位到导航链接下方
          this.positionMegaMenu(navLink, megaMenu);
          
          // 获取导航项容器（包含导航链接和 mega menu）
          const navItem = navLink.closest('.mt-header-nav-item');

          // 鼠标进入导航链接
          navLink.addEventListener('mouseenter', (e) => {
            // 立即取消任何待执行的隐藏操作
            this.cancelHideMegaMenu(instance);
            this.showMegaMenu(instance, megaMenu);
          });

          // 鼠标离开导航链接
          navLink.addEventListener('mouseleave', (e) => {
            // 检查鼠标是否移动到另一个导航链接、导航项或 mega menu
            const relatedTarget = e.relatedTarget;
            if (relatedTarget) {
              const isMovingToNavLink = relatedTarget.closest('.mt-header-nav-link');
              const isMovingToNavItem = relatedTarget.closest('.mt-header-nav-item');
              const isMovingToMegaMenu = relatedTarget.closest('.mt-mega-menu');
              
              // 如果鼠标移动到导航区域内的任何元素，不隐藏
              if (isMovingToNavLink || isMovingToNavItem || isMovingToMegaMenu) {
                return; // 不隐藏，让新目标处理显示
              }
            }
            this.scheduleHideMegaMenu(instance);
          });

          // 鼠标进入导航项容器（处理导航链接和 mega menu 之间的间隙）
          if (navItem) {
            navItem.addEventListener('mouseenter', () => {
              // 如果鼠标进入导航项，确保对应的 mega menu 显示
              this.cancelHideMegaMenu(instance);
              this.showMegaMenu(instance, megaMenu);
            });
          }

          // 鼠标进入 mega menu
          megaMenu.addEventListener('mouseenter', () => {
            this.cancelHideMegaMenu(instance);
            this.showMegaMenu(instance, megaMenu);
          });

          // 鼠标离开 mega menu
          megaMenu.addEventListener('mouseleave', (e) => {
            // 检查鼠标是否移动到导航链接或导航项
            const relatedTarget = e.relatedTarget;
            if (relatedTarget) {
              const isMovingToNavLink = relatedTarget.closest('.mt-header-nav-link');
              const isMovingToNavItem = relatedTarget.closest('.mt-header-nav-item');
              const isMovingToMegaMenu = relatedTarget.closest('.mt-mega-menu');
              
              // 如果鼠标移动到导航区域内的任何元素，不隐藏
              if (isMovingToNavLink || isMovingToNavItem || isMovingToMegaMenu) {
                return; // 不隐藏
              }
            }
            this.scheduleHideMegaMenu(instance);
          });
        }

        if (imageGridMenu) {
          // 将 image grid menu 定位到导航链接下方
          this.positionMegaMenu(navLink, imageGridMenu);
          
          // 获取导航项容器（包含导航链接和 image grid menu）
          const navItem = navLink.closest('.mt-header-nav-item');

          // 鼠标进入导航链接
          navLink.addEventListener('mouseenter', (e) => {
            // 立即取消任何待执行的隐藏操作
            this.cancelHideMegaMenu(instance);
            this.showMegaMenu(instance, imageGridMenu);
          });

          // 鼠标离开导航链接
          navLink.addEventListener('mouseleave', (e) => {
            // 检查鼠标是否移动到另一个导航链接、导航项或 image grid menu
            const relatedTarget = e.relatedTarget;
            if (relatedTarget) {
              const isMovingToNavLink = relatedTarget.closest('.mt-header-nav-link');
              const isMovingToNavItem = relatedTarget.closest('.mt-header-nav-item');
              const isMovingToImageGridMenu = relatedTarget.closest('.mt-image-grid-menu');
              
              // 如果鼠标移动到导航区域内的任何元素，不隐藏
              if (isMovingToNavLink || isMovingToNavItem || isMovingToImageGridMenu) {
                return; // 不隐藏，让新目标处理显示
              }
            }
            this.scheduleHideMegaMenu(instance);
          });

          // 鼠标进入导航项容器（处理导航链接和 image grid menu 之间的间隙）
          if (navItem) {
            navItem.addEventListener('mouseenter', () => {
              // 如果鼠标进入导航项，确保对应的 image grid menu 显示
              this.cancelHideMegaMenu(instance);
              this.showMegaMenu(instance, imageGridMenu);
            });
          }

          // 鼠标进入 image grid menu
          imageGridMenu.addEventListener('mouseenter', () => {
            this.cancelHideMegaMenu(instance);
            this.showMegaMenu(instance, imageGridMenu);
          });

          // 鼠标离开 image grid menu
          imageGridMenu.addEventListener('mouseleave', (e) => {
            // 检查鼠标是否移动到导航链接或导航项
            const relatedTarget = e.relatedTarget;
            if (relatedTarget) {
              const isMovingToNavLink = relatedTarget.closest('.mt-header-nav-link');
              const isMovingToNavItem = relatedTarget.closest('.mt-header-nav-item');
              const isMovingToImageGridMenu = relatedTarget.closest('.mt-image-grid-menu');
              
              // 如果鼠标移动到导航区域内的任何元素，不隐藏
              if (isMovingToNavLink || isMovingToNavItem || isMovingToImageGridMenu) {
                return; // 不隐藏
              }
            }
            this.scheduleHideMegaMenu(instance);
          });
        }
      });

      // 移动端：处理展开/折叠
      this.initMobileMenu(instance);
    },

    /**
     * 定位 Mega Menu 到导航链接下方
     */
    positionMegaMenu: function(navLink, megaMenu) {
      // 将 mega menu 移动到导航链接的父容器中，以便正确定位
      const navItem = navLink.closest('.mt-header-nav-item');
      if (navItem && !navItem.contains(megaMenu)) {
        navItem.appendChild(megaMenu);
      }
      
      // 确保下拉菜单左对齐
      const dropdown = megaMenu.querySelector('.mt-mega-menu-dropdown');
      if (dropdown) {
        const navItemRect = navItem.getBoundingClientRect();
        const headerRect = document.querySelector('.mt-header').getBoundingClientRect();
        
        // 计算相对于 header 的左侧偏移（左对齐）
        const leftOffset = navItemRect.left - headerRect.left;
        // dropdown.style.left = `${leftOffset}px`;
      }
    },

    /**
     * 显示 Mega Menu
     */
    showMegaMenu: function(instance, megaMenu) {
      // 立即取消任何待执行的隐藏操作
      this.cancelHideMegaMenu(instance);
      
      // 隐藏其他菜单
      instance.elements.megaMenus.forEach(menu => {
        if (menu !== megaMenu) {
          menu.classList.remove('mt-mega-menu--active');
        }
      });
      instance.elements.imageGridMenus.forEach(menu => {
        if (menu !== megaMenu) {
          menu.classList.remove('mt-image-grid-menu--active');
        }
      });

      // 使用 requestAnimationFrame 确保动画流畅
      requestAnimationFrame(() => {
        // 显示当前菜单
        if (megaMenu.classList.contains('mt-mega-menu')) {
          megaMenu.classList.add('mt-mega-menu--active');
        } else if (megaMenu.classList.contains('mt-image-grid-menu')) {
          megaMenu.classList.add('mt-image-grid-menu--active');
        }
        instance.activeMenu = megaMenu;
        
        // 设置 will-change 以优化动画性能
        const dropdown = megaMenu.querySelector('.mt-mega-menu-dropdown') || megaMenu.querySelector('.mt-image-grid-menu-dropdown');
        if (dropdown) {
          dropdown.style.willChange = 'opacity, transform';
        }
      });
    },

    /**
     * 计划隐藏 Mega Menu（带延迟）
     */
    scheduleHideMegaMenu: function(instance) {
      this.cancelHideMegaMenu(instance);
      
      instance.hideTimeout = setTimeout(() => {
        this.hideMegaMenu(instance);
      }, 150); // 150ms 延迟，避免鼠标快速移动时闪烁
    },

    /**
     * 取消隐藏计划
     */
    cancelHideMegaMenu: function(instance) {
      if (instance.hideTimeout) {
        clearTimeout(instance.hideTimeout);
        instance.hideTimeout = null;
      }
    },

    /**
     * 隐藏 Mega Menu
     */
    hideMegaMenu: function(instance) {
      if (instance.activeMenu) {
        // 使用 requestAnimationFrame 确保动画流畅
        requestAnimationFrame(() => {
          if (instance.activeMenu.classList.contains('mt-mega-menu')) {
            instance.activeMenu.classList.remove('mt-mega-menu--active');
          } else if (instance.activeMenu.classList.contains('mt-image-grid-menu')) {
            instance.activeMenu.classList.remove('mt-image-grid-menu--active');
          }
          // 动画结束后清理，避免影响性能
          const dropdown = instance.activeMenu.querySelector('.mt-mega-menu-dropdown') || instance.activeMenu.querySelector('.mt-image-grid-menu-dropdown');
          if (dropdown) {
            const handleTransitionEnd = () => {
              dropdown.removeEventListener('transitionend', handleTransitionEnd);
              // 重置 will-change 以释放 GPU 资源
              dropdown.style.willChange = 'auto';
            };
            dropdown.addEventListener('transitionend', handleTransitionEnd);
            // 设置 will-change 以优化动画性能
            dropdown.style.willChange = 'opacity, transform';
          }
          instance.activeMenu = null;
        });
      }
    },

    /**
     * 初始化移动端菜单
     */
    initMobileMenu: function(instance) {
      const el = instance.elements;
      if (!el.wrapper) return;

      // 绑定移动端目录展开/折叠事件
      const categoryToggles = document.querySelectorAll('[data-mt-mega-category-toggle]');
      categoryToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
          e.preventDefault();
          const category = toggle.closest('.mt-mega-menu-mobile-category');
          if (category) {
            category.classList.toggle('mt-mega-menu-mobile-category--open');
          }
        });
      });
    },

    /**
     * 将文本转换为 handle 格式（小写，用连字符分隔）
     */
    handleize: function(text) {
      return text.toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    },

    /**
     * 销毁实例
     */
    destroy: function(sectionId) {
      const instance = this.instances[sectionId];
      if (!instance) return;

      // 清理定时器
      if (instance.hideTimeout) {
        clearTimeout(instance.hideTimeout);
      }

      // 移除实例
      delete this.instances[sectionId];
    }
  };

  // 页面加载完成后自动初始化
  function initMegaMenus() {
    const megaMenuWrappers = document.querySelectorAll('.mt-mega-menu-wrapper[data-section-id]');
    megaMenuWrappers.forEach(wrapper => {
      const sectionId = wrapper.getAttribute('data-section-id');
      if (sectionId && !window.MTMegaMenu.instances[sectionId]) {
        window.MTMegaMenu.init({
          sectionId: sectionId
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMegaMenus);
  } else {
    // 延迟初始化，确保 header 已经渲染
    setTimeout(initMegaMenus, 100);
  }

  // 监听 Shopify 主题编辑器的事件
  if (typeof Shopify !== 'undefined' && Shopify.designMode) {
    document.addEventListener('shopify:section:load', function(event) {
      if (event.detail.sectionId) {
        setTimeout(() => {
          initMegaMenus();
        }, 100);
      }
    });
  }

})();

