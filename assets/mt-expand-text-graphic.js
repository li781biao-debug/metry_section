class MTExpandTextGraphic {
  constructor() {
    this.container = document.querySelector('.mt-expand-text-graphic');
    this.cards = document.querySelectorAll('.mt-expand-card');
    this.cardsContainer = document.querySelector('.mt-expand-cards');
    this.currentSlide = 0;
    this.isMobile = false;

    this.init();
    this.checkMobile();
    this.setupMobileDots();
    this.setupDesktopControls();

    // Listen for resize events
    window.addEventListener('resize', () => {
      this.checkMobile();
      this.setupDesktopControls();
    });
  }

  init() {
    this.cards.forEach(card => {
      const toggle = card.querySelector('.mt-expand-toggle');
      const body = card.querySelector('.mt-expand-card-body');
      
      if (toggle && body) {
        toggle.addEventListener('click', () => this.toggleCard(card, toggle, body));
      }
    });
  }

  checkMobile() {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;
    
    if (wasMobile !== this.isMobile) {
      if (this.isMobile) {
        this.setupMobileSlider();
      } else {
        this.destroyMobileSlider();
      }
    }
  }

  setupMobileDots() {
    if (!this.container || this.cards.length <= 1) return;
    
    // Create dots container
    let dotsContainer = this.container.querySelector('.mt-expand-mobile-dots');
    if (!dotsContainer) {
      dotsContainer = document.createElement('div');
      dotsContainer.className = 'mt-expand-mobile-dots';
      this.container.appendChild(dotsContainer);
    }
    
    // Clear existing dots
    dotsContainer.innerHTML = '';
    
    // Create dots
    this.cards.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'mt-expand-dot';
      if (index === 0) dot.classList.add('active');
      dot.addEventListener('click', () => this.goToSlide(index));
      dotsContainer.appendChild(dot);
    });
    
    this.dots = dotsContainer.querySelectorAll('.mt-expand-dot');
  }

  setupMobileSlider() {
    if (!this.cardsContainer || !this.isMobile) return;
    
    // Setup scroll listener for dots update
    this.cardsContainer.addEventListener('scroll', () => {
      this.updateActiveDot();
    });
  }

  destroyMobileSlider() {
    // Clean up mobile-specific event listeners if needed
  }

  updateActiveDot() {
    if (!this.isMobile || !this.dots) return;
    
    const containerWidth = this.cardsContainer.clientWidth;
    const scrollLeft = this.cardsContainer.scrollLeft;
    const cardWidth = this.cards[0].offsetWidth + 16; // card width + gap
    
    const activeIndex = Math.round(scrollLeft / cardWidth);
    
    this.dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === activeIndex);
    });
    
    this.currentSlide = activeIndex;
  }

  goToSlide(index) {
    if (!this.isMobile || !this.cardsContainer) return;
    
    const cardWidth = this.cards[0].offsetWidth + 16; // card width + gap
    const scrollLeft = index * cardWidth;
    
    this.cardsContainer.scrollTo({
      left: scrollLeft,
      behavior: 'smooth'
    });
  }

  setupDesktopControls() {
    if (!this.container || !this.cardsContainer) return;

    // find controls created in Liquid
    const controls = this.container.querySelector('.mt-expand-controls-desktop');
    if (!controls) return;

    const dotsContainer = controls.querySelector('.mt-expand-dots-desktop');
    const prevBtn = controls.querySelector('.mt-expand-arrow.prev');
    const nextBtn = controls.querySelector('.mt-expand-arrow.next');

    // Clear existing dots
    dotsContainer.innerHTML = '';

    // Determine number of steps: how many pages of cards fit into visible area
    const containerWidth = this.cardsContainer.clientWidth;
    const cardWidth = this.cards[0].offsetWidth + parseInt(getComputedStyle(this.cardsContainer).gap || 20);
    const cardsPerPage = Math.floor(containerWidth / cardWidth) || 1;
    const steps = Math.ceil(this.cards.length / cardsPerPage);

    // Create desktop dots based on steps
    for (let i = 0; i < steps; i++) {
      const dot = document.createElement('div');
      dot.className = 'mt-expand-dot-desktop';
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => this.scrollToStep(i, cardWidth, cardsPerPage));
      dotsContainer.appendChild(dot);
    }

    this.desktopDots = dotsContainer.querySelectorAll('.mt-expand-dot-desktop');

    // Prev/Next handlers
    if (prevBtn) {
      prevBtn.onclick = () => this.scrollToStep(Math.max(0, this.currentDesktopStep - 1 || 0), cardWidth, cardsPerPage);
    }
    if (nextBtn) {
      nextBtn.onclick = () => this.scrollToStep(Math.min(steps - 1, (this.currentDesktopStep || 0) + 1), cardWidth, cardsPerPage);
    }

    // update on scroll
    this.cardsContainer.removeEventListener('scroll', this._desktopScrollHandler);
    this._desktopScrollHandler = () => this.updateDesktopActiveDot(cardWidth, cardsPerPage);
    this.cardsContainer.addEventListener('scroll', this._desktopScrollHandler);

    // initialize
    this.currentDesktopStep = 0;
  }

  scrollToStep(step, cardWidth, cardsPerPage) {
    const scrollLeft = step * cardWidth * cardsPerPage;
    this.cardsContainer.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    this.currentDesktopStep = step;
    this.updateDesktopDots();
  }

  updateDesktopActiveDot(cardWidth, cardsPerPage) {
    const scrollLeft = this.cardsContainer.scrollLeft;
    const step = Math.round(scrollLeft / (cardWidth * cardsPerPage));
    this.currentDesktopStep = Math.max(0, step);
    this.updateDesktopDots();
  }

  updateDesktopDots() {
    if (!this.desktopDots) return;
    this.desktopDots.forEach((d, i) => d.classList.toggle('active', i === this.currentDesktopStep));
  }

  toggleCard(card, toggle, body) {
    const isExpanded = card.classList.contains('is-expanded');
    
    if (isExpanded) {
      // Collapse
      card.classList.remove('is-expanded');
      toggle.setAttribute('aria-expanded', 'false');
    } else {
      // Expand
      card.classList.add('is-expanded');
      toggle.setAttribute('aria-expanded', 'true');
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new MTExpandTextGraphic();
  });
} else {
  new MTExpandTextGraphic();
}

// Re-initialize when theme editor updates section
if (window.Shopify && Shopify.designMode) {
  document.addEventListener('shopify:section:load', () => {
    new MTExpandTextGraphic();
  });
}
