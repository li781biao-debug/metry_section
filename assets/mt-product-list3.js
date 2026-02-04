(function() {
  // 防止重复初始化
  if (window.mtProductCarouselInitialized) {
    return;
  }
  window.mtProductCarouselInitialized = true;

  function initCarousels() {
    const carousels = document.querySelectorAll('[data-carousel]:not([data-initialized])');
    
    carousels.forEach(function(carousel) {
      // 标记为已初始化，防止重复初始化
      carousel.setAttribute('data-initialized', 'true');
      
      const carouselIndex = carousel.getAttribute('data-carousel');
      const sectionId = carousel.getAttribute('data-section-id');
      const sectionContainer = carousel.closest(`.product-grid-section-${sectionId}`);
      
      // 限制选择器在特定的 section 容器内
      const images = carousel.querySelectorAll('.mt-product-card-image');
      const prevBtn = sectionContainer ? sectionContainer.querySelector(`.mt-product-card-nav.prev[data-carousel="${carouselIndex}"]`) : document.querySelector(`.mt-product-card-nav.prev[data-carousel="${carouselIndex}"]`);
      const nextBtn = sectionContainer ? sectionContainer.querySelector(`.mt-product-card-nav.next[data-carousel="${carouselIndex}"]`) : document.querySelector(`.mt-product-card-nav.next[data-carousel="${carouselIndex}"]`);
      const dots = sectionContainer ? sectionContainer.querySelectorAll(`.mt-product-card-dot[data-carousel="${carouselIndex}"]`) : document.querySelectorAll(`.mt-product-card-dot[data-carousel="${carouselIndex}"]`);
      
      if (images.length <= 1) {
        return;
      }
      
      let currentIndex = 0;
      const totalImages = images.length;
      let touchStartX = 0;
      let touchStartY = 0;
      let touchEndX = 0;
      let touchEndY = 0;
      let isDragging = false;
      let startTranslateX = 0;
      let currentTranslateX = 0;
      let isHorizontalSwipe = false; // 方向识别标志
      let directionLocked = false; // 方向锁定标志
      
      function updateCarousel(smooth = true) {
        let translateX = -currentIndex * 100;
        
        // 只有在拖动时才添加额外的偏移
        if (!smooth && isDragging) {
          translateX += currentTranslateX;
        }
        
        if (smooth) {
          carousel.style.transition = 'transform 0.4s ease';
        } else {
          carousel.style.transition = 'none';
        }
        carousel.style.transform = `translateX(${translateX}%)`;
        
        if (prevBtn) {
          prevBtn.disabled = currentIndex === 0;
        }
        if (nextBtn) {
          nextBtn.disabled = currentIndex === totalImages - 1;
        }
        
        // 更新圆点状态
        dots.forEach(function(dot, index) {
          if (index === currentIndex) {
            dot.classList.add('active');
          } else {
            dot.classList.remove('active');
          }
        });
      }
      
      function goToIndex(index) {
        if (index >= 0 && index < totalImages) {
          currentIndex = index;
          updateCarousel();
        }
      }
      
      function goToNext() {
        if (currentIndex < totalImages - 1) {
          currentIndex++;
          updateCarousel();
        }
      }
      
      function goToPrev() {
        if (currentIndex > 0) {
          currentIndex--;
          updateCarousel();
        }
      }
      
      if (nextBtn) {
        nextBtn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          goToNext();
        });
      }
      
      if (prevBtn) {
        prevBtn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          goToPrev();
        });
      }
      
      // 圆点点击事件
      dots.forEach(function(dot, index) {
        dot.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          goToIndex(index);
        });
      });
      
      // 触摸手势方向识别与滚动冲突处理（移动端）
      const carouselWrapper = carousel.closest('.mt-product-card-image-wrapper');
      if (carouselWrapper) {
        // 触摸开始 - Touch Gesture Direction Detection
        carouselWrapper.addEventListener('touchstart', function(e) {
          if (totalImages <= 1) return;
          
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          isDragging = true;
          directionLocked = false; // 重置方向锁定
          isHorizontalSwipe = false; // 重置方向识别
          startTranslateX = -currentIndex * 100;
          carousel.style.transition = 'none';
        }, { passive: true });
        
        // 触摸移动 - Direction Detection & Scroll Conflict Prevention
        carouselWrapper.addEventListener('touchmove', function(e) {
          if (!isDragging || totalImages <= 1) return;
          
          touchEndX = e.touches[0].clientX;
          touchEndY = e.touches[0].clientY;
          
          const deltaX = Math.abs(touchEndX - touchStartX);
          const deltaY = Math.abs(touchEndY - touchStartY);
          
          // 方向检测阈值（10px，避免微小移动误判）
          const directionThreshold = 10;
          
          // 如果方向尚未锁定，进行方向识别
          if (!directionLocked && (deltaX > directionThreshold || deltaY > directionThreshold)) {
            isHorizontalSwipe = deltaX > deltaY;
            directionLocked = true; // 锁定方向，避免后续改变
          }
          
          // 如果是水平滑动，阻止默认滚动行为（Horizontal Swipe Lock）
          if (directionLocked && isHorizontalSwipe) {
            e.preventDefault(); // Prevent Default on Horizontal Swipe
            e.stopPropagation();
            
            const carouselWidth = carouselWrapper.offsetWidth;
            const percentage = ((touchEndX - touchStartX) / carouselWidth) * 100;
            currentTranslateX = percentage;
            
            // 限制滑动范围
            const minTranslate = -(totalImages - 1) * 100;
            const maxTranslate = 0;
            const newTranslate = startTranslateX + currentTranslateX;
            
            if (newTranslate > maxTranslate) {
              currentTranslateX = maxTranslate - startTranslateX;
            } else if (newTranslate < minTranslate) {
              currentTranslateX = minTranslate - startTranslateX;
            }
            
            updateCarousel(false);
          }
          // 如果是垂直滑动，允许页面正常滚动（Allow Vertical Scroll）
          // 不执行任何操作，让浏览器处理默认滚动
        }, { passive: false });
        
        // 触摸结束 - Gesture Completion
        carouselWrapper.addEventListener('touchend', function(e) {
          if (!isDragging || totalImages <= 1) return;
          
          isDragging = false;
          
          // 只有在水平滑动时才处理切换逻辑
          if (directionLocked && isHorizontalSwipe) {
            const carouselWidth = carouselWrapper.offsetWidth;
            const deltaX = touchEndX - touchStartX;
            const threshold = carouselWidth * 0.3; // 30%的滑动距离作为阈值
            
            // 判断滑动方向和距离
            if (Math.abs(deltaX) > threshold) {
              if (deltaX > 0 && currentIndex > 0) {
                // 向右滑动，显示上一张
                goToPrev();
              } else if (deltaX < 0 && currentIndex < totalImages - 1) {
                // 向左滑动，显示下一张
                goToNext();
              } else {
                // 滑动距离不够，回弹到当前图片
                currentTranslateX = 0;
                updateCarousel(true);
              }
            } else {
              // 滑动距离不够，回弹到当前图片
              currentTranslateX = 0;
              updateCarousel(true);
            }
          }
          
          // 重置所有状态
          currentTranslateX = 0;
          touchStartX = 0;
          touchStartY = 0;
          touchEndX = 0;
          touchEndY = 0;
          isHorizontalSwipe = false;
          directionLocked = false;
        }, { passive: true });
        
        // 触摸取消 - Gesture Cancellation
        carouselWrapper.addEventListener('touchcancel', function(e) {
          if (isDragging) {
            isDragging = false;
            currentTranslateX = 0;
            isHorizontalSwipe = false;
            directionLocked = false;
            updateCarousel(true);
          }
        }, { passive: true });
      }
      
      // 初始化
      updateCarousel();
    });
  }

  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCarousels);
  } else {
    initCarousels();
  }

  // 支持动态加载的内容（如 Shopify 的 section 重新加载）
  if (typeof document.addEventListener !== 'undefined') {
    document.addEventListener('shopify:section:load', function(event) {
      // 延迟初始化，确保 DOM 已更新
      setTimeout(initCarousels, 100);
    });
  }
})();

