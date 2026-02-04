/**
 * Hero Section - YOS (Yard Operating System)
 * 滚动驱动的文字淡出与字母聚拢动画
 */

class HeroSection {
  constructor(element) {
    this.section = element;
    this.canvas = this.section.querySelector('.grid-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    
    // 从 data 属性获取配置
    this.bgColor = this.section.dataset.bgColor || '#0a4d3c';
    this.textColor = this.section.dataset.textColor || '#ffffff';
    this.gridColor = this.section.dataset.gridColor || '#ffffff';
    this.completedBgColor = this.section.dataset.completedBgColor || '#ffffff';
    this.completedTextColor = this.section.dataset.completedTextColor || '#000000';
    this.completedGridColor = this.section.dataset.completedGridColor || '#000000';
    this.textLine1 = this.section.dataset.textLine1 || "That's the";
    this.subtitle = this.section.dataset.subtitle || 'Yard Operating System™';
    
    // 动画元素
    this.fullText = this.section.querySelector('.hero-full-text');
    this.yosLayer = this.section.querySelector('.hero-yos-layer');
    this.scrollHint = this.section.querySelector('.hero-scroll-hint');
    
    // 动态生成字母
    this.generateLetters();
    
    // 获取生成后的元素
    this.fullTextWords = this.section.querySelectorAll('.full-text-word');
    this.yosLetters = this.section.querySelectorAll('.yos-letter');
    
    // 获取所有单词和字母
    this.words = [];
    this.fullTextWords.forEach(wordElement => {
      const letters = wordElement.querySelectorAll('.letter');
      this.words.push({
        element: wordElement,
        letters: Array.from(letters),
        firstLetter: letters[0]
      });
    });
    
    // 网格动画参数
    this.gridParams = {
      rows: 20,
      cols: 20,
      time: 0,
      speed: 0.02
    };
    
    // 水波纹参数
    this.ripples = [];
    this.rippleInterval = 2000; // 每2秒产生一个新波纹
    this.lastRippleTime = 0;

    // 动画阶段参数
    this.scrollPhases = {
      // 阶段1: 字母从后向前淡化，YOS 层显示 (0-40%)
      lettersFadeOut: { start: 0, end: 0.4 },
      // 阶段2: YOS 层聚拢 (40-80%)
      lettersConverge: { start: 0.4, end: 0.8 },
      // 背景颜色变换阶段：聚拢完成时立即触发 (80%)
      backgroundTransition: { start: 0.8, end: 0.8 }
    };

    this.init();
  }

  generateLetters() {
    // 将副标题拆分为单词
    const words = this.subtitle.trim().split(/\s+/);
    
    // 生成完整文本的字母
    this.fullText.innerHTML = '';
    words.forEach((word, index) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'full-text-word';
      wordSpan.dataset.word = word;
      
      // 将单词拆分为字母
      const letters = word.split('');
      letters.forEach(letter => {
        const letterSpan = document.createElement('span');
        letterSpan.className = 'letter';
        letterSpan.textContent = letter;
        wordSpan.appendChild(letterSpan);
      });
      
      this.fullText.appendChild(wordSpan);
    });
    
    // 生成 YOS 层的字母（取每个单词的首字母）
    this.yosLayer.innerHTML = '';
    words.forEach((word, index) => {
      const firstLetter = word.charAt(0);
      const yosSpan = document.createElement('span');
      yosSpan.className = 'yos-letter';
      yosSpan.dataset.index = index;
      yosSpan.textContent = firstLetter;
      this.yosLayer.appendChild(yosSpan);
    });
  }

  init() {
    // 初始化 Canvas
    if (this.canvas && this.ctx) {
      this.setupCanvas();
      this.startGridAnimation();
    }

    // 设置初始状态
    this.setInitialState();

    // 添加滚动监听
    this.setupScrollListener();

    // 窗口大小改变时重新设置
    window.addEventListener('resize', () => {
      if (this.canvas) {
        this.setupCanvas();
      }
      this.updateScrollAnimation();
    });

    // 初始更新
    this.updateScrollAnimation();
  }

  setInitialState() {
    // 所有字母初始可见
    this.words.forEach(word => {
      word.letters.forEach(letter => {
        letter.style.opacity = '1';
        letter.style.transform = 'none';
      });
    });

    // YOS 层初始不可见
    this.yosLetters.forEach(letter => {
      letter.style.opacity = '0';
      letter.style.transform = 'none';
    });
  }

  setupCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  startGridAnimation() {
    const animate = (timestamp = 0) => {
      this.drawGrid();
      this.drawRipples(timestamp);
      this.gridParams.time += this.gridParams.speed;
      requestAnimationFrame(animate);
    };
    animate();
  }

  drawGrid() {
    if (!this.ctx || !this.canvas) return;

    const width = this.canvas.width / window.devicePixelRatio;
    const height = this.canvas.height / window.devicePixelRatio;

    // 清空画布
    this.ctx.clearRect(0, 0, width, height);

    // 根据完成状态选择网格颜色
    const isCompleted = this.section.classList.contains('is-completed');
    let gridRGB;
    
    if (isCompleted) {
      // 聚拢完成后使用配置的聚拢后网格颜色
      gridRGB = this.hexToRgb(this.completedGridColor);
    } else {
      // 动画中或聚拢前使用配置的网格颜色
      gridRGB = this.hexToRgb(this.gridColor);
    }
    
    this.ctx.strokeStyle = `rgba(${gridRGB.r}, ${gridRGB.g}, ${gridRGB.b}, 0.3)`;
    this.ctx.lineWidth = 1;

    const cellWidth = width / this.gridParams.cols;
    const cellHeight = height / this.gridParams.rows;

    // 绘制动态网格
    for (let i = 0; i <= this.gridParams.rows; i++) {
      this.ctx.beginPath();
      for (let j = 0; j <= this.gridParams.cols; j++) {
        const x = j * cellWidth;
        // 添加正弦波动效果
        const offset = Math.sin(this.gridParams.time + (i + j) * 0.1) * 3;
        const y = i * cellHeight + offset;

        if (j === 0) {
          this.ctx.moveTo(x, y);
        } else {
          this.ctx.lineTo(x, y);
        }
      }
      this.ctx.stroke();
    }

    // 绘制垂直线
    for (let j = 0; j <= this.gridParams.cols; j++) {
      this.ctx.beginPath();
      for (let i = 0; i <= this.gridParams.rows; i++) {
        const y = i * cellHeight;
        // 添加正弦波动效果
        const offset = Math.sin(this.gridParams.time + (i + j) * 0.1) * 3;
        const x = j * cellWidth + offset;

        if (i === 0) {
          this.ctx.moveTo(x, y);
        } else {
          this.ctx.lineTo(x, y);
        }
      }
      this.ctx.stroke();
    }
  }

  drawRipples(timestamp) {
    if (!this.ctx || !this.canvas) return;
    if (!timestamp) return; // 如果没有 timestamp，跳过

    const width = this.canvas.width / window.devicePixelRatio;
    const height = this.canvas.height / window.devicePixelRatio;

    // 中心点
    const centerX = width / 2;
    const centerY = height / 2;

    // 创建新的波纹
    if (!this.lastRippleTime || timestamp - this.lastRippleTime > this.rippleInterval) {
      this.ripples.push({
        startTime: timestamp,
        maxRadius: Math.max(width, height) * 0.8, // 最大半径增大到0.8
        duration: 4000 // 持续4秒，更慢更明显
      });
      this.lastRippleTime = timestamp;
    }

    // 绘制所有活跃的波纹
    this.ripples = this.ripples.filter(ripple => {
      const elapsed = timestamp - ripple.startTime;
      const progress = elapsed / ripple.duration;

      // 波纹消失后移除
      if (progress >= 1) return false;

      // 计算当前半径
      const currentRadius = ripple.maxRadius * progress;

      // 保持100%不透明度
      const opacity = 1.0;

      // 根据完成状态选择波纹颜色
      const isCompleted = this.section.classList.contains('is-completed');
      const isActive = this.section.classList.contains('is-active');
      let r, g, b;
      
      if (isCompleted) {
        // 聚拢完成后：使用聚拢后的背景颜色（与CSS保持一致）
        const completedBgRGB = this.hexToRgb(this.completedBgColor);
        r = completedBgRGB.r;
        g = completedBgRGB.g;
        b = completedBgRGB.b;
      } else {
        // 聚拢前或动画进行中：使用原始背景颜色
        const bgRGB = this.hexToRgb(this.bgColor);
        r = bgRGB.r;
        g = bgRGB.g;
        b = bgRGB.b;
      }

      // 波纹厚度（加厚到80px）
      const rippleThickness = 300;

      // 绘制波纹带（使用背景色完全遮盖网格线）
      // 内圈 - 完全透明
      const innerRadius = Math.max(0, currentRadius - rippleThickness);
      const outerRadius = currentRadius;

      // 创建从内到外的渐变，中间最不透明
      const gradient = this.ctx.createRadialGradient(
        centerX, centerY, innerRadius, 
        centerX, centerY, outerRadius
      );
      
      // 渐变：从透明 -> 背景色（完全不透明）-> 透明
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
      gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${opacity * 0.9})`);
      gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${opacity})`);
      gradient.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${opacity * 0.9})`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      
      // 绘制波纹圆环（只填充，不绘制边线）
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
      this.ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2, true); // 反向绘制内圈
      this.ctx.fillStyle = gradient;
      this.ctx.fill();

      return true; // 保留这个波纹
    });
  }

  updateScrollAnimation() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const sectionTop = this.section.offsetTop;
    const sectionHeight = this.section.offsetHeight;
    const viewportHeight = window.innerHeight;

    // 计算相对于组件的滚动位置
    const relativeScroll = scrollTop - sectionTop;
    
    // 动画持续时间：需要滚动 2 个视口高度来完成动画
    const animationDuration = viewportHeight * 2;
    
    // 组件是否应该被激活（固定）
    // 只在动画进行中固定，动画完成后就不再固定
    const shouldBeActive = relativeScroll >= 0 && relativeScroll < animationDuration;
    const isCompleted = relativeScroll >= animationDuration;
    
    // 计算动画进度以确定背景颜色变换时机
    const progress = Math.min(Math.max(relativeScroll / animationDuration, 0), 1);
    const isConvergeCompleted = progress >= this.scrollPhases.backgroundTransition.start;

    // 添加或移除激活状态
    if (shouldBeActive) {
      this.section.classList.add('is-active');
      // 文字聚拢完成后立即切换背景颜色
      if (isConvergeCompleted) {
        this.section.classList.add('is-completed');
      } else {
        this.section.classList.remove('is-completed');
      }
    } else if (isCompleted) {
      this.section.classList.remove('is-active');
      this.section.classList.add('is-completed');
    } else {
      this.section.classList.remove('is-active');
      this.section.classList.remove('is-completed');
    }

    // 计算动画进度
    if (relativeScroll >= 0 && relativeScroll < animationDuration) {
      // 动画进行中
      const progress = Math.min(Math.max(relativeScroll / animationDuration, 0), 1);

      // 阶段1: 字母从后向前淡化
      this.animateLettersFadeOut(progress);

      // 阶段2: 首字母聚拢
      this.animateLettersConverge(progress);

      // 滚动提示在开始滚动后淡出
      if (this.scrollHint) {
        this.scrollHint.style.opacity = progress < 0.1 ? '1' : '0';
      }
    } else if (relativeScroll < 0) {
      // 还没滚动到组件，重置为初始状态
      this.setInitialState();
      if (this.scrollHint) {
        this.scrollHint.style.opacity = '1';
      }
    } else {
      // 动画完成后，保持最终状态（YOS 聚合后的状态，但不再固定）
      // 隐藏原始文字，只显示聚合后的 YOS
      this.words.forEach(word => {
        word.letters.forEach(letter => {
          letter.style.opacity = '0';
        });
      });
      
      // 保持 YOS 层显示并保持在中心位置
      this.animateLettersConverge(1);
      
      if (this.scrollHint) {
        this.scrollHint.style.opacity = '0';
      }
    }
  }

  animateLettersFadeOut(progress) {
    const { start, end } = this.scrollPhases.lettersFadeOut;
    const phaseProgress = this.getPhaseProgress(progress, start, end);

    // 对每个单词进行处理 - 淡化除首字母外的所有字母
    this.words.forEach((word, wordIndex) => {
      const letters = word.letters;
      const letterCount = letters.length;

      letters.forEach((letter, letterIndex) => {
        if (letterIndex === 0) {
          // 首字母随着淡化进度逐渐隐藏
          letter.style.opacity = 1 - phaseProgress;
          letter.style.transform = 'none';
          return;
        }

        // 从后向前淡化：最后一个字母最先消失
        const letterProgress = (letterCount - letterIndex) / (letterCount - 1);
        const fadeStart = letterProgress * 0.3;
        const fadeDuration = 0.2;

        if (phaseProgress < fadeStart) {
          letter.style.opacity = '1';
          letter.style.transform = 'none';
        } else if (phaseProgress > fadeStart + fadeDuration) {
          letter.style.opacity = '0';
          letter.style.transform = `translateX(5px)`;
        } else {
          const fadeProgress = (phaseProgress - fadeStart) / fadeDuration;
          letter.style.opacity = 1 - fadeProgress;
          letter.style.transform = `translateX(${fadeProgress * 5}px)`;
        }
      });
    });

    // YOS 层：在淡化阶段逐渐显示，并精确定位到对应的首字母位置（完全覆盖）
    this.yosLetters.forEach((yosLetter, index) => {
      if (index < this.words.length) {
        const originalFirstLetter = this.words[index].firstLetter;
        const rect = originalFirstLetter.getBoundingClientRect();
        const yosLayerRect = this.yosLayer.getBoundingClientRect();
        
        // 计算相对于 yosLayer 容器左上角的位置
        const offsetX = rect.left - yosLayerRect.left;
        const offsetY = rect.top - yosLayerRect.top;
        
        // YOS 字母随着原字母淡出而淡入，并精确定位
        yosLetter.style.opacity = phaseProgress;
        yosLetter.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
      }
    });
  }

  animateLettersConverge(progress) {
    const { start, end } = this.scrollPhases.lettersConverge;
    const convergeProgress = this.getPhaseProgress(progress, start, end);

    // 计算视口尺寸
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const isMobile = viewportWidth < 768;

    // 字体大小放大
    const startSize = 1;
    const endSize = isMobile ? 1.8 : 2.5;
    const scale = startSize + (endSize - startSize) * this.easeInOutCubic(convergeProgress);

    // 最终形成 "YOS" 的字母间距（紧密排列）
    const finalLetterSpacing = isMobile ? 3 : 5;

    this.yosLetters.forEach((yosLetter, index) => {
      if (index >= this.words.length) return;

      // 获取对应原始字母的位置
      const originalFirstLetter = this.words[index].firstLetter;
      const rect = originalFirstLetter.getBoundingClientRect();
      const yosLayerRect = this.yosLayer.getBoundingClientRect();
      
      // 计算初始位置（与原字母完全重叠）- 相对于 yosLayer 左上角
      const startX = rect.left - yosLayerRect.left;
      const startY = rect.top - yosLayerRect.top;

      // 如果还没开始聚拢，保持与原字母重叠
      if (convergeProgress === 0) return;

      // 计算字母的实际宽度和高度
      const baseWidth = rect.width;
      const baseHeight = rect.height;
      
      // 计算放大后的字母宽度和高度
      const scaledLetterWidth = baseWidth * scale;
      const scaledLetterHeight = baseHeight * scale;
      
      // 判断是否处于动画激活状态（fixed定位）
      const isActive = this.section.classList.contains('is-active');
      
      let centerX, centerY;
      if (isActive) {
        // 动画进行中：相对于屏幕中心
        centerX = viewportWidth / 2 - yosLayerRect.left;
        centerY = viewportHeight / 2 - yosLayerRect.top;
      } else {
        // 动画完成后：相对于容器中心（yosLayer的中心）
        centerX = yosLayerRect.width / 2;
        centerY = yosLayerRect.height / 2;
      }
      
      // 计算最终位置，让 "O" 的中心点对准中心
      let endX, endY;
      if (index === 0) {
        // Y - 在 O 的左侧
        endX = centerX - scaledLetterWidth / 2 - scaledLetterWidth - finalLetterSpacing;
        endY = centerY - scaledLetterHeight / 2;
      } else if (index === 1) {
        // O - 中心点对准中心
        endX = centerX - scaledLetterWidth / 2;
        endY = centerY - scaledLetterHeight / 2;
      } else if (index === 2) {
        // S - 在 O 的右侧
        endX = centerX + scaledLetterWidth / 2 + finalLetterSpacing;
        endY = centerY - scaledLetterHeight / 2;
      }

      // 从初始位置插值到最终位置（水平和垂直方向都移动）
      const currentX = startX + (endX - startX) * this.easeInOutCubic(convergeProgress);
      const currentY = startY + (endY - startY) * this.easeInOutCubic(convergeProgress);

      // 应用变换
      yosLetter.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scale})`;
      yosLetter.style.transformOrigin = 'left top';
      yosLetter.style.opacity = '1';
    });
  }

  getPhaseProgress(progress, start, end) {
    // 将全局进度映射到特定阶段的进度 (0到1)
    if (progress < start) return 0;
    if (progress > end) return 1;
    return (progress - start) / (end - start);
  }

  easeInOutCubic(t) {
    // 缓动函数：开始和结束时缓慢，中间快速
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  setupScrollListener() {
    // 监听滚动事件，实时更新动画
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.updateScrollAnimation();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    // 触摸设备优化
    window.addEventListener('touchmove', onScroll, { passive: true });
  }

  // 工具方法：十六进制颜色转 RGB
  hexToRgb(hex) {
    // 移除 # 符号
    hex = hex.replace(/^#/, '');
    
    // 如果是3位缩写，扩展为6位
    if (hex.length === 3) {
      hex = hex.split('').map(char => char + char).join('');
    }
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return { r, g, b };
  }
}

// 导出到全局作用域
window.HeroSection = HeroSection;
