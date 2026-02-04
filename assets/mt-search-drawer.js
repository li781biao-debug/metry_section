(function() {
  'use strict';

  // Search Drawer API
  const SearchDrawer = {
    drawer: null,
    overlay: null,
    closeBtn: null,
    searchInput: null,
    searchForm: null,
    resultsContainer: null,

    init: function() {
      this.drawer = document.getElementById('MtSearchDrawer');
      if (!this.drawer) return;

      this.overlay = this.drawer.querySelector('[data-search-drawer-overlay]');
      this.closeBtn = this.drawer.querySelector('[data-search-drawer-close]');
      this.searchInput = this.drawer.querySelector('#Search-In-Drawer');
      this.searchForm = this.drawer.querySelector('.mt-search-drawer__form');
      this.resultsContainer = this.drawer.querySelector('[data-search-drawer-results]');

      this.bindEvents();
    },

    bindEvents: function() {
      // Close button
      if (this.closeBtn) {
        this.closeBtn.addEventListener('click', this.close.bind(this));
      }

      // Overlay click
      if (this.overlay) {
        this.overlay.addEventListener('click', this.close.bind(this));
      }

      // ESC key
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && SearchDrawer.isOpen()) {
          SearchDrawer.close();
        }
      });

      // Form submit - perform AJAX search instead of navigating
      if (this.searchForm) {
        this.searchForm.addEventListener('submit', function(e) {
          e.preventDefault();
          const searchTerm = SearchDrawer.searchInput.value.trim();
          if (!searchTerm) {
            return false;
          }
          SearchDrawer.performSearch(searchTerm);
        });
      }

      // Real-time search as user types (optional, debounced)
      if (this.searchInput) {
        let searchTimeout;
        this.searchInput.addEventListener('input', function(e) {
          clearTimeout(searchTimeout);
          const searchTerm = e.target.value.trim();
          if (searchTerm.length >= 2) {
            searchTimeout = setTimeout(function() {
              SearchDrawer.performSearch(searchTerm);
            }, 300);
          } else if (searchTerm.length === 0) {
            SearchDrawer.clearResults();
          }
        });
      }

      // Focus input when drawer opens
      if (this.searchInput) {
        this.drawer.addEventListener('transitionend', function() {
          if (SearchDrawer.isOpen() && SearchDrawer.searchInput) {
            SearchDrawer.searchInput.focus();
          }
        });
      }
    },

    open: function() {
      if (!this.drawer) return;
      this.drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      
      // Focus input after a short delay to ensure drawer is visible
      setTimeout(() => {
        if (this.searchInput) {
          this.searchInput.focus();
        }
      }, 100);
    },

    close: function() {
      if (!this.drawer) return;
      this.drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      
      // Clear search input on close
      if (this.searchInput) {
        this.searchInput.value = '';
      }
      
      // Clear results
      if (this.resultsContainer) {
        this.resultsContainer.innerHTML = '';
      }
    },

    isOpen: function() {
      return this.drawer && this.drawer.getAttribute('aria-hidden') === 'false';
    },

    toggle: function() {
      if (this.isOpen()) {
        this.close();
      } else {
        this.open();
      }
    },

    performSearch: function(query) {
      if (!this.resultsContainer) return;

      // Show loading state
      this.showLoading();

      // Use Shopify's search suggest API
      const searchUrl = '/search/suggest.json?q=' + encodeURIComponent(query) + '&resources[type]=product&resources[limit]=10';
      
      fetch(searchUrl)
        .then(response => {
          if (!response.ok) {
            throw new Error('Search request failed');
          }
          return response.json();
        })
        .then(data => {
          // Transform suggest API response to match our render format
          const products = data.resources && data.resources.results && data.resources.results.products ? data.resources.results.products : [];
          this.renderResults({ results: products }, query);
        })
        .catch(error => {
          console.error('Search error:', error);
          // Fallback: try to navigate to search page if API fails
          this.showError('Search failed. <a href="/search?q=' + encodeURIComponent(query) + '">View all results</a>');
        });
    },

    showLoading: function() {
      if (!this.resultsContainer) return;
      this.resultsContainer.innerHTML = '<div class="mt-search-drawer__loading">Searching...</div>';
    },

    clearResults: function() {
      if (this.resultsContainer) {
        this.resultsContainer.innerHTML = '';
      }
    },

    showError: function(message) {
      if (!this.resultsContainer) return;
      // Allow HTML in error message (for links)
      this.resultsContainer.innerHTML = '<div class="mt-search-drawer__error">' + message + '</div>';
    },

    renderResults: function(data, query) {
      if (!this.resultsContainer) return;

      if (!data || !data.results || data.results.length === 0) {
        this.resultsContainer.innerHTML = '<div class="mt-search-drawer__no-results">No products found for "' + this.escapeHtml(query) + '"</div>';
        return;
      }

      let html = '<div class="mt-search-drawer__results-header">';
      html += '<p class="mt-search-drawer__results-count">Found ' + data.results.length + ' product' + (data.results.length !== 1 ? 's' : '') + '</p>';
      html += '<a href="/search?q=' + encodeURIComponent(query) + '" class="mt-search-drawer__view-all">View all results</a>';
      html += '</div>';
      html += '<ul class="mt-search-drawer__products">';

      data.results.forEach(function(product) {
        // Handle different response formats from Shopify search suggest API
        const imageUrl = product.image || (product.featured_image || '');
        const imageAlt = product.title || 'Product image';
        const productUrl = product.url || ('/products/' + (product.handle || ''));
        const productTitle = product.title || '';
        
        // Price handling - search suggest API may return price in different formats
        let price = '';
        let compareAtPrice = '';
        if (product.price) {
          price = typeof product.price === 'number' ? (product.price / 100).toFixed(2) : product.price;
        }
        if (product.compare_at_price) {
          compareAtPrice = typeof product.compare_at_price === 'number' ? (product.compare_at_price / 100).toFixed(2) : product.compare_at_price;
        }
        const isOnSale = compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price);

        html += '<li class="mt-search-drawer__product">';
        html += '<a href="' + productUrl + '" class="mt-search-drawer__product-link">';
        
        if (imageUrl) {
          html += '<div class="mt-search-drawer__product-image">';
          html += '<img src="' + imageUrl + '" alt="' + this.escapeHtml(imageAlt) + '" loading="lazy">';
          html += '</div>';
        }
        
        html += '<div class="mt-search-drawer__product-info">';
        html += '<h3 class="mt-search-drawer__product-title">' + this.escapeHtml(productTitle) + '</h3>';
        
        if (price) {
          html += '<div class="mt-search-drawer__product-price">';
          if (isOnSale) {
            html += '<span class="mt-search-drawer__price--compare">' + this.formatPrice(compareAtPrice) + '</span>';
            html += '<span class="mt-search-drawer__price--sale">' + this.formatPrice(price) + '</span>';
          } else {
            html += '<span class="mt-search-drawer__price">' + this.formatPrice(price) + '</span>';
          }
          html += '</div>';
        }
        
        html += '</div>';
        html += '</a>';
        html += '</li>';
      }.bind(this));

      html += '</ul>';
      this.resultsContainer.innerHTML = html;
    },

    escapeHtml: function(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    },

    formatPrice: function(price) {
      // Get currency format from theme settings or use default
      const currencySymbol = window.Shopify?.currency?.active || (window.Shopify?.shop?.currency || '$');
      const formattedPrice = parseFloat(price).toFixed(2);
      // Try to use Shopify's money format if available
      if (window.Shopify && window.Shopify.formatMoney) {
        return window.Shopify.formatMoney(parseFloat(price) * 100, window.Shopify.money_format || '{{amount}}');
      }
      return currencySymbol + formattedPrice;
    }
  };

  // Global function to open search drawer
  window.openSearchDrawer = function() {
    SearchDrawer.open();
  };

  // Global function to close search drawer
  window.closeSearchDrawer = function() {
    SearchDrawer.close();
  };

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      SearchDrawer.init();
    });
  } else {
    SearchDrawer.init();
  }

  // Export for external use
  window.SearchDrawer = SearchDrawer;
})();

