/**
 * Módulo de Autenticación y Gestión de Perfiles
 */

window.AVATARS = [
  { id: 'student_m', icon: '🧑‍🎓', name: 'Estudiante' },
  { id: 'student_f', icon: '👩‍🎓', name: 'Estudiante' },
  { id: 'astronaut', icon: '🧑‍🚀', name: 'Astronauta' },
  { id: 'wizard', icon: '🧙', name: 'Mago' },
  { id: 'fox', icon: '🦊', name: 'Zorro' },
  { id: 'panda', icon: '🐼', name: 'Panda' },
  { id: 'lion', icon: '🦁', name: 'León' }
];

window.Auth = {
  login(name, username, password, avatar = 'student_m') {
    if (!name.trim() || !username.trim() || !password.trim()) {
      window.showToast('Por favor completa todos los campos para continuar.', 'error', '⚠️');
      return false;
    }

    const profile = {
      name: name.trim(),
      username: username.trim().toLowerCase(),
      avatar: avatar,
      role: username.toLowerCase() === 'admin' ? 'admin' : 'student',
      startDate: new Date().toISOString().split('T')[0]
    };

    window.state.setUser(profile);
    window.Api.sendRequest('login_user', profile);
    window.showToast(`¡Bienvenido/a, ${profile.name}! 👋`, 'success', '🎉');
    return true;
  },

  logout() {
    window.state.setUser(null);
    window.showToast('Has cerrado sesión correctamente.', 'info', '🚪');
  },

  updateAvatar(avatarId) {
    if (window.state.user) {
      const updated = { ...window.state.user, avatar: avatarId };
      window.state.setUser(updated);
      window.showToast('¡Avatar actualizado!', 'success', '✨');
    }
  }
};
