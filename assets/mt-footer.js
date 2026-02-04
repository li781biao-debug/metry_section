;(function(){
  function createPanelFromSiblings(titleEl) {
    var panel = document.createElement('div');
    panel.className = 'mt-footer__panel';
    var nodesToMove = [];
    var n = titleEl.nextElementSibling;
    while (n) { nodesToMove.push(n); n = n.nextElementSibling; }
    nodesToMove.forEach(function(node){ panel.appendChild(node); });
    titleEl.insertAdjacentElement('afterend', panel);
    return panel;
  }

  function attachToggle(titleEl, panel, isOpenDefault) {
    // add icon if not exists
    if (!titleEl.querySelector('.mt-footer__toggle-icon')) {
      var icon = document.createElement('span');
      icon.className = 'mt-footer__toggle-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      titleEl.appendChild(icon);
    }

    function setOpen(open) {
      if (open) {
        panel.classList.add('is-open');
        titleEl.classList.add('is-open');
      } else {
        panel.classList.remove('is-open');
        titleEl.classList.remove('is-open');
      }
    }

    setOpen(!!isOpenDefault);

    titleEl.addEventListener('click', function(){
      var root = titleEl.closest('.mt-footer');
      if (!root) return;
      // close others within same column group
      var column = titleEl.closest('.mt-footer__left, .mt-footer__right') || root;
      column.querySelectorAll('.mt-footer__panel').forEach(function(p){ if (p !== panel) p.classList.remove('is-open'); });
      column.querySelectorAll('.mt-footer__title').forEach(function(t){ if (t !== titleEl) t.classList.remove('is-open'); });
      // toggle this
      var open = !panel.classList.contains('is-open');
      setOpen(open);
    });
  }

  function initContainer(container) {
    var firstOpenDone = false;
    container.querySelectorAll('.mt-footer__block').forEach(function(block){
      // only within blocks that contain at least one footer menu
      if (!block.querySelector('.mt-footer__menu')) return;

      var titles = Array.from(block.querySelectorAll('.mt-footer__title'));
      titles.forEach(function(titleEl){
        // verify this title has a menu between it and the next title (or block end)
        var hasMenuFollowing = false;
        var nextTitle = titleEl.nextElementSibling;
        while (nextTitle && !nextTitle.classList.contains('mt-footer__title')) {
          if (nextTitle.classList && nextTitle.classList.contains('mt-footer__menu')) { hasMenuFollowing = true; break; }
          nextTitle = nextTitle.nextElementSibling;
        }
        if (!hasMenuFollowing) return;

        var panel = titleEl.nextElementSibling && titleEl.nextElementSibling.classList.contains('mt-footer__panel')
          ? titleEl.nextElementSibling
          : (function(){
              // collect siblings until the next title to form this panel
              var panelEl = document.createElement('div');
              panelEl.className = 'mt-footer__panel';
              var n = titleEl.nextElementSibling;
              var siblings = [];
              while (n && !n.classList.contains('mt-footer__title')) { siblings.push(n); n = n.nextElementSibling; }
              siblings.forEach(function(node){ panelEl.appendChild(node); });
              titleEl.insertAdjacentElement('afterend', panelEl);
              return panelEl;
            })();

        titleEl.classList.add('has-toggle');
        attachToggle(titleEl, panel, !firstOpenDone);
        firstOpenDone = true;
      });
    });
  }

  function initMobileAccordions(){
    if (!window.matchMedia('(max-width: 749px)').matches) return;
    var roots = document.querySelectorAll('.mt-footer');
    if (!roots.length) return;
    roots.forEach(function(root){
      var left = root.querySelector('.mt-footer__left');
      var right = root.querySelector('.mt-footer__right');
      if (left) initContainer(left);
      if (right) initContainer(right);
    });
  }

  document.addEventListener('DOMContentLoaded', initMobileAccordions);
})();


