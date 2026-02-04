
document.addEventListener('DOMContentLoaded', function() {

       const headerSection = document.querySelector('.shopify-section.shopify-section-group-header-group.mt-section');
    const svgElements = document.querySelectorAll('.svg-wrapper'); 
    const menuNameElements = document.querySelectorAll('.menu-name');
     
    const isDesktop = window.innerWidth >= 750;
      const blackLogo = document.querySelector(".svg-wrapper.black-logo");
    const whiteLogo = document.querySelector(".svg-wrapper.white-logo");



    
    const menuItems = document.querySelectorAll('.mt-dropdown-menu-item');

      const header=document.querySelector(".shopify-section.shopify-section-group-header-group.mt-section")

    const headerHeight=header.offsetHeight;

    


     //mainContent在不在视野中
   function isFirstChildOfMainContentInViewport() {
        const mainContent = document.getElementById('MainContent');

        // 确保 mainContent 存在
        if (!mainContent) {
            return false;
        }
        
        // 获取第一个子元素
        const firstChild = mainContent.firstElementChild;

        // 如果没有子元素，直接返回 false
        if (!firstChild) {
            return false;
        }

        const rect = firstChild.getBoundingClientRect();
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        const viewportWidth = window.innerWidth || document.documentElement.clientWidth;

        // 计算元素在视口中可见部分的宽度
        const visibleWidth = Math.max(0, Math.min(rect.right, viewportWidth) - Math.max(rect.left, 0));

        // 计算元素在视口中可见部分的高度
        const visibleHeight = Math.max(0, Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0));
        
        // 计算可见面积
        const visibleArea = visibleWidth * visibleHeight;

        // 计算元素的总面积
        const totalArea = rect.width * rect.height;

        // 如果总面积为0，则不可见
        if (totalArea === 0) {
            return false;
        }
        
        // 判断可见面积是否大于总面积的 2/3
        return visibleArea >= (totalArea * (2 / 3));
    }



  

  





    menuItems.forEach(function(item) {
       
        item.addEventListener('click', function(event) {
          
            event.stopPropagation();

           
            const dropdown = this.querySelector('.mt-dropdown-menu-dropdown');
            const svg = this.querySelector('.mt-dropdown-menu-name span svg');

         
            if (dropdown) {

                 dropdown.style.top=`${headerHeight}px`;
                //  console.log("headerHeight------",headerHeight);
                dropdown.classList.toggle('active');

            }
            if (svg) {
                svg.classList.toggle('rotate');
            }

              const isHomepage = document.body.dataset.template === 'index';

         
                


                if(isHomepage && isDesktop && dropdown.classList.contains("active")){
                 
                 
                        svgElements.forEach(el => el.classList.remove('active'));
                        menuNameElements.forEach(el => el.classList.remove('active'));
                        
                            whiteLogo.style.display = 'none';
                        blackLogo.style.display = 'block';
                            headerSection.style.backgroundColor = `rgba(255, 255, 255,1)`;

                   


                }else if(isHomepage && isDesktop &&!dropdown.classList.contains("active")){

                    if(!isFirstChildOfMainContentInViewport()){
                        svgElements.forEach(el => el.classList.remove('active'));
                        menuNameElements.forEach(el => el.classList.remove('active'));
                                    
                        whiteLogo.style.display = 'none';
                        blackLogo.style.display = 'block';
                        headerSection.style.backgroundColor = `rgba(255, 255, 255,1)`;
                    }else{


                                svgElements.forEach(el => el.classList.add('active'));
                                    menuNameElements.forEach(el => el.classList.add('active'));
                                    whiteLogo.style.display = 'block';
                                    blackLogo.style.display = 'none';

                                    headerSection.style.backgroundColor = `rgba(255, 255, 255,0)`;
                            }
                    }
           

           
            menuItems.forEach(function(otherItem) {
                if (otherItem !== item) {
                    const otherDropdown = otherItem.querySelector('.mt-dropdown-menu-dropdown');
                    const otherSvg = otherItem.querySelector('.mt-dropdown-menu-name span svg');
                    if (otherDropdown && otherDropdown.classList.contains('active')) {
                        otherDropdown.classList.remove('active');
                    }
                    if (otherSvg && otherSvg.classList.contains('rotate')) {
                        otherSvg.classList.remove('rotate');
                    }
                }
            });
        });
    });

    // 添加一个全局点击事件，用于关闭已打开的菜单
    document.addEventListener('click', function() {
        menuItems.forEach(function(item) {
            const dropdown = item.querySelector('.mt-dropdown-menu-dropdown');
            const svg = item.querySelector('.mt-dropdown-menu-name span svg');
            if (dropdown && dropdown.classList.contains('active')) {
                dropdown.classList.remove('active');
            }
            if (svg && svg.classList.contains('rotate')) {
                svg.classList.remove('rotate');
            }
        });
    });
});
