// ============================================
// METRY 技术公司 - 性能优化版
// ============================================

// 性能配置
const PERFORMANCE_CONFIG = {
    // 根据设备性能动态调整
    highPerformance: true,
    particleCount: 60,  // 减少粒子数量
    enableAllEffects: true,
    targetFPS: 60,
    useThrottle: true
};

// 性能检测
function detectPerformance() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const slowDevice = navigator.hardwareConcurrency <= 4;
    
    if (isMobile || slowDevice) {
        PERFORMANCE_CONFIG.highPerformance = false;
        PERFORMANCE_CONFIG.particleCount = 30;
        PERFORMANCE_CONFIG.enableAllEffects = false;
    }
}

// 工具函数：节流
function throttle(func, wait) {
    let timeout;
    let previous = 0;
    return function(...args) {
        const now = Date.now();
        const remaining = wait - (now - previous);
        if (remaining <= 0 || remaining > wait) {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
            previous = now;
            func.apply(this, args);
        } else if (!timeout) {
            timeout = setTimeout(() => {
                previous = Date.now();
                timeout = null;
                func.apply(this, args);
            }, remaining);
        }
    };
}

// IntersectionObserver管理器
class CanvasManager {
    constructor() {
        this.canvases = new Map();
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const id = entry.target.id;
                const canvas = this.canvases.get(id);
                if (canvas) {
                    if (entry.isIntersecting) {
                        canvas.start && canvas.start();
                    } else {
                        canvas.stop && canvas.stop();
                    }
                }
            });
        }, { threshold: 0.1 });
    }
    
    register(id, canvas) {
        this.canvases.set(id, canvas);
        const element = document.getElementById(id);
        if (element) {
            this.observer.observe(element);
        }
    }
}

const canvasManager = new CanvasManager();

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 METRY 技术展示系统初始化（性能优化版）...');
    
    detectPerformance();
    console.log('📊 性能配置:', PERFORMANCE_CONFIG);
    
    try {
        gsap.registerPlugin(ScrollTrigger, Draggable, MotionPathPlugin, TextPlugin, ScrollToPlugin);
        
        // 延迟加载，优化首屏性能
        setTimeout(() => {
            const loadingScreen = document.getElementById('loadingScreen');
            if (loadingScreen) {
                gsap.to(loadingScreen, {
                    opacity: 0,
                    duration: 0.5,
                    onComplete: () => {
                        loadingScreen.style.display = 'none';
                    }
                });
            }
            initAllAnimations();
            console.log('✅ 所有系统加载完成！');
        }, 1500);
    } catch (error) {
        console.error('❌ 初始化错误:', error);
    }
});

// ============================================
// 优化的粒子背景系统（减少粒子，优化渲染）
// ============================================
class ParticleBackground {
    constructor() {
        this.canvas = document.getElementById('particlesCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.particles = [];
        this.particleCount = PERFORMANCE_CONFIG.particleCount; // 从100减少到60
        this.mouse = { x: 0, y: 0 };
        this.isRunning = false;
        this.frameCount = 0;
        
        this.resize();
        this.init();
        this.start();
        
        window.addEventListener('resize', throttle(() => this.resize(), 300));
        
        // 节流鼠标事件
        window.addEventListener('mousemove', throttle((e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        }, 50));
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = Math.min(window.innerHeight * 3, 5000); // 限制高度
    }
    
    init() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                color: `hsl(${180 + Math.random() * 60}, 100%, 60%)`
            });
        }
    }
    
    start() {
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        // 每2帧渲染一次（30fps足够背景动画）
        this.frameCount++;
        if (this.frameCount % 2 === 0) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                
                if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
                
                // 绘制粒子（简化）
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                this.ctx.fillStyle = particle.color;
                this.ctx.fill();
                
                // 只绘制部分连线，减少计算量
                if (PERFORMANCE_CONFIG.highPerformance && Math.random() > 0.7) {
                    this.particles.forEach(otherParticle => {
                        const dx = particle.x - otherParticle.x;
                        const dy = particle.y - otherParticle.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        
                        if (distance < 120) {
                            this.ctx.beginPath();
                            this.ctx.strokeStyle = `rgba(0, 243, 255, ${0.2 * (1 - distance / 120)})`;
                            this.ctx.lineWidth = 0.5;
                            this.ctx.moveTo(particle.x, particle.y);
                            this.ctx.lineTo(otherParticle.x, otherParticle.y);
                            this.ctx.stroke();
                        }
                    });
                }
            });
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// Hero 3D Canvas（优化版）
// ============================================
class Hero3DCanvas {
    constructor() {
        this.canvas = document.getElementById('hero3DCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.width = this.canvas.width = 600;
        this.height = this.canvas.height = 600;
        this.time = 0;
        this.isRunning = false;
        
        canvasManager.register('hero3DCanvas', this);
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.ctx.fillStyle = 'rgba(10, 10, 15, 0.3)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.time += 0.02;
        
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const gridSize = 60; // 增大网格，减少点数
        
        // 减少网格密度
        for (let i = -4; i <= 4; i++) {
            for (let j = -4; j <= 4; j++) {
                const x = centerX + i * gridSize;
                const y = centerY + j * gridSize;
                const z = Math.sin(this.time + i * 0.5) * Math.cos(this.time + j * 0.5) * 50;
                
                const scale = 1 + z / 200;
                const opacity = 0.5 + z / 100;
                
                this.ctx.beginPath();
                this.ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(0, 243, 255, ${opacity})`;
                this.ctx.fill();
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// 简化的About粒子（合并到主背景，不再独立）
// ============================================
class AboutParticles {
    constructor() {
        this.canvas = document.getElementById('aboutParticlesCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.resize();
        this.particles = [];
        this.particleCount = PERFORMANCE_CONFIG.highPerformance ? 30 : 15; // 减少粒子
        this.mouse = { x: 0, y: 0 };
        this.isRunning = false;
        
        this.init();
        
        window.addEventListener('resize', throttle(() => this.resize(), 300));
        this.canvas.parentElement.addEventListener('mousemove', throttle((e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        }, 50));
        
        canvasManager.register('aboutParticlesCanvas', this);
    }
    
    resize() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.offsetWidth;
        this.canvas.height = parent.offsetHeight;
    }
    
    init() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                baseX: Math.random() * this.canvas.width,
                baseY: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1
            });
        }
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const maxDistance = 100;
            
            if (distance < maxDistance) {
                const force = (maxDistance - distance) / maxDistance;
                particle.x -= dx * force * 0.03;
                particle.y -= dy * force * 0.03;
            } else {
                particle.x += (particle.baseX - particle.x) * 0.05;
                particle.y += (particle.baseY - particle.y) * 0.05;
            }
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(0, 243, 255, 0.6)';
            this.ctx.fill();
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// 合并所有小Canvas为统一管理
// ============================================
class UnifiedCanvas {
    constructor(id, animateFunc) {
        this.canvas = document.getElementById(id);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.isRunning = false;
        this.animateFunc = animateFunc.bind(this);
        this.frameSkip = PERFORMANCE_CONFIG.highPerformance ? 1 : 2; // 低性能设备跳帧
        this.frameCount = 0;
        
        canvasManager.register(id, this);
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.frameCount++;
        if (this.frameCount % this.frameSkip === 0) {
            this.animateFunc();
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// 数据流Canvas（简化版）
// ============================================
function initDataStream() {
    const canvas = document.getElementById('dataStreamCanvas');
    if (!canvas) return;
    
    const parent = canvas.parentElement;
    canvas.width = parent.offsetWidth;
    canvas.height = parent.offsetHeight;
    
    const unified = new UnifiedCanvas('dataStreamCanvas', function() {
        if (!this.streams) {
            this.streams = [];
            for (let i = 0; i < 15; i++) { // 减少到15条
                this.streams.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    length: Math.random() * 80 + 40,
                    speed: Math.random() * 2 + 1
                });
            }
        }
        
        this.ctx.fillStyle = 'rgba(15, 15, 25, 0.2)';
        this.ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        this.streams.forEach(stream => {
            stream.x += stream.speed;
            if (stream.x > canvas.width + stream.length) {
                stream.x = -stream.length;
                stream.y = Math.random() * canvas.height;
            }
            
            this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(stream.x, stream.y);
            this.ctx.lineTo(stream.x + stream.length, stream.y);
            this.ctx.stroke();
        });
    });
}

// ============================================
// 优化的数据大屏图表（减少更新频率）
// ============================================
class DashboardCharts {
    constructor() {
        if (!PERFORMANCE_CONFIG.highPerformance) return; // 低性能设备不启用
        
        this.initGMVChart();
        this.initChannelChart();
    }
    
    initGMVChart() {
        const canvas = document.getElementById('gmvChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d', { alpha: false });
        canvas.width = canvas.offsetWidth;
        canvas.height = 200;
        
        const data = Array.from({ length: 30 }, () => Math.random() * 100 + 50);
        
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            const step = canvas.width / data.length;
            ctx.beginPath();
            ctx.moveTo(0, canvas.height);
            
            data.forEach((value, index) => {
                const x = index * step;
                const y = canvas.height - (value / 150 * canvas.height);
                ctx.lineTo(x, y);
            });
            
            ctx.lineTo(canvas.width, canvas.height);
            ctx.closePath();
            ctx.fillStyle = 'rgba(0, 243, 255, 0.3)';
            ctx.fill();
            
            data.shift();
            data.push(Math.random() * 100 + 50);
            
            setTimeout(() => requestAnimationFrame(animate), 2000); // 从1秒改为2秒更新
        };
        
        animate();
    }
    
    initChannelChart() {
        const canvas = document.getElementById('channelChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d', { alpha: false });
        canvas.width = canvas.offsetWidth;
        canvas.height = 200;
        
        const channels = [
            { name: 'Google', value: 35, color: '#00f3ff' },
            { name: 'Facebook', value: 28, color: '#9d4edd' },
            { name: 'TikTok', value: 22, color: '#ff006e' },
            { name: 'Others', value: 15, color: '#39ff14' }
        ];
        
        let startAngle = 0;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        
        ctx.fillStyle = '#0f0f19';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        channels.forEach(channel => {
            const sliceAngle = (channel.value / 100) * Math.PI * 2;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = channel.color;
            ctx.fill();
            
            startAngle += sliceAngle;
        });
    }
}

// ============================================
// 技术栈超级炫技版
// ============================================

// 粒子星系Canvas
class TechGalaxy {
    constructor() {
        this.canvas = document.getElementById('techGalaxyCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.width = this.canvas.width = this.canvas.offsetWidth;
        this.height = this.canvas.height = 800;
        this.particles = [];
        this.particleCount = PERFORMANCE_CONFIG.highPerformance ? 200 : 100;
        this.mouse = { x: this.width / 2, y: this.height / 2 };
        this.isRunning = false;
        this.time = 0;
        
        this.init();
        
        this.canvas.addEventListener('mousemove', throttle((e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        }, 50));
        
        canvasManager.register('techGalaxyCanvas', this);
    }
    
    init() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        for (let i = 0; i < this.particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 300 + 50;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            this.particles.push({
                x,
                y,
                baseX: x,
                baseY: y,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 2 + 1,
                angle: angle,
                orbitRadius: radius,
                speed: 0.001 + Math.random() * 0.002,
                color: `hsl(${180 + Math.random() * 60}, 100%, 60%)`,
                opacity: Math.random() * 0.5 + 0.5
            });
        }
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    animate() {
        if (!this.isRunning) return;
        
        this.ctx.fillStyle = 'rgba(10, 10, 20, 0.2)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.time += 0.01;
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        this.particles.forEach((particle, i) => {
            // 螺旋星系轨道运动
            particle.angle += particle.speed;
            particle.x = centerX + Math.cos(particle.angle) * particle.orbitRadius;
            particle.y = centerY + Math.sin(particle.angle) * particle.orbitRadius;
            
            // 鼠标交互
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 150) {
                const force = (150 - distance) / 150;
                particle.x -= dx * force * 0.02;
                particle.y -= dy * force * 0.02;
            }
            
            // 绘制粒子
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = particle.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.globalAlpha = 1;
            
            // 连线（每5个粒子连一次，减少计算）
            if (i % 5 === 0 && PERFORMANCE_CONFIG.highPerformance) {
                this.particles.forEach((other, j) => {
                    if (i < j && j % 5 === 0) {
                        const dx = particle.x - other.x;
                        const dy = particle.y - other.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        
                        if (dist < 100) {
                            this.ctx.beginPath();
                            this.ctx.strokeStyle = `rgba(0, 243, 255, ${0.2 * (1 - dist / 100)})`;
                            this.ctx.lineWidth = 1;
                            this.ctx.moveTo(particle.x, particle.y);
                            this.ctx.lineTo(other.x, other.y);
                            this.ctx.stroke();
                        }
                    }
                });
            }
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// 悬浮卡片轨道系统
class FloatingTechCards {
    constructor() {
        this.cards = document.querySelectorAll('.tech-card-float');
        if (!this.cards.length) return;
        
        this.centerX = 0;
        this.centerY = 0;
        this.orbitRadius = 300; // 增加轨道半径，避免重叠
        this.rotation = 0;
        
        this.updateCenter();
        this.animate();
        
        window.addEventListener('resize', throttle(() => this.updateCenter(), 300));
    }
    
    updateCenter() {
        const stage = document.querySelector('.tech-display-stage');
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        this.centerX = rect.width / 2;
        this.centerY = rect.height / 2;
    }
    
    animate() {
        this.rotation += 0.002;
        
        this.cards.forEach((card, index) => {
            const orbit = parseInt(card.dataset.orbit);
            const baseAngle = parseFloat(card.dataset.angle);
            // 从-90度开始，使第一个卡片在正上方
            const angle = (baseAngle - 90) * (Math.PI / 180) + this.rotation;
            
            // 计算轨道位置，然后减去卡片自身尺寸的一半，使卡片中心对准轨道点
            const cardWidth = 200;
            const cardHeight = 140;
            const x = this.centerX + Math.cos(angle) * this.orbitRadius - cardWidth / 2;
            const y = this.centerY + Math.sin(angle) * this.orbitRadius - cardHeight / 2;
            
            card.style.transform = `translate(${x}px, ${y}px)`;
            card.style.opacity = '1';
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// 光束连接系统
class TechBeams {
    constructor() {
        this.svg = document.querySelector('.tech-connections');
        this.coreCenter = document.querySelector('.core-center');
        if (!this.svg || !this.coreCenter) return;
        
        this.cards = document.querySelectorAll('.tech-card-float');
        this.lines = [];
        
        this.createBeams();
        this.animate();
    }
    
    createBeams() {
        // 为每张卡片创建一条连接线
        this.cards.forEach((card, i) => {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('stroke', 'url(#beamGradient)');
            line.setAttribute('stroke-width', '2');
            line.setAttribute('stroke-linecap', 'round');
            line.style.opacity = '0';
            this.svg.appendChild(line);
            this.lines.push({ element: line, card: card });
        });
    }
    
    animate() {
        const svgRect = this.svg.getBoundingClientRect();
        const coreRect = this.coreCenter.getBoundingClientRect();
        
        // 精确计算核心中心点相对于SVG的位置
        const centerX = coreRect.left - svgRect.left + coreRect.width / 2;
        const centerY = coreRect.top - svgRect.top + coreRect.height / 2;
        
        this.lines.forEach(({ element, card }) => {
            const rect = card.getBoundingClientRect();
            
            // 卡片中心点相对于SVG的位置
            const cardX = rect.left - svgRect.left + rect.width / 2;
            const cardY = rect.top - svgRect.top + rect.height / 2;
            
            // 设置线条的起点和终点
            element.setAttribute('x1', centerX);
            element.setAttribute('y1', centerY);
            element.setAttribute('x2', cardX);
            element.setAttribute('y2', cardY);
            
            // 渐显线条
            if (element.style.opacity === '0') {
                gsap.to(element, { opacity: 0.5, duration: 1, delay: Math.random() * 0.5 });
            }
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// 技术标签云动画
function initTechTagsCloud() {
    const tags = document.querySelectorAll('.tech-tag');
    
    tags.forEach((tag, index) => {
        gsap.to(tag, {
            scrollTrigger: {
                trigger: '.tech-tags-cloud',
                start: 'top 80%'
            },
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.6,
            delay: index * 0.03,
            ease: 'back.out(1.7)'
        });
    });
}

// 能力环进度动画
function initSkillRings() {
    const rings = document.querySelectorAll('.ring-progress');
    
    // 添加SVG渐变定义
    const svg = document.querySelector('.skill-ring-svg');
    if (svg && !document.getElementById('ringGradient')) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.setAttribute('id', 'ringGradient');
        gradient.innerHTML = `
            <stop offset="0%" style="stop-color:#00f3ff;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#9d4edd;stop-opacity:1" />
        `;
        defs.appendChild(gradient);
        svg.appendChild(defs);
    }
    
    rings.forEach(ring => {
        const progress = parseInt(ring.dataset.progress);
        const circumference = 502; // 2 * π * 80
        const offset = circumference - (progress / 100) * circumference;
        
        gsap.to(ring, {
            scrollTrigger: {
                trigger: '.skills-rings-wrapper',
                start: 'top 80%'
            },
            strokeDashoffset: offset,
            duration: 2,
            ease: 'power2.out'
        });
    });
}

// 卡片进度条动画
function initTechCardProgress() {
    const progressBars = document.querySelectorAll('.progress-bar');
    
    progressBars.forEach(bar => {
        const progress = parseInt(bar.dataset.progress);
        
        gsap.to(bar, {
            scrollTrigger: {
                trigger: '.tech-display-stage',
                start: 'top 70%'
            },
            width: `${progress}%`,
            duration: 1.5,
            ease: 'power2.out'
        });
    });
}

// 初始化所有技术栈动效
function initTechStackAnimations() {
    if (!PERFORMANCE_CONFIG.highPerformance) {
        // 低性能设备简化展示
        document.querySelectorAll('.tech-card-float').forEach(card => {
            card.style.position = 'static';
            card.style.display = 'inline-block';
        });
        return;
    }
    
    new TechGalaxy();
    new FloatingTechCards();
    
    // 延迟初始化光束（避免初始加载卡顿）
    setTimeout(() => {
        new TechBeams();
    }, 500);
    
    initTechTagsCloud();
    initSkillRings();
    initTechCardProgress();
    
    // 中心核心交互效果
    const coreCenter = document.querySelector('.core-center');
    if (coreCenter) {
        coreCenter.style.cursor = 'pointer';
        
        coreCenter.addEventListener('mouseenter', () => {
            // 核心放大
            gsap.to(coreCenter, {
                scale: 1.15,
                duration: 0.4,
                ease: 'back.out(1.7)'
            });
            
            // 光环加速旋转
            document.querySelectorAll('.core-ring').forEach((ring, index) => {
                gsap.to(ring, {
                    rotation: '+=360',
                    duration: 2 - index * 0.3,
                    ease: 'power1.inOut'
                });
            });
            
            // 增强光束效果
            document.querySelectorAll('.tech-connections line').forEach(line => {
                gsap.to(line, {
                    opacity: 0.8,
                    strokeWidth: 3,
                    duration: 0.3
                });
            });
        });
        
        coreCenter.addEventListener('mouseleave', () => {
            // 核心恢复
            gsap.to(coreCenter, {
                scale: 1,
                duration: 0.3
            });
            
            // 光束恢复
            document.querySelectorAll('.tech-connections line').forEach(line => {
                gsap.to(line, {
                    opacity: 0.5,
                    strokeWidth: 2,
                    duration: 0.3
                });
            });
        });
    }
    
    // 卡片悬停效果（修复抖动问题）
    document.querySelectorAll('.tech-card-float').forEach(card => {
        const content = card.querySelector('.tech-card-content');
        
        card.addEventListener('mouseenter', () => {
            // 只对内容元素应用缩放，避免与位置transform冲突
            gsap.to(content, {
                scale: 1.08,
                duration: 0.3,
                ease: 'back.out(1.7)'
            });
            
            // 对应的光束高亮
            const index = Array.from(document.querySelectorAll('.tech-card-float')).indexOf(card);
            const lines = document.querySelectorAll('.tech-connections line');
            if (lines[index]) {
                gsap.to(lines[index], {
                    opacity: 1,
                    strokeWidth: 3,
                    duration: 0.2
                });
            }
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(content, {
                scale: 1,
                duration: 0.3
            });
            
            // 光束恢复
            const index = Array.from(document.querySelectorAll('.tech-card-float')).indexOf(card);
            const lines = document.querySelectorAll('.tech-connections line');
            if (lines[index]) {
                gsap.to(lines[index], {
                    opacity: 0.5,
                    strokeWidth: 2,
                    duration: 0.2
                });
            }
        });
    });
}

// ============================================
// 技能雷达图（静态渲染，不需要动画）
// ============================================
function initSkillsRadar() {
    const canvas = document.getElementById('skillsRadarCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d', { alpha: true });
    canvas.width = 600;
    canvas.height = 500;
    
    const skills = [
        { name: 'E-commerce', value: 95 },
        { name: 'Marketing', value: 90 },
        { name: 'Design', value: 85 },
        { name: 'Development', value: 88 },
        { name: 'Analytics', value: 92 },
        { name: 'SEO', value: 87 }
    ];
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const maxRadius = 180;
    const levels = 5;
    
    // 绘制网格
    for (let i = 1; i <= levels; i++) {
        const radius = (maxRadius / levels) * i;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.2)';
        ctx.stroke();
    }
    
    // 绘制轴线和标签
    const angleStep = (Math.PI * 2) / skills.length;
    skills.forEach((skill, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const x = centerX + Math.cos(angle) * maxRadius;
        const y = centerY + Math.sin(angle) * maxRadius;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.2)';
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(skill.name, x + Math.cos(angle) * 30, y + Math.sin(angle) * 30);
    });
    
    // 绘制技能多边形
    ctx.beginPath();
    skills.forEach((skill, index) => {
        const angle = angleStep * index - Math.PI / 2;
        const radius = (skill.value / 100) * maxRadius;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 243, 255, 0.3)';
    ctx.fill();
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// ============================================
// 全球地图Canvas（升级版 - 交互式世界地图）
// ============================================
class GlobalMapCanvas {
    constructor() {
        this.canvas = document.getElementById('globalMapCanvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // 全球主要国家/地区坐标（相对位置）
        this.locations = [
            // 北美
            { name: '美国', x: 0.18, y: 0.30, region: 'NA' },
            { name: '加拿大', x: 0.16, y: 0.22, region: 'NA' },
            { name: '墨西哥', x: 0.15, y: 0.38, region: 'NA' },
            
            // 南美
            { name: '巴西', x: 0.28, y: 0.65, region: 'SA' },
            { name: '阿根廷', x: 0.26, y: 0.75, region: 'SA' },
            
            // 欧洲
            { name: '英国', x: 0.48, y: 0.25, region: 'EU' },
            { name: '法国', x: 0.50, y: 0.28, region: 'EU' },
            { name: '德国', x: 0.52, y: 0.26, region: 'EU' },
            { name: '西班牙', x: 0.48, y: 0.32, region: 'EU' },
            { name: '意大利', x: 0.53, y: 0.32, region: 'EU' },
            
            // 亚洲
            { name: '中国', x: 0.75, y: 0.35, region: 'AS', isHub: true },
            { name: '日本', x: 0.82, y: 0.33, region: 'AS' },
            { name: '韩国', x: 0.80, y: 0.32, region: 'AS' },
            { name: '印度', x: 0.68, y: 0.42, region: 'AS' },
            { name: '新加坡', x: 0.74, y: 0.52, region: 'AS' },
            { name: '泰国', x: 0.73, y: 0.45, region: 'AS' },
            { name: '越南', x: 0.75, y: 0.45, region: 'AS' },
            { name: '印尼', x: 0.77, y: 0.55, region: 'AS' },
            
            // 中东
            { name: '阿联酋', x: 0.60, y: 0.42, region: 'ME' },
            { name: '沙特', x: 0.58, y: 0.43, region: 'ME' },
            
            // 大洋洲
            { name: '澳大利亚', x: 0.85, y: 0.70, region: 'OC' },
            { name: '新西兰', x: 0.92, y: 0.78, region: 'OC' },
            
            // 非洲
            { name: '南非', x: 0.54, y: 0.72, region: 'AF' },
            { name: '埃及', x: 0.55, y: 0.38, region: 'AF' }
        ];
        
        // 地图网格线
        this.gridLines = [];
        for (let i = 0; i < 8; i++) {
            this.gridLines.push({ type: 'horizontal', y: i / 7 });
        }
        for (let i = 0; i < 12; i++) {
            this.gridLines.push({ type: 'vertical', x: i / 11 });
        }
        
        // 数据流动粒子
        this.dataStreams = [];
        this.initDataStreams();
        
        this.time = 0;
        this.hoveredLocation = null;
        
        // 添加鼠标交互
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseleave', () => this.hoveredLocation = null);
        
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = 600;
    }
    
    initDataStreams() {
        // 从中国（hub）到其他国家的数据流
        const hub = this.locations.find(loc => loc.isHub);
        if (!hub) return;
        
        this.locations.forEach(target => {
            if (target !== hub && Math.random() > 0.5) {
                this.dataStreams.push({
                    from: hub,
                    to: target,
                    progress: Math.random(),
                    speed: 0.005 + Math.random() * 0.01,
                    particles: []
                });
            }
        });
    }
    
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = (e.clientX - rect.left) / this.canvas.width;
        const mouseY = (e.clientY - rect.top) / this.canvas.height;
        
        this.hoveredLocation = null;
        this.locations.forEach(loc => {
            const dx = mouseX - loc.x;
            const dy = mouseY - loc.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 0.015) { // 悬停检测范围
                this.hoveredLocation = loc;
            }
        });
        
        this.canvas.style.cursor = this.hoveredLocation ? 'pointer' : 'default';
    }
    
    drawBackground() {
        // 渐变背景
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, 'rgba(10, 10, 20, 1)');
        gradient.addColorStop(0.5, 'rgba(15, 10, 30, 1)');
        gradient.addColorStop(1, 'rgba(10, 10, 20, 1)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        this.gridLines.forEach(line => {
            this.ctx.beginPath();
            if (line.type === 'horizontal') {
                const y = line.y * this.canvas.height;
                this.ctx.moveTo(0, y);
                this.ctx.lineTo(this.canvas.width, y);
            } else {
                const x = line.x * this.canvas.width;
                this.ctx.moveTo(x, 0);
                this.ctx.lineTo(x, this.canvas.height);
            }
            this.ctx.stroke();
        });
    }
    
    drawContinentOutlines() {
        // 简化的大陆轮廓
        this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.2)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        
        // 绘制简化的大陆形状（虚线边框）
        const continents = [
            // 北美（矩形简化）
            { x: 0.10, y: 0.20, w: 0.15, h: 0.25 },
            // 南美
            { x: 0.22, y: 0.55, w: 0.10, h: 0.25 },
            // 欧洲
            { x: 0.45, y: 0.22, w: 0.12, h: 0.15 },
            // 非洲
            { x: 0.48, y: 0.35, w: 0.10, h: 0.40 },
            // 亚洲
            { x: 0.65, y: 0.25, w: 0.25, h: 0.35 },
            // 大洋洲
            { x: 0.80, y: 0.65, w: 0.12, h: 0.15 }
        ];
        
        continents.forEach(cont => {
            this.ctx.strokeRect(
                cont.x * this.canvas.width,
                cont.y * this.canvas.height,
                cont.w * this.canvas.width,
                cont.h * this.canvas.height
            );
        });
        
        this.ctx.setLineDash([]);
    }
    
    drawDataStreams() {
        this.dataStreams.forEach(stream => {
            stream.progress += stream.speed;
            if (stream.progress > 1) stream.progress = 0;
            
            const fromX = stream.from.x * this.canvas.width;
            const fromY = stream.from.y * this.canvas.height;
            const toX = stream.to.x * this.canvas.width;
            const toY = stream.to.y * this.canvas.height;
            
            // 贝塞尔曲线控制点（弧线效果）
            const midX = (fromX + toX) / 2;
            const midY = (fromY + toY) / 2 - 80;
            
            // 绘制连接线
            this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.15)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(fromX, fromY);
            this.ctx.quadraticCurveTo(midX, midY, toX, toY);
            this.ctx.stroke();
            
            // 绘制流动粒子
            const t = stream.progress;
            const particleX = Math.pow(1-t, 2) * fromX + 2*(1-t)*t * midX + t*t * toX;
            const particleY = Math.pow(1-t, 2) * fromY + 2*(1-t)*t * midY + t*t * toY;
            
            this.ctx.beginPath();
            this.ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(0, 243, 255, 0.8)';
            this.ctx.fill();
            
            // 粒子光晕
            const gradient = this.ctx.createRadialGradient(particleX, particleY, 0, particleX, particleY, 12);
            gradient.addColorStop(0, 'rgba(0, 243, 255, 0.4)');
            gradient.addColorStop(1, 'rgba(0, 243, 255, 0)');
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(particleX, particleY, 12, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    drawLocations() {
        this.locations.forEach(loc => {
            const x = loc.x * this.canvas.width;
            const y = loc.y * this.canvas.height;
            const isHovered = this.hoveredLocation === loc;
            const isHub = loc.isHub;
            
            // 脉冲圆环
            const pulseRadius = (isHub ? 15 : 12) + Math.sin(this.time * 2 + loc.x * 10) * (isHub ? 6 : 4);
            this.ctx.beginPath();
            this.ctx.arc(x, y, pulseRadius, 0, Math.PI * 2);
            this.ctx.strokeStyle = isHub ? 'rgba(138, 43, 226, 0.6)' : 'rgba(0, 243, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // 中心点
            this.ctx.beginPath();
            this.ctx.arc(x, y, isHub ? 8 : 6, 0, Math.PI * 2);
            const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, isHub ? 8 : 6);
            gradient.addColorStop(0, isHub ? '#8a2be2' : '#00f3ff');
            gradient.addColorStop(1, isHub ? 'rgba(138, 43, 226, 0.6)' : 'rgba(0, 243, 255, 0.6)');
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            
            // Hover或Hub显示标签
            if (isHovered || isHub) {
                this.ctx.font = 'bold 14px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillStyle = '#ffffff';
                this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
                this.ctx.lineWidth = 3;
                this.ctx.strokeText(loc.name, x, y - 20);
                this.ctx.fillText(loc.name, x, y - 20);
            }
            
            // Hover时显示扩散圆环
            if (isHovered) {
                this.ctx.beginPath();
                this.ctx.arc(x, y, 25, 0, Math.PI * 2);
                this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
                this.ctx.lineWidth = 3;
                this.ctx.stroke();
            }
        });
    }
    
    animate() {
        this.drawBackground();
        this.drawGrid();
        this.drawContinentOutlines();
        this.drawDataStreams();
        this.drawLocations();
        
        this.time += 0.03;
        
        requestAnimationFrame(() => this.animate());
    }
}

function initGlobalMap() {
    new GlobalMapCanvas();
}

// ============================================
// 团队成员粒子（简化版）
// ============================================
function initTeamParticles() {
    if (!PERFORMANCE_CONFIG.highPerformance) {
        // 低性能设备隐藏粒子
        document.querySelectorAll('.member-particle-bg').forEach(c => c.style.display = 'none');
        return;
    }
    
    document.querySelectorAll('.member-particle-bg').forEach(canvas => {
        const ctx = canvas.getContext('2d', { alpha: true });
        canvas.width = 200;
        canvas.height = 200;
        
        const particles = Array.from({ length: 15 }, () => ({
            x: Math.random() * 200,
            y: Math.random() * 200,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1
        }));
        
        function animate() {
            ctx.clearRect(0, 0, 200, 200);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > 200) p.vx *= -1;
                if (p.y < 0 || p.y > 200) p.vy *= -1;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0, 243, 255, 0.5)';
                ctx.fill();
            });
            requestAnimationFrame(animate);
        }
        animate();
    });
}

// ============================================
// 联系Canvas（简化版）
// ============================================
function initContactCanvas() {
    const canvas = document.getElementById('contactCanvas');
    if (!canvas) return;
    
    canvas.width = canvas.offsetWidth;
    canvas.height = 600;
    
    const unified = new UnifiedCanvas('contactCanvas', function() {
        if (!this.waves) {
            this.waves = [
                { amplitude: 50, frequency: 0.02, phase: 0, speed: 0.02, y: 200 },
                { amplitude: 40, frequency: 0.025, phase: Math.PI / 3, speed: 0.025, y: 300 }
            ];
        }
        
        this.ctx.fillStyle = 'rgba(15, 15, 25, 1)';
        this.ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        this.waves.forEach((wave) => {
            wave.phase += wave.speed;
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, wave.y);
            
            for (let x = 0; x < canvas.width; x += 10) {
                const y = wave.y + Math.sin(x * wave.frequency + wave.phase) * wave.amplitude;
                this.ctx.lineTo(x, y);
            }
            
            this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
    });
}

// ============================================
// 初始化所有动画（优化版）
// ============================================
function initAllAnimations() {
    console.log('🎨 初始化Canvas系统...');
    new ParticleBackground();
    new Hero3DCanvas();
    new AboutParticles();
    initDataStream();
    new DashboardCharts();
    initGlobalMap();
    initTeamParticles();
    initContactCanvas();
    
    console.log('✨ 初始化GSAP动画...');
    initHeroAnimations();
    new BrandDataTransition(); // 品牌数据流过渡效果
    initAboutSection();
    initServicesCards();
    initDashboardAnimations();
    initTimelineAnimation();
    initCasesScroll();
    initTestimonialsAnimation();
    initTeamAnimation();
    initGlobalMapAnimation();
    initInsightsAnimation();
    initHonorsAnimation();
    initPartnersAnimation();
    initContactForm();
    initNavigation();
    initMagneticEffects();
    
    // 初始化技术栈炫技动效
    initTechStackAnimations();
    
    console.log('🎯 性能优化完成！');
}

// ============================================
// GSAP动画（保持不变但添加性能优化）
// ============================================
function initHeroAnimations() {
    const titleWords = document.querySelectorAll('.title-word');
    const heroDesc = document.querySelector('.hero-tech-desc');
    const statsInline = document.querySelector('.hero-stats-inline');
    const ctaButtons = document.querySelector('.hero-cta-buttons');
    
    const tl = gsap.timeline({ delay: 0.3 });
    
    tl.to(titleWords, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power3.out'
    })
    .to([heroDesc, statsInline, ctaButtons], {
        opacity: 1,
        duration: 0.6,
        stagger: 0.1
    }, '-=0.4');
    
    document.querySelector('.hero-btn-primary')?.addEventListener('click', () => {
        gsap.to(window, { scrollTo: '#contact', duration: 1, ease: 'power2.inOut' });
    });
    
    document.querySelector('.hero-btn-secondary')?.addEventListener('click', () => {
        gsap.to(window, { scrollTo: '#cases', duration: 1, ease: 'power2.inOut' });
    });
}

// ============================================
// 品牌数据流过渡效果
// ============================================
class BrandDataTransition {
    constructor() {
        this.section = document.getElementById('brandDataTransition');
        if (!this.section) return;
        
        this.initCanvases();
        this.initAnimations();
    }
    
    initCanvases() {
        // 数据流Canvas
        this.dataCanvas = document.getElementById('dataFlowCanvas');
        if (!this.dataCanvas) return;
        this.dataCtx = this.dataCanvas.getContext('2d');
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        this.dataFlows = [];
        this.createDataFlows();
    }
    
    resizeCanvas() {
        if (this.dataCanvas) {
            this.dataCanvas.width = window.innerWidth;
            this.dataCanvas.height = window.innerHeight;
        }
    }
    
    createDataFlows() {
        const w = this.dataCanvas.width;
        const h = this.dataCanvas.height;
        
        // 创建20条数据流线
        for (let i = 0; i < 20; i++) {
            this.dataFlows.push({
                x: Math.random() * w,
                y: Math.random() * h,
                targetX: w / 2,
                targetY: h / 2,
                speed: 0.5 + Math.random() * 1.5,
                size: 2 + Math.random() * 2,
                color: Math.random() > 0.5 ? 'rgba(0, 243, 255' : 'rgba(157, 78, 221',
                alpha: 0.6 + Math.random() * 0.4
            });
        }
    }
    
    drawDataFlows(progress) {
        const ctx = this.dataCtx;
        const w = this.dataCanvas.width;
        const h = this.dataCanvas.height;
        
        ctx.clearRect(0, 0, w, h);
        
        if (progress < 0.1 || progress > 0.9) return;
        
        const flowProgress = Math.max(0, Math.min(1, (progress - 0.1) / 0.8));
        
        this.dataFlows.forEach(flow => {
            // 计算当前位置（从起点流向中心）
            const currentX = flow.x + (flow.targetX - flow.x) * flowProgress;
            const currentY = flow.y + (flow.targetY - flow.y) * flowProgress;
            
            // 绘制数据点
            ctx.beginPath();
            ctx.arc(currentX, currentY, flow.size, 0, Math.PI * 2);
            ctx.fillStyle = `${flow.color}, ${flow.alpha * (1 - flowProgress * 0.5)})`;
            ctx.fill();
            
            // 绘制拖尾
            const trailLength = 20;
            for (let j = 1; j <= trailLength; j++) {
                const trailProgress = Math.max(0, flowProgress - j * 0.02);
                const trailX = flow.x + (flow.targetX - flow.x) * trailProgress;
                const trailY = flow.y + (flow.targetY - flow.y) * trailProgress;
                const trailAlpha = flow.alpha * (1 - j / trailLength) * (1 - flowProgress * 0.5);
                
                ctx.beginPath();
                ctx.arc(trailX, trailY, flow.size * (1 - j / trailLength), 0, Math.PI * 2);
                ctx.fillStyle = `${flow.color}, ${trailAlpha})`;
                ctx.fill();
            }
            
            // 绘制连接线
            ctx.beginPath();
            ctx.moveTo(flow.x, flow.y);
            ctx.lineTo(currentX, currentY);
            ctx.strokeStyle = `${flow.color}, ${0.1 * (1 - flowProgress)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        });
    }
    
    initAnimations() {
        const heroSection = document.querySelector('.hero-tech-section');
        const aboutSection = document.querySelector('.about-section');
        const brandCore = this.section.querySelector('.brand-core');
        const metricCards = this.section.querySelectorAll('.metric-card');
        const serviceIcons = this.section.querySelectorAll('.service-icon-item');
        const keywords = this.section.querySelectorAll('.keyword-tag');
        const partners = this.section.querySelectorAll('.partner-logo');
        
        if (!heroSection || !aboutSection) return;
        
        // 主时间线 - 使用pin固定区域，让动画完整播放
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: this.section,
                start: 'top top',
                end: '+=4500',  // ✅ 延长滚动距离（3000→4500），让整体节奏更慢
                pin: true,  // 固定这个区域
                scrub: 1.5,  // ✅ 增加scrub值（0.5→1.5），让动画更柔和平滑
                anticipatePin: 1,
                onUpdate: (self) => {
                    const progress = self.progress;
                    this.drawDataFlows(progress);
                }
            }
        });
        
        // ===== 阶段1: Hero淡出 (0-0.20) ===== ✅ 延长时间
        tl.to(heroSection, {
            scale: 0.95,
            opacity: 0,
            y: -50,
            duration: 0.20,      // ✅ 增加时长（0.15→0.20）
            ease: 'power1.in'    // ✅ 更平缓的缓动（power2→power1）
        }, 0);
        
        // ===== 阶段2: 品牌Logo出现 + 停留 (0.18-0.50) ===== ✅ 延长展示
        tl.fromTo(brandCore, {
            opacity: 0,
            scale: 0.3,
            rotationY: 180
        }, {
            opacity: 1,
            scale: 1,
            rotationY: 0,
            duration: 0.15,       // ✅ 增加时长（0.08→0.15）
            ease: 'power2.out'    // ✅ 更平滑的缓动（back.out→power2.out）
        }, 0.18)                  // ✅ 稍提前，实现交叉淡入
        // Logo停留展示
        .to(brandCore, {
            scale: 1.05,
            duration: 0.10,       // ✅ 增加脉冲时长（0.06→0.10）
            ease: 'sine.inOut',   // ✅ 更柔和的缓动
            yoyo: true,
            repeat: 1
        }, 0.33);
        
        // Logo在数据卡片出现前消失
        tl.to(brandCore, {
            opacity: 0,
            scale: 0.8,
            duration: 0.08,       // ✅ 增加时长（0.04→0.08）
            ease: 'power1.in'     // ✅ 更平缓的缓动
        }, 0.48);                 // ✅ 延后开始
        
        // ===== 阶段3: 数据卡片从中心向四周散开 (0.54-0.78) ===== ✅ 延后并延长
        // ✅ 优化：标准四方位布局 + 更合理的半径
        const cardPositions = [
            { x: 0, y: -350 },      // 顶部：服务客户
            { x: 400, y: 0 },       // 右侧：覆盖国家
            { x: 0, y: 350 },       // 底部：GMV增长
            { x: -400, y: 0 }       // 左侧：官方合作伙伴
        ];
        
        metricCards.forEach((card, index) => {
            const targetPos = cardPositions[index];
            
            // ✅ 从中心(0, 0)爆炸式散开到标准四方位
            // 使用xPercent/yPercent确保卡片自身居中对齐
            tl.fromTo(card, {
                opacity: 0,
                scale: 0,
                x: 0,
                y: 0,
                xPercent: -50,
                yPercent: -50,
                rotation: 360
            }, {
                opacity: 1,
                scale: 1,
                x: targetPos.x,
                y: targetPos.y,
                xPercent: -50,
                yPercent: -50,
                rotation: 0,
                duration: 0.15,          // ✅ 增加时长（0.10→0.15）
                ease: 'power2.out',      // ✅ 更平滑的缓动（back.out→power2.out）
                onStart: () => {
                    // 数字计数动画
                    const valueEl = card.querySelector('.metric-value');
                    const target = parseInt(valueEl.dataset.target);
                    gsap.to(valueEl, {
                        textContent: target,
                        duration: 2.0,   // ✅ 增加计数时长（1.5→2.0）
                        snap: { textContent: 1 },
                        ease: 'power1.out'
                    });
                }
            }, 0.54 + index * 0.05);  // ✅ 延后开始，增加间隔（0.37, 0.04→0.54, 0.05）
        });
        
        // 数据卡片停留展示（加长停留时间）
        tl.to({}, { duration: 0.18 }, 0.74); // ✅ 增加停留（0.12→0.18），延后时间
        
        // ✅ 为卡片添加hover交互效果
        tl.call(() => {
            metricCards.forEach(card => {
                card.addEventListener('mouseenter', () => {
                    gsap.to(card, { scale: 1.08, duration: 0.3, ease: 'back.out(1.7)' });
                });
                card.addEventListener('mouseleave', () => {
                    gsap.to(card, { scale: 1, duration: 0.3, ease: 'power2.out' });
                });
            });
        }, null, 0.53);
        
        // 数据卡片消失
        tl.to(metricCards, {
            opacity: 0,
            scale: 0.5,
            rotation: -360,
            duration: 0.10,         // ✅ 增加时长（0.06→0.10）
            stagger: 0.025,         // ✅ 增加错开间隔（0.015→0.025）
            ease: 'power1.in'       // ✅ 更平缓的缓动
        }, 0.90);                   // ✅ 延后开始时间
        
        // ===== 阶段4: 霓虹灯管关键词网络 (1.00-1.18) ===== ✅ 延后并延长
        // 初始化关键词连接线
        this.initKeywordsConnections(keywords);
        
        // 关键词从中心爆炸式展开
        keywords.forEach((keyword, index) => {
            // 计算每个关键词的目标位置（环形分布）
            const angle = (index / keywords.length) * Math.PI * 2 - Math.PI / 2;
            const radius = 250 + (index % 2) * 80; // 交错半径
            const targetX = Math.cos(angle) * radius;
            const targetY = Math.sin(angle) * radius;
            
            tl.fromTo(keyword, {
                opacity: 0,
                scale: 0,
                x: 0,
                y: 0,
                rotation: 360
            }, {
                opacity: 1,
                scale: 1,
                x: targetX,
                y: targetY,
                rotation: 0,
                duration: 0.12,          // ✅ 增加时长（0.06→0.12）
                ease: 'power2.out',      // ✅ 更平滑的缓动
                onComplete: () => {
                    // 充能动画触发
                    const tubeFill = keyword.querySelector('.tube-fill');
                    if (tubeFill) {
                        tubeFill.style.animation = 'chargeUp 1.5s ease-out forwards'; // ✅ 延长充能
                    }
                }
            }, 1.00 + index * 0.04);     // ✅ 延后开始，增加间隔
        });
        
        // 连接线动画
        tl.call(() => {
            this.animateKeywordConnections();
        }, null, 1.10);
        
        // ✅ 关键词停留时间加长
        tl.to({}, { duration: 0.15 }, 1.10); // ✅ 增加停留（0.10→0.15）
        
        // ===== 阶段5: 服务图标在外围展示 (1.05-1.20) ===== ✅ 优化时序
        // 服务图标在外围，与关键词同时但不冲突
        serviceIcons.forEach((icon, index) => {
            // 外围螺旋轨迹，避开中心
            const spiralAngle = (index / serviceIcons.length) * Math.PI * 4;
            const spiralRadius = 450 + index * 60;
            const x = Math.cos(spiralAngle) * spiralRadius;
            const y = Math.sin(spiralAngle) * spiralRadius;
            
            gsap.set(icon, { x: x, y: y });
            
            tl.fromTo(icon, {
                opacity: 0,
                scale: 0,
                rotation: -180
            }, {
                opacity: 1,
                scale: 1,
                rotation: 0,
                duration: 0.08,          // ✅ 增加时长（0.04→0.08）
                ease: 'power2.out'       // ✅ 更平滑的缓动
            }, 1.05 + index * 0.025);    // ✅ 延后开始，增加间隔
        });
        
        // ✅ 服务图标停留时间
        tl.to({}, { duration: 0.10 }, 1.18); // ✅ 增加停留时间
        
        // ===== 阶段6: 所有元素消失 (1.26-1.30) ===== ✅ 延后并延长
        tl.to([serviceIcons, keywords], {
            opacity: 0,
            scale: 0.5,
            duration: 0.08,              // ✅ 增加时长（0.02→0.08）
            ease: 'power1.in'            // ✅ 更平缓的缓动
        }, 1.26);
        
        // ===== 阶段7: 合作伙伴闪现 (1.32-1.45) ===== ✅ 延后并延长
        tl.fromTo(partners, {
            opacity: 0,
            y: 30,
            scale: 0.8
        }, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.08,              // ✅ 增加时长（0.03→0.08）
            stagger: 0.02,               // ✅ 增加错开（0.01→0.02）
            ease: 'power2.out'           // ✅ 更平滑的缓动
        }, 1.32);
        
        // ✅ 合作伙伴停留时间加长
        tl.to({}, { duration: 0.10 }, 1.40); // ✅ 增加停留
        
        // 合作伙伴消失
        tl.to(partners, {
            opacity: 0,
            scale: 0.5,
            y: -30,
            duration: 0.08,              // ✅ 增加时长（0.03→0.08）
            ease: 'power1.in'            // ✅ 更平缓的缓动
        }, 1.48);                        // ✅ 延后开始
        
        // ===== 阶段8: About区域上升 (1.54-1.70) ===== ✅ 延后并延长
        tl.fromTo(aboutSection, {
            scale: 0.95,
            opacity: 0,
            y: 100
        }, {
            scale: 1,
            opacity: 1,
            y: 0,
            duration: 0.16,              // ✅ 增加时长（0.08→0.16）
            ease: 'power1.out'           // ✅ 更平滑的缓动
        }, 1.54);                        // ✅ 延后开始
    }
    
    // 初始化关键词连接线
    initKeywordsConnections(keywords) {
        const svg = this.section.querySelector('.keywords-connections');
        if (!svg || keywords.length === 0) return;
        
        this.keywordsSvg = svg;
        this.keywordsElements = keywords;
        this.connectionLines = [];
        
        // 清空现有的线条
        while (svg.firstChild && svg.firstChild.tagName !== 'defs') {
            svg.removeChild(svg.lastChild);
        }
        
        // 创建连接线（连接相邻的关键词）
        for (let i = 0; i < keywords.length; i++) {
            // 每个关键词连接到下2个关键词，形成网络
            const targets = [
                (i + 1) % keywords.length,
                (i + 2) % keywords.length
            ];
            
            targets.forEach(targetIndex => {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('stroke', 'url(#keywordGradient)');
                line.setAttribute('stroke-width', '2');
                line.setAttribute('opacity', '0');
                line.setAttribute('filter', 'url(#keyword-glow)');
                line.setAttribute('data-from', i);
                line.setAttribute('data-to', targetIndex);
                svg.appendChild(line);
                
                this.connectionLines.push({
                    element: line,
                    from: i,
                    to: targetIndex
                });
            });
        }
        
        // 创建渐变定义
        let defs = svg.querySelector('defs');
        
        // ✅ 如果defs不存在，创建一个
        if (!defs) {
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            svg.insertBefore(defs, svg.firstChild); // 插入到SVG最前面
        }
        
        // 检查渐变是否已存在，避免重复创建
        if (!defs.querySelector('#keywordGradient')) {
            const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
            gradient.setAttribute('id', 'keywordGradient');
            gradient.setAttribute('x1', '0%');
            gradient.setAttribute('y1', '0%');
            gradient.setAttribute('x2', '100%');
            gradient.setAttribute('y2', '0%');
            
            const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop1.setAttribute('offset', '0%');
            stop1.setAttribute('stop-color', 'rgba(0, 243, 255, 0.8)');
            
            const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop2.setAttribute('offset', '100%');
            stop2.setAttribute('stop-color', 'rgba(138, 43, 226, 0.8)');
            
            gradient.appendChild(stop1);
            gradient.appendChild(stop2);
            defs.appendChild(gradient);
        }
    }
    
    // 动画关键词连接线
    animateKeywordConnections() {
        if (!this.keywordsSvg || !this.keywordsElements || this.connectionLines.length === 0) return;
        
        const svgRect = this.keywordsSvg.getBoundingClientRect();
        const cloudContainer = this.section.querySelector('.brand-keywords-cloud');
        const containerRect = cloudContainer.getBoundingClientRect();
        
        // 更新连接线位置
        this.connectionLines.forEach((conn, index) => {
            const fromKeyword = this.keywordsElements[conn.from];
            const toKeyword = this.keywordsElements[conn.to];
            
            if (!fromKeyword || !toKeyword) return;
            
            const fromRect = fromKeyword.getBoundingClientRect();
            const toRect = toKeyword.getBoundingClientRect();
            
            // 计算相对于SVG的坐标
            const x1 = fromRect.left + fromRect.width / 2 - containerRect.left;
            const y1 = fromRect.top + fromRect.height / 2 - containerRect.top;
            const x2 = toRect.left + toRect.width / 2 - containerRect.left;
            const y2 = toRect.top + toRect.height / 2 - containerRect.top;
            
            conn.element.setAttribute('x1', x1);
            conn.element.setAttribute('y1', y1);
            conn.element.setAttribute('x2', x2);
            conn.element.setAttribute('y2', y2);
            
            // 线条渐显动画
            gsap.to(conn.element, {
                opacity: 0.4,
                duration: 0.6,
                delay: index * 0.05,
                ease: 'power2.out'
            });
            
            // 能量流动动画（使用stroke-dasharray）
            const length = Math.hypot(x2 - x1, y2 - y1);
            conn.element.style.strokeDasharray = `${length}`;
            conn.element.style.strokeDashoffset = `${length}`;
            
            gsap.to(conn.element, {
                strokeDashoffset: 0,
                duration: 1.2,
                delay: index * 0.08,
                ease: 'power2.inOut',
                repeat: -1,
                repeatDelay: 0.5
            });
        });
        
        // 持续更新连接线位置（处理动画位移）
        const updateInterval = setInterval(() => {
            if (!this.keywordsElements || this.keywordsElements.length === 0) {
                clearInterval(updateInterval);
                return;
            }
            
            this.connectionLines.forEach(conn => {
                const fromKeyword = this.keywordsElements[conn.from];
                const toKeyword = this.keywordsElements[conn.to];
                
                if (!fromKeyword || !toKeyword) return;
                
                const fromRect = fromKeyword.getBoundingClientRect();
                const toRect = toKeyword.getBoundingClientRect();
                
                const x1 = fromRect.left + fromRect.width / 2 - containerRect.left;
                const y1 = fromRect.top + fromRect.height / 2 - containerRect.top;
                const x2 = toRect.left + toRect.width / 2 - containerRect.left;
                const y2 = toRect.top + toRect.height / 2 - containerRect.top;
                
                conn.element.setAttribute('x1', x1);
                conn.element.setAttribute('y1', y1);
                conn.element.setAttribute('x2', x2);
                conn.element.setAttribute('y2', y2);
            });
        }, 100);
        
        // 3秒后停止更新（动画结束后）
        setTimeout(() => clearInterval(updateInterval), 3000);
    }
}

function initAboutSection() {
    gsap.to('.split-char', {
        scrollTrigger: { trigger: '.about-section', start: 'top 70%' },
        opacity: 1, y: 0, rotateX: 0,
        duration: 0.5, stagger: 0.03, ease: 'back.out(1.7)'
    });
    
    gsap.to('.reveal-line', {
        scrollTrigger: { trigger: '.about-text-reveal', start: 'top 80%' },
        opacity: 1, x: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out'
    });
    
    document.querySelectorAll('.feature-box').forEach((box, index) => {
        gsap.from(box, {
            scrollTrigger: { trigger: box, start: 'top 85%' },
            opacity: 0, y: 40, duration: 0.6, delay: index * 0.1, ease: 'back.out(1.7)'
        });
        
        // 优化的3D效果（节流）
        const handle3D = throttle((e) => {
            const rect = box.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateX = (y - rect.height / 2) / 20;
            const rotateY = (rect.width / 2 - x) / 20;
            gsap.to(box, { rotateX: -rotateX, rotateY: rotateY, duration: 0.3 });
        }, 50);
        
        box.addEventListener('mousemove', handle3D);
        box.addEventListener('mouseleave', () => {
            gsap.to(box, { rotateX: 0, rotateY: 0, duration: 0.5 });
        });
    });
}

function initServicesCards() {
    document.querySelectorAll('.service-card-3d').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: 'top 85%' },
            opacity: 0, y: 60, duration: 0.6, delay: index * 0.08, ease: 'power3.out'
        });
        
        card.addEventListener('click', () => card.classList.toggle('flipped'));
        
        // 优化的鼠标效果（节流）
        const handle3D = throttle((e) => {
            if (card.classList.contains('flipped')) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateX = (y - rect.height / 2) / 20;
            const rotateY = (rect.width / 2 - x) / 20;
            gsap.to(card.querySelector('.service-card-inner'), {
                rotateX: -rotateX, rotateY: rotateY, duration: 0.3
            });
        }, 50);
        
        card.addEventListener('mousemove', handle3D);
        card.addEventListener('mouseleave', () => {
            if (!card.classList.contains('flipped')) {
                gsap.to(card.querySelector('.service-card-inner'), { rotateX: 0, rotateY: 0, duration: 0.5 });
            }
        });
    });
}

// ============================================
// 数据大屏 - 超震撼版
// ============================================
function initDashboardAnimations() {
    // 1. 背景粒子Canvas
    initDashboardParticles();
    
    // 2. 数字计数动画
    document.querySelectorAll('.value-number').forEach(element => {
        const target = parseFloat(element.dataset.target);
        
        // ✅ 确保初始值为0
        element.textContent = '0';
        
        // ✅ 添加调试信息
        console.log(`初始化数字计数: target=${target}, element=`, element);
        
        gsap.to(element, {
            scrollTrigger: { 
                trigger: element, 
                start: 'top 80%',
                toggleActions: 'play none none none',
                // ✅ 添加调试回调
                onEnter: () => console.log('ScrollTrigger激活:', element),
                markers: false // 设为true可以看到触发区域
            },
            textContent: target, 
            duration: 2.0, 
            snap: { textContent: target > 100 ? 1 : 0.01 },
            ease: 'power2.out',
            onStart: () => console.log('数字计数开始:', target),
            onUpdate: function() {
                const value = parseFloat(element.textContent);
                const formatted = target > 100 ? Math.ceil(value).toLocaleString() : value.toFixed(2);
                element.textContent = formatted;
            },
            onComplete: () => console.log('数字计数完成:', target)
        });
    });
    
    // 3. 3D倾斜效果
    init3DTiltCards();
    
    // 4. 进度环动画
    initProgressRings();
    
    // 5. 卡片入场动画
    initDashboardCardsAnimation();
}

// 背景粒子系统
function initDashboardParticles() {
    const canvas = document.getElementById('dashboardParticlesCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;
    let isVisible = false;
    
    // 响应式Canvas
    function resizeCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        initParticles();
    }
    
    // 初始化粒子
    function initParticles() {
        particles = [];
        const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 15000), 80);
        
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }
    
    // 绘制和更新
    function animate() {
        if (!isVisible) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 更新和绘制粒子
        particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // 边界检测
            if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
            
            // 绘制粒子
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 243, 255, ${particle.opacity})`;
            ctx.fill();
        });
        
        // 绘制连接线
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 243, 255, ${0.2 * (1 - distance / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
        
        animationId = requestAnimationFrame(animate);
    }
    
    // IntersectionObserver优化
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            isVisible = entry.isIntersecting;
            if (isVisible && !animationId) {
                animate();
            } else if (!isVisible && animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        });
    }, { threshold: 0.1 });
    
    observer.observe(canvas);
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
}

// 3D倾斜卡片效果
function init3DTiltCards() {
    const cards = document.querySelectorAll('.card-3d[data-tilt]');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * 10;
            const rotateY = ((x - centerX) / centerX) * -10;
            
            gsap.to(card, {
                rotationX: rotateX,
                rotationY: rotateY,
                transformPerspective: 1000,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.5,
                ease: 'power2.out'
            });
        });
    });
}

// 进度环动画
function initProgressRings() {
    const rings = document.querySelectorAll('.ring-progress');
    
    // 添加SVG渐变定义（如果不存在）
    if (rings.length > 0 && !document.getElementById('ringGradient')) {
        const svg = rings[0].closest('svg');
        if (svg) {
            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
            gradient.setAttribute('id', 'ringGradient');
            gradient.setAttribute('x1', '0%');
            gradient.setAttribute('y1', '0%');
            gradient.setAttribute('x2', '100%');
            gradient.setAttribute('y2', '100%');
            
            const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop1.setAttribute('offset', '0%');
            stop1.setAttribute('stop-color', '#00f3ff');
            
            const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop2.setAttribute('offset', '100%');
            stop2.setAttribute('stop-color', '#8a2be2');
            
            gradient.appendChild(stop1);
            gradient.appendChild(stop2);
            defs.appendChild(gradient);
            svg.insertBefore(defs, svg.firstChild);
        }
    }
    
    rings.forEach(ring => {
        const progress = parseInt(ring.dataset.progress) || 0;
        const circumference = 283; // 2 * PI * 45
        const offset = circumference - (progress / 100) * circumference;
        
        gsap.to(ring, {
            scrollTrigger: {
                trigger: ring,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            strokeDashoffset: offset,
            duration: 2,
            ease: 'power2.out'
        });
    });
}

// 卡片入场动画
function initDashboardCardsAnimation() {
    const cards = document.querySelectorAll('.dashboard-card');
    
    cards.forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            y: 60,
            opacity: 0,
            scale: 0.9,
            duration: 0.8,
            delay: index * 0.1,
            ease: 'back.out(1.5)'
        });
    });
}

function initTimelineAnimation() {
    const timelineSection = document.querySelector('.timeline-section');
    const timelineLine = document.getElementById('timelineProgressLine');
    const timelineItems = document.querySelectorAll('.timeline-item');
    
    if (!timelineSection || !timelineLine || !timelineItems.length) return;
    
    // 1. 中央垂直线随滚动生长（精确到最后一个节点）
    const lastItem = timelineItems[timelineItems.length - 1];
    const firstItem = timelineItems[0];
    
    // 计算从第一个到最后一个节点的距离
    const timelineHeight = lastItem.offsetTop - firstItem.offsetTop;
    
    gsap.to(timelineLine, {
        scrollTrigger: {
            trigger: firstItem,
            start: 'top 70%',
            end: () => `top+=${timelineHeight} 50%`,
            scrub: 1,
            onUpdate: (self) => {
                // 线条高度对应节点之间的距离
                const progress = self.progress;
                timelineLine.style.height = `${progress * 100}%`;
            }
        }
    });
    
    // 2. 每个时间线项随滚动出现
    timelineItems.forEach((item, index) => {
        const isLeft = item.classList.contains('left');
        const isRight = item.classList.contains('right');
        const isCenter = item.classList.contains('center');
        
        // 卡片出现动画
        const card = item.querySelector('.timeline-card');
        const dot = item.querySelector('.timeline-dot');
        const connector = item.querySelector('.timeline-connector');
        
        // 创建时间线
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: item,
                start: 'top 80%',
                end: 'top 50%',
                scrub: 1
            }
        });
        
        // 点先出现
        tl.to(dot, {
            scale: 1,
            opacity: 1,
            duration: 0.3,
            ease: 'back.out(2)'
        }, 0);
        
        // 连接线延伸
        if (connector) {
            tl.fromTo(connector, {
                scaleX: 0,
                transformOrigin: isLeft ? 'right center' : 'left center'
            }, {
                scaleX: 1,
                duration: 0.3,
                ease: 'power2.out'
            }, 0.2);
        }
        
        // 卡片滑入
        tl.fromTo(card, {
            opacity: 0,
            x: isLeft ? -50 : isRight ? 50 : 0,
            y: isCenter ? 30 : 0
        }, {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'power3.out'
        }, 0.3);
        
        // 初始状态
        gsap.set(dot, { scale: 0, opacity: 0 });
        gsap.set(card, { opacity: 0 });
        gsap.set(item, { opacity: 1 }); // 确保容器可见
        
        // 添加悬停效果
        item.addEventListener('mouseenter', () => {
            gsap.to(dot.querySelector('.dot-ring'), {
                scale: 1.3,
                opacity: 0.8,
                duration: 0.3
            });
        });
        
        item.addEventListener('mouseleave', () => {
            gsap.to(dot.querySelector('.dot-ring'), {
                scale: 1,
                opacity: 0.5,
                duration: 0.3
            });
        });
    });
    
    // 3. 点的脉冲动画在滚动到视口时启动
    timelineItems.forEach(item => {
        ScrollTrigger.create({
            trigger: item,
            start: 'top 80%',
            onEnter: () => {
                const pulse = item.querySelector('.dot-pulse');
                if (pulse) {
                    pulse.style.animationPlayState = 'running';
                }
            }
        });
    });
}

function initCasesScroll() {
    const section = document.querySelector('.cases-section');
    const track = document.getElementById('casesTrack');
    
    if (!section || !track) return;
    
    const cards = track.querySelectorAll('.case-card');
    
    // ✅ 计算横向滚动的总宽度
    // 每个卡片宽度约600px + 40px间距，10个卡片
    const totalWidth = cards.length * 640; // 600 + 40
    const viewportWidth = window.innerWidth;
    const scrollDistance = totalWidth - viewportWidth + 200; // 多加200px缓冲
    
    // ✅ 横向滚动动画：固定section，水平移动track
    gsap.to(track, {
        x: -scrollDistance,
        ease: 'none',
        scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${scrollDistance * 2}`, // 滚动距离决定横向移动速度
            scrub: 1, // 平滑跟随滚动
            pin: true, // 固定section
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
                // 视差效果：卡片根据滚动进度有不同的Y偏移
                cards.forEach((card, index) => {
                    const progress = self.progress;
                    const cardProgress = Math.max(0, Math.min(1, progress * cards.length - index));
                    const yOffset = Math.sin(cardProgress * Math.PI) * 20;
                    gsap.to(card, { y: yOffset, duration: 0.3 });
                });
            }
        }
    });
    
    // ✅ 卡片进入动画（初次进入时）
    cards.forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: section,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            scale: 0.9,
            y: 60,
            duration: 0.6,
            delay: index * 0.08,
            ease: 'back.out(1.7)'
        });
    });
}

function initTestimonialsAnimation() {
    document.querySelectorAll('.testimonial-card-3d').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: 'top 85%' },
            opacity: 0, y: 40, duration: 0.6, delay: index * 0.1
        });
    });
}

function initTeamAnimation() {
    document.querySelectorAll('.team-member').forEach((member, index) => {
        gsap.from(member, {
            scrollTrigger: { trigger: member, start: 'top 85%' },
            opacity: 0, y: 40, duration: 0.6, delay: index * 0.08
        });
    });
}

function initGlobalMapAnimation() {
    document.querySelectorAll('.stat-number-large').forEach(stat => {
        const target = parseInt(stat.dataset.target);
        gsap.to(stat, {
            scrollTrigger: { trigger: stat, start: 'top 80%' },
            textContent: target, duration: 1.5, snap: { textContent: 1 },
            onUpdate: () => stat.textContent = Math.ceil(parseFloat(stat.textContent))
        });
    });
}

function initInsightsAnimation() {
    document.querySelectorAll('.shatter-item').forEach((card, index) => {
        gsap.to(card, {
            scrollTrigger: { trigger: '.insights-section', start: 'top 70%' },
            opacity: 1, scale: 1, rotation: 0, duration: 0.6, delay: index * 0.1
        });
    });
}

function initHonorsAnimation() {
    document.querySelectorAll('.honor-badge').forEach((badge, index) => {
        gsap.to(badge, {
            scrollTrigger: { trigger: badge, start: 'top 85%' },
            opacity: 1, y: 0, rotation: 0, duration: 0.6, delay: index * 0.08
        });
    });
}

function initPartnersAnimation() {
    document.querySelectorAll('.partner-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: 'top 85%' },
            opacity: 0, scale: 0.8, duration: 0.6, delay: index * 0.08
        });
        
        card.addEventListener('mouseenter', () => {
            gsap.to(card.querySelector('.partner-icon'), { rotation: 360, scale: 1.1, duration: 0.5 });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card.querySelector('.partner-icon'), { rotation: 0, scale: 1, duration: 0.5 });
        });
    });
}

function initContactForm() {
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('感谢您的咨询！我们会尽快与您联系。');
            form.reset();
        });
    }
}

function initNavigation() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    
    window.addEventListener('scroll', throttle(() => {
        const currentScroll = window.pageYOffset;
        navbar.style.transform = (currentScroll > lastScroll && currentScroll > 100) 
            ? 'translateY(-100%)' : 'translateY(0)';
        lastScroll = currentScroll;
    }, 100));
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            gsap.to(window, { scrollTo: link.getAttribute('href'), duration: 1 });
        });
    });
}

function initMagneticEffects() {
    if (!PERFORMANCE_CONFIG.highPerformance) return; // 低性能设备禁用磁性效果
    
    document.querySelectorAll('.magnetic-card, .magnetic-btn').forEach(element => {
        const handleMove = throttle((e) => {
            const rect = element.getBoundingClientRect();
            const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
            const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
            gsap.to(element, { x, y, duration: 0.3 });
        }, 50);
        
        element.addEventListener('mousemove', handleMove);
        element.addEventListener('mouseleave', () => {
            gsap.to(element, { x: 0, y: 0, duration: 0.5 });
        });
    });
}

console.log('%c🚀 METRY 技术公司 [性能优化版]', 'font-size: 20px; color: #00f3ff; font-weight: bold;');
console.log('%c⚡ 粒子数: ' + PERFORMANCE_CONFIG.particleCount, 'color: #39ff14;');
console.log('%c⚡ 高性能模式: ' + PERFORMANCE_CONFIG.highPerformance, 'color: #39ff14;');
