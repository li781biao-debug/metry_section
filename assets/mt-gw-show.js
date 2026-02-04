/**
 * mt-show 滚动动画模块
 * 使用 GSAP ScrollTrigger 实现阶段式滚动动画
 */

(function() {
  'use strict';

  function initMtShow() {
    // 等待 GSAP 和 ScrollTrigger 加载
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(initMtShow, 100);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // 查找所有 mt-show-section
    const sections = document.querySelectorAll('.mt-show-section');
    
    if (sections.length === 0) {
      return;
    }

    sections.forEach((section) => {
      initSection(section);
    });

    // 刷新 ScrollTrigger
    ScrollTrigger.refresh();
  }

  function initSection(section) {
    const sectionId = section.dataset.sectionId;
    const stage1 = section.querySelector('.mt-show-stage-1');
    const stagesWrapper = section.querySelector('.mt-show-stages-wrapper');
    const dataEl = section.querySelector('.mt-show-data');
  const globalSubtitleWrapper = section.querySelector('.mt-show-global-subtitle-wrapper');
  const subtitleWrapper = section.querySelector('.mt-show-subtitle-wrapper');
  const subtitleItems = section.querySelectorAll('.mt-show-subtitle-item');
  const imageWrapper = section.querySelector('.mt-show-image-wrapper');
  const imageEl = section.querySelector('.mt-show-image');
  const imageWrapperBox = section.querySelector('.mt-show-image-wrapper-box');
  // 移动端底部标题（只在移动端需要处理）
  const mobileBottomTitle = section.querySelector('.mt-show-m-bottom-title');
    
    if (!stage1 || !stagesWrapper || !dataEl || !imageWrapper || !imageEl) {
      console.warn('mt-show: 缺少必要的元素', { stage1, stagesWrapper, dataEl, imageWrapper, imageEl });
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(dataEl.textContent || '{}');
    } catch (e) {
      console.warn('mt-show: JSON 解析失败', e);
      return;
    }

    const globalSubtitle = String(parsed.globalSubtitle || '').trim();
    const stages = Array.isArray(parsed.stages) ? parsed.stages : [];
    if (stages.length === 0) {
      console.warn('mt-show: stages 数据为空');
      return;
    }

    // 获取设置
    const animationDuration = parseFloat(section.dataset.animationDuration) || 0.5;
    const stageHeight = parseFloat(section.dataset.stageHeight) || 1;
    
    // 计算总滚动高度：section固定100vh，每个阶段占用stageHeight倍的视口高度
    const isMobile = window.innerWidth <= 767;
    const viewportHeight =  window.innerHeight;
    const stageScrollLen = viewportHeight * stageHeight;
    const totalScrollHeight = stages.length * stageScrollLen;
    
    // ---- 初始态：只显示主标题，红框内容全部隐藏 ----
    function hideContent() {
      // 为了防止快速滑动时 tween 还在进行，先把相关动画全部停掉
      if (globalSubtitleWrapper) {
        gsap.killTweensOf(globalSubtitleWrapper);
      }
      gsap.killTweensOf(subtitleItems);
      gsap.killTweensOf(imageWrapper);
      gsap.killTweensOf(imageEl);

      // 全局subtitle（绿色框）- 用父盒子控制
      if (globalSubtitleWrapper) {
        gsap.set(globalSubtitleWrapper, { y: 50, visibility: 'hidden', display: 'none' });
      }
      // 红色框subtitle：所有item隐藏
      subtitleItems.forEach((item) => {
        gsap.set(item, { marginLeft: -100, y: 50, display: 'none' });
      });
      // image
      imageEl.removeAttribute('src');
      imageEl.setAttribute('alt', '');
      gsap.set(imageEl, { opacity: 1 });
      gsap.set(imageWrapper, { y: 50, visibility: 'hidden', display: 'none' });
    }

    hideContent();

    // 创建主 ScrollTrigger - 固定整个section（100vh）
    let activeStageIndex = -1; // -1 代表只显示主标题
    let globalSubtitleShown = false; // 绿色框是否已显示
    let previousStageIndex = -1; // 记录上一个阶段索引，用于判断滚动方向

    // 阶段展示：绿色框（全局subtitle）第一个阶段出现后一直保持，红色框subtitle累加显示，图片每个阶段替换
    function showStageByIndex(nextIndex, isScrollingDown) {
      if (nextIndex < 0 || nextIndex >= stages.length) return;

      const cur = stages[nextIndex];
      
      // 为 mt-show-image-wrapper（父盒子）添加对应的阶段类名
      if (imageWrapper) {
        // 先移除所有阶段类名
        imageWrapper.classList.remove('mt-box1', 'mt-box2', 'mt-box3', 'mt-box4');
        // 根据阶段索引添加对应的类名（索引从0开始，类名从1开始）
        const boxClass = 'mt-box' + (nextIndex + 1);
        imageWrapper.classList.add(boxClass);
      }

      // 判断是否是第一个阶段
      const isFirstStage = nextIndex === 0;
      // 获取第一个subtitle item的显示状态
      const firstSubtitleItem = subtitleItems[0];
      const firstSubtitleVisible = firstSubtitleItem && gsap.getProperty(firstSubtitleItem, 'display') !== 'none';

      // 绿色框（全局subtitle）- 用父盒子控制：第一个阶段出现时显示，之后一直保持
      // 优化：确保第一个阶段时，globalSubtitleWrapper 和第一个 subtitleItem 同步显示
      if (globalSubtitleWrapper) {
        if (isFirstStage) {
          // 第一个阶段：确保 globalSubtitleWrapper 和第一个 subtitleItem 都显示
          if (!globalSubtitleShown || !firstSubtitleVisible) {
            // 如果 globalSubtitleWrapper 未显示，或者第一个 subtitleItem 未显示，则统一显示
            globalSubtitleShown = true;
            // 先停止之前的动画，避免冲突
            gsap.killTweensOf(globalSubtitleWrapper);
            // 首次显示：从100vh底部滑入
            gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: viewportHeight });
            gsap.to(globalSubtitleWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
          } else {
            // 都已显示，保持显示状态
            gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: 0 });
          }
        } else {
          // 非第一个阶段：如果已显示过，则保持显示；如果未显示过，也显示（防止状态不一致）
          if (globalSubtitleShown) {
            // 已显示则保持显示
            gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: 0 });
          } else {
            // 如果未显示过，也显示（防止因为状态不一致导致消失）
            globalSubtitleShown = true;
            gsap.killTweensOf(globalSubtitleWrapper);
            gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: 0 });
          }
        }
      }

      // 红色框subtitle：累加显示（每个阶段添加新的，旧的保持）
      // 显示从阶段0到当前阶段的所有subtitle item
      subtitleItems.forEach((item, itemIndex) => {
        const shouldShow = itemIndex <= nextIndex;
        const wasVisible = gsap.getProperty(item, 'display') !== 'none';
        
        if (shouldShow) {
          // 检查是否是新显示的（之前隐藏，现在要显示）
          const wasHidden = !wasVisible;
          const currentMarginLeft = parseFloat(gsap.getProperty(item, 'marginLeft') || 0);
          
          if (wasHidden) {
            // 先停止之前的动画，避免冲突
            gsap.killTweensOf(item);
            // 判断是否是首次显示（第一个item且是第一个阶段）
            const isFirstAppearance = itemIndex === 0 && nextIndex === 0;
            
            if (isFirstAppearance && isScrollingDown) {
              // 首次显示：从100vh底部滑入（与 globalSubtitleWrapper 同步）
              gsap.set(item, { display: 'inline-block', marginLeft: 0, y: viewportHeight });
              gsap.to(item, { 
                y: 0, 
                duration: animationDuration, 
                ease: 'linear'
              });
            } else if (isScrollingDown) {
              // 后续向下滚动：从左往右动画出现（使用 marginLeft 让右边元素挤过去）
              gsap.set(item, { display: 'inline-block', marginLeft: -100, y: 0 });
              gsap.to(item, { 
                marginLeft: 0, 
                duration: animationDuration, 
                ease: 'linear'
              });
            } else {
              // 向上滚动：从下方滑入
              gsap.set(item, { display: 'inline-block', y: 50, marginLeft: 0 });
              gsap.to(item, { 
                y: 0, 
                duration: animationDuration, 
                ease: 'linear'
              });
            }
          } else {
            // 已显示的item：如果正在隐藏动画中（marginLeft < 0），从当前位置平滑显示回来
            gsap.killTweensOf(item);
            if (currentMarginLeft < 0) {
              // 正在隐藏过程中，从当前位置平滑显示回来
              gsap.set(item, { display: 'inline-block' });
              gsap.to(item, { 
                marginLeft: 0, 
                duration: animationDuration, 
                ease: 'linear' 
              });
            } else {
              // 正常显示状态，保持显示
              gsap.set(item, { display: 'inline-block', marginLeft: 0, y: 0 });
            }
          }
        } else {
          // 需要隐藏的item：只在向上滚动时隐藏（累加显示，向下滚动时不应该隐藏）
          // 优化：第一个阶段的第一个item不应该被隐藏，除非滚动回初始状态
          if (itemIndex === 0 && isFirstStage) {
            // 第一个item在第一个阶段时不应该隐藏
            return;
          }
          
          if (wasVisible) {
            // 先停止之前的动画，避免冲突
            const currentMarginLeft = parseFloat(gsap.getProperty(item, 'marginLeft') || 0);
            gsap.killTweensOf(item);
            
            // 向上滚动时隐藏：从右向左移动（使用 marginLeft 让右边元素挤过来）
            // 从当前位置开始动画，确保平滑消失
            const startMarginLeft = currentMarginLeft < 0 ? currentMarginLeft : 0;
            gsap.set(item, { marginLeft: startMarginLeft });
            gsap.to(item, { 
              marginLeft: -100,
              duration: animationDuration, 
              ease: 'linear',
              onComplete: () => {
                gsap.set(item, { display: 'none' });
              }
            });
          } else {
            // 已经隐藏的item：直接设置隐藏状态
            gsap.set(item, { display: 'none', y: 50, marginLeft: -100 });
          }
        }
      });

      // image：每阶段替换并动效出现
      const nextImg = String(cur.image || '').trim();
      if (nextImg) {
        const currentImg = imageEl.getAttribute('src');
        const imageWasVisible = gsap.getProperty(imageWrapper, 'display') !== 'none';
        
        if (currentImg !== nextImg) {
          // 图片需要切换
          if (imageWasVisible) {
            // 图片已经显示过，只对图片元素添加淡入淡出效果切换
            // 先预加载新图片
            const newImg = new Image();
            const fadeDuration = animationDuration; // 增加过渡时长，让过渡更柔和
            
            newImg.onload = () => {
              // 图片加载完成后，先淡出当前图片
              gsap.to(imageEl, { 
                opacity: 0, 
                duration: fadeDuration * 0.5, 
                ease: 'linear',
                onComplete: () => {
                  // 切换图片源（此时图片已预加载，不会白屏）
                  imageEl.setAttribute('src', nextImg);
                  gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: 0 });
                  // 然后淡入新图片
                  gsap.to(imageEl, { 
                    opacity: 1, 
                    duration: fadeDuration * 0.5, 
                    ease: 'linear' 
                  });
                }
              });
            };
            newImg.onerror = () => {
              // 如果图片加载失败，直接切换（避免卡住）
              imageEl.setAttribute('src', nextImg);
              gsap.set(imageEl, { opacity: 1 });
              gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: 0 });
            };
            newImg.src = nextImg;
          } else {
            // 判断是否是首次显示（第一个阶段）
            const isFirstAppearance = nextIndex === 0;
            
            if (isFirstAppearance && isScrollingDown) {
              // 首次显示：从100vh底部滑入
              imageEl.setAttribute('src', nextImg);
              gsap.set(imageEl, { opacity: 1 });
              gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: viewportHeight });
              gsap.to(imageWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
            } else {
              // 后续首次显示：从下方出现
              imageEl.setAttribute('src', nextImg);
              gsap.set(imageEl, { opacity: 1 });
              gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: 50 });
              gsap.to(imageWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
            }
          }
        } else {
          // 图片相同，只需要确保显示
          if (!imageWasVisible) {
            // 判断是否是首次显示（第一个阶段）
            const isFirstAppearance = nextIndex === 0;
            
            if (isFirstAppearance && isScrollingDown) {
              // 首次显示：从100vh底部滑入
              gsap.set(imageEl, { opacity: 1 });
              gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: viewportHeight });
              gsap.to(imageWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
            } else {
              // 后续显示：从下方滑入
              gsap.set(imageEl, { opacity: 1 });
              gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: 50 });
              gsap.to(imageWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
            }
          } else {
            // 已显示：保持显示状态
            gsap.set(imageEl, { opacity: 1 });
            gsap.set(imageWrapper, { display: 'block', visibility: 'visible', y: 0 });
          }
        }
      }
    }

    const pinTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: `+=${totalScrollHeight}`,
      pin: true,
      pinSpacing: true,
      scrub: false,
      anticipatePin: 1,
      onEnter: () => {
        section.classList.add('mt-show-pinned');
        // 进入固定阶段时，移动端底部标题保持为固定定位（动效阶段）
        if (isMobile && mobileBottomTitle) {
          mobileBottomTitle.classList.remove('mt-show-m-bottom-title-normal');
        }
        // 进入 pin 时强制回到初始态：只显示主标题
        activeStageIndex = -1;
        previousStageIndex = -1;
        globalSubtitleShown = false;
        hideContent();
      },
      onLeave: () => {
        section.classList.remove('mt-show-pinned');
        // 离开固定区域（动效结束后），让移动端底部标题恢复正常文档流，避免被 bottom:-85px 截断
        if (isMobile && mobileBottomTitle) {
          mobileBottomTitle.classList.add('mt-show-m-bottom-title-normal');
        }
      },
      onEnterBack: () => {
        section.classList.add('mt-show-pinned');
        // 返回固定区域时，重新启用固定态的底部标题
        if (isMobile && mobileBottomTitle) {
          mobileBottomTitle.classList.remove('mt-show-m-bottom-title-normal');
        }
        // 回到 pin 时也回到初始态（避免编辑器刷新保留滚动导致直接跳到后面阶段）
        activeStageIndex = -1;
        previousStageIndex = -1;
        globalSubtitleShown = false;
        hideContent();
      },
      onLeaveBack: () => {
        section.classList.remove('mt-show-pinned');
        // 向上完全离开该 section 时，同样保持正常文档流，避免奇怪的悬浮
        if (isMobile && mobileBottomTitle) {
          mobileBottomTitle.classList.add('mt-show-m-bottom-title-normal');
        }
      },
      onUpdate: (self) => {
        // 刷新时只显示主标题；第一次产生滚动进度后才进入阶段1内容
        const local = self.progress * totalScrollHeight;
        const threshold = Math.max(10, stageScrollLen * 0.05); // 轻微滚动后才开始出现红框内容

        let nextIndex = -1;
        if (local >= threshold) {
          nextIndex = Math.min(stages.length - 1, Math.floor((local - threshold) / stageScrollLen));
        }

        if (nextIndex !== activeStageIndex) {
          // 判断滚动方向：向下滚动 nextIndex > previousStageIndex，向上滚动 nextIndex < previousStageIndex
          const isScrollingDown = nextIndex > previousStageIndex;
          
          activeStageIndex = nextIndex;
          if (activeStageIndex === -1) {
            // 回到初始状态：隐藏所有内容
            globalSubtitleShown = false;
            hideContent();
          } else {
            // 显示对应阶段的内容
            showStageByIndex(activeStageIndex, isScrollingDown);
            
            // 优化：确保第一个阶段时，所有元素都正确显示
            // 如果第一个阶段但第一个subtitle item未显示，强制显示
            if (activeStageIndex === 0) {
              const firstSubtitleItem = subtitleItems[0];
              if (firstSubtitleItem && gsap.getProperty(firstSubtitleItem, 'display') === 'none') {
                // 第一个subtitle item未显示，强制显示
                gsap.killTweensOf(firstSubtitleItem);
                gsap.set(firstSubtitleItem, { display: 'inline-block', marginLeft: 0, y: 0 });
              }
              // 确保 globalSubtitleWrapper 也显示（移除 globalSubtitle 条件检查，因为 wrapper 可能包含其他内容）
              if (globalSubtitleWrapper && !globalSubtitleShown) {
                globalSubtitleShown = true;
                gsap.killTweensOf(globalSubtitleWrapper);
                const currentDisplay = gsap.getProperty(globalSubtitleWrapper, 'display');
                if (currentDisplay === 'none') {
                  // 如果当前是隐藏状态，需要动画显示
                  gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: viewportHeight });
                  gsap.to(globalSubtitleWrapper, { y: 0, duration: animationDuration, ease: 'linear' });
                } else {
                  // 如果已经显示但状态不对，直接设置
                  gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: 0 });
                }
              } else if (globalSubtitleWrapper && globalSubtitleShown) {
                // 确保已显示的元素保持显示状态
                const currentDisplay = gsap.getProperty(globalSubtitleWrapper, 'display');
                if (currentDisplay === 'none') {
                  gsap.set(globalSubtitleWrapper, { display: 'flex', visibility: 'visible', y: 0 });
                }
              }
            }
          }
          
          previousStageIndex = activeStageIndex;
        }
      }
    });

    // 当完成所有阶段后，取消固定，允许滚动到下一个section
    // pinTrigger 的 end 已经设置为 totalHeight，所以会自动取消固定
  }

  // 初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMtShow);
  } else {
    initMtShow();
  }

  // 监听动态内容加载
  if (typeof document.addEventListener !== 'undefined') {
    document.addEventListener('shopify:section:load', function(event) {
      const section = event.detail.querySelector('.mt-show-section');
      if (section) {
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 100);
      }
    });
  }

})();
