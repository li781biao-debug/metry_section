// 图片产品锚点组件 JavaScript
document.addEventListener('DOMContentLoaded', function() {
  const imageProductAnchor = document.querySelector('.mt-image-product-anchor');
  
  if (!imageProductAnchor) return;

  // 获取所有锚点和产品
  const anchors = imageProductAnchor.querySelectorAll('.mt-image-product-anchor__anchor');
  const products = imageProductAnchor.querySelectorAll('.mt-image-product-anchor__product');
  const addAllBtn = imageProductAnchor.querySelector('.mt-image-product-anchor__add-all-btn');

  // 当前激活的元素
  let activeAnchor = null;
  let activeProduct = null;

  // 初始化组件
  function initComponent() {
    // 调试信息
    console.log('Image Product Anchor Component Initializing...');
    console.log('Found anchors:', anchors.length);
    console.log('Found products:', products.length);
    
    // 为锚点添加事件监听
    anchors.forEach((anchor, index) => {
      console.log(`Setting up anchor ${index + 1}:`, anchor);
      console.log(`Anchor ${index + 1} position:`, anchor.style.left, anchor.style.top);
      console.log(`Anchor ${index + 1} computed style:`, window.getComputedStyle(anchor));
      
      // 确保锚点可见
      anchor.style.display = 'block';
      anchor.style.visibility = 'visible';
      
      anchor.addEventListener('mouseenter', handleAnchorHover);
      anchor.addEventListener('mouseleave', handleAnchorLeave);
      anchor.addEventListener('click', handleAnchorClick);
    });
    
    // 为产品添加事件监听
    products.forEach((product, index) => {
      console.log(`Setting up product ${index + 1}:`, product);
      console.log(`Product ${index + 1} anchor-id:`, product.getAttribute('data-anchor-id'));
      
      product.addEventListener('mouseenter', handleProductHover);
      product.addEventListener('mouseleave', handleProductLeave);
      product.addEventListener('click', handleProductClick);
    });

    // 为变体选择器添加事件监听
    const variantSelects = imageProductAnchor.querySelectorAll('.mt-image-product-anchor__variant-select');
    variantSelects.forEach(select => {
      select.addEventListener('change', handleVariantChange);
    });

    // 为Add All To Cart按钮添加事件监听
    if (addAllBtn) {
      addAllBtn.addEventListener('click', handleAddAllToCart);
    }
    
    // 显示联动关系
    console.log('=== Anchor-Product Mapping ===');
    anchors.forEach((anchor, index) => {
      const anchorId = anchor.getAttribute('data-anchor-id');
      const correspondingProduct = imageProductAnchor.querySelector(`.mt-image-product-anchor__product[data-anchor-id="${anchorId}"]`);
      console.log(`Anchor ${anchorId} -> Product:`, correspondingProduct ? 'Found' : 'Not found');
    });
  }

  // 处理锚点悬停
  function handleAnchorHover(event) {
    const anchor = event.currentTarget;
    const anchorId = anchor.getAttribute('data-anchor-id');
    
    console.log('Anchor hover:', anchorId);
    
    // 移除之前的激活状态
    clearActiveStates();
    
    // 激活当前锚点
    anchor.classList.add('mt-image-product-anchor__anchor--active');
    activeAnchor = anchor;
    
    // 激活对应的产品 - 使用data-anchor-id匹配
    const correspondingProduct = imageProductAnchor.querySelector(`.mt-image-product-anchor__product[data-anchor-id="${anchorId}"]`);
    if (correspondingProduct) {
      console.log('Found corresponding product:', correspondingProduct);
      correspondingProduct.classList.add('mt-image-product-anchor__product--active');
      activeProduct = correspondingProduct;
    } else {
      console.log('No corresponding product found for anchor:', anchorId);
    }
    
    // 其他产品变暗
    products.forEach(product => {
      if (product !== correspondingProduct) {
        product.classList.add('mt-image-product-anchor__product--dimmed');
      }
    });
  }

  // 处理锚点离开
  function handleAnchorLeave(event) {
    // 延迟清除状态，避免闪烁
    setTimeout(() => {
      // 检查是否有其他产品正在被悬停
      const hoveredProduct = imageProductAnchor.querySelector('.mt-image-product-anchor__product:hover');
      const hoveredAnchor = imageProductAnchor.querySelector('.mt-image-product-anchor__anchor:hover');
      
      if (!hoveredProduct && !hoveredAnchor) {
        clearActiveStates();
      }
    }, 100);
  }

  // 处理锚点点击
  function handleAnchorClick(event) {
    const anchor = event.currentTarget;
    const anchorId = anchor.getAttribute('data-anchor-id');
    const productHandle = anchor.getAttribute('data-product-handle');
    
    console.log('Anchor clicked:', anchorId, 'product handle:', productHandle);
    
    // 跳转到对应产品页面
    if (productHandle) {
      window.location.href = `/products/${productHandle}`;
    } else {
      console.log('No product linked to this anchor');
    }
  }

  // 处理产品悬停
  function handleProductHover(event) {
    const product = event.currentTarget;
    const anchorId = product.getAttribute('data-anchor-id');
    
    console.log('Product hover:', anchorId);
    
    // 移除之前的激活状态
    clearActiveStates();
    
    // 激活当前产品
    product.classList.add('mt-image-product-anchor__product--active');
    activeProduct = product;
    
    // 激活对应的锚点 - 使用data-anchor-id匹配
    const correspondingAnchor = imageProductAnchor.querySelector(`.mt-image-product-anchor__anchor[data-anchor-id="${anchorId}"]`);
    if (correspondingAnchor) {
      console.log('Found corresponding anchor:', correspondingAnchor);
      correspondingAnchor.classList.add('mt-image-product-anchor__anchor--active');
      activeAnchor = correspondingAnchor;
    } else {
      console.log('No corresponding anchor found for product:', anchorId);
    }
    
    // 其他产品变暗
    products.forEach(prod => {
      if (prod !== product) {
        prod.classList.add('mt-image-product-anchor__product--dimmed');
      }
    });
  }

  // 处理产品离开
  function handleProductLeave(event) {
    // 延迟清除状态，避免闪烁
    setTimeout(() => {
      // 检查是否有其他产品正在被悬停
      const hoveredProduct = imageProductAnchor.querySelector('.mt-image-product-anchor__product:hover');
      const hoveredAnchor = imageProductAnchor.querySelector('.mt-image-product-anchor__anchor:hover');
      
      if (!hoveredProduct && !hoveredAnchor) {
        clearActiveStates();
      }
    }, 100);
  }

  // 处理产品点击
  function handleProductClick(event) {
    // 如果点击的是变体选择器，不跳转
    if (event.target.closest('.mt-image-product-anchor__variant-select')) {
      return;
    }
    
    const product = event.currentTarget;
    const productId = product.getAttribute('data-product-id');
    const productHandle = product.getAttribute('data-product-handle');
    
    console.log('Product clicked:', productId, 'handle:', productHandle);
    
    // 跳转到产品详情页
    if (productHandle) {
      window.location.href = `/products/${productHandle}`;
    } else {
      console.error('Product handle not found for product:', productId);
    }
  }

  // 处理变体选择器变化
  function handleVariantChange(event) {
    const select = event.currentTarget;
    const selectedVariantId = select.value;
    const productHandle = select.getAttribute('data-product-handle');
    const anchorId = select.getAttribute('data-anchor-id');
    
    console.log('Variant changed:', selectedVariantId, 'for product:', productHandle);
    
    // 更新产品卡片的数据属性
    const productCard = imageProductAnchor.querySelector(`.mt-image-product-anchor__product[data-anchor-id="${anchorId}"]`);
    if (productCard) {
      productCard.setAttribute('data-product-id', selectedVariantId);
      console.log('Updated product card data-product-id to:', selectedVariantId);
    }
    
    // 更新价格显示
    updateProductPrice(productHandle, selectedVariantId, productCard);
    
    // 更新产品图片
    updateProductImage(productHandle, selectedVariantId, productCard);
  }

  // 更新产品价格显示
  async function updateProductPrice(productHandle, variantId, productCard) {
    try {
      console.log('Updating price for product:', productHandle, 'variant:', variantId);
      
      // 获取价格容器
      const priceContainer = productCard.querySelector('.mt-image-product-anchor__product-price');
      if (!priceContainer) {
        console.error('Price container not found');
        return;
      }
      
      // 获取产品数据
      const response = await fetch(`/products/${productHandle}.js`);
      if (!response.ok) {
        console.error('Failed to fetch product data');
        throw new Error('Failed to fetch product data');
      }
      
      const productData = await response.json();
      console.log('Product data:', productData);
      
      // 找到选中的变体
      const selectedVariant = productData.variants.find(variant => variant.id == variantId);
      if (!selectedVariant) {
        console.error('Selected variant not found:', variantId);
        throw new Error('Selected variant not found');
      }
      
      console.log('Selected variant:', selectedVariant);
      
      // 清除现有价格
      priceContainer.innerHTML = '';
      
      // 创建新的价格显示
      if (selectedVariant.compare_at_price && selectedVariant.compare_at_price > selectedVariant.price) {
        // 有折扣价格
        priceContainer.innerHTML = `
          <span class="mt-image-product-anchor__product-price--sale">
            ${formatMoney(selectedVariant.price)}
          </span>
          <span class="mt-image-product-anchor__product-price--compare">
            ${formatMoney(selectedVariant.compare_at_price)}
          </span>
        `;
      } else {
        // 只有原价
        priceContainer.innerHTML = `
          <span class="mt-image-product-anchor__product-price--regular">
            ${formatMoney(selectedVariant.price)}
          </span>
        `;
      }
      
    } catch (error) {
      console.error('Error updating product price:', error);
      
      // 显示错误状态
      const priceContainer = productCard.querySelector('.mt-image-product-anchor__product-price');
      if (priceContainer) {
        priceContainer.innerHTML = '<span class="mt-image-product-anchor__price-error">Price unavailable</span>';
      }
    }
  }

  // 格式化货币显示
  function formatMoney(cents) {
    // 使用Shopify的货币格式化
    if (window.Shopify && window.Shopify.formatMoney) {
      return window.Shopify.formatMoney(cents);
    }
    
    // 备用方案：简单格式化
    const dollars = (cents / 100).toFixed(2);
    return `$${dollars}`;
  }

  // 更新产品图片显示
  async function updateProductImage(productHandle, variantId, productCard) {
    try {
      console.log('Updating image for product:', productHandle, 'variant:', variantId);
      
      // 获取产品数据
      const response = await fetch(`/products/${productHandle}.js`);
      if (!response.ok) {
        console.error('Failed to fetch product data for image update');
        return;
      }
      
      const productData = await response.json();
      console.log('Product data for image update:', productData);
      
      // 找到选中的变体
      const selectedVariant = productData.variants.find(variant => variant.id == variantId);
      if (!selectedVariant) {
        console.error('Selected variant not found for image update:', variantId);
        return;
      }
      
      console.log('Selected variant for image update:', selectedVariant);
      
      // 获取图片容器
      const imageContainer = productCard.querySelector('.mt-image-product-anchor__product-image');
      if (!imageContainer) {
        console.error('Image container not found');
        return;
      }
      
      // 获取主图片元素
      const primaryImage = imageContainer.querySelector('.mt-image-product-anchor__product-img');
      
      // 确定要显示的图片
      let imageToShow = null;
      
      // 如果变体有图片，使用变体图片
      if (selectedVariant.featured_image) {
        imageToShow = selectedVariant.featured_image;
        console.log('Using variant featured image:', imageToShow);
      } else {
        // 否则使用产品的主图片
        imageToShow = productData.featured_image;
        console.log('Using product featured image:', imageToShow);
      }
      
      if (imageToShow) {
        // 更新主图片
        if (primaryImage) {
          primaryImage.src = imageToShow.src;
          primaryImage.alt = selectedVariant.title || productData.title;
          console.log('Updated primary image to:', imageToShow.src);
        } else {
          console.log('Primary image element not found');
        }
      } else {
        console.log('No image available for this variant');
      }
      
    } catch (error) {
      console.error('Error updating product image:', error);
    }
  }

  // 更新购物车图标数量
  function updateCartIconCount(itemCount) {
    console.log('updateCartIconCount called with itemCount:', itemCount);
    
    const cartIcon = document.getElementById('cart-icon-bubble');
    if (!cartIcon) {
      console.log('Cart icon not found, searching for alternative...');
      // 尝试查找其他可能的购物车图标
      const alternativeCartIcon = document.querySelector('[id*="cart"], [class*="cart"]');
      if (alternativeCartIcon) {
        console.log('Found alternative cart icon:', alternativeCartIcon);
      }
      return;
    }

    console.log('Found cart icon:', cartIcon);

    // 查找或创建购物车数量显示元素
    let cartCount = cartIcon.querySelector('.cart-count-bubble');
    
    if (itemCount > 0) {
      if (!cartCount) {
        // 创建购物车数量显示元素
        cartCount = document.createElement('span');
        cartCount.className = 'cart-count-bubble';
        cartCount.style.cssText = `
                position: absolute;
            background-color: rgb(var(--color-button));
            color: rgb(var(--color-button-text));
            height: 1.7rem;
            width: 1.7rem;
            border-radius: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: .9rem;
            bottom: .8rem;
            left: 2.2rem;
            line-height: calc(1 + .1 / var(--font-body-scale));
        `;
        cartIcon.appendChild(cartCount);
        console.log('Created new cart count element');
      }
      cartCount.textContent = itemCount;
      cartCount.style.display = 'flex';
      console.log('Updated cart count to:', itemCount);
    } else {
      // 如果数量为0，隐藏数量显示
      if (cartCount) {
        cartCount.style.display = 'none';
        console.log('Hidden cart count');
      }
    }
    
    console.log('Cart icon count update completed');
  }

  // 清除所有激活状态
  function clearActiveStates() {
    // 清除锚点激活状态
    anchors.forEach(anchor => {
      anchor.classList.remove('mt-image-product-anchor__anchor--active');
    });
    
    // 清除产品激活状态
    products.forEach(product => {
      product.classList.remove('mt-image-product-anchor__product--active', 'mt-image-product-anchor__product--dimmed');
    });
    
    activeAnchor = null;
    activeProduct = null;
  }

  // 处理一键加购
  async function handleAddAllToCart() {
    console.log('Add All To Cart clicked');
    
    if (!addAllBtn || addAllBtn.disabled) {
      console.log('Button is disabled or not found');
      return;
    }

    // 获取所有产品数据
    const products = [];
    const productElements = imageProductAnchor.querySelectorAll('.mt-image-product-anchor__product');
    
    console.log('Found product elements:', productElements.length);
    
    productElements.forEach((productElement, index) => {
      const productId = productElement.getAttribute('data-product-id');
      const productHandle = productElement.getAttribute('data-product-handle');
      const productTitle = productElement.getAttribute('data-product-title') || 
                          productElement.querySelector('.mt-image-product-anchor__product-title')?.textContent || 
                          `Product ${productId}`;
      
      console.log(`Product ${index + 1}:`, { 
        id: productId, 
        handle: productHandle,
        title: productTitle 
      });
      
      // 检查产品ID是否有效
      if (!productId || productId === 'null' || productId === 'undefined' || productId === '') {
        console.error(`Invalid product ID for product ${index + 1}:`, productId);
        return; // 跳过这个产品
      }
      
      // 确保产品ID是数字
      const numericId = parseInt(productId);
      if (isNaN(numericId)) {
        console.error(`Product ID is not a valid number:`, productId);
        return; // 跳过这个产品
      }
      
      products.push({
        id: numericId,
        handle: productHandle,
        title: productTitle,
        quantity: 1
      });
    });

    if (products.length === 0) {
      showMessage('No products to add to cart', 'error');
      return;
    }

    // 显示加载状态
    const originalText = addAllBtn.innerHTML;
    addAllBtn.innerHTML = '<span class="mt-image-product-anchor__loading-text">Adding to Cart...</span>';
    addAllBtn.disabled = true;

    try {
      console.log('Starting to add products to cart...');
      
      // 使用Dawn主题的购物车API添加产品
      const success = await addProductsToCart(products);
      
      console.log('Add to cart result:', success);
      
      if (success) {
        // 更新按钮状态
        addAllBtn.innerHTML = '<span class="mt-image-product-anchor__success-text">Added to Cart! ✓</span>';
        setTimeout(() => {
          addAllBtn.innerHTML = originalText;
          addAllBtn.disabled = false;
        }, 2000);
        
        // 尝试显示购物车通知（如果可用）
        try {
          const cartNotification = document.querySelector('cart-notification');
          if (cartNotification && cartNotification.open) {
            cartNotification.open();
          }
        } catch (error) {
          console.log('Could not open cart notification:', error);
        }
      } else {
        showMessage('Failed to add products to cart', 'error');
        addAllBtn.innerHTML = originalText;
        addAllBtn.disabled = false;
      }
      
    } catch (error) {
      console.error('Error adding products to cart:', error);
      showMessage('Failed to add products to cart. Please try again.', 'error');
      
      // 恢复按钮状态
      addAllBtn.innerHTML = originalText;
      addAllBtn.disabled = false;
    }
  }

  // 使用Dawn主题的购物车API添加产品
  async function addProductsToCart(products) {
    try {
      console.log('addProductsToCart called with products:', products);
      
      // 获取购物车通知组件
      const cartNotification = document.querySelector('cart-notification');
      console.log('Cart notification found:', !!cartNotification);
      
      // 如果没有购物车通知组件，使用简单的购物车API
      if (!cartNotification) {
        console.log('Cart notification not found, using simple cart API');
        return await addProductsToCartSimple(products);
      }
      
      // 检查购物车通知组件是否有必要的方法
      if (!cartNotification.getSectionsToRender || !cartNotification.renderContents) {
        console.log('Cart notification missing required methods, using simple cart API');
        return await addProductsToCartSimple(products);
      }

      // 创建包含所有产品的单个请求
      const formData = new FormData();
      
      // 添加所有产品到同一个请求中
      products.forEach((product, index) => {
        formData.append(`items[${index}][id]`, product.id);
        formData.append(`items[${index}][quantity]`, product.quantity);
      });
      
      console.log('Adding all products to cart in single request:', products);
      
      // 添加sections参数以更新购物车通知
      if (cartNotification) {
        const sections = cartNotification.getSectionsToRender().map(section => section.id);
        console.log('Sections to render:', sections);
        formData.append('sections', sections);
        formData.append('sections_url', window.location.pathname);
        cartNotification.setActiveElement(document.activeElement);
      }

      const config = {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: formData
      };

      console.log('Making request to /cart/add.js with all products');
      const response = await fetch('/cart/add.js', config);
      const result = await response.json();
      
      console.log('Response status:', response.status);
      console.log('Response result:', result);

      if (response.ok && !result.status) {
        console.log('All products added successfully');
        console.log('Cart result:', result);
        
        // 立即更新购物车图标数量
        if (result.item_count !== undefined) {
          console.log('Updating cart icon with item_count:', result.item_count);
          updateCartIconCount(result.item_count);
        } else {
          console.log('No item_count in result, trying to calculate...');
          // 如果没有item_count，尝试计算
          const totalItems = products.reduce((sum, product) => sum + product.quantity, 0);
          console.log('Calculated total items:', totalItems);
          updateCartIconCount(totalItems);
        }
        
        // 发布购物车更新事件
        if (typeof publish !== 'undefined' && typeof PUB_SUB_EVENTS !== 'undefined') {
          publish(PUB_SUB_EVENTS.cartUpdate, {
            source: 'mt-image-product-anchor',
            cartData: result
          });
          console.log('Cart update event published');
        }
        
        return { success: true, products: products };
      } else {
        console.error('Failed to add products to cart:', result);
        return { success: false, products: products, error: result };
      }

    } catch (error) {
      console.error('Error adding products to cart:', error);
      return false;
    }
  }

  // 简单的购物车API（备用方案）
  async function addProductsToCartSimple(products) {
    try {
      console.log('Using simple cart API for products:', products);
      
      // 验证所有产品变体
      const validProducts = [];
      
      for (const product of products) {
        try {
          // 首先验证产品变体是否存在
          const variantResponse = await fetch(`/products/${product.handle}.js`);
          if (!variantResponse.ok) {
            console.error(`Product not found: ${product.handle}`);
            continue;
          }
          
          const productData = await variantResponse.json();
          const variant = productData.variants.find(v => v.id === product.id);
          
          if (!variant) {
            console.error(`Variant not found for product ${product.handle}, variant ID: ${product.id}`);
            continue;
          }
          
          console.log(`Found variant:`, variant);
          validProducts.push(product);
        } catch (error) {
          console.error('Error validating product:', product.id, error);
        }
      }
      
      if (validProducts.length === 0) {
        console.error('No valid products found');
        return false;
      }
      
      // 创建包含所有有效产品的单个请求
      const formData = new FormData();
      
      validProducts.forEach((product, index) => {
        formData.append(`items[${index}][id]`, product.id);
        formData.append(`items[${index}][quantity]`, product.quantity);
      });
      
      const config = {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: formData
      };
      
      console.log('Adding all valid products to cart:', validProducts);
      const response = await fetch('/cart/add.js', config);
      const result = await response.json();
      
      console.log('Response:', response.status, result);
      
      if (response.ok && !result.status) {
        console.log('All products added successfully');
        console.log('Cart result (simple):', result);
        
        // 立即更新购物车图标数量
        if (result.item_count !== undefined) {
          console.log('Updating cart icon with item_count (simple):', result.item_count);
          updateCartIconCount(result.item_count);
        } else {
          console.log('No item_count in result (simple), trying to calculate...');
          // 如果没有item_count，尝试计算
          const totalItems = validProducts.reduce((sum, product) => sum + product.quantity, 0);
          console.log('Calculated total items (simple):', totalItems);
          updateCartIconCount(totalItems);
        }
        
        // 触发购物车更新事件
        if (typeof publish !== 'undefined' && typeof PUB_SUB_EVENTS !== 'undefined') {
          publish(PUB_SUB_EVENTS.cartUpdate, {
            source: 'mt-image-product-anchor-simple',
            cartData: result
          });
          console.log('Cart update event published from simple API');
        }
        
        return true;
      } else {
        console.error('Failed to add products to cart:', result);
        return false;
      }
      
    } catch (error) {
      console.error('Error in simple cart API:', error);
      return false;
    }
  }

  // 显示消息
  function showMessage(message, type = 'info') {
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `mt-image-product-anchor__message mt-image-product-anchor__message--${type}`;
    messageEl.textContent = message;
    
    // 添加样式
    messageEl.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 6px;
      color: white;
      font-family: 'Roboto', sans-serif;
      font-size: 14px;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;
    
    // 根据类型设置背景色
    if (type === 'success') {
      messageEl.style.backgroundColor = '#4CAF50';
    } else if (type === 'error') {
      messageEl.style.backgroundColor = '#F44336';
    } else {
      messageEl.style.backgroundColor = '#2196F3';
    }
    
    // 添加到页面
    document.body.appendChild(messageEl);
    
    // 3秒后移除
    setTimeout(() => {
      messageEl.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        if (messageEl.parentNode) {
          messageEl.parentNode.removeChild(messageEl);
        }
      }, 300);
    }, 3000);
  }

  // 添加动画样式
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);

  // 初始化组件
  initComponent();

  // 初始化购物车图标
  function initCartIcon() {
    const cartIcon = document.getElementById('cart-icon-bubble');
    if (cartIcon) {
      console.log('Cart icon initialized');
      // 确保购物车图标有相对定位，以便显示数量徽章
      if (getComputedStyle(cartIcon).position === 'static') {
        cartIcon.style.position = 'relative';
      }
    } else {
      console.log('Cart icon not found during initialization');
    }
  }

  // 监听购物车更新事件
  function listenToCartUpdates() {
    if (typeof subscribe !== 'undefined' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.cartUpdate, (event) => {
        console.log('Cart update event received:', event);
        if (event.cartData && event.cartData.item_count !== undefined) {
          updateCartIconCount(event.cartData.item_count);
        }
      });
      console.log('Cart update listener attached');
    }
  }

  // 初始化购物车相关功能
  initCartIcon();
  listenToCartUpdates();

  // 监听窗口大小变化，重新计算锚点位置
  window.addEventListener('resize', function() {
    // 可以在这里添加响应式逻辑
    console.log('Window resized');
  });

  // 导出一些有用的方法供外部使用
  window.mtImageProductAnchor = {
    clearActiveStates,
    showMessage,
    handleAddAllToCart
  };
}); 