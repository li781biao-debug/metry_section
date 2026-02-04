
document.addEventListener('DOMContentLoaded', function() {



      
    const svgElements = document.querySelectorAll('.svg-wrapper'); 
    const menuNameElements = document.querySelectorAll('.menu-name');
     
    const isDesktop = window.innerWidth >= 750;
      const blackLogo = document.querySelector(".svg-wrapper.black-logo");
    const whiteLogo = document.querySelector(".svg-wrapper.white-logo");

   
    const menuItems = document.querySelectorAll('.mt-super-menu-item');

    const header=document.querySelector(".shopify-section.shopify-section-group-header-group.mt-section")

    const headerHeight=header.offsetHeight;

    const allsvg=document.querySelectorAll(".mt-super-menu-name span svg");

   
    if(menuItems.length>0 && !header){return;}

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

    

   

    menuItems.forEach(item => {
       
        item.addEventListener('click', function(event) {

            
         
            const svg=this.querySelector(".mt-super-menu-name span svg");
            const currentDropdown = this.querySelector('.mt-super-menu-dropdown');

           
            if (!currentDropdown &&!svg) {
                return;
            }

          
            menuItems.forEach(otherItem => {
                // 如果不是当前点击的这一项
                if (otherItem !== this) {
                    const otherDropdown = otherItem.querySelector('.mt-super-menu-dropdown');
                    if (otherDropdown) {
                        // 移除 .show 类来隐藏它
                        otherDropdown.classList.remove('show');
                    }
                }
            });

            currentDropdown.style.top=`${headerHeight}px`;

            if(svg.style.transform =="rotate(180deg)"){
                svg.style.transform="";
            }else{
                svg.style.transform="rotate(180deg)";
            }

        

            currentDropdown.classList.toggle('show');

             const isHomepage = document.body.dataset.template === 'index';

            if( isHomepage && isDesktop && currentDropdown.classList.contains('show')){
                  svgElements.forEach(el => el.classList.remove('active'));
                   menuNameElements.forEach(el => el.classList.remove('active'));
                   
                     whiteLogo.style.display = 'none';
                   blackLogo.style.display = 'block';
                     header.style.backgroundColor = `rgba(255, 255, 255,1)`;
            }else if(isHomepage && isDesktop){
                if(!isFirstChildOfMainContentInViewport()){
                        svgElements.forEach(el => el.classList.remove('active'));
                        menuNameElements.forEach(el => el.classList.remove('active'));
                                    
                        whiteLogo.style.display = 'none';
                        blackLogo.style.display = 'block';
                        header.style.backgroundColor = `rgba(255, 255, 255,1)`;
                }else{
                        svgElements.forEach(el => el.classList.add('active'));
                    menuNameElements.forEach(el => el.classList.add('active'));

                     whiteLogo.style.display = 'block';
                       blackLogo.style.display = 'none';
                        header.style.backgroundColor = `rgba(255, 255, 255,0)`;

                 }
            }
         
            event.stopPropagation();
        });
    });

   
    document.addEventListener('click', function() {

        allsvg.forEach((item)=>{
             if (item.style.transform =="rotate(180deg)") {
                item.style.transform = ""; 
            } 
        })

      

        menuItems.forEach(item => {
            const dropdown = item.querySelector('.mt-super-menu-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        });
    });
});
