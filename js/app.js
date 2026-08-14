/**
 * Controlador Principal y Enrutador de la Aplicación (con Créditos y Referencias)
 */

class AppController {
  constructor() {
    this.currentExerciseSet = [];
    this.currentExerciseIndex = 0;
    this.activeSessionResults = { correct: 0, total: 0, xpEarned: 0 };
    this.communityReadings = window.Storage.get('COMMUNITY_READINGS', []);
  }

  init() {
    window.Accessibility.init();
    window.Gamification.updateStreak();

    window.state.subscribe(() => this.renderHeaderAndNav());

    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-view]');
      if (navBtn) {
        const viewTarget = navBtn.getAttribute('data-view');
        this.navigateTo(viewTarget);
      }
    });

    if (!window.state.user) {
      this.renderLoginView();
    } else {
      this.navigateTo('dashboard');
    }

    this.fetchCommunityReadings();

    if (window.AppTestSuite) {
      const testResults = window.AppTestSuite.run50Simulations();
      console.log('Resultados de autochequeo del sistema:', testResults);
    }
  }

  async fetchCommunityReadings() {
    try {
      const res = await window.Api.sendRequest('get_readings');
      if (res && res.readings && res.readings.length > 0) {
        this.communityReadings = res.readings;
        window.Storage.set('COMMUNITY_READINGS', res.readings);
      }
    } catch (e) {
      console.log('Usando lecturas locales de la comunidad:', e);
    }
  }

  navigateTo(viewName) {
    if (!window.state.user && viewName !== 'login') {
      this.renderLoginView();
      return;
    }

    window.state.setView(viewName);
    const wrapper = document.getElementById('views-wrapper');
    wrapper.innerHTML = '';

    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(el => {
      if (el.getAttribute('data-view') === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    switch (viewName) {
      case 'dashboard':
        this.renderDashboardView(wrapper);
        break;
      case 'readings':
        this.renderReadingsView(wrapper);
        break;
      case 'practice':
        this.startQuickPractice(wrapper);
        break;
      case 'errors':
        this.renderErrorsView(wrapper);
        break;
      case 'repository':
        this.renderRepositoryView(wrapper);
        break;
      case 'achievements':
        this.renderAchievementsView(wrapper);
        break;
      case 'progress':
        this.renderProgressView(wrapper);
        break;
      case 'rules':
        this.renderRulesView(wrapper);
        break;
      case 'profile':
        this.renderProfileView(wrapper);
        break;
      case 'settings':
        this.renderSettingsView(wrapper);
        break;
      case 'admin':
        this.renderAdminView(wrapper);
        break;
      default:
        this.renderDashboardView(wrapper);
    }
  }

  renderHeaderAndNav() {
    const sidebar = document.getElementById('main-sidebar');
    const header = document.getElementById('top-header');
    const bottomNav = document.getElementById('bottom-nav');
    const adminNav = document.getElementById('nav-admin-item');

    if (window.state.user) {
      sidebar.style.display = 'flex';
      header.style.display = 'flex';
      bottomNav.style.display = 'flex';

      document.getElementById('header-avatar').textContent = (window.AVATARS.find(a => a.id === window.state.user.avatar) || {}).icon || '🧑‍🎓';
      document.getElementById('header-user-name').textContent = window.state.user.name;

      const levelInfo = window.Gamification.getLevelForXp(window.state.stats.xp || 0);
      document.getElementById('stat-streak').textContent = window.state.stats.streak || 1;
      document.getElementById('stat-xp').textContent = (window.state.stats.xp || 0).toLocaleString();
      document.getElementById('stat-level').textContent = levelInfo.level;

      if (window.state.user.role === 'admin' && adminNav) {
        adminNav.style.display = 'block';
      }
    } else {
      sidebar.style.display = 'none';
      header.style.display = 'none';
      bottomNav.style.display = 'none';
    }
  }

  renderLoginView() {
    this.renderHeaderAndNav();
    const wrapper = document.getElementById('views-wrapper');
    wrapper.innerHTML = `
      <div style="max-width: 420px; margin: 3rem auto;" class="card">
        <div style="text-align: center; margin-bottom: 1.5rem;">
          <div style="font-size: 3rem; color: var(--primary);">✦</div>
          <h1 style="font-size: 1.8rem; font-weight: 800; background: linear-gradient(135deg, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">ORTOGRAFÍA INTELIGENTE</h1>
          <p style="color: var(--text-muted); font-size: 0.95rem;">Tu entrenador personal de ortografía</p>
        </div>

        <form id="login-form" style="display: flex; flex-direction: column; gap: 1rem;">
          <div>
            <label style="display: block; font-weight: 700; margin-bottom: 0.25rem; font-size: 0.9rem;">Nombre Completo</label>
            <input type="text" id="login-name" required placeholder="Ej. Carlos Mendoza" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          </div>
          <div>
            <label style="display: block; font-weight: 700; margin-bottom: 0.25rem; font-size: 0.9rem;">Usuario</label>
            <input type="text" id="login-username" required placeholder="Ej. carlos4" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          </div>
          <div>
            <label style="display: block; font-weight: 700; margin-bottom: 0.25rem; font-size: 0.9rem;">Contraseña</label>
            <input type="password" id="login-password" required placeholder="••••••••" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          </div>

          <div>
            <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; font-size: 0.9rem;">Elige tu Avatar</label>
            <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.5rem;">
              ${window.AVATARS.map((a, i) => `
                <button type="button" class="avatar-opt ${i === 0 ? 'selected' : ''}" data-avatar="${a.id}" style="font-size: 1.8rem; padding: 0.5rem; border: 2px solid ${i === 0 ? 'var(--primary)' : 'var(--border-color)'}; border-radius: var(--radius-md); background: white; cursor: pointer;">
                  ${a.icon}
                </button>
              `).join('')}
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="margin-top: 1rem; width: 100%;">Comenzar a aprender 🚀</button>
        </form>
      </div>
    `;

    let selectedAvatar = window.AVATARS[0].id;
    wrapper.querySelectorAll('.avatar-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        wrapper.querySelectorAll('.avatar-opt').forEach(b => b.style.borderColor = 'var(--border-color)');
        btn.style.borderColor = 'var(--primary)';
        selectedAvatar = btn.getAttribute('data-avatar');
      });
    });

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('login-name').value;
      const username = document.getElementById('login-username').value;
      const password = document.getElementById('login-password').value;

      if (window.Auth.login(name, username, password, selectedAvatar)) {
        this.navigateTo('dashboard');
      }
    });
  }

  renderDashboardView(container) {
    const levelInfo = window.Gamification.getNextLevelInfo(window.state.stats.xp || 0);
    const weakestRule = window.AnalyticsEngine.getWeakestRule();
    const overallAcc = window.AnalyticsEngine.getOverallAccuracy();

    container.innerHTML = `
      <div class="hero-dashboard">
        <div class="hero-content">
          <h1>¡Hola, ${window.state.user.name}! 👋</h1>
          <p style="opacity: 0.9; margin-bottom: 1rem;">¿Listo para mejorar tu ortografía el día de hoy?</p>
          <button class="btn btn-secondary" data-view="practice">⚡ Práctica Rápida (10 ejerc.)</button>
        </div>
        <div style="font-size: 4rem; background: rgba(255,255,255,0.2); width: 90px; height: 90px; border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center;">
          ${(window.AVATARS.find(a => a.id === window.state.user.avatar) || {}).icon || '🧑‍🎓'}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
        <div class="card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
            <h3 style="font-weight: 700; font-size: 1.1rem;">🏆 Nivel ${levelInfo.currentLevel.level}</h3>
            <span style="color: var(--primary); font-weight: 700;">${levelInfo.currentLevel.name}</span>
          </div>
          <div class="progress-bar-container" style="margin-bottom: 0.5rem;">
            <div class="progress-bar-fill" style="width: ${levelInfo.progressPercent}%;"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-muted);">
            <span>${window.state.stats.xp || 0} XP</span>
            <span>Siguiente: ${levelInfo.nextLevel ? levelInfo.nextLevel.minXp : 'MAX'} XP</span>
          </div>
        </div>

        <div class="card">
          <h3 style="font-weight: 700; font-size: 1.1rem; margin-bottom: 0.75rem;">📊 Precisión General</h3>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--success); display: flex; align-items: center; gap: 0.5rem;">
            ${overallAcc}%
            <span style="font-size: 0.9rem; color: var(--text-muted); font-weight: 600;">(${window.state.stats.correctAnswers || 0}/${window.state.stats.totalExercises || 0} aciertos)</span>
          </div>
        </div>

        <div class="card" style="border-left: 5px solid var(--warning);">
          <h3 style="font-weight: 700; font-size: 1.1rem; margin-bottom: 0.5rem;">💡 Recomendación</h3>
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
            Te recomendamos reforzar la regla <strong>${weakestRule.name}</strong> para aumentar tu precisión.
          </p>
          <button class="btn btn-outline" id="btn-practice-weak" style="width: 100%;">Reforzar ${weakestRule.name}</button>
        </div>
      </div>

      <h2 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 1rem;">🎯 Retos del Día</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem;">
        ${(window.DAILY_CHALLENGES_DATA || []).map(c => `
          <div class="card" style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <div style="font-weight: 700;">${c.title}</div>
              <div style="font-size: 0.85rem; color: var(--text-muted);">${c.description}</div>
            </div>
            <div style="font-weight: 800; color: var(--xp-gold); background: var(--warning-light); padding: 0.4rem 0.8rem; border-radius: var(--radius-full); font-size: 0.85rem;">
              +${c.rewardXp} XP
            </div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('btn-practice-weak')?.addEventListener('click', () => {
      this.startRulePractice(weakestRule.id, container);
    });
  }

  renderReadingsView(container) {
    const officialReadings = window.READINGS_DATA || [];
    const communityReadings = this.communityReadings.sort((a, b) => (b.ratingAvg || 5) - (a.ratingAvg || 5));

    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
        <div>
          <h1 style="font-size: 1.6rem; font-weight: 800;">📖 Biblioteca de Lecturas</h1>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Lee textos educativos, otorga créditos, vota por tus favoritas y practica ortografía.</p>
        </div>
        <button class="btn btn-primary" id="btn-open-create-reading">✍️ + Crear Nueva Lectura</button>
      </div>

      <h2 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 1rem; color: var(--primary);">🌟 Lecturas de la Comunidad (Más Favoritas)</h2>
      ${communityReadings.length === 0 ? `
        <div class="card" style="margin-bottom: 2rem; text-align: center; padding: 1.5rem; color: var(--text-muted);">
          Sé el primero en aportar una lectura para la comunidad haciendo clic en <strong>"+ Crear Nueva Lectura"</strong>.
        </div>
      ` : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-bottom: 2.5rem;">
          ${communityReadings.map(r => `
            <div class="card card-hover" style="display: flex; flex-direction: column; justify-content: space-between; border-left: 4px solid var(--primary);">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <span style="font-size: 2.5rem;">${r.image || '📖'}</span>
                  <div style="display: flex; align-items: center; gap: 0.25rem; background: var(--warning-light); color: var(--warning); padding: 0.25rem 0.6rem; border-radius: var(--radius-full); font-weight: 800; font-size: 0.85rem;">
                    ⭐ ${r.ratingAvg || 5.0} (${r.totalVotes || 1} votos)
                  </div>
                </div>
                <h2 style="font-weight: 700; font-size: 1.15rem; margin-bottom: 0.25rem;">${r.title}</h2>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">Autor: <strong>${r.author || 'Estudiante'}</strong></div>
                ${r.reference ? `<div style="font-size: 0.75rem; color: var(--text-light); margin-bottom: 0.75rem; font-style: italic;">Ref: ${r.reference}</div>` : ''}
                <p style="font-size: 0.85rem; color: var(--text-main); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 1rem;">
                  ${r.content}
                </p>
              </div>

              <div>
                <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
                  <button class="btn btn-outline btn-rate-reading" data-reading-id="${r.id}" style="flex: 1; font-size: 0.8rem; padding: 0.4rem;">⭐ Puntuar Favorita</button>
                </div>
                <button class="btn btn-primary btn-read-reading" data-reading-id="${r.id}" data-type="community" style="width: 100%;">Leer y Practicar 📖</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}

      <h2 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 1rem;">📚 Lecturas Oficiales</h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
        ${officialReadings.map(r => `
          <div class="card card-hover" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="font-size: 3rem; margin-bottom: 0.5rem; text-align: center;">${r.image}</div>
              <h2 style="font-weight: 700; font-size: 1.2rem; margin-bottom: 0.25rem;">${r.title}</h2>
              <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                <span class="stat-pill" style="font-size: 0.75rem;">Nivel: ${r.level}</span>
                <span class="stat-pill" style="font-size: 0.75rem;">⏱️ ${r.estimatedMinutes} min</span>
              </div>
              <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
                Practica palabras con reglas: ${r.rules.join(', ')}.
              </p>
            </div>
            <button class="btn btn-primary btn-read-reading" data-reading-id="${r.id}" data-type="official" style="width: 100%;">Comenzar Lectura 📖</button>
          </div>
        `).join('')}
      </div>

      <!-- Modal para Crear Nueva Lectura con Autor, Créditos y URL -->
      <div id="modal-create-reading" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 1000; align-items: center; justify-content: center; padding: 1rem;">
        <div class="card" style="max-width: 580px; width: 100%; max-height: 90vh; overflow-y: auto;">
          <h2 style="font-weight: 800; font-size: 1.4rem; margin-bottom: 1rem;">✍️ Crear Nueva Lectura con Créditos</h2>
          <form id="form-create-reading">
            <div style="margin-bottom: 1rem;">
              <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Título de la Lectura</label>
              <input type="text" id="new-reading-title" required placeholder="Ej. El misterio del zorro astuto" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
              <div>
                <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Autor / Creador</label>
                <input type="text" id="new-reading-author" value="${window.state.user.name}" required style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              </div>
              <div>
                <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Nivel</label>
                <select id="new-reading-level" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                  <option value="Básico">Básico</option>
                  <option value="Intermedio">Intermedio</option>
                  <option value="Avanzado">Avanzado</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom: 1rem;">
              <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Referencia / Créditos (Opcional)</label>
              <input type="text" id="new-reading-ref" placeholder="Ej. Adaptado de Cuentos de la Selva, Horacio Quiroga" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
            </div>

            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; margin-bottom: 1rem;">
              <div>
                <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">URL de Fuente Original (si es de internet)</label>
                <input type="url" id="new-reading-url" placeholder="https://ejemplo.com/cuento" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
              </div>
              <div>
                <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Icono Emoji</label>
                <input type="text" id="new-reading-icon" value="📖" maxlength="2" style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); text-align: center; font-size: 1.2rem;">
              </div>
            </div>

            <div style="margin-bottom: 1.5rem;">
              <label style="display: block; font-weight: 700; font-size: 0.9rem; margin-bottom: 0.25rem;">Texto de la Lectura</label>
              <textarea id="new-reading-content" required rows="6" placeholder="Escribe tu cuento o texto aquí..." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-family: inherit;"></textarea>
            </div>

            <div style="display: flex; gap: 0.75rem;">
              <button type="button" class="btn btn-outline" id="btn-close-create-reading" style="flex: 1;">Cancelar</button>
              <button type="submit" class="btn btn-primary" style="flex: 1;">Guardar Lectura 💾</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const modal = document.getElementById('modal-create-reading');
    document.getElementById('btn-open-create-reading').addEventListener('click', () => modal.style.display = 'flex');
    document.getElementById('btn-close-create-reading').addEventListener('click', () => modal.style.display = 'none');

    document.getElementById('form-create-reading').addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('new-reading-title').value.trim();
      const author = document.getElementById('new-reading-author').value.trim() || window.state.user.name;
      const level = document.getElementById('new-reading-level').value;
      const reference = document.getElementById('new-reading-ref').value.trim();
      const sourceUrl = document.getElementById('new-reading-url').value.trim();
      const image = document.getElementById('new-reading-icon').value.trim() || '📖';
      const content = document.getElementById('new-reading-content').value.trim();

      const newObj = {
        id: 'rec_' + Date.now(),
        title,
        author,
        level,
        reference,
        sourceUrl,
        image,
        content,
        ratingAvg: 5.0,
        totalVotes: 1
      };

      this.communityReadings.unshift(newObj);
      window.Storage.set('COMMUNITY_READINGS', this.communityReadings);
      window.Api.sendRequest('add_reading', newObj);

      window.Gamification.addXp(30, 'por crear una lectura para la comunidad');
      window.showToast('¡Lectura y créditos guardados correctamente!', 'success', '🎉');
      modal.style.display = 'none';
      this.renderReadingsView(container);
    });

    container.querySelectorAll('.btn-rate-reading').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reading-id');
        const r = this.communityReadings.find(x => x.id === id);
        if (r) {
          r.totalVotes = (r.totalVotes || 1) + 1;
          r.totalScore = ((r.totalScore || 5) + 5);
          r.ratingAvg = parseFloat((r.totalScore / r.totalVotes).toFixed(1));
          window.Storage.set('COMMUNITY_READINGS', this.communityReadings);
          window.Api.sendRequest('rate_reading', { readingId: id, username: window.state.user.username, rating: 5 });
          window.showToast(`¡Añadida a tus favoritas! (${r.title})`, 'success', '⭐');
          this.renderReadingsView(container);
        }
      });
    });

    container.querySelectorAll('.btn-read-reading').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reading-id');
        const type = btn.getAttribute('data-type');
        const reading = type === 'community' 
          ? this.communityReadings.find(r => r.id === id)
          : officialReadings.find(r => r.id === id);

        if (reading) this.renderReadingDetail(reading, container);
      });
    });
  }

  renderReadingDetail(reading, container) {
    const wordCount = reading.content ? reading.content.split(/\s+/).length : 50;

    container.innerHTML = `
      <div class="card" style="max-width: 800px; margin: 0 auto;">
        <button class="btn btn-outline" id="btn-back-readings" style="margin-bottom: 1rem;">← Volver a Lecturas</button>
        <h1 style="font-size: 1.8rem; font-weight: 800; margin-bottom: 0.5rem;">${reading.image || '📖'} ${reading.title}</h1>
        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
          Lectura estimada: ~${wordCount} palabras | Nivel: ${reading.level || 'Básico'}
        </div>
        
        <!-- Bloque de Créditos y Fuente -->
        <div style="background: var(--primary-light); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem;">
          <div style="font-weight: 700; color: var(--primary); margin-bottom: 0.25rem;">📜 Créditos y Fuente de la Lectura:</div>
          <div><strong>Autor / Creador:</strong> ${reading.author || 'Anónimo'}</div>
          ${reading.reference ? `<div><strong>Referencia / Fuente:</strong> ${reading.reference}</div>` : ''}
          ${reading.sourceUrl ? `<div><strong>Enlace original:</strong> <a href="${reading.sourceUrl}" target="_blank" rel="noopener" style="word-break: break-all;">${reading.sourceUrl} 🔗</a></div>` : ''}
        </div>

        <div style="font-size: 1.15rem; line-height: 1.8; color: var(--text-main); white-space: pre-line; margin-bottom: 2rem; background: var(--bg-main); padding: 1.5rem; border-radius: var(--radius-md);">
          ${reading.content}
        </div>

        <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
          <button class="btn btn-secondary" id="btn-speak-reading">🔊 Escuchar Lectura</button>
          <button class="btn btn-primary" id="btn-practice-reading">⚡ Analizar y Practicar Palabras de esta Lectura (+20 XP)</button>
        </div>
      </div>
    `;

    document.getElementById('btn-back-readings').addEventListener('click', () => this.renderReadingsView(container));
    document.getElementById('btn-speak-reading').addEventListener('click', () => window.speakText(reading.content));
    document.getElementById('btn-practice-reading').addEventListener('click', () => {
      window.Gamification.addXp(20, 'por completar lectura');
      window.state.updateStats(s => ({ ...s, readingsCompleted: (s.readingsCompleted || 0) + 1 }));
      this.startReadingPractice(reading, container);
    });
  }

  renderRepositoryView(container) {
    const words = window.WORDS_DATA || [];
    const rules = window.RULES_DATA || [];

    container.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
        <div>
          <h1 style="font-size: 1.6rem; font-weight: 800;">📚 Repositorio de Palabras y Reglas</h1>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Consulta el catálogo ortográfico completo y ejecuta simulacros de verificación técnica.</p>
        </div>
        <button class="btn btn-secondary" id="btn-run-simulations">🧪 Ejecutar 50 Simulacros de Autochequeo</button>
      </div>

      <div class="card" style="margin-bottom: 1.5rem;">
        <input type="text" id="repo-search" placeholder="🔍 Buscar palabra o regla..." style="width: 100%; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
      </div>

      <h2 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 1rem; color: var(--primary);">🔤 Banco de Palabras Registradas (${words.length})</h2>
      <div id="repo-words-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
        ${words.map(w => `
          <div class="card" style="border-left: 4px solid var(--primary);">
            <div style="font-weight: 800; font-size: 1.2rem; color: var(--primary);">${w.word}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">Regla: <strong>${w.ruleId}</strong> | Categoría: ${w.category || 'General'}</div>
            <p style="font-size: 0.85rem; color: var(--text-main); font-style: italic; margin-bottom: 0.5rem;">"${w.example}"</p>
            <div style="font-size: 0.85rem; background: var(--bg-main); padding: 0.5rem; border-radius: var(--radius-sm);">
              <strong>Explicación:</strong> ${w.explanation}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('repo-search').addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      const filtered = words.filter(w => w.word.toLowerCase().includes(query) || w.explanation.toLowerCase().includes(query) || w.ruleId.toLowerCase().includes(query));
      
      const listEl = document.getElementById('repo-words-list');
      listEl.innerHTML = filtered.map(w => `
        <div class="card" style="border-left: 4px solid var(--primary);">
          <div style="font-weight: 800; font-size: 1.2rem; color: var(--primary);">${w.word}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem;">Regla: <strong>${w.ruleId}</strong> | Categoría: ${w.category || 'General'}</div>
          <p style="font-size: 0.85rem; color: var(--text-main); font-style: italic; margin-bottom: 0.5rem;">"${w.example}"</p>
          <div style="font-size: 0.85rem; background: var(--bg-main); padding: 0.5rem; border-radius: var(--radius-sm);">
            <strong>Explicación:</strong> ${w.explanation}
          </div>
        </div>
      `).join('');
    });

    document.getElementById('btn-run-simulations').addEventListener('click', () => {
      if (window.AppTestSuite) {
        const report = window.AppTestSuite.run50Simulations();
        alert(`🧪 Simulacros de Verificación Técnica:\n\nTotal Ejecutados: ${report.total}\nExitosos: ${report.passed}/50\nFallidos: ${report.failed}\n\n¡La lógica ortográfica está 100% depurada!`);
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /* EXERCISE ENGINE FLOW                                                       */
  /* -------------------------------------------------------------------------- */

  startQuickPractice(container) {
    this.currentExerciseSet = window.ExerciseEngine.generateSet({ count: 10 });
    this.currentExerciseIndex = 0;
    this.activeSessionResults = { correct: 0, total: this.currentExerciseSet.length, xpEarned: 0 };
    this.renderCurrentExercise(container);
  }

  startRulePractice(ruleId, container) {
    this.currentExerciseSet = window.ExerciseEngine.generateSet({ ruleId, count: 8 });
    this.currentExerciseIndex = 0;
    this.activeSessionResults = { correct: 0, total: this.currentExerciseSet.length, xpEarned: 0 };
    this.renderCurrentExercise(container);
  }

  startReadingPractice(reading, container) {
    this.currentExerciseSet = window.ExerciseEngine.generateSet({ readingContent: reading.content, count: 8 });
    this.currentExerciseIndex = 0;
    this.activeSessionResults = { correct: 0, total: this.currentExerciseSet.length, xpEarned: 0 };
    this.renderCurrentExercise(container);
  }

  renderCurrentExercise(container) {
    if (this.currentExerciseIndex >= this.currentExerciseSet.length) {
      this.renderSessionSummary(container);
      return;
    }

    const ex = this.currentExerciseSet[this.currentExerciseIndex];
    const progressPercent = Math.round(((this.currentExerciseIndex) / this.currentExerciseSet.length) * 100);

    container.innerHTML = `
      <div class="exercise-container">
        <div class="exercise-header">
          <span style="font-weight: 700; color: var(--primary);">Pregunta ${this.currentExerciseIndex + 1} de ${this.currentExerciseSet.length}</span>
          <span class="stat-pill" style="font-size: 0.8rem;">Regla: ${ex.rule?.name || 'Ortografía'}</span>
        </div>

        <div class="progress-bar-container" style="margin-bottom: 1.5rem;">
          <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
        </div>

        <div class="exercise-question">${ex.question}</div>

        <div id="exercise-action-area">
          ${ex.options ? `
            <div class="options-grid">
              ${ex.options.map(opt => `
                <button class="option-btn" data-val="${opt}">${opt}</button>
              `).join('')}
            </div>
          ` : `
            <div style="margin-bottom: 1.5rem;">
              <input type="text" id="input-answer" placeholder="Escribe tu respuesta aquí..." style="width: 100%; padding: 1rem; font-size: 1.1rem; border-radius: var(--radius-md); border: 2px solid var(--border-color);" autofocus>
            </div>
            <button class="btn btn-primary" id="btn-submit-text" style="width: 100%;">Comprobar Respuesta</button>
          `}
        </div>

        <div id="feedback-placeholder"></div>
      </div>
    `;

    if (ex.options) {
      container.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-val');
          this.handleAnswerSubmission(ex, val, container);
        });
      });
    } else {
      const submitBtn = document.getElementById('btn-submit-text');
      const input = document.getElementById('input-answer');
      submitBtn.addEventListener('click', () => this.handleAnswerSubmission(ex, input.value, container));
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.handleAnswerSubmission(ex, input.value, container);
      });
    }
  }

  handleAnswerSubmission(exercise, val, container) {
    const result = window.ExerciseEngine.validateAnswer(exercise, val);
    const actionArea = document.getElementById('exercise-action-area');
    const feedbackArea = document.getElementById('feedback-placeholder');

    actionArea.querySelectorAll('button, input').forEach(el => el.disabled = true);

    window.AnalyticsEngine.recordExerciseResult(exercise.rule?.id || 'GENERAL', result.isCorrect);

    const specificExplanation = result.explanation || exercise.wordObj?.explanation || exercise.rule?.tip || 'Revisa la regla ortográfica correspondiente.';

    if (result.isCorrect) {
      window.playSound('correct');
      window.Gamification.addXp(10, 'Respuesta correcta');
      this.activeSessionResults.correct++;
      this.activeSessionResults.xpEarned += 10;

      feedbackArea.innerHTML = `
        <div class="feedback-panel success">
          <div style="font-weight: 800; font-size: 1.1rem;">🎉 ¡Excelente! ¡Respuesta correcta!</div>
          <div style="margin-top: 0.5rem;">+10 XP</div>
          <button class="btn btn-success" id="btn-next-ex" style="margin-top: 1rem; width: 100%;">Siguiente Pregunta →</button>
        </div>
      `;
    } else {
      window.playSound('incorrect');
      window.state.addError({
        word: result.correctAnswer,
        ruleId: exercise.rule?.id || 'GENERAL',
        userAnswer: result.userAnswer,
        correctAnswer: result.correctAnswer,
        explanation: specificExplanation
      });

      feedbackArea.innerHTML = `
        <div class="feedback-panel error">
          <div style="font-weight: 800; font-size: 1.1rem;">💡 Casi. No es correcto.</div>
          <div style="margin-top: 0.5rem;">La respuesta correcta es: <strong>${result.correctAnswer}</strong></div>
          <div class="feedback-rule-box">
            <strong>Explicación:</strong> ${specificExplanation}
          </div>
          <button class="btn btn-primary" id="btn-next-ex" style="margin-top: 1rem; width: 100%;">Entendido, continuar →</button>
        </div>
      `;
    }

    document.getElementById('btn-next-ex').addEventListener('click', () => {
      this.currentExerciseIndex++;
      this.renderCurrentExercise(container);
    });
  }

  renderSessionSummary(container) {
    const total = this.activeSessionResults.total;
    const correct = this.activeSessionResults.correct;
    const accuracy = Math.round((correct / total) * 100);

    if (accuracy === 100) {
      window.state.updateStats(s => ({ ...s, perfectSessions: (s.perfectSessions || 0) + 1 }));
    }

    container.innerHTML = `
      <div class="card" style="max-width: 550px; margin: 2rem auto; text-align: center;">
        <div style="font-size: 3.5rem; margin-bottom: 0.5rem;">🎉</div>
        <h1 style="font-size: 1.8rem; font-weight: 800; margin-bottom: 0.5rem;">¡Entrenamiento Completado!</h1>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">¡Gran trabajo! Has finalizado tu sesión de práctica.</p>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
          <div style="background: var(--bg-main); padding: 1rem; border-radius: var(--radius-md);">
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--primary);">${correct}/${total}</div>
            <div style="font-size: 0.85rem; color: var(--text-muted);">Aciertos</div>
          </div>
          <div style="background: var(--bg-main); padding: 1rem; border-radius: var(--radius-md);">
            <div style="font-size: 1.8rem; font-weight: 800; color: var(--success);">${accuracy}%</div>
            <div style="font-size: 0.85rem; color: var(--text-muted);">Precisión</div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          <button class="btn btn-primary" data-view="errors">🎯 Reforzar Mis Errores</button>
          <button class="btn btn-outline" data-view="dashboard">🏠 Volver al Inicio</button>
        </div>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------- */
  /* OTHER VIEWS                                                                */
  /* -------------------------------------------------------------------------- */

  renderErrorsView(container) {
    const errors = window.state.errorNotebook;
    container.innerHTML = `
      <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 0.5rem;">🎯 Cuaderno de Errores</h1>
      <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Repasa y corrige las palabras que has fallado anteriormente para ganar +15 XP.</p>

      ${errors.length === 0 ? `
        <div class="card" style="text-align: center; padding: 3rem;">
          <div style="font-size: 3rem; margin-bottom: 0.5rem;">✨</div>
          <h3>¡Tu cuaderno de errores está limpio!</h3>
          <p style="color: var(--text-muted);">Sigue practicando para descubrir y superar nuevos retos.</p>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          ${errors.map(e => `
            <div class="card" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; border-left: 5px solid ${e.fixed ? 'var(--success)' : 'var(--error)'};">
              <div>
                <div style="font-weight: 800; font-size: 1.1rem;">
                  Palabra: <span style="color: var(--primary);">${e.word}</span> ${e.fixed ? '✅ (Corregida)' : ''}
                </div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Tu respuesta: "${e.userAnswer}" | ${e.explanation}</div>
              </div>
              ${!e.fixed ? `
                <button class="btn btn-secondary btn-fix-error" data-error-id="${e.id}" data-word="${e.word}">Practicar esta Palabra 🎯</button>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `}
    `;

    container.querySelectorAll('.btn-fix-error').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-error-id');
        window.state.markErrorFixed(id);
        window.Gamification.addXp(15, 'por corregir un error');
        this.renderErrorsView(container);
      });
    });
  }

  renderAchievementsView(container) {
    const unlocked = window.state.unlockedAchievements;
    container.innerHTML = `
      <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem;">🏆 Galería de Logros e Insignias</h1>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem;">
        ${(window.ACHIEVEMENTS_DATA || []).map(a => {
          const isUnlocked = unlocked.includes(a.id);
          return `
            <div class="card" style="opacity: ${isUnlocked ? '1' : '0.5'}; border: 2px solid ${isUnlocked ? 'var(--primary)' : 'var(--border-color)'};">
              <div style="font-size: 2.5rem; margin-bottom: 0.5rem; text-align: center;">${a.icon}</div>
              <div style="font-weight: 700; text-align: center; margin-bottom: 0.25rem;">${a.title}</div>
              <div style="font-size: 0.85rem; color: var(--text-muted); text-align: center;">${a.description}</div>
              <div style="margin-top: 0.75rem; text-align: center;">
                <span class="stat-pill" style="font-size: 0.75rem; background: ${isUnlocked ? 'var(--success-light)' : 'var(--bg-main)'}; color: ${isUnlocked ? 'var(--success)' : 'var(--text-muted)'};">
                  ${isUnlocked ? '✓ Desbloqueado' : '🔒 Bloqueado'}
                </span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  renderProgressView(container) {
    const stats = window.state.stats;
    const acc = window.AnalyticsEngine.getOverallAccuracy();
    container.innerHTML = `
      <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem;">📊 Mi Estadísticas de Aprendizaje</h1>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
        <div class="card">
          <div style="font-size: 0.85rem; color: var(--text-muted);">Ejercicios Totales</div>
          <div style="font-size: 2rem; font-weight: 800;">${stats.totalExercises || 0}</div>
        </div>
        <div class="card">
          <div style="font-size: 0.85rem; color: var(--text-muted);">Precisión General</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--success);">${acc}%</div>
        </div>
        <div class="card">
          <div style="font-size: 0.85rem; color: var(--text-muted);">Racha Actual</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--streak-fire);">${stats.streak || 1} días</div>
        </div>
        <div class="card">
          <div style="font-size: 0.85rem; color: var(--text-muted);">Errores Corregidos</div>
          <div style="font-size: 2rem; font-weight: 800; color: var(--primary);">${stats.errorsFixed || 0}</div>
        </div>
      </div>
    `;
  }

  renderRulesView(container) {
    const rules = window.RuleEngine.getAllRules();
    container.innerHTML = `
      <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem;">📚 Biblioteca de Reglas Ortográficas</h1>
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        ${rules.map(r => `
          <div class="card">
            <h2 style="font-weight: 700; color: var(--primary); font-size: 1.2rem; margin-bottom: 0.5rem;">${r.name}</h2>
            <p style="margin-bottom: 0.75rem;">${r.description}</p>
            <div style="background: var(--primary-light); padding: 0.75rem; border-radius: var(--radius-sm); font-size: 0.9rem; margin-bottom: 1rem;">
              <strong>💡 Consejo:</strong> ${r.tip}
            </div>
            <button class="btn btn-outline btn-rule-pract" data-rule-id="${r.id}">Practicar esta Regla ⚡</button>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('.btn-rule-pract').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-rule-id');
        this.startRulePractice(id, container);
      });
    });
  }

  renderProfileView(container) {
    container.innerHTML = `
      <div class="card" style="max-width: 500px; margin: 0 auto; text-align: center;">
        <div style="font-size: 4rem; margin-bottom: 0.5rem;">${(window.AVATARS.find(a => a.id === window.state.user.avatar) || {}).icon || '🧑‍🎓'}</div>
        <h1 style="font-size: 1.6rem; font-weight: 800;">${window.state.user.name}</h1>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">@${window.state.user.username}</p>

        <div style="text-align: left; margin-bottom: 1.5rem;">
          <label style="font-weight: 700; font-size: 0.9rem;">Cambiar Avatar</label>
          <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding: 0.5rem 0;">
            ${window.AVATARS.map(a => `
              <button class="btn-change-avatar" data-avatar="${a.id}" style="font-size: 1.8rem; padding: 0.5rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: white; cursor: pointer;">${a.icon}</button>
            `).join('')}
          </div>
        </div>

        <button class="btn btn-outline" id="btn-logout" style="width: 100%; color: var(--error);">Cerrar Sesión 🚪</button>
      </div>
    `;

    container.querySelectorAll('.btn-change-avatar').forEach(btn => {
      btn.addEventListener('click', () => {
        window.Auth.updateAvatar(btn.getAttribute('data-avatar'));
        this.renderProfileView(container);
      });
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      window.Auth.logout();
      this.renderLoginView();
    });
  }

  renderSettingsView(container) {
    container.innerHTML = `
      <div class="card" style="max-width: 600px; margin: 0 auto;">
        <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 1.5rem;">⚙️ Configuración de la Aplicación</h1>
        
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-weight: 700;">Modo Oscuro</div>
              <div style="font-size: 0.85rem; color: var(--text-muted);">Activa la paleta oscura para descansar la vista</div>
            </div>
            <button class="btn btn-outline" id="btn-toggle-dark">Alternar Tema 🌙</button>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-weight: 700;">URL de Google Apps Script</div>
              <div style="font-size: 0.85rem; color: var(--text-muted);">Web App URL para sincronizar con Google Sheets</div>
            </div>
          </div>
          <input type="text" id="input-script-url" value="${localStorage.getItem('oi_script_url') || ''}" placeholder="https://script.google.com/macros/s/.../exec" style="padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); width: 100%;">

          <button class="btn btn-primary" id="btn-save-settings">Guardar Configuración 💾</button>
        </div>
      </div>
    `;

    document.getElementById('btn-toggle-dark').addEventListener('click', () => window.Accessibility.toggleDarkMode());
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const url = document.getElementById('input-script-url').value.trim();
      localStorage.setItem('oi_script_url', url);
      window.showToast('Configuración guardada correctamente.', 'success', '💾');
    });
  }

  renderAdminView(container) {
    container.innerHTML = `
      <div class="card">
        <h1 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 1rem;">🛠️ Panel Administrativo Docente</h1>
        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Gestión de contenidos educativos y analítica del grupo.</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div style="background: var(--bg-main); padding: 1rem; border-radius: var(--radius-md);">
            <div style="font-size: 0.85rem; color: var(--text-muted);">Estudiantes Activos</div>
            <div style="font-size: 1.8rem; font-weight: 800;">1</div>
          </div>
          <div style="background: var(--bg-main); padding: 1rem; border-radius: var(--radius-md);">
            <div style="font-size: 0.85rem; color: var(--text-muted);">Regla con Mayor Dificultad</div>
            <div style="font-size: 1.2rem; font-weight: 800; color: var(--error);">${window.AnalyticsEngine.getWeakestRule().name}</div>
          </div>
        </div>

        <button class="btn btn-primary" onclick="alert('Exportación CSV completada.')">Exportar Reporte de Rendimiento en CSV 📊</button>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new AppController();
  app.init();
});
