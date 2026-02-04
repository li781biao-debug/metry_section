document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.mt-blog-multi-layout2').forEach(function (container) {
    var track = container.querySelector('.mt-blog-multi-layout2__track');
    var wrappers = container.querySelectorAll('.mt-blog-multi-layout2__wrapper');
    var prevBtn = container.querySelector('.mt-blog-multi-layout2__arrow--prev');
    var nextBtn = container.querySelector('.mt-blog-multi-layout2__arrow--next');
    var tabs = container.querySelectorAll('.mt-blog-multi-layout2__tab');
    
    if (!track || wrappers.length === 0) return;

    var activeBlogIndex = 0;
    var isAnimating = false;
    var carouselInstances = []; // 存储每个blog的轮播实例
    
    // 触摸滑动相关变量
    var isDragging = false;
    var startX = 0;
    var startY = 0;
    var currentX = 0;
    var startScrollLeft = 0;
    var isHorizontalSwipe = false;
    var isVerticalSwipe = false;

    // 为每个blog wrapper创建独立的轮播实例
    wrappers.forEach(function(wrapper, blogIndex) {
      var allItems = wrapper.querySelectorAll('.mt-blog-multi-layout2__item');
      if (allItems.length === 0) return;

      // 分离真实 items 和克隆 items
      var realItems = [];
      var clonedItems = [];
      var firstCloneIndex = -1;
      var lastCloneIndex = -1;

      allItems.forEach(function(item, index) {
        if (item.classList.contains('mt-blog-multi-layout2__item--clone')) {
          clonedItems.push(item);
          if (firstCloneIndex === -1) {
            firstCloneIndex = index;
          }
          lastCloneIndex = index;
        } else {
          realItems.push(item);
        }
      });

      var totalItems = realItems.length;
      if (totalItems === 0) return;

      var currentIndex = 0;

      // 获取当前居中的 item
      function getCurrentCenterIndex() {
        var trackRect = track.getBoundingClientRect();
        var trackCenter = trackRect.left + trackRect.width / 2;
        var minDistance = Infinity;
        var centerIndex = 0;

        realItems.forEach(function(item, index) {
          var itemRect = item.getBoundingClientRect();
          var itemCenter = itemRect.left + itemRect.width / 2;
          var distance = Math.abs(itemCenter - trackCenter);

          if (distance < minDistance) {
            minDistance = distance;
            centerIndex = index;
          }
        });

        return centerIndex;
      }

      // 检查无限循环
      function checkInfiniteLoop() {
        if (isAnimating) return;

        var trackRect = track.getBoundingClientRect();
        var trackCenter = trackRect.left + trackRect.width / 2;

        // 检查是否滚动到最后一个克隆
        if (lastCloneIndex >= 0 && allItems[lastCloneIndex]) {
          var lastClone = allItems[lastCloneIndex];
          var lastCloneRect = lastClone.getBoundingClientRect();
          var lastCloneCenter = lastCloneRect.left + lastCloneRect.width / 2;
          
          if (Math.abs(lastCloneCenter - trackCenter) < 50) {
            var firstRealItem = realItems[0];
            var firstRealRect = firstRealItem.getBoundingClientRect();
            var firstRealCenter = firstRealRect.left + firstRealRect.width / 2;
            var offset = trackCenter - firstRealCenter;
            
            track.scrollLeft += offset;
            currentIndex = 0;
            return;
          }
        }

        // 检查是否滚动到第一个克隆
        if (firstCloneIndex >= 0 && allItems[firstCloneIndex]) {
          var firstClone = allItems[firstCloneIndex];
          var firstCloneRect = firstClone.getBoundingClientRect();
          var firstCloneCenter = firstCloneRect.left + firstCloneRect.width / 2;
          
          if (Math.abs(firstCloneCenter - trackCenter) < 50) {
            var lastRealItem = realItems[realItems.length - 1];
            var lastRealRect = lastRealItem.getBoundingClientRect();
            var lastRealCenter = lastRealRect.left + lastRealRect.width / 2;
            var offset = trackCenter - lastRealCenter;
            
            track.scrollLeft += offset;
            currentIndex = realItems.length - 1;
            return;
          }
        }
      }

      // 计算滚动到指定索引的位置
      function getScrollLeftForIndex(index) {
        if (index < 0) index = totalItems - 1;
        if (index >= totalItems) index = 0;

        var targetItem = realItems[index];
        if (!targetItem) return 0;

        // 使用getBoundingClientRect获取精确的位置信息（相对于视口）
        var trackRect = track.getBoundingClientRect();
        var itemRect = targetItem.getBoundingClientRect();
        var wrapperRect = wrapper.getBoundingClientRect();
        
        // track的中心位置（相对于视口）
        var trackCenterX = trackRect.left + trackRect.width / 2;
        
        // item的中心位置（相对于视口）
        var itemCenterX = itemRect.left + itemRect.width / 2;
        
        // 当前item中心相对于track中心的偏移（正值表示item在track中心右侧）
        var currentOffset = itemCenterX - trackCenterX;
        
        // wrapper的当前scrollLeft
        var currentScrollLeft = track.scrollLeft || 0;
        
        // 计算需要滚动的距离：当前偏移的负值
        // 如果item在中心右侧，需要向左滚动（scrollLeft增加）
        // 如果item在中心左侧，需要向右滚动（scrollLeft减少）
        var scrollLeft = currentScrollLeft + currentOffset;

        return Math.max(0, scrollLeft);
      }

      // 滚动到指定索引
      function scrollToIndex(index, smooth) {
        if (isAnimating) return;
        
        if (index < 0) index = totalItems - 1;
        if (index >= totalItems) index = 0;

        isAnimating = true;
        currentIndex = index;
        
        var scrollLeft = getScrollLeftForIndex(index);
        
        track.scrollTo({
          left: scrollLeft,
          behavior: smooth !== false ? 'smooth' : 'auto'
        });

        setTimeout(function() {
          isAnimating = false;
          checkInfiniteLoop();
        }, 400);
      }

      // 初始化位置
      function initializePosition() {
        if (realItems.length === 0) return;
        
        // 直接计算并设置scroll位置，不使用动画
        var scrollLeft = getScrollLeftForIndex(0);
        track.scrollLeft = scrollLeft;
        currentIndex = 0;
      }

      // 存储实例方法
      carouselInstances[blogIndex] = {
        wrapper: wrapper,
        scrollToIndex: scrollToIndex,
        scrollNext: function() {
          var newIndex = currentIndex + 1;
          if (newIndex >= totalItems) newIndex = 0;
          scrollToIndex(newIndex, true);
        },
        scrollPrev: function() {
          var newIndex = currentIndex - 1;
          if (newIndex < 0) newIndex = totalItems - 1;
          scrollToIndex(newIndex, true);
        },
        initialize: initializePosition,
        checkInfiniteLoop: checkInfiniteLoop,
        getCurrentIndex: function() { return currentIndex; }
      };

      // 如果这是第一个（默认激活的），初始化
      if (blogIndex === 0) {
        // 使用 requestAnimationFrame 确保DOM和样式都已渲染
        requestAnimationFrame(function() {
          requestAnimationFrame(function() {
            initializePosition();
          });
        });
      }
    });

    // 切换显示的blog
    function switchBlog(blogIndex) {
      if (blogIndex === activeBlogIndex) return;
      if (!carouselInstances[blogIndex]) return;

      var selectedWrapper = wrappers[blogIndex];
      var currentWrapper = wrappers[activeBlogIndex];
      
      // 先隐藏当前wrapper
      if (currentWrapper) {
        currentWrapper.classList.remove('is-active');
      }

      // 先显示新wrapper（但保持不可见，用于布局计算）
      selectedWrapper.classList.add('is-active');
      
      // 使用双重 requestAnimationFrame 确保DOM更新和布局计算完成
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          // 在显示之前就初始化好滚动位置
          carouselInstances[blogIndex].initialize();
          
          // 再等一帧确保滚动位置已设置，然后显示（opacity和visibility会自动过渡）
          requestAnimationFrame(function() {
            activeBlogIndex = blogIndex;
          });
        });
      });
    }

    // 标签点击事件
    tabs.forEach(function(tab, index) {
      tab.addEventListener('click', function(e) {
        e.preventDefault();
        var blogIndex = parseInt(tab.getAttribute('data-blog-index'));
        if (blogIndex === activeBlogIndex) return;

        // 批量更新标签激活状态，优化DOM操作
        // 先移除所有激活状态
        tabs.forEach(function(t) {
          t.classList.remove('is-active');
        });
        
        // 然后添加新的激活状态（浏览器会自动批量处理这些DOM更新）
        tab.classList.add('is-active');
        
        // 切换blog（使用 requestAnimationFrame 确保DOM更新完成后再切换内容）
        requestAnimationFrame(function() {
          switchBlog(blogIndex);
        });
      });
    });

    // 滑动按钮事件（只操作当前激活的blog）
    if (prevBtn) {
      prevBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var instance = carouselInstances[activeBlogIndex];
        if (instance) {
          instance.scrollPrev();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function(e) {
        e.preventDefault();
        var instance = carouselInstances[activeBlogIndex];
        if (instance) {
          instance.scrollNext();
        }
      });
    }

    // 监听滚动事件（只处理当前激活的wrapper）
    var scrollTimeout;
    track.addEventListener('scroll', function() {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(function() {
        var instance = carouselInstances[activeBlogIndex];
        if (instance) {
          instance.checkInfiniteLoop();
        }
      }, 100);
    });

    // 窗口大小改变时重新初始化
    window.addEventListener('resize', function() {
      var instance = carouselInstances[activeBlogIndex];
      if (instance) {
        instance.initialize();
      }
    });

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
      
      // 如果是垂直滑动，不处理轮播逻辑
      if (isVerticalSwipe) {
        return;
      }
      
      // 只有水平滑动才处理切换逻辑
      if (isHorizontalSwipe) {
        var instance = carouselInstances[activeBlogIndex];
        if (!instance) return;
        
        var diff = startX - currentX; // 注意这里是相反的，因为手指移动方向和滚动方向相反
        var threshold = 50; // 滑动阈值
        
        if (Math.abs(diff) > threshold) {
          if (diff > 0) {
            // 向右滑动（手指向右移动，内容向左移动），显示下一个
            instance.scrollNext();
          } else {
            // 向左滑动（手指向左移动，内容向右移动），显示上一个
            instance.scrollPrev();
          }
        } else {
          // 滑动距离不够，回弹到当前位置
          var currentIndex = instance.getCurrentIndex();
          instance.scrollToIndex(currentIndex, false);
        }
      }
    }

    // 触摸取消事件
    function handleTouchCancel(e) {
      if (!isDragging || window.innerWidth > 749) return;
      
      isDragging = false;
      
      // 回弹到当前位置
      var instance = carouselInstances[activeBlogIndex];
      if (instance) {
        var currentIndex = instance.getCurrentIndex();
        instance.scrollToIndex(currentIndex, false);
      }
    }

    // 绑定触摸事件（事件处理函数内部会判断是否是移动端）
    track.addEventListener('touchstart', handleTouchStart, { passive: false });
    track.addEventListener('touchmove', handleTouchMove, { passive: false });
    track.addEventListener('touchend', handleTouchEnd, { passive: true });
    track.addEventListener('touchcancel', handleTouchCancel, { passive: true });
  });
});
