/**
 * Universal Product Grid JavaScript
 * 处理加载更多功能和快速查看弹窗
 */
(function() {
  'use strict';

  // 滚动动画功能
  function initScrollAnimation(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;

    var title = container.querySelector('.mt-upg__title');
    var subtitle = container.querySelector('.mt-upg__subtitle');
    
    // 如果标题和副标题都不存在，则不执行动画
    if (!title && !subtitle) return;

    var animated = false;

    function checkScroll() {
      if (animated) return;

      var rect = container.getBoundingClientRect();
      var windowHeight = window.innerHeight || document.documentElement.clientHeight;
      
      // 当组件进入视口（距离底部还有20%的位置时触发）
      if (rect.top <= windowHeight * 0.7) {
        if (title) {
          title.classList.add('mt-upg-animate-in');
        }
        if (subtitle) {
          subtitle.classList.add('mt-upg-animate-in');
        }
        animated = true;
        // 移除监听器以优化性能
        window.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      }
    }

    // 初始检查（可能已经在视口中）
    checkScroll();

    // 添加滚动和窗口大小改变监听
    if (!animated) {
      window.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll, { passive: true });
    }
  }

  // Load More 功能
  function initLoadMore(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;
    var grid = container.querySelector('.mt-upg__grid');
    var button = container.querySelector('.mt-upg-load-more');
    if (!grid || !button) return;

    var initial = parseInt(grid.getAttribute('data-upg-initial')) || 0;
    var step = parseInt(grid.getAttribute('data-upg-step')) || initial;
    var total = parseInt(grid.getAttribute('data-upg-total')) || 0;

    // 添加波浪动画HTML结构
    var buttonText = button.textContent;
    button.innerHTML = '<span class="mt-upg-load-more__text">' + buttonText + '</span>' +
                       '<div class="mt-upg-load-more__waves">' +
                       '<span class="mt-upg-load-more__wave"></span>' +
                       '<span class="mt-upg-load-more__wave"></span>' +
                       '<span class="mt-upg-load-more__wave"></span>' +
                       '<span class="mt-upg-load-more__wave"></span>' +
                       '<span class="mt-upg-load-more__wave"></span>' +
                       '</div>';

    function updateButton() {
      var visible = grid.querySelectorAll('.mt-upg-card:not(.mt-upg-card--hidden)').length;
      if (visible >= total) {
        button.style.display = 'none';
      } else {
        button.style.display = '';
      }
    }

    button.addEventListener('click', function () {
      var hidden = grid.querySelectorAll('.mt-upg-card--hidden');
      if (!hidden.length) {
        updateButton();
        return;
      }
      
      // 添加加载状态
      button.classList.add('loading');
      
      // 模拟加载延迟（可以根据需要调整）
      setTimeout(function() {
        for (var i = 0; i < step && i < hidden.length; i++) {
          hidden[i].classList.remove('mt-upg-card--hidden');
        }
        
        // 移除加载状态
        button.classList.remove('loading');
        updateButton();
      }, 800); // 800ms的加载动画时间
    });

    // 初始：如果总数小于等于初始显示数，隐藏按钮
    if (total <= initial) {
      button.style.display = 'none';
    }
  }

  // Quick View 功能
  function initQuickView(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;
    
    // 防止重复初始化
    if (container.hasAttribute('data-upg-quickview-initialized')) return;
    container.setAttribute('data-upg-quickview-initialized', 'true');
    
    var quickviewId = sectionId.replace('mt-upg-', 'mt-upg-quickview-');
    var quick = document.getElementById(quickviewId);
    var overlay = quick && quick.querySelector('[data-upg-quickview-close]');
    var closeBtns = quick && quick.querySelectorAll('[data-upg-quickview-close]');
    var mediaEl = quick && quick.querySelector('.mt-upg-quickview__media');
    var mainImgWrap = quick && quick.querySelector('.mt-upg-quickview__main-image');
    var thumbsWrap = quick && quick.querySelector('.mt-upg-quickview__thumbs');
    var infoEl = quick && quick.querySelector('.mt-upg-quickview__info');

    function formatPrice(p) {
      if (p === null || p === undefined) return '';
      // Shopify价格通常以分为单位，需要除以100来获得正确的小数价格
      var price = parseFloat(p);
      if (isNaN(price)) return '';
      
      // 如果价格大于100，假设它是以分为单位，需要转换
      if (price >= 100 && price % 1 === 0) {
        price = price / 100;
      }
      
      return '$' + price.toFixed(2);
    }

    function findColorOptionIndex(product) {
      if (!product || !product.options) return -1;
      // options 既可能是字符串数组，也可能是对象数组（带 name）
      for (var i = 0; i < product.options.length; i++) {
        var opt = product.options[i];
        var optionName = typeof opt === 'string' ? opt : opt && opt.name ? String(opt.name) : '';
        if (/color|colour|颜色/i.test(optionName)) return i; // 0-based
      }
      // 回退：尝试从变体 option 值里找"像颜色"的值（hex 或常见颜色词）
      if (product.variants && product.variants.length) {
        var colorWords = /(black|white|brown|gray|grey|red|blue|green|beige|bronze|silver|gold|cream|ivory)/i;
        for (var j = 0; j < product.variants.length; j++) {
          var v = product.variants[j];
          for (var k = 1; k <= 3; k++) {
            var val = v['option' + k];
            if (!val) continue;
            var low = String(val).toLowerCase();
            if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(low) || colorWords.test(low)) {
              return k - 1;
            }
          }
        }
      }
      return -1;
    }

    function findVariantByOption(product, optionIndex, value) {
      if (optionIndex < 0) return null;
      var key = 'option' + (optionIndex + 1);
      for (var i = 0; i < product.variants.length; i++) {
        if (String(product.variants[i][key]) === String(value)) return product.variants[i];
      }
      return null;
    }

    function openQuickView(product, metaDesc, collectionColor) {
      if (!quick) return;
      // 清空
      mainImgWrap.innerHTML = '';
      thumbsWrap.innerHTML = '';
      infoEl.innerHTML = '';

      // 图片列表
      var images = product.images || [];
      var currentImageIndex = 0;
      
      function displayMainImage(index) {
        if (index < 0) index = images.length - 1;
        if (index >= images.length) index = 0;
        currentImageIndex = index;
        
        // 清除主图并添加新图片
        var imgContainer = mainImgWrap.querySelector('.image-container');
        if (!imgContainer) {
          imgContainer = document.createElement('div');
          imgContainer.className = 'image-container';
          mainImgWrap.appendChild(imgContainer);
        }
        imgContainer.innerHTML = '';
        
        if (images.length > 0) {
          var img = document.createElement('img');
          img.src = images[currentImageIndex];
          img.alt = product.title || '';
          imgContainer.appendChild(img);
        }
        
        // 更新缩略图active状态
        thumbsWrap.querySelectorAll('img').forEach(function (el, idx) {
          el.classList.toggle('active', idx === currentImageIndex);
        });
      }
      
      // 创建导航按钮（如果有多张图片）
      if (images.length > 1) {
        // 左切换按钮
        var prevBtn = document.createElement('button');
        prevBtn.className = 'mt-upg-quickview__nav-btn mt-upg-quickview__nav-btn--prev';
        prevBtn.setAttribute('aria-label', 'Previous image');
        prevBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15,18 9,12 15,6"></polyline></svg>';
        prevBtn.addEventListener('click', function() {
          displayMainImage(currentImageIndex - 1);
        });
        mainImgWrap.appendChild(prevBtn);
        
        // 右切换按钮
        var nextBtn = document.createElement('button');
        nextBtn.className = 'mt-upg-quickview__nav-btn mt-upg-quickview__nav-btn--next';
        nextBtn.setAttribute('aria-label', 'Next image');
        nextBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9,18 15,12 9,6"></polyline></svg>';
        nextBtn.addEventListener('click', function() {
          displayMainImage(currentImageIndex + 1);
        });
        mainImgWrap.appendChild(nextBtn);
      }
      
      // 显示第一张图片
      displayMainImage(0);
      
      // 缩略图
      images.forEach(function (src, idx) {
        var t = document.createElement('img');
        t.src = src;
        t.dataset.src = src;
        t.alt = product.title || '';
        if (idx === 0) t.classList.add('active');
        t.addEventListener('click', function () {
          displayMainImage(idx);
        });
        thumbsWrap.appendChild(t);
      });

      // 描述与标题与价格
      var priceText = '';
      var compareText = '';
      var defaultVariant = product.variants && product.variants.length ? product.variants[0] : null;
      if (defaultVariant) {
        priceText = formatPrice(defaultVariant.price);
        if (defaultVariant.compare_at_price) compareText = formatPrice(defaultVariant.compare_at_price);
      }

      var html = '';
      html += '<h3>' + (product.title || '') + '</h3>';

      // 如果 collectionColor 存在，显示类别颜色信息
      if (collectionColor) {
        html +=
          '<div class="mt-upg-quickview__category-color" style="display:flex;align-items:center;gap:0px;margin:8px 0;padding:8px;border-radius:4px;flex-direction: column;">';
        html +=
          '<span style="display:inline-block;width:20px;height:20px;border-radius:4px;background:' +
          collectionColor +
          ';border:1px solid #ddd;box-shadow:0 1px 3px rgba(0,0,0,0.1)"></span>';
        html += '<span style="font-size:14px;color:#555;font-weight:500">Collection Theme Color</span>';
        html += '</div>';
      }

      html += '<div><span class="mt-upg-quickview__price" data-upg-price>' + priceText + '</span>';
      if (compareText) html += '<span class="mt-upg-quickview__compare" data-upg-compare>' + compareText + '</span>';
      html += '</div>';

      // 添加 Availability 和 SKU 信息
      html += '<div class="mt-upg-quickview__product-meta" style="display:flex;gap:0px;margin:14px 0 0;padding:0px;border-radius:4px;flex-direction: column;">';
      
      // Availability
      var availabilityText = 'In stock';
      var availabilityColor = '#0066cc';
      if (defaultVariant) {
        if (defaultVariant.available === false) {
          availabilityText = 'Out of stock';
          availabilityColor = '#999';
        } else if (defaultVariant.inventory_quantity !== undefined && defaultVariant.inventory_quantity <= 0) {
          availabilityText = 'Out of stock';
          availabilityColor = '#999';
        }
      }
      html += '<div style="flex:1;display: flex;gap: 20px;">';
      html += '<span style="display:block;font-size:14px;color:#606060;margin-bottom:4px;font-family:Poppins;font-weight:300;">Availability:</span>';
      html += '<span style="font-size:14px;font-weight:300;color:' + availabilityColor + ';">' + availabilityText + '</span>';
      html += '</div>';
      
      // SKU
      var skuText = 'N/A';
      if (defaultVariant && defaultVariant.sku) {
        skuText = defaultVariant.sku;
      }
      html += '<div style="flex:1;display: flex; gap: 20px;">';
      html += '<span style="display:block;font-size:14px;color:#606060;margin-bottom:4px;font-family:Poppins;font-weight:300;">SKU:</span>';
      html += '<span style="font-size:14px;font-weight:300;color:#201f1f;">' + skuText + '</span>';
      html += '</div>';
      
      html += '</div>';

      // 简单渲染描述：像标题一样直接插入 metaDesc（优先）或 body_html
      var descContent = '';
      if (metaDesc && String(metaDesc).trim()) {
        descContent = metaDesc;
      } else if (product.body_html) {
        descContent = product.body_html;
      }
      html += '<div class="mt-upg-quickview__description">' + (descContent || '') + '</div>';

      // 显示产品特色或功效（如果有其他元字段）
      if (product.metafields && product.metafields.custom) {
        var features = product.metafields.custom.features || product.metafields.custom.benefits;
        if (features) {
          html += '<div class="mt-upg-quickview__features"><strong>Key Features:</strong><br>' + features + '</div>';
        }
      }

      // 颜色选项
      var colorIndex = findColorOptionIndex(product);

      if (colorIndex >= 0) {
        html += '<div class="mt-upg-quickview_color"> Color </div>';
        html += '<div class="mt-upg-quickview__swatches" data-upg-color-index="' + colorIndex + '">';
        // 取所有可能值
        var vals = [];
        product.variants.forEach(function (v) {
          var key = 'option' + (colorIndex + 1);
          var val = v[key];
          if (val && vals.indexOf(val) === -1) vals.push(val);
        });
        
        if (vals.length > 0) {
          vals.forEach(function (vv, vi) {
            var style = '';
            // 若值看起来像颜色（hex / word），直接用作背景
            var bg = vv ? String(vv).toLowerCase() : '';
            style = 'background:' + bg + ';';
            // 如果是浅色，添加边框便于查看
            if (bg.indexOf('white') > -1 || bg.indexOf('#fff') > -1 || bg.indexOf('ivory') > -1) {
              style += 'border:2px solid #ddd;';
            }
            html +=
              '<button type="button" class="mt-upg-quickview__swatch" data-value="' +
              vv +
              '" title="' +
              vv +
              '" style="' +
              style +
              '">' 
              '</button>';
          });
        } else {
          html += '<div style="color:#999;padding:8px;">No color values found in variants</div>';
        }
        html += '</div>';
      }
      // 如果没有颜色选项，不显示任何内容

      // 表单（默认第一个变体）
      var variantId = defaultVariant ? defaultVariant.id : '';
      html += '<form method="post" action="/cart/add" class="mt-upg-quickview__form">';
      html += '<input type="hidden" name="id" value="' + variantId + '" data-upg-variant-id>';
      
      html += '<div class="mt-upg-quickview__actions">';
      html +=
        '<button type="submit" class="mt-upg-quickview__add">Add to cart</button>';
        html += '<div class="mt-upg-quickview__qty">';
      html += '<button type="button" class="qty-decrease" aria-label="Decrease"><svg viewBox="0 0 10 2" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.625 0H9.79167C9.90677 0 10 0.111875 10 0.25V1.25C10 1.38812 9.90677 1.5 9.79167 1.5H5.625H4.375H0.208333C0.0932292 1.5 0 1.38812 0 1.25V0.25C0 0.111875 0.0932292 0 0.208333 0H4.375H5.625Z" fill="currentColor"></path></svg></button>';
      html += '<input type="number" name="quantity" value="1" min="1">';
      html += '<button type="button" class="qty-increase" aria-label="Increase"><svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.75 4.25H5.75V0.25C5.75 0.111875 5.63812 0 5.5 0H4.5C4.36188 0 4.25 0.111875 4.25 0.25V4.25H0.25C0.111875 4.25 0 4.36188 0 4.5V5.5C0 5.63812 0.111875 5.75 0.25 5.75H4.25V9.75C4.25 9.88813 4.36188 10 4.5 10H5.5C5.63812 10 5.75 9.88813 5.75 9.75V5.75H9.75C9.88813 5.75 10 5.63812 10 5.5V4.5C10 4.36188 9.88813 4.25 9.75 4.25Z" fill="currentColor"></path></svg></button>';
      html += '</div>';
      html += '<a class="mt-upg-quickview__buy" href="/products/' + (product.handle || '') + '">Buy it now</a>';
      html += '</div>';
      html += '</form>';

      // 添加 Product type 和 Brand 信息
      html += '<div class="mt-upg-quickview__additional-meta" style="display:flex;gap:0px;margin:30px 0 0;padding:0px;flex-direction: column;">';
      
      // Product type
      var productType = product.type || product.product_type || 'N/A';
      html += '<div style="flex:1;    display: flex;gap: 20px;">';
      html += '<span style="display:block;font-size:14px;color:#606060;margin-bottom:4px;font-family:Poppins;font-weight:300;">Product type:</span>';
      html += '<span style="font-size:14px;font-weight:300;color:#201f1f;">' + productType + '</span>';
      html += '</div>';
      
      // Brand
      var brandText = 'N/A';
      if (product.vendor) {
        brandText = product.vendor;
      } else if (product.metafields && product.metafields.custom && product.metafields.custom.brand) {
        brandText = product.metafields.custom.brand;
      }
      html += '<div style="flex:1; display: flex;gap: 20px;">';
      html += '<span style="display:block;font-size:14px;color:#606060;margin-bottom:4px;font-family:Poppins;font-weight:300;">Brand:</span>';
      html += '<span style="font-size:14px;font-weight:300;color:#201f1f;">' + brandText + '</span>';
      html += '</div>';
      
      html += '</div>';

      infoEl.innerHTML = html;

      // 绑定数量按钮
      var form = infoEl.querySelector('.mt-upg-quickview__form');
      if (form) {
        var input = form.querySelector('input[name="quantity"]');
        var dec = form.querySelector('.qty-decrease');
        var inc = form.querySelector('.qty-increase');
        dec &&
          dec.addEventListener('click', function () {
            var v = parseInt(input.value) || 1;
            if (v > 1) input.value = v - 1;
          });
        inc &&
          inc.addEventListener('click', function () {
            var v = parseInt(input.value) || 1;
            input.value = v + 1;
          });

        // 颜色选择处理（事件委托）
        var swatchContainer =
          form.previousElementSibling && form.previousElementSibling.matches('.mt-upg-quickview__swatches')
            ? form.previousElementSibling
            : infoEl.querySelector('.mt-upg-quickview__swatches');
        if (swatchContainer) {
          swatchContainer.querySelectorAll('.mt-upg-quickview__swatch').forEach(function (btn, idx) {
            btn.addEventListener('click', function () {
              var val = this.getAttribute('data-value');
              // 高亮
              swatchContainer.querySelectorAll('.mt-upg-quickview__swatch').forEach(function (s) {
                s.classList.remove('active');
              });
              this.classList.add('active');

              // 找到对应变体并更新 hidden id 和价格显示
              var variant = findVariantByOption(
                product,
                parseInt(swatchContainer.getAttribute('data-upg-color-index')),
                val
              );
              if (variant) {
                var hidden = form.querySelector('input[data-upg-variant-id]');
                if (hidden) hidden.value = variant.id;
                var priceEl = infoEl.querySelector('[data-upg-price]');
                var addPrice = infoEl.querySelector('[data-upg-add-price]');
                var compareEl = infoEl.querySelector('[data-upg-compare]');
                if (priceEl) {
                  priceEl.textContent = formatPrice(variant.price);
                }
                if (addPrice) {
                  addPrice.textContent = formatPrice(variant.price);
                }
                if (compareEl) {
                  compareEl.textContent = variant.compare_at_price ? formatPrice(variant.compare_at_price) : '';
                }
              }
            });
          });
          // 默认选中第一个
          var firstSw = swatchContainer.querySelector('.mt-upg-quickview__swatch');
          if (firstSw) firstSw.click();
        }

        // 拦截快速查看内的表单提交，使用 CartDrawer 的全局函数加入购物车并打开抽屉
        form.addEventListener('submit', function (evt) {
          evt.preventDefault();
          evt.stopPropagation();
          var variantInput = form.querySelector('input[data-upg-variant-id]');
          var variantId = variantInput ? variantInput.value : '';
          var qtyInput = form.querySelector('input[name="quantity"]');
          var qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;

          if (variantId && typeof window.addToCartAndOpenDrawer === 'function') {
            window.addToCartAndOpenDrawer(variantId, qty);
            // 提交后关闭快速查看
            closeQuickView();
          } else {
            // 回退：正常提交
            form.submit();
          }
        });

        // 拦截 Buy 按钮：先加入购物车再跳转到结账页
        var buyLink = infoEl.querySelector('.mt-upg-quickview__buy');
        if (buyLink) {
          buyLink.addEventListener('click', function (evt) {
            evt.preventDefault();
            evt.stopPropagation();
            var variantInput = form.querySelector('input[data-upg-variant-id]');
            var variantId = variantInput ? variantInput.value : '';
            var qtyInput = form.querySelector('input[name="quantity"]');
            var qty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;

            if (!variantId) {
              // 无变体 id 时直接跳转结账（回退）
              window.location.href = '/checkout';
              return;
            }

            // 使用 AJAX 加入购物车，然后跳转到结账页
            var fd = new FormData();
            fd.append('id', variantId);
            fd.append('quantity', qty);

            fetch('/cart/add.js', { method: 'POST', body: fd })
              .then(function (resp) {
                if (!resp.ok) throw new Error('add failed');
                return resp.json();
              })
              .then(function () {
                // 可选择打开抽屉，但直接进入结账页
                window.location.href = '/checkout';
              })
              .catch(function () {
                alert('Failed to proceed to checkout. Please try again.');
              });
          });
        }
      }

      // 先设置为 false 但保持初始缩放状态
      quick.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      
      // 使用 requestAnimationFrame 确保浏览器有时间渲染初始状态
      // 然后触发动画（通过CSS的 aria-hidden="false" 选择器）
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          // 第二个 RAF 确保 DOM 已更新，动画可以开始
        });
      });
    }

    function closeQuickView() {
      if (!quick) return;
      // 触发关闭动画
      quick.setAttribute('aria-hidden', 'true');
      
      // 等待动画完成后再恢复滚动（300ms 是CSS中定义的动画时长）
      setTimeout(function() {
        document.body.style.overflow = '';
      }, 300);
    }

    // 事件代理：打开快速查看（处理查看和卡片添加到购物车）
    container.addEventListener('click', function (e) {
      // 优先处理卡片内的 Add to cart 按钮（button.mt-upg-icon-btn，aria-label="Add to cart"）
      var addBtn = e.target.closest('button.mt-upg-icon-btn');
      if (addBtn && addBtn.getAttribute && addBtn.getAttribute('aria-label') === 'Add to cart') {
        e.preventDefault();
        e.stopPropagation();
        var form = addBtn.closest('form');
        var variantInput = form ? form.querySelector('input[name="id"]') : null;
        var variantId = variantInput ? variantInput.value : null;
        var quantity = 1;
        if (variantId && typeof window.addToCartAndOpenDrawer === 'function') {
          try {
            window.addToCartAndOpenDrawer(variantId, quantity);
          } catch (err) {
            // 回退：提交表单
            if (form) form.submit();
          }
        } else if (form) {
          // 回退到原始表单行为
          form.submit();
        }

        return;
      }

      // 新增：处理文本按钮 "+ Add to cart" (mt-upg-card__addtext)
      var textAddBtn = e.target.closest('button.mt-upg-card__addtext');
      if (textAddBtn) {
        e.preventDefault();
        e.stopPropagation();
        var form = textAddBtn.closest('form');
        var variantInput = form ? form.querySelector('input[name="id"]') : null;
        var variantId = variantInput ? variantInput.value : null;
        var quantity = 1;
        if (variantId && typeof window.addToCartAndOpenDrawer === 'function') {
          try {
            window.addToCartAndOpenDrawer(variantId, quantity);
          } catch (err) {
            // 回退：提交表单（如果有action）
            if (form && form.getAttribute('action')) form.submit();
          }
        } else if (form && form.getAttribute('action')) {
          // 回退到原始表单行为
          form.submit();
        }
        return;
      }

      // 现有：点击查看按钮打开快速查看
      var btn = e.target.closest('a.mt-upg-icon-btn');
      if (!btn) return;
      if (btn.getAttribute('aria-label') !== 'View product') return; // 只响应查看按钮
      e.preventDefault();
      var card = btn.closest('.mt-upg-card');
      if (!card) return;
      var handle = card.getAttribute('data-product-handle');
      if (!handle) return;
      var cardMetaDesc = card.getAttribute('data-product-meta-desc') || '';
      // collection color is stored on the .mt-upg__grid element rather than the top-level container
      var gridEl = container.querySelector('.mt-upg__grid');
      var collectionColor = gridEl ? gridEl.getAttribute('data-collection-color') || '' : '';

      // 获取商品 JSON
      fetch('/products/' + handle + '.js')
        .then(function (resp) {
          return resp.json();
        })
        .then(function (product) {
          openQuickView(product, cardMetaDesc, collectionColor);
        })
        .catch(function () {
          // 请求失败可降级为跳转
          window.location = btn.getAttribute('href');
        });
    });

    // 关闭
    if (overlay) overlay.addEventListener('click', closeQuickView);
    if (closeBtns && closeBtns.length) {
      closeBtns.forEach(function (b) {
        b.addEventListener('click', closeQuickView);
      });
    }

    // 按 Esc 关闭，左右箭头键切换图片
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeQuickView();
      } else if (quick && quick.getAttribute('aria-hidden') === 'false') {
        // 只在快速查看打开时响应箭头键
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          var navBtn = e.key === 'ArrowLeft' 
            ? quick.querySelector('.mt-upg-quickview__nav-btn--prev')
            : quick.querySelector('.mt-upg-quickview__nav-btn--next');
          if (navBtn) {
            e.preventDefault();
            navBtn.click();
          }
        }
      }
    });
  }

  // 点击产品卡片中的色块，优先使用 swatch 上的 data-image 切换图片，回退到 fetch 产品 JSON
  function initCardSwatches(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;

    if (!window.mtUpgProductCache) window.mtUpgProductCache = {};

    container.addEventListener('click', function (e) {
      var sw = e.target.closest('.mt-upg-swatch');
      if (!sw) return;
      var card = sw.closest('.mt-upg-card');
      if (!card) return;

      // 先高亮样式
      card.querySelectorAll('.mt-upg-swatch').forEach(function(s){ s.classList.remove('active'); });
      sw.classList.add('active');

      // 优先读取 data-image（由 Liquid 输出）以实现即时切换
      var dataImage = sw.getAttribute('data-image');
      if (dataImage) {
        var mainImg = card.querySelector('.mt-upg-card__image--main');
        var hoverImg = card.querySelector('.mt-upg-card__image--hover');
        if (mainImg) mainImg.src = dataImage;
        // 不要覆盖 hover 图，保持为产品默认的第二张图，以便悬浮总是显示第二张图片
        // if (hoverImg) hoverImg.src = dataImage;

        // 如 swatch 上有 data-variant-id，则更新隐藏表单的变体 id
        var variantId = sw.getAttribute('data-variant-id');
        var formHidden = card.querySelector('input[name="id"]');
        if (formHidden && variantId) formHidden.value = variantId;

        return; // 已切换，直接返回
      }

      // 若未提供 data-image，则回退到通过产品 handle fetch 的实现（之前的方案 B）
      var handle = card.getAttribute('data-product-handle');
      if (!handle) return;

      var value = sw.getAttribute('data-value') || sw.getAttribute('title') || sw.textContent.trim();
      if (!value) return;

      var processProduct = function(product) {
        var colorIndex = findColorOptionIndex(product);
        if (colorIndex < 0) return;
        var variant = findVariantByOption(product, colorIndex, value);
        if (!variant) return;

        var imageUrl = null;
        try {
          if (variant.featured_image) {
            if (typeof variant.featured_image === 'string') imageUrl = variant.featured_image;
            else if (variant.featured_image.src) imageUrl = variant.featured_image.src;
          }
          if (!imageUrl && variant.image) {
            if (typeof variant.image === 'string') imageUrl = variant.image;
            else if (variant.image.src) imageUrl = variant.image.src;
          }
        } catch (err) {
          imageUrl = null;
        }

        if (!imageUrl && product.images && product.images.length) {
          var lowVal = String(value).toLowerCase();
          for (var i = 0; i < product.images.length; i++) {
            var src = String(product.images[i]).toLowerCase();
            if (src.indexOf(lowVal) !== -1) {
              imageUrl = product.images[i];
              break;
            }
          }
        }

        if (!imageUrl && product.featured_image) imageUrl = product.featured_image;

        if (imageUrl) {
          var mainImg = card.querySelector('.mt-upg-card__image--main');
          var hoverImg = card.querySelector('.mt-upg-card__image--hover');
          if (mainImg) mainImg.src = imageUrl;
          // 不要覆盖 hover 图，保持为产品默认的第二张图
          // if (hoverImg) hoverImg.src = imageUrl;
        }

        var formHidden = card.querySelector('input[name="id"]');
        if (formHidden && variant && variant.id) {
          formHidden.value = variant.id;
        }
      };

      if (window.mtUpgProductCache[handle]) {
        processProduct(window.mtUpgProductCache[handle]);
      } else {
        fetch('/products/' + handle + '.js').then(function(resp){ return resp.json(); }).then(function(product){
          window.mtUpgProductCache[handle] = product;
          processProduct(product);
        }).catch(function(){
          // ignore failures
        });
      }
    });
  }

  // 处理颜色样本鼠标悬浮，阻止图片切换效果
  function initSwatchHoverEffect(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;

    // 为每个颜色样本区域添加鼠标事件
    var swatchContainers = container.querySelectorAll('.mt-upg-swatches');
    swatchContainers.forEach(function(swatchContainer) {
      var mediaElement = swatchContainer.closest('.mt-upg-card__media');
      if (!mediaElement) return;

      // 鼠标进入颜色样本区域时，添加禁用悬浮效果的类
      swatchContainer.addEventListener('mouseenter', function() {
        mediaElement.classList.add('mt-upg-no-hover-effect');
      });

      // 鼠标离开颜色样本区域时，移除禁用悬浮效果的类
      swatchContainer.addEventListener('mouseleave', function() {
        mediaElement.classList.remove('mt-upg-no-hover-effect');
      });
    });
  }

  // 处理色块选择状态
  function initSwatchSelection(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;
    
    var cards = container.querySelectorAll('.mt-upg-card');
    cards.forEach(function(card) {
      var swatches = card.querySelectorAll('.mt-upg-swatch');
      if (!swatches || swatches.length === 0) return;

      // 默认第一个设为选中（如果没有已选中的）
      if (!card.querySelector('.mt-upg-swatch.is-selected')) {
        swatches[0].classList.add('is-selected');
      }

      // 为每个色块添加点击事件
      swatches.forEach(function(swatch) {
        swatch.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          // 移除同一卡片内所有色块的选中状态
          swatches.forEach(function(s) { 
            s.classList.remove('is-selected'); 
          });
          
          // 为当前色块添加选中状态
          swatch.classList.add('is-selected');
          
          // 如果需要切换商品图片，可以在这里添加逻辑
          var imageUrl = swatch.getAttribute('data-image');
          if (imageUrl) {
            var mainImage = card.querySelector('.mt-upg-card__image--main');
            if (mainImage) {
              mainImage.src = imageUrl;
            }
          }
        });
      });
    });
  }

  // 初始化Tooltip功能
  function initTooltips(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;

    // 检查是否禁用tooltip
    var grid = container.querySelector('.mt-upg__grid');
    var tooltipEnabled = grid && grid.getAttribute('data-tooltip-enabled') === 'true';
    
    if (!tooltipEnabled) return;

    // 为所有颜色块添加tooltip
    var swatches = container.querySelectorAll('.mt-upg-swatch');
    swatches.forEach(function(swatch) {
      // 如果已经有data-tooltip属性，跳过
      if (swatch.getAttribute('data-tooltip')) return;

      // 获取颜色值或标题
      var tooltipText = swatch.getAttribute('data-value') || 
                       swatch.getAttribute('title') || 
                       swatch.textContent.trim();
      
      if (tooltipText) {
        swatch.setAttribute('data-tooltip', tooltipText);
      }
    });

    // 为按钮添加tooltip
    var buttons = container.querySelectorAll('.mt-upg-icon-btn');
    buttons.forEach(function(btn) {
      if (btn.getAttribute('data-tooltip')) return;
      
      var ariaLabel = btn.getAttribute('aria-label');
      if (ariaLabel) {
        // 根据按钮类型设置不同的提示文本
        var tooltipText = ariaLabel;
        if (ariaLabel === 'View product') {
          tooltipText = 'Quick view';
        } else if (ariaLabel === 'Add to cart') {
          tooltipText = 'Add to cart';
        } else if (ariaLabel === 'Add to wishlist') {
          tooltipText = 'Add to wishlist';
        }
        btn.setAttribute('data-tooltip', tooltipText);
      }
    });
  }

  // 初始化所有功能
  function initializeSection(sectionId) {
    initScrollAnimation(sectionId);
    initLoadMore(sectionId);
    initQuickView(sectionId);
    initCardSwatches(sectionId);
    initSwatchHoverEffect(sectionId);
    initSwatchSelection(sectionId);
    initTooltips(sectionId);
    initSlider(sectionId);
  }

  // 初始化轮播功能
  function initSlider(sectionId) {
    var container = document.getElementById(sectionId);
    if (!container) return;

    var grid = container.querySelector('.mt-upg__grid');
    if (!grid) return;

    var displayMode = grid.getAttribute('data-display-mode');
    if (displayMode !== 'slider') return;

    var prevBtn = container.querySelector('.mt-upg__slider-btn--prev');
    var nextBtn = container.querySelector('.mt-upg__slider-btn--next');
    if (!prevBtn || !nextBtn) return;

    var cards = Array.from(grid.querySelectorAll('.mt-upg-card'));
    var currentIndex = 0; // 当前起始索引
    var itemsPerPage = 4; // 默认每页显示4个
    var slideStep = parseInt(grid.getAttribute('data-slider-step')) || 1; // 每次滑动的卡片数量
    var isAnimating = false;

    // 移除所有hidden类，因为我们使用transform
    cards.forEach(function(card) {
      card.classList.remove('mt-upg-card--hidden');
    });

    // 根据屏幕宽度调整每页显示数量
    function updateItemsPerPage() {
      var width = window.innerWidth;
      if (width < 480) {
        itemsPerPage = 1;
      } else if (width < 749) {
        itemsPerPage = 2;
      } else if (width < 990) {
        itemsPerPage = 3;
      } else {
        itemsPerPage = 4;
      }
    }

    // 计算单个卡片的宽度（包括间距）
    function getCardWidth() {
      if (cards.length === 0) return 0;
      var firstCard = cards[0];
      var cardWidth = firstCard.offsetWidth;
      var style = window.getComputedStyle(firstCard);
      var marginRight = parseInt(style.marginRight) || 0;
      return cardWidth + marginRight;
    }

    // 更新按钮状态
    function updateButtons() {
      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= cards.length - itemsPerPage;
    }

    // 显示指定位置的卡片（通过transform移动整个grid）
    function showSlide(startIndex, animated) {
      if (isAnimating && animated) return;
      
      if (animated) {
        isAnimating = true;
      }

      // 边界检查
      if (startIndex < 0) startIndex = 0;
      if (startIndex > cards.length - itemsPerPage) {
        startIndex = Math.max(0, cards.length - itemsPerPage);
      }

      currentIndex = startIndex;

      // 计算需要移动的距离
      var cardWidth = getCardWidth();
      var translateX = -(currentIndex * cardWidth);
      
      // 应用transform
      grid.style.transform = 'translateX(' + translateX + 'px)';

      updateButtons();
      
      if (animated) {
        setTimeout(function() {
          isAnimating = false;
        }, 600);
      }
    }

    // 上一个/多个
    prevBtn.addEventListener('click', function() {
      if (!isAnimating && currentIndex > 0) {
        var newIndex = Math.max(0, currentIndex - slideStep);
        showSlide(newIndex, true);
      }
    });

    // 下一个/多个
    nextBtn.addEventListener('click', function() {
      if (!isAnimating && currentIndex < cards.length - itemsPerPage) {
        var newIndex = Math.min(cards.length - itemsPerPage, currentIndex + slideStep);
        showSlide(newIndex, true);
      }
    });

    // 响应式处理
    var resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        var oldItemsPerPage = itemsPerPage;
        updateItemsPerPage();
        
        // 如果每页项目数改变，调整当前索引并重新定位
        if (oldItemsPerPage !== itemsPerPage) {
          // 确保当前索引不会超出范围
          if (currentIndex > cards.length - itemsPerPage) {
            currentIndex = Math.max(0, cards.length - itemsPerPage);
          }
          showSlide(currentIndex, false);
        } else {
          // 即使itemsPerPage没变，也需要重新计算位置（因为卡片宽度可能变化）
          showSlide(currentIndex, false);
        }
      }, 200);
    });

    // 键盘导航
    var keydownHandler = function(e) {
      if (displayMode !== 'slider') return;
      
      var activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        return;
      }
      
      if (e.key === 'ArrowLeft' || e.keyCode === 37) {
        if (!prevBtn.disabled) {
          e.preventDefault();
          prevBtn.click();
        }
      } else if (e.key === 'ArrowRight' || e.keyCode === 39) {
        if (!nextBtn.disabled) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    };
    
    document.addEventListener('keydown', keydownHandler);

    // 触摸滑动支持
    var touchStartX = 0;
    var touchEndX = 0;

    grid.addEventListener('touchstart', function(e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    grid.addEventListener('touchend', function(e) {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      var swipeThreshold = 50;
      if (touchEndX < touchStartX - swipeThreshold && !nextBtn.disabled) {
        nextBtn.click();
      }
      if (touchEndX > touchStartX + swipeThreshold && !prevBtn.disabled) {
        prevBtn.click();
      }
    }

    // 初始化
    updateItemsPerPage();
    showSlide(0, false);
  }

  // DOM加载完成后初始化
  document.addEventListener('DOMContentLoaded', function() {
    // 查找所有的product grid sections并初始化
    var sections = document.querySelectorAll('[id^="mt-upg-"]');
    sections.forEach(function(section) {
      initializeSection(section.id);
    });
  });

  // 导出初始化函数供外部调用
  window.mtUpgInit = initializeSection;
})();
