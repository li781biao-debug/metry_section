class MTHotspot {
  constructor() {
    this.init();
  }

  init() {
    this.hotspotPoints = document.querySelectorAll('.mt-hotspot-point');
    this.overlay = document.querySelector('.mt-hotspot-overlay');
    this.mobileCard = document.querySelector('.mt-hotspot-mobile-card');
    this.isMobile = window.innerWidth <= 1024;
    
    // Get desktop display mode from section settings
    const section = document.querySelector('[data-desktop-mode]');
    this.desktopMode = section ? section.dataset.desktopMode : 'click';
    
    this.bindEvents();
    this.bindInitialCartEvents();
    this.handleResize();
  }

  bindEvents() {
    // Handle hotspot interactions based on desktop mode
    this.hotspotPoints.forEach(point => {
      const btn = point.querySelector('.mt-hotspot-btn');
      
      if (btn) {
        if (this.desktopMode === 'hover') {
          // Hover mode for desktop
          btn.addEventListener('mouseenter', (e) => {
            if (!this.isMobile) {
              this.handleHotspotHover(point, true);
            }
          });
          
          // Use point instead of btn for mouse leave to include card area
          point.addEventListener('mouseleave', (e) => {
            if (!this.isMobile) {
              this.handleHotspotHover(point, false);
            }
          });
          
          // Still handle clicks for mobile
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.isMobile) {
              this.handleHotspotClick(point);
            }
          });
        } else {
          // Click mode (default)
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleHotspotClick(point);
          });
        }
      }
    });

    // Handle close button
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('mt-hotspot-close')) {
        this.closeCard();
      }
    });

    // Handle overlay click
    if (this.overlay) {
      this.overlay.addEventListener('click', () => {
        this.closeCard();
      });
    }

    // Handle add to cart - now handled by individual button bindings

    // Handle window resize
    window.addEventListener('resize', () => {
      this.handleResize();
    });

    // Close card when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.mt-hotspot-point') && 
          !e.target.closest('.mt-hotspot-mobile-card')) {
        this.closeCard();
      }
    });

    // Prevent card clicks from closing
    this.hotspotPoints.forEach(point => {
      const card = point.querySelector('.mt-hotspot-card');
      if (card) {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }
    });
  }

  handleHotspotClick(point) {
    this.isMobile = window.innerWidth <= 1024;

    if (this.isMobile) {
      // Mobile behavior
      const card = point.querySelector('.mt-hotspot-card');
      if (card && this.mobileCard) {
        // Clone card content to mobile card
        this.mobileCard.innerHTML = card.innerHTML;
        
        // Re-bind events for cloned mobile card
        this.bindMobileCardEvents();
        
        // Show overlay and mobile card
        if (this.overlay) {
          this.overlay.classList.add('active');
        }
        this.mobileCard.classList.add('active');
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
      }
    } else {
      // Desktop click behavior - toggle active state
      const isActive = point.classList.contains('active');
      
      // Close all other hotspots
      this.hotspotPoints.forEach(p => {
        if (p !== point) {
          p.classList.remove('active');
        }
      });
      
      // Toggle current hotspot
      point.classList.toggle('active');
      
      // Ensure cart buttons in the active card are properly bound
      if (point.classList.contains('active')) {
        this.bindCardEvents(point);
      }
    }
  }

  handleHotspotHover(point, isEntering) {
    // Only handle hover on desktop
    if (this.isMobile) return;
    
    if (isEntering) {
      // Mouse enter - show card
      // Close all other hotspots first
      this.hotspotPoints.forEach(p => {
        if (p !== point) {
          p.classList.remove('active');
        }
      });
      
      // Show current hotspot
      point.classList.add('active');
      
      // Ensure cart buttons are properly bound
      this.bindCardEvents(point);
    } else {
      // Mouse leave - hide card
      point.classList.remove('active');
    }
  }

  closeCard() {
    this.isMobile = window.innerWidth <= 1024;

    if (this.isMobile) {
      // Mobile: close mobile card and overlay
      if (this.overlay) {
        this.overlay.classList.remove('active');
      }
      if (this.mobileCard) {
        this.mobileCard.classList.remove('active');
      }
      
      // Restore body scroll
      document.body.style.overflow = '';
    } else {
      // Desktop: remove active state from all hotspots
      this.hotspotPoints.forEach(point => {
        point.classList.remove('active');
      });
    }
  }

  handleResize() {
    // Close cards on resize
    this.closeCard();
    
    // Update mobile flag
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 1024;
    
    // If switching between mobile and desktop, rebind events
    if (wasMobile !== this.isMobile) {
      this.rebindHotspotEvents();
    }
  }

  async handleAddToCart(btn) {
    const productId = btn.dataset.productId;
    
    if (!productId) {
      console.error('Product ID not found');
      return;
    }

    // Add loading state
    btn.classList.add('loading');
    btn.disabled = true;

    try {
      const formData = {
        items: [{
          id: productId,
          quantity: 1
        }]
      };

      const response = await fetch('/cart/add.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to add to cart');
      }

      const data = await response.json();
      
      // Update cart count if available
      this.updateCartCount();
      
      // Update mega header cart count
      if (typeof window.updateMegaHeaderCartCount === 'function') {
        window.updateMegaHeaderCartCount();
      }
      
      // Show success feedback
      this.showSuccessMessage(btn);
      
      // Trigger the existing cart drawer from mega header
      this.triggerMegaHeaderCartDrawer();
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      this.showErrorMessage(btn);
    } finally {
      // Remove loading state
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      
      // Update cart count in header and other locations
      const cartCountSelectors = [
        '.cart-count',
        '[data-cart-count]',
        '.mt-mega-header__cart-count',
        '.cart-count-bubble',
        '.cart-item-count'
      ];
      
      cartCountSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          el.textContent = cart.item_count;
          if (cart.item_count > 0) {
            el.style.display = '';
            el.classList.add('has-items');
          } else {
            el.classList.remove('has-items');
          }
        });
      });
    } catch (error) {
      console.error('Error updating cart count:', error);
    }
  }

  showSuccessMessage(btn) {
    const originalIcon = btn.innerHTML;
    btn.innerHTML = `
      <svg class="mt-hotspot-cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    btn.style.background = '#27ae60';
    
    setTimeout(() => {
      btn.innerHTML = originalIcon;
      btn.style.background = '';
    }, 2000);
  }

  showErrorMessage(btn) {
    const originalBg = btn.style.background;
    btn.style.background = '#e74c3c';
    
    setTimeout(() => {
      btn.style.background = originalBg;
    }, 2000);
  }

  triggerMegaHeaderCartDrawer() {
    // Method 1: 直接点击导航栏中的购物车触发按钮
    const megaHeaderCartTrigger = document.querySelector('[data-cart-drawer-trigger]');
    if (megaHeaderCartTrigger) {
      megaHeaderCartTrigger.click();
      return;
    }

    // Method 2: 如果没找到触发器，尝试其他方式
    const megaHeaderCartBtn = document.querySelector('.mt-mega-header__action-btn--cart');
    if (megaHeaderCartBtn) {
      megaHeaderCartBtn.click();
      return;
    }

    // Method 3: 使用全局 CartDrawer 对象
    if (window.CartDrawer && typeof window.CartDrawer.open === 'function') {
      window.CartDrawer.open();
      return;
    }

    // Method 4: 使用全局 openCartDrawer 函数
    if (typeof window.openCartDrawer === 'function') {
      window.openCartDrawer();
      return;
    }

    // Method 5: 直接操作购物车抽屉元素
    const cartDrawer = document.querySelector('#MtCartDrawer');
    if (cartDrawer) {
      cartDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      return;
    }

    console.warn('无法找到有效的购物车抽屉触发方式');
  }

  bindMobileCardEvents() {
    // Bind events for cloned content in mobile card
    if (this.mobileCard) {
      const cartBtns = this.mobileCard.querySelectorAll('.mt-hotspot-cart-btn');
      cartBtns.forEach(btn => {
        // Remove any existing event listeners by cloning the node
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        // Add new event listener
        newBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleAddToCart(newBtn);
        });
      });
    }
  }

  bindCardEvents(point) {
    // Bind events for cart buttons in a specific hotspot point
    const cartBtns = point.querySelectorAll('.mt-hotspot-cart-btn');
    cartBtns.forEach(btn => {
      // Ensure the button has the proper event listener
      // We'll use a data attribute to avoid duplicate bindings
      if (!btn.dataset.eventBound) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleAddToCart(btn);
        });
        btn.dataset.eventBound = 'true';
      }
    });
  }

  bindInitialCartEvents() {
    // Bind events for all cart buttons during initialization
    this.hotspotPoints.forEach(point => {
      this.bindCardEvents(point);
    });
  }

  rebindHotspotEvents() {
    // Remove existing event listeners and rebind based on current mode
    this.hotspotPoints.forEach(point => {
      const btn = point.querySelector('.mt-hotspot-btn');
      
      if (btn) {
        // Clone button to remove all event listeners
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        if (this.desktopMode === 'hover') {
          // Hover mode for desktop
          newBtn.addEventListener('mouseenter', (e) => {
            if (!this.isMobile) {
              this.handleHotspotHover(point, true);
            }
          });
          
          point.addEventListener('mouseleave', (e) => {
            if (!this.isMobile) {
              this.handleHotspotHover(point, false);
            }
          });
          
          // Still handle clicks for mobile
          newBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.isMobile) {
              this.handleHotspotClick(point);
            }
          });
        } else {
          // Click mode (default)
          newBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleHotspotClick(point);
          });
        }
      }
    });
  }

}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new MTHotspot();
  });
} else {
  new MTHotspot();
}

// Re-initialize on Shopify section load
document.addEventListener('shopify:section:load', () => {
  new MTHotspot();
});
