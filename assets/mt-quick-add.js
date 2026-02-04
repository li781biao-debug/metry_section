
(function () {
    const MODAL_ID = 'mt-quick-add-modal';
    
    // 缓存第一个产品的信息（只缓存一个）
    let preloadedProduct = {
      productUrl: null,
      variantId: null,
      selector: null,
      html: null,
      loaded: false
    };
  
    function ensureModal() {
      let modal = document.getElementById(MODAL_ID);
      if (modal) return modal;
  
      modal = document.createElement('div');
      modal.id = MODAL_ID;
      modal.className = 'mt-quick-add-modal';
      // 默认关闭状态，不添加 is-active class
      modal.innerHTML = `
        <div class="mt-quick-add-overlay"></div>
        <div class="mt-quick-add-dialog" role="dialog" aria-modal="true" aria-label="Quick view">
          <button type="button" class="mt-quick-add-close" aria-label="Close">×</button>
          <div class="mt-quick-add-body">
            <div class="mt-quick-add-loading">Loading...</div>
            <div class="mt-quick-add-content"></div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      return modal;
    }
  
    function trapFocus(container) {
      if (!container) return;
      const focusable = container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
  
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      first.focus();
  
      function onKeyDown(e) {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
  
      container.addEventListener('keydown', onKeyDown);
      container._mtTrapFocusHandler = onKeyDown;
    }
  
    function releaseFocus(container, opener) {
      if (!container) return;
      if (container._mtTrapFocusHandler) {
        container.removeEventListener('keydown', container._mtTrapFocusHandler);
        delete container._mtTrapFocusHandler;
      }
      if (opener && typeof opener.focus === 'function') {
        opener.focus();
      }
    }
  
    function openModal(opener, html) {
      const modal = ensureModal();
      const overlay = modal.querySelector('.mt-quick-add-overlay');
      const dialog = modal.querySelector('.mt-quick-add-dialog');
      const body = modal.querySelector('.mt-quick-add-body');
      const content = modal.querySelector('.mt-quick-add-content');
      const loading = modal.querySelector('.mt-quick-add-loading');
  
      modal.classList.add('is-active');
      document.body.classList.add('mt-quick-add-open');
  
      loading.style.display = 'none';
      content.innerHTML = '';
      if (html) {
        content.appendChild(html);
      }
  
      // 动画
      requestAnimationFrame(() => {
        modal.classList.add('mt-quick-add-visible');
      });
  
      // 绑定关闭
      function close(e) {
        if (e) e.preventDefault();
        modal.classList.remove('mt-quick-add-visible');
        setTimeout(() => {
          modal.classList.remove('is-active');
          document.body.classList.remove('mt-quick-add-open');
          // 如果是预加载的产品，保留内容在 DOM 中（以便事件绑定保持有效）
          // 如果不是预加载的产品，清空内容
          const isPreloaded = content.dataset.preloadedUrl && 
                             preloadedProduct.loaded && 
                             content.dataset.preloadedUrl === preloadedProduct.productUrl;
          if (!isPreloaded) {
            content.innerHTML = '';
            content.removeAttribute('data-preloaded-url');
          }
          releaseFocus(dialog, opener);
          cleanup();
        }, 200);
      }
  
      function onKeyDown(e) {
        if (e.key === 'Escape') {
          close(e);
        }
      }
  
      function onOverlayClick(e) {
        if (e.target === overlay) {
          close(e);
        }
      }
  
      const closeBtn = modal.querySelector('.mt-quick-add-close');
      if (closeBtn) {
        closeBtn.onclick = close;
      }
      overlay.addEventListener('click', onOverlayClick);
      document.addEventListener('keydown', onKeyDown);
  
      function cleanup() {
        overlay.removeEventListener('click', onOverlayClick);
        document.removeEventListener('keydown', onKeyDown);
        if (closeBtn) closeBtn.onclick = null;
      }
  
      trapFocus(dialog);
  
      return { modal, close };
    }
  
    // 加载产品内容的通用函数
    async function loadProductContent(productUrl, selector, variantId, options = {}) {
      const { skipCache = false } = options;
      
      // 检查是否已预加载
      if (!skipCache && preloadedProduct.loaded && preloadedProduct.productUrl === productUrl) {
        // 克隆预加载的 HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = preloadedProduct.html;
        return tempDiv.firstElementChild.cloneNode(true);
      }
      
      // 如果没有缓存，重新加载
      const res = await fetch(productUrl, { credentials: 'same-origin' });
      const text = await res.text();
      const doc = new DOMParser().parseFromString(text, 'text/html');
      
      let productElement = doc.querySelector(selector);
      
      // 预处理 HTML：防止 ID 冲突、移除不需要的元素等
      preprocessHTML(productElement);
      
      return productElement.cloneNode(true);
    }

    async function handleClick(button) {
      const productUrl = button.getAttribute('data-product-url');
      if (!productUrl) return;
  
      const selector = button.getAttribute('data-quick-add-selector');
      const variantIdAttr = button.getAttribute('data-variant-id');
      const quantityAttr = button.getAttribute('data-quantity');
  
      const variantId = variantIdAttr ? parseInt(variantIdAttr, 10) : null;
      const quantity = quantityAttr ? parseInt(quantityAttr, 10) || 1 : 1;
  
      button.disabled = true;
      button.classList.add('mt-quick-add-btn--loading');
  
      let modal = ensureModal();
      const content = modal.querySelector('.mt-quick-add-content');
      const loading = modal.querySelector('.mt-quick-add-loading');
      
      // 如果点击的是已预加载的产品，直接显示
      if (preloadedProduct.loaded && preloadedProduct.productUrl === productUrl) {
        loading.style.display = 'none';
        
        // 使用预加载的内容（如果还在 DOM 中，直接显示；否则重新克隆）
        if (content.children.length > 0 && content.dataset.preloadedUrl === productUrl) {
          // 内容已经在 DOM 中，直接显示弹窗
          const overlay = modal.querySelector('.mt-quick-add-overlay');
          const dialog = modal.querySelector('.mt-quick-add-dialog');
          
          modal.classList.add('is-active');
          document.body.classList.add('mt-quick-add-open');
          
          // 绑定关闭事件
          function close(e) {
            if (e) e.preventDefault();
            modal.classList.remove('mt-quick-add-visible');
            setTimeout(() => {
              modal.classList.remove('is-active');
              document.body.classList.remove('mt-quick-add-open');
              // 预加载的产品，保留内容在 DOM 中（以便事件绑定保持有效）
              // 不清空 content.innerHTML
              releaseFocus(dialog, button);
              cleanup();
            }, 200);
          }
          
          function onKeyDown(e) {
            if (e.key === 'Escape') {
              close(e);
            }
          }
          
          function onOverlayClick(e) {
            if (e.target === overlay) {
              close(e);
            }
          }
          
          const closeBtn = modal.querySelector('.mt-quick-add-close');
          if (closeBtn) {
            closeBtn.onclick = close;
          }
          overlay.addEventListener('click', onOverlayClick);
          document.addEventListener('keydown', onKeyDown);
          
          function cleanup() {
            overlay.removeEventListener('click', onOverlayClick);
            document.removeEventListener('keydown', onKeyDown);
            if (closeBtn) closeBtn.onclick = null;
          }
          
          trapFocus(dialog);
          
          // 动画显示
          requestAnimationFrame(() => {
            modal.classList.add('mt-quick-add-visible');
          });
        } else {
          // 重新克隆预加载的内容
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = preloadedProduct.html;
          const cloned = tempDiv.firstElementChild.cloneNode(true);
          openModal(button, cloned);
        }
        
        // 初始化 Shopify 相关功能
        if (window.Shopify && window.Shopify.PaymentButton) {
          window.Shopify.PaymentButton.init();
        }
        if (window.ProductModel) {
          window.ProductModel.loadShopifyXR();
        }
        
        button.disabled = false;
        button.classList.remove('mt-quick-add-btn--loading');
        return;
      }
      
      // 如果不是预加载的产品，重新加载
      loading.style.display = 'block';
      content.innerHTML = '';
      modal.classList.add('is-active');
      document.body.classList.add('mt-quick-add-open');
  
      try {
        const cloned = await loadProductContent(productUrl, selector, variantId);
        openModal(button, cloned);
        
        // 初始化 Shopify 相关功能
        if (window.Shopify && window.Shopify.PaymentButton) {
          window.Shopify.PaymentButton.init();
        }
        if (window.ProductModel) {
          window.ProductModel.loadShopifyXR();
        }
      } catch (error) {
        const fallback = document.createElement('div');
        fallback.innerHTML = '<p>加载失败，请稍后重试。</p>';
        openModal(button, fallback);
      } finally {
        button.disabled = false;
        button.classList.remove('mt-quick-add-btn--loading');
        const m = document.getElementById(MODAL_ID);
        if (m) {
          const loadEl = m.querySelector('.mt-quick-add-loading');
          if (loadEl) loadEl.style.display = 'none';
        }
      }
    }
  
    // 预处理 HTML：防止 ID 冲突、移除不需要的元素等
    function preprocessHTML(productElement) {
      if (!productElement) return;
  
      // 1. 防止 ID 冲突：替换所有 section ID
      preventDuplicatedIDs(productElement);
      
      // 2. 移除不需要的 DOM 元素
      removeDOMElements(productElement);
      
      // 3. 移除画廊列表的语义化标签（避免重复读屏）
      removeGalleryListSemantic(productElement);
      
      // 4. 更新图片尺寸
      updateImageSizes(productElement);
      
      // 5. 防止变体切换时更新 URL
      preventVariantURLSwitching(productElement);
    }
  
    function preventDuplicatedIDs(productElement) {
      if (!productElement || !productElement.dataset) return;
      
      const sectionId = productElement.dataset.section;
      if (!sectionId) {
        // 如果没有 section ID，尝试从 id 属性中提取
        const idAttr = productElement.id;
        if (idAttr && idAttr.includes('-')) {
          const parts = idAttr.split('-');
          if (parts.length > 1) {
            const extractedId = parts.slice(1).join('-');
            productElement.dataset.section = extractedId;
            preventDuplicatedIDs(productElement);
            return;
          }
        }
        return;
      }
  
      const oldId = sectionId;
      const newId = `quickadd-${sectionId}`;
      
      // 替换 innerHTML 中的所有 ID
      if (productElement.innerHTML) {
        productElement.innerHTML = productElement.innerHTML.replaceAll(oldId, newId);
      }
      
      // 替换所有属性中的 ID
      Array.from(productElement.attributes).forEach((attribute) => {
        if (attribute.value && attribute.value.includes(oldId)) {
          productElement.setAttribute(attribute.name, attribute.value.replaceAll(oldId, newId));
        }
      });
  
      // 替换元素自身的 ID
      if (productElement.id && productElement.id.includes(oldId)) {
        productElement.id = productElement.id.replaceAll(oldId, newId);
      }
  
      productElement.dataset.originalSection = sectionId;
    }
  
    function removeDOMElements(productElement) {
      // 移除提货可用性组件
      const pickupAvailability = productElement.querySelector('pickup-availability');
      if (pickupAvailability) pickupAvailability.remove();
  
      // 移除产品模态框组件
      const productModal = productElement.querySelector('product-modal');
      if (productModal) productModal.remove();
  
      // 移除所有模态对话框
      const modalDialogs = productElement.querySelectorAll('modal-dialog');
      if (modalDialogs) {
        modalDialogs.forEach((modal) => modal.remove());
      }
      
      // 移除快速添加模态框（避免嵌套）
      const quickAddModals = productElement.querySelectorAll('quick-add-modal');
      if (quickAddModals) {
        quickAddModals.forEach((modal) => modal.remove());
      }
    }
  
    function removeGalleryListSemantic(productElement) {
      const galleryList = productElement.querySelector('[id^="Slider-Gallery"]');
      if (!galleryList) return;
  
      galleryList.setAttribute('role', 'presentation');
      galleryList.querySelectorAll('[id^="Slide-"]').forEach((li) => {
        li.setAttribute('role', 'presentation');
      });
    }
  
    function updateImageSizes(productElement) {
      const product = productElement.querySelector('.product');
      const desktopColumns = product?.classList.contains('product--columns');
      if (!desktopColumns) return;
  
      const mediaImages = product.querySelectorAll('.product__media img');
      if (!mediaImages.length) return;
  
      let mediaImageSizes =
        '(min-width: 1000px) 715px, (min-width: 750px) calc((100vw - 11.5rem) / 2), calc(100vw - 4rem)';
  
      if (product.classList.contains('product--medium')) {
        mediaImageSizes = mediaImageSizes.replace('715px', '605px');
      } else if (product.classList.contains('product--small')) {
        mediaImageSizes = mediaImageSizes.replace('715px', '495px');
      }
  
      mediaImages.forEach((img) => img.setAttribute('sizes', mediaImageSizes));
    }
  
    function preventVariantURLSwitching(productElement) {
      // 防止变体切换时更新 URL
      productElement.setAttribute('data-update-url', 'false');
      
      // 也设置到内部的 product-info 元素上
      const productInfo = productElement.querySelector('product-info');
      if (productInfo) {
        productInfo.setAttribute('data-update-url', 'false');
      }
    }
  
    // 预加载第一个产品
    async function preloadFirstProduct() {
      
      // 确保弹窗容器已创建（默认关闭状态）
      const modal = ensureModal();
      
      // 查找第一个 .mt-hotspot4 元素
      const firstHotspot = document.querySelector('.mt-hotspot4');
      
      if (!firstHotspot) {
        return;
      }
      
      const productUrl = firstHotspot.getAttribute('data-product-url');
      const variantIdAttr = firstHotspot.getAttribute('data-variant-id');
      const selector = firstHotspot.getAttribute('data-quick-add-selector');
      
      if (!productUrl) {
        return;
      }
      
      const variantId = variantIdAttr ? parseInt(variantIdAttr, 10) : null;
      
      try {
        const content = modal.querySelector('.mt-quick-add-content');
        const cloned = await loadProductContent(productUrl, selector, variantId);
        
        // 在添加到 DOM 之前保存 HTML（因为添加到 DOM 后，元素可能被修改）
        const htmlString = cloned.outerHTML;
        
        // 将内容放入 DOM（但弹窗保持隐藏）
        content.innerHTML = '';
        content.appendChild(cloned);
        content.dataset.preloadedUrl = productUrl;
        
        // 保存预加载信息
        preloadedProduct = {
          productUrl: productUrl,
          variantId: variantId,
          selector: selector,
          html: htmlString,
          loaded: true
        };
      } catch (error) {
      }
    }

    // 全局只允许一个弹窗：使用单一 MODAL_ID 即可自然保证
    document.addEventListener(
      'click',
      (e) => {
        const btn = e.target.closest('.mt-quick-add-btn');
        if (!btn) return;
        e.preventDefault();
        handleClick(btn);
      },
      true
    );
    
    // 页面加载完成后预加载第一个产品
    // 使用 DOMContentLoaded 确保 DOM 已加载，但延迟执行以确保其他脚本已初始化
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        // 延迟执行，确保其他脚本已加载
        setTimeout(function() {
          preloadFirstProduct();
        }, 500);
      });
    } else {
      // DOM 已加载完成，直接执行（延迟以确保其他脚本已初始化）
      setTimeout(function() {
        preloadFirstProduct();
      }, 500);
    }
  })();
  
  
  