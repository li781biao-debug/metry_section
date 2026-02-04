(function() {
    // 确保DOM加载完成后再执行
    function initContactForm() {
      // 获取所有表单元素
      const emailInput = document.getElementById('ContactForm-gw-email');
      const emailErrorMsg = document.getElementById('ContactForm-gw-email-error');
      const emailLabel = emailInput ? document.querySelector('label[for="ContactForm-gw-email"]') : null;
      const textarea = document.getElementById('ContactForm-gw-body');
      const textareaLabel = textarea ? document.querySelector('label[for="ContactForm-gw-body"]') : null;
      const contactForm = document.getElementById('ContactForm-gw');
      
      // 调试：检查表单是否存在
      if (!contactForm) {
        return;
      }
      
    
      // 验证邮箱格式
      function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      }
      
      // 显示邮箱错误提示
      function showEmailError(message) {
        if (emailErrorMsg && emailInput) {
          emailErrorMsg.textContent = message;
          emailErrorMsg.style.display = 'block';
          emailInput.parentElement.classList.add('has-error');
        }
      }
      
      // 隐藏邮箱错误提示
      function hideEmailError() {
        if (emailErrorMsg && emailInput) {
          emailErrorMsg.style.display = 'none';
          emailInput.parentElement.classList.remove('has-error');
        }
      }
      
      // Email input 处理
      if (emailInput && emailLabel && emailLabel.classList.contains('floating-label')) {
        // 检查输入框是否有初始值
        function checkEmailValue() {
          if (emailInput.value && emailInput.value.trim() !== '') {
            emailInput.parentElement.classList.add('has-value');
          } else {
            emailInput.parentElement.classList.remove('has-value');
          }
        }
        
        // 初始化检查
        checkEmailValue();
        
        // 聚焦事件
        emailInput.addEventListener('focus', function() {
          emailInput.parentElement.classList.add('focused');
          hideEmailError();
        });
        
        // 失焦事件 - 验证邮箱
        emailInput.addEventListener('blur', function() {
          emailInput.parentElement.classList.remove('focused');
          checkEmailValue();
          
          const emailValue = emailInput.value.trim();
          if (emailValue && !validateEmail(emailValue)) {
            showEmailError('Email is invalid.');
          } else {
            hideEmailError();
          }
        });
        
        // 输入事件
        emailInput.addEventListener('input', function() {
          checkEmailValue();
          // 如果正在输入，隐藏错误提示
          if (emailErrorMsg && emailErrorMsg.style.display === 'block') {
            const emailValue = emailInput.value.trim();
            if (validateEmail(emailValue)) {
              hideEmailError();
            }
          }
        });
        
        // 点击错误提示时，隐藏提示并聚焦输入框
        if (emailErrorMsg) {
          emailErrorMsg.addEventListener('click', function() {
            hideEmailError();
            emailInput.focus();
          });
        }
      }
      
      // Textarea 处理
      if (textarea && textareaLabel && textareaLabel.classList.contains('floating-label')) {
        // 检查textarea是否有初始值
        function checkTextareaValue() {
          if (textarea.value && textarea.value.trim() !== '') {
            textarea.parentElement.classList.add('has-value');
          } else {
            textarea.parentElement.classList.remove('has-value');
          }
        }
        
        // 初始化检查
        checkTextareaValue();
        
        // 聚焦事件
        textarea.addEventListener('focus', function() {
          textarea.parentElement.classList.add('focused');
        });
        
        // 失焦事件
        textarea.addEventListener('blur', function() {
          textarea.parentElement.classList.remove('focused');
          checkTextareaValue();
        });
        
        // 输入事件
        textarea.addEventListener('input', function() {
          checkTextareaValue();
        });
      }
      
      // 如果已经初始化过，跳过
      if (contactForm.dataset.initialized) {
        return;
      }
      
      contactForm.dataset.initialized = 'true';
      
      // 不添加任何 submit 事件监听器，让表单自然提交
      
      // 获取用户自定义的配置
      let formConfig = {
        successNote: 'You have successfully subscribed',
        errorNote: 'Submission failed, please resubmit'
      };
      
      const configScript = document.getElementById('contact-form-config');
      if (configScript) {
        try {
          formConfig = JSON.parse(configScript.textContent);
        } catch (e) {
          // console.warn('Failed to parse contact form config:', e);
        }
      }
      
      // 临时测试按钮 - 模拟失败状态（使用用户自定义的文字提示）
      const testErrorBtn = document.getElementById('test-error-btn');
      if (testErrorBtn) {
        testErrorBtn.addEventListener('click', function() {
          // 隐藏表单字段
          const formFields = contactForm.querySelectorAll('.contact__fields, .field-input, .contact__button');
          formFields.forEach(function(field) {
            field.style.display = 'none';
          });
          
          // 创建并显示错误消息（使用用户自定义的文字提示）
          const errorDiv = document.createElement('div');
          errorDiv.className = 'form__message';
          const errorMessageDiv = document.createElement('div');
          errorMessageDiv.className = 'form-status-message form-status-error';
          errorMessageDiv.setAttribute('role', 'alert');
          errorMessageDiv.setAttribute('tabindex', '-1');
          
          const p = document.createElement('p');
          p.textContent = formConfig.errorNote;
          errorMessageDiv.appendChild(p);
          
          errorDiv.appendChild(errorMessageDiv);
          contactForm.insertBefore(errorDiv, contactForm.firstChild);
          
          // 3秒后恢复
          setTimeout(function() {
            errorDiv.remove();
            formFields.forEach(function(field) {
              field.style.display = '';
            });
          }, 3000);
        });
      }
      
      // 检查页面加载时是否有错误状态（失败后 3 秒恢复表单）
      const errorMessage = document.querySelector('.mt-contact-right .form__message');
      if (errorMessage && window.getComputedStyle(errorMessage).display !== 'none') {
        setTimeout(function() {
          // 移除 URL 中的查询参数，重新加载页面以显示空表单
          const url = new URL(window.location.href);
          url.search = ''; // 清除所有查询参数
          window.location.href = url.toString();
        }, 3000);
      }
    }
    
    // 在DOM加载完成后初始化
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initContactForm);
    } else {
      // DOM已经加载完成，立即执行
      initContactForm();
    }
    
    // 如果使用Turbo或Turbolinks，也需要监听页面变化
    if (typeof Turbo !== 'undefined') {
      document.addEventListener('turbo:load', initContactForm);
    }
    
    if (typeof Turbolinks !== 'undefined') {
      document.addEventListener('turbolinks:load', initContactForm);
    }
  })();
  