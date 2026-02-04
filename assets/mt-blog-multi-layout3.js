
  // 轮播图初始化函数
    function initMtBlogMultiLayout3(container) {
     const wrapper = container.querySelector('[data-mt-blog-multi-layout3-wrapper]');
     let slides = container.querySelectorAll('[data-mt-blog-multi-layout3-slide]');
     // 获取所有按钮（桌面端和移动端）
     const prevButtons = container.querySelectorAll('.mt-blog-multi-layout3__button--prev');
     const nextButtons = container.querySelectorAll('.mt-blog-multi-layout3__button--next');
     
     let currentIndex = 0;
     let totalSlides = slides.length;
     let isDragging = false;
     let startX = 0;
     let currentX = 0;
     let translateX = 0;
     
     // 性能优化相关变量
     let rafId = null;
     let isTransitioning = false;
     let lastUpdateTime = 0;
     const UPDATE_THROTTLE = 16; // 约60fps
     
     // 触摸手势方向检测变量
     let isHorizontalSwipe = false;
     let isVerticalSwipe = false;
     
     // PC端最后一屏右侧对齐模式
     const pcRightGapMode = container.getAttribute('data-pc-right-gap-mode') || 'equal_left_gap';

     if (totalSlides <= 1) {
       return;
     }

     // 更新变换
     function updateTransform() {
       if (rafId) {
         cancelAnimationFrame(rafId);
       }
       rafId = requestAnimationFrame(() => {
         wrapper.style.transform = `translate3d(${translateX}px, 0, 0)`;
         rafId = null;
       });
     }
     
     // 节流更新函数
     function throttledUpdateTransform() {
       const now = Date.now();
       if (now - lastUpdateTime >= UPDATE_THROTTLE) {
         updateTransform();
         lastUpdateTime = now;
       }
     }

     // 计算容器能显示多少个轮播项目
     function getVisibleSlidesCount() {
       const containerRect = container.getBoundingClientRect();
       const containerVisibleWidth = containerRect.width;
       const metrics = getSlideMetrics();
       const slideTotalWidth = metrics.totalWidth;
       const visibleCount = Math.floor(containerVisibleWidth / slideTotalWidth);
       return Math.max(visibleCount, 1);
     }

     // 计算最大可滑动到的索引
     function getMaxSlideIndex() {
       const clampedVisible = Math.min(Math.max(getVisibleSlidesCount(), 1), Math.max(totalSlides - 1, 1));
       const computed = totalSlides - clampedVisible;
       return computed > 0 ? computed : 1;
     }

     // 获取轮播项尺寸信息
     function getSlideMetrics() {
       const firstSlide = slides[0];
       if (!firstSlide) {
         return { width: 0, marginRight: 0, totalWidth: 0 };
       }
       const style = window.getComputedStyle(firstSlide);
       const width = firstSlide.offsetWidth;
       const marginRight = parseFloat(style.marginRight || '0');
       const totalWidth = width + marginRight;
       return { width, marginRight, totalWidth };
     }

     // 计算单个轮播项目的总宽度（包括间距）
     function getSlideTotalWidth() {
       return getSlideMetrics().totalWidth;
     }

     // 计算移动端允许的最小 translateX（负值）
     function getMobileMaxNegativeTranslate() {
       const lastSlide = slides[totalSlides - 1];
       if (!lastSlide) return 0;
       const lastRightNoMr = lastSlide.offsetLeft + lastSlide.offsetWidth;
       const containerWidth = container.offsetWidth;
       const maxNegative = -(lastRightNoMr - containerWidth + 15);
       return isFinite(maxNegative) ? maxNegative : 0;
     }

     // 更新按钮状态
     function updateButtons() {
       const maxIndex = getMaxSlideIndex();
       // 更新所有prev按钮
       prevButtons.forEach(button => {
         button.disabled = currentIndex === 0;
       });
       // 更新所有next按钮
       nextButtons.forEach(button => {
         button.disabled = currentIndex >= maxIndex;
       });
     }

     // 跳转到指定幻灯片
     function goToSlide(index) {
       if (isTransitioning) {
         return;
       }
       
       isTransitioning = true;
       const maxIndex = getMaxSlideIndex();
       currentIndex = Math.max(0, Math.min(index, maxIndex));
       
       const slideTotalWidth = getSlideTotalWidth();
       
       // 根据设备类型计算正确的 translateX 值
       if (window.innerWidth <= 768) {
         // 移动端
         if (currentIndex === maxIndex && maxIndex > 0) {
           // 最后一屏的特殊处理
           const lastSlide = slides[totalSlides - 1];
           const lastRightNoMr = lastSlide.offsetLeft + lastSlide.offsetWidth;
           const containerWidth = container.offsetWidth;
           translateX = -(lastRightNoMr - containerWidth + 15);
         } else {
           translateX = -(currentIndex * slideTotalWidth);
         }
       } else {
         // PC端
         if (currentIndex === maxIndex && maxIndex > 0) {
           // 最后一张：按 pcRightGapMode 设置对齐
           const leftGap = parseFloat(getComputedStyle(wrapper).marginLeft) || 0;
           const lastSlide = slides[totalSlides - 1];
           const lastStyle = getComputedStyle(lastSlide);
           const lastMr = parseFloat(lastStyle.marginRight || '0');
           const lastRightWithMr = lastSlide.offsetLeft + lastSlide.offsetWidth + lastMr;
           const containerWidth = container.offsetWidth;
           if (pcRightGapMode === 'equal_left_gap') {
             translateX = containerWidth - 2 * leftGap - lastRightWithMr;
           } else {
             const rightGap = 20;
             translateX = containerWidth - rightGap - leftGap - lastRightWithMr;
           }
         } else {
           translateX = -(currentIndex * slideTotalWidth);
         }
       }
       
       updateTransform();
       updateButtons();

       // 解除过渡锁
       const unlock = () => {
         if (isTransitioning) {
           isTransitioning = false;
           wrapper.removeEventListener('transitionend', onEnd);
           if (unlockTimer) clearTimeout(unlockTimer);
         }
       };
       const onEnd = (e) => {
         if (e.propertyName === 'transform') {
           unlock();
         }
       };
       wrapper.addEventListener('transitionend', onEnd, { once: true });
       const unlockTimer = setTimeout(unlock, 400);
     }

     // 上一张
     function prev() {
       if (currentIndex > 0) {
         goToSlide(currentIndex - 1);
       }
     }

     // 下一张
     function next() {
       const maxIndex = getMaxSlideIndex();
       if (currentIndex < maxIndex) {
         goToSlide(currentIndex + 1);
       }
     }

     // 触摸开始
     function handleTouchStart(e) {
       const touch = e.touches[0];
       isDragging = true;
       startX = touch.clientX;
       currentX = startX;
       wrapper.style.transition = 'none';
       
       isHorizontalSwipe = false;
       isVerticalSwipe = false;
       
       if (rafId) {
         cancelAnimationFrame(rafId);
         rafId = null;
       }
     }

     // 触摸移动
     function handleTouchMove(e) {
       if (!isDragging) return;
       
       const touch = e.touches[0];
       currentX = touch.clientX;
       
       const deltaX = currentX - startX;
       const deltaY = touch.clientY - e.touches[0].clientY;
       const absDeltaX = Math.abs(deltaX);
       const absDeltaY = Math.abs(deltaY);
       
       // 方向检测
       if (!isHorizontalSwipe && !isVerticalSwipe) {
         const directionThreshold = 10;
         if (absDeltaX > directionThreshold || absDeltaY > directionThreshold) {
           if (absDeltaX > absDeltaY) {
             isHorizontalSwipe = true;
           } else {
             isVerticalSwipe = true;
           }
         }
       }
       
       // 如果是垂直滑动，不阻止默认行为，允许页面滚动
       if (isVerticalSwipe) {
         isDragging = false;
         wrapper.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
         return;
       }

       // 如果是水平滑动，阻止默认行为并处理轮播
       if (isHorizontalSwipe) {
         e.preventDefault();
         e.stopPropagation();
         
         const slideTotalWidth = getSlideTotalWidth();
         translateX = -(currentIndex * slideTotalWidth) + deltaX;
         
         // 约束拖拽范围
         const minTranslate = getMobileMaxNegativeTranslate();
         if (translateX < minTranslate) translateX = minTranslate;
         if (translateX > 0) translateX = 0;
         
         throttledUpdateTransform();
       }
     }

     // 触摸结束
     function handleTouchEnd(e) {
       if (!isDragging) return;
       
       isDragging = false;
       wrapper.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

       // 如果是垂直滑动，不处理轮播逻辑
       if (isVerticalSwipe) {
         return;
       }

       // 只有水平滑动才处理轮播逻辑
       if (isHorizontalSwipe) {
         const diff = currentX - startX;
         const threshold = 50;

         if (Math.abs(diff) > threshold) {
           if (diff > 0) {
             // 向左滑动
             if (currentIndex > 0) {
               prev();
             } else {
               updateTransform();
               updateButtons();
             }
           } else {
             // 向右滑动
             const maxIndex = getMaxSlideIndex();
             if (currentIndex < maxIndex) {
               next();
             } else {
               updateTransform();
               updateButtons();
             }
           }
         } else {
           // 滑动距离不够，回到当前位置
           updateTransform();
           updateButtons();
         }
       } else {
         // 如果没有明确的滑动方向，回到当前位置
         updateTransform();
         updateButtons();
       }
     }

     // 触摸取消处理
     function handleTouchCancel(e) {
       if (!isDragging) return;
       isDragging = false;
       wrapper.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
       updateTransform();
       updateButtons();
     }

     // 防抖函数
     function debounce(func, wait) {
       let timeout;
       return function executedFunction(...args) {
         const later = () => {
           clearTimeout(timeout);
           func(...args);
         };
         clearTimeout(timeout);
         timeout = setTimeout(later, wait);
       };
     }

     // 窗口大小改变
     function handleResize() {
       goToSlide(currentIndex);
     }
     
     const debouncedHandleResize = debounce(handleResize, 250);

     // 绑定事件
     function bindEvents() {
       // 为所有prev按钮绑定事件
       prevButtons.forEach(button => {
         button.addEventListener('click', (e) => {
           e.preventDefault();
           prev();
         });
       });
       // 为所有next按钮绑定事件
       nextButtons.forEach(button => {
         button.addEventListener('click', (e) => {
           e.preventDefault();
           next();
         });
       });

       // 触摸事件
       wrapper.addEventListener('touchstart', handleTouchStart, { passive: false });
       wrapper.addEventListener('touchmove', handleTouchMove, { passive: false });
       wrapper.addEventListener('touchend', handleTouchEnd, { passive: true });
       wrapper.addEventListener('touchcancel', handleTouchCancel, { passive: true });

       // 窗口大小改变事件
       window.addEventListener('resize', debouncedHandleResize);
     }

     // 初始化
     bindEvents();
     updateButtons();
     updateTransform();
    }

  // 页面加载完成后初始化所有轮播图
  document.addEventListener('DOMContentLoaded', function () {
    const swiperContainers = document.querySelectorAll('[data-section-type="mt-blog-multi-layout3"]');
    swiperContainers.forEach((container) => {
      initMtBlogMultiLayout3(container);
    });
  });

  // 如果页面已经加载完成，立即初始化
  if (document.readyState !== 'loading') {
    const swiperContainers = document.querySelectorAll('[data-section-type="mt-blog-multi-layout3"]');
    swiperContainers.forEach((container) => {
      initMtBlogMultiLayout3(container);
    });
  }
