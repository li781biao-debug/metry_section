(function() {
  'use strict';

  // 设置PDF.js worker路径
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  class MtTabSection {
    constructor(section) {
      this.section = section;
      this.tabButtons = Array.from(section.querySelectorAll('.mt-tab-btn'));
      this.tabContents = Array.from(section.querySelectorAll('.mt-tab-content'));
      this.currentTab = null;
      this.pdfViewers = new Map(); // 存储每个文档block的PDF查看器实例
      
      // Mobile modal elements
      this.mobileListItems = Array.from(section.querySelectorAll('.mt-mobile-list-item'));
      this.mobileModal = section.querySelector('.mt-mobile-modal');
      this.mobileModalTitle = section.querySelector('.mt-mobile-modal-title');
      this.mobileModalBody = section.querySelector('.mt-mobile-modal-body');
      this.mobileModalClose = section.querySelector('.mt-mobile-modal-close');
      this.mobileModalOverlay = section.querySelector('.mt-mobile-modal-overlay');

      if (this.tabButtons.length === 0 && this.mobileListItems.length === 0) return;

      this.init();
    }

    init() {
      // 绑定tab按钮点击事件（桌面端）
      this.tabButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
          const tabId = btn.dataset.tab;
          this.switchTab(tabId);
        });
      });

      // 绑定移动端列表项点击事件
      if (this.mobileListItems.length > 0) {
        this.mobileListItems.forEach((item) => {
          item.addEventListener('click', () => {
            const tabId = item.dataset.tab;
            this.openMobileModal(tabId);
          });
        });
      }

      // 绑定模态窗口关闭事件
      if (this.mobileModalClose) {
        this.mobileModalClose.addEventListener('click', () => {
          this.closeMobileModal();
        });
      }

      if (this.mobileModalOverlay) {
        this.mobileModalOverlay.addEventListener('click', () => {
          this.closeMobileModal();
        });
      }

      // 初始化第一个tab（桌面端）
      if (this.tabButtons.length > 0) {
        const firstTabId = this.tabButtons[0].dataset.tab;
        this.switchTab(firstTabId);
      }

      // 初始化PDF查看器（延迟加载，只在切换到documents tab时初始化）
      this.initPDFViewers();
    }

    switchTab(tabId) {
      // 移除所有active状态
      this.tabButtons.forEach(btn => {
        btn.classList.remove('mt-tab-btn--active');
      });

      this.tabContents.forEach(content => {
        content.classList.remove('mt-tab-content--active');
      });

      // 激活选中的tab
      const activeBtn = this.tabButtons.find(btn => btn.dataset.tab === tabId);
      const activeContent = this.tabContents.find(content => content.id === tabId);

      if (activeBtn) {
        activeBtn.classList.add('mt-tab-btn--active');
      }

      if (activeContent) {
        activeContent.classList.add('mt-tab-content--active');
        this.currentTab = tabId;

        // 如果是documents tab，初始化PDF查看器
        if (activeContent.id.startsWith('documents-')) {
          this.loadPDFForTab(activeContent);
        }
      }
    }

    initPDFViewers() {
      // 为每个documents block创建PDF查看器实例
      this.tabContents.forEach(content => {
        if (content.id.startsWith('documents-')) {
          const blockId = content.dataset.blockId;
          const viewer = new MtPDFViewer(content);
          this.pdfViewers.set(blockId, viewer);
        }
      });
    }

    loadPDFForTab(contentElement) {
      const blockId = contentElement.dataset.blockId;
      const viewer = this.pdfViewers.get(blockId);
      if (viewer) {
        // 如果还没有加载PDF，加载第一个文档
        if (!viewer.currentPDF) {
          const firstDocItem = contentElement.querySelector('.mt-document-item');
          if (firstDocItem) {
            viewer.loadPDF(firstDocItem.dataset.documentUrl);
          }
        }
      }
    }

    openMobileModal(tabId) {
      if (!this.mobileModal || !this.mobileModalTitle || !this.mobileModalBody) return;

      // 找到对应的内容
      const contentElement = this.tabContents.find(content => content.id === tabId);
      if (!contentElement) return;

      // 获取标题
      let title = '';
      const listItem = this.mobileListItems.find(item => item.dataset.tab === tabId);
      if (listItem) {
        const textEl = listItem.querySelector('.mt-mobile-list-text');
        if (textEl) {
          title = textEl.textContent.trim();
        }
      }

      // 设置标题
      this.mobileModalTitle.textContent = title;

      // 克隆内容到模态窗口
      const contentClone = contentElement.cloneNode(true);
      contentClone.classList.add('mt-tab-content--active');
      this.mobileModalBody.innerHTML = '';
      this.mobileModalBody.appendChild(contentClone);

      // 显示模态窗口
      this.mobileModal.classList.add('active');
      document.body.style.overflow = 'hidden';

      // 如果是documents tab，初始化PDF查看器
      if (tabId.startsWith('documents-')) {
        // 等待DOM更新后初始化PDF
        setTimeout(() => {
          const blockId = contentClone.dataset.blockId;
          // 为模态窗口创建新的PDF查看器实例
          const modalViewer = new MtPDFViewer(contentClone);
          const modalKey = blockId + '-modal';
          this.pdfViewers.set(modalKey, modalViewer);
          
          // 加载第一个文档
          const firstDocItem = contentClone.querySelector('.mt-document-item');
          if (firstDocItem) {
            modalViewer.loadPDF(firstDocItem.dataset.documentUrl);
          }
        }, 100);
      }
    }

    closeMobileModal() {
      if (!this.mobileModal) return;
      
      // 添加关闭动画类
      this.mobileModal.classList.add('closing');
      
      // 等待动画完成后再关闭
      setTimeout(() => {
        // 清理模态窗口中的PDF查看器
        const modalKeys = Array.from(this.pdfViewers.keys()).filter(key => key.endsWith('-modal'));
        modalKeys.forEach(key => {
          this.pdfViewers.delete(key);
        });
        
        this.mobileModal.classList.remove('active', 'closing');
        document.body.style.overflow = '';
        
        // 清理模态窗口内容
        if (this.mobileModalBody) {
          this.mobileModalBody.innerHTML = '';
        }
      }, 300); // 与CSS动画时间一致
    }
  }

  class MtPDFViewer {
    constructor(container) {
      this.container = container;
      this.canvas = container.querySelector('.mt-pdf-canvas');
      this.canvasWrapper = container.querySelector('.mt-pdf-canvas-wrapper');
      this.loadingEl = container.querySelector('.mt-pdf-loading');
      this.errorEl = container.querySelector('.mt-pdf-error');
      this.pageInput = container.querySelector('.mt-pdf-page-input');
      this.zoomSelect = container.querySelector('.mt-pdf-zoom-select');
      
      this.currentPDF = null;
      this.currentPDFUrl = null; // 存储当前PDF的URL用于下载
      this.currentPage = 1;
      this.totalPages = 0;
      this.scale = 1.0;
      this.ctx = this.canvas.getContext('2d');

      // 绑定事件
      this.bindEvents();
      
      // 绑定文档列表点击事件
      this.bindDocumentListEvents();
    }

    bindEvents() {
      // 上一页
      const prevBtn = this.container.querySelector('.mt-pdf-btn--prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => this.prevPage());
      }

      // 下一页
      const nextBtn = this.container.querySelector('.mt-pdf-btn--next');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => this.nextPage());
      }

      // 放大
      const zoomInBtn = this.container.querySelector('.mt-pdf-btn--zoom-in');
      if (zoomInBtn) {
        zoomInBtn.addEventListener('click', () => this.zoomIn());
      }

      // 缩小
      const zoomOutBtn = this.container.querySelector('.mt-pdf-btn--zoom-out');
      if (zoomOutBtn) {
        zoomOutBtn.addEventListener('click', () => this.zoomOut());
      }

      // 缩放选择
      if (this.zoomSelect) {
        this.zoomSelect.addEventListener('change', (e) => {
          if (e.target.value === 'auto') {
            this.autoFit();
          } else {
            this.setZoom(parseInt(e.target.value) / 100);
          }
        });
      }

      // 打印
      const printBtn = this.container.querySelector('.mt-pdf-btn--print');
      if (printBtn) {
        printBtn.addEventListener('click', () => this.printPDF());
      }

      // 下载
      const downloadBtn = this.container.querySelector('.mt-pdf-btn--download');
      if (downloadBtn) {
        downloadBtn.addEventListener('click', () => this.downloadPDF());
      }

      // 页面输入
      if (this.pageInput) {
        this.pageInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            const page = parseInt(e.target.value.split(' / ')[0]);
            if (page && page >= 1 && page <= this.totalPages) {
              this.goToPage(page);
            }
          }
        });
      }
    }

    bindDocumentListEvents() {
      const docItems = this.container.querySelectorAll('.mt-document-item');
      docItems.forEach(item => {
        item.addEventListener('click', () => {
          // 移除所有active状态
          docItems.forEach(i => i.classList.remove('mt-document-item--active'));
          // 添加active状态
          item.classList.add('mt-document-item--active');
          
          // 加载PDF
          const url = item.dataset.documentUrl;
          if (url) {
            this.loadPDF(url);
          }
        });
      });
    }

    async loadPDF(url) {
      if (!url || typeof pdfjsLib === 'undefined') {
        this.showError('PDF.js library not loaded');
        return;
      }

      try {
        this.showLoading();
        this.hideError();

        // 加载PDF文档
        const loadingTask = pdfjsLib.getDocument(url);
        this.currentPDF = await loadingTask.promise;
        this.currentPDFUrl = url; // 存储PDF URL用于下载
        this.totalPages = this.currentPDF.numPages;
        this.currentPage = 1;

        // 渲染第一页
        await this.renderPage(1);
        this.updatePageInfo();
      } catch (error) {
        console.error('Error loading PDF:', error);
        this.showError('Failed to load PDF: ' + error.message);
        this.hideLoading();
      }
    }

    async renderPage(pageNum) {
      if (!this.currentPDF || pageNum < 1 || pageNum > this.totalPages) {
        return;
      }

      try {
        this.showLoading();
        
        // 获取页面
        const page = await this.currentPDF.getPage(pageNum);
        
        // 计算缩放比例
        const viewport = page.getViewport({ scale: this.scale });
        
        // 设置canvas尺寸
        this.canvas.height = viewport.height;
        this.canvas.width = viewport.width;
        
        // 渲染页面
        const renderContext = {
          canvasContext: this.ctx,
          viewport: viewport
        };
        
        await page.render(renderContext).promise;
        
        this.currentPage = pageNum;
        this.updatePageInfo();
        this.hideLoading();
      } catch (error) {
        console.error('Error rendering page:', error);
        this.showError('Failed to render page: ' + error.message);
        this.hideLoading();
      }
    }

    prevPage() {
      if (this.currentPage > 1) {
        this.goToPage(this.currentPage - 1);
      }
    }

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.goToPage(this.currentPage + 1);
      }
    }

    goToPage(pageNum) {
      if (pageNum >= 1 && pageNum <= this.totalPages) {
        this.renderPage(pageNum);
      }
    }

    zoomIn() {
      this.setZoom(this.scale + 0.25);
    }

    zoomOut() {
      if (this.scale > 0.5) {
        this.setZoom(this.scale - 0.25);
      }
    }

    setZoom(newScale) {
      this.scale = Math.max(0.5, Math.min(3.0, newScale));
      if (this.zoomSelect) {
        const percent = Math.round(this.scale * 100);
        this.zoomSelect.value = percent;
      }
      if (this.currentPDF) {
        this.renderPage(this.currentPage);
      }
    }

    autoFit() {
      if (!this.currentPDF || !this.canvasWrapper) return;
      
      const wrapperWidth = this.canvasWrapper.clientWidth - 40; // 减去padding
      const wrapperHeight = this.canvasWrapper.clientHeight - 40;
      
      // 获取当前页面的尺寸
      this.currentPDF.getPage(this.currentPage).then(page => {
        const viewport = page.getViewport({ scale: 1.0 });
        const scaleX = wrapperWidth / viewport.width;
        const scaleY = wrapperHeight / viewport.height;
        this.setZoom(Math.min(scaleX, scaleY, 1.0));
      });
    }

    updatePageInfo() {
      if (this.pageInput) {
        this.pageInput.value = `${this.currentPage} / ${this.totalPages}`;
      }
    }

    printPDF() {
      if (!this.currentPDF) return;
      
      // 创建打印窗口
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Print PDF</title>
            <style>
              body { margin: 0; padding: 20px; }
              canvas { max-width: 100%; height: auto; page-break-after: always; }
            </style>
          </head>
          <body>
            <div id="pdf-content"></div>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
            <script>
              pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
              pdfjsLib.getDocument('${this.currentPDF.loadingTask.docBaseUrl || ''}').promise.then(function(pdf) {
                var container = document.getElementById('pdf-content');
                for (var i = 1; i <= pdf.numPages; i++) {
                  pdf.getPage(i).then(function(page) {
                    var canvas = document.createElement('canvas');
                    var ctx = canvas.getContext('2d');
                    var viewport = page.getViewport({ scale: 1.5 });
                    canvas.width = viewport.width;
                    canvas.height = viewport.height;
                    container.appendChild(canvas);
                    page.render({ canvasContext: ctx, viewport: viewport });
                  });
                }
                setTimeout(function() { window.print(); }, 1000);
              });
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }

    downloadPDF() {
      if (!this.currentPDF || !this.currentPDFUrl) return;
      
      // 使用存储的PDF URL进行下载
      const link = document.createElement('a');
      link.href = this.currentPDFUrl;
      link.download = 'document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    showLoading() {
      if (this.loadingEl) {
        this.loadingEl.style.display = 'block';
      }
      if (this.errorEl) {
        this.errorEl.style.display = 'none';
      }
    }

    hideLoading() {
      if (this.loadingEl) {
        this.loadingEl.style.display = 'none';
      }
    }

    showError(message) {
      if (this.errorEl) {
        this.errorEl.textContent = message;
        this.errorEl.style.display = 'block';
      }
      this.hideLoading();
    }

    hideError() {
      if (this.errorEl) {
        this.errorEl.style.display = 'none';
      }
    }
  }

  // 初始化所有tab sections
  function initTabSections() {
    const sections = document.querySelectorAll('.mt-tab-section');
    sections.forEach(section => {
      new MtTabSection(section);
    });
  }

  // DOM加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTabSections);
  } else {
    initTabSections();
  }

  // Shopify主题编辑器支持
  if (typeof Shopify !== 'undefined' && Shopify.designMode) {
    document.addEventListener('shopify:section:load', function(event) {
      const section = event.detail.querySelector('.mt-tab-section');
      if (section) {
        new MtTabSection(section);
      }
    });

    document.addEventListener('shopify:section:reorder', function() {
      initTabSections();
    });
  }
})();
