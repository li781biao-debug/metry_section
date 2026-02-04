
document.addEventListener('DOMContentLoaded', function() {
     const svgElements = document.querySelectorAll('.svg-wrapper'); 
    const menuNameElements = document.querySelectorAll('.menu-name');
    const isDesktop = window.innerWidth >= 750;
      const blackLogo = document.querySelector(".svg-wrapper.black-logo");
    const whiteLogo = document.querySelector(".svg-wrapper.white-logo");




       const headerSection = document.querySelector('.shopify-section.shopify-section-group-header-group.mt-section');
       const headerHeight=headerSection.offsetHeight;

        const search=document.querySelector(".mt-header-input-search");
        
        const searchIcon=document.querySelector(".mt-header-search");

        

          const isHomepage = document.body.dataset.template === 'index';


           search.style.display="none";

        // banner存不存在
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

       
        if(searchIcon){
                searchIcon.addEventListener("click",()=>{
                    if(search.style.display=="none"){
                        search.style.display="block";
                          search.style.top=`${headerHeight}px`;

                          if(isHomepage && isDesktop && isFirstChildOfMainContentInViewport() ){

                                    svgElements.forEach(el => el.classList.remove('active'));
                            menuNameElements.forEach(el => el.classList.remove('active'));
                            
                                whiteLogo.style.display = 'none';
                            blackLogo.style.display = 'block';
                                headerSection.style.backgroundColor = `rgba(255, 255, 255,1)`;
  
                          }
                    
                    }else if(search.style.display=="block"){
                         search.style.display="none";

                          if(isHomepage && isDesktop && isFirstChildOfMainContentInViewport()){

                                   svgElements.forEach(el => el.classList.add('active'));
                                    menuNameElements.forEach(el => el.classList.add('active'));
                                    whiteLogo.style.display = 'block';
                                    blackLogo.style.display = 'none';

                                    headerSection.style.backgroundColor = `rgba(255, 255, 255,0)`;
  
                          }
                          
                    }
                
                })
        }


        //  document.addEventListener('click', function() {
        //         if(search.style.display=="block"){
        //             search.style.display="none";
        //         }
        //  })
         
})