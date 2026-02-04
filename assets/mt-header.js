document.addEventListener('DOMContentLoaded', () => {

    // --- 1. 条件判断 ---
    const isHomepage = document.body.dataset.template === 'index';
    const isDesktop = window.innerWidth >= 750;

    // 如果不是首页，或者不是PC端，则不执行任何操作
    if (!isHomepage || !isDesktop) {
        return;
    }


    const headerSection = document.querySelector('.shopify-section.shopify-section-group-header-group.mt-section');
    const svgElements = document.querySelectorAll('.svg-wrapper'); 
    const menuNameElements = document.querySelectorAll('.menu-name');
    const mainContent = document.getElementById('MainContent');
    const blackLogo = document.querySelector(".svg-wrapper.black-logo");
    const whiteLogo = document.querySelector(".svg-wrapper.white-logo");

    // --- 3. 检查关键元素是否存在，如果缺少任何一个则中止脚本 ---
    if (!headerSection || !mainContent || !mainContent.firstElementChild || !blackLogo || !whiteLogo) {
        console.warn('执行头部过渡效果所需的元素未找到。');
        return;
    }

   
    // --- 4. 强制设置初始样式和状态 ---
    // 将头部设置为固定定位并置于顶层
    headerSection.style.position = 'fixed';
    headerSection.style.top = '0';
    headerSection.style.left = '0';
    headerSection.style.width = '100%';
    headerSection.style.zIndex = '100';
    headerSection.style.backgroundColor = 'transparent';

    // 设置初始内容样式：白色 logo 和 active 类
    whiteLogo.style.display = 'block';
    blackLogo.style.display = 'none';
    // [新] 为所有 .svg-wrapper 和 .menu-name 添加 active 类
    svgElements.forEach(el => el.classList.add('active'));
    menuNameElements.forEach(el => el.classList.add('active'));

   
    const firstContentElement = mainContent.firstElementChild;


    const handleScroll = () => {
        const firstContentRect = firstContentElement.getBoundingClientRect();
        const firstContentHeight = firstContentElement.offsetHeight;
        const scrollDistance = -firstContentRect.top;
        const transitionDuration = firstContentHeight / 2;

        let opacity = 0;
        if (scrollDistance > 0) {
            opacity = Math.min(scrollDistance / transitionDuration, 1);
        }

        // 应用带有计算后透明度的背景色
        headerSection.style.backgroundColor = `rgba(255, 255, 255, ${opacity})`;

        // 根据透明度阈值来切换 active 类和 Logo
        if (opacity > 0.5) { // 当背景变白时
            // [新] 为所有 .svg-wrapper 和 .menu-name 移除 active 类
            svgElements.forEach(el => el.classList.remove('active'));
            menuNameElements.forEach(el => el.classList.remove('active'));
            
            // 切换 Logo
            whiteLogo.style.display = 'none';
            blackLogo.style.display = 'block';
        } else { 
            // [新] 为所有 .svg-wrapper 和 .menu-name 添加 active 类
            svgElements.forEach(el => el.classList.add('active'));
            menuNameElements.forEach(el => el.classList.add('active'));

            // 切换 Logo
            whiteLogo.style.display = 'block';
            blackLogo.style.display = 'none';
        }
    };

    // --- 6. 添加滚动事件监听器 ---
    window.addEventListener('scroll', handleScroll, { passive: true });
});