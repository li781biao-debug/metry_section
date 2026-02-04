(function() {
  'use strict';

  // Initialize email forms
  function initEmailForms() {
    const forms = document.querySelectorAll('[data-email-form]');
    
    forms.forEach(function(form) {
      const emailInput = form.querySelector('input[name="contact[email]"]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const successMessage = form.querySelector('[data-success-message]');
      const errorMessage = form.querySelector('[data-error-message]');
      
      // Handle form submission
      form.addEventListener('submit', function(e) {
        const email = emailInput ? emailInput.value.trim() : '';
        
        // Hide previous messages
        if (successMessage) successMessage.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'none';
        
        // Validate email before submission
        if (!email || !isValidEmail(email)) {
          e.preventDefault();
          if (errorMessage) {
            errorMessage.style.display = 'block';
          }
          return false;
        }
        
        // Show loading state
        if (submitBtn) {
          submitBtn.disabled = true;
          const originalText = submitBtn.textContent;
          submitBtn.textContent = 'Subscribing...';
          
          // Re-enable after a delay in case of error
          setTimeout(function() {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalText;
            }
          }, 5000);
        }
        
        // Let the form submit naturally to Shopify
        // Shopify will handle the submission and reload the page
        // We'll check for success/error on page load
      });
      
      // Check for success/error messages after page load (if form was submitted)
      // This handles the case where Shopify reloads the page after submission
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('customer_posted') === 'true' || 
          urlParams.get('form_type') === 'customer') {
        // Check if there's a success message in the form
        const existingSuccess = form.querySelector('.mt-image-email__message--success[role="status"]');
        if (existingSuccess) {
          // Success - show our success message
          if (successMessage) {
            successMessage.style.display = 'block';
          }
          if (emailInput) emailInput.value = '';
        }
      }
    });
  }

  // Email validation
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEmailForms);
  } else {
    initEmailForms();
  }
})();

