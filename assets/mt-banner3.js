/**
 * mt-banner3 - 视频滚动控制文字显示
 * 文字在指定时间显示，几秒后消失（不逐字显示，不变色）
 */

(function() {
    'use strict';
  
    // 全局函数，供 liquid 文件调用
    window.initMtBanner3Animation = function(config) {
      if (!config || !config.sectionId) {
        return;
      }
      
      const sectionId = config.sectionId;
      const section = document.querySelector(`.section-${sectionId}-padding`);
      
      if (!section) {
        return;
      }
  
      const video = section.querySelector('#animationVideo');
      const loading = section.querySelector('.loading');
      const textBlocks = section.querySelectorAll('.text-animation-block');
  
      if (!video) {
        return;
      }
  
      // 视频加载完成后隐藏 loading
      function hideLoading() {
        if (loading) {
          loading.style.display = 'none';
        }
      }
  
      // 初始化所有文字块的状态
      textBlocks.forEach(function(block) {
        block.style.opacity = '0';
        block.style.transition = 'opacity 0.3s ease';
      });
  
      // 等待视频元数据加载完成
      function initAfterVideoReady() {
        if (video.duration && !isNaN(video.duration)) {
          // 视频已准备好，立即更新一次文字显示
          updateVideoProgress();
        } else {
          // 如果还没准备好，等待一下再试
          setTimeout(initAfterVideoReady, 100);
        }
      }
  
      // 监听多个视频加载事件，确保 loading 能正确隐藏
      if (video.readyState >= 2) {
        // 视频已经加载了部分数据
        hideLoading();
        initAfterVideoReady();
      } else {
        // 等待视频加载
        video.addEventListener('loadeddata', function() {
          hideLoading();
          initAfterVideoReady();
        }, { once: true });
        video.addEventListener('canplay', function() {
          hideLoading();
          initAfterVideoReady();
        }, { once: true });
        video.addEventListener('loadedmetadata', function() {
          // 如果视频元数据已加载，也尝试隐藏 loading
          if (video.readyState >= 2) {
            hideLoading();
          }
          initAfterVideoReady();
        }, { once: true });
      }
  
      // 更新文字显示状态的函数
      function updateTextVisibility(currentTime) {
        if (!currentTime && currentTime !== 0) {
          return;
        }
        
        textBlocks.forEach(function(block) {
          const startTime = parseFloat(block.dataset.startTime) || 0;
          const endTime = parseFloat(block.dataset.endTime) || 0;

          // 如果设置了结束时间，在时间范围内显示
          if (endTime > 0) {
            if (currentTime >= startTime && currentTime < endTime) {
              // 显示文字
              block.style.opacity = '1';
              block.classList.add('visible');
            } else {
              // 隐藏文字
              block.style.opacity = '0';
              block.classList.remove('visible');
            }
          } else {
            // 如果没有设置结束时间，只在开始时间显示
            if (currentTime >= startTime) {
              block.style.opacity = '1';
              block.classList.add('visible');
            } else {
              block.style.opacity = '0';
              block.classList.remove('visible');
            }
          }
        });
      }

      // 监听视频时间更新（作为备用）
      video.addEventListener('timeupdate', function() {
        updateTextVisibility(video.currentTime);
      });
      
      // 监听视频跳转完成事件
      video.addEventListener('seeked', function() {
        updateTextVisibility(video.currentTime);
      });
  
      // 设置视频为根据滚动控制播放进度
      function updateVideoProgress() {
        if (!video) return;
  
        const sectionRect = section.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const sectionTop = sectionRect.top;
        const sectionHeight = sectionRect.height;
  
        // 计算滚动进度（0 到 1）
        let progress = 0;
        
        if (sectionTop <= 0 && sectionTop + sectionHeight >= 0) {
          // Section 在视口中
          const scrolled = Math.abs(sectionTop);
          const totalScroll = sectionHeight - windowHeight;
          progress = Math.min(1, Math.max(0, scrolled / totalScroll));
        } else if (sectionTop > 0) {
          // Section 还未进入视口
          progress = 0;
        } else {
          // Section 已完全滚过
          progress = 1;
        }
  
        // 根据进度设置视频时间
        if (video.duration && !isNaN(video.duration)) {
          const targetTime = progress * video.duration;
          const currentTime = video.currentTime || 0;
          
          // 只有当时间差较大时才更新，避免频繁更新
          if (Math.abs(currentTime - targetTime) > 0.1) {
            video.currentTime = targetTime;
            // 设置 currentTime 后，使用 targetTime 立即更新文字（因为 currentTime 更新是异步的）
            updateTextVisibility(targetTime);
          } else {
            // 如果时间差不大，直接使用当前的 currentTime
            updateTextVisibility(currentTime);
          }
        } else {
          // 如果视频还没加载完成，尝试使用当前时间
          const currentTime = video.currentTime;
          if (currentTime !== undefined && !isNaN(currentTime)) {
            updateTextVisibility(currentTime);
          }
        }
      }
  
      // 使用 requestAnimationFrame 优化滚动性能
      let rafId = null;
      function onScroll() {
        if (rafId) {
          cancelAnimationFrame(rafId);
        }
        
        rafId = requestAnimationFrame(function() {
          updateVideoProgress();
          rafId = null;
        });
      }
  
      // 监听滚动事件
      window.addEventListener('scroll', onScroll, { passive: true });
      
      // 初始更新一次（延迟执行，确保视频已加载）
      setTimeout(function() {
        updateVideoProgress();
      }, 200);
    };
  })();
  
  