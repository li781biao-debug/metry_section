/**
 * Mobile Menu Drawer with Slide Navigation
 * 移动端菜单抽屉和翻页导航
 */
(function() {
  'use strict';

  function initMobileMenu() {
    const headers = document.querySelectorAll('.mt-mega-header');
    
    headers.forEach(function(header) {
      const mobileToggle = header.querySelector('.mt-mega-header__mobile-toggle');
      const menuDrawer = header.querySelector('.mt-mega-header__mobile-menu-drawer');
      const menuOverlay = header.querySelector('.mt-mega-header__mobile-menu-overlay');
      const menuClose = header.querySelector('.mt-mega-header__mobile-menu-close');
      const navPanels = header.querySelectorAll('.mt-mega-header__mobile-nav-panel');
      const navToggles = header.querySelectorAll('[data-mobile-nav-toggle]');
      const navBacks = header.querySelectorAll('[data-mobile-nav-back]');
      
      // 打开/关闭主菜单抽屉
      if (mobileToggle && menuDrawer) {
        mobileToggle.addEventListener('click', function() {
          const isOpen = menuDrawer.classList.contains('is-open');
          if (isOpen) {
            closeMenu();
          } else {
            openMenu();
          }
        });
      }
      
      // 关闭菜单
      function closeMenu() {
        if (menuDrawer) {
          menuDrawer.classList.remove('is-open');
          mobileToggle.setAttribute('aria-expanded', 'false');
          
          // 恢复页面滚动
          document.body.style.overflow = '';
          document.body.style.position = '';
          document.body.style.width = '';
          
          // 重置所有面板到初始状态
          navPanels.forEach(function(panel) {
            panel.classList.remove('active', 'sliding-out');
          });
          
          // 显示第一级菜单
          const level1Panel = header.querySelector('.mt-mega-header__mobile-nav-level-1');
          if (level1Panel) {
            level1Panel.classList.add('active');
          }
        }
      }
      
      function openMenu() {
        if (menuDrawer) {
          // 获取导航头的实际高度并设置CSS变量
          const headerHeight = header.offsetHeight;
          document.documentElement.style.setProperty('--header-height', headerHeight + 'px');
          
          menuDrawer.classList.add('is-open');
          mobileToggle.setAttribute('aria-expanded', 'true');
          
          // 阻止页面滚动
          document.body.style.overflow = 'hidden';
          document.body.style.position = 'fixed';
          document.body.style.width = '100%';
          
          // 确保第一级菜单显示
          const level1Panel = header.querySelector('.mt-mega-header__mobile-nav-level-1');
          if (level1Panel) {
            navPanels.forEach(function(panel) {
              panel.classList.remove('active', 'sliding-out');
            });
            level1Panel.classList.add('active');
          }
        }
      }
      
      // 点击遮罩层关闭菜单
      if (menuOverlay) {
        menuOverlay.addEventListener('click', closeMenu);
      }
      
      // 点击关闭按钮关闭菜单
      if (menuClose) {
        menuClose.addEventListener('click', closeMenu);
      }
      
      // ESC键关闭菜单
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuDrawer && menuDrawer.classList.contains('is-open')) {
          closeMenu();
        }
      });
      
      // 导航翻页：点击有下拉的菜单项
      navToggles.forEach(function(toggle) {
        toggle.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const targetPanelId = toggle.getAttribute('data-target-panel');
          if (!targetPanelId) return;
          
          const targetPanel = document.getElementById(targetPanelId);
          if (!targetPanel) return;
          
          const currentPanel = toggle.closest('.mt-mega-header__mobile-nav-panel');
          if (!currentPanel) return;
          
          // 当前面板滑出
          currentPanel.classList.add('sliding-out');
          currentPanel.classList.remove('active');
          
          // 目标面板滑入
          setTimeout(function() {
            targetPanel.classList.add('active');
            targetPanel.classList.remove('sliding-out');
            
            // 更新标题
            const navTitle = targetPanel.querySelector('.mt-mega-header__mobile-nav-title');
            const titleText = toggle.getAttribute('data-nav-title');
            if (navTitle && titleText) {
              navTitle.textContent = titleText;
            }
          }, 50);
          
          // 更新toggle状态
          toggle.setAttribute('aria-expanded', 'true');
        });
      });
      
      // 返回按钮：返回上一级
      navBacks.forEach(function(backBtn) {
        backBtn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const currentPanel = backBtn.closest('.mt-mega-header__mobile-nav-panel');
          if (!currentPanel) return;
          
          const currentLevel = parseInt(currentPanel.getAttribute('data-nav-level') || '1');
          
          if (currentLevel === 2) {
            // 返回第一级
            const level1Panel = header.querySelector('.mt-mega-header__mobile-nav-level-1');
            if (level1Panel) {
              // 当前面板移出到右边（完全隐藏）
              currentPanel.classList.remove('active');
              
              setTimeout(function() {
                level1Panel.classList.add('active');
                level1Panel.classList.remove('sliding-out');
                // 重置当前面板状态
                currentPanel.classList.remove('sliding-out');
              }, 50);
            }
          } else if (currentLevel === 3) {
            // 返回第二级
            const parentPanelId = currentPanel.getAttribute('data-parent-panel');
            if (parentPanelId) {
              const parentPanel = document.getElementById(parentPanelId);
              if (parentPanel) {
                // 当前面板移出到右边（完全隐藏）
                currentPanel.classList.remove('active');
                
                setTimeout(function() {
                  parentPanel.classList.add('active');
                  parentPanel.classList.remove('sliding-out');
                  // 重置当前面板状态
                  currentPanel.classList.remove('sliding-out');
                }, 50);
              }
            }
          }
        });
      });
      
      // 窗口大小改变时关闭菜单
      window.addEventListener('resize', function() {
        if (window.innerWidth >= 1024 && menuDrawer && menuDrawer.classList.contains('is-open')) {
          closeMenu();
        }
      });
    });
  }
  
  // 初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileMenu);
  } else {
    initMobileMenu();
  }
})();
