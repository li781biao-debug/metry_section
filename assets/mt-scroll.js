// 等待 GSAP 和 ScrollTrigger 加载
function waitForGSAP() {
  return new Promise((resolve) => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      resolve();
    } else {
      const checkInterval = setInterval(() => {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
          gsap.registerPlugin(ScrollTrigger);
          clearInterval(checkInterval);
          resolve();
        }
      }, 50);
    }
  });
}

// 等待DOM和GSAP加载完成
document.addEventListener('DOMContentLoaded', async function() {
  // 检查屏幕宽度，只有 >= 768px 才启用此效果
  const screenWidth = window.innerWidth || document.documentElement.clientWidth;
  if (screenWidth < 768) {
    console.log('屏幕宽度小于768px，不启用滚动切换效果');
    return;
  }
  
  // 等待 GSAP 加载
  await waitForGSAP();
  
  // 获取 main 标签下的直接子元素
  const main = document.querySelector('main');
  if (!main) {
    console.log('未找到 main 标签');
    return;
  }
  
  const children = Array.from(main.children);
  console.log(`找到 ${children.length} 个子组件`);
  
  // 只处理前3个组件
  const targetComponents = children.slice(0, 3);
  const totalComponents = children.length;
  
  // 初始化组件样式
  function initComponents() {
    children.forEach((child, index) => {
      child.style.position = 'relative';
      child.style.zIndex = totalComponents - index; // 后面的组件层级更高
    });
  }
  
  initComponents();
  
  const windowHeight = window.innerHeight || document.documentElement.clientHeight;
  let isAnimating = false;
  let lastTriggerTime = 0;
  const TRIGGER_COOLDOWN = 1500; // 冷却时间1.5秒
  const scrollTriggers = []; // 保存 ScrollTrigger 实例
  
  // 等待一帧，确保组件已经渲染完成
  requestAnimationFrame(() => {
    // 为前3个组件创建 ScrollTrigger
    targetComponents.forEach((component, index) => {
    if (index >= 2) {
      // 第3个组件只检测到底部，不触发切换
      ScrollTrigger.create({
        trigger: component,
        start: 'bottom bottom',
        onEnter: () => {
          const componentNumber = getChineseNumber(index + 1);
          console.log(`${componentNumber}组件已滑动到底部`);
        }
      });
      return;
    }
    
    const nextComponent = children[index + 1];
    if (!nextComponent) return;
    
    // 检测组件高度，决定使用哪种触发方式
    // 使用多种方法获取高度，确保准确性
    const componentHeight = Math.max(
      component.offsetHeight,
      component.scrollHeight,
      component.getBoundingClientRect().height
    );
    const isShortComponent = componentHeight <= windowHeight;
    
    console.log(`组件${index + 1}高度: ${componentHeight}, 屏幕高度: ${windowHeight}, 是否短组件: ${isShortComponent}`);
    
    let st;
    
    if (isShortComponent) {
      // 如果组件高度 <= 屏幕高度，当下一个组件开始进入视口时触发
      // 使用下一个组件作为 trigger，当它的顶部到达视口顶部时触发
      st = ScrollTrigger.create({
        trigger: nextComponent,
        start: 'top top',
        end: 'top top',
        onEnter: () => {
          if (isAnimating) {
            return;
          }
          
          // 检查冷却时间
          const now = Date.now();
          if (now - lastTriggerTime < TRIGGER_COOLDOWN) {
            return;
          }
          
          // 验证下一个组件顶部是否真的在视口顶部附近
          const nextRect = nextComponent.getBoundingClientRect();
          const threshold = 20;
          if (Math.abs(nextRect.top) > threshold) {
            return;
          }
          
          const componentNumber = getChineseNumber(index + 1);
          console.log(`${componentNumber}组件已滑动到底部 (短组件，下一个组件进入视口)`);
          
          // 临时禁用这个 ScrollTrigger，防止重复触发
          st.disable();
          lastTriggerTime = now;
          
          triggerSlideUp(index, component, nextComponent, st);
        },
        toggleActions: 'play none none none'
      });
    } else {
      // 如果组件高度 > 屏幕高度，当组件底部到达视口底部时触发
      st = ScrollTrigger.create({
        trigger: component,
        start: 'bottom bottom',
        end: 'bottom bottom',
        onEnter: () => {
          if (isAnimating) {
            return;
          }
          
          // 检查冷却时间
          const now = Date.now();
          if (now - lastTriggerTime < TRIGGER_COOLDOWN) {
            return;
          }
          
          // 验证组件底部是否真的在视口底部附近
          const rect = component.getBoundingClientRect();
          const threshold = 50; // 增加阈值，允许更大的误差
          const distanceFromBottom = Math.abs(rect.bottom - windowHeight);
          
          // 组件底部应该在视口底部附近（允许一定误差）
          if (distanceFromBottom > threshold) {
            console.log(`[验证失败] 组件${index + 1}底部距离视口底部: ${distanceFromBottom}px, 阈值: ${threshold}px`);
            return;
          }
          
          console.log(`[验证通过] 组件${index + 1}底部距离视口底部: ${distanceFromBottom}px`);
          
          const componentNumber = getChineseNumber(index + 1);
          console.log(`${componentNumber}组件已滑动到底部 (长组件，底部到达视口底部)`);
          
          // 临时禁用这个 ScrollTrigger，防止重复触发
          st.disable();
          lastTriggerTime = now;
          
          triggerSlideUp(index, component, nextComponent, st);
        },
        toggleActions: 'play none none none'
      });
    }
    
      scrollTriggers.push(st);
    });
    
    // 刷新 ScrollTrigger
    ScrollTrigger.refresh();
  });
  
  // 触发下一个组件滑上来的动画
  function triggerSlideUp(currentIndex, currentComponent, nextComponent, scrollTriggerInstance) {
    if (isAnimating) return;
    
    isAnimating = true;
    console.log(`[切换动画] 开始切换，从第${currentIndex + 1}个组件到第${currentIndex + 2}个组件`);
    
    // 保存下一个组件在文档中的原始位置
    const nextRect = nextComponent.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const nextComponentOriginalTop = nextRect.top + scrollTop;
    
    // 阻止页面滚动
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    // 设置下一个组件的初始位置和状态（在视口底部，使用clip-path从底部开始显示）
    gsap.set(nextComponent, {
      position: 'fixed',
      bottom: 0, // 从底部对齐
      left: 0,
      width: '100%',
      height: windowHeight, // 设置固定高度
      zIndex: 1000,
      overflow: 'hidden', // 隐藏溢出内容
      clipPath: 'inset(100% 0 0 0)', // 初始状态：从顶部裁剪100%，只显示底部0%（即高度为0）
      immediateRender: true
    });
    
    // 创建动画时间线
    const tl = gsap.timeline({
      onComplete: () => {
        // 先滚动到下一个组件的原始位置
        window.scrollTo({
          top: nextComponentOriginalTop,
          behavior: 'auto'
        });
        
        // 等待滚动完成后再恢复组件样式
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            // 恢复下一个组件的样式
            gsap.set(nextComponent, {
              position: '',
              bottom: '',
              left: '',
              width: '',
              height: '',
              zIndex: '',
              overflow: '',
              clipPath: 'none', // 恢复为不裁剪
              clearProps: 'all'
            });
            
            // 恢复页面滚动
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            
            console.log(`[切换动画] 动画完成，组件样式已恢复`);
            
            // 稍微延迟一下再恢复滚动状态
            setTimeout(() => {
              // 再次确认滚动位置
              const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
              if (Math.abs(currentScroll - nextComponentOriginalTop) > 50) {
                window.scrollTo({
                  top: nextComponentOriginalTop,
                  behavior: 'auto'
                });
              }
              
              isAnimating = false;
              
              // 刷新 ScrollTrigger
              ScrollTrigger.refresh();
              
              // 重新启用所有 ScrollTrigger，允许每次滚动到底部都能触发切换
              setTimeout(() => {
                // 重新启用当前组件的 ScrollTrigger，允许下次再次触发
                if (scrollTriggerInstance) {
                  scrollTriggerInstance.enable();
                  scrollTriggerInstance.refresh();
                }
                
                // 确保所有 ScrollTrigger 都是启用的
                scrollTriggers.forEach((st, idx) => {
                  if (st && idx < 2) { // 只处理前2个组件
                    st.enable();
                    st.refresh();
                  }
                });
              }, 200);
            }, 100);
          });
        });
      }
    });
    
    // 下一个组件从底部推上来（使用clip-path从底部逐渐向上显示）
    // clip-path: inset(100% 0 0 0) -> inset(0% 0 0 0)
    // 从顶部裁剪100%（高度为0）到不裁剪（全部显示）
    tl.to(nextComponent, {
      clipPath: 'inset(0% 0 0 0)', // 从0%裁剪到0%（即全部显示），从底部向上展开
      duration: 3,
      ease: 'power2.out' // 使用out缓动，让展开更自然
    });
  }
  
  // 将数字转换为中文数字
  function getChineseNumber(num) {
    const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (num <= 10) {
      return chineseNumbers[num - 1];
    } else {
      return num.toString();
    }
  }
});
