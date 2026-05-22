/**
 * AI Hot - 主应用逻辑
 * 功能：hash 路由、数据加载、卡片渲染、分类筛选、搜索、已读状态
 */
(function () {
  'use strict';

  // ============================
  // 常量与状态
  // ============================
  const CATEGORY_MAP = {
    'ai-models': '模型',
    'ai-products': '产品',
    'industry': '行业',
    'paper': '论文',
    'tip': '技巧'
  };

  const READ_STORAGE_KEY = 'aihot-read-items';

  let allItems = [];
  let dailies = [];
  let currentPage = 'selected';
  let currentCategory = 'all';
  let searchQuery = '';
  let searchTimer = null;

  // ============================
  // 工具函数
  // ============================

  /** 计算相对时间显示 */
  function formatRelativeTime(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return `${diffMin} 分钟前`;
    if (diffHour < 24) return `${diffHour} 小时前`;
    if (diffDay === 1) return '昨天';
    if (diffDay < 7) return `${diffDay} 天前`;

    // 超过7天显示具体日期
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hour}:${min}`;
  }

  /** 获取已读列表 */
  function getReadItems() {
    try {
      return JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  /** 标记已读 */
  function markAsRead(itemId) {
    const readItems = getReadItems();
    if (!readItems.includes(itemId)) {
      readItems.push(itemId);
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(readItems));
    }
  }

  /** 防抖 */
  function debounce(fn, delay) {
    return function (...args) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ============================
  // 数据加载
  // ============================

  async function loadItems() {
    try {
      const res = await fetch('data/items.json');
      const data = await res.json();
      allItems = data.items || [];
    } catch (e) {
      console.error('加载 items.json 失败:', e);
      allItems = [];
    }
  }

  async function loadDailies() {
    try {
      const res = await fetch('data/dailies.json');
      const data = await res.json();
      dailies = data.dailies || [];
    } catch (e) {
      console.error('加载 dailies.json 失败:', e);
      dailies = [];
    }
  }

  async function loadDailyContent(file) {
    try {
      const res = await fetch(`data/${file}`);
      const md = await res.text();
      return marked.parse(md);
    } catch (e) {
      console.error('加载日报失败:', e);
      return '<p>加载失败</p>';
    }
  }

  // ============================
  // 渲染函数
  // ============================

  /** 渲染卡片列表 */
  function renderFeed() {
    const feedList = document.getElementById('feedList');
    const readItems = getReadItems();

    // 筛选数据
    let items = currentPage === 'selected'
      ? allItems.filter(item => item.selected)
      : [...allItems];

    // 分类筛选
    if (currentCategory !== 'all') {
      items = items.filter(item => item.category === currentCategory);
    }

    // 搜索筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item =>
        item.title.toLowerCase().includes(query) ||
        (item.title_en && item.title_en.toLowerCase().includes(query)) ||
        item.summary.toLowerCase().includes(query)
      );
    }

    // 按时间降序排列
    items.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    if (items.length === 0) {
      feedList.innerHTML = '<div class="feed__empty">暂无相关内容</div>';
      return;
    }

    feedList.innerHTML = items.map(item => {
      const isRead = readItems.includes(item.id);
      const readClass = isRead ? 'is-read' : '';
      const categoryLabel = CATEGORY_MAP[item.category] || item.category;

      return `
        <article class="card">
          <div class="card__meta">
            <span class="card__time">${formatRelativeTime(item.publishedAt)}</span>
            <span class="card__source">${item.source}</span>
            <span class="card__category card__category--${item.category}">${categoryLabel}</span>
          </div>
          <h3 class="card__title">
            <a href="${item.url}" target="_blank" rel="noopener noreferrer"
               class="${readClass}" data-item-id="${item.id}"
               onclick="window.__markRead('${item.id}')">${item.title}</a>
          </h3>
          <p class="card__summary">${item.summary}</p>
        </article>
      `;
    }).join('');
  }

  /** 渲染日报页 */
  function renderDaily() {
    const dailyList = document.getElementById('dailyList');

    dailyList.innerHTML = dailies.map((d, index) => `
      <div class="daily__item" data-file="${d.file}" data-index="${index}">
        <div class="daily__item-date">${d.date}</div>
        <div class="daily__item-title">${d.title}</div>
      </div>
    `).join('');

    // 点击加载日报内容
    dailyList.querySelectorAll('.daily__item').forEach(el => {
      el.addEventListener('click', async () => {
        // 移除其他 active
        dailyList.querySelectorAll('.daily__item').forEach(i => i.classList.remove('active'));
        el.classList.add('active');

        const file = el.dataset.file;
        const content = await loadDailyContent(file);
        document.getElementById('dailyContent').innerHTML = content;
      });
    });

    // 默认加载第一篇
    if (dailies.length > 0) {
      const firstItem = dailyList.querySelector('.daily__item');
      if (firstItem) firstItem.click();
    }
  }

  // ============================
  // 路由
  // ============================

  function handleRoute() {
    const hash = window.location.hash.slice(1) || 'selected';
    currentPage = hash;

    // 更新侧边栏 active 状态
    document.querySelectorAll('.sidebar__nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === hash);
    });

    // 页面切换
    const pageFeed = document.getElementById('pageFeed');
    const pageDaily = document.getElementById('pageDaily');
    const pageAbout = document.getElementById('pageAbout');

    pageFeed.classList.add('hidden');
    pageDaily.classList.add('hidden');
    pageAbout.classList.add('hidden');

    if (hash === 'selected' || hash === 'all') {
      pageFeed.classList.remove('hidden');
      renderFeed();
    } else if (hash === 'daily') {
      pageDaily.classList.remove('hidden');
      renderDaily();
    } else if (hash === 'about') {
      pageAbout.classList.remove('hidden');
    } else {
      // 默认显示精选
      pageFeed.classList.remove('hidden');
      currentPage = 'selected';
      renderFeed();
    }
  }

  // ============================
  // 事件绑定
  // ============================

  function bindEvents() {
    // 分类 Tab 切换
    document.getElementById('feedTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.feed__tab');
      if (!tab) return;

      document.querySelectorAll('.feed__tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.category;
      renderFeed();
    });

    // 搜索输入（防抖 300ms）
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(() => {
      searchQuery = searchInput.value.trim();
      renderFeed();
    }, 300));

    // Hash 路由变化
    window.addEventListener('hashchange', handleRoute);

    // 已读标记（全局暴露）
    window.__markRead = function (itemId) {
      markAsRead(itemId);
      // 延迟更新 DOM class，让浏览器先跳转
      setTimeout(() => {
        const link = document.querySelector(`[data-item-id="${itemId}"]`);
        if (link) link.classList.add('is-read');
      }, 100);
    };

    // 移动端菜单
    const menuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('visible');
    });

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
    });

    // 点击侧边栏导航后关闭移动菜单
    document.querySelectorAll('.sidebar__nav-item').forEach(el => {
      el.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          sidebar.classList.remove('open');
          overlay.classList.remove('visible');
        }
      });
    });
  }

  // ============================
  // 初始化
  // ============================

  async function init() {
    await Promise.all([loadItems(), loadDailies()]);
    bindEvents();
    handleRoute();
  }

  // 等待 DOM 就绪
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
