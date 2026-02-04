(function() {
  'use strict';

  // 初始化所有 mega header 实例
  function initMegaHeader() {
    const headers = document.querySelectorAll('.mt-mega-header');
    
    headers.forEach(function(header) {
      // 移动端菜单切换
      const mobileToggle = header.querySelector('.mt-mega-header__mobile-toggle');
      const mobileMenu = header.querySelector('.mt-mega-header__mobile-menu');
      
      if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', function() {
          const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
          mobileToggle.setAttribute('aria-expanded', !isExpanded);
          mobileMenu.classList.toggle('is-open');
        });
      }

      // 移动端下拉菜单切换
      const dropdownToggles = header.querySelectorAll('[data-mobile-menu-toggle]');
      
      dropdownToggles.forEach(function(toggle) {
        toggle.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const menuItem = toggle.closest('.mt-mega-header__mobile-menu-item');
          if (!menuItem) return;

          const currentlyOpen = menuItem.classList.contains('is-open');
          const allMenuItems = header.querySelectorAll('.mt-mega-header__mobile-menu-item');

          allMenuItems.forEach(function(item) {
            if (item !== menuItem) {
              item.classList.remove('is-open');
              const itemToggle = item.querySelector('.mt-mega-header__mobile-dropdown-toggle');
              const blocks = item.querySelector('.mt-mega-header__mobile-blocks');
              if (itemToggle) itemToggle.setAttribute('aria-expanded', 'false');
              if (blocks) blocks.classList.remove('is-open');
            }
          });

          const blockPanels = menuItem.querySelectorAll('[data-mobile-block-panel]');
          const blockToggles = menuItem.querySelectorAll('[data-mobile-block-toggle]');

          if (!currentlyOpen) {
            menuItem.classList.add('is-open');
            toggle.setAttribute('aria-expanded', 'true');
            blockToggles.forEach(function(btn) {
              btn.setAttribute('aria-expanded', 'false');
            });
            blockPanels.forEach(function(panel) {
              panel.classList.add('is-collapsed');
            });
          } else {
            menuItem.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            blockToggles.forEach(function(btn) {
              btn.setAttribute('aria-expanded', 'false');
            });
            blockPanels.forEach(function(panel) {
              panel.classList.add('is-collapsed');
            });
          }
        });
      });

      const blockContentToggles = header.querySelectorAll('[data-mobile-block-toggle]');
      blockContentToggles.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();

          const containerId = btn.getAttribute('aria-controls');
          if (!containerId) return;

          const container = document.getElementById(containerId);
          if (!container) return;

          const expanded = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          container.classList.toggle('is-collapsed', expanded);
        });
      });

      // 更新购物车数量
      updateCartCount(header);

      // 搜索按钮点击事件 - 打开搜索弹窗
      const searchBtn = header.querySelector('[data-search-drawer-trigger]');
      if (searchBtn) {
        searchBtn.addEventListener('click', function(e) {
          e.preventDefault();
          if (typeof window.openSearchDrawer === 'function') {
            window.openSearchDrawer();
          }
        });
      }

      // 购物车按钮点击事件 - 打开购物车弹窗
      const cartBtn = header.querySelector('[data-cart-drawer-trigger]');
      if (cartBtn) {
        cartBtn.addEventListener('click', function(e) {
          e.preventDefault();
          if (typeof window.openCartDrawer === 'function') {
            window.openCartDrawer();
          }
        });
      }

      // Mega dropdown tab switching (hover/focus)
      const megaContainers = header.querySelectorAll('.mt-mega');
      megaContainers.forEach(function(mega) {
        const left = mega.querySelector('.mt-mega__left');
        const right = mega.querySelector('.mt-mega__right');
        if (!left || !right) return;

        updateMegaPanelHeader(mega);

        left.addEventListener('mouseover', onLeftInteract);
        left.addEventListener('focusin', onLeftInteract);

        function onLeftInteract(e) {
          const item = e.target.closest('[data-mega-tab]');
          if (!item) return;
          const tab = item.getAttribute('data-mega-tab');

          // activate left
          left.querySelectorAll('[data-mega-tab]').forEach(function(a){
            a.classList.toggle('is-active', a.getAttribute('data-mega-tab') === tab);
          });

          // activate panel
          right.querySelectorAll('.mt-mega__panel').forEach(function(panel){
            panel.classList.toggle('is-active', panel.getAttribute('data-mega-panel') === tab);
          });

          updateMegaPanelHeader(mega);
        }

        // Prevent body scroll when mega dropdown is open
        const menuItem = mega.closest('.mt-mega-header__menu-item');
        if (menuItem) {
          menuItem.addEventListener('mouseenter', function() {
            // Save current scroll position
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.style.overflow = 'hidden';
          });

          menuItem.addEventListener('mouseleave', function(e) {
            // Check if mouse is leaving to go into mega dropdown
            const relatedTarget = e.relatedTarget;
            if (relatedTarget && mega.contains(relatedTarget)) {
              return; // Mouse is entering mega dropdown, don't restore scroll
            }
            
            // Restore scroll
            const scrollY = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflow = '';
            if (scrollY) {
              window.scrollTo(0, parseInt(scrollY || '0') * -1);
            }
          });

          // Also handle mouse leave from mega dropdown itself
          mega.addEventListener('mouseleave', function(e) {
            const relatedTarget = e.relatedTarget;
            if (relatedTarget && menuItem.contains(relatedTarget)) {
              return; // Mouse is going back to menu item, keep scroll locked
            }
            
            // Restore scroll
            const scrollY = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflow = '';
            if (scrollY) {
              window.scrollTo(0, parseInt(scrollY || '0') * -1);
            }
          });
        }
      });
    });
  }

  function updateMegaPanelHeader(mega) {
    const activeLeft = mega.querySelector('.mt-mega__left-item.is-active');
    const activePanel = mega.querySelector('.mt-mega__panel.is-active');
    const headerTitle = mega.querySelector('.mt-mega__panel-title');
    const viewAllLink = mega.querySelector('.mt-mega__panel-view-all');
    if (!activeLeft || !activePanel) return;

    const text = activeLeft.textContent || '';
    if (headerTitle) {
      headerTitle.textContent = text.trim();
    }

    if (viewAllLink) {
      const viewAllCard = activePanel.querySelector('.mt-mega__product-card--view-all');
      if (viewAllCard) {
        viewAllLink.href = viewAllCard.getAttribute('href') || '#';
        const title = viewAllCard.querySelector('.mt-mega__product-title');
        if (title) {
          viewAllLink.textContent = title.textContent.trim();
        }
        viewAllLink.style.display = '';
      } else {
        viewAllLink.style.display = 'none';
      }
    }
  }

  // 更新购物车数量
  function updateCartCount(header) {
    const cartCountEl = header.querySelector('[data-cart-count]');
    if (!cartCountEl) return;

    // 从 Shopify cart API 获取购物车数量
    fetch('/cart.js')
      .then(function(response) {
        if (!response.ok) throw new Error('Failed to fetch cart');
        return response.json();
      })
      .then(function(cart) {
      // 始终显示数量徽章，即使为 0 也显示 "0"
      var rawCount = typeof cart.item_count === 'number' ? cart.item_count : parseInt(cart.item_count, 10);
      var count = isNaN(rawCount) ? 0 : rawCount;

      cartCountEl.textContent = count;
      // 让徽章始终可见，交给 CSS 控制外观
      cartCountEl.style.display = 'block';
      })
      .catch(function(error) {
        console.error('Error updating cart count:', error);
      });
  }

  // 监听购物车更新事件
  function setupCartUpdateListener() {
    // 监听自定义购物车更新事件
    document.addEventListener('cart:updated', function() {
      const headers = document.querySelectorAll('.mt-mega-header');
      headers.forEach(updateCartCount);
    });

    // 监听 Shopify 的购物车更新
    if (typeof window.PUB_SUB_EVENTS !== 'undefined') {
      document.addEventListener(window.PUB_SUB_EVENTS.cartUpdate, function() {
        const headers = document.querySelectorAll('.mt-mega-header');
        headers.forEach(updateCartCount);
      });
    }
  }

  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initMegaHeader();
      setupCartUpdateListener();
    });
  } else {
    initMegaHeader();
    setupCartUpdateListener();
  }

  // 导出更新购物车数量的函数，供其他脚本调用
  window.updateMegaHeaderCartCount = function() {
    const headers = document.querySelectorAll('.mt-mega-header');
    headers.forEach(updateCartCount);
  };

  // 全局监听购物车弹窗打开事件，确保所有购物车按钮都能触发
  document.addEventListener('click', function(e) {
    const cartTrigger = e.target.closest('[data-cart-drawer-trigger]');
    if (cartTrigger && typeof window.openCartDrawer === 'function') {
      e.preventDefault();
      window.openCartDrawer();
    }
  });

  // 全局监听搜索弹窗打开事件，确保所有搜索按钮都能触发
  document.addEventListener('click', function(e) {
    const searchTrigger = e.target.closest('[data-search-drawer-trigger]');
    if (searchTrigger && typeof window.openSearchDrawer === 'function') {
      e.preventDefault();
      window.openSearchDrawer();
    }
  });

})();
