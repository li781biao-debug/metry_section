// MT Christmas Footer - Mobile Accordion Script
(function() {
  'use strict';

  class MTChristmasFooter {
    constructor(element) {
      this.footer = element;
      this.init();
    }

    init() {
      // Setup accordion for mobile
      this.setupAccordion();
      
      // Set first column as active by default on mobile (767px and below)
      if (window.innerWidth <= 767) {
        const firstColumn = this.footer.querySelector('.mt-christmas-footer__column:first-child');
        if (firstColumn) {
          firstColumn.classList.add('active');
        }
      }

      // Handle resize
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          this.handleResize();
        }, 250);
      });

      // Handle form submission
      this.setupNewsletterForm();

      // Create bat animations
      this.createBats();
    }

    setupAccordion() {
      const columns = this.footer.querySelectorAll('.mt-christmas-footer__column, .mt-christmas-footer__newsletter');
      
      columns.forEach(column => {
        const title = column.querySelector('.mt-christmas-footer__title');
        
        if (title) {
          // Remove any existing listeners
          title.style.cursor = 'pointer';
          
          title.addEventListener('click', (e) => {
            // Only work on mobile (767px and below)
            if (window.innerWidth <= 767) {
              e.preventDefault();
              column.classList.toggle('active');
            }
          });
        }
      });
    }

    handleResize() {
      const isMobile = window.innerWidth <= 767;
      const columns = this.footer.querySelectorAll('.mt-christmas-footer__column, .mt-christmas-footer__newsletter');
      
      columns.forEach(column => {
        if (!isMobile) {
          // Desktop/Tablet: remove active class
          column.classList.remove('active');
        } else {
          // Mobile: set first column as active
          const isFirst = column.classList.contains('mt-christmas-footer__column') && 
                         column === this.footer.querySelector('.mt-christmas-footer__column:first-child');
          
          if (isFirst && !column.classList.contains('active')) {
            column.classList.add('active');
          }
        }
      });
    }

    setupNewsletterForm() {
      const form = this.footer.querySelector('.mt-christmas-footer__newsletter-form');
      
      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          
          const formData = new FormData(form);
          
          try {
            const response = await fetch('/contact#newsletter', {
              method: 'POST',
              body: formData
            });
            
            if (response.ok) {
              // Show success message
              const input = form.querySelector('.mt-christmas-footer__email-input');
              const originalPlaceholder = input.placeholder;
              input.value = '';
              input.placeholder = 'Thank you for subscribing!';
              
              setTimeout(() => {
                input.placeholder = originalPlaceholder;
              }, 3000);
            }
          } catch (error) {
            console.error('Newsletter subscription error:', error);
          }
        });
      }
    }

    createBats() {
      const batsContainer = this.footer.querySelector('.mt-christmas-footer__bats');
      if (!batsContainer) return;

      // Create multiple bat elements
      const batCount = 8;
      const batSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="30" height="30">
        <path d="M32 20c-3 0-5 2-5 4s2 4 5 4 5-2 5-4-2-4-5-4zm-12 4c0-2-2-4-4-4s-4 2-4 4c0 1 .5 2 1 2.5l-5 3c-1 .5-1 1.5-1 2 0 1.5 1 2.5 2.5 2.5.5 0 1-.2 1.5-.5l4-3c1 .5 2 1 3 1 3 0 5-2.5 5-5zm28 0c0-2 2-4 4-4s4 2 4 4c0 1-.5 2-1 2.5l5 3c1 .5 1 1.5 1 2 0 1.5-1 2.5-2.5 2.5-.5 0-1-.2-1.5-.5l-4-3c-1 .5-2 1-3 1-3 0-5-2.5-5-5z" fill="currentColor" opacity="0.2"/>
      </svg>`;

      for (let i = 0; i < batCount; i++) {
        const bat = document.createElement('div');
        bat.className = 'mt-christmas-footer__bat';
        bat.innerHTML = batSVG;
        
        // Random positioning
        bat.style.cssText = `
          position: absolute;
          top: ${Math.random() * 80}%;
          left: ${Math.random() * 100}%;
          animation: float-bat ${5 + Math.random() * 5}s ease-in-out infinite ${Math.random() * 3}s;
          opacity: ${0.1 + Math.random() * 0.2};
          color: #000;
        `;
        
        batsContainer.appendChild(bat);
      }
    }
  }

  // Initialize when DOM is ready
  function initFooter() {
    const footers = document.querySelectorAll('.mt-christmas-footer');
    footers.forEach(footer => {
      new MTChristmasFooter(footer);
    });
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFooter);
  } else {
    initFooter();
  }

  // Also initialize on Shopify section load (for theme editor)
  document.addEventListener('shopify:section:load', function(event) {
    if (event.target.querySelector('.mt-christmas-footer')) {
      initFooter();
    }
  });

})();
