window.playSound = function(type) {
  if (!window.APP_CONFIG.SOUND_ENABLED) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const vol = window.AccessibilityManager?.getVolume() ?? 1;
  
  if (type === 'correct') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    osc.start(); osc.stop(ctx.currentTime + 0.5);
  } else if (type === 'incorrect') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
  }
};

window.speakText = function(text) {
  const rate = window.AccessibilityManager?.getTTSRate() ?? 1;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  u.rate = rate;
  speechSynthesis.speak(u);
};

window.showToast = function(message, type='info', icon='ℹ️', duration=3000) {
  const c = document.getElementById('toast-container');
  if(!c) return;
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span>${icon}</span> ${message}`;
  c.appendChild(t);
  setTimeout(() => t.remove(), duration);
};

window.showConfetti = function() {
  if(!window.APP_CONFIG.ANIMATIONS_ENABLED) return;
  // simple confetti simulation
  const c = document.createElement('div');
  c.style.position = 'fixed';
  c.style.top = '0'; c.style.left = '50%';
  c.style.width = '10px'; c.style.height = '10px';
  c.style.background = 'gold';
  c.style.zIndex = '9999';
  document.body.appendChild(c);
  c.animate([
    { transform: 'translateY(0) rotate(0deg)' },
    { transform: 'translateY(100vh) rotate(360deg)' }
  ], { duration: 1000, easing: 'ease-in' }).onfinish = () => c.remove();
};

window.formatNumber = function(n) { return n.toLocaleString(); };

window.debounce = function(fn, ms) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
};
