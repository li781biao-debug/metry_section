document.addEventListener('DOMContentLoaded', function() {
    // --- 获取所有需要的元素 ---
    const mobileTabExpandClose = document.querySelector(".mt-expand-close");
    const mobileTabWrapper = document.querySelector(".mt-mobile-tab-wrapper");
    const header = document.querySelector(".shopify-section.shopify-section-group-header-group.mt-section");
    const allTabs = document.querySelectorAll('.mt-mobile-first-tab');

    // --- 菜单主开关功能 ---
    if (mobileTabExpandClose && mobileTabWrapper) {
        const mobileTabExpand = mobileTabExpandClose.querySelector(".expand");
        const mobileTabClose = mobileTabExpandClose.querySelector(".close");

        if (mobileTabExpand && mobileTabClose) {
            mobileTabExpandClose.addEventListener("click", () => {
                const isWrapperVisible = window.getComputedStyle(mobileTabWrapper).display === "block";
                if (isWrapperVisible) {
                    mobileTabExpand.style.display = "block";
                    mobileTabClose.style.display = "none";
                    mobileTabWrapper.style.display = "none";
                } else {
                    mobileTabExpand.style.display = "none";
                    mobileTabClose.style.display = "block";
                    mobileTabWrapper.style.display = "block";
                }
            });
        }
    }

    // --- 动态设置菜单顶部位置 ---
    if (mobileTabWrapper && header) {
        const headerHeight = header.offsetHeight;
        mobileTabWrapper.style.top = `${headerHeight}px`;
    }

    // --- 折叠菜单(Accordion)功能 ---
    allTabs.forEach(tab => {
        // 只为那些包含SVG的、作为折叠触发器的选项卡添加逻辑
        if (tab.querySelector('svg')) {
            tab.addEventListener('click', function(event) {
                // 1. 阻止 <a> 标签的默认跳转行为
                event.preventDefault();
                
                // 2. (关键修复) 阻止事件冒泡，防止它触发父元素的点击事件
                event.stopPropagation();

                // 3. 执行折叠/展开逻辑
                const isCurrentlyActive = this.classList.contains('active');
                allTabs.forEach(t => t.classList.remove('active'));
                if (!isCurrentlyActive) {
                    this.classList.add('active');
                }
            });
        }
    });
});