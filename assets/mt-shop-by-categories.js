document.addEventListener('DOMContentLoaded', function () {
  const sections = document.querySelectorAll('[id^="shop-categories-"]');
  sections.forEach(section => {
    const track = section.querySelector('.mt-shop-categories__track');
    if (!track) return;

    const items = section.querySelectorAll('.mt-shop-categories__item');
    const prevButtons = section.querySelectorAll('.prev');
    const nextButtons = section.querySelectorAll('.next');
    const currentEls = section.querySelectorAll('.current');
    const totalEls = section.querySelectorAll('.total');

    let index = 0;

    function itemsPerPage() {
      return window.innerWidth <= 768 ? 1 : window.innerWidth <= 1024 ? 2 : 4;
    }

    function getGap() {
      const style = window.getComputedStyle(track);
      return parseFloat(style.gap) || 24;
    }

    function update() {
      const perPage = itemsPerPage();
      const maxIndex = Math.max(0, items.length - perPage);
      const totalPositions = maxIndex + 1;

      if (index > maxIndex) index = maxIndex;
      if (index < 0) index = 0;

      currentEls.forEach(el => el.textContent = index + 1);
      totalEls.forEach(el => el.textContent = totalPositions);

      const gap = getGap();
      const itemWidth = items[0].getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${index * itemWidth}px)`;
    }

    prevButtons.forEach(btn => btn.addEventListener('click', () => {
      index = Math.max(0, index - 1);
      update();
    }));

    nextButtons.forEach(btn => btn.addEventListener('click', () => {
      const perPage = itemsPerPage();
      const maxIndex = Math.max(0, items.length - perPage);
      index = Math.min(index + 1, maxIndex);
      update();
    }));

    window.addEventListener('resize', () => requestAnimationFrame(update));

    update();
  });
});
