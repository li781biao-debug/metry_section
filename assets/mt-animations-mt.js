// animations2.js
// 作用：当带有指定类名的容器进入视口时，容器「里面」的子元素会从上到下依次渐显（淡入+上移动效）

(function () {
  var supportIO = 'IntersectionObserver' in window;

  var DEFAULT_OPTIONS = {
    containerSelector: '.mt-anim-box', // 外层容器类名（你可以改）
    itemSelector: null,                // 内部需要动效的子元素选择器（可选，不填时默认用容器的直接子元素）
    delayStep:100,                    // 每个子元素之间的延迟（毫秒）
    once: true,                        // 是否只触发一次
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  };

  /**
   * 初始化容器内依次渐显动效
   * @param {Object} options
   * @param {string} options.containerSelector  容器选择器，默认 '.mt-anim-box'
   * @param {string} options.itemSelector       子项选择器，默认容器的直接 children
   * @param {number} options.delayStep          间隔时间（毫秒）
   * @param {boolean} options.once              是否只触发一次
   * @param {string} options.rootMargin
   * @param {number|number[]} options.threshold
   */
  function initInnerStaggerAnimations(options) {
    options = options || {};
    var cfg = {
      containerSelector: options.containerSelector || DEFAULT_OPTIONS.containerSelector,
      itemSelector: options.itemSelector || DEFAULT_OPTIONS.itemSelector,
      delayStep: typeof options.delayStep === 'number' ? options.delayStep : DEFAULT_OPTIONS.delayStep,
      once: options.once !== undefined ? options.once : DEFAULT_OPTIONS.once,
      rootMargin: options.rootMargin || DEFAULT_OPTIONS.rootMargin,
      threshold: options.threshold || DEFAULT_OPTIONS.threshold
    };

    var containers = document.querySelectorAll(cfg.containerSelector);
    if (!containers.length) return;

    // 如果不支持 IntersectionObserver，则直接展示所有子元素
    if (!supportIO) {
      forEachNodeList(containers, function (container) {
        revealChildren(container, cfg, true);
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var container = entry.target;
          revealChildren(container, cfg, false);
          if (cfg.once) {
            observer.unobserve(container);
          }
        }
      });
    }, {
      root: null,
      rootMargin: cfg.rootMargin,
      threshold: cfg.threshold
    });

    forEachNodeList(containers, function (container) {
      observer.observe(container);
    });
  }

  // 不启用动效时，直接把所有容器里的子元素显示出来
  function revealAllInnerImmediately() {
    var cfg = {
      containerSelector: DEFAULT_OPTIONS.containerSelector,
      itemSelector: DEFAULT_OPTIONS.itemSelector,
      delayStep: DEFAULT_OPTIONS.delayStep,
      once: DEFAULT_OPTIONS.once,
      rootMargin: DEFAULT_OPTIONS.rootMargin,
      threshold: DEFAULT_OPTIONS.threshold
    };

    var containers = document.querySelectorAll(cfg.containerSelector);
    if (!containers.length) return;

    forEachNodeList(containers, function (container) {
      revealChildren(container, cfg, true);
    });
  }

  // 按顺序显示容器内部的子元素
  function revealChildren(container, cfg, noDelay) {
    var items;

    if (cfg.itemSelector) {
      items = container.querySelectorAll(cfg.itemSelector);
    } else {
      items = container.children;
    }

    if (!items || !items.length) return;

    var index = 0;
    forEachNodeList(items, function (item) {
      // 确保初始有隐藏类
      item.classList.add('mt-anim-item');

      if (noDelay) {
        item.classList.add('mt-anim-item-visible');
        return;
      }

      var delay = index * cfg.delayStep;
      // 用行内样式控制延迟，方便灵活
      item.style.transitionDelay = (delay / 1000) + 's';

      setTimeout(function () {
        item.classList.add('mt-anim-item-visible');
      }, delay);

      index++;
    });
  }

  function forEachNodeList(nodeList, cb) {
    if (!nodeList) return;
    if (nodeList.forEach) {
      nodeList.forEach(cb);
    } else {
      Array.prototype.forEach.call(nodeList, cb);
    }
  }

  // 判断当前是否在页面顶部（用于控制是否启用动效）
  function isAtTop() {
    var scrollTop = window.pageYOffset ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    return scrollTop < 20; // 距离顶部小于 20px 视为在顶部
  }

  // DOM 就绪后自动初始化（仅在从顶部进入页面时启用）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (isAtTop()) {
        initInnerStaggerAnimations();
      } else {
        // 如果不是从顶部进入页面，则不做动效，直接显示内容
        revealAllInnerImmediately();
      }
    });
  } else {
    if (isAtTop()) {
      initInnerStaggerAnimations();
    } else {
      revealAllInnerImmediately();
    }
  }

  // 暴露到全局，方便你在别的地方手动调用或重新初始化
  window.MTInnerAnimations = {
    init: initInnerStaggerAnimations
  };
})();

// animations2.js

(function () {
    // 是否支持 IntersectionObserver
    var supportIO = 'IntersectionObserver' in window;
  
    // 默认选项
    var DEFAULT_OPTIONS = {
      rootMargin: '0px 0px -10% 0px', // 提前一点触发
      threshold: 0.1,                 // 可见 10% 就触发
      once: true                      // 只触发一次
    };
  
    /**
     * 初始化动画库
     * @param {Object} options - 选项（可选）
     * @param {string} options.selector - 需要动画的盒子选择器，默认 '.mt-anim'
     * @param {string} options.rootMargin
     * @param {number|number[]} options.threshold
     * @param {boolean} options.once
     */
    function initScrollAnimations(options) {
      options = options || {};
      var selector = options.selector || '.mt-anim';
  
      var config = {
        root: null,
        rootMargin: options.rootMargin || DEFAULT_OPTIONS.rootMargin,
        threshold: options.threshold || DEFAULT_OPTIONS.threshold
      };
  
      var elements = document.querySelectorAll(selector);
      if (!elements.length) return;
  
      // 不支持 IntersectionObserver 的降级处理：直接加上 "已显示" 的类
      if (!supportIO) {
        elements.forEach
          ? elements.forEach(showElementNow)
          : Array.prototype.forEach.call(elements, showElementNow);
        return;
      }
  
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.classList.add('mt-anim-visible');
  
            if (options.once !== false && DEFAULT_OPTIONS.once) {
              observer.unobserve(el);
            }
          }
        });
      }, config);
  
      elements.forEach
        ? elements.forEach(function (el) { observer.observe(el); })
        : Array.prototype.forEach.call(elements, function (el) { observer.observe(el); });
    }
  
    function showElementNow(el) {
      el.classList.add('mt-anim-visible');
    }
  
    // 自动初始化（DOM 就绪后，仅在从顶部进入页面时启用；
    // 如果不是从顶部进入，则直接显示元素）
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        var atTop = typeof isAtTop === 'function'
          ? isAtTop()
          : (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0) < 20;

        if (atTop) {
          initScrollAnimations();
        } else {
          // 不启用滚动动效时，直接显示所有 .mt-anim 元素
          var elements = document.querySelectorAll('.mt-anim');
          if (elements && elements.length) {
            elements.forEach
              ? elements.forEach(showElementNow)
              : Array.prototype.forEach.call(elements, showElementNow);
          }
        }
      });
    } else {
      var atTopNow = typeof isAtTop === 'function'
        ? isAtTop()
        : (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0) < 20;

      if (atTopNow) {
        initScrollAnimations();
      } else {
        var elementsNow = document.querySelectorAll('.mt-anim');
        if (elementsNow && elementsNow.length) {
          elementsNow.forEach
            ? elementsNow.forEach(showElementNow)
            : Array.prototype.forEach.call(elementsNow, showElementNow);
        }
      }
    }
  
    // 暴露到全局，方便手动调用或重新初始化
    window.MTAnimations = {
      init: initScrollAnimations
    };
  })();