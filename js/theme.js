/**
 * 主题切换模块
 * 支持：dark / light / system（跟随系统）
 * 使用 localStorage 持久化用户选择
 */
(function () {
  const STORAGE_KEY = 'aihot-theme';
  const html = document.documentElement;

  // 获取系统偏好
  function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // 应用主题
  function applyTheme(preference) {
    const actual = preference === 'system' ? getSystemTheme() : preference;
    html.setAttribute('data-theme', actual);
  }

  // 初始化：读取存储或默认 dark
  function init() {
    const stored = localStorage.getItem(STORAGE_KEY) || 'dark';
    applyTheme(stored);

    // 等 DOM 就绪后绑定 radio
    document.addEventListener('DOMContentLoaded', () => {
      const radios = document.querySelectorAll('input[name="theme"]');
      
      // 设置初始选中状态
      radios.forEach(radio => {
        radio.checked = radio.value === stored;
      });

      // 监听切换
      radios.forEach(radio => {
        radio.addEventListener('change', (e) => {
          const value = e.target.value;
          localStorage.setItem(STORAGE_KEY, value);
          applyTheme(value);
        });
      });
    });

    // 监听系统主题变化（仅在 system 模式下生效）
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      const current = localStorage.getItem(STORAGE_KEY);
      if (current === 'system') {
        applyTheme('system');
      }
    });
  }

  init();
})();
