class MixMatchSection {
  constructor() {
    this.items = document.querySelectorAll('.mt-match-item');
    this.mobileSheet = document.querySelector('.mt-match-mobile-sheet');
    this.mobileProductsContainer = document.getElementById('mobile-products-container');
    this.isMobile = window.innerWidth <= 768;
    
    this.init();
    this.setupResizeListener();
  }

  init() {
    this.items.forEach(item => {
      const cartBtn = item.querySelector('.mt-match-cart-btn');
      const closeBtn = item.querySelector('.desktop-popup .mt-match-close-btn');
      
      if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleCartClick(item);
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closePopup(item);
        });
      }
    });

    // Mobile sheet close handlers
    if (this.mobileSheet) {
      const overlay = this.mobileSheet.querySelector('.mt-match-sheet-overlay');
      const mobileCloseBtn = this.mobileSheet.querySelector('.mt-match-close-btn');

      if (overlay) {
        overlay.addEventListener('click', () => this.closeMobileSheet());
      }

      if (mobileCloseBtn) {
        mobileCloseBtn.addEventListener('click', () => this.closeMobileSheet());
      }
    }

    // Close popup when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.mt-match-item')) {
        this.closeAllPopups();
      }
    });
  }

  handleCartClick(item) {
    if (this.isMobile) {
      this.openMobileSheet(item);
    } else {
      this.toggleDesktopPopup(item);
    }
  }

  toggleDesktopPopup(item) {
    const isActive = item.classList.contains('active');
    
    // Close all other popups
    this.closeAllPopups();
    
    // Toggle current popup
    if (!isActive) {
      item.classList.add('active');
    }
  }

  closePopup(item) {
    item.classList.remove('active');
  }

  closeAllPopups() {
    this.items.forEach(item => {
      item.classList.remove('active');
    });
  }

  openMobileSheet(item) {
    // Clone products from the item to mobile sheet
    const productsHtml = item.querySelector('.mt-match-products').innerHTML;
    this.mobileProductsContainer.innerHTML = productsHtml;
    
    // Show mobile sheet
    this.mobileSheet.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeMobileSheet() {
    this.mobileSheet.classList.remove('active');
    document.body.style.overflow = '';
  }

  setupResizeListener() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 768;
        
        // Close everything when switching between mobile/desktop
        if (wasMobile !== this.isMobile) {
          this.closeAllPopups();
          this.closeMobileSheet();
        }
      }, 250);
    });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new MixMatchSection();
  });
} else {
  new MixMatchSection();
}
