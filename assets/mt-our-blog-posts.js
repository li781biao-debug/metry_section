document.addEventListener('DOMContentLoaded', function () {
  if (window.ScrollEnter) {
    ScrollEnter();
  }

  (function initCommunityBlog() {
    const section = document.querySelector('[id^="community-blog-"]');
    if (!section) return;

    const slider = section.querySelector('.mt-community-blog__slider');
    const track = section.querySelector('.mt-community-blog__track');
    const viewport = section.querySelector('.mt-community-blog__viewport');
    const items = section.querySelectorAll('.mt-community-blog__item');
    const prev = section.querySelector('.mt-community-blog__nav.prev');
    const next = section.querySelector('.mt-community-blog__nav.next');

    let index = 0;
    const slideStep = parseInt(slider.getAttribute('data-slide-step')) || 1;

    function perView() {
      return window.innerWidth <= 767 ? 1 : 3;
    }

    function maxIndex() {
      return Math.max(0, items.length - perView());
    }

    function getItemWidth() {
      if (items.length === 0) return 0;
      return items[0].offsetWidth;
    }

    function update() {
      // 使用像素值进行平移，而不是百分比
      const itemWidth = getItemWidth();
      const translateX = -(index * itemWidth);
      track.style.transform = `translateX(${translateX}px)`;
    }

    // 根据配置的步长滑动
    prev.addEventListener('click', () => {
      index = Math.max(index - slideStep, 0);
      update();
    });

    next.addEventListener('click', () => {
      index = Math.min(index + slideStep, maxIndex());
      update();
    });

    // touch support
    let startX = 0;
    let deltaX = 0;
    const threshold = 50;

    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      deltaX = 0;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const currentX = e.touches[0].clientX;
      deltaX = currentX - startX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (Math.abs(deltaX) > threshold) {
        if (deltaX > 0) {
          index = Math.max(index - 1, 0);
        } else {
          index = Math.min(index + 1, maxIndex());
        }
        update();
      }
      startX = 0;
      deltaX = 0;
    });

    window.addEventListener('resize', () => {
      // 响应式调整时重新计算位置
      const oldPerView = perView();
      
      // 确保当前索引不会超出范围
      if (index > maxIndex()) {
        index = Math.max(0, maxIndex());
      }
      
      update();
    });
  })();
});
