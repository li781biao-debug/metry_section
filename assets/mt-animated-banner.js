
(function () {
  const section = document.getElementById('mt-animated-banner-{{ section.id }}');
  if (!section) return;

  const viewport = section.querySelector('.mt-animated-banner__viewport');
  const track = section.querySelector('.mt-animated-banner__track');
  const slides = Array.from(section.querySelectorAll('.mt-animated-banner__slide'));
  const prev = section.querySelector('.prev');
  const next = section.querySelector('.next');

  if (!slides.length) return;

  let index = 0;

  // 根据第一张图片的宽高比设置视口高度，保证堆叠定位时有高度
  function setViewportHeight() {
    const firstImg = slides.map(s => s.querySelector('img')).find(Boolean);
    if (!firstImg) return;
    const vw = viewport.offsetWidth;
    if (firstImg.naturalWidth && firstImg.naturalHeight) {
      const h = Math.round(vw * firstImg.naturalHeight / firstImg.naturalWidth);
      viewport.style.height = h + 'px';
    } else {
      viewport.style.height = firstImg.getBoundingClientRect().height + 'px';
    }
  }

  // 确保在图片加载后设置高度
  slides.forEach(slide => {
    const img = slide.querySelector('img');
    if (img) {
      if (!img.complete) img.addEventListener('load', setViewportHeight);
    }
  });
  window.addEventListener('resize', setViewportHeight);
  setViewportHeight();

  // 如果 setViewportHeight 还没能设置高度（图片未加载或未获取到 natural 宽高），再使用一个安全的回退高度
  if (!viewport.style.height || viewport.style.height === '0px') {
    viewport.style.height = '360px';
  }

  function update() {
    // 不再使用 translateX 滑动，改为切换 is-active，由 CSS 控制图片淡入淡出；文本出场动画保持不变

    slides.forEach(slide => {
      // 移除 is-active 和方向类
      slide.classList.remove('is-active','direction-rise','direction-top','direction-leftbottom');

      /* 强制重绘，保证文本的 animation 每次都执行（只影响动画属性，不影响图片的 opacity 过渡） */
      slide.querySelectorAll('*').forEach(el => {
        el.style.animation = 'none';
        el.offsetHeight;
        el.style.animation = '';
      });
    });

    // 三项循环：index%3 -> 0: riseIn, 1: riseInTop, 2: riseInLeftBottom
    const mod = index % 3;
    if (mod === 0) {
      slides[index].classList.add('is-active', 'direction-rise');
    } else if (mod === 1) {
      slides[index].classList.add('is-active', 'direction-top');
    } else {
      slides[index].classList.add('is-active', 'direction-leftbottom');
    }
  }
  prev.addEventListener('click', () => {
    index = (index - 1 + slides.length) % slides.length;
    update();
  });

  next.addEventListener('click', () => {
    index = (index + 1) % slides.length;
    update();
  });

  // 初始化：确保第一个 slide 的 is-active 已存在（模板里有一处为 first 添加 is-active），但再运行一次 update 以触发图片显示
  update();
})();
