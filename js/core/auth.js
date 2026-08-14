window.AuthManager = {
  login(name, username, password, avatar) {
    if (username) {
      window.AppState.setUser({ name, username, avatar, role: username === 'admin' ? 'admin' : 'student' });
      return true;
    }
    return false;
  },
  logout() {
    window.AppState.setUser(null);
    window.AppState.setView('login');
  },
  isLoggedIn() {
    return !!window.AppState.user;
  },
  getUser() {
    return window.AppState.user;
  },
  updateAvatar(avatarId) {
    if (window.AppState.user) {
      window.AppState.user.avatar = avatarId;
      window.AppState.setUser(window.AppState.user);
    }
  },
  isAdmin() {
    return this.getUser()?.role === 'admin';
  }
};
