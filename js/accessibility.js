/**
 * Accesibilidad y Personalización UX
 */

window.Accessibility = {
  init() {
    const savedTheme = localStorage.getItem('oi_theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
    }

    const savedFontSize = localStorage.getItem('oi_font_size');
    if (savedFontSize) {
      document.documentElement.style.fontSize = savedFontSize;
    }
  },

  toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('oi_theme', isDark ? 'dark' : 'light');
    return isDark;
  },

  setFontSize(size) {
    const sizeMap = { small: '14px', medium: '16px', large: '18px' };
    const val = sizeMap[size] || '16px';
    document.documentElement.style.fontSize = val;
    localStorage.setItem('oi_font_size', val);
  }
};
