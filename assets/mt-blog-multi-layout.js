document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.mt-blog-multi-layout').forEach(function (container) {
    var track = container.querySelector('.mt-blog-multi-layout__track');
    var wrapper = container.querySelector('.mt-blog-multi-layout__wrapper');
    var progressContainer = container.querySelector('.mt-blog-multi-layout__progress');
    var progressBar = container.querySelector('.mt-blog-multi-layout__progress-bar');
    var prevBtn = container.querySelector('.mt-blog-multi-layout__arrow--prev');
    var nextBtn = container.querySelector('.mt-blog-multi-layout__arrow--next');
    
    if (!track || !wrapper) return;

    var items = wrapper.querySelectorAll('.mt-blog-multi-layout__item');
    var totalItems = items.length;

    if (totalItems === 0) return;

    // 触摸滑动相关变量
    var isDragging = false;
    var startX = 0;
    var startY = 0;
    var currentX = 0;
    var startScrollLeft = 0;
    var isHorizontalSwipe = false;
    var isVerticalSwipe = false;

    // 计算每次滚动的像素距离
    function getScrollDistance() {
      var isMobile = window.innerWidth <= 749;
      var itemWidth = items[0].offsetWidth;
      var marginRight = isMobile ? 16 : 12;
      // Reveal布局：每次滚动一个item的宽度 + 右侧margin
      return itemWidth + marginRight;
    }

    // 更新进度条和按钮状态
    function updateProgress() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      
      // 如果有进度条，更新进度条
      if (progressBar && progressContainer) {
        if (maxScroll <= 0) {
          progressBar.style.width = '100%';
          progressBar.style.left = '0';
        } else {
          var percent = track.scrollLeft / maxScroll;
          var thumbWidth = (track.clientWidth / track.scrollWidth) * 100;
          progressBar.style.width = thumbWidth + '%';
          progressBar.style.left = percent * (100 - thumbWidth) + '%';
        }
      }
      
      // 更新按钮状态
      if (prevBtn && nextBtn) {
        prevBtn.disabled = track.scrollLeft <= 0;
        nextBtn.disabled = track.scrollLeft >= maxScroll - 1;
      }
    }

    // 进度条点击跳转
    if (progressContainer) {
      progressContainer.addEventListener('click', function(e) {
        var rect = progressContainer.getBoundingClientRect();
        var clickX = e.clientX - rect.left;
        var progressWidth = rect.width;
        var percent = clickX / progressWidth;
        
        var maxScroll = track.scrollWidth - track.clientWidth;
        var targetScrollLeft = percent * maxScroll;
        
        track.scrollTo({
          left: targetScrollLeft,
          behavior: 'smooth'
        });
      });
    }

    // 上一个按钮
    if (prevBtn) {
      prevBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var scrollDistance = getScrollDistance();
        track.scrollBy({
          left: -scrollDistance,
          behavior: 'smooth'
        });
      });
    }

    // 下一个按钮
    if (nextBtn) {
      nextBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var scrollDistance = getScrollDistance();
        track.scrollBy({
          left: scrollDistance,
          behavior: 'smooth'
        });
      });
    }

    // 监听滚动事件
    track.addEventListener('scroll', function() {
      updateProgress();
    });
    window.addEventListener('resize', updateProgress);
    
    // 触摸开始事件
    function handleTouchStart(e) {
      // 只在移动端启用触摸滑动
      if (window.innerWidth > 749) return;
      
      var touch = e.touches[0];
      isDragging = true;
      startX = touch.clientX;
      startY = touch.clientY;
      startScrollLeft = track.scrollLeft;
      currentX = startX;
      
      isHorizontalSwipe = false;
      isVerticalSwipe = false;
      
      // 禁用平滑滚动以便跟随手指
      track.style.scrollBehavior = 'auto';
    }

    // 触摸移动事件
    function handleTouchMove(e) {
      if (!isDragging || window.innerWidth > 749) return;
      
      var touch = e.touches[0];
      currentX = touch.clientX;
      var currentY = touch.clientY;
      
      var deltaX = currentX - startX;
      var deltaY = currentY - startY;
      var absDeltaX = Math.abs(deltaX);
      var absDeltaY = Math.abs(deltaY);
      
      // 方向检测（只在未确定方向时检测）
      if (!isHorizontalSwipe && !isVerticalSwipe) {
        var directionThreshold = 10;
        if (absDeltaX > directionThreshold || absDeltaY > directionThreshold) {
          if (absDeltaX > absDeltaY) {
            isHorizontalSwipe = true;
          } else {
            isVerticalSwipe = true;
          }
        }
      }
      
      // 如果是垂直滑动，允许页面正常滚动
      if (isVerticalSwipe) {
        isDragging = false;
        track.style.scrollBehavior = 'smooth';
        return;
      }
      
      // 如果是水平滑动，阻止默认行为并处理滚动
      if (isHorizontalSwipe) {
        e.preventDefault();
        e.stopPropagation();
        
        // 计算新的滚动位置
        var newScrollLeft = startScrollLeft - deltaX;
        var maxScroll = track.scrollWidth - track.clientWidth;
        
        // 限制滚动范围
        if (newScrollLeft < 0) {
          newScrollLeft = 0;
        } else if (newScrollLeft > maxScroll) {
          newScrollLeft = maxScroll;
        }
        
        track.scrollLeft = newScrollLeft;
      }
    }

    // 触摸结束事件
    function handleTouchEnd(e) {
      if (!isDragging || window.innerWidth > 749) return;
      
      isDragging = false;
      track.style.scrollBehavior = 'smooth';
      
      // 如果是垂直滑动，不处理轮播逻辑
      if (isVerticalSwipe) {
        return;
      }
      
      // 只有水平滑动才处理切换逻辑
      if (isHorizontalSwipe) {
        var diff = startX - currentX; // 注意这里是相反的，因为手指移动方向和滚动方向相反
        var threshold = 50; // 滑动阈值
        
        if (Math.abs(diff) > threshold) {
          if (diff > 0) {
            // 向右滑动（手指向右移动，内容向左移动），显示下一个
            var scrollDistance = getScrollDistance();
            var maxScroll = track.scrollWidth - track.clientWidth;
            if (track.scrollLeft < maxScroll - 1) {
              track.scrollBy({
                left: scrollDistance,
                behavior: 'smooth'
              });
            }
          } else {
            // 向左滑动（手指向左移动，内容向右移动），显示上一个
            if (track.scrollLeft > 0) {
              var scrollDistance = getScrollDistance();
              track.scrollBy({
                left: -scrollDistance,
                behavior: 'smooth'
              });
            }
          }
        } else {
          // 滑动距离不够，回弹到当前位置
          updateProgress();
        }
      } else {
        // 如果没有明确的滑动方向，更新进度
        updateProgress();
      }
    }

    // 触摸取消事件
    function handleTouchCancel(e) {
      if (!isDragging || window.innerWidth > 749) return;
      
      isDragging = false;
      track.style.scrollBehavior = 'smooth';
      updateProgress();
    }

    // 绑定触摸事件（事件处理函数内部会判断是否是移动端）
    track.addEventListener('touchstart', handleTouchStart, { passive: false });
    track.addEventListener('touchmove', handleTouchMove, { passive: false });
    track.addEventListener('touchend', handleTouchEnd, { passive: true });
    track.addEventListener('touchcancel', handleTouchCancel, { passive: true });
    
    // 初始化
    setTimeout(function() {
      updateProgress();
    }, 100);
  });
});

