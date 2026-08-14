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
    document.body.dataset.colorTheme = localStorage.getItem('oi_color_theme') || 'violet';
    document.body.dataset.visualMode = localStorage.getItem('oi_visual_mode') || 'youth';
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
  },

  setColorTheme(theme) {
    const allowed = ['violet', 'ocean', 'forest', 'sunset'];
    const selected = allowed.includes(theme) ? theme : 'violet';
    document.body.dataset.colorTheme = selected;
    localStorage.setItem('oi_color_theme', selected);
  },

  setVisualMode(mode) {
    const allowed = ['kids', 'youth', 'adult'];
    const selected = allowed.includes(mode) ? mode : 'youth';
    document.body.dataset.visualMode = selected;
    localStorage.setItem('oi_visual_mode', selected);
  }
};
