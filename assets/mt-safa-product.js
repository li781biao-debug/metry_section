// 智能价格格式化函数（根据店铺货币自动适配）
function formatPrice(priceInCents) {
    const price = priceInCents / 100;
    const currency = window.mtCustomProductData?.currencyCode || 'USD'; // 获取当前货币代码
    const country = window.mtCustomProductData?.countryCode || 'US'; // 获取当前国家代码

    // 根据货币和国家确定合适的地区格式
    let locale = 'en-US'; // 默认格式

    if (currency === 'EUR') {
        if (country === 'DE') locale = 'de-DE';
        else if (country === 'FR') locale = 'fr-FR';
        else if (country === 'ES') locale = 'es-ES';
        else if (country === 'IT') locale = 'it-IT';
        else locale = 'en-EU'; // 默认欧元格式
    } else if (currency === 'GBP') {
        locale = 'en-GB';
    } else if (currency === 'JPY') {
        locale = 'ja-JP';
    } else if (currency === 'CNY') {
        locale = 'zh-CN';
    } else if (currency === 'CAD') {
        locale = 'en-CA';
    } else if (currency === 'AUD') {
        locale = 'en-AU';
    }

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency
    }).format(price);
}

// Service List Functions - 移到全局作用域
function openServiceModal(blockId) {
    var modal = document.getElementById('mt-service-modal-' + blockId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeServiceModal(blockId) {
    var modal = document.getElementById('mt-service-modal-' + blockId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// 添加点击弹窗背景关闭弹窗的功能
document.addEventListener('DOMContentLoaded', function () {
    // 为所有service modal添加背景点击关闭功能
    var serviceModals = document.querySelectorAll('.mt-service-modal');
    serviceModals.forEach(function (modal) {
        modal.addEventListener('click', function (e) {
            // 如果点击的是弹窗背景（不是弹窗内容），则关闭弹窗
            // 检查点击的是 modal 本身或 backdrop，而不是内容区域
            if (e.target === modal || e.target.classList.contains('mt-service-modal-backdrop')) {
                var blockId = modal.id.replace('mt-service-modal-', '');
                closeServiceModal(blockId);
            }
        });
    });

    // 添加ESC键关闭弹窗功能
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            var activeModal = document.querySelector('.mt-service-modal.active');
            if (activeModal) {
                var blockId = activeModal.id.replace('mt-service-modal-', '');
                closeServiceModal(blockId);
            }
        }
    });
});

function hoverServiceItem(el, blockId, isHover) {
    var img = el.querySelector('.mt-service-icon img');
    if (img) {
        if (isHover) {
            var hoverSrc = img.getAttribute('data-hover');
            if (hoverSrc) {
                img.src = hoverSrc;
            }
            el.classList.add('active');
        } else {
            var defaultSrc = img.getAttribute('data-default');
            if (defaultSrc) {
                img.src = defaultSrc;
            }
            el.classList.remove('active');
        }
    }
}

document.addEventListener('DOMContentLoaded', function () {
    // 从全局变量获取数据
    var productData = window.mtCustomProductData?.product;
    var productId = window.mtCustomProductData?.productId;
    var variantInventoryMap = window.mtCustomProductData?.variantInventoryMap || {};
    
    if (!productData || !productId) {
        console.error('mtCustomProductData is not available');
        return;
    }
    
    var container = document.getElementById('mt-custom-product-' + productId);
    if (!container) {
        console.error('Product container not found');
        return;
    }
    
    var slider = container.querySelector('.mt-custom-product-gallery-slider');
    var thumbs = container.querySelectorAll('.mt-custom-product-gallery-thumbs img');
    var thumbsWrapper = container.querySelector('.mt-custom-product-gallery-thumbs');
    var leftBtn = container.querySelector('.mt-custom-product-gallery-nav.left');
    var rightBtn = container.querySelector('.mt-custom-product-gallery-nav.right');
    var optionGroups = container.querySelectorAll('.mt-custom-product-options');
    var variantIdInput = container.querySelector('input[name="id"]') || container.querySelector('#variant-id-' + productId);
    var atcBtn = container.querySelector('.mt-custom-product-atc-btn');
    var priceEl = container.querySelector('#price-' + productId);
    var oldPriceEl = container.querySelector('#old-price-' + productId);
    var saveEl = container.querySelector('#save-' + productId);
    var stockEl = container.querySelector('#mt-stock-' + productId);
    var qtyInput = container.querySelector('.mt-custom-product-qty');
    var minusBtn = container.querySelector('.mt-custom-product-qty-btn.minus');
    var plusBtn = container.querySelector('.mt-custom-product-qty-btn.plus');
    var modal = container.querySelector('#mt-image-modal-' + productId);
    var modalImg = container.querySelector('#mt-modal-image-' + productId);
    var closeModalBtn = container.querySelector('.mt-custom-product-image-modal-close');
    var modalNavLeft = container.querySelector('.mt-modal-nav-left');
    var modalNavRight = container.querySelector('.mt-modal-nav-right');
    var expressPic = container.querySelector('.mt-express-pic');
    var isInitializing = true; // 添加初始化标志

// 简化的图片URL处理 - 直接使用原图，让浏览器和CDN自动优化
function getLargeImageUrl(thumbSrc) {
    // 移除尺寸后缀，使用原图
    return thumbSrc.replace(/[_-]\d+x\./, '.');
}

thumbs.forEach(function (thumb, index) {
    thumb.addEventListener('click', function () {
        // 先更新缩略图选中状态
        thumbs.forEach(t => t.parentElement.classList.remove('active'));
        thumb.parentElement.classList.add('active');

        // 通过图片ID或URL找到对应的主图并切换
        var imageId = thumb.dataset.imageId;
        var thumbSrc = getLargeImageUrl(thumb.src);
        var mainImages = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
        var targetIndex = -1;
        
        // 方法1: 通过图片ID匹配
        if (imageId) {
            mainImages.forEach(function (mainImg, idx) {
                if (mainImg.dataset.imageId == imageId) {
                    targetIndex = idx;
                }
            });
        }
        
        // 方法2: 通过URL匹配
        if (targetIndex === -1) {
            mainImages.forEach(function (mainImg, idx) {
                var mainImgSrc = getLargeImageUrl(mainImg.src);
                if (mainImgSrc === thumbSrc || mainImgSrc.includes(thumbSrc.split('/').pop()) || thumbSrc.includes(mainImgSrc.split('/').pop())) {
                    targetIndex = idx;
                }
            });
        }
        
        // 如果找到了匹配的主图，切换过去
        if (targetIndex !== -1) {
            changeMainImageWithSlide(slider, targetIndex);
        }

        // 调试信息
        console.log('Thumbnail clicked. Index:', index, 'Target main image index:', targetIndex);
        console.log('Active main image after change:', slider.querySelector('.mt-custom-product-gallery-main-img.active'));

        // 如果点击的是变体缩略图，更新变体选择
        var variantId = thumb.dataset.variantId;
        if (variantId) {
            var matchingVariant = productData.variants.find(function (variant) {
                return variant.id == variantId;
            });

            if (matchingVariant) {
                // 更新变体选择
                updateVariantSelectionFromImage(matchingVariant);
            }
        } else if (!thumb.dataset.commonThumb) {
            // 如果不是公用缩略图，检查是否有变体使用这张图片
            var largeImageSrc = getLargeImageUrl(thumb.src);
            var matchingVariant = productData.variants.find(function (variant) {
                return variant.featured_image && getLargeImageUrl(variant.featured_image.src) === largeImageSrc;
            });

            if (matchingVariant) {
                // 更新变体选择
                updateVariantSelectionFromImage(matchingVariant);
            }
        }
        // 如果点击的是公用缩略图（data-common-thumb），不更新变体选择
    });
});

function updateThumbNav() {
    // 获取当前选中的缩略图索引
    var activeThumb = container.querySelector('.mt-custom-product-gallery-thumbs .active');
    var currentIndex = 0;
    if (activeThumb) {
        var thumbsArr = Array.from(thumbs);
        currentIndex = thumbsArr.indexOf(activeThumb.querySelector('img'));
        if (currentIndex < 0) currentIndex = 0;
    }

    // 更新按钮状态
    leftBtn.disabled = currentIndex <= 0;
    rightBtn.disabled = currentIndex >= thumbs.length - 1;

    // 更新按钮背景样式
    if (currentIndex <= 0) {
        leftBtn.style.background = "rgba(255, 255, 255, 0.5)";
    } else {
        leftBtn.style.background = "rgba(255, 255, 255, 1)";
    }

    if (currentIndex >= thumbs.length - 1) {
        rightBtn.style.background = "rgba(255, 255, 255, 0.5)";
    } else {
        rightBtn.style.background = "rgba(255, 255, 255, 1)";
    }
}

leftBtn.addEventListener('click', function () {
    // 获取当前选中的缩略图索引
    var activeThumb = container.querySelector('.mt-custom-product-gallery-thumbs .active');
    var currentIndex = 0;
    if (activeThumb) {
        var thumbsArr = Array.from(thumbs);
        currentIndex = thumbsArr.indexOf(activeThumb.querySelector('img'));
        if (currentIndex < 0) currentIndex = 0;
    }

    // 切换到前一个缩略图
    if (currentIndex > 0) {
        var prevIndex = currentIndex - 1;
        var prevThumb = thumbs[prevIndex];

        // 更新缩略图选中状态
        thumbs.forEach(t => t.parentElement.classList.remove('active'));
        prevThumb.parentElement.classList.add('active');

        // 通过图片ID或URL找到对应的主图并切换
        var imageId = prevThumb.dataset.imageId;
        var thumbSrc = getLargeImageUrl(prevThumb.src);
        var mainImages = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
        var targetIndex = -1;
        
        // 方法1: 通过图片ID匹配
        if (imageId) {
            mainImages.forEach(function (mainImg, idx) {
                if (mainImg.dataset.imageId == imageId) {
                    targetIndex = idx;
                }
            });
        }
        
        // 方法2: 通过URL匹配
        if (targetIndex === -1) {
            mainImages.forEach(function (mainImg, idx) {
                var mainImgSrc = getLargeImageUrl(mainImg.src);
                if (mainImgSrc === thumbSrc || mainImgSrc.includes(thumbSrc.split('/').pop()) || thumbSrc.includes(mainImgSrc.split('/').pop())) {
                    targetIndex = idx;
                }
            });
        }
        
        // 如果找到了匹配的主图，切换过去
        if (targetIndex !== -1) {
            changeMainImageWithSlide(slider, targetIndex);
        }

        // 滚动到选中的缩略图
        scrollToThumbnail(prevThumb.parentElement);

        // 更新按钮状态
        updateThumbNav();
    }
});

rightBtn.addEventListener('click', function () {
    // 获取当前选中的缩略图索引
    var activeThumb = container.querySelector('.mt-custom-product-gallery-thumbs .active');
    var currentIndex = 0;
    if (activeThumb) {
        var thumbsArr = Array.from(thumbs);
        currentIndex = thumbsArr.indexOf(activeThumb.querySelector('img'));
        if (currentIndex < 0) currentIndex = 0;
    }

    // 切换到下一个缩略图
    if (currentIndex < thumbs.length - 1) {
        var nextIndex = currentIndex + 1;
        var nextThumb = thumbs[nextIndex];

        // 更新缩略图选中状态
        thumbs.forEach(t => t.parentElement.classList.remove('active'));
        nextThumb.parentElement.classList.add('active');

        // 通过图片ID或URL找到对应的主图并切换
        var imageId = nextThumb.dataset.imageId;
        var thumbSrc = getLargeImageUrl(nextThumb.src);
        var mainImages = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
        var targetIndex = -1;
        
        // 方法1: 通过图片ID匹配
        if (imageId) {
            mainImages.forEach(function (mainImg, idx) {
                if (mainImg.dataset.imageId == imageId) {
                    targetIndex = idx;
                }
            });
        }
        
        // 方法2: 通过URL匹配
        if (targetIndex === -1) {
            mainImages.forEach(function (mainImg, idx) {
                var mainImgSrc = getLargeImageUrl(mainImg.src);
                if (mainImgSrc === thumbSrc || mainImgSrc.includes(thumbSrc.split('/').pop()) || thumbSrc.includes(mainImgSrc.split('/').pop())) {
                    targetIndex = idx;
                }
            });
        }
        
        // 如果找到了匹配的主图，切换过去
        if (targetIndex !== -1) {
            changeMainImageWithSlide(slider, targetIndex);
        }

        // 滚动到选中的缩略图
        scrollToThumbnail(nextThumb.parentElement);

        // 更新按钮状态
        updateThumbNav();
    }
});

// 当缩略图选中状态改变时更新按钮状态
thumbs.forEach(function (thumb, index) {
    thumb.addEventListener('click', function () {
        // 延迟更新按钮状态，确保active类已更新
        setTimeout(updateThumbNav, 10);
    });
});

// 初始化按钮状态
updateThumbNav();

// 分类 Tab 切换功能
function initClassifyTabs() {
    var classifyTabs = container.querySelectorAll('.mt-classify-tabs');
    classifyTabs.forEach(function (tabsContainer) {
        var optionIndex = tabsContainer.dataset.optionIndex;
        var optionGroup = container.querySelector('.mt-custom-product-options[data-option-index="' + optionIndex + '"]');
        if (!optionGroup) return;
        
        var tabs = tabsContainer.querySelectorAll('.mt-classify-tab');
        var optionValues = optionGroup.querySelectorAll('.mt-custom-product-option-value');
        
        // 初始化：显示第一个 tab 对应的值
        function showValuesForTab(selectedTab) {
            var classifyPrefix = selectedTab.dataset.classify;
            
            // 更新 tab 状态
            tabs.forEach(function (tab) {
                tab.classList.remove('active');
            });
            selectedTab.classList.add('active');
            
            // 显示/隐藏属性值
            optionValues.forEach(function (valueEl) {
                var hasPrefix = valueEl.classList.contains('has-prefix');
                var noPrefix = valueEl.classList.contains('no-prefix');
                
                if (noPrefix) {
                    // 没有前缀的值始终显示
                    valueEl.style.display = '';
                } else if (hasPrefix) {
                    // 有前缀的值，只显示前缀匹配的值
                    var valuePrefix = valueEl.dataset.prefix;
                    if (valuePrefix === classifyPrefix) {
                        valueEl.style.display = '';
                    } else {
                        valueEl.style.display = 'none';
                    }
                }
            });
            
            // 如果当前选中的值被隐藏了，自动选择第一个可见的值
            var selectedValue = optionGroup.querySelector('.mt-custom-product-option-value.selected');
            if (selectedValue && selectedValue.style.display === 'none') {
                // 查找第一个可见且可用的值
                var firstVisible = null;
                optionValues.forEach(function (valueEl) {
                    if (!firstVisible && 
                        valueEl.style.display !== 'none' && 
                        !valueEl.classList.contains('out-of-stock') && 
                        valueEl.dataset.disabled !== 'true') {
                        firstVisible = valueEl;
                    }
                });
                
                if (firstVisible) {
                    selectedValue.classList.remove('selected');
                    firstVisible.classList.add('selected');
                    var desc = optionGroup.querySelector('.mt-option-desc');
                    if (desc) {
                        desc.textContent = firstVisible.dataset.value;
                    }
                    updateVariant();
                    updateOptionStock();
                    updateStockDisplay();
                }
            }
        }
        
        // 为每个 tab 添加点击事件
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                showValuesForTab(tab);
            });
        });
        
        // 初始化：根据当前选中的值确定显示哪个 tab
        var selectedValue = optionGroup.querySelector('.mt-custom-product-option-value.selected');
        var targetTab = null;
        
        if (selectedValue) {
            var valuePrefix = selectedValue.dataset.prefix;
            if (valuePrefix) {
                // 如果选中的值有前缀，找到对应的 tab
                tabs.forEach(function (tab) {
                    if (tab.dataset.classify === valuePrefix) {
                        targetTab = tab;
                    }
                });
            }
        }
        
        // 如果没有找到对应的 tab，使用第一个 tab
        if (!targetTab) {
            targetTab = tabs[0];
        }
        
        if (targetTab) {
            showValuesForTab(targetTab);
        }
    });
}

optionGroups.forEach(function (group, optionIndex) {
    // 直接绑定到每个选项值，确保点击事件能正确触发
    var optionValues = group.querySelectorAll('.mt-custom-product-option-value');
    optionValues.forEach(function (valueEl) {
        valueEl.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            
            // 检查是否可点击
            if (valueEl.classList.contains('out-of-stock') || valueEl.dataset.disabled === 'true') {
                return;
            }
            
            // 移除同组其他选项的选中状态
            var values = group.querySelectorAll('.mt-custom-product-option-value');
            values.forEach(function (v) {
                v.classList.remove('selected');
            });
            
            // 添加选中状态
            valueEl.classList.add('selected');
            
            // 更新描述文本
            var desc = group.querySelector('.mt-option-desc');
            if (desc) {
                desc.textContent = valueEl.dataset.value;
            }
            
            // 更新变体信息
            updateVariant();
            updateOptionStock();
            updateStockDisplay();
        });
    });
});

// 初始化分类 tabs
initClassifyTabs();

// 添加数量控制按钮的事件监听器（需要检查元素是否存在）

if (minusBtn && plusBtn && qtyInput) {
   
    minusBtn.addEventListener('click', function () {
        var val = parseInt(qtyInput.value, 10) || 1;
        if (val > 1) qtyInput.value = val - 1;
        updateATCPrice();
    });
    plusBtn.addEventListener('click', function () {
        var val = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = val + 1;
        updateATCPrice();
    });
    qtyInput.addEventListener('input', function () {
        var val = parseInt(qtyInput.value, 10) || 1;
        if (val < 1) qtyInput.value = 1;
        updateStockDisplay();
        updateATCPrice();
    });
    qtyInput.addEventListener('change', updateATCPrice);
}

function updateATCPrice() {
    var selectedOptions = [];
    optionGroups.forEach(function (group) {
        var selected = group.querySelector('.selected');
        if (selected) selectedOptions.push(selected.dataset.value);
    });
    var matched = productData.variants.find(function (variant) {
        return variant.options.map(function (o) { return (o || '').trim(); }).join('|||') === selectedOptions.map(function (o) { return (o || '').trim(); }).join('|||');
    });
    var qty = (qtyInput && qtyInput.value) ? parseInt(qtyInput.value, 10) || 1 : 1;
    if (matched && atcBtn) {
        atcBtn.textContent = matched.available ? `ADD TO CART – ${formatPrice(matched.price * qty)}` : 'Sold Out';
    }
}

function updateOptionStock() {
    optionGroups.forEach(function (group, optionIndex) {
        var values = group.querySelectorAll('.mt-custom-product-option-value');
        values.forEach(function (valueEl) {
            valueEl.classList.remove('out-of-stock');
            valueEl.removeAttribute('data-disabled');
            var selectedOptions = [];
            optionGroups.forEach(function (g, idx) {
                if (idx === optionIndex) {
                    selectedOptions.push(valueEl.dataset.value);
            } else {
                    var selected = g.querySelector('.selected');
                    selectedOptions.push(selected ? selected.dataset.value : null);
            }
            });
            var matched = productData.variants.find(function (variant) {
                if (typeof variant.inventory_quantity === 'number') {
                    return (
                        variant.options.join('|||') === selectedOptions.join('|||') &&
                        variant.available &&
                        variant.inventory_quantity > 0
                    );
                    } else {
                    return (
                        variant.options.join('|||') === selectedOptions.join('|||') &&
                        variant.available
                    );
                    }
            });
            if (!matched) {
                        valueEl.classList.add('out-of-stock');
                        valueEl.setAttribute('data-disabled', 'true');
                    }
        });

        var selected = group.querySelector('.mt-custom-product-option-value.selected');
        if (selected && (selected.classList.contains('out-of-stock') || selected.dataset.disabled === 'true')) {
            selected.classList.remove('selected');
            var firstAvailable = group.querySelector('.mt-custom-product-option-value:not(.out-of-stock):not([data-disabled="true"])');
            if (firstAvailable) {
                firstAvailable.classList.add('selected');
                var desc = group.querySelector('.mt-option-desc');
                if (desc) desc.textContent = firstAvailable.dataset.value;
            }
        }
    });
    updateVariant();
    updateStockDisplay();
}

function updateStockDisplay() {
    var selectedOptions = [];
    optionGroups.forEach(function (group) {
        var selected = group.querySelector('.selected');
        if (selected) selectedOptions.push(selected.dataset.value);
    });
    var matched = productData.variants.find(function (variant) {
        return variant.options.join('|||') === selectedOptions.join('|||');
    });
    if (stockEl) {
        if (matched && variantInventoryMap[matched.id] != null) {
            stockEl.textContent = variantInventoryMap[matched.id] + ' in stock';
        } else {
            stockEl.textContent = '0 in stock';
        }
    }
}

function updateVariantSelectionFromImage(variant) {
    // 根据变体的选项更新选择状态
    variant.options.forEach(function (optionValue, optionIndex) {
        var optionGroup = optionGroups[optionIndex];
        if (optionGroup) {
            var optionValues = optionGroup.querySelectorAll('.mt-custom-product-option-value');
            optionValues.forEach(function (valueEl) {
                if (valueEl.dataset.value === optionValue) {
                    // 移除当前选中状态
                    optionValues.forEach(v => v.classList.remove('selected'));
                    // 设置新的选中状态
                    valueEl.classList.add('selected');
                    // 更新描述
                    var desc = optionGroup.querySelector('.mt-option-desc');
                    if (desc) desc.textContent = optionValue;
                }
            });
        }
    });

    // 更新变体信息
    updateVariant();
    updateOptionStock();
    updateStockDisplay();
}

function scrollToThumbnail(activeThumb) {
    var thumbsWrapper = document.querySelector('.mt-custom-product-gallery-thumbs');
    var wrapperRect = thumbsWrapper.getBoundingClientRect();
    var thumbRect = activeThumb.getBoundingClientRect();

    // 检查缩略图是否在可视区域内
    var isVisible = (
        thumbRect.left >= wrapperRect.left &&
        thumbRect.right <= wrapperRect.right
    );

    if (!isVisible) {
        // 计算需要滚动的距离
        var scrollLeft = activeThumb.offsetLeft - (wrapperRect.width / 2) + (activeThumb.offsetWidth / 2);

        // 确保滚动位置在合理范围内
        scrollLeft = Math.max(0, Math.min(scrollLeft, thumbsWrapper.scrollWidth - wrapperRect.width));

        // 平滑滚动到目标位置
        thumbsWrapper.scrollTo({
            left: scrollLeft,
            behavior: 'smooth'
        });
    }
}

function updateThumbnailSelection(imageSrc) {
    // 移除所有缩略图的选中状态
    thumbs.forEach(function (thumb) {
        thumb.parentElement.classList.remove('active');
    });

    // 从目标图片URL中提取文件名（移除尺寸后缀）
    var targetFileName = imageSrc.split('/').pop().split('?')[0];
    targetFileName = targetFileName.replace(/[_-]\d+x\./, '.');

    // 找到对应的缩略图并选中
    var foundMatch = false;
    var matchCount = 0;
    var matchedThumb = null;

    thumbs.forEach(function (thumb, index) {
        var thumbFileName = thumb.src.split('/').pop().split('?')[0];
        // 移除缩略图的尺寸后缀
        thumbFileName = thumbFileName.replace(/[-_]\d+x\.jpg$/, '.jpg').replace(/[-_]\d+\.jpg$/, '.jpg');

        if (thumbFileName === targetFileName) {
            thumb.parentElement.classList.add('active');
            foundMatch = true;
            matchCount++;
            if (!matchedThumb) {
                matchedThumb = thumb.parentElement;
            }
        }
    });

    if (matchCount > 1) {
        // 如果有多个匹配，只保留第一个
        var activeThumbs = document.querySelectorAll('.mt-custom-product-gallery-thumbs .active');
        for (var i = 1; i < activeThumbs.length; i++) {
            activeThumbs[i].classList.remove('active');
        }
    }

    // 滚动到选中的缩略图
    var activeThumb = document.querySelector('.mt-custom-product-gallery-thumbs .active');
    if (activeThumb) {
        scrollToThumbnail(activeThumb);
    }

    return foundMatch;
}

// 更新URL参数以反映当前选择的变体
function updateURLWithVariant() {
    var selectedOptions = [];
    var optionNames = [];
    
    optionGroups.forEach(function (group, index) {
        var selected = group.querySelector('.selected');
        if (selected) {
            selectedOptions.push(selected.dataset.value);
            // 从DOM中获取选项名称（从label中提取）
            var optionLabel = group.querySelector('.mt-custom-product-option-label');
            var optionName = '';
            if (optionLabel) {
                // 选项名称在冒号之前
                var labelText = optionLabel.textContent || '';
                var colonIndex = labelText.indexOf(':');
                if (colonIndex > 0) {
                    optionName = labelText.substring(0, colonIndex).trim();
                }
            }
            // 如果无法从DOM获取，尝试从productData获取
            if (!optionName && productData && productData.options && productData.options[index]) {
                optionName = productData.options[index];
            }
            optionNames.push(optionName);
        }
    });
    
    // 构建URL参数
    var params = new URLSearchParams(window.location.search);
    
    // 清除旧的选项参数
    optionNames.forEach(function(optionName) {
        if (optionName) {
            // 移除所有以该选项名开头的参数（支持URL编码后的名称）
            var keysToDelete = [];
            var encodedName = encodeURIComponent(optionName).replace(/%20/g, '+');
            params.forEach(function(value, key) {
                var decodedKey = decodeURIComponent(key.replace(/\+/g, ' '));
                if (key === optionName || decodedKey === optionName || 
                    key === encodedName || key.startsWith(optionName + '[') ||
                    decodedKey.startsWith(optionName + '[')) {
                    keysToDelete.push(key);
                }
            });
            keysToDelete.forEach(function(key) {
                params.delete(key);
            });
        }
    });
    
    // 添加新的选项参数
    optionNames.forEach(function(optionName, index) {
        if (optionName && selectedOptions[index]) {
            // URL编码选项名称和值，将空格替换为+
            var encodedName = encodeURIComponent(optionName).replace(/%20/g, '+');
            var encodedValue = encodeURIComponent(selectedOptions[index]).replace(/%20/g, '+');
            params.set(encodedName, encodedValue);
        }
    });
    
    // 更新URL（不刷新页面）
    var newURL = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
    window.history.replaceState({}, '', newURL);
}

// 从URL参数中读取并应用变体选择
function applyVariantFromURL() {
    var params = new URLSearchParams(window.location.search);
    if (params.toString() === '') return false; // 没有URL参数
    
    var hasChanges = false;
    
    // 遍历所有选项组
    optionGroups.forEach(function (group, optionIndex) {
        // 从DOM中获取选项名称
        var optionLabel = group.querySelector('.mt-custom-product-option-label');
        var optionName = '';
        if (optionLabel) {
            var labelText = optionLabel.textContent || '';
            var colonIndex = labelText.indexOf(':');
            if (colonIndex > 0) {
                optionName = labelText.substring(0, colonIndex).trim();
            }
        }
        // 如果无法从DOM获取，尝试从productData获取
        if (!optionName && productData && productData.options && productData.options[optionIndex]) {
            optionName = productData.options[optionIndex];
        }
        
        if (!optionName) return;
        
        // 尝试从URL参数中获取该选项的值（支持多种编码格式）
        var urlValue = params.get(optionName);
        if (!urlValue) {
            // 尝试URL编码后的名称
            var encodedName = encodeURIComponent(optionName).replace(/%20/g, '+');
            urlValue = params.get(encodedName);
        }
        if (!urlValue) {
            // 尝试解码后的名称
            var decodedName = decodeURIComponent(optionName.replace(/\+/g, ' '));
            urlValue = params.get(decodedName);
        }
        // 遍历所有参数，尝试匹配（处理URL编码问题）
        if (!urlValue) {
            params.forEach(function(value, key) {
                var decodedKey = decodeURIComponent(key.replace(/\+/g, ' '));
                if (decodedKey === optionName || key === optionName) {
                    urlValue = value;
                }
            });
        }
        
        if (urlValue) {
            // URL解码值
            var decodedValue = decodeURIComponent(urlValue.replace(/\+/g, ' '));
            
            // 查找匹配的选项值
            var optionValues = group.querySelectorAll('.mt-custom-product-option-value');
            optionValues.forEach(function (valueEl) {
                var value = valueEl.dataset.value;
                // 比较时忽略大小写和空格
                if (value && (value.trim() === decodedValue.trim() || value.toLowerCase().trim() === decodedValue.toLowerCase().trim())) {
                    // 移除当前选中状态
                    var values = group.querySelectorAll('.mt-custom-product-option-value');
                    values.forEach(function (v) {
                        v.classList.remove('selected');
                    });
                    
                    // 设置新的选中状态
                    valueEl.classList.add('selected');
                    
                    // 更新描述文本
                    var desc = group.querySelector('.mt-option-desc');
                    if (desc) {
                        desc.textContent = valueEl.dataset.value;
                    }
                    
                    hasChanges = true;
                }
            });
        }
    });
    
    return hasChanges;
}

function updateVariant() {
    var selectedOptions = [];
            optionGroups.forEach(function (group) {
                    var selected = group.querySelector('.selected');
        if (selected) selectedOptions.push(selected.dataset.value);
    });
    var matched = productData.variants.find(function (variant) {
        return variant.options.map(function (o) { return (o || '').trim(); }).join('|||') === selectedOptions.map(function (o) { return (o || '').trim(); }).join('|||');
    });
    if (matched) {
        if (variantIdInput) {
            variantIdInput.value = matched.id;
        }
        
        // 更新URL参数
        updateURLWithVariant();

        // 强制更新缩略图选中状态
        function forceUpdateThumbnail() {
            var variantId = matched.id;
            var found = false;

            // 方法1: 通过变体ID直接匹配
            thumbs.forEach(function (thumb) {
                if (thumb.dataset.variantId == variantId) {
                    thumbs.forEach(t => t.parentElement.classList.remove('active'));
                    thumb.parentElement.classList.add('active');
                    scrollToThumbnail(thumb.parentElement);
                    found = true;
                }
            });

            // 方法2: 如果没有找到，尝试通过图片ID匹配
            if (!found && matched.featured_image && matched.featured_image.id) {
                thumbs.forEach(function (thumb) {
                    if (thumb.dataset.imageId == matched.featured_image.id) {
                        thumbs.forEach(t => t.parentElement.classList.remove('active'));
                        thumb.parentElement.classList.add('active');
                        scrollToThumbnail(thumb.parentElement);
                        found = true;
                    }
                });
            }

            return found;
        }

        // 更新第一个缩略图（变体图片）
        var variantThumb = container.querySelector('.mt-variant-thumb img');
        if (variantThumb && matched.featured_image && matched.featured_image.src) {
            var variantThumbSrc = matched.featured_image.src;
            
            // 确保URL有正确的协议
            if (variantThumbSrc.startsWith('//')) {
                variantThumbSrc = window.location.protocol + variantThumbSrc;
            }
            
            // 移除现有的尺寸后缀，然后添加100x尺寸（用于缩略图）
            variantThumbSrc = variantThumbSrc.replace(/[_-]\d+x\d*\.(jpg|jpeg|png|webp)/i, '.$1');
            variantThumbSrc = variantThumbSrc.replace(/\.(jpg|jpeg|png|webp)/i, '_100x.$1');
            
            variantThumb.src = variantThumbSrc;
            variantThumb.dataset.imageId = matched.featured_image.id || '';
            variantThumb.dataset.variantId = matched.id;
            
            // 确保第一个缩略图是激活状态
            thumbs.forEach(t => t.parentElement.classList.remove('active'));
            variantThumb.parentElement.classList.add('active');
        }

        // 切换主图和更新缩略图选中状态
        if (matched.featured_image && matched.featured_image.src) {
            var newImageSrc = matched.featured_image.src;

            // 确保URL有正确的协议
            if (newImageSrc.startsWith('//')) {
                newImageSrc = window.location.protocol + newImageSrc;
            }

            // 使用原图，无需手动添加尺寸后缀
            // 传入图片ID以便更准确地匹配
            changeMainImageBySrc(slider, newImageSrc, matched.featured_image.id);
        } else {
            // 如果没有featured_image，尝试通过变体ID找到对应的缩略图
            var variantId = matched.id;
            var matchingThumb = null;

            thumbs.forEach(function (thumb) {
                if (thumb.dataset.variantId == variantId) {
                    matchingThumb = thumb;
                }
            });

            if (matchingThumb) {
                // 如果找到了对应的缩略图，更新主图
                var newImageSrc = matchingThumb.src.replace(/[_-]\d+x\./, '.');
                var thumbImageId = matchingThumb.dataset.imageId;
                changeMainImageBySrc(slider, newImageSrc, thumbImageId);
            }
        }

        // 强制更新缩略图选中状态（确保第一个缩略图是激活的）
        var variantThumbContainer = container.querySelector('.mt-variant-thumb');
        if (variantThumbContainer) {
            thumbs.forEach(t => t.parentElement.classList.remove('active'));
            variantThumbContainer.classList.add('active');
            scrollToThumbnail(variantThumbContainer);
        } else {
            forceUpdateThumbnail();
        }
        var formattedPrice = formatPrice(matched.price);
        priceEl.textContent = formattedPrice;

        // 重新计算折扣信息
        if (matched.compare_at_price && matched.compare_at_price > matched.price) {
            // 显示原价
            if (oldPriceEl) {
                oldPriceEl.textContent = formatPrice(matched.compare_at_price);
                oldPriceEl.style.display = 'inline';
            }

            // 计算并显示节省金额
            var discountAmount = matched.compare_at_price - matched.price;
            var discountPercentage = Math.round((discountAmount / matched.compare_at_price) * 100);

            if (saveEl) {
                saveEl.textContent = `Save ${formatPrice(discountAmount)} (${discountPercentage}%)`;
                saveEl.style.display = 'inline';
            }
        } else {
            // 没有折扣时隐藏相关元素
            if (oldPriceEl) {
                oldPriceEl.textContent = '';
                oldPriceEl.style.display = 'none';
            }
            if (saveEl) {
                saveEl.textContent = '';
                saveEl.style.display = 'none';
            }
        }
        if (stockEl) {
            if (variantInventoryMap[matched.id] != null) {
                stockEl.textContent = variantInventoryMap[matched.id] + ' in stock';
            } else {
                stockEl.textContent = '0 in stock';
            }
        }
        atcBtn.disabled = !matched.available;
        updateATCPrice();
    } else {
        if (stockEl) stockEl.textContent = '0 in stock';
        atcBtn.disabled = true;
        atcBtn.textContent = 'Sold Out';
    }
}

if (expressPic) {
    // 移除所有现有的事件监听器（如果有的话）
    var newExpressPic = expressPic.cloneNode(true);
    expressPic.parentNode.replaceChild(newExpressPic, expressPic);
    expressPic = newExpressPic;

    // 添加点击事件监听器
    expressPic.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        // 找到当前活跃的主图索引
        var activeMainImage = slider.querySelector('.mt-custom-product-gallery-main-img.active');
        var currentIndex = 0;
        if (activeMainImage) {
            // 获取当前活跃主图的索引
            var mainImages = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
            var mainImagesArr = Array.from(mainImages);
            currentIndex = mainImagesArr.indexOf(activeMainImage);
            if (currentIndex < 0) currentIndex = 0;
        }

        // 调试信息
        console.log('Express-pic clicked. Current active image index:', currentIndex);
        console.log('Active main image:', activeMainImage);

        // 比较当前主图与productImages数组
        if (activeMainImage && Array.isArray(productImages) && productImages[currentIndex]) {
            var currentMainSrc = activeMainImage.src;
            var modalImageSrc = productImages[currentIndex].src;
            console.log('Current main image src:', currentMainSrc);
            console.log('Modal image src (index ' + currentIndex + '):', modalImageSrc);

            // 安全地比较图片URL
            if (currentMainSrc && modalImageSrc) {
                var currentFileName = currentMainSrc.split('/').pop();
                var modalFileName = modalImageSrc.split('/').pop();
                console.log('Images match:', currentFileName === modalFileName || currentMainSrc.includes(modalFileName) || modalImageSrc.includes(currentFileName));
            } else {
                console.log('One or both image sources are undefined');
            }
        }

        // 显示模态框并设置当前图片
        showModalImage(currentIndex);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    });


    // 主图点击也放大当前缩略图选中的图片
    if (slider) {
        slider.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var activeMainImage = slider.querySelector('.mt-custom-product-gallery-main-img.active');
            var currentIndex = 0;
            if (activeMainImage) {
                var mainImages = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
                var mainImagesArr = Array.from(mainImages);
                currentIndex = mainImagesArr.indexOf(activeMainImage);
                if (currentIndex < 0) currentIndex = 0;
            }
            showModalImage(currentIndex);
            if (modal) {
                modal.style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        });
    }

    // 模态框导航功能
    var currentModalImageIndex = 0;
    var productImages = window.mtCustomProductData?.productImages || [];

    function updateModalNavigation() {
    if (modalNavLeft && modalNavRight && Array.isArray(productImages)) {
        modalNavLeft.disabled = currentModalImageIndex === 0;
        modalNavRight.disabled = currentModalImageIndex === productImages.length - 1;
        console.log('Left nav disabled:', modalNavLeft.disabled, 'Right nav disabled:', modalNavRight.disabled);
    }
    }

    function showModalImage(index) {
        if (Array.isArray(productImages) && index >= 0 && index < productImages.length) {
            var imageObj = productImages[index];

            var modalImageUrl = null;

            // 检查图片对象是字符串还是对象
            if (typeof imageObj === 'string') {
                // 如果imageObj是字符串，直接使用
                modalImageUrl = imageObj;
            } else if (imageObj && imageObj.src) {
                // 如果imageObj是对象且有src属性
                modalImageUrl = imageObj.src;
            } else {
                // 如果productImages中的图片对象没有src，尝试从主图获取
                var activeMainImage = slider.querySelector('.mt-custom-product-gallery-main-img.active');
                if (activeMainImage && activeMainImage.src) {
                    modalImageUrl = activeMainImage.src;
                }
            }

            if (modalImageUrl) {
                currentModalImageIndex = index;

                // 使用原图，移除尺寸后缀
                modalImageUrl = modalImageUrl.replace(/[_-]\d+x\./, '.');

                // 确保URL有正确的协议
                if (modalImageUrl.startsWith('//')) {
                    modalImageUrl = window.location.protocol + modalImageUrl;
                }

                modalImg.src = modalImageUrl;
                updateModalNavigation();
            }
        }
    }

    // 左侧导航按钮事件
    if (modalNavLeft) {
        modalNavLeft.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (currentModalImageIndex > 0) {
                showModalImage(currentModalImageIndex - 1);
            }
        });
    }

    // 右侧导航按钮事件
    if (modalNavRight) {
        modalNavRight.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (Array.isArray(productImages) && currentModalImageIndex < productImages.length - 1) {
                showModalImage(currentModalImageIndex + 1);
            }
        });
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function () {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }

    // 添加点击弹窗背景关闭弹窗的功能
    if (modal) {
        modal.addEventListener('click', function (e) {
            // 如果点击的是弹窗背景（不是弹窗内容），则关闭弹窗
            // 检查点击的是 modal 本身、backdrop 或 backdrop 区域
            var backdrop = modal.querySelector('.mt-custom-product-image-modal-backdrop');
            if (e.target === modal || e.target === backdrop || e.target.classList.contains('mt-custom-product-image-modal-backdrop')) {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    }

    // 添加ESC键关闭弹窗功能
    document.addEventListener('keydown', function (e) {
        if (modal && modal.style.display === 'flex') {
            if (e.key === 'Escape') {
                modal.style.display = 'none';
                document.body.style.overflow = '';
            } else if (e.key === 'ArrowLeft' && currentModalImageIndex > 0) {
                showModalImage(currentModalImageIndex - 1);
            } else if (e.key === 'ArrowRight' && Array.isArray(productImages) && currentModalImageIndex < productImages.length - 1) {
                showModalImage(currentModalImageIndex + 1);
            }
        }
    });

    // 移动端滑动轮播功能
    if (modal && modalImg) {
        var startX = 0;
        var startY = 0;
        var endX = 0;
        var endY = 0;
        var minSwipeDistance = 50; // 最小滑动距离

        // 触摸开始
        modal.addEventListener('touchstart', function (e) {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });

        // 触摸结束
        modal.addEventListener('touchend', function (e) {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;

            var deltaX = endX - startX;
            var deltaY = endY - startY;

            // 确保是水平滑动（水平距离大于垂直距离）
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
                if (deltaX > 0) {
                    // 向右滑动，显示上一张图片
                    if (currentModalImageIndex > 0) {
                        showModalImage(currentModalImageIndex - 1);
                    }
                } else {
                    // 向左滑动，显示下一张图片
                    if (Array.isArray(productImages) && currentModalImageIndex < productImages.length - 1) {
                        showModalImage(currentModalImageIndex + 1);
                    }
                }
            }
        }, { passive: true });

        // 防止默认的滚动行为
        modal.addEventListener('touchmove', function (e) {
            e.preventDefault();
        }, { passive: false });
    }
} // 闭合 if (expressPic) 块

    // ✅ 首先尝试从URL参数中恢复变体选择
    var urlApplied = applyVariantFromURL();
    
    // ✅ 初始化默认选项（防止初次加载无库存）
    optionGroups.forEach(function (group) {
        var selected = group.querySelector('.selected');
        if (!selected) {
            var first = group.querySelector('.mt-custom-product-option-value:not(.out-of-stock):not([data-disabled="true"])');
            if (first) {
                first.classList.add('selected');
                var desc = group.querySelector('.mt-option-desc');
                if (desc) desc.textContent = first.dataset.value;
            }
        }
    });

    updateVariant();
    updateOptionStock();
    updateStockDisplay();
    
    // 如果从URL应用了变体，需要再次更新以确保状态同步
    if (urlApplied) {
        updateVariant();
        updateOptionStock();
        updateStockDisplay();
        // 重新初始化分类 tabs，确保显示正确的 tab
        initClassifyTabs();
    }

    // Accordion Functions
    setTimeout(function () {
        var accordionItems = document.querySelectorAll('.mt-accordion-item');

        accordionItems.forEach(function (item, index) {
            var titleBox = item.querySelector('.mt-accordion-title-box');
            var content = item.querySelector('.mt-accordion-content');
            var icon = item.querySelector('.mt-accordion-icon');

            if (titleBox && content && icon) {
                // 初始展开逻辑：如果有open类则展开
                if (content.classList.contains('open')) {
                    icon.classList.add('rotated');
                }
                titleBox.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();

                    var isOpen = content.classList.contains('open');

                    // 关闭所有其他手风琴项目
                    document.querySelectorAll('.mt-accordion-content').forEach(function (c) {
                        if (c !== content) {
                            c.classList.remove('open');
                        }
                    });
                    document.querySelectorAll('.mt-accordion-icon').forEach(function (i) {
                        if (i !== icon) {
                            i.classList.remove('rotated');
                        }
                    });

                    // 切换当前手风琴项目
                    if (isOpen) {
                        content.classList.remove('open');
                        icon.classList.remove('rotated');
                    } else {
                        content.classList.add('open');
                        icon.classList.add('rotated');
                    }
                });
            }
        });
    }, 100);
    }); // DOMContentLoaded 闭合

function changeMainImageWithSlide(slider, targetIndex) {
    const images = slider.querySelectorAll('.mt-custom-product-gallery-main-img');

    // 确保targetIndex在有效范围内
    if (targetIndex < 0 || targetIndex >= images.length) {
        targetIndex = 0;
    }

    // 移除所有图片的active类
    images.forEach(img => img.classList.remove('active'));

    // 添加目标图片的active类
    if (images[targetIndex]) {
        images[targetIndex].classList.add('active');
    }

    // 计算滑动距离
    const slideDistance = -targetIndex * 100;
    slider.style.transform = `translateX(${slideDistance}%)`;
}

function changeMainImageBySrc(slider, newSrc, imageId) {
    const images = slider.querySelectorAll('.mt-custom-product-gallery-main-img');
    let targetIndex = -1;

    // 方法1: 通过图片ID匹配（如果提供了imageId）
    if (imageId) {
        images.forEach((img, index) => {
            if (img.dataset.imageId == imageId) {
                targetIndex = index;
            }
        });
    }

    // 方法2: 通过URL匹配
    if (targetIndex === -1) {
        var newSrcNormalized = getLargeImageUrl(newSrc);
        images.forEach((img, index) => {
            var imgSrcNormalized = getLargeImageUrl(img.src);
            var newSrcFileName = newSrc.split('/').pop().split('?')[0];
            var imgSrcFileName = img.src.split('/').pop().split('?')[0];
            
            if (imgSrcNormalized === newSrcNormalized || 
                img.src === newSrc || 
                img.src.includes(newSrcFileName) || 
                newSrc.includes(imgSrcFileName)) {
                targetIndex = index;
            }
        });
    }

    if (targetIndex !== -1) {
        changeMainImageWithSlide(slider, targetIndex);
    }
}

// Classification Type Selection Function
function selectClassificationType(blockId, type) {
    const classificationSection = document.querySelector('.mt-classification-' + blockId);
    if (!classificationSection) return;

    // 更新按钮状态
    const buttons = classificationSection.querySelectorAll('.mt-classification-type-btn');
    buttons.forEach(btn => {
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 更新图片容器显示/隐藏
    const imagesContainers = classificationSection.querySelectorAll('.mt-classification-images');
    imagesContainers.forEach(container => {
        if (container.dataset.type === type) {
            container.classList.remove('hidden');
            container.classList.add('active');
        } else {
            container.classList.add('hidden');
            container.classList.remove('active');
        }
    });
}

// Classification Modal Functions
function openClassificationModal(blockId) {
    var modal = document.getElementById('mt-classification-modal-' + blockId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeClassificationModal(blockId) {
    var modal = document.getElementById('mt-classification-modal-' + blockId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Add event listeners for classification modals
document.addEventListener('DOMContentLoaded', function () {
    // Add click event to "See More Configurations" buttons
    var moreButtons = document.querySelectorAll('.mt-classification-more');
    moreButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            var blockId = button.getAttribute('data-block-id');
            if (blockId) {
                openClassificationModal(blockId);
            }
        });
    });

    // Add close button event listeners
    var closeButtons = document.querySelectorAll('.mt-classification-modal-close');
    closeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            var modal = button.closest('.mt-classification-modal');
            if (modal) {
                var blockId = modal.id.replace('mt-classification-modal-', '');
                closeClassificationModal(blockId);
            }
        });
    });

    // Add backdrop click to close
    var modals = document.querySelectorAll('.mt-classification-modal');
    modals.forEach(function (modal) {
        // 点击 backdrop 关闭
        var backdrop = modal.querySelector('.mt-classification-modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', function () {
                var blockId = modal.id.replace('mt-classification-modal-', '');
                closeClassificationModal(blockId);
            });
        }
        // 点击 modal 容器（但不是内容区域）也关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                var blockId = modal.id.replace('mt-classification-modal-', '');
                closeClassificationModal(blockId);
            }
        });
    });

    // Add ESC key to close
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            var activeModal = document.querySelector('.mt-classification-modal.active');
            if (activeModal) {
                var blockId = activeModal.id.replace('mt-classification-modal-', '');
                closeClassificationModal(blockId);
            }
            // Also close swatches modal
            var activeSwatchesModal = document.querySelector('.mt-swatches-modal.active');
            if (activeSwatchesModal) {
                var swatchesBlockId = activeSwatchesModal.id.replace('mt-swatches-modal-', '');
                closeSwatchesModal(swatchesBlockId);
            }
        }
    });
});

// Order Swatches Modal Functions
function openSwatchesModal(blockId) {
    var modal = document.getElementById('mt-swatches-modal-' + blockId);
    if (modal) {
        // Reset selection count when opening modal (will be updated after swatches load)
        var countEl = modal.querySelector('.mt-swatches-count');
        if (countEl) {
            countEl.textContent = '0/0 Selected';
        }
        
        // Reset add to cart button
        var addToCartBtn = modal.querySelector('.mt-swatches-add-to-cart-btn');
        if (addToCartBtn) {
            addToCartBtn.disabled = true;
            addToCartBtn.textContent = 'Add Swatches To Cart';
        }
        
        // Clear any previous selections
        var existingSwatchItems = modal.querySelectorAll('.mt-swatch-item.selected');
        existingSwatchItems.forEach(function(item) {
            item.classList.remove('selected');
        });
        
        modal.classList.add('active');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        loadSwatches(blockId);
    }
}

function closeSwatchesModal(blockId) {
    var modal = document.getElementById('mt-swatches-modal-' + blockId);
    if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

function loadSwatches(blockId) {
    var orderBtn = document.querySelector('.mt-order-swatches-btn[data-block-id="' + blockId + '"]');
    if (!orderBtn) return;

    var collectionHandle = orderBtn.dataset.collectionHandle;
    var classify1 = orderBtn.dataset.classify1;
    var classify2 = orderBtn.dataset.classify2;
    var optionIndex = orderBtn.dataset.optionIndex;

    // Get current active tab and all visible option values under that tab
    var optionGroup = document.querySelector('.mt-custom-product-options[data-option-index="' + optionIndex + '"]');
    if (!optionGroup) return;

    // Get the active tab
    var activeTab = optionGroup.querySelector('.mt-classify-tab.active');
    if (!activeTab) {
        console.warn('No active tab found');
        return;
    }

    // Get all visible option values under the current tab
    var allOptionValues = optionGroup.querySelectorAll('.mt-custom-product-option-value');
    var visibleOptionValues = [];
    
    allOptionValues.forEach(function(optionValueEl) {
        // Check if this option value is visible (not hidden)
        var isVisible = optionValueEl.style.display !== 'none' && 
                       !optionValueEl.classList.contains('hidden') &&
                       window.getComputedStyle(optionValueEl).display !== 'none';
        
        if (isVisible) {
            var optionValue = optionValueEl.dataset.value;
            if (optionValue) {
                visibleOptionValues.push(optionValue);
            }
        }
    });

    console.log("Current active tab:", activeTab.dataset.classify);
    console.log("Visible option values:", visibleOptionValues);

    // Load collection products
    var swatchesGrid = document.getElementById('mt-swatches-grid-' + blockId);
    if (!swatchesGrid) return;

    swatchesGrid.innerHTML = '<div style="text-align: center; padding: 40px;">Loading...</div>';

    // Fetch collection products using handle
    // Encode collection handle to handle special characters and Chinese characters
    var encodedHandle = encodeURIComponent(collectionHandle);
    var collectionUrl = '/collections/' + encodedHandle + '/products.json';
    
    console.log("collectionHandle:", collectionHandle);
    console.log("collectionUrl:", collectionUrl);
    
    fetch(collectionUrl)
        .then(function(response) {
            console.log("Response status:", response.status, response.ok);
            if (!response.ok) {
                throw new Error('Failed to load collection: ' + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            console.log("Products data:", data);
            var products = data.products || [];
            console.log("Total products:", products.length);
            
            // Filter products by tags matching any of the visible option values
            var filteredProducts = products.filter(function(product) {
                if (!product.tags || product.tags.length === 0) return false;
                
                // Check if product has a tag matching any of the visible option values
                var hasMatchingTag = product.tags.some(function(tag) {
                    // Normalize tag for comparison (handle both underscore and hyphen)
                    var normalizedTag = tag.toLowerCase().replace(/[_-]/g, '');
                    
                    // Check against all visible option values
                    return visibleOptionValues.some(function(optionValue) {
                        // Normalize option value for comparison
                        var normalizedOptionValue = optionValue.toLowerCase().replace(/[_-]/g, '');
                        return normalizedTag === normalizedOptionValue;
                    });
                });
                
                if (hasMatchingTag) {
                    console.log("Matched product:", product.title, "tags:", product.tags);
                }
                
                return hasMatchingTag;
            });

            console.log("Filtered products count:", filteredProducts.length);
            // Display filtered products
            displaySwatches(filteredProducts, blockId);
        })
        .catch(function(error) {
            console.error('Error loading swatches:', error);
            swatchesGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">Failed to load swatches. Please try again.</div>';
        });
}

function displaySwatches(products, blockId) {
    var swatchesGrid = document.getElementById('mt-swatches-grid-' + blockId);
    if (!swatchesGrid) return;

    if (products.length === 0) {
        swatchesGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">No swatches available for this selection.</div>';
        return;
    }

    var html = '';
    products.forEach(function(product) {
        // Get featured image URL
        // Shopify products.json API returns images as objects with 'src' property or as strings
        var imageUrl = '';
        if (product.featured_image) {
            // Check if it's an object with 'src' property or a string
            if (typeof product.featured_image === 'string') {
                imageUrl = product.featured_image;
            } else if (product.featured_image.src) {
                imageUrl = product.featured_image.src;
            }
        } else if (product.images && product.images.length > 0) {
            var firstImage = product.images[0];
            if (typeof firstImage === 'string') {
                imageUrl = firstImage;
            } else if (firstImage.src) {
                imageUrl = firstImage.src;
            }
        }
        
        // Convert to Shopify image URL with size parameter
        var imageSrc = '';
        if (imageUrl && typeof imageUrl === 'string') {
            // If URL already has size parameters, use as is, otherwise add size
            if (imageUrl.includes('_') && /_\d+x\d+\./.test(imageUrl)) {
                imageSrc = imageUrl.replace(/_\d+x\d+\./, '_200x200.');
            } else {
                imageSrc = imageUrl.replace(/\.(jpg|jpeg|png|gif|webp)/i, '_200x200.$1');
            }
        }
        
        // Get product title and material info
        var title = product.title || '';
        var material = '';
        
        // Try to extract material from title (e.g., "Oatmeal - Performance Chenille")
        if (title.includes(' - ')) {
            var parts = title.split(' - ');
            title = parts[0] || title;
            material = parts[1] || '';
        }

        // Get first available variant ID
        var variantId = '';
        if (product.variants && product.variants.length > 0) {
            // Find first available variant, or use first variant
            var availableVariant = product.variants.find(function(v) { return v.available; });
            variantId = availableVariant ? availableVariant.id : product.variants[0].id;
        }

        html += '<div class="mt-swatch-item" data-product-id="' + product.id + '" data-variant-id="' + variantId + '">';
        if (imageSrc) {
            html += '<img src="' + imageSrc + '" alt="' + title + '" class="mt-swatch-item-image" loading="lazy">';
        } else {
            html += '<div class="mt-swatch-item-image" style="background: #f5f5f5; display: flex; align-items: center; justify-content: center; color: #999;">No Image</div>';
        }
        html += '<div class="mt-swatch-item-check">';
        html += '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        html += '</div>';
        html += '<div class="mt-swatch-item-info">';
        html += '<div class="mt-swatch-item-name">' + title + '</div>';
        if (material) {
            html += '<div class="mt-swatch-item-material">' + material + '</div>';
        }
        html += '</div>';
        html += '</div>';
    });

    swatchesGrid.innerHTML = html;

    // Add click handlers for swatch items
    var swatchItems = swatchesGrid.querySelectorAll('.mt-swatch-item');
    swatchItems.forEach(function(item) {
        item.addEventListener('click', function() {
            toggleSwatchSelection(item, blockId);
        });
    });
    
    // Update selection count display with actual max selections
    updateSwatchesSelectionCount(blockId);
}

function toggleSwatchSelection(item, blockId) {
    var allSwatches = document.querySelectorAll('#mt-swatches-grid-' + blockId + ' .mt-swatch-item');
    var maxSelections = allSwatches.length;
    var selectedSwatches = document.querySelectorAll('#mt-swatches-grid-' + blockId + ' .mt-swatch-item.selected');
    
    if (item.classList.contains('selected')) {
        // Deselect
        item.classList.remove('selected');
    } else {
        // Check if we've reached max selections
        if (selectedSwatches.length >= maxSelections) {
            alert('You can select up to ' + maxSelections + ' swatches.');
            return;
        }
        // Select
        item.classList.add('selected');
    }
    
    updateSwatchesSelectionCount(blockId);
}

function updateSwatchesSelectionCount(blockId) {
    var selectedSwatches = document.querySelectorAll('#mt-swatches-grid-' + blockId + ' .mt-swatch-item.selected');
    var count = selectedSwatches.length;
    var allSwatches = document.querySelectorAll('#mt-swatches-grid-' + blockId + ' .mt-swatch-item');
    var maxSelections = allSwatches.length;
    
    var countEl = document.querySelector('#mt-swatches-modal-' + blockId + ' .mt-swatches-count');
    if (countEl) {
        countEl.textContent = count + '/' + maxSelections + ' Selected';
    }
    
    var addToCartBtn = document.querySelector('#mt-swatches-modal-' + blockId + ' .mt-swatches-add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.disabled = count === 0;
    }
}

function updateSwatchesCartCount() {
    fetch('/cart.js')
        .then(function(response) {
            return response.json();
        })
        .then(function(cartData) {
            // Update cart count bubble - target the span inside with aria-hidden
            var cartCountBubble = document.querySelector('.cart-count-bubble');
            if (cartCountBubble) {
                // Update the visible span (aria-hidden="true")
                var visibleSpan = cartCountBubble.querySelector('span[aria-hidden="true"]');
                if (visibleSpan) {
                    visibleSpan.textContent = cartData.item_count;
                }
                
                // Update the screen reader span (visually-hidden)
                var screenReaderSpan = cartCountBubble.querySelector('span.visually-hidden');
                if (screenReaderSpan) {
                    screenReaderSpan.textContent = cartData.item_count + ' items';
                }
            }
            
            // Update other cart count elements
            var cartCounts = document.querySelectorAll('[data-cart-count], .cart-count, .cart__count, #cart-count');
            cartCounts.forEach(function(element) {
                element.textContent = cartData.item_count;
            });
            
            // Update cart icon text (common in Dawn theme)
            var cartIconText = document.querySelector('.cart-icon-text');
            if (cartIconText) {
                cartIconText.textContent = cartData.item_count;
            }
            
            // Trigger cart update event
            window.dispatchEvent(new CustomEvent('cart:updated', { 
                detail: { itemCount: cartData.item_count } 
            }));
        })
        .catch(function(error) {
            console.error('Error updating cart count:', error);
        });
}

function openSwatchesCartDrawer() {
    var cartDrawer = document.querySelector('cart-drawer');
    var cartNotification = document.querySelector('cart-notification');
    
    if (cartDrawer && typeof cartDrawer.open === 'function') {
        cartDrawer.open();
    } else if (cartNotification && typeof cartNotification.open === 'function') {
        cartNotification.open();
    }
}

function addSwatchesToCart(blockId) {
    var selectedSwatches = document.querySelectorAll('#mt-swatches-grid-' + blockId + ' .mt-swatch-item.selected');
    
    if (selectedSwatches.length === 0) {
        return;
    }

    var items = [];
    selectedSwatches.forEach(function(swatch) {
        var variantId = swatch.dataset.variantId;
        if (variantId) {
            items.push({
                id: parseInt(variantId, 10),
                quantity: 1
            });
        }
    });

    if (items.length === 0) {
        return;
    }

    // Disable button during add to cart
    var addToCartBtn = document.querySelector('#mt-swatches-modal-' + blockId + ' .mt-swatches-add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.disabled = true;
        addToCartBtn.textContent = 'Adding...';
    }

    // Get cart elements (Dawn style)
    var cartDrawer = document.querySelector('cart-drawer');
    var cartNotification = document.querySelector('cart-notification');
    
    // Build request config with sections for cart updates (Dawn style)
    var config = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ items: items })
    };
    
    // Add sections for cart updates (Dawn style)
    if (cartNotification) {
        var sections = ['cart-notification-product', 'cart-notification-button', 'cart-icon-bubble'];
        config.body = JSON.stringify({
            items: items,
            sections: sections,
            sections_url: window.location.pathname,
        });
    } else if (cartDrawer) {
        // Add cart-icon-bubble for count updates and cart-drawer for content
        config.body = JSON.stringify({
            items: items,
            sections: ['cart-icon-bubble', 'cart-drawer'],
            sections_url: window.location.pathname,
        });
    }
    
    // Add items to cart
    fetch('/cart/add.js', config)
    .then(function(response) {
        if (!response.ok) {
            throw new Error('Failed to add to cart');
        }
        return response.json();
    })
    .then(function(data) {
        // Check if response contains sections data
        if (data.sections) {
            // Update cart icon bubble if present
            if (data.sections['cart-icon-bubble']) {
                var cartIconBubble = document.querySelector('#cart-icon-bubble');
                if (cartIconBubble) {
                    var parser = new DOMParser();
                    var doc = parser.parseFromString(data.sections['cart-icon-bubble'], 'text/html');
                    var newCartIconBubble = doc.querySelector('#cart-icon-bubble');
                    if (newCartIconBubble) {
                        cartIconBubble.outerHTML = newCartIconBubble.outerHTML;
                    }
                }
            }
            
            // Update cart drawer if present
            if (data.sections['cart-drawer'] && cartDrawer) {
                var parser = new DOMParser();
                var doc = parser.parseFromString(data.sections['cart-drawer'], 'text/html');
                var newCartDrawer = doc.querySelector('cart-drawer');
                if (newCartDrawer) {
                    var parent = cartDrawer.parentNode;
                    if (parent) {
                        parent.replaceChild(newCartDrawer, cartDrawer);
                        cartDrawer = newCartDrawer; // Update reference
                    }
                }
            }
        }
        
        // Success - close modal
        closeSwatchesModal(blockId);
        
        // Update cart count
        updateSwatchesCartCount();
        
        // Trigger multiple cart update events for different Shopify themes
        document.dispatchEvent(new CustomEvent('cart:updated'));
        document.dispatchEvent(new CustomEvent('cart:refresh'));
        document.dispatchEvent(new CustomEvent('cart:change'));
        
        // Trigger Shopify's standard cart events
        if (typeof window.theme !== 'undefined' && window.theme.cart) {
            if (typeof window.theme.cart.update === 'function') {
                window.theme.cart.update();
            }
        }
        
        // Try to open cart drawer if it exists
        setTimeout(function() {
            // Update cart drawer reference in case it was replaced
            cartDrawer = document.querySelector('cart-drawer');
            cartNotification = document.querySelector('cart-notification');
            
            if (cartDrawer) {
                // Verify cart has items before opening
                fetch('/cart.js')
                    .then(function(response) {
                        return response.json();
                    })
                    .then(function(cartData) {
                        // Check if cart has items
                        if (cartData.item_count === 0) {
                            // Wait a bit more and retry
                            setTimeout(function() {
                                openSwatchesCartDrawer();
                            }, 500);
                            return;
                        }
                        
                        // Force refresh the entire cart drawer by fetching the section
                        return fetch((window.routes && window.routes.cart_url ? window.routes.cart_url : '/cart') + '?section_id=cart-drawer');
                    })
                    .then(function(response) {
                        if (!response) return;
                        return response.text();
                    })
                    .then(function(responseText) {
                        if (!responseText) return;
                        
                        var parser = new DOMParser();
                        var html = parser.parseFromString(responseText, 'text/html');
                        var newCartDrawer = html.querySelector('cart-drawer');
                        if (newCartDrawer) {
                            // Replace the entire cart drawer element to avoid DOM issues
                            var parent = cartDrawer.parentNode;
                            if (parent) {
                                parent.replaceChild(newCartDrawer, cartDrawer);
                                
                                // Wait a moment for the new element to be fully initialized
                                setTimeout(function() {
                                    // Now open the new cart drawer
                                    if (typeof newCartDrawer.open === 'function') {
                                        newCartDrawer.open();
                                    }
                                }, 100);
                            }
                        } else {
                            // Fallback: just open the existing drawer
                            if (typeof cartDrawer.open === 'function') {
                                cartDrawer.open();
                            }
                        }
                    })
                    .catch(function(error) {
                        // Even if update fails, try to open the drawer
                        if (cartDrawer && typeof cartDrawer.open === 'function') {
                            cartDrawer.open();
                        }
                    });
            } else if (cartNotification && typeof cartNotification.open === 'function') {
                cartNotification.open();
            } else {
                // Fallback: try to find and click cart drawer trigger
                var cartDrawerTriggers = [
                    '[data-cart-drawer-toggle]',
                    '.cart-drawer-toggle',
                    '.cart-icon',
                    '[data-cart-icon]',
                    '.header__cart',
                    '#cart-icon-bubble'
                ];
                
                var cartDrawerTrigger = null;
                for (var i = 0; i < cartDrawerTriggers.length; i++) {
                    cartDrawerTrigger = document.querySelector(cartDrawerTriggers[i]);
                    if (cartDrawerTrigger) {
                        break;
                    }
                }
                
                if (cartDrawerTrigger) {
                    cartDrawerTrigger.click();
                }
            }
        }, 300);
       
    })
    .catch(function(error) {
        console.error('Error adding to cart:', error);
        alert('Failed to add swatches to cart. Please try again.');
        
        // Re-enable button
        if (addToCartBtn) {
            addToCartBtn.disabled = false;
            addToCartBtn.textContent = 'Add Swatches To Cart';
        }
    });
}

// Initialize swatches modal event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Order Swatches button click
    var orderSwatchesBtns = document.querySelectorAll('.mt-order-swatches-btn');
    orderSwatchesBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            var blockId = btn.dataset.blockId;
            if (blockId) {
                openSwatchesModal(blockId);
            }
        });
    });

    // Close button
    var swatchesCloseBtns = document.querySelectorAll('.mt-swatches-modal-close');
    swatchesCloseBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var modal = btn.closest('.mt-swatches-modal');
            if (modal) {
                var blockId = modal.id.replace('mt-swatches-modal-', '');
                closeSwatchesModal(blockId);
            }
        });
    });

    // Backdrop click to close
    var swatchesModals = document.querySelectorAll('.mt-swatches-modal');
    swatchesModals.forEach(function(modal) {
        // 点击 backdrop 关闭
        var backdrop = modal.querySelector('.mt-swatches-modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', function() {
                var blockId = modal.id.replace('mt-swatches-modal-', '');
                closeSwatchesModal(blockId);
            });
        }
        // 点击 modal 容器（但不是内容区域）也关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                var blockId = modal.id.replace('mt-swatches-modal-', '');
                closeSwatchesModal(blockId);
            }
        });
    });

    // Add to cart button
    var addToCartBtns = document.querySelectorAll('.mt-swatches-add-to-cart-btn');
    addToCartBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var modal = btn.closest('.mt-swatches-modal');
            if (modal) {
                var blockId = modal.id.replace('mt-swatches-modal-', '');
                addSwatchesToCart(blockId);
            }
        });
    });
});

// Product Upgrades Functions
function openProductUpgradesModal(blockId) {
    var modal = document.getElementById('mt-product-upgrades-modal-' + blockId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        // 更新选中状态
        updateUpgradesSelection(blockId);
    }
}

function closeProductUpgradesModal(blockId) {
    var modal = document.getElementById('mt-product-upgrades-modal-' + blockId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        // 更新已添加列表显示
        updateAddedUpgradesList(blockId);
    }
}

function updateUpgradesSelection(blockId) {
    var selectedProductIds = getSelectedUpgrades(blockId);
    var upgradeItems = document.querySelectorAll('#mt-upgrades-grid-' + blockId + ' .mt-product-upgrade-item');
    
    upgradeItems.forEach(function(item) {
        var productId = item.dataset.productId;
        var isSelected = selectedProductIds.indexOf(productId) !== -1;
        
        if (isSelected) {
            item.classList.add('selected');
            var badge = item.querySelector('.mt-product-upgrade-added-badge');
            if (badge) {
                badge.style.display = 'block';
            }
        } else {
            item.classList.remove('selected');
            var badge = item.querySelector('.mt-product-upgrade-added-badge');
            if (badge) {
                badge.style.display = 'none';
            }
        }
    });
}

function toggleUpgradeSelection(blockId, productId) {
    var selectedProductIds = getSelectedUpgrades(blockId);
    var index = selectedProductIds.indexOf(productId);
    
    if (index === -1) {
        // 添加
        selectedProductIds.push(productId);
        // 显示added!动画
        showAddedBadge(blockId, productId);
    } else {
        // 移除
        selectedProductIds.splice(index, 1);
    }
    
    saveSelectedUpgrades(blockId, selectedProductIds);
    updateUpgradesSelection(blockId);
}

function showAddedBadge(blockId, productId) {
    var item = document.querySelector('#mt-upgrades-grid-' + blockId + ' .mt-product-upgrade-item[data-product-id="' + productId + '"]');
    if (item) {
        var badge = item.querySelector('.mt-product-upgrade-added-badge');
        if (badge) {
            badge.style.display = 'block';
            badge.classList.add('show-animation');
            setTimeout(function() {
                badge.classList.remove('show-animation');
            }, 500);
        }
    }
}

function getSelectedUpgrades(blockId) {
    var storageKey = 'mt_upgrades_' + blockId;
    var stored = localStorage.getItem(storageKey);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            return [];
        }
    }
    return [];
}

function saveSelectedUpgrades(blockId, productIds) {
    var storageKey = 'mt_upgrades_' + blockId;
    localStorage.setItem(storageKey, JSON.stringify(productIds));
}

function updateAddedUpgradesList(blockId) {
    var selectedProductIds = getSelectedUpgrades(blockId);
    var addedList = document.getElementById('mt-upgrades-added-' + blockId);
    var addedItems = document.getElementById('mt-upgrades-added-items-' + blockId);
    var button = document.querySelector('.mt-product-upgrades-button[data-block-id="' + blockId + '"]');
    
    if (selectedProductIds.length === 0) {
        // 没有选中，显示按钮
        if (addedList) addedList.style.display = 'none';
        if (button) button.style.display = 'flex';
    } else {
        // 有选中，显示列表
        if (addedList) addedList.style.display = 'block';
        if (button) button.style.display = 'none';
        
        // 生成已添加产品列表
        if (addedItems) {
            addedItems.innerHTML = '';
            selectedProductIds.forEach(function(productId) {
                var upgradeItem = document.querySelector('#mt-upgrades-grid-' + blockId + ' .mt-product-upgrade-item[data-product-id="' + productId + '"]');
                if (upgradeItem) {
                    var clone = upgradeItem.cloneNode(true);
                    clone.classList.add('added-item');
                    clone.classList.remove('selected');
                    
                    // 添加Remove链接
                    var removeBtn = document.createElement('a');
                    removeBtn.href = '#';
                    removeBtn.className = 'mt-product-upgrade-remove';
                    removeBtn.textContent = 'Remove';
                    removeBtn.onclick = function(e) {
                        e.preventDefault();
                        toggleUpgradeSelection(blockId, productId);
                        updateAddedUpgradesList(blockId);
                        return false;
                    };
                    
                    var infoDiv = clone.querySelector('.mt-product-upgrade-info');
                    if (infoDiv) {
                        infoDiv.appendChild(removeBtn);
                    }
                    
                    // 移除badge
                    var badge = clone.querySelector('.mt-product-upgrade-added-badge');
                    if (badge) {
                        badge.style.display = 'none';
                    }
                    
                    addedItems.appendChild(clone);
                }
            });
        }
    }
}

function getSelectedUpgradeProducts(blockId) {
    var selectedProductIds = getSelectedUpgrades(blockId);
    var products = [];
    
    selectedProductIds.forEach(function(productId) {
        var item = document.querySelector('#mt-upgrades-grid-' + blockId + ' .mt-product-upgrade-item[data-product-id="' + productId + '"]');
        if (item) {
            var variantId = item.dataset.variantId;
            if (variantId) {
                products.push({
                    id: parseInt(variantId, 10),
                    quantity: 1
                });
            }
        }
    });
    
    return products;
}

// Initialize product upgrades event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Open modal button
    var upgradeButtons = document.querySelectorAll('.mt-product-upgrades-button');
    upgradeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.blockId;
            if (blockId) {
                openProductUpgradesModal(blockId);
            }
        });
    });
    
    // Edit link
    var editLinks = document.querySelectorAll('.mt-product-upgrades-edit-link');
    editLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var blockId = link.dataset.blockId;
            if (blockId) {
                openProductUpgradesModal(blockId);
            }
        });
    });
    
    // Close button
    var closeButtons = document.querySelectorAll('.mt-product-upgrades-modal-close');
    closeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.blockId;
            if (blockId) {
                closeProductUpgradesModal(blockId);
            }
        });
    });
    
    // Backdrop click to close
    var modals = document.querySelectorAll('.mt-product-upgrades-modal');
    modals.forEach(function(modal) {
        // 点击 backdrop 关闭
        var backdrop = modal.querySelector('.mt-product-upgrades-modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', function() {
                var blockId = modal.id.replace('mt-product-upgrades-modal-', '');
                closeProductUpgradesModal(blockId);
            });
        }
        // 点击 modal 容器（但不是内容区域）也关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                var blockId = modal.id.replace('mt-product-upgrades-modal-', '');
                closeProductUpgradesModal(blockId);
            }
        });
    });
    
    // Upgrade item click - 使用事件委托，因为产品是动态加载的
    document.addEventListener('click', function(e) {
        var upgradeItem = e.target.closest('.mt-product-upgrade-item');
        if (upgradeItem && !upgradeItem.classList.contains('added-item')) {
            var section = upgradeItem.closest('.mt-product-upgrades-section');
            if (section) {
                var blockId = section.dataset.blockId;
                var productId = upgradeItem.dataset.productId;
                if (blockId && productId) {
                    toggleUpgradeSelection(blockId, productId);
                }
            }
        }
    });
    
    // Initialize added list display
    var upgradeSections = document.querySelectorAll('.mt-product-upgrades-section');
    upgradeSections.forEach(function(section) {
        var blockId = section.dataset.blockId;
        if (blockId) {
            updateAddedUpgradesList(blockId);
        }
    });
    
    // ESC key to close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            var activeModal = document.querySelector('.mt-product-upgrades-modal[style*="display: flex"]');
            if (activeModal) {
                var blockId = activeModal.id.replace('mt-product-upgrades-modal-', '');
                closeProductUpgradesModal(blockId);
            }
        }
    });
});

// Single Product Upgrade Functions (单选版本)
function openSingleProductUpgradeModal(blockId) {
    var modal = document.getElementById('mt-single-product-upgrade-modal-' + blockId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        // 更新选中状态
        updateSingleUpgradeSelection(blockId);
    }
}

function closeSingleProductUpgradeModal(blockId) {
    var modal = document.getElementById('mt-single-product-upgrade-modal-' + blockId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        // 更新已添加列表显示
        updateSingleUpgradeAdded(blockId);
    }
}

function updateSingleUpgradeSelection(blockId) {
    var selectedProductId = getSelectedSingleUpgrade(blockId);
    var upgradeItems = document.querySelectorAll('#mt-single-upgrade-grid-' + blockId + ' .mt-single-product-upgrade-item');
    
    upgradeItems.forEach(function(item) {
        var productId = item.dataset.productId;
        var isSelected = selectedProductId === productId;
        
        if (isSelected) {
            item.classList.add('selected');
            var badge = item.querySelector('.mt-single-product-upgrade-added-badge');
            if (badge) {
                badge.style.display = 'block';
            }
        } else {
            item.classList.remove('selected');
            var badge = item.querySelector('.mt-single-product-upgrade-added-badge');
            if (badge) {
                badge.style.display = 'none';
            }
        }
    });
}

function toggleSingleUpgradeSelection(blockId, productId) {
    var currentSelected = getSelectedSingleUpgrade(blockId);
    
    if (currentSelected === productId) {
        // 如果点击的是已选中的，则取消选择
        saveSelectedSingleUpgrade(blockId, null);
    } else {
        // 选择新产品（单选，所以直接替换）
        saveSelectedSingleUpgrade(blockId, productId);
        // 显示added!动画
        showSingleAddedBadge(blockId, productId);
    }
    
    updateSingleUpgradeSelection(blockId);
}

function showSingleAddedBadge(blockId, productId) {
    var item = document.querySelector('#mt-single-upgrade-grid-' + blockId + ' .mt-single-product-upgrade-item[data-product-id="' + productId + '"]');
    if (item) {
        var badge = item.querySelector('.mt-single-product-upgrade-added-badge');
        if (badge) {
            badge.style.display = 'block';
            badge.classList.add('show-animation');
            setTimeout(function() {
                badge.classList.remove('show-animation');
            }, 500);
        }
    }
}

function getSelectedSingleUpgrade(blockId) {
    var storageKey = 'mt_single_upgrade_' + blockId;
    var stored = localStorage.getItem(storageKey);
    if (stored) {
        try {
            return stored;
        } catch (e) {
            return null;
        }
    }
    return null;
}

function saveSelectedSingleUpgrade(blockId, productId) {
    var storageKey = 'mt_single_upgrade_' + blockId;
    if (productId) {
        localStorage.setItem(storageKey, productId);
    } else {
        localStorage.removeItem(storageKey);
    }
}

function updateSingleUpgradeAdded(blockId) {
    var selectedProductId = getSelectedSingleUpgrade(blockId);
    var addedContainer = document.getElementById('mt-single-upgrade-added-' + blockId);
    var addedItem = document.getElementById('mt-single-upgrade-added-item-' + blockId);
    var button = document.querySelector('.mt-single-product-upgrade-button[data-block-id="' + blockId + '"]');
    
    if (!selectedProductId) {
        // 没有选中，显示按钮
        if (addedContainer) addedContainer.style.display = 'none';
        if (button) button.style.display = 'flex';
    } else {
        // 有选中，显示已添加产品
        if (addedContainer) addedContainer.style.display = 'block';
        if (button) button.style.display = 'none';
        
        // 生成已添加产品
        if (addedItem) {
            var upgradeItem = document.querySelector('#mt-single-upgrade-grid-' + blockId + ' .mt-single-product-upgrade-item[data-product-id="' + selectedProductId + '"]');
            if (upgradeItem) {
                var clone = upgradeItem.cloneNode(true);
                clone.classList.add('added-item');
                clone.classList.remove('selected');
                
                // 添加Remove链接
                var removeBtn = document.createElement('a');
                removeBtn.href = '#';
                removeBtn.className = 'mt-single-product-upgrade-remove';
                removeBtn.textContent = 'Remove';
                removeBtn.onclick = function(e) {
                    e.preventDefault();
                    toggleSingleUpgradeSelection(blockId, selectedProductId);
                    updateSingleUpgradeAdded(blockId);
                    return false;
                };
                
                var infoDiv = clone.querySelector('.mt-single-product-upgrade-info');
                if (infoDiv) {
                    infoDiv.appendChild(removeBtn);
                }
                
                // 移除badge
                var badge = clone.querySelector('.mt-single-product-upgrade-added-badge');
                if (badge) {
                    badge.style.display = 'none';
                }
                
                addedItem.innerHTML = '';
                addedItem.appendChild(clone);
            }
        }
    }
}

function getSelectedSingleUpgradeProduct(blockId) {
    var selectedProductId = getSelectedSingleUpgrade(blockId);
    if (!selectedProductId) {
        return null;
    }
    
    var item = document.querySelector('#mt-single-upgrade-grid-' + blockId + ' .mt-single-product-upgrade-item[data-product-id="' + selectedProductId + '"]');
    if (item) {
        var variantId = item.dataset.variantId;
        if (variantId) {
            return {
                id: parseInt(variantId, 10),
                quantity: 1
            };
        }
    }
    return null;
}

// Initialize single product upgrade event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Open modal button
    var upgradeButtons = document.querySelectorAll('.mt-single-product-upgrade-button');
    upgradeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.blockId;
            if (blockId) {
                openSingleProductUpgradeModal(blockId);
            }
        });
    });
    
    // Edit link
    var editLinks = document.querySelectorAll('.mt-single-product-upgrade-edit-link');
    editLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var blockId = link.dataset.blockId;
            if (blockId) {
                openSingleProductUpgradeModal(blockId);
            }
        });
    });
    
    // Close button
    var closeButtons = document.querySelectorAll('.mt-single-product-upgrade-modal-close');
    closeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.blockId;
            if (blockId) {
                closeSingleProductUpgradeModal(blockId);
            }
        });
    });
    
    // Backdrop click to close
    var modals = document.querySelectorAll('.mt-single-product-upgrade-modal');
    modals.forEach(function(modal) {
        // 点击 backdrop 关闭
        var backdrop = modal.querySelector('.mt-single-product-upgrade-modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', function() {
                var blockId = modal.id.replace('mt-single-product-upgrade-modal-', '');
                closeSingleProductUpgradeModal(blockId);
            });
        }
        // 点击 modal 容器（但不是内容区域）也关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                var blockId = modal.id.replace('mt-single-product-upgrade-modal-', '');
                closeSingleProductUpgradeModal(blockId);
            }
        });
    });
    
    // Upgrade item click - 使用事件委托，因为产品是动态加载的
    document.addEventListener('click', function(e) {
        var upgradeItem = e.target.closest('.mt-single-product-upgrade-item');
        if (upgradeItem && !upgradeItem.classList.contains('added-item')) {
            var section = upgradeItem.closest('.mt-single-product-upgrade-section');
            if (section) {
                var blockId = section.dataset.blockId;
                var productId = upgradeItem.dataset.productId;
                if (blockId && productId) {
                    toggleSingleUpgradeSelection(blockId, productId);
                }
            }
        }
    });
    
    // Initialize added display
    var upgradeSections = document.querySelectorAll('.mt-single-product-upgrade-section');
    upgradeSections.forEach(function(section) {
        var blockId = section.dataset.blockId;
        if (blockId) {
            updateSingleUpgradeAdded(blockId);
        }
    });
    
    // ESC key to close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            var activeModal = document.querySelector('.mt-single-product-upgrade-modal[style*="display: flex"]');
            if (activeModal) {
                var blockId = activeModal.id.replace('mt-single-product-upgrade-modal-', '');
                closeSingleProductUpgradeModal(blockId);
            }
        }
    });
});

// 获取所有选中的升级产品（包括多选和单选）
function getAllSelectedUpgradeProducts() {
    var allProducts = [];
    
    // 获取所有 product_upgrades（多选）block 的选中产品
    var upgradeSections = document.querySelectorAll('.mt-product-upgrades-section');
    upgradeSections.forEach(function(section) {
        var blockId = section.dataset.blockId;
        if (blockId) {
            var products = getSelectedUpgradeProducts(blockId);
            if (products && products.length > 0) {
                allProducts = allProducts.concat(products);
            }
        }
    });
    
    // 获取所有 single_product_upgrade（单选）block 的选中产品
    var singleUpgradeSections = document.querySelectorAll('.mt-single-product-upgrade-section');
    singleUpgradeSections.forEach(function(section) {
        var blockId = section.dataset.blockId;
        if (blockId) {
            var product = getSelectedSingleUpgradeProduct(blockId);
            if (product) {
                allProducts.push(product);
            }
        }
    });
    
    return allProducts;
}

// 合并相同 variant ID 的产品数量
function mergeUpgradeProducts(products) {
    var merged = {};
    
    products.forEach(function(product) {
        var id = product.id;
        if (merged[id]) {
            merged[id].quantity += product.quantity;
        } else {
            merged[id] = {
                id: id,
                quantity: product.quantity
            };
        }
    });
    
    return Object.values(merged);
}

// 拦截表单提交，统一用 Ajax 加入购物车（带或不带升级产品），避免跳转到 /cart
document.addEventListener('DOMContentLoaded', function() {
    var productForm = document.querySelector('form[data-type="add-to-cart-form"]');
    
    if (productForm) {
        // 使用 capture 阶段来确保我们的处理程序先执行
        productForm.addEventListener('submit', function(e) {
            // 始终阻止浏览器默认提交（否则会跳转到 /cart）
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();

            var selectedUpgrades = getAllSelectedUpgradeProducts();
            
            console.log('Form submit intercepted. Selected upgrades:', selectedUpgrades);
            
            // 获取主产品信息（无论是否有升级产品都需要）
            var variantIdInput = productForm.querySelector('input[name="id"]');
            var quantityInput = productForm.querySelector('input[name="quantity"]');
            
            if (!variantIdInput) {
                console.error('No variant ID found');
                return;
            }
            
            var mainProductId = parseInt(variantIdInput.value, 10);
            var mainQuantity = parseInt(quantityInput ? quantityInput.value : '1', 10);
            
            console.log('Main product ID:', mainProductId, 'Quantity:', mainQuantity);
            
            var allItems = [];
            
            if (selectedUpgrades.length > 0) {
                // 合并升级产品
                var mergedUpgrades = mergeUpgradeProducts(selectedUpgrades);
                console.log('Merged upgrades:', mergedUpgrades);
                
                // 检查主产品是否在升级产品列表中，如果是则合并数量
                var mainProductInUpgrades = false;
                
                mergedUpgrades.forEach(function(product) {
                    if (product.id === mainProductId) {
                        // 主产品也在升级列表中，合并数量
                        console.log('Main product found in upgrades, merging quantities');
                        allItems.push({
                            id: mainProductId,
                            quantity: mainQuantity + product.quantity
                        });
                        mainProductInUpgrades = true;
                    } else {
                        allItems.push(product);
                    }
                });
                
                // 如果主产品不在升级列表中，单独添加
                if (!mainProductInUpgrades) {
                    allItems.unshift({
                        id: mainProductId,
                        quantity: mainQuantity
                    });
                }
            } else {
                // 没有选中任何升级产品，只加入当前页面主商品
                allItems.push({
                    id: mainProductId,
                    quantity: mainQuantity
                });
            }
            
            console.log('Final cart items:', allItems);
            
            // 获取购物车元素
            var cartDrawer = document.querySelector('cart-drawer');
            var cartNotification = document.querySelector('cart-notification');
            
            // 构建请求配置
            var config = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                }
            };
            
            // 添加 sections 用于更新购物车
            var requestBody = {
                items: allItems
            };
            
            if (cartNotification) {
                requestBody.sections = ['cart-notification-product', 'cart-notification-button', 'cart-icon-bubble'];
                requestBody.sections_url = window.location.pathname;
            } else if (cartDrawer) {
                requestBody.sections = ['cart-icon-bubble', 'cart-drawer'];
                requestBody.sections_url = window.location.pathname;
            }
            
            config.body = JSON.stringify(requestBody);
            
            // 禁用提交按钮
            var submitButton = productForm.querySelector('button[type="submit"]');
            var originalButtonText = submitButton ? submitButton.textContent : '';
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Adding...';
            }
            
            // 添加到购物车
            fetch('/cart/add.js', config)
                .then(function(response) {
                    return response.json();
                })
                .then(function(data) {
                    if (data.status) {
                        // 错误处理
                        console.error('Error adding to cart:', data);
                        alert(data.description || data.message || 'Failed to add items to cart');
                        if (submitButton) {
                            submitButton.disabled = false;
                            submitButton.textContent = originalButtonText;
                        }
                    } else {
                        // 成功添加到购物车
                        console.log('Successfully added to cart:', data);
                        
                        // 更新购物车图标和抽屉内容（使用返回的 sections）
                        var updatedCartDrawer = cartDrawer;
                        var updatedCartNotification = cartNotification;
                        
                        if (data.sections) {
                            // 更新购物车图标气泡
                            if (data.sections['cart-icon-bubble']) {
                                var cartIconBubble = document.querySelector('#cart-icon-bubble');
                                if (cartIconBubble) {
                                    var parser = new DOMParser();
                                    var doc = parser.parseFromString(data.sections['cart-icon-bubble'], 'text/html');
                                    var newCartIconBubble = doc.querySelector('#cart-icon-bubble');
                                    if (newCartIconBubble) {
                                        cartIconBubble.outerHTML = newCartIconBubble.outerHTML;
                                    }
                                }
                            }
                            
                            // 更新购物车抽屉 HTML（关键：确保内容是最新的）
                            if (data.sections['cart-drawer'] && cartDrawer) {
                                var parser = new DOMParser();
                                var doc = parser.parseFromString(data.sections['cart-drawer'], 'text/html');
                                var newCartDrawer = doc.querySelector('cart-drawer');
                                if (newCartDrawer) {
                                    var parent = cartDrawer.parentNode;
                                    if (parent) {
                                        parent.replaceChild(newCartDrawer, cartDrawer);
                                        updatedCartDrawer = newCartDrawer; // 更新引用
                                    }
                                }
                            }
                            
                            // 更新购物车通知
                            if (data.sections['cart-notification-product'] && cartNotification) {
                                var parser = new DOMParser();
                                var doc = parser.parseFromString(data.sections['cart-notification-product'], 'text/html');
                                var newCartNotification = doc.querySelector('cart-notification');
                                if (newCartNotification) {
                                    var parent = cartNotification.parentNode;
                                    if (parent) {
                                        parent.replaceChild(newCartNotification, cartNotification);
                                        updatedCartNotification = newCartNotification; // 更新引用
                                    }
                                }
                            }
                        }
                        
                        // 更新购物车图标计数
                        if (window.updateCartIconCount) {
                            window.updateCartIconCount();
                        }
                        
                        // Trigger cart update event
                        document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
                        document.dispatchEvent(new CustomEvent('cart:refresh'));
                        
                        // 打开购物车抽屉或通知 - 使用更新后的引用
                        setTimeout(function() {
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
                        
                        // 恢复按钮状态
                        if (submitButton) {
                            submitButton.disabled = false;
                            submitButton.textContent = originalButtonText;
                        }
                    }
                })
                .catch(function(error) {
                    console.error('Error:', error);
                    alert('Failed to add items to cart. Please try again.');
                    if (submitButton) {
                        submitButton.disabled = false;
                        submitButton.textContent = originalButtonText;
                    }
                });
        });
    }
});

// Discount Code Functions
function openDiscountCodeModal(blockId) {
    var modal = document.getElementById('mt-discount-code-modal-' + blockId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeDiscountCodeModal(blockId) {
    var modal = document.getElementById('mt-discount-code-modal-' + blockId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

function applyDiscountCode(blockId) {
    var input = document.getElementById('discount-code-input-' + blockId);
    var messageDiv = document.getElementById('mt-discount-code-message-' + blockId);
    var submitBtn = document.querySelector('.mt-discount-code-submit-btn[data-discount-id="' + blockId + '"]');
    
    if (!input) {
        return;
    }
    
    var discountCode = input.value.trim();
    
    if (!discountCode) {
        showDiscountMessage(blockId, 'Please enter a discount code', 'error');
        return;
    }
    
    // 禁用按钮
    if (submitBtn) {
        submitBtn.disabled = true;
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Applying...';
        
        // 应用折扣码到购物车 - 使用 Shopify 的折扣码 API
        // Shopify 使用 GET 请求到 /discount/[code]，这会设置 cookie 并重定向
        fetch('/discount/' + encodeURIComponent(discountCode), {
            method: 'GET',
            credentials: 'include', // 重要：包含 cookies
            redirect: 'follow'
        })
        .then(function(response) {
            console.log("response", response);
            
            // 如果返回 404，直接判定为失败
            if (response.status === 404) {
                showDiscountMessage(blockId, 'Invalid discount code', 'error');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
                return;
            }
            
            // 等待一下让 cookie 设置完成，然后验证购物车
            setTimeout(function() {
                // 重新获取购物车数据验证折扣是否真的应用了
                fetch('/cart.js')
                    .then(function(res) {
                        if (!res.ok) {
                            throw new Error('Failed to fetch cart');
                        }
                        return res.json();
                    })
                    .then(function(cart) {
                        console.log('Cart after discount:', cart);
                        
                        // 关键：只有购物车中真的有折扣才认为成功
                        if (cart && cart.total_discount > 0) {
                            // 成功应用折扣码
                            showDiscountMessage(blockId, 'Discount code applied successfully!', 'success');
                            
                            // 触发购物车刷新事件
                            document.dispatchEvent(new CustomEvent('cart:refresh'));
                            document.dispatchEvent(new CustomEvent('cart:change'));
                            
                            // 更新购物车图标数量
                            if (window.updateCartIconCount) {
                                window.updateCartIconCount();
                            }
                            
                            // 调用主题的购物车更新方法（如果存在）
                            if (typeof window.theme !== 'undefined' && window.theme.cart) {
                                if (typeof window.theme.cart.update === 'function') {
                                    window.theme.cart.update();
                                }
                            }
                            
                            // 刷新购物车抽屉
                            var cartDrawer = document.querySelector('cart-drawer');
                            var cartNotification = document.querySelector('cart-notification');
                            
                            if (cartDrawer) {
                                // 方法1: 尝试使用 refresh 方法
                                if (typeof cartDrawer.refresh === 'function') {
                                    cartDrawer.refresh();
                                }
                                
                                // 方法2: 通过获取 section 来刷新整个购物车抽屉
                                var cartUrl = (window.routes && window.routes.cart_url) ? window.routes.cart_url : '/cart';
                                fetch(cartUrl + '?section_id=cart-drawer')
                                    .then(function(res) {
                                        if (!res.ok) return null;
                                        return res.text();
                                    })
                                    .then(function(html) {
                                        if (html) {
                                            var parser = new DOMParser();
                                            var doc = parser.parseFromString(html, 'text/html');
                                            var newCartDrawer = doc.querySelector('cart-drawer');
                                            
                                            if (newCartDrawer) {
                                                // 替换整个购物车抽屉元素
                                                var parent = cartDrawer.parentNode;
                                                if (parent) {
                                                    parent.replaceChild(newCartDrawer, cartDrawer);
                                                }
                                            }
                                        }
                                    })
                                    .catch(function(err) {
                                        console.error('Error refreshing cart drawer:', err);
                                    });
                            } else if (cartNotification) {
                                // 如果有购物车通知组件，也刷新它
                                if (typeof cartNotification.refresh === 'function') {
                                    cartNotification.refresh();
                                }
                            }
                            
                            // 3秒后关闭弹窗
                            // setTimeout(function() {
                            //     closeDiscountCodeModal(blockId);
                            //     input.value = '';
                            // }, 2000);
                        } else {
                            // 购物车中没有折扣，说明折扣码无效或无法应用
                            showDiscountMessage(blockId, 'Invalid discount code or discount cannot be applied to current cart', 'error');
                        }
                        
                        // 恢复按钮
                        if (submitBtn) {
                            submitBtn.disabled = false;
                            submitBtn.textContent = originalText;
                        }
                    })
                    .catch(function(err) {
                        console.error('Error verifying discount:', err);
                        showDiscountMessage(blockId, 'Failed to verify discount code. Please try again.', 'error');
                        
                        // 恢复按钮
                        if (submitBtn) {
                            submitBtn.disabled = false;
                            submitBtn.textContent = originalText;
                        }
                    });
            }, 800); // 增加等待时间确保 cookie 设置完成
        })
        .catch(function(error) {
            console.error('Error applying discount code:-----', error);
            
            // 即使出错，也可能是因为重定向导致的，尝试检查购物车
            setTimeout(function() {
                // 触发购物车刷新事件
                document.dispatchEvent(new CustomEvent('cart:refresh'));
                document.dispatchEvent(new CustomEvent('cart:change'));
                
                fetch('/cart.js')
                    .then(function(res) { return res.json(); })
                    .then(function(cart) {
                        if (cart.total_discount > 0) {
                            // 实际上成功了
                            showDiscountMessage(blockId, 'Discount code applied successfully!', 'success');
                            
                            // 刷新购物车
                            var cartDrawer = document.querySelector('cart-drawer');
                            if (cartDrawer) {
                                var cartUrl = (window.routes && window.routes.cart_url) ? window.routes.cart_url : '/cart';
                                fetch(cartUrl + '?section_id=cart-drawer')
                                    .then(function(res) {
                                        if (!res.ok) return null;
                                        return res.text();
                                    })
                                    .then(function(html) {
                                        if (html) {
                                            var parser = new DOMParser();
                                            var doc = parser.parseFromString(html, 'text/html');
                                            var newCartDrawer = doc.querySelector('cart-drawer');
                                            if (newCartDrawer) {
                                                var parent = cartDrawer.parentNode;
                                                if (parent) {
                                                    parent.replaceChild(newCartDrawer, cartDrawer);
                                                }
                                            }
                                        }
                                    });
                            }
                            
                            setTimeout(function() {
                                closeDiscountCodeModal(blockId);
                                input.value = '';
                            }, 2000);
                        } else {
                            showDiscountMessage(blockId, 'Invalid discount code', 'error');
                        }
                    })
                    .catch(function() {
                        showDiscountMessage(blockId, 'Failed to apply discount code. Please try again.', 'error');
                    });
            }, 500);
            
            // 恢复按钮
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}

function showDiscountMessage(blockId, message, type) {
    var messageDiv = document.getElementById('mt-discount-code-message-' + blockId);
    if (messageDiv) {
        messageDiv.textContent = message;
        messageDiv.className = 'mt-discount-code-message mt-discount-code-message-' + type;
        messageDiv.style.display = 'block';
        
        // // 3秒后隐藏消息
        // setTimeout(function() {
        //     messageDiv.style.display = 'none';
        // }, 3000);
    }
}

// Initialize discount code event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Submit button click
    var submitButtons = document.querySelectorAll('.mt-discount-code-submit-btn');
    submitButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.discountId;
            if (blockId) {
                applyDiscountCode(blockId);
            }
        });
    });
    
    // Enter key in input
    var inputs = document.querySelectorAll('.mt-discount-code-input');
    inputs.forEach(function(input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                var blockId = input.dataset.discountId;
                if (blockId) {
                    applyDiscountCode(blockId);
                }
            }
        });
    });
    
    // Close button
    var closeButtons = document.querySelectorAll('.mt-discount-code-modal-close');
    closeButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            var blockId = button.dataset.discountId;
            if (blockId) {
                closeDiscountCodeModal(blockId);
            }
        });
    });
    
    // Backdrop click to close
    var modals = document.querySelectorAll('.mt-discount-code-modal');
    modals.forEach(function(modal) {
        // 点击 backdrop 关闭
        var backdrop = modal.querySelector('.mt-discount-code-modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', function() {
                var blockId = modal.id.replace('mt-discount-code-modal-', '');
                closeDiscountCodeModal(blockId);
            });
        }
        // 点击 modal 容器（但不是内容区域）也关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                var blockId = modal.id.replace('mt-discount-code-modal-', '');
                closeDiscountCodeModal(blockId);
            }
        });
    });
    
    // ESC key to close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            var activeModal = document.querySelector('.mt-discount-code-modal[style*="display: flex"]');
            if (activeModal) {
                var blockId = activeModal.id.replace('mt-discount-code-modal-', '');
                closeDiscountCodeModal(blockId);
            }
        }
    });
});