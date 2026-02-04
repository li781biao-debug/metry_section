/**
 * MT Custom Header Scroll Behavior
 * 实现滚动时导航栏隐藏/显示功能
 * 并覆盖搜索功能：使用下拉框而不是抽屉
 */
(function() {
  'use strict';

  // 阻止搜索抽屉的触发，改用下拉框
  function initCustomHeaderSearch() {
    // 找到所有 mt-custom-header 组件（可能有多个实例）
    const headers = document.querySelectorAll('[id^="MtCustomHeader-"]');
    
    headers.forEach(function(header) {
      const searchWrapper = header.querySelector('.mt-mega-header__action-btn-wrapper--search');
      if (!searchWrapper) return;

      const searchBtn = searchWrapper.querySelector('.mt-mega-header__action-btn--search');
      const searchDropdown = searchWrapper.querySelector('.mt-mega-header__search-dropdown');
      
      if (!searchBtn || !searchDropdown) return;

      // 点击搜索按钮切换下拉框显示/隐藏
      searchBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        // 切换下拉框显示/隐藏
        const isOpen = searchWrapper.classList.contains('is-open');
        
        if (isOpen) {
          searchWrapper.classList.remove('is-open');
        } else {
          // 关闭其他可能打开的下拉框
          const allSearchWrappers = document.querySelectorAll('.mt-mega-header__action-btn-wrapper--search');
          allSearchWrappers.forEach(function(wrapper) {
            if (wrapper !== searchWrapper) {
              wrapper.classList.remove('is-open');
            }
          });
          
          searchWrapper.classList.add('is-open');
          
          // 聚焦搜索输入框
          const searchInput = searchDropdown.querySelector('.mt-mega-header__search-input');
          if (searchInput) {
            setTimeout(function() {
              searchInput.focus();
            }, 100);
          }
        }
      }, true); // 使用捕获阶段，优先于其他事件处理器执行

      // 点击外部时关闭下拉框
      document.addEventListener('click', function(e) {
        if (!searchWrapper.contains(e.target)) {
          searchWrapper.classList.remove('is-open');
        }
      });

      // ESC 键关闭下拉框
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && searchWrapper.classList.contains('is-open')) {
          searchWrapper.classList.remove('is-open');
        }
      });
    });
  }

  function initCustomHeaderScroll() {
    const header = document.querySelector('.mt-mega-header');
    if (!header) return;

    // 获取滚动行为配置
    const scrollBehavior = header.getAttribute('data-scroll-behavior') || 'hide-on-scroll-down';
    
    // 如果配置为 'hide-on-scroll-down-only'，需要跟踪是否已经隐藏过
    let isPermanentlyHidden = false;

    let lastScrollY = window.scrollY;
    let ticking = false;

    // 页面加载时检查滚动位置
    // 如果配置为 'hide-on-scroll-down-only' 且页面不在顶部，则隐藏导航栏
    if (scrollBehavior === 'hide-on-scroll-down-only') {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 50) {
        // 页面不在顶部，隐藏导航栏
        header.classList.add('header-hidden');
        isPermanentlyHidden = true;
      } else {
        // 页面在顶部，显示导航栏
        header.classList.remove('header-hidden');
        isPermanentlyHidden = false;
      }
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (scrollBehavior === 'hide-on-scroll-down') {
        // 模式1：下滑时消失，上滑时显示
        // 向下滚动（向上滑动页面）- 隐藏导航栏
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
          header.classList.add('header-hidden');
        } 
        // 向上滚动（向下滑动页面）- 显示导航栏
        else if (currentScrollY < lastScrollY) {
          header.classList.remove('header-hidden');
        }
      } else if (scrollBehavior === 'hide-on-scroll-down-only') {
        // 模式2：下滑时消失，上滑时不显示
        // 向下滚动（向上滑动页面）- 隐藏导航栏并标记为永久隐藏
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
          header.classList.add('header-hidden');
          isPermanentlyHidden = true;
        } 
        // 向上滚动（向下滑动页面）- 不显示导航栏（除非回到顶部）
        else if (currentScrollY < lastScrollY) {
          // 只有在页面顶部附近时才显示（例如滚动到顶部）
          if (currentScrollY <= 50) {
            header.classList.remove('header-hidden');
            isPermanentlyHidden = false;
          }
          // 否则保持隐藏状态，不做任何操作
        }
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    // 使用 requestAnimationFrame 优化滚动性能
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    }, { passive: true });
  }

  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initCustomHeaderScroll();
      initCustomHeaderSearch();
    });
  } else {
    initCustomHeaderScroll();
    initCustomHeaderSearch();
  }

  // 页面完全加载后再次检查（处理浏览器恢复滚动位置的情况）
  window.addEventListener('load', function() {
    const header = document.querySelector('.mt-mega-header');
    if (!header) return;
    
    const scrollBehavior = header.getAttribute('data-scroll-behavior') || 'hide-on-scroll-down';
    if (scrollBehavior === 'hide-on-scroll-down-only') {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 50) {
        // 页面不在顶部，隐藏导航栏
        header.classList.add('header-hidden');
      } else {
        // 页面在顶部，显示导航栏
        header.classList.remove('header-hidden');
      }
    }
  });
})();
