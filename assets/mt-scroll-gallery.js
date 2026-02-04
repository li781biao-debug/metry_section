(function() {
  'use strict';

  class MtScrollGallery {
    constructor(root) {
      this.root = root;
      this.sticky = root.querySelector('[data-scroll-gallery-sticky]');
      this.mediaItems = Array.from(root.querySelectorAll('[data-scroll-gallery-media]'));
      this.contentItems = Array.from(root.querySelectorAll('[data-scroll-gallery-content]'));
      this.dots = Array.from(root.querySelectorAll('[data-scroll-gallery-dot]'));
      this.slideCount = this.mediaItems.length;
      this.activeIndex = 0;
      this.isSnapping = false;
      this.thresholdPx = 70;
      this.transitionDuration = 450;
      this.touchStartY = null;
      this.deltaAccumulator = 0;
      this.resizeTimer = null;
      
      const coverDistanceAttr = root.getAttribute('data-cover-distance');
      this.coverDistance = coverDistanceAttr ? parseInt(coverDistanceAttr, 10) : 500; 
      this.coverProgress = 0; 
      this.transitioningIndex = null; 
      this.transitioningDirection = null;
      this.lastProgressLog = 0; 

      if (!this.slideCount || !this.sticky) {
        return;
      }

      this.handleResize = this.handleResize.bind(this);
      this.handleScroll = this.handleScroll.bind(this);

      this.updateMetrics();
      this.updateStickyBounds();
      this.updateTextMetrics();
      
      // CRITICAL: Initialize all media items and ensure they're visible
      this.mediaItems.forEach((item, idx) => {
        if (!item) {
          console.error('Media item at index', idx, 'is null during initialization');
          return;
        }
        const isActive = idx === 0;
        // Ensure all items are visible initially
        item.style.display = 'block';
        item.style.visibility = 'visible';
        item.style.opacity = ''; // Let CSS handle opacity via is-active class
        item.classList.toggle('is-active', isActive);
        controlMediaPlayback(item, isActive);
      });
      
      // Verify all items exist
      const missingItems = this.mediaItems.filter(item => !item);
      if (missingItems.length > 0) {
        console.error('Some media items are missing during initialization:', missingItems.length);
      }
      
      this.updateActiveSlide(0, { updateMedia: false });

      window.addEventListener('resize', this.handleResize);
      window.addEventListener('scroll', this.handleScroll, { passive: true });
      
      setTimeout(() => {
        this.handleScroll();
      }, 100);
      
      console.log('MtScrollGallery initialized:', {
        slideCount: this.slideCount,
        coverDistance: this.coverDistance,
        wrapperHeight: this.root.style.height,
        stickyElement: this.sticky ? 'found' : 'not found',
        mediaItems: this.mediaItems.length
      });
    }

    updateMetrics() {
      const wrapper = this.root;
      const totalHeight = window.innerHeight + (this.coverDistance * Math.max(0, this.slideCount - 1));
      wrapper.style.height = totalHeight + 'px';
      
      const rect = wrapper.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      this.baseOffset = scrollY + rect.top;
      this.updateStickyBounds();
    }

    updateStickyBounds() {
      if (!this.sticky) {
        return;
      }
      const rect = this.sticky.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      this.stickyTop = rect.top + scrollY;
      this.stickyHeight = rect.height;
    }

    destroy() {
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('scroll', this.handleScroll, { passive: true });
      if (this.resizeTimer) {
        window.clearTimeout(this.resizeTimer);
        this.resizeTimer = null;
      }
      this.root.style.height = '';
    }

    handleResize() {
      this.updateMetrics();
      if (this.resizeTimer) {
        window.clearTimeout(this.resizeTimer);
      }
      this.resizeTimer = window.setTimeout(() => {
        this.updateStickyBounds();
        this.updateTextMetrics();
      }, 120);
    }

    handleScroll() {
      if (!this.sticky) {
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const stickyRect = this.sticky.getBoundingClientRect();
      const stickyTolerance = 5; 
      const isStickyAtTop = stickyRect.top <= stickyTolerance;

      if (!isStickyAtTop) {
        if (this.transitioningIndex !== null) {
          this.cancelTransition();
        }
        this.transitionStartY = undefined;
        this.transitionEndY = undefined;
        return;
      }

      // CRITICAL: Verify all media items exist and are visible before processing scroll
      const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
      if (mediaContainer) {
        const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
        if (domItems.length === this.slideCount) {
          // Sync mediaItems array with DOM
          this.mediaItems = domItems;
          // Ensure all items are visible
          this.mediaItems.forEach((item) => {
            if (item) {
              item.style.display = 'block';
              item.style.visibility = 'visible';
            }
          });
        }
      }

      const atFirstSlide = this.activeIndex === 0;
      const atLastSlide = this.activeIndex === this.slideCount - 1;

      // Set transitionStartY when sticky first reaches top
      // Only set if we're not currently transitioning and transitionStartY is undefined
      if (this.transitionStartY === undefined && this.transitioningIndex === null) {
        // Verify all media items exist before setting transition zone
        const allItemsExist = this.mediaItems.every(item => item !== null && item !== undefined);
        if (!allItemsExist) {
          console.warn('Some media items are missing, attempting to recover...');
          const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
          if (mediaContainer) {
            const items = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
            if (items.length === this.slideCount) {
              this.mediaItems = items;
              console.log('Recovered all media items');
            }
          }
        }
        
        this.transitionStartY = scrollY;
        this.transitionEndY = scrollY + this.coverDistance;
        console.log('Transition zone started:', {
          transitionStartY: this.transitionStartY,
          transitionEndY: this.transitionEndY,
          coverDistance: this.coverDistance,
          activeIndex: this.activeIndex,
          scrollY: scrollY,
          stickyTop: stickyRect.top,
          mediaItemsCount: this.mediaItems.length,
          allItemsExist: this.mediaItems.every(item => item !== null)
        });
      }

      if (this.transitionStartY === undefined) {
        return;
      }
      
      const scrollProgress = (scrollY - this.transitionStartY) / this.coverDistance;
      const clampedProgress = Math.max(0, Math.min(1, scrollProgress));

      if (this.transitioningIndex !== null) {
        this.updateCoverProgressFromScroll(scrollY);
      } else {
        // Safety check: if we're at first slide and scrolling up, don't start any transition
        if (atFirstSlide && scrollProgress < 0) {
          return;
        }
        
        if (scrollProgress > 0 && !atLastSlide) {
          console.log('Starting transition (forward):', {
            from: this.activeIndex,
            to: this.activeIndex + 1,
            progress: scrollProgress.toFixed(2),
            scrollY: scrollY,
            transitionStartY: this.transitionStartY,
            scrollDelta: scrollY - this.transitionStartY
          });
          this.startTransition(this.activeIndex + 1, 'forward', scrollY);
        } else if (scrollProgress < 0 && !atFirstSlide) {
          // Double-check we're not at first slide
          if (this.activeIndex > 0) {
            // When starting backward transition, set transitionStartY to current scroll position
            // This ensures progress calculation works correctly for upward scrolling
            const newTransitionStartY = scrollY;
            this.transitionStartY = newTransitionStartY;
            this.transitionEndY = newTransitionStartY - this.coverDistance;
            console.log('Starting transition (backward):', {
              from: this.activeIndex,
              to: this.activeIndex - 1,
              progress: 0,
              scrollY: scrollY,
              transitionStartY: this.transitionStartY,
              transitionEndY: this.transitionEndY,
              scrollDelta: 0
            });
            this.startTransition(this.activeIndex - 1, 'backward', scrollY);
          }
        } else if (scrollProgress < 0 && atFirstSlide) {
          // At first slide and scrolling up - reset transitionStartY to prevent further transitions
          this.transitionStartY = scrollY;
          this.transitionEndY = scrollY + this.coverDistance;
          return;
        }
      }
    }

    updateCoverProgressFromScroll(scrollY) {
      if (this.transitioningIndex === null || this.transitionStartY === undefined) {
        return;
      }
      let scrollProgress;
      if (this.transitioningDirection === 'forward') {
        scrollProgress = (scrollY - this.transitionStartY) / this.coverDistance;
      } else {
        scrollProgress = (this.transitionStartY - scrollY) / this.coverDistance;
      }
      this.coverProgress = Math.max(0, Math.min(1, scrollProgress));

      this.updateMediaCover(this.activeIndex, this.transitioningIndex, this.transitioningDirection, this.coverProgress);

      if (!this.lastProgressLog || this.coverProgress - this.lastProgressLog >= 0.1) {
        const direction = this.transitioningDirection;
        console.log('Cover progress:', {
          progress: Math.round(this.coverProgress * 100) + '%',
          scrollY: scrollY,
          transitionStartY: this.transitionStartY,
          scrollDelta: scrollY - this.transitionStartY,
          coverDistance: this.coverDistance,
          from: this.activeIndex,
          to: this.transitioningIndex,
          direction: direction,
          nextTransform: direction === 'forward' ? `translate3d(0, ${(1 - this.coverProgress) * 100}%, 0)` : `translate3d(0, ${-(1 - this.coverProgress) * 100}%, 0)`
        });
        this.lastProgressLog = this.coverProgress;
      }

      if (this.coverProgress >= 1) {
        const completedIndex = this.transitioningIndex;
        const completedDirection = this.transitioningDirection;
        const willBeFirstSlide = completedIndex === 0;
        const willBeLastSlide = completedIndex === this.slideCount - 1;
        console.log('Transition completed:', {
          from: this.activeIndex,
          to: completedIndex,
          direction: completedDirection
        });
        this.completeTransition();
        
        // If we just completed transition to first slide, reset transitionStartY but don't allow further transitions
        if (willBeFirstSlide) {
          const freshScrollY = window.scrollY || window.pageYOffset || 0;
          this.transitionStartY = freshScrollY;
          this.transitionEndY = freshScrollY + this.coverDistance;
          
          // CRITICAL: Ensure first slide (index 0) is properly displayed
          // Double-check all media items exist and first one is active
          const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
          if (mediaContainer) {
            const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
            if (domItems.length === this.slideCount) {
              this.mediaItems = domItems;
            }
          }
          
          // Ensure first item is visible and active
          const firstItem = this.mediaItems[0];
          if (firstItem) {
            // Clear all inline styles first
            firstItem.style.transform = '';
            firstItem.style.zIndex = '';
            firstItem.style.willChange = '';
            firstItem.style.display = 'block';
            firstItem.style.visibility = 'visible';
            
            // Add is-active class BEFORE clearing opacity
            // This ensures CSS can properly set opacity: 1
            firstItem.classList.add('is-active');
            firstItem.style.opacity = ''; // Clear inline opacity to let CSS handle it
            controlMediaPlayback(firstItem, true);
            
            // Ensure other items are not active but still visible
            for (let idx = 1; idx < this.mediaItems.length; idx++) {
              const item = this.mediaItems[idx];
              if (item) {
                item.style.transform = '';
                item.style.zIndex = '';
                item.style.willChange = '';
                item.style.display = 'block';
                item.style.visibility = 'visible';
                item.classList.remove('is-active');
                item.style.opacity = ''; // Clear inline opacity to let CSS handle it
                controlMediaPlayback(item, false);
              }
            }
          } else {
            console.error('First media item is null after completing transition to first slide');
          }
          
          // Don't check for further transitions - we're at the first slide
          return;
        }
        
        const freshScrollY = window.scrollY || window.pageYOffset || 0;
        this.transitionStartY = freshScrollY;
        this.transitionEndY = freshScrollY + this.coverDistance;
        
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY || window.pageYOffset || 0;
          const scrollDelta = currentScrollY - freshScrollY;
          const stillAtTop = this.sticky && this.sticky.getBoundingClientRect().top <= 5;
          
          if (!stillAtTop) {
            return;
          }
          
          // Get the current active index AFTER transition completed
          const currentActiveIndex = this.activeIndex;
          
          // Safety check: if we're at first slide, don't do anything
          if (currentActiveIndex === 0) {
            return;
          }
          
          if (completedDirection === 'forward' && !willBeLastSlide && scrollDelta > 10) {
            const nextScrollProgress = (currentScrollY - this.transitionStartY) / this.coverDistance;
            if (nextScrollProgress > 0 && currentActiveIndex < this.slideCount - 1) {
              this.startTransition(currentActiveIndex + 1, 'forward', currentScrollY);
            }
          } else if (completedDirection === 'backward' && !willBeFirstSlide && scrollDelta < -10) {
            // Additional safety check: ensure we're not at first slide
            if (currentActiveIndex > 0 && currentActiveIndex === completedIndex) {
              this.transitionStartY = currentScrollY;
              this.transitionEndY = currentScrollY - this.coverDistance;
              const nextScrollProgress = (this.transitionStartY - currentScrollY) / this.coverDistance;
              if (nextScrollProgress > 0) {
                this.startTransition(currentActiveIndex - 1, 'backward', currentScrollY);
              }
            }
          }
        });
      } else if (this.coverProgress <= 0) {
        this.cancelTransition();
        const scrollProgress = this.transitioningDirection === 'forward' 
          ? (scrollY - this.transitionStartY) / this.coverDistance
          : (this.transitionStartY - scrollY) / this.coverDistance;
        if (Math.abs(scrollProgress) > 0.1) {
          this.transitionStartY = undefined;
          this.transitionEndY = undefined;
        }
      }
    }

    handleTouchStart(event) {
      if (event.touches.length !== 1) {
        return;
      }
      this.touchStartY = event.touches[0].clientY;
    }

    handleTouchMove(event) {
      if (this.touchStartY === null || event.touches.length !== 1 || this.isSnapping) {
        return;
      }

      const currentY = event.touches[0].clientY;
      const delta = currentY - this.touchStartY;

      const stickyRect = this.sticky ? this.sticky.getBoundingClientRect() : null;
      const stickyTolerance = 2;
      if (stickyRect && stickyRect.top > stickyTolerance) {
        return;
      }

      if (Math.abs(delta) < this.thresholdPx) {
        return;
      }

      if (delta < 0 && this.activeIndex < this.slideCount - 1) {
        event.preventDefault();
        this.goToIndex(this.activeIndex + 1, 'forward');
      } else if (delta > 0 && this.activeIndex > 0) {
        event.preventDefault();
        this.goToIndex(this.activeIndex - 1, 'backward');
      }

      this.touchStartY = event.touches[0].clientY;
    }

    startTransition(targetIndex, direction, scrollY) {
      if (targetIndex < 0 || targetIndex >= this.slideCount || targetIndex === this.activeIndex) {
        return;
      }

      if (this.transitionStartY === undefined) {
        this.transitionStartY = scrollY;
        this.transitionEndY = scrollY + this.coverDistance;
      }

      this.transitioningIndex = targetIndex;
      this.transitioningDirection = direction;
      
      let scrollProgress;
      if (direction === 'forward') {
        scrollProgress = (scrollY - this.transitionStartY) / this.coverDistance;
      } else {
        scrollProgress = (this.transitionStartY - scrollY) / this.coverDistance;
      }
      this.coverProgress = Math.max(0, Math.min(1, scrollProgress));

      // CRITICAL: Verify and sync media items from DOM before starting transition
      const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
      if (mediaContainer) {
        const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
        if (domItems.length === this.slideCount) {
          // Sync mediaItems array with DOM
          this.mediaItems = domItems;
        }
      }

      // Ensure ALL media items are visible before starting transition
      // This prevents items from disappearing
      this.mediaItems.forEach((item, idx) => {
        if (!item) {
          console.warn('startTransition: item at index', idx, 'is null');
          return;
        }
        // Verify item is in DOM
        if (!item.parentElement) {
          console.error('startTransition: item at index', idx, 'is not in DOM');
          return;
        }
        item.style.display = 'block';
        item.style.visibility = 'visible';
      });

      const next = this.mediaItems[targetIndex];
      const prev = this.mediaItems[this.activeIndex];
      
      if (!next || !prev) {
        console.error('startTransition: next or prev is null', {
          targetIndex,
          activeIndex: this.activeIndex,
          next: !!next,
          prev: !!prev,
          mediaItemsLength: this.mediaItems.length
        });
        return;
      }
      
      if (next && prev) {
        next.style.zIndex = '2';
        prev.style.zIndex = '1';
        next.style.opacity = '1'; 
        if (direction === 'forward') {
          next.style.transform = `translate3d(0, ${(1 - this.coverProgress) * 100}%, 0)`;
        } else {
          next.style.transform = `translate3d(0, ${-(1 - this.coverProgress) * 100}%, 0)`;
        }
      }

      this.updateMediaCover(this.activeIndex, targetIndex, direction, this.coverProgress);
    }


    updateMediaCover(currentIndex, nextIndex, direction, progress) {
      // First, verify all media items exist
      const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
      if (mediaContainer) {
        const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
        if (domItems.length === this.slideCount) {
          // Update mediaItems array to ensure it's in sync with DOM
          this.mediaItems = domItems;
        }
      }
      
      const current = this.mediaItems[currentIndex];
      const next = this.mediaItems[nextIndex];

      if (!current || !next) {
        console.warn('updateMediaCover: current or next is null', { 
          currentIndex, 
          nextIndex, 
          current: !!current, 
          next: !!next,
          mediaItemsLength: this.mediaItems.length,
          slideCount: this.slideCount
        });
        return;
      }

      // CRITICAL: Ensure ALL media items are visible and in DOM during transition
      // This prevents items from disappearing
      this.mediaItems.forEach((item, idx) => {
        if (!item) {
          console.warn('updateMediaCover: item at index', idx, 'is null');
          return;
        }
        
        // Verify item is still in DOM
        if (!item.parentElement) {
          console.error('updateMediaCover: item at index', idx, 'is not in DOM');
          return;
        }
        
        // Ensure all items are visible in DOM (never hide them)
        item.style.display = 'block';
        item.style.visibility = 'visible';
        
        // During transition, set opacity explicitly for current and next
        // Other items should be invisible but still in DOM
        if (idx === currentIndex || idx === nextIndex) {
          // Current and next items should be visible during transition
          item.style.opacity = '1';
        } else {
          // Other items should be invisible (opacity 0) but still in DOM
          item.style.opacity = '0';
        }
      });

      // Don't set is-active here - it will be set in completeTransition
      // This prevents state confusion during transition
      next.style.zIndex = '2';
      current.style.zIndex = '1';

      if (direction === 'forward') {
        const translateY = (1 - progress) * 100;
        next.style.transform = `translate3d(0, ${translateY}%, 0)`;
        next.style.willChange = 'transform';
      } else {
        const translateY = -(1 - progress) * 100;
        next.style.transform = `translate3d(0, ${translateY}%, 0)`;
        next.style.willChange = 'transform';
      }
    }

    completeTransition() {
      if (this.transitioningIndex === null) {
        return;
      }

      const newIndex = this.transitioningIndex;
      const direction = this.transitioningDirection;

      // CRITICAL: Clean up all media items and ensure they're visible
      // First, verify and recover any missing items
      const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
      if (mediaContainer) {
        const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
        if (domItems.length === this.slideCount && domItems.length === this.mediaItems.length) {
          // Update mediaItems array if DOM has all items
          this.mediaItems = domItems;
        }
      }
      
      // Use for loop to handle potential missing items
      for (let idx = 0; idx < this.mediaItems.length; idx++) {
        let item = this.mediaItems[idx];
        
        // If item is missing, try to recover it from DOM
        if (!item) {
          console.warn('Media item at index', idx, 'is null - attempting recovery');
          if (mediaContainer) {
            const items = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
            if (items[idx]) {
              this.mediaItems[idx] = items[idx];
              item = items[idx];
              console.log('Recovered media item at index', idx);
            } else {
              console.error('Cannot recover media item at index', idx, '- DOM has', items.length, 'items');
              continue;
            }
          } else {
            console.error('Cannot find media container');
            continue;
          }
        }
        
        // Verify item is still in DOM
        if (!item.parentElement) {
          console.error('Media item at index', idx, 'is not in DOM');
          continue;
        }
        
        // Clear transform and z-index, but keep display and visibility
        item.style.transform = '';
        item.style.zIndex = '';
        item.style.willChange = '';
        
        // CRITICAL: Ensure all items are visible in DOM (never hide them)
        item.style.display = 'block';
        item.style.visibility = 'visible';
        
        // Update active state BEFORE clearing opacity
        // This ensures CSS can properly control opacity via is-active class
        if (idx === newIndex) {
          item.classList.add('is-active');
          // Ensure active item is visible (CSS will set opacity: 1 via is-active)
          item.style.opacity = '';
          controlMediaPlayback(item, true);
        } else {
          item.classList.remove('is-active');
          // Clear inline opacity to let CSS handle it (CSS will set opacity: 0)
          item.style.opacity = '';
          controlMediaPlayback(item, false);
        }
      }

      // Debug: verify all items exist
      console.log('CompleteTransition: mediaItems count =', this.mediaItems.length, 'activeIndex =', newIndex, 'all items:', this.mediaItems.map((item, idx) => ({
        index: idx,
        exists: !!item,
        display: item ? item.style.display : 'N/A',
        visibility: item ? item.style.visibility : 'N/A',
        hasActiveClass: item ? item.classList.contains('is-active') : false
      })));

      this.updateActiveSlide(newIndex, { updateMedia: false });

      this.transitioningIndex = null;
      this.transitioningDirection = null;
      this.coverProgress = 0;
      this.deltaAccumulator = 0;
      this.lastProgressLog = 0;
    }

    cancelTransition() {
      if (this.transitioningIndex === null) {
        return;
      }

      // CRITICAL: Sync media items from DOM before canceling
      const mediaContainer = this.root.querySelector('[data-scroll-gallery-desktop]');
      if (mediaContainer) {
        const domItems = Array.from(mediaContainer.querySelectorAll('[data-scroll-gallery-media]'));
        if (domItems.length === this.slideCount) {
          this.mediaItems = domItems;
        }
      }

      const next = this.mediaItems[this.transitioningIndex];
      const current = this.mediaItems[this.activeIndex];

      // Ensure ALL media items are properly restored
      this.mediaItems.forEach((item, idx) => {
        if (!item) {
          console.warn('cancelTransition: item at index', idx, 'is null');
          return;
        }
        
        // Verify item is in DOM
        if (!item.parentElement) {
          console.error('cancelTransition: item at index', idx, 'is not in DOM');
          return;
        }
        
        // Clear all transition styles
        item.style.transform = '';
        item.style.zIndex = '';
        item.style.willChange = '';
        
        // Ensure all items are visible in DOM
        item.style.display = 'block';
        item.style.visibility = 'visible';
        
        // Restore correct active state BEFORE clearing opacity
        // This ensures CSS can properly control opacity via is-active class
        if (idx === this.activeIndex) {
          item.classList.add('is-active');
          item.style.opacity = ''; // Clear inline opacity to let CSS handle it
          controlMediaPlayback(item, true);
        } else {
          item.classList.remove('is-active');
          item.style.opacity = ''; // Clear inline opacity to let CSS handle it
          controlMediaPlayback(item, false);
        }
      });

      this.transitioningIndex = null;
      this.transitioningDirection = null;
      this.coverProgress = 0;
      this.deltaAccumulator = 0;
      this.lastProgressLog = 0;
    }

    goToIndex(index, direction) {
      if (index === this.activeIndex || index < 0 || index >= this.slideCount) {
        return;
      }

      this.startTransition(index, direction || (index > this.activeIndex ? 'forward' : 'backward'), 0);
      this.coverProgress = 1;
      this.completeTransition();
    }

    updateActiveSlide(index, options = {}) {
      const { updateMedia = true } = options;
      this.activeIndex = index;

      if (updateMedia) {
      this.mediaItems.forEach((item, idx) => {
        const isActive = idx === index;
        item.classList.toggle('is-active', isActive);
        controlMediaPlayback(item, isActive);
      });
      }

      this.contentItems.forEach((item, idx) => {
        item.classList.toggle('is-active', idx === index);
      });

      this.dots.forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === index);
      });
    }

    updateTextMetrics() {
      this.contentItems.forEach((item) => {
        const heading = item.querySelector('.mt-scroll-gallery__heading');
        if (heading) {
          this.setLineMetrics(heading, 0);
        }
        const paragraphs = item.querySelectorAll('.mt-scroll-gallery__body p');
        paragraphs.forEach((paragraph, idx) => {
          const delay = 160 * (idx + 1);
          this.setLineMetrics(paragraph, delay);
        });
      });
    }

    setLineMetrics(element, delayMs) {
      if (!element) {
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(element);
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
      const lineCount = Math.max(1, rects.length || 0);
      range.detach();
      element.style.setProperty('--line-count', lineCount);
      const durationMs = Math.max(650, Math.min(1500, lineCount * 200));
      element.style.setProperty('--line-duration', `${durationMs}ms`);
      if (typeof delayMs === 'number') {
        element.style.setProperty('--line-delay', `${delayMs}ms`);
      } else {
        element.style.removeProperty('--line-delay');
      }
    }

    animateMedia(prevIndex, nextIndex, direction) {
      const next = this.mediaItems[nextIndex];
      const prev = this.mediaItems[prevIndex];

      if (!next || next === prev) {
        return;
      }

      const enterKeyframes = direction === 'backward'
        ? [{ transform: 'translateY(-100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }]
        : [{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }];

      const leaveKeyframes = [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(0)', opacity: 0.3 }];

      const timing = {
        duration: this.transitionDuration,
        easing: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
        fill: 'forwards'
      };

      next.getAnimations().forEach((animation) => animation.cancel());
      if (prev) {
        prev.getAnimations().forEach((animation) => animation.cancel());
      }
      next.style.zIndex = '2';
      if (prev && prev !== next) {
        prev.style.zIndex = '1';
        controlMediaPlayback(prev, false);
      }

      next.classList.add('is-active');
      controlMediaPlayback(next, true);
      
      const nextAnimation = next.animate(enterKeyframes, timing);
      nextAnimation.finished.catch(() => {}).finally(() => {
        next.style.transform = '';
        next.style.opacity = '';
        next.style.zIndex = '';
      });

      if (prev && prev !== next) {
        const prevAnimation = prev.animate(leaveKeyframes, timing);
        prevAnimation.finished.catch(() => {}).finally(() => {
          prev.classList.remove('is-active');
          prev.style.transform = '';
          prev.style.opacity = '';
          prev.style.zIndex = '';
          controlMediaPlayback(prev, false);
        });
      }
    }
  }

  function controlMediaPlayback(container, shouldPlay) {
    const video = container ? container.querySelector('[data-scroll-gallery-video]') : null;
    if (!video) {
      return;
    }
    if (shouldPlay) {
      if (video.readyState >= 2) {
        video.play().catch(() => {});
      } else {
        const onCanPlay = () => {
          video.play().catch(() => {});
          video.removeEventListener('canplay', onCanPlay);
        };
        video.addEventListener('canplay', onCanPlay);
      }
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }

  const galleries = new Map();
  const mobileMediaQuery = window.matchMedia('(max-width: 749px)');

  function isMobileLayout() {
    return mobileMediaQuery.matches;
  }

  function initScrollGalleries(root = document) {
    const elements = root.querySelectorAll('[data-scroll-gallery]');
    elements.forEach((el) => {
      if (galleries.has(el)) {
        return;
      }
      if (isMobileLayout()) {
        return;
      }
      const instance = new MtScrollGallery(el);
      if (instance.slideCount) {
        galleries.set(el, instance);
      }
    });
  }

  function teardownScrollGalleries() {
    Array.from(galleries.entries()).forEach(([el, instance]) => {
      if (instance && typeof instance.destroy === 'function') {
        instance.destroy();
      }
      galleries.delete(el);
    });
  }

  function destroyScrollGallery(container) {
    const instance = galleries.get(container);
    if (instance) {
      instance.destroy();
      galleries.delete(container);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initScrollGalleries());
  } else {
    initScrollGalleries();
  }

  document.addEventListener('shopify:section:load', (event) => {
    initScrollGalleries(event.target);
  });

  document.addEventListener('shopify:section:unload', (event) => {
    const container = event.target.querySelector('[data-scroll-gallery]');
    if (container) {
      destroyScrollGallery(container);
    }
  });

  const handleBreakpointChange = (event) => {
    if (event.matches) {
      teardownScrollGalleries();
    } else {
      initScrollGalleries();
    }
  };

  if (typeof mobileMediaQuery.addEventListener === 'function') {
    mobileMediaQuery.addEventListener('change', handleBreakpointChange);
  } else if (typeof mobileMediaQuery.addListener === 'function') {
    mobileMediaQuery.addListener(handleBreakpointChange);
  }
})();

