// 处理 mt-product-list5 的 Add to cart 功能
(function() {
  // 全局点击事件处理 - 处理 Add to cart 按钮
  document.addEventListener('click', function(e) {
    // 检查是否点击了 Add to cart 按钮（mt-product-list5 中的）
    const addToCartBtn = e.target.closest('.mt-add-to-cart');
    if (addToCartBtn) {
      // 检查按钮是否被禁用（Sold out）
      if (addToCartBtn.disabled || addToCartBtn.classList.contains('mt-add-to-cart--sold-out')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      
      e.preventDefault();
      e.stopPropagation();
      
      // 获取变体ID
      const variantId = addToCartBtn.getAttribute('data-variant-id');
      
      if (!variantId) {
        console.error('Variant ID not found');
        return;
      }
      
      // 如果存在全局加车函数，使用它
      if (typeof window.mtAddToCart === 'function') {
        window.mtAddToCart({
          variantId: parseInt(variantId, 10),
          quantity: 1,
        });
      } else {
        // 如果没有全局函数，直接调用 Shopify API
        const items = [{
          id: parseInt(variantId, 10),
          quantity: 1
        }];

        const cartDrawer = document.querySelector('cart-drawer');
        const cartNotification = document.querySelector('cart-notification');

        let config = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ items })
        };

        if (cartNotification) {
          const sections = ['cart-notification-product', 'cart-notification-button', 'cart-icon-bubble'];
          config.body = JSON.stringify({
            items,
            sections,
            sections_url: window.location.pathname
          });
        } else if (cartDrawer) {
          config.body = JSON.stringify({
            items,
            sections: ['cart-icon-bubble', 'cart-drawer'],
            sections_url: window.location.pathname
          });
        }

        fetch('/cart/add.js', config)
          .then(function(response) { return response.json(); })
          .then(function(data) {
            if (data.status) {
              alert(data.description || data.message || 'Failed to add items to cart');
              return;
            }

            // 更新 cart-icon-bubble
            if (data.sections && data.sections['cart-icon-bubble']) {
              const cartIconBubble = document.querySelector('#cart-icon-bubble');
              if (cartIconBubble) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(data.sections['cart-icon-bubble'], 'text/html');
                const newCartIconBubble = doc.querySelector('#cart-icon-bubble');
                if (newCartIconBubble) {
                  cartIconBubble.outerHTML = newCartIconBubble.outerHTML;
                }
              }
            }

            // 更新 cart-drawer
            if (data.sections && data.sections['cart-drawer']) {
              const cartDrawerElement = document.querySelector('cart-drawer');
              if (cartDrawerElement) {
                const parser2 = new DOMParser();
                const doc2 = parser2.parseFromString(data.sections['cart-drawer'], 'text/html');
                const newCartDrawer = doc2.querySelector('cart-drawer');
                if (newCartDrawer) {
                  cartDrawerElement.outerHTML = newCartDrawer.outerHTML;
                }
              }
            }

            setTimeout(function() {
              const updatedCartNotification = document.querySelector('cart-notification');
              const updatedCartDrawer = document.querySelector('cart-drawer');
              if (updatedCartNotification && typeof updatedCartNotification.open === 'function') {
                updatedCartNotification.open();
              } else if (updatedCartDrawer && typeof updatedCartDrawer.open === 'function') {
                updatedCartDrawer.open();
              } else if (window.CartDrawer && typeof window.CartDrawer.open === 'function') {
                window.CartDrawer.open();
              } else if (typeof window.openCartDrawer === 'function') {
                window.openCartDrawer();
              }
            }, 300);
          })
          .catch(function(error) {
            console.error('Error:', error);
            alert('Failed to add items to cart. Please try again.');
          });
      }
    }
  });
})();

// 如果主题中还没有通用加车函数，这里提供一个简化版本
if (typeof window.mtAddToCart !== 'function') {
  window.mtAddToCart = function(options) {
    const variantId = options && options.variantId;
    const quantity = options && options.quantity ? options.quantity : 1;
    if (!variantId) return;

    const items = [{
      id: parseInt(variantId, 10),
      quantity: quantity
    }];

    const cartDrawer = document.querySelector('cart-drawer');
    const cartNotification = document.querySelector('cart-notification');

    let config = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({ items })
    };

    if (cartNotification) {
      const sections = ['cart-notification-product', 'cart-notification-button', 'cart-icon-bubble'];
      config.body = JSON.stringify({
        items,
        sections,
        sections_url: window.location.pathname
      });
    } else if (cartDrawer) {
      config.body = JSON.stringify({
        items,
        sections: ['cart-icon-bubble', 'cart-drawer'],
        sections_url: window.location.pathname
      });
    }

    fetch('/cart/add.js', config)
      .then(function(response) { return response.json(); })
      .then(function(data) {
        if (data.status) {
          console.error('Error adding to cart:', data);
          alert(data.description || data.message || 'Failed to add items to cart');
          return;
        }

        // 更新 cart-icon-bubble
        if (data.sections && data.sections['cart-icon-bubble']) {
          const cartIconBubble = document.querySelector('#cart-icon-bubble');
          if (cartIconBubble) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(data.sections['cart-icon-bubble'], 'text/html');
            const newCartIconBubble = doc.querySelector('#cart-icon-bubble');
            if (newCartIconBubble) {
              cartIconBubble.outerHTML = newCartIconBubble.outerHTML;
            }
          }
        }

        // 更新 cart-drawer
        if (data.sections && data.sections['cart-drawer']) {
          const cartDrawerElement = document.querySelector('cart-drawer');
          if (cartDrawerElement) {
            const parser2 = new DOMParser();
            const doc2 = parser2.parseFromString(data.sections['cart-drawer'], 'text/html');
            const newCartDrawer = doc2.querySelector('cart-drawer');
            if (newCartDrawer) {
              cartDrawerElement.outerHTML = newCartDrawer.outerHTML;
            }
          }
        }

        setTimeout(function() {
          const updatedCartNotification = document.querySelector('cart-notification');
          const updatedCartDrawer = document.querySelector('cart-drawer');
          if (updatedCartNotification && typeof updatedCartNotification.open === 'function') {
            updatedCartNotification.open();
          } else if (updatedCartDrawer && typeof updatedCartDrawer.open === 'function') {
            updatedCartDrawer.open();
          } else if (window.CartDrawer && typeof window.CartDrawer.open === 'function') {
            window.CartDrawer.open();
          } else if (typeof window.openCartDrawer === 'function') {
            window.openCartDrawer();
          }
        }, 300);
      })
      .catch(function(error) {
        console.error('Error:', error);
        alert('Failed to add items to cart. Please try again.');
      });
  };
}

// 处理 Learn more / Learn less 功能
(function() {
  function initLearnMoreButtons() {
    // 选择所有按钮，为每个按钮单独绑定事件
    const learnMoreBtns = document.querySelectorAll('.mt-product-list5-learn-more-btn:not([data-initialized])');
    
    learnMoreBtns.forEach(function(learnMoreBtn) {
      // 标记已初始化，避免重复绑定
      learnMoreBtn.setAttribute('data-initialized', 'true');
      
      // 找到当前按钮对应的内容区域
      const productListWrapper = learnMoreBtn.closest('.mt-product-list5');
      if (!productListWrapper) return;
      
      const contentWrapper = productListWrapper.querySelector('.mt-product-list5-content');
      if (!contentWrapper) return;
      
      // 找到当前按钮对应的文字元素
      const learnMoreText = learnMoreBtn.querySelector('.mt-learn-more-text');
      const learnLessText = learnMoreBtn.querySelector('.mt-learn-less-text');
      
      // 绑定点击事件
      learnMoreBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const isExpanded = contentWrapper.classList.contains('mt-product-list5-expanded');
        
        if (isExpanded) {
          // 收缩：移除展开类
          contentWrapper.classList.remove('mt-product-list5-expanded');
          if (learnMoreText) learnMoreText.style.display = 'inline';
          if (learnLessText) learnLessText.style.display = 'none';
          
          // 平滑滚动到按钮位置
          setTimeout(function() {
            learnMoreBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
        } else {
          // 展开：添加展开类
          contentWrapper.classList.add('mt-product-list5-expanded');
          if (learnMoreText) learnMoreText.style.display = 'none';
          if (learnLessText) learnLessText.style.display = 'inline';
        }
      });
    });
  }
  
  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLearnMoreButtons);
  } else {
    initLearnMoreButtons();
  }
  
  // Shopify 主题编辑器支持
  if (typeof Shopify !== 'undefined' && Shopify.designMode) {
    document.addEventListener('shopify:section:load', function(event) {
      setTimeout(initLearnMoreButtons, 100);
    });
  }
  
  // 使用 MutationObserver 监听 DOM 变化，自动初始化新添加的按钮
  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(function(mutations) {
      const hasNewButtons = document.querySelectorAll('.mt-product-list5-learn-more-btn:not([data-initialized])').length > 0;
      if (hasNewButtons) {
        initLearnMoreButtons();
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
})();

// 处理产品图片悬浮切换功能
(function() {
  function initImageHover() {
    const productItems = document.querySelectorAll('.mt-product-list5-item');
    
    productItems.forEach(function(item) {
      const img = item.querySelector('.mt-product-list5-primary-img');
      if (!img) return;
      
      const secondaryImage = img.getAttribute('data-secondary-image');
      if (!secondaryImage) return;
      
      const primaryImage = img.src;
      
      // 鼠标悬浮时切换到第二张图片
      item.addEventListener('mouseenter', function() {
        if (secondaryImage) {
          img.src = secondaryImage;
        }
      });
      
      // 鼠标离开时切换回第一张图片
      item.addEventListener('mouseleave', function() {
        img.src = primaryImage;
      });
    });
  }
  
  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initImageHover);
  } else {
    initImageHover();
  }
  
  // Shopify 主题编辑器支持
  if (typeof Shopify !== 'undefined' && Shopify.designMode) {
    document.addEventListener('shopify:section:load', function(event) {
      setTimeout(initImageHover, 100);
    });
  }
})();

