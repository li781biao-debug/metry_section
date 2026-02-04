/**
 * 滚动驱动的视频动画脚本
 * 滚动控制视频播放进度，文字基于时间显示
 */
(function() {
    function initScrollAnimation(config) {
      const {
        sectionId
      } = config;
  
      const video = document.getElementById('animationVideo');
      if (!video) {
        console.warn('Video element not found');
        return;
      }
      
      const loadingText = document.querySelector(`.section-${sectionId}-padding .loading`);
      const sectionElement = document.querySelector(`.section-${sectionId}-padding`);
      
      // 获取所有文字动画块
      const textAnimationBlocks = document.querySelectorAll(`.section-${sectionId}-padding .text-animation-block`);
      
      // 为每个文字块创建状态对象
      const textAnimationStates = {};
      textAnimationBlocks.forEach(block => {
        textAnimationStates[block.id] = {
          isComplete: false,
          startTime: parseFloat(block.dataset.startTime) || 0,
          endTime: parseFloat(block.dataset.endTime) || 0
        };
      });
      
      // 记录上一次的视频时间，用于判断滚动方向
      let lastVideoTime = 0;
      // 用于 requestAnimationFrame 的节流
      let rafId = null;
      let isVideoReady = false;
      
      // 隐藏 loading 的函数
      function hideLoading() {
        if (isVideoReady) return; // 避免重复执行
        isVideoReady = true;
        
        if (loadingText) {
          loadingText.style.display = 'none';
        }
        updateAnimation();
      }
      
      // 检查视频是否已经加载完成（可能在事件监听器绑定之前就已经加载好了）
      function checkVideoReady() {
        if (video.readyState >= 2) {
          hideLoading();
          return true;
        }
        return false;
      }
      
      // 立即检查一次
      if (!checkVideoReady()) {
        // 如果还没加载好，监听多个事件确保能捕获到
        video.addEventListener('loadedmetadata', () => {
          if (!isVideoReady && video.readyState >= 2) {
            hideLoading();
          }
        }, { once: true });
        
        video.addEventListener('loadeddata', () => {
          if (!isVideoReady) {
            hideLoading();
          }
        }, { once: true });
        
        video.addEventListener('canplay', () => {
          if (!isVideoReady) {
            hideLoading();
          }
        }, { once: true });
        
        // 如果视频源加载失败，尝试重新加载
        video.addEventListener('error', (e) => {
          console.error('Video loading error:', e);
          if (loadingText) {
            loadingText.textContent = '视频加载失败，正在重试...';
          }
          
          // 延迟后尝试重新加载
          setTimeout(() => {
            if (video.readyState === 0) {
              video.load();
            }
          }, 1000);
        });
        
        // 监听 stalled 事件（网络问题导致加载停滞）
        video.addEventListener('stalled', () => {
          console.warn('Video loading stalled');
          if (loadingText && !isVideoReady) {
            loadingText.textContent = 'loading...';
          }
        });
        
        // 监听 waiting 事件（等待数据）
        video.addEventListener('waiting', () => {
          if (loadingText && !isVideoReady) {
            loadingText.textContent = 'loading...';
          }
        });
      }
  
      // 文字动画函数 - 基于视频播放时间
      function updateSingleTextAnimation(textBlock, currentTime, state, isScrollingDown) {
        if (!textBlock) return;
        
        const chars = textBlock.querySelectorAll('.char');
        if (chars.length === 0) return;
        
        const startTime = state.startTime;
        const endTime = state.endTime;
        
        // 检查当前时间是否在指定的时间区间内
        const isInRange = currentTime >= startTime && currentTime <= endTime;
        
        if (isInRange) {
          // 显示文字容器
          textBlock.classList.add('visible');
          
          // 计算在文字区间内的进度 (0 到 1)
          const timeRange = endTime - startTime;
          const progressInTimeRange = timeRange > 0 
            ? (currentTime - startTime) / timeRange 
            : 0;
          
          // 将进度分为两部分：前半部分显示，后半部分消失
          // 前半部分（0-0.6）：文字从左到右出现
          // 后半部分（0.6-1）：文字从左到右消失
          const appearEndProgress = 0.6; // 60% 的进度用于显示
          
          if (progressInTimeRange <= appearEndProgress) {
            // 显示阶段：从左到右逐个显示字符
            const appearProgress = progressInTimeRange / appearEndProgress; // 0 到 1
            const exactCharIndex = appearProgress * chars.length;
            const targetCharIndex = Math.min(
              chars.length, 
              Math.max(0, Math.floor(exactCharIndex))
            );
            
            // 更新每个字符的状态
            chars.forEach((char, index) => {
              if (index < targetCharIndex) {
                // 已经应该显示的字符：完全显示，白色
                char.style.opacity = '1';
                char.classList.add('complete');
              } else if (index === targetCharIndex) {
                // 当前正在显示的字符
                char.style.opacity = '1';
                char.classList.add('complete');
              } else {
                // 还没到显示的字符：隐藏
                char.style.opacity = '0';
                char.classList.remove('complete');
              }
            });
            
            // 如果所有字符都显示了，标记为完成
            if (targetCharIndex >= chars.length) {
              state.isComplete = true;
              if (chars.length > 0) {
                chars[chars.length - 1].classList.add('complete');
              }
            }
          } else {
            // 消失阶段：从左到右逐个隐藏字符
            const disappearProgress = (progressInTimeRange - appearEndProgress) / (1 - appearEndProgress); // 0 到 1
            const exactHideIndex = disappearProgress * chars.length;
            const hideCharIndex = Math.min(
              chars.length, 
              Math.max(0, Math.floor(exactHideIndex))
            );
            
            // 更新每个字符的状态
            chars.forEach((char, index) => {
              if (index < hideCharIndex) {
                // 已经应该隐藏的字符：隐藏
                char.style.opacity = '0';
                char.classList.remove('complete');
              } else if (index === hideCharIndex) {
                // 当前正在消失的字符
                char.style.opacity = '1';
                if (isScrollingDown) {
                  char.classList.add('complete'); // 向下滚动，消失时白色
                } else {
                  char.classList.remove('complete'); // 向上滚动，消失时绿色
                }
              } else {
                // 还没到隐藏的字符：保持显示，白色
                char.style.opacity = '1';
                char.classList.add('complete');
              }
            });
            
            // 如果所有字符都隐藏了，标记为未完成
            if (hideCharIndex >= chars.length) {
              state.isComplete = false;
              textBlock.classList.remove('visible');
            }
          }
        } else {
          // 如果不在指定范围内，隐藏文字
          textBlock.classList.remove('visible');
          chars.forEach(char => {
            char.style.opacity = '0';
            char.classList.remove('complete');
          });
          state.isComplete = false;
        }
      }
      
      // 更新所有文字动画 - 基于视频播放时间
      function updateTextAnimation(currentTime) {
        // 判断滚动方向：向下滚动为 true，向上滚动为 false
        const isScrollingDown = currentTime > lastVideoTime;
        lastVideoTime = currentTime;
        
        textAnimationBlocks.forEach(textBlock => {
          const state = textAnimationStates[textBlock.id];
          if (state) {
            updateSingleTextAnimation(textBlock, currentTime, state, isScrollingDown);
          }
        });
      }
  
      // 更新动画：根据滚动位置控制视频播放进度
      function updateAnimation() {
        if (!sectionElement || !video) return;
        
        // 如果视频还没准备好，不执行更新
        if (video.readyState < 2) {
          // 如果视频还没加载元数据，尝试触发加载
          if (video.readyState === 0 && video.networkState === 0) {
            video.load();
          }
          return;
        }
        
        const sectionTop = sectionElement.offsetTop;
        const sectionHeight = sectionElement.offsetHeight;
        const windowHeight = window.innerHeight;
        const scrollY = window.scrollY;
        
        // 计算滚动进度：当滚动到section区域时开始动画
        const scrollStart = sectionTop - windowHeight;
        const scrollEnd = sectionTop + sectionHeight;
        const scrollProgress = Math.max(0, Math.min(1, (scrollY - scrollStart) / (scrollEnd - scrollStart)));
        
        // 根据滚动进度计算视频播放时间
        const videoDuration = video.duration;
        if (isNaN(videoDuration) || videoDuration === 0) return;
        
        const targetTime = scrollProgress * videoDuration;
        
        // 只有当时间差大于 0.1 秒时才更新，避免频繁更新导致卡顿
        if (Math.abs(video.currentTime - targetTime) > 0.1) {
          video.currentTime = targetTime;
        }
        
        // 更新文字动画 - 使用当前视频播放时间
        updateTextAnimation(video.currentTime);
      }
      
      // 使用 requestAnimationFrame 节流 scroll 事件，确保流畅渲染
      function scheduleUpdate() {
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            updateAnimation();
            rafId = null;
          });
        }
      }
      
      // 使用 Intersection Observer 来检测 section 是否在视口中
      // 只有当 section 在视口中或附近时才监听滚动事件
      const observerOptions = {
        root: null,
        rootMargin: '200% 0px', // 提前 200% 视口高度开始监听
        threshold: 0
      };
      
      let isInViewport = false;
      
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            // 进入视口时立即更新一次
            scheduleUpdate();
          }
        });
      }, observerOptions);
      
      if (sectionElement) {
        observer.observe(sectionElement);
      }
      
      // 监听滚动事件，使用 requestAnimationFrame 节流
      window.addEventListener('scroll', () => {
        if (isInViewport) {
          scheduleUpdate();
        }
      }, { passive: true });
      
      // 页面加载时立即更新一次
      window.addEventListener('load', () => {
        updateAnimation();
      });
  
      // 监听窗口大小变化
      window.addEventListener('resize', () => {
        updateAnimation();
      });
      
      // 页面卸载时清理
      window.addEventListener('beforeunload', () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (sectionElement) {
          observer.unobserve(sectionElement);
        }
      });
    }
  
    // 将初始化函数暴露到全局，以便从 Liquid 模板中调用
    window.initTest4ScrollAnimation = initScrollAnimation;
  })();
  