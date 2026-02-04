document.addEventListener('DOMContentLoaded', function() {
    // 找到所有带有 data-section-id 属性的视频列表容器
    const videoListSections = document.querySelectorAll('.mt-video-list[data-section-id]');

    // 辅助函数：判断是否为触控设备
    const isTouchDevice = () => {
        return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (navigator.msMaxTouchPoints > 0);
    };

    // 遍历每一个视频列表，分别为它们初始化功能
    videoListSections.forEach(section => {
        const sectionId = section.dataset.sectionId;
        if (!sectionId) return;

        const videoCards = section.querySelectorAll('.mt-video-list-card');

        // --- 视频卡片交互逻辑 ---
        if (isTouchDevice() && window.innerWidth<749) {
            // --- 移动端逻辑：进入可视区域播放 ---
            const observerOptions = {
                root: null, // 相对于浏览器视口
                rootMargin: '0px',
                threshold: 0.8 // 卡片60%进入视口时触发
            };

            const observerCallback = (entries, observer) => {
                entries.forEach(entry => {
                    const card = entry.target;
                    const video = card.querySelector('.mt-video');
                    if (!video) return;

                    if (entry.isIntersecting) {
                        // 元素进入视口
                        video.currentTime = 0;
                        video.play();
                        card.querySelector('.mt-poster').style.display = 'none';
                        card.querySelector('.mt-media-icon-before').style.display = 'none';
                    } else {
                        // 元素离开视口
                        video.pause();
                        video.currentTime = 0;
                        card.querySelector('.mt-poster').style.display = 'block';
                        card.querySelector('.mt-media-icon-before').style.display = 'flex';
                    }
                });
            };

            const intersectionObserver = new IntersectionObserver(observerCallback, observerOptions);

            videoCards.forEach(card => {
                intersectionObserver.observe(card); // 开始观察每一个卡片
            });

        } else {
            // --- 桌面端逻辑：鼠标悬停播放 ---
            videoCards.forEach(card => {
                const video = card.querySelector('.mt-video');
                const poster = card.querySelector('.mt-poster');
                const mediaIconBefore = card.querySelector('.mt-media-icon-before');
                const mediaIconAfter = card.querySelector('.mt-media-icon-after');

                const playVideo = () => {
                    if (!video) return;
                    poster.style.display = 'none';
                    mediaIconBefore.style.display = 'none';
                    video.play();
                    mediaIconAfter.style.display = 'flex';
                    setTimeout(() => {
                        mediaIconAfter.style.display = 'none';
                    }, 1000);
                };

                const pauseVideo = () => {
                    if (!video) return;
                    video.pause();
                    poster.style.display = 'block';
                    mediaIconBefore.style.display = 'flex';
                    mediaIconAfter.style.display = 'none';
                };

                card.addEventListener('mouseenter', () => {
                    video.currentTime = 0;
                    playVideo();
                });

                card.addEventListener('mouseleave', () => {
                    pauseVideo();
                    video.currentTime = 0;
                });
            });
        }

        // --- 通用逻辑：点击播放/暂停 & 视频结束时暂停 ---
        videoCards.forEach(card => {
            const video = card.querySelector('.mt-video');
            const poster = card.querySelector('.mt-poster');
            const mediaIconBefore = card.querySelector('.mt-media-icon-before');

            if (!video) return;

            // 视频播放结束时的处理
            video.addEventListener('ended', () => {
                video.pause();
                poster.style.display = 'block';
                mediaIconBefore.style.display = 'flex';
            });

            // 点击事件
            card.addEventListener('click', () => {
                if (video.paused) {
                    video.play();
                    poster.style.display = 'none';
                    mediaIconBefore.style.display = 'none';
                } else {
                    video.pause();
                    // 在移动端，点击暂停时应该显示封面。桌面端因为有mouseleave，所以效果也类似。
                    poster.style.display = 'block';
                    mediaIconBefore.style.display = 'flex';
                }
            });
        });

        // --- 左右按钮滚动及状态更新逻辑 (这段逻辑保持不变) ---
        const leftBtn = document.getElementById(`mt-video-list-left-btn-${sectionId}`);
        const rightBtn = document.getElementById(`mt-video-list-right-btn-${sectionId}`);
        const swiperWrapper = document.getElementById(`mt-video-list-swiper-wrapper-${sectionId}`);

        if (leftBtn && rightBtn && swiperWrapper) {
            const updateButtonStates = () => {
                const scrollLeft = swiperWrapper.scrollLeft;
                const scrollWidth = swiperWrapper.scrollWidth;
                const clientWidth = swiperWrapper.clientWidth;
                
                leftBtn.style.opacity = scrollLeft < 1 ? '0.5' : '1';
                rightBtn.style.opacity = scrollLeft + clientWidth >= scrollWidth - 1 ? '0.5' : '1';
            };

            setTimeout(updateButtonStates, 150); // 延迟确保渲染完成
            swiperWrapper.addEventListener('scroll', updateButtonStates);
            window.addEventListener('resize', updateButtonStates);

            const cardGap = parseInt(window.getComputedStyle(swiperWrapper).gap) || 20;
            const cardWidth = swiperWrapper.querySelector('.mt-video-list-card')?.offsetWidth || 325;
            const scrollAmount = cardWidth + cardGap;

            leftBtn.addEventListener('click', () => {
                swiperWrapper.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            });

            rightBtn.addEventListener('click', () => {
                swiperWrapper.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            });
        }
    });
});