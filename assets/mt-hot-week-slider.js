// ========== 滚动触发进场动画 ==========
(function initScrollAnimation() {
  'use strict';

  // 等待DOM加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupScrollObserver);
  } else {
    setupScrollObserver();
  }

  function setupScrollObserver() {
    const hotweekSections = document.querySelectorAll('.mt-community-hotweek');
    
    if (!hotweekSections.length) return;

    // 检查是否支持 Intersection Observer
    if (!('IntersectionObserver' in window)) {
      // 不支持时直接显示所有卡片
      hotweekSections.forEach(section => {
        const cards = section.querySelectorAll('.mt-community-hotweek__card');
        cards.forEach(card => card.classList.add('is-visible'));
      });
      return;
    }

    // 创建 Intersection Observer
    const observerOptions = {
      root: null,
      rootMargin: '0px', // 不提前触发，当元素进入视口时才触发
      threshold: 0.3 // 当组件露出 10% 时触发动画
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const cards = entry.target.querySelectorAll('.mt-community-hotweek__card');
          cards.forEach(card => {
            card.classList.add('is-visible');
          });
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    hotweekSections.forEach(section => {
      observer.observe(section);
    });
  }
})();

// ========== 轮播滑块功能 ==========
document.addEventListener("DOMContentLoaded", initHotWeek);
document.addEventListener("shopify:section:load", (e) => {
  const sec = e.target.querySelector(".mt-community-hotweek");
  if (sec) setupHotWeekSlider(sec);
});

function initHotWeek() {
  document
    .querySelectorAll(".mt-community-hotweek")
    .forEach(setupHotWeekSlider);
}

function setupHotWeekSlider(section) {
  const track = section.querySelector(".mt-community-hotweek__track");
  const viewport = section.querySelector(".mt-community-hotweek__viewport");
  const prevBtn = section.querySelector(".mt-community-hotweek__arrow.mt-prev");
  const nextBtn = section.querySelector(".mt-community-hotweek__arrow.mt-next");
  if (!track || !viewport) return;

  // 检查移动端是否为堆叠布局模式
  function isMobileStackMode() {
    const mobileLayout = section.dataset.mobileLayout || 'slider';
    const isMobile = window.matchMedia("(max-width:767px)").matches;
    return isMobile && mobileLayout === 'stack';
  }

  // 如果是移动端堆叠模式，不启用滑块功能
  if (isMobileStackMode()) {
    // 重置 track 的 transform
    track.style.transform = 'none';
    return;
  }

  let originals = Array.from(
    track.querySelectorAll(".mt-community-hotweek__card")
  );
  if (originals.length < 2) return; // 只有1张没必要循环
  originals.forEach((el) => (el.dataset.origin = "1"));

  let realCount = originals.length;
  let cloneCount = 0;
  let index = 0;
  let animating = false;

  function getVisible() {
    return window.matchMedia("(min-width:769px)").matches
      ? parseFloat(section.dataset.visibleDesktop || "1")
      : parseFloat(section.dataset.visibleMobile || "1");
  }
  function trackGapPx() {
    const cs = getComputedStyle(track);
    return parseFloat(cs.gap || cs.columnGap || "0") || 0;
  }
  function stepPx() {
    const anyCard = track.querySelector(".mt-community-hotweek__card");
    if (!anyCard) return 0;
    const w = anyCard.getBoundingClientRect().width;
    return w + trackGapPx();
  }
  function cloneNode(node) {
    const c = node.cloneNode(true);
    c.dataset.clone = "1";
    c.setAttribute("aria-hidden", "true");
    return c;
  }
  function removeClones() {
    track
      .querySelectorAll('.mt-community-hotweek__card[data-clone="1"]')
      .forEach((n) => n.remove());
  }

  function build() {
    removeClones();
    originals = Array.from(
      track.querySelectorAll('.mt-community-hotweek__card[data-origin="1"]')
    );
    realCount = originals.length;

    // 需要的两侧克隆数：ceil(可见数)+1，确保 1.5 / 2.5 时也无缝
    cloneCount = Math.max(1, Math.ceil(getVisible()) + 1);

    // 头部插入“尾部的 N 张”克隆
    const headClones = originals.slice(-cloneCount).map(cloneNode);
    headClones.forEach((c) => track.insertBefore(c, track.firstElementChild));

    // 尾部插入“头部的 N 张”克隆
    const tailClones = originals.slice(0, cloneCount).map(cloneNode);
    tailClones.forEach((c) => track.appendChild(c));

    // 初始定位到第一张真实卡片
    index = cloneCount;
    update(true);
  }

  function update(noAnim = false) {
    const x = index * stepPx();
    if (noAnim) {
      track.style.transition = "none";
      track.style.transform = `translate3d(${-x}px,0,0)`;
      // 强制回流后恢复过渡，避免闪动
      void track.offsetWidth;
      track.style.transition = "";
    } else {
      track.style.transform = `translate3d(${-x}px,0,0)`;
    }
  }

  function toNext() {
    if (animating) return;
    animating = true;
    index += 1;
    // 确保恢复过渡
    track.style.transition = "";
    update(false);
  }
  function toPrev() {
    if (animating) return;
    animating = true;
    index -= 1;
    track.style.transition = "";
    update(false);
  }

  // 过渡结束后“瞬移”实现无缝衔接，并解除节流
  track.addEventListener("transitionend", () => {
    const totalFront = cloneCount;
    const totalEnd = cloneCount + realCount;

    if (index >= totalEnd) {
      // 走到尾部克隆区
      index -= realCount; // 回到等价真实位置
      update(true);
    } else if (index < totalFront) {
      // 走到头部克隆区
      index += realCount;
      update(true);
    }
    animating = false;
  });

  nextBtn && nextBtn.addEventListener("click", toNext);
  prevBtn && prevBtn.addEventListener("click", toPrev);

  // 尺寸变化时重建（保持 1.5/2.5 等视口下的无缝）
  // 同时检查是否切换到堆叠模式
  window.addEventListener("resize", debounce(() => {
    if (isMobileStackMode()) {
      // 切换到堆叠模式，重置并返回
      track.style.transform = 'none';
      track.style.transition = '';
      return;
    }
    build();
  }, 150));

  // ===== 添加触摸/拖拽支持（Pointer Events + touch fallback） =====
  let isDown = false;
  let startX = 0;
  let startY = 0;
  let deltaX = 0;
  let isScrolling = false; // 标记为垂直滚动以放行浏览器默认行为

  function onPointerDown(e) {
    // 在堆叠模式下禁用拖拽
    if (isMobileStackMode()) return;
    
    if (animating) return;
    // 接受 touch / pen / mouse
    isDown = true;
    isScrolling = false;
    startX = (e.touches ? e.touches[0].clientX : e.clientX);
    startY = (e.touches ? e.touches[0].clientY : e.clientY);
    deltaX = 0;
    // 在拖动时取消过渡以实现实时跟随
    track.style.transition = "none";
    // 如果支持 pointerId，尝试捕获
    if (e.pointerId && e.target.setPointerCapture) {
      try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function onPointerMove(e) {
    // 在堆叠模式下禁用拖拽
    if (isMobileStackMode()) return;
    
    if (!isDown) return;
    const clientX = (e.touches ? e.touches[0].clientX : e.clientX);
    const clientY = (e.touches ? e.touches[0].clientY : e.clientY);
    deltaX = clientX - startX;
    const deltaY = clientY - startY;

    // 如果检测到明显的垂直滑动，放弃横向交互，允许页面滚动
    if (!isScrolling && Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX)) {
      isScrolling = true;
      isDown = false; // 释放本次拖拽
      track.style.transition = ""; // 恢复过渡
      return;
    }

    // 阻止默认以避免在移动端触发页面水平惯性滚动
    if (!isScrolling && e.cancelable) e.preventDefault();

    // 实时移动轨道
    const base = index * stepPx();
    track.style.transform = `translate3d(${-(base) + deltaX}px,0,0)`;
  }

  function onPointerUp(e) {
    if (!isDown) return;
    isDown = false;
    if (e.pointerId && e.target.releasePointerCapture) {
      try { e.target.releasePointerCapture(e.pointerId); } catch (err) {}
    }

    // 恢复过渡，以便有动画地回弹或切换
    track.style.transition = "";

    const abs = Math.abs(deltaX);
    const threshold = Math.min(50, stepPx() * 0.25); // 触发切换的阈值

    if (abs > threshold) {
      // 左滑（deltaX < 0）前进，右滑后退
      if (deltaX < 0) {
        toNext();
      } else {
        toPrev();
      }
    } else {
      // 不满足阈值：回到当前索引位置
      animating = true; // 使 transitionend 在动画后解除节流
      update(false);
    }
  }

  // 兼容 pointer events、touch 和 mouse
  // 优先 pointer events（包含触控），再退回 touch 以兼容旧浏览器
  // 确保 viewport 允许横向平移手势：保留垂直滚动（pan-y）
  try {
    viewport.style.touchAction = 'pan-y';
  } catch (err) {}

  if (window.PointerEvent) {
    // pointerdown 不能是 passive，这样后续 move 中的 preventDefault 才有效
    viewport.addEventListener('pointerdown', onPointerDown, { passive: false });
    // 在 document 层也监听 move/up，以便手指移出 viewport 时仍能接收事件
    document.addEventListener('pointermove', onPointerMove, { passive: false });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointercancel', onPointerUp, { passive: true });
    viewport.addEventListener('pointerleave', onPointerUp, { passive: true });
  } else {
    // touch fallback
    // touchstart 同样不能是 passive，以便后续可以 preventDefault
    viewport.addEventListener('touchstart', onPointerDown, { passive: false });
    // document 级别监听，避免手指滑出容器导致事件中断
    document.addEventListener('touchmove', onPointerMove, { passive: false });
    document.addEventListener('touchend', onPointerUp, { passive: true });
    document.addEventListener('touchcancel', onPointerUp, { passive: true });
    // mouse 支持
    viewport.addEventListener('mousedown', (e) => onPointerDown(e));
    document.addEventListener('mousemove', (e) => onPointerMove(e));
    document.addEventListener('mouseup', (e) => onPointerUp(e));
  }

  // ===== end touch support =====

  build();

  // 使卡片主体可点击（除非点击在链接、按钮或表单元素上），点击时跳转到卡片内的按钮链接
  (function enableCardBodyClick() {
    // 为所有卡片主体添加手型光标提示
    track.querySelectorAll('.mt-community-hotweek__card-body').forEach(b => {
      b.style.cursor = 'pointer';
    });

    track.addEventListener('click', (e) => {
      // 如果点击来源是可交互元素，放行（避免双重触发）
      if (e.target.closest('a,button,input,select,textarea')) return;

      const body = e.target.closest('.mt-community-hotweek__card-body');
      if (!body) return;
      const card = body.closest('.mt-community-hotweek__card');
      if (!card) return;
      const link = card.querySelector('.mt-community-hotweek__btn');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = link.getAttribute('target');
      if (target === '_blank') {
        window.open(href, '_blank');
      } else {
        window.location.href = href;
      }
    }, { passive: true });
  })();

  function debounce(fn, wait) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }
}
