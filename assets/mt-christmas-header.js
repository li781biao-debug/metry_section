/**
 * Christmas Header Menu - Interactive Mega Menu
 */

class ChristmasHeader {
  constructor() {
    this.init();
  }

  init() {
    this.initMobileMenu();
    this.initCartCount();
  }

  /**
   * Initialize mobile menu functionality
   */
  initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const mobileDrawer = document.querySelector('.mobile-menu-drawer');
    const mobileClose = document.querySelector('.mobile-menu-close');
    const mobileOverlay = document.querySelector('.mobile-menu-overlay');

    if (!mobileToggle || !mobileDrawer || !mobileClose || !mobileOverlay) {
      return;
    }

    // Open mobile menu
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.add('active');
      mobileOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });

    // Close mobile menu
    const closeMobileMenu = () => {
      mobileDrawer.classList.remove('active');
      mobileOverlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    mobileClose.addEventListener('click', closeMobileMenu);
    mobileOverlay.addEventListener('click', closeMobileMenu);

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('active')) {
        closeMobileMenu();
      }
    });
  }

  /**
   * Initialize cart count (can be connected to Shopify cart API)
   */
  initCartCount() {
    this.updateCartCount();
  }

  /**
   * Update cart count from Shopify
   */
  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      const cartCounts = document.querySelectorAll('.cart-count');
      
      cartCounts.forEach(count => {
        count.textContent = cart.item_count;
        
        // Show/hide badge based on count
        if (cart.item_count === 0) {
          count.style.display = 'none';
        } else {
          count.style.display = 'flex';
        }
      });
    } catch (error) {
      console.log('Cart count update failed:', error);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ChristmasHeader();
  });
} else {
  new ChristmasHeader();
}

// Update cart count when cart changes (listen to custom events)
document.addEventListener('cart:updated', () => {
  if (window.christmasHeader) {
    window.christmasHeader.updateCartCount();
  }
});

// Expose instance globally for cart updates
window.christmasHeader = new ChristmasHeader();
