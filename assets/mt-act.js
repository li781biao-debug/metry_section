/**
 * MT Product Stick - 产品粘性栏功能
 * 处理variant变化、价格更新、Buy Now链接更新、图片同步等功能
 */

(function() {
  'use strict';

  /**
   * 初始化产品粘性栏
   * @param {Object} config - 配置对象
   */
  function initProductStick(config) {
    const {
      mainFormSelector,
      submitButtonSelector,
      quantityInputSelector,
      sourceImageSelector,
      stickyButtonId,
      buyNowLinkId,
      productFormId,
      defaultVariantId,
      defaultImageUrl,
      cartUrl,
      currencyCode,
      productFormIdForPicker
    } = config;

    // 主表单（必须配置）
    if (!mainFormSelector) {
      console.error('主表单选择器未配置');
      return;
    }
    const mainForm = document.querySelector(mainFormSelector);
    if (!mainForm) {
      console.error('找不到主表单:', mainFormSelector);
      return;
    }

    // Sticky bar按钮和元素
    const stickyButton = document.querySelector(stickyButtonId);
    const buyNowLink = document.querySelector(buyNowLinkId);
    const priceElement = document.querySelector('.mt-product-current-price');
    const comparePriceElement = document.querySelector('.mt-product-compare-price');
    const productImage = document.querySelector('.mt-product-stick-img');
    const sourceImage = document.querySelector(sourceImageSelector);

    // 获取主表单中的数量输入字段
    function getQuantityInput() {
      if (!quantityInputSelector) {
        return null;
      }

      const customInput = document.querySelector(quantityInputSelector);
      if (customInput) return customInput;

      if (mainForm) {
        const customInputInForm = mainForm.querySelector(quantityInputSelector);
        if (customInputInForm) return customInputInForm;
      }

      return null;
    }

    // 获取当前数量
    function getCurrentQuantity() {
      const quantityInput = getQuantityInput();
      if (quantityInput && quantityInput.value) {
        const quantity = parseInt(quantityInput.value, 10);
        return isNaN(quantity) || quantity < 1 ? 1 : quantity;
      }
      return 1;
    }

    // 触发主表单提交
    function triggerMainFormSubmit() {
      if (!mainForm) {
        console.error('Main form not found');
        return;
      }

      let mainVariantInput = mainForm.querySelector('input[name="id"]');
      const mainQuantityInput = getQuantityInput();

      if (!mainVariantInput || !mainVariantInput.value) {
        const variant = getCurrentVariantFromPicker();
        if (variant && variant.id) {
          if (!mainVariantInput) {
            mainVariantInput = document.createElement('input');
            mainVariantInput.type = 'hidden';
            mainVariantInput.name = 'id';
            mainForm.appendChild(mainVariantInput);
          }
          mainVariantInput.value = variant.id;
          updateVariantId(variant.id);
        } else {
          if (defaultVariantId) {
            if (!mainVariantInput) {
              mainVariantInput = document.createElement('input');
              mainVariantInput.type = 'hidden';
              mainVariantInput.name = 'id';
              mainForm.appendChild(mainVariantInput);
            }
            mainVariantInput.value = defaultVariantId;
            updateVariantId(defaultVariantId);
          } else {
            console.error('No variant selected and no default variant available');
            return;
          }
        }
      }

      if (mainVariantInput.disabled) {
        mainVariantInput.disabled = false;
      }

      if (mainQuantityInput) {
        const qty = getCurrentQuantity();
        mainQuantityInput.value = qty;
        mainQuantityInput.dispatchEvent(new Event('input', { bubbles: true }));
        mainQuantityInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (!submitButtonSelector) {
        console.error('加入购物车按钮选择器未配置');
        return;
      }

      let mainSubmitButton = document.querySelector(submitButtonSelector);
      if (!mainSubmitButton && mainForm) {
        mainSubmitButton = mainForm.querySelector(submitButtonSelector);
      }

      if (!mainSubmitButton) {
        console.error('找不到提交按钮:', submitButtonSelector);
        return;
      }

      if (mainSubmitButton.disabled) {
        console.error('Submit button is disabled');
        return;
      }

      mainSubmitButton.click();
    }

    // 更新Buy Now链接的函数
    function updateBuyNowLink(variantId) {
      if (buyNowLink && variantId) {
        const quantity = getCurrentQuantity();
        buyNowLink.href = cartUrl + '/' + variantId + ':' + quantity + '?checkout';
      }
    }

    // 格式化价格的辅助函数
    function formatMoney(cents) {
      if (!cents) return '';
      if (window.themeVariables && window.themeVariables.settings.moneyFormat) {
        const format = window.themeVariables.settings.moneyFormat;
        const amount = (cents / 100).toFixed(2);
        return format.replace(/\{\{\s*amount\s*\}\}/, amount);
      }
      const amount = cents / 100;
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode || 'USD'
      }).format(amount);
    }

    // 更新价格的函数
    function updatePrice(variant) {
      if (variant) {
        if (priceElement && variant.price) {
          priceElement.textContent = formatMoney(variant.price);
        }
        if (comparePriceElement) {
          if (variant.compare_at_price && variant.compare_at_price > variant.price) {
            comparePriceElement.textContent = formatMoney(variant.compare_at_price);
            comparePriceElement.style.display = '';
          } else {
            comparePriceElement.style.display = 'none';
          }
        }
        if (productImage) {
          let imageUrl = null;

          if (variant.featured_media && variant.featured_media.preview_image) {
            imageUrl = variant.featured_media.preview_image.src || variant.featured_media.preview_image.url;
          } else if (variant.featured_image) {
            if (typeof variant.featured_image === 'string') {
              imageUrl = variant.featured_image;
            } else if (variant.featured_image.src) {
              imageUrl = variant.featured_image.src;
            } else if (variant.featured_image.url) {
              imageUrl = variant.featured_image.url;
            }
          } else if (variant.image) {
            if (typeof variant.image === 'string') {
              imageUrl = variant.image;
            } else if (variant.image.src) {
              imageUrl = variant.image.src;
            } else if (variant.image.url) {
              imageUrl = variant.image.url;
            }
          }

          if (imageUrl) {
            if (imageUrl.startsWith('//')) {
              imageUrl = window.location.protocol + imageUrl;
            }
            productImage.src = imageUrl;
            productImage.onerror = function() {
              if (defaultImageUrl && this.src !== defaultImageUrl) {
                this.src = defaultImageUrl;
              }
            };
          }
        }
      }
    }

    // 从variant-picker中获取当前选中的variant数据
    function getCurrentVariantFromPicker() {
      const variantPicker = document.querySelector('variant-picker[form-id="' + productFormIdForPicker + '"]');
      if (variantPicker) {
        const variantScript = variantPicker.querySelector('script[data-variant]');
        if (variantScript) {
          try {
            const variant = JSON.parse(variantScript.textContent);
            return variant;
          } catch (e) {
            console.error('Error parsing variant data:', e);
          }
        }
      }
      return null;
    }

    function getVariantFromPicker(variantId) {
      const variant = getCurrentVariantFromPicker();
      if (variant && variant.id == variantId) {
        return variant;
      }
      return null;
    }

    function getMainFormVariantInput() {
      if (mainForm) {
        const mainVariantInput = mainForm.querySelector('input[name="id"]');
        return mainVariantInput;
      }
      return null;
    }

    function updateVariantId(variantId) {
      const mainVariantInput = getMainFormVariantInput();
      if (mainVariantInput) {
        mainVariantInput.value = variantId;
        if (mainVariantInput.disabled) {
          mainVariantInput.disabled = false;
        }
        mainVariantInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    // 监听variant变化事件
    if (mainForm) {
      mainForm.addEventListener('variant:change', function(event) {
        const variant = event.detail?.variant;
        if (variant && variant.id) {
          updateVariantId(variant.id);
          setTimeout(function() {
            updateBuyNowLink(variant.id);
          }, 50);
          updatePrice(variant);
        }
      });

      const mainVariantInput = getMainFormVariantInput();
      if (mainVariantInput) {
        mainVariantInput.addEventListener('change', function() {
          const variantId = this.value;
          if (variantId) {
            setTimeout(function() {
              updateBuyNowLink(variantId);
            }, 50);
            const variant = getCurrentVariantFromPicker();
            if (variant && variant.id == variantId) {
              updatePrice(variant);
            } else {
              const variant = getVariantFromPicker(variantId);
              if (variant) {
                updatePrice(variant);
              }
            }
          }
        });
      }

      const quantityInput = getQuantityInput();
      if (quantityInput) {
        const updateBuyNowFromQuantity = function() {
          const currentVariantInput = getMainFormVariantInput();
          if (currentVariantInput && currentVariantInput.value) {
            updateBuyNowLink(currentVariantInput.value);
          }
        };

        quantityInput.addEventListener('change', updateBuyNowFromQuantity);
        quantityInput.addEventListener('input', updateBuyNowFromQuantity);
      }

      if (quantityInputSelector) {
        const quantityInputElement = document.querySelector(quantityInputSelector);
        if (quantityInputElement && quantityInputElement.is) {
          quantityInputElement.addEventListener('change', function() {
            const currentVariantInput = getMainFormVariantInput();
            if (currentVariantInput && currentVariantInput.value) {
              updateBuyNowLink(currentVariantInput.value);
            }
          });
          quantityInputElement.addEventListener('input', function() {
            const currentVariantInput = getMainFormVariantInput();
            if (currentVariantInput && currentVariantInput.value) {
              updateBuyNowLink(currentVariantInput.value);
            }
          });
        }
      }
    }

    if (stickyButton) {
      stickyButton.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        triggerMainFormSubmit();
      });
    }

    // 图片同步相关
    let imageObservers = [];
    let isListenerSetup = false;
    let lastSyncedSrc = '';

    function syncImageFromSource() {
      const currentSourceImage = document.querySelector(sourceImageSelector);
      if (currentSourceImage && productImage) {
        let currentSrc = currentSourceImage.src ||
                        currentSourceImage.getAttribute('src') ||
                        currentSourceImage.getAttribute('data-src') ||
                        (currentSourceImage.querySelector && currentSourceImage.querySelector('img')?.src);

        if (!currentSrc && currentSourceImage.srcset) {
          currentSrc = currentSourceImage.srcset.split(',')[0].trim().split(' ')[0];
        }

        if (currentSrc && currentSrc !== lastSyncedSrc && productImage.src !== currentSrc) {
          productImage.src = currentSrc;
          lastSyncedSrc = currentSrc;
          console.log('图片已同步:', currentSrc);
        }
      }
    }

    function setupSourceImageListener() {
      if (isListenerSetup) {
        return;
      }

      const currentSourceImage = document.querySelector(sourceImageSelector);
      if (!currentSourceImage || !productImage) {
        if (setupSourceImageListener.retryCount === undefined) {
          setupSourceImageListener.retryCount = 0;
        }
        if (setupSourceImageListener.retryCount < 10) {
          setupSourceImageListener.retryCount++;
          setTimeout(setupSourceImageListener, 300);
        }
        return;
      }

      isListenerSetup = true;
      syncImageFromSource();

      const imageObserver = new MutationObserver(function(mutations) {
        let shouldSync = false;
        mutations.forEach(function(mutation) {
          if (mutation.type === 'attributes') {
            const attrName = mutation.attributeName;
            if (attrName === 'src' || attrName === 'srcset' || attrName === 'data-src') {
              shouldSync = true;
            }
          } else if (mutation.type === 'childList') {
            shouldSync = true;
          }
        });
        if (shouldSync) {
          setTimeout(syncImageFromSource, 50);
        }
      });

      imageObserver.observe(currentSourceImage, {
        attributes: true,
        attributeFilter: ['src', 'srcset', 'data-src'],
        childList: true,
        subtree: true
      });

      imageObservers.push(imageObserver);

      if (currentSourceImage.tagName === 'IMG') {
        currentSourceImage.addEventListener('load', syncImageFromSource);
        currentSourceImage.addEventListener('error', syncImageFromSource);
      }

      const innerImages = currentSourceImage.querySelectorAll('img');
      innerImages.forEach(function(innerImg) {
        innerImg.addEventListener('load', syncImageFromSource);
        innerImg.addEventListener('error', syncImageFromSource);

        const innerObserver = new MutationObserver(function() {
          setTimeout(syncImageFromSource, 50);
        });
        innerObserver.observe(innerImg, {
          attributes: true,
          attributeFilter: ['src', 'srcset', 'data-src']
        });
        imageObservers.push(innerObserver);
      });

      const allSourceImages = document.querySelectorAll(sourceImageSelector);
      allSourceImages.forEach(function(img) {
        if (img !== currentSourceImage) {
          const imgObserver = new MutationObserver(function(mutations) {
            let shouldSync = false;
            mutations.forEach(function(mutation) {
              if (mutation.type === 'attributes' &&
                  (mutation.attributeName === 'src' || mutation.attributeName === 'srcset' || mutation.attributeName === 'data-src')) {
                shouldSync = true;
              }
            });
            if (shouldSync) {
              setTimeout(syncImageFromSource, 50);
            }
          });
          imgObserver.observe(img, {
            attributes: true,
            attributeFilter: ['src', 'srcset', 'data-src'],
            childList: true,
            subtree: true
          });
          imageObservers.push(imgObserver);

          if (img.tagName === 'IMG') {
            img.addEventListener('load', syncImageFromSource);
            img.addEventListener('error', syncImageFromSource);
          }
        }
      });

      const checkInterval = setInterval(function() {
        syncImageFromSource();
      }, 500);

      if (!window.mtImageSyncIntervals) {
        window.mtImageSyncIntervals = [];
      }
      window.mtImageSyncIntervals.push(checkInterval);
    }

    setupSourceImageListener();
    setTimeout(setupSourceImageListener, 100);
    setTimeout(setupSourceImageListener, 500);
    setTimeout(setupSourceImageListener, 1000);
    setTimeout(setupSourceImageListener, 2000);

    // 初始化Buy Now链接和价格
    function initializeStickyBar() {
      const mainVariantInput = getMainFormVariantInput();
      if (mainVariantInput && mainVariantInput.value) {
        updateBuyNowLink(mainVariantInput.value);
        const variant = getCurrentVariantFromPicker();
        if (variant && variant.id == mainVariantInput.value) {
          updatePrice(variant);
        }
      } else {
        let variant = getCurrentVariantFromPicker();
        if (variant && variant.id) {
          updateVariantId(variant.id);
          updateBuyNowLink(variant.id);
          updatePrice(variant);
        } else {
          if (defaultVariantId) {
            let variantInput = getMainFormVariantInput();
            if (!variantInput && mainForm) {
              variantInput = document.createElement('input');
              variantInput.type = 'hidden';
              variantInput.name = 'id';
              mainForm.appendChild(variantInput);
            }
            if (variantInput) {
              variantInput.value = defaultVariantId;
              updateVariantId(defaultVariantId);
              updateBuyNowLink(defaultVariantId);
              if (window.productData && window.productData.variants) {
                variant = window.productData.variants.find(v => v.id === defaultVariantId);
                if (variant) {
                  updatePrice(variant);
                }
              }
            }
          }
        }
      }
    }

    initializeStickyBar();
    setTimeout(initializeStickyBar, 100);
    setTimeout(initializeStickyBar, 500);
  }

  /**
   * 初始化产品粘性栏的显示/隐藏逻辑
   * @param {Object} config - 配置对象
   */
  function initProductStickVisibility(config) {
    const { disappearClass } = config;
    const customProductPrice = document.querySelector(disappearClass ? '.' + disappearClass : '');
    const footerEl = document.querySelector('footer');
    const productStick = document.querySelector('.mt-product-stick');

    if (!productStick) return;

    let priceElementVisible = false;
    let footerVisible = false;

    function updateProductStickVisibility() {
      if (priceElementVisible || footerVisible) {
        productStick.classList.add('is-hidden');
      } else {
        productStick.classList.remove('is-hidden');
      }
    }

    function checkPriceVisibility() {
      if (!customProductPrice) return;

      const rect = customProductPrice.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      priceElementVisible = rect.bottom > 0 && rect.top < windowHeight;
      updateProductStickVisibility();
    }

    if (customProductPrice) {
      const priceIO = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          priceElementVisible = entry && entry.isIntersecting;
          updateProductStickVisibility();
        },
        {
          root: null,
          threshold: 0,
          rootMargin: '0px'
        }
      );
      priceIO.observe(customProductPrice);

      let scrollTimeout;
      window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(checkPriceVisibility, 50);
      });

      window.addEventListener('resize', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(checkPriceVisibility, 50);
      });

      checkPriceVisibility();
    }

    if (footerEl) {
      const footerIO = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          footerVisible = entry && entry.isIntersecting;
          updateProductStickVisibility();
        },
        {
          root: null,
          threshold: 0.01,
        }
      );
      footerIO.observe(footerEl);

      const rect = footerEl.getBoundingClientRect();
      footerVisible = rect.top < window.innerHeight && rect.bottom > 0;
      updateProductStickVisibility();
    }
  }

  // 导出到全局
  window.MTProductStick = {
    init: initProductStick,
    initVisibility: initProductStickVisibility
  };
})();

