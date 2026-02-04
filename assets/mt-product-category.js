/**
 * mt-product-category.js
 * 处理产品分类页面的颜色切换功能
 */

(function () {
  'use strict';

  /**
   * 初始化颜色切换功能
   */
  function initColorSwatches(sectionId) {
    var root = document.getElementById('community-collection-series-' + sectionId);
    if (!root) return;

    // 懒加载图片
    var imgs = root.querySelectorAll('img');
    imgs.forEach(function (img) {
      if ('loading' in HTMLImageElement.prototype) {
        img.setAttribute('loading', 'lazy');
      }
    });

    // 获取所有产品卡片
    var productCards = root.querySelectorAll('.community-product-card');
    
    productCards.forEach(function (card) {
      var swatches = card.querySelectorAll('.community-swatch[data-image]');
      var mediaLink = card.querySelector('.community-product-card__media');
      var img = mediaLink ? mediaLink.querySelector('img') : null;
      
      if (!img || swatches.length === 0) return;

      // 保存原始图片URL
      var originalSrc = img.src;
      var originalAlt = img.alt;

      swatches.forEach(function (swatch, index) {
        // 点击切换图片
        swatch.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          
          var newImageSrc = this.getAttribute('data-image');
          var colorName = this.getAttribute('data-color');
          
          if (newImageSrc && img) {
            // 添加淡入淡出效果
            img.style.opacity = '0.5';
            
            setTimeout(function () {
              img.src = newImageSrc;
              if (colorName) {
                img.alt = originalAlt + ' - ' + colorName;
              }
              img.style.opacity = '1';
            }, 150);
            
            // 移除所有色块的激活状态
            swatches.forEach(function (s) {
              s.classList.remove('active');
            });
            
            // 添加当前色块的激活状态
            swatch.classList.add('active');
          }
        });

        // 悬停效果已通过CSS实现,这里可以添加额外的交互
        swatch.style.cursor = 'pointer';

        // 默认激活第一个色块
        if (index === 0) {
          swatch.classList.add('active');
        }
      });
    });
  }

  // 导出初始化函数供Liquid调用
  window.initProductCategorySwatches = initColorSwatches;
})();
