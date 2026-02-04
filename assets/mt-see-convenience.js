(function () {
  'use strict';

  // 等待 DOM 加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    const isMobile = window.innerWidth < 750;

    if (isMobile) {
      initMobile();
    } else {
      initDesktop();
    }

    // 监听窗口大小变化，重新初始化
    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        const nowMobile = window.innerWidth < 750;
        if (nowMobile !== isMobile) {
          location.reload(); 
        }
      }, 250);
    });
  }

  // PC端初始化 
  function initDesktop() {
    const videoItems = document.querySelectorAll('.mt-video-item');
    if (!videoItems.length) return;

    const videos = Array.from(videoItems).map((item) => {
      return item.querySelector('.mt-video-player');
    });

    // 默认暂停所有视频，移除autoplay属性
    videos.forEach((video) => {
      if (video) {
        video.removeAttribute('autoplay');
        video.pause();
      }
    });

    // 为每个视频项添加悬浮和点击事件
    videoItems.forEach((item, index) => {
      const video = videos[index];
      const playOverlay = item.querySelector('.mt-video-play-overlay');

      // 鼠标悬浮：激活当前视频，变宽并播放
      item.addEventListener('mouseenter', function () {
        activateVideo(index);
      });

      // 点击播放覆盖层
      if (playOverlay) {
        playOverlay.addEventListener('click', function (e) {
          e.stopPropagation();
          if (video) {
            playVideoForce(video, playOverlay);
          }
        });
      }
    });

    // 激活指定索引的视频
    function activateVideo(index) {
      // 移除所有 active 类
      videoItems.forEach((item) => item.classList.remove('active'));
      
      // 暂停所有视频
      pauseAllVideos();

      // 激活当前项
      videoItems[index].classList.add('active');

      // 播放当前视频
      const video = videos[index];
      if (video) {
        playVideo(video, index);
      }
    }

    // 播放视频（带自动重试）
    function playVideo(video, index) {
      if (!video) return;

      video.currentTime = 0;
      video.muted = true; // 确保静音
      
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('PC Video playing:', index);
            const overlay = videoItems[index].querySelector('.mt-video-play-overlay');
            if (overlay) overlay.style.display = 'none';
          })
          .catch((error) => {
            console.warn('PC Autoplay prevented:', error);
            // 显示播放按钮
            const overlay = videoItems[index].querySelector('.mt-video-play-overlay');
            if (overlay) {
              overlay.style.display = 'block';
            }
          });
      }
    }

    // 强制播放视频（用户点击后）
    function playVideoForce(video, overlay) {
      if (!video) return;
      video.currentTime = 0;
      video.muted = true;
      video.play().then(() => {
        if (overlay) overlay.style.display = 'none';
      }).catch(err => console.error('Play error:', err));
    }

    // 暂停所有视频
    function pauseAllVideos() {
      videos.forEach((video) => {
        if (video && !video.paused) {
          video.pause();
        }
      });
    }

    // 视频结束时播放下一个
    videos.forEach((video, index) => {
      if (!video) return;
      
      video.addEventListener('ended', function () {
        const nextIndex = (index + 1) % videos.length;
        activateVideo(nextIndex);
      });
    });

    // 初始播放第一个视频
    setTimeout(() => {
      activateVideo(0);
    }, 500);
  }

  // 移动端初始化
  function initMobile() {
    // 检查 Swiper 是否存在
    if (typeof Swiper === 'undefined') {
      console.error('Swiper library not found. Please include Swiper.js');
      return;
    }

    const swiperElement = document.querySelector('.mt-video-swiper');
    if (!swiperElement) return;

    const videos = Array.from(swiperElement.querySelectorAll('.mt-video-player-mobile'));
    
    // 默认暂停所有视频，移除autoplay属性
    videos.forEach((video) => {
      if (video) {
        video.removeAttribute('autoplay');
        video.pause();
      }
    });
    
    // 初始化 Swiper
    const swiper = new Swiper('.mt-video-swiper', {
      slidesPerView: 'auto', // 使用 auto 让 CSS 控制宽度
      spaceBetween: 12,
      centeredSlides: false,
      loop: false,
      on: {
        init: function () {
          // Swiper 初始化后播放第一个视频
          setTimeout(() => {
            playVideoAtIndex(0);
          }, 500);
        },
        slideChange: function () {
          const currentIndex = this.activeIndex;
          pauseAllVideos();
          setTimeout(() => {
            playVideoAtIndex(currentIndex);
          }, 100);
        },
      },
    });

    // 为每个视频添加点击播放覆盖层事件
    videos.forEach((video, index) => {
      const slide = video.closest('.swiper-slide');
      const playOverlay = slide?.querySelector('.mt-video-play-overlay-mobile');

      if (playOverlay) {
        playOverlay.addEventListener('click', function (e) {
          e.stopPropagation();
          if (video) {
            playVideoForce(video, playOverlay);
          }
        });
      }

      // 视频结束时自动滑动到下一个
      video.addEventListener('ended', function () {
        if (swiper && !swiper.destroyed) {
          const nextIndex = index + 1;
          if (nextIndex < videos.length) {
            swiper.slideNext();
          } else {
            // 回到第一个
            swiper.slideTo(0);
          }
        }
      });
    });

    // 播放指定索引的视频
    function playVideoAtIndex(index) {
      const video = videos[index];
      if (video) {
        playVideo(video, index);
      }
    }

    // 播放视频
    function playVideo(video, index) {
      if (!video) return;

      video.currentTime = 0;
      video.muted = true; // 确保静音
      
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('Mobile video playing:', index);
            const slide = video.closest('.swiper-slide');
            const overlay = slide?.querySelector('.mt-video-play-overlay-mobile');
            if (overlay) overlay.style.display = 'none';
          })
          .catch((error) => {
            console.warn('Mobile autoplay prevented:', error);
            // 显示播放按钮
            const slide = video.closest('.swiper-slide');
            const overlay = slide?.querySelector('.mt-video-play-overlay-mobile');
            if (overlay) {
              overlay.style.display = 'block';
            }
          });
      }
    }

    // 强制播放视频（用户点击后）
    function playVideoForce(video, overlay) {
      if (!video) return;
      video.currentTime = 0;
      video.muted = true;
      video.play().then(() => {
        if (overlay) overlay.style.display = 'none';
      }).catch(err => console.error('Play error:', err));
    }

    // 暂停所有视频
    function pauseAllVideos() {
      videos.forEach((video) => {
        if (video && !video.paused) {
          video.pause();
        }
      });
    }
  }
})();
