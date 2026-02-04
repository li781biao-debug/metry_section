
/**
 * MT Footer 2 - Newsletter Subscription Handler
 */

(function() {
  'use strict';

  // 初始化所有footer实例
  function initFooterNewsletter() {
    const newsletterForms = document.querySelectorAll('[id^="mt-footer-newsletter-form-"]');
    
    newsletterForms.forEach(function(form) {
      if (form.dataset.initialized) {
        return; // 已经初始化过，跳过
      }
      
      form.dataset.initialized = 'true';
      const sectionId = form.dataset.sectionId;
      const messageEl = document.getElementById('mt-footer-newsletter-message-' + sectionId);
      
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleNewsletterSubmit(form, messageEl, sectionId);
      });
    });
  }

  // 处理订阅表单提交
  function handleNewsletterSubmit(form, messageEl, sectionId) {
    const emailInput = form.querySelector('input[type="email"]');
    const submitButton = form.querySelector('button[type="submit"]');
    const email = emailInput.value.trim();

    // 验证邮箱格式
    if (!email) {
      showMessage(messageEl, 'Please enter your email address.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showMessage(messageEl, 'Please enter a valid email address.', 'error');
      return;
    }

    // 保存原始按钮文本
    const originalButtonText = submitButton.textContent;

    // 禁用提交按钮
    submitButton.disabled = true;
    submitButton.textContent = 'Subscribing...';

    // 调用Shopify Newsletter API
    subscribeToNewsletter(email, function(success, message) {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;

      if (success) {
        showMessage(messageEl, message || 'Thank you for subscribing!', 'success');
        emailInput.value = '';
        // 3秒后清除成功消息
        setTimeout(function() {
          clearMessage(messageEl);
        }, 3000);
      } else {
        showMessage(messageEl, message || 'Subscription failed. Please try again.', 'error');
      }
    }, form);
  }

  // 验证邮箱格式
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // 订阅到Shopify Newsletter
  function subscribeToNewsletter(email, callback, formElement) {
    // 检查是否有自定义的action URL
    const formAction = formElement ? formElement.getAttribute('action') : null;
    const newsletterActionUrl = formAction && formAction !== '#' ? formAction : '/contact';
    
    // Shopify Newsletter API endpoint
    const formData = {
      'form_type': 'customer',
      'utf8': '✓',
      'email': email
    };

    // 构建请求体
    const body = Object.keys(formData).map(function(key) {
      return encodeURIComponent(key) + '=' + encodeURIComponent(formData[key]);
    }).join('&');

    // 使用Shopify的customer contact API或自定义URL
    fetch(newsletterActionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: body
    })
    .then(function(response) {
      // 检查响应状态
      if (response.ok || response.status === 200 || response.status === 302) {
        // 尝试解析JSON响应
        return response.json().catch(function() {
          // 如果不是JSON响应，也认为成功（Shopify contact form通常返回HTML或302重定向）
          return { success: true };
        });
      } else {
        throw new Error('Network response was not ok');
      }
    })
    .then(function(data) {
      if (data && data.success === false) {
        callback(false, data.message || 'Subscription failed. Please try again.');
      } else {
        callback(true, 'Thank you for subscribing!');
      }
    })
    .catch(function(error) {
      console.error('Newsletter subscription error:', error);
      callback(false, 'Unable to process subscription. Please try again later.');
    });
  }

  // 显示消息
  function showMessage(messageEl, message, type) {
    if (!messageEl) return;
    
    messageEl.textContent = message;
    messageEl.className = 'mt-footer-newsletter-message mt-footer-newsletter-message--' + type;
    messageEl.style.display = 'block';
  }

  // 清除消息
  function clearMessage(messageEl) {
    if (!messageEl) return;
    
    messageEl.textContent = '';
    messageEl.className = 'mt-footer-newsletter-message';
    messageEl.style.display = 'none';
  }

  // DOM加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFooterNewsletter);
  } else {
    initFooterNewsletter();
  }

  // 如果使用Turbo或Turbolinks，也需要监听页面变化
  if (typeof Turbo !== 'undefined') {
    document.addEventListener('turbo:load', initFooterNewsletter);
  }
  
  if (typeof Turbolinks !== 'undefined') {
    document.addEventListener('turbolinks:load', initFooterNewsletter);
  }

  // 导出函数供外部调用（如果需要）
  window.MTFooter2 = {
    init: initFooterNewsletter,
    subscribe: subscribeToNewsletter
  };

})();

