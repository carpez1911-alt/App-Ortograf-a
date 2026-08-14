window.AppController = (function() {
    // --- STATE ---
    let rootEl = null;
    let currentPracticeSession = null;
    let communityReadings = window.StorageManager?.get('community_readings', []) || [];

    // --- UTILS ---
    const getVar = (name) => `var(--${name})`;
    
    // --- STYLES ---
    // Inject dynamic hover and animation styles that inline styles can't handle perfectly
    const injectCoreStyles = () => {
        // Estilos migrados a main.css y components.css
        return;
    };

    // --- SHELL & NAVIGATION ---
    const renderShell = () => {
        const user = window.AppState?.user || { name: 'Estudiante' };
        const stats = window.AppState?.stats || { xp: 0, level: 1, streak: 0 };
        const levelInfo = window.GamificationEngine?.getLevel?.(user.username) || { level: stats.level || 1, name: 'Principiante' };
        
        // Settings para posición (Izquierda / Derecha)
        const sidebarPos = window.AppState?.settings?.sidebarPos || 'left';
        const sidebarClass = sidebarPos === 'right' ? 'app-sidebar pos-right' : 'app-sidebar';

        return `
            <div class="app-layout">
                <!-- SIDEBAR DRAWER OVERLAY -->
                <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
                
                <!-- SIDEBAR -->
                <aside class="${sidebarClass}" id="app-sidebar">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px;">
                        <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary); display: flex; align-items: center; gap: 10px;">
                            ✦ <span style="background: linear-gradient(90deg, var(--primary), var(--secondary)); -webkit-background-clip: text; color: transparent;">ORTOGRAFÍA</span>
                        </div>
                        <button class="btn" id="close-sidebar-btn" style="padding: 5px 15px; font-size: 1.2rem; background: transparent; color: var(--text-muted); border: none; box-shadow: none;">✖</button>
                    </div>
                    
                    <!-- Opción predefinida para cambiar el lado del menú -->
                    <div style="margin-bottom: 20px; font-size: 0.8rem; color: var(--text-muted); text-align: center;">
                        <button id="toggle-sidebar-pos-btn" style="background: transparent; border: 1px solid var(--border); padding: 5px 10px; border-radius: var(--radius-sm); cursor: pointer; color: var(--text-muted);">
                            Posición: ${sidebarPos === 'right' ? 'Derecha' : 'Izquierda'} 🔄
                        </button>
                    </div>

                    <nav style="display: flex; flex-direction: column; gap: 10px; flex: 1;" id="app-sidebar-nav">
                        ${renderNavItems()}
                    </nav>
                    <div style="margin-top: auto; padding-top: 20px; border-top: 2px solid var(--border);">
                        <button class="btn btn-secondary" data-action="logout" style="width: 100%; border-color: var(--danger); color: var(--danger);">
                            🚪 Cerrar Sesión
                        </button>
                    </div>
                </aside>
                
                <!-- MAIN CONTENT AREA -->
                <main class="app-main">
                    <!-- HEADER -->
                    <header class="app-header">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <button id="open-sidebar-btn" style="background: transparent; border: none; font-size: 1.8rem; cursor: pointer; color: var(--text-main);">
                                ☰
                            </button>
                            <h2 id="header-title" style="margin: 0; font-size: 1.25rem; font-weight: 700;">Dashboard</h2>
                        </div>
                        <div style="display: flex; align-items: center; gap: 20px;">
                            <div style="display: flex; align-items: center; gap: 5px; color: var(--danger-border); font-weight: 700; background: var(--surface-alt); padding: 5px 12px; border-radius: var(--radius-full);">
                                🔥 ${stats.streak !== undefined ? stats.streak : (user.streak || 0)}
                            </div>
                            <div style="display: flex; align-items: center; gap: 5px; color: var(--accent-border); font-weight: 700; background: var(--surface-alt); padding: 5px 12px; border-radius: var(--radius-full);">
                                ⭐ ${stats.xp !== undefined ? stats.xp : (user.xp || 0)} XP
                            </div>
                        </div>
                    </header>
                    
                    <!-- DYNAMIC VIEW CONTAINER -->
                    <div id="view-container" class="app-content"></div>
                </main>
                
                <!-- MOBILE BOTTOM NAV -->
                <nav class="app-bottom-nav" id="app-bottom-nav">
                    ${renderMobileNavItems()}
                </nav>
            </div>
        `;
    };

    // Sidebar Toggle Logic
    const initSidebarLogic = () => {
        const sidebar = document.getElementById('app-sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        const openBtn = document.getElementById('open-sidebar-btn');
        const closeBtn = document.getElementById('close-sidebar-btn');
        const togglePosBtn = document.getElementById('toggle-sidebar-pos-btn');

        const openSidebar = () => { sidebar.classList.add('open'); backdrop.classList.add('show'); };
        const closeSidebar = () => { sidebar.classList.remove('open'); backdrop.classList.remove('show'); };
        const toggleSidebarPos = () => {
            if (!window.AppState.settings) window.AppState.settings = {};
            window.AppState.settings.sidebarPos = window.AppState.settings.sidebarPos === 'right' ? 'left' : 'right';
            
            // Re-render shell to apply position
            if(window.AppState) window.AppState.save(); // just mock save
            renderCurrentView(); // this will re-render everything
        };

        if(openBtn) openBtn.onclick = openSidebar;
        if(closeBtn) closeBtn.onclick = closeSidebar;
        if(backdrop) backdrop.onclick = closeSidebar;
        if(togglePosBtn) togglePosBtn.onclick = toggleSidebarPos;
        
        // Auto-close on nav item click
        sidebar.querySelectorAll('[data-navigate]').forEach(el => {
            el.addEventListener('click', closeSidebar);
        });
    };

    const navConfig = [
        { id: 'dashboard', icon: '🏠', label: 'Inicio' },
        { id: 'readings', icon: '📚', label: 'Lecturas' },
        { id: 'repository', icon: '🔤', label: 'Repositorio' },
        { id: 'errors', icon: '📓', label: 'Errores' },
        { id: 'achievements', icon: '🏆', label: 'Logros' },
        { id: 'progress', icon: '📈', label: 'Progreso' },
        { id: 'rules', icon: '📋', label: 'Reglas' },
        { id: 'settings', icon: '⚙️', label: 'Ajustes' },
        { id: 'admin', icon: '🛡️', label: 'Admin' },
    ];

    const renderNavItems = () => {
        const currentView = window.AppState?.currentView || 'dashboard';
        return navConfig.map(nav => `
            <div data-navigate="${nav.id}" class="btn-hover" style="padding: 12px 16px; border-radius: var(--radius-md); display: flex; align-items: center; gap: 12px; font-weight: 600; cursor: pointer; background: ${currentView === nav.id ? 'var(--primary-light)' : 'transparent'}; color: ${currentView === nav.id ? '#fff' : 'var(--text-main)'}; transition: all 0.2s;">
                <span style="font-size: 1.2rem;">${nav.icon}</span> ${nav.label}
            </div>
        `).join('');
    };

    const renderMobileNavItems = () => {
        const mobileNavs = ['dashboard', 'readings', 'repository', 'errors', 'profile'];
        const currentView = window.AppState?.currentView || 'dashboard';
        return mobileNavs.map(id => {
            const nav = navConfig.find(n => n.id === id) || { id: 'profile', icon: '👤', label: 'Perfil' };
            const isActive = currentView === id;
            return `
                <div data-navigate="${nav.id}" style="display: flex; flex-direction: column; align-items: center; justify-content: center; color: ${isActive ? 'var(--primary)' : 'var(--text-muted)'}; font-size: 0.75rem; font-weight: 600; cursor: pointer;">
                    <span style="font-size: 1.5rem; margin-bottom: 2px;">${nav.icon}</span>
                    ${nav.label}
                </div>
            `;
        }).join('');
    };

    const setView = (viewId) => {
        if(window.AppState) window.AppState.setView(viewId);
        renderCurrentView();
    };

    const renderCurrentView = () => {
        if (!window.AuthManager?.isLoggedIn()) {
            rootEl.innerHTML = renderLogin();
            return;
        }

        // Ensure shell exists
        if (!document.querySelector('.app-layout')) {
            rootEl.innerHTML = renderShell();
            initSidebarLogic();
        } else {
            // Update nav active states
            const sidebar = document.querySelector('.app-sidebar nav');
            const bottomNav = document.querySelector('.app-bottom-nav');
            if(sidebar) sidebar.innerHTML = renderNavItems();
            if(bottomNav) bottomNav.innerHTML = renderMobileNavItems();
        }

        const container = document.getElementById('view-container');
        if (!container) return;
        
        const view = window.AppState?.currentView || 'dashboard';
        
        // Update header
        const headerTitle = document.getElementById('header-title');
        if(headerTitle) {
            const navItem = navConfig.find(n => n.id === view);
            headerTitle.innerText = navItem ? navItem.label : (view.charAt(0).toUpperCase() + view.slice(1));
        }

        // Render specific view
        let viewHtml = '';
        try {
            switch (view) {
                case 'dashboard': viewHtml = renderDashboard(); break;
                case 'practice': viewHtml = renderPractice(); break;
                case 'readings': viewHtml = renderReadings(); break;
                case 'errors': viewHtml = renderErrorsNotebook(); break;
                case 'repository': viewHtml = renderRepository(); break;
                case 'achievements': viewHtml = renderAchievements(); break;
                case 'progress': viewHtml = renderProgress(); break;
                case 'rules': viewHtml = renderRulesLibrary(); break;
                case 'settings': viewHtml = renderSettings(); break;
                case 'profile': viewHtml = renderProfile(); break;
                case 'admin': viewHtml = renderAdmin(); break;
                default: viewHtml = `<div>Vista no encontrada</div>`;
            }
        } catch (err) {
            console.error('Error rendering view:', err);
            viewHtml = `<div style="padding: 40px; text-align: center; color: var(--error);">
                <h2>Ocurrió un error al cargar la vista</h2>
                <p>${err.message}</p>
            </div>`;
        }
        
        container.innerHTML = viewHtml;
        window.scrollTo(0,0);
    };

    // --- VIEWS ---

    const renderLogin = () => {
        const avatars = window.AVATARS || [{id: 1, icon: '👽', name: 'Alien'}, {id: 2, icon: '🤖', name: 'Robot'}];
        
        return `
            <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--bg-main) 0%, var(--primary-light) 100%); padding: 20px;">
                <div class="animate-in" style="background: var(--bg-surface); padding: 40px; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); width: 100%; max-width: 450px; text-align: center;">
                    <div style="font-size: 3rem; margin-bottom: 10px;">✦</div>
                    <h1 style="background: linear-gradient(90deg, var(--primary), var(--secondary)); -webkit-background-clip: text; color: transparent; margin-top: 0; font-size: 1.8rem; font-weight: 800;">ORTOGRAFÍA INTELIGENTE</h1>
                    <p style="color: var(--text-muted); margin-bottom: 30px;">Domina la ortografía mientras juegas</p>
                    
                    <form id="login-form" style="display: flex; flex-direction: column; gap: 20px; text-align: left;">
                        <div>
                            <label style="font-weight: 600; font-size: 0.9rem; color: var(--text-main); display: block; margin-bottom: 8px;">Nombre Completo</label>
                            <input type="text" id="login-name" required placeholder="Ej. Juan Pérez" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 1rem; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='var(--border-color)'">
                        </div>
                        <div>
                            <label style="font-weight: 600; font-size: 0.9rem; color: var(--text-main); display: block; margin-bottom: 8px;">Usuario</label>
                            <input type="text" id="login-username" required placeholder="Ej. juanp123" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 1rem; outline: none;">
                        </div>
                        <div>
                            <label style="font-weight: 600; font-size: 0.9rem; color: var(--text-main); display: block; margin-bottom: 8px;">Contraseña</label>
                            <input type="password" id="login-password" required placeholder="••••••••" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 1rem; outline: none;">
                        </div>
                        
                        <div>
                            <label style="font-weight: 600; font-size: 0.9rem; color: var(--text-main); display: block; margin-bottom: 8px;">Elige tu Avatar</label>
                            <div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
                                ${avatars.map((a, i) => `
                                    <div class="avatar-option" data-avatar="${a.icon}" style="width: 50px; height: 50px; border-radius: 50%; font-size: 1.8rem; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 2px solid ${i===0 ? 'var(--primary)' : 'var(--border-color)'}; transition: all 0.2s;">
                                        ${a.icon}
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <button type="submit" class="btn-hover" style="margin-top: 10px; width: 100%; padding: 16px; background: linear-gradient(90deg, var(--primary), var(--secondary)); color: white; border: none; border-radius: var(--radius-full); font-size: 1.1rem; font-weight: 700; box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);">
                            Comenzar a aprender 🚀
                        </button>
                    </form>
                </div>
            </div>
        `;
    };

    const renderDashboard = () => {
        const user = window.AppState?.user || { name: 'Estudiante', level: 1, xp: 0, streak: 0 };
        const weakestRules = window.ErrorEngine?.getWeakestRules(user.username, 3) || [];
        const missions = window.GamificationEngine?.getDailyMissions(user.username) || [];
        const rec = window.AdaptiveEngine?.getDailyRecommendation(user.username) || { text: 'Domina 10 palabras nuevas', type: 'general', difficulty: 'medium' };
        const levelName = window.GamificationEngine?.getLevel?.(user.username)?.name || 'Guardián de palabras';
        
        // Take the first mission as today's main mission
        const mainMission = missions[0] || { title: rec.text, progress: 8, target: 10, xp: 50 };
        const progressPct = Math.min(100, (mainMission.progress / mainMission.target) * 100);

        return `
            <div class="animate-in" style="display: flex; flex-direction: column; gap: var(--space-xl);">
                
                <!-- MASCOT GREETING -->
                <div class="mascot-container">
                    <div class="mascot">🦊</div>
                    <div class="mascot-bubble">
                        ¡Hola ${user.name.split(' ')[0]}! 👋 Tu misión de hoy es: <span style="color: var(--primary); font-weight: 800;">"${mainMission.title}"</span>. ¡Tú puedes lograrlo!
                    </div>
                </div>

                <!-- HERO STATS (App Style) -->
                <div class="card" style="background: linear-gradient(135deg, var(--surface) 0%, var(--surface-alt) 100%);">
                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
                        <div style="flex: 1; min-width: 250px;">
                            <h2 style="margin: 0 0 10px 0; font-size: 1.5rem;">Tu misión de hoy:</h2>
                            <p style="font-size: 1.2rem; font-weight: 700; color: var(--text-main); margin-bottom: 10px;">“${mainMission.title}”</p>
                            
                            <div class="progress-container">
                                <div class="progress-bar" style="width: ${progressPct}%;"></div>
                            </div>
                            <div style="text-align: right; font-weight: 700; color: var(--text-muted); font-size: 0.9rem;">${Math.round(progressPct)}%</div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <div style="background: var(--surface); padding: 15px; border-radius: var(--radius-lg); border: 2px solid var(--border); text-align: center;">
                                <div style="font-size: 1.5rem; margin-bottom: 5px;">🔥</div>
                                <div style="font-weight: 800; font-size: 1.2rem; color: var(--danger-border);">${user.streak} días</div>
                                <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Racha</div>
                            </div>
                            <div style="background: var(--surface); padding: 15px; border-radius: var(--radius-lg); border: 2px solid var(--border); text-align: center;">
                                <div style="font-size: 1.5rem; margin-bottom: 5px;">⭐</div>
                                <div style="font-weight: 800; font-size: 1.2rem; color: var(--accent-border);">${user.xp}</div>
                                <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">XP Total</div>
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 20px; padding-top: 20px; border-top: 2px dashed var(--border); display: flex; justify-content: space-between; align-items: center;">
                        <div style="font-weight: 800; color: var(--primary-border); font-size: 1.2rem;">🏆 Nivel: ${levelName}</div>
                        <button class="btn" data-action="start-practice" data-type="adaptive">¡Empezar ahora! 🚀</button>
                    </div>
                </div>

                <div class="grid-responsive">
                    <!-- EDUCATIONAL BANNERS EXAMPLES -->
                    <div class="educational-banner b-v card-hover">
                        <div style="font-size: 3rem;">🌲</div>
                        <div class="banner-content" style="flex: 1;">
                            <h2 style="font-size: 1.5rem;">Bosque de Palabras</h2>
                            <p style="margin-bottom: 10px; font-weight: 600;">Domina la B y la V.</p>
                            <button class="btn btn-secondary" style="background: rgba(255,255,255,0.2); color: white; border-color: rgba(255,255,255,0.4);" data-action="start-practice" data-rule="USO_B_V">Explorar</button>
                        </div>
                    </div>

                    <div class="educational-banner tildes card-hover">
                        <div style="font-size: 3rem;">🏰</div>
                        <div class="banner-content" style="flex: 1;">
                            <h2 style="font-size: 1.5rem;">Castillo de Palabras</h2>
                            <p style="margin-bottom: 10px; font-weight: 600;">Acentuación y tildes.</p>
                            <button class="btn btn-secondary" style="background: rgba(255,255,255,0.2); color: white; border-color: rgba(255,255,255,0.4);" data-action="start-practice" data-rule="ACENTUACION">Conquistar</button>
                        </div>
                    </div>
                    
                    <div class="educational-banner h card-hover">
                        <div style="font-size: 3rem;">🚪</div>
                        <div class="banner-content" style="flex: 1;">
                            <h2 style="font-size: 1.5rem;">Puerta Misteriosa</h2>
                            <p style="margin-bottom: 10px; font-weight: 600;">El misterio de la H.</p>
                            <button class="btn btn-secondary" style="background: rgba(255,255,255,0.2); color: white; border-color: rgba(255,255,255,0.4);" data-action="start-practice" data-rule="USO_H">Descubrir</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    };

    // --- PRACTICE FLOW ---

    const startPracticeSession = (params) => {
        let exercises = [];
        try {
            const Engine = window.ExerciseEngine || window.ExerciseGenerator;
            if (!Engine) throw new Error("No Engine found");

            if (params.type === 'adaptive') {
                const config = window.AdaptiveEngine?.getNextExerciseParams(window.AppState?.user?.username) || { count: 10 };
                exercises = Engine.generateSet(config) || [];
            } else if (params.ruleId) {
                exercises = Engine.generateSet({ count: 10, ruleId: params.ruleId }) || [];
            } else if (params.readingContent) {
                exercises = Engine.generateSet({ count: 10, readingContent: params.readingContent }) || [];
            } else {
                exercises = Engine.generateSet({ count: 10 }) || [];
            }
        } catch (e) {
            console.error('Error generating exercises', e);
        }

        if (!exercises || exercises.length === 0) {
            // Fallback mock exercise for demonstration
            exercises = [{
                id: 1, type: 'MULTIPLE_CHOICE', word: 'canción', 
                question: '¿Cuál es la forma correcta?',
                options: ['cancion', 'canción', 'cansión'],
                correctAnswer: 'canción', ruleId: 'ACENTUACION_AGUDAS'
            }];
        }

        currentPracticeSession = {
            exercises,
            currentIndex: 0,
            score: 0,
            xpEarned: 0,
            errors: []
        };
        
        window.AppState.setView('practice'); // Will call renderCurrentView
    };

    const renderPractice = () => {
        if (!currentPracticeSession) return `<div>Error: No session active. <button data-navigate="dashboard" class="btn">Volver</button></div>`;
        
        const session = currentPracticeSession;
        
        if (session.currentIndex >= session.exercises.length) {
            return renderPracticeSummary();
        }

        const exercise = session.exercises[session.currentIndex];
        const progressPct = ((session.currentIndex) / session.exercises.length) * 100;

        let inputHtml = '';
        const multipleChoiceTypes = ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'CLASSIFY_ACCENT', 'SELECT_CORRECT', 'COMPLETE_SENTENCE'];
        
        if (multipleChoiceTypes.includes(exercise.type) && exercise.options) {
            inputHtml = `<div class="exercise-options">
                ${(exercise.options || []).map(opt => `
                    <button class="btn option-btn" data-answer="${opt}" style="background-color: var(--surface); color: var(--text-main); border: 2px solid var(--border); border-bottom: 4px solid var(--border); padding: var(--space-xl); font-size: 1.5rem; border-radius: var(--radius-xl); text-transform: none;">
                        ${opt}
                    </button>
                `).join('')}
            </div>`;
        } else {
            inputHtml = `
                <div style="max-width: 500px; margin: 0 auto;">
                    <input type="text" id="text-answer-input" placeholder="Escribe tu respuesta..." style="width: 100%; padding: var(--space-xl); border: 2px solid var(--border); border-radius: var(--radius-lg); font-size: 1.5rem; text-align: center; margin-bottom: var(--space-lg); box-shadow: var(--shadow-sm); outline: none;">
                    <button class="btn" data-action="submit-text-answer" style="width: 100%;">COMPROBAR</button>
                </div>
            `;
        }

        return `
            <div class="animate-in exercise-wrapper">
                <!-- TOP BAR (Level, Progress, Streak) -->
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-xl); padding: 0 var(--space-md);">
                    <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary-border);">
                        ⭐ Nivel ${window.AppState?.stats?.level || window.AppState?.user?.level || 1}
                    </div>
                    <div class="progress-container" style="flex: 1; margin: 0 var(--space-xl); max-width: 400px; height: 18px;">
                        <div class="progress-bar" style="width: ${progressPct}%;"></div>
                    </div>
                    <div style="font-size: 1.5rem; font-weight: 800; color: var(--danger-border);">
                        🔥 ${window.AppState?.stats?.streak !== undefined ? window.AppState.stats.streak : (window.AppState?.user?.streak || 0)}
                    </div>
                </div>

                <!-- MAIN QUESTION AREA -->
                <div style="padding: var(--space-xl) 0;">
                    <h2 style="font-size: 2rem; color: var(--text-main); margin-bottom: var(--space-md);">
                        ${exercise.question || '¿Cuál es la forma correcta?'}
                    </h2>
                    
                    ${exercise.word ? `<div class="exercise-word-large">${exercise.word}</div>` : ''}
                    
                    ${inputHtml}
                </div>

                <!-- REWARD OVERLAY (Handled in handleAnswer) -->
                <div id="reward-overlay-container" class="reward-overlay">
                    <div style="display: flex; align-items: center; gap: var(--space-md); flex: 1;">
                        <div id="reward-icon" style="font-size: 3rem; background: white; border-radius: 50%; padding: 10px; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">✨</div>
                        <div>
                            <h3 id="reward-title" style="margin: 0; font-size: 1.8rem; font-weight: 800;"></h3>
                            <p id="reward-text" style="margin: 0; font-size: 1.1rem; font-weight: 600;"></p>
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <button id="reward-report-btn" class="btn btn-outline" data-action="report-exercise" data-id="${exercise.id || ''}" style="background: transparent; color: var(--error); border-color: var(--error); display: none;">
                            🚩 Reportar
                        </button>
                        <button id="reward-next-btn" class="btn" style="background: white; border-bottom: 4px solid rgba(0,0,0,0.1); color: var(--text-main); display: none;">
                            CONTINUAR
                        </button>
                    </div>
                </div>
            </div>
        `;
    };

    const handleAnswer = (answer, btnElement = null) => {
        if (!currentPracticeSession) return;
        
        const session = currentPracticeSession;
        const exercise = session.exercises[session.currentIndex];
        
        // Evaluate
        let isCorrect = false;
        let explanation = 'Respuesta incorrecta.';
        
        const Engine = window.ExerciseEngine || window.ExerciseGenerator;
        if (Engine && typeof Engine.validateAnswer === 'function') {
            const result = Engine.validateAnswer(exercise, answer);
            isCorrect = result.isCorrect;
            
            let detailedFeedback = '';
            if (!isCorrect && window.OrthoEvaluator) {
                const orthoResult = window.OrthoEvaluator.evaluate(answer, exercise.correctAnswer, exercise.type, exercise.ruleId);
                detailedFeedback = orthoResult.explanation ? (orthoResult.explanation + '<br><br>') : '';
            }
            
            explanation = detailedFeedback + (result.explanation || `La correcta era: ${exercise.correctAnswer}`);
        } else if (window.OrthoEvaluator) {
            const result = window.OrthoEvaluator.evaluate(answer, exercise.correctAnswer, exercise.type, exercise.ruleId);
            isCorrect = result.isCorrect;
            explanation = result.explanation || explanation;
        } else {
            isCorrect = (String(answer).toLowerCase() === String(exercise.correctAnswer).toLowerCase());
            explanation = isCorrect ? '¡Excelente!' : `La correcta era: ${exercise.correctAnswer}`;
        }

        // Disable inputs
        document.querySelectorAll('.option-btn, #text-answer-input, [data-action="submit-text-answer"]').forEach(el => {
            el.style.pointerEvents = 'none';
            if (el.tagName === 'INPUT') el.disabled = true;
        });

        // UI Updates for Premium Rewards
        const overlay = document.getElementById('reward-overlay-container');
        const icon = document.getElementById('reward-icon');
        const title = document.getElementById('reward-title');
        const text = document.getElementById('reward-text');
        const nextBtn = document.getElementById('reward-next-btn');
        const reportBtn = document.getElementById('reward-report-btn');
        
        overlay.classList.add('show');
        overlay.classList.remove('success', 'error');

        if (isCorrect) {
            session.score++;
            const xp = 10;
            session.xpEarned += xp;
            window.GamificationEngine?.addXp(window.AppState?.user?.username, xp, 'Ejercicio correcto');
            
            if (btnElement) {
                btnElement.classList.add('correct');
            }
            
            overlay.classList.add('success');
            icon.innerHTML = '✨';
            title.innerHTML = '¡Excelente!';
            text.innerHTML = `+${xp} XP`;
            nextBtn.style.display = 'none'; 
            if(reportBtn) reportBtn.style.display = 'none';

            if(window.playSound) window.playSound('correct');
            if(window.showConfetti) window.showConfetti();
            
            // Auto advance
            const delay = window.APP_CONFIG?.AUTO_ADVANCE_DELAY || 1500;
            setTimeout(() => {
                overlay.classList.remove('show');
                setTimeout(() => {
                    session.currentIndex++;
                    renderCurrentView();
                }, 300);
            }, delay);
            
        } else {
            window.ErrorEngine?.recordError(window.AppState?.user?.username, exercise.correctAnswer, answer, exercise.ruleId, exercise.type);
            session.errors.push(exercise);

            if (btnElement) {
                btnElement.classList.add('wrong');
            }
            
            // Find correct button to highlight
            document.querySelectorAll('.option-btn').forEach(btn => {
                if (btn.dataset.answer === exercise.correctAnswer) {
                    btn.classList.add('correct');
                }
            });

            overlay.classList.add('error');
            icon.innerHTML = '💡';
            title.innerHTML = 'Sigue practicando';
            text.innerHTML = explanation;
            
            nextBtn.style.display = 'block';
            nextBtn.classList.add('error');
            if(reportBtn) reportBtn.style.display = 'block';

            nextBtn.onclick = () => {
                overlay.classList.remove('show');
                setTimeout(() => {
                    session.currentIndex++;
                    renderCurrentView();
                }, 300);
            };

            if(window.playSound) window.playSound('incorrect');
        }
    };

    const renderPracticeSummary = () => {
        const s = currentPracticeSession;
        const accuracy = Math.round((s.score / s.exercises.length) * 100);
        
        window.GamificationEngine?.updateStreak(window.AppState?.user?.username);
        window.GamificationEngine?.checkAchievements(window.AppState?.user?.username);

        return `
            <div class="animate-in" style="max-width: 600px; margin: 40px auto; text-align: center; background: var(--bg-surface); padding: 50px 30px; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg);">
                <div style="font-size: 4rem; margin-bottom: 20px;">🎉</div>
                <h2 style="font-size: 2rem; margin: 0 0 10px 0; color: var(--text-main);">¡Sesión Completada!</h2>
                
                <div style="display: flex; justify-content: center; gap: 30px; margin: 40px 0;">
                    <div>
                        <div style="font-size: 2.5rem; font-weight: 800; color: var(--success);">${accuracy}%</div>
                        <div style="color: var(--text-muted); font-weight: 600;">Precisión</div>
                    </div>
                    <div>
                        <div style="font-size: 2.5rem; font-weight: 800; color: var(--primary);">+${s.xpEarned}</div>
                        <div style="color: var(--text-muted); font-weight: 600;">XP Ganados</div>
                    </div>
                </div>

                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button class="btn-hover" data-navigate="dashboard" style="padding: 14px 28px; background: var(--bg-main); color: var(--text-main); border: 1px solid var(--border-color); border-radius: var(--radius-full); font-weight: 700; font-size: 1.1rem;">
                        Volver al Inicio
                    </button>
                    <button class="btn-hover" data-action="start-practice" data-type="adaptive" style="padding: 14px 28px; background: linear-gradient(90deg, var(--primary), var(--secondary)); color: white; border: none; border-radius: var(--radius-full); font-weight: 700; font-size: 1.1rem; box-shadow: var(--shadow-md);">
                        Seguir Practicando
                    </button>
                </div>
            </div>
        `;
    };


    // --- READINGS VIEW ---

    const renderReadings = () => {
        const official = window.READINGS_DATA || [];
        
        return `
            <div class="animate-in">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                    <h2 style="margin: 0;">Biblioteca de Lecturas</h2>
                    <button class="btn-hover" data-action="open-reading-modal" style="padding: 10px 20px; background: var(--primary); color: white; border: none; border-radius: var(--radius-full); font-weight: 600;">
                        + Crear Nueva Lectura
                    </button>
                </div>

                <h3 style="margin-top: 30px; color: var(--text-muted);">Oficiales</h3>
                <div class="grid-responsive" style="margin-bottom: 40px;">
                    ${official.map(r => renderReadingCard(r, false)).join('')}
                </div>

                <h3 style="margin-top: 30px; color: var(--text-muted);">Comunidad</h3>
                <div class="grid-responsive">
                    ${communityReadings.length > 0 ? communityReadings.map(r => renderReadingCard(r, true)).join('') : '<p style="color: var(--text-muted); grid-column: 1/-1;">Aún no hay lecturas de la comunidad.</p>'}
                </div>

                <!-- Create Reading Modal -->
                <div id="create-reading-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center;">
                    <div class="animate-in" style="background: var(--bg-surface); padding: 30px; border-radius: var(--radius-lg); width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-lg);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                            <h3 style="margin: 0; font-size: 1.5rem;">Nueva Lectura</h3>
                            <button data-action="close-reading-modal" style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
                        </div>
                        <form id="create-reading-form" style="display: flex; flex-direction: column; gap: 15px;">
                            <input type="text" id="r-title" placeholder="Título" required style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <input type="text" id="r-author" placeholder="Autor / Creador" required style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                                <input type="text" id="r-ref" placeholder="Referencia / Créditos" style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            </div>
                            <input type="url" id="r-url" placeholder="URL de Fuente (Opcional)" style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <select id="r-level" style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                                    <option value="Fácil">Nivel: Fácil</option>
                                    <option value="Medio">Nivel: Medio</option>
                                    <option value="Difícil">Nivel: Difícil</option>
                                </select>
                                <input type="text" id="r-icon" placeholder="Icono (ej. 📖)" value="📖" required style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
                            </div>
                            
                            <textarea id="r-content" placeholder="Texto de la lectura..." required rows="6" style="padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-color); font-family: inherit;"></textarea>
                            
                            <button type="submit" class="btn-hover" style="padding: 15px; background: var(--primary); color: white; border: none; border-radius: var(--radius-md); font-weight: 700; font-size: 1.1rem; margin-top: 10px;">Guardar Lectura</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    };

    const renderReadingCard = (r, isCommunity) => `
        <div class="card-hover" style="background: var(--bg-surface); border-radius: var(--radius-lg); padding: 20px; box-shadow: var(--shadow-sm); border: 1px solid var(--border-color); display: flex; flex-direction: column;">
            <div style="font-size: 2.5rem; margin-bottom: 10px;">${r.icon || r.image || '📄'}</div>
            <h4 style="margin: 0 0 5px 0; font-size: 1.2rem;">${r.title}</h4>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">Por: ${r.author || 'Anónimo'} | Nivel: ${r.level}</div>
            ${isCommunity ? `<div style="color: var(--warning); font-size: 0.9rem; margin-bottom: 15px;">⭐ ${r.rating || 'Nuevo'}</div>` : ''}
            <div style="flex: 1;"></div>
            <button class="btn-hover" data-action="practice-reading" data-id="${r.id}" style="width: 100%; padding: 10px; background: var(--primary-light); color: white; border: none; border-radius: var(--radius-md); font-weight: 600;">
                Practicar con este texto
            </button>
        </div>
    `;

    // --- OTHER VIEWS (Simplified for space but fulfilling requirements) ---

    const renderErrorsNotebook = () => {
        const errors = window.AppState?.errorNotebook || window.ErrorEngine?.getErrors(window.AppState?.user?.username) || [];
        return `
            <div class="animate-in">
                <h2 style="margin-top: 0;">Cuaderno de Errores</h2>
                <p style="color: var(--text-muted); margin-bottom: 30px;">Tus errores son escalones hacia el éxito.</p>
                
                ${errors.length === 0 ? `
                    <div style="text-align: center; padding: 50px; background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
                        <div style="font-size: 3rem; margin-bottom: 15px;">🌟</div>
                        <h3 style="color: var(--text-main);">¡Cuaderno en blanco!</h3>
                        <p style="color: var(--text-muted);">No tienes errores registrados actualmente.</p>
                    </div>
                ` : `
                    <div class="grid-responsive">
                        ${errors.map(e => `
                            <div class="card-hover" style="background: var(--bg-surface); padding: 20px; border-radius: var(--radius-md); border-left: 4px solid var(--error); box-shadow: var(--shadow-sm);">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                                    <strong style="font-size: 1.2rem;">${e.correctWord || e.word}</strong>
                                    <span style="color: var(--text-muted); font-size: 0.85rem;">Regla: ${e.ruleId}</span>
                                </div>
                                <div style="background: rgba(239, 68, 68, 0.1); padding: 10px; border-radius: var(--radius-md); color: var(--error); font-size: 0.9rem; margin-bottom: 15px;">
                                    Tu respuesta: <del>${e.userAnswer}</del>
                                </div>
                                <button class="btn-hover" data-action="start-practice" data-rule="${e.ruleId}" style="width: 100%; padding: 8px; background: transparent; border: 1px solid var(--primary); color: var(--primary); border-radius: var(--radius-md); font-weight: 600;">
                                    Practicar esta regla
                                </button>
                            </div>
                        `).join('')}
                    </div>
                `}
            </div>
        `;
    };

    const renderRepository = () => {
        // Just mock a few words to avoid massive DOM if bank is huge
        const words = (window.WORDS_BANK || []).slice(0, 50); 
        const total = window.WORDS_BANK?.length || 0;
        return `
            <div class="animate-in">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h2 style="margin: 0;">Repositorio de Palabras</h2>
                    <div style="background: var(--primary-light); color: white; padding: 5px 15px; border-radius: var(--radius-full); font-weight: 700; font-size: 0.9rem;">
                        ${total} palabras
                    </div>
                </div>
                <input type="text" placeholder="🔍 Buscar palabra..." style="width: 100%; padding: 15px; border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 1.1rem; margin-bottom: 30px; box-shadow: var(--shadow-sm);">
                
                <div class="grid-responsive">
                    ${words.length ? words.map(w => `
                        <div style="background: var(--bg-surface); padding: 15px; border-radius: var(--radius-md); border: 1px solid var(--border-color); box-shadow: var(--shadow-sm);">
                            <div style="font-weight: 700; font-size: 1.2rem; color: var(--primary); margin-bottom: 5px;">${w.word}</div>
                            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 10px;">${w.category || ''} • ${w.accentType || ''}</div>
                            <div style="font-size: 0.95rem; color: var(--text-main);">${w.explanation || w.example || ''}</div>
                        </div>
                    `).join('') : '<p>Repositorio vacío.</p>'}
                </div>
            </div>
        `;
    };

    const renderAchievements = () => {
        const achievements = window.ACHIEVEMENTS_DATA || window.GamificationEngine?.ACHIEVEMENTS || [];
        const userUnlocked = window.AppState?.unlockedAchievements || [];
        
        return `
            <div class="animate-in">
                <h2 style="margin-top: 0; margin-bottom: 30px;">Tus Logros</h2>
                <div class="grid-responsive">
                    ${achievements.map(a => {
                        const isUnlocked = userUnlocked.includes(a.id);
                        return `
                        <div class="card-hover ${isUnlocked ? 'glow-effect' : ''}" style="background: var(--bg-surface); padding: 25px; border-radius: var(--radius-lg); text-align: center; border: 1px solid ${isUnlocked ? 'var(--warning)' : 'var(--border-color)'}; opacity: ${isUnlocked ? 1 : 0.6}; filter: ${isUnlocked ? 'none' : 'grayscale(1)'}; box-shadow: var(--shadow-md);">
                            <div style="font-size: 3.5rem; margin-bottom: 15px;">${a.icon || '🏆'}</div>
                            <h4 style="margin: 0 0 10px 0; font-size: 1.1rem; color: ${isUnlocked ? 'var(--warning)' : 'var(--text-main)'};">${a.name}</h4>
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">${a.description}</p>
                        </div>
                    `}).join('')}
                </div>
            </div>
        `;
    };

    const renderProgress = () => {
        const user = window.AppState?.user || {};
        const stats = window.AppState?.stats || { totalExercises: 0, accuracy: 0, errorsFixed: 0 };
        return `
            <div class="animate-in">
                <h2 style="margin-top: 0; margin-bottom: 30px;">Análisis de Progreso</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px;">
                    <div style="background: linear-gradient(135deg, var(--primary), var(--secondary)); padding: 25px; border-radius: var(--radius-lg); color: white; text-align: center; box-shadow: var(--shadow-md);">
                        <div style="font-size: 2.5rem; font-weight: 800; margin-bottom: 5px;">${stats.totalExercises}</div>
                        <div style="font-size: 0.9rem; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Ejercicios</div>
                    </div>
                    <div style="background: linear-gradient(135deg, var(--success), #059669); padding: 25px; border-radius: var(--radius-lg); color: white; text-align: center; box-shadow: var(--shadow-md);">
                        <div style="font-size: 2.5rem; font-weight: 800; margin-bottom: 5px;">${stats.accuracy}%</div>
                        <div style="font-size: 0.9rem; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Precisión Global</div>
                    </div>
                    <div style="background: linear-gradient(135deg, var(--warning), #d97706); padding: 25px; border-radius: var(--radius-lg); color: white; text-align: center; box-shadow: var(--shadow-md);">
                        <div style="font-size: 2.5rem; font-weight: 800; margin-bottom: 5px;">${user.streak || 0}</div>
                        <div style="font-size: 0.9rem; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Racha Actual</div>
                    </div>
                </div>
            </div>
        `;
    };

    const renderRulesLibrary = () => {
        const rules = window.Rules || [];
        return `
            <div class="animate-in">
                <h2 style="margin-top: 0; margin-bottom: 30px;">Biblioteca de Reglas</h2>
                <div class="grid-responsive">
                    ${rules.map(r => `
                        <div class="card-hover" style="background: var(--bg-surface); padding: 25px; border-radius: var(--radius-lg); border-top: 4px solid var(--primary); box-shadow: var(--shadow-sm);">
                            <h3 style="margin: 0 0 10px 0; color: var(--primary);">${r.name}</h3>
                            <p style="color: var(--text-main); font-size: 0.95rem; margin-bottom: 15px;">${r.description || r.explanation}</p>
                            ${r.tip ? `<div style="background: var(--bg-main); padding: 10px; border-radius: var(--radius-md); font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">💡 ${r.tip}</div>` : ''}
                            <button class="btn-hover" data-action="start-practice" data-rule="${r.id}" style="width: 100%; padding: 10px; background: transparent; border: 1px solid var(--primary); color: var(--primary); border-radius: var(--radius-md); font-weight: 600;">
                                Practicar
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    };

    const renderProfile = () => {
        const user = window.AppState?.user || {};
        return `
            <div class="animate-in" style="max-width: 600px; margin: 0 auto; background: var(--bg-surface); padding: 40px; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); text-align: center;">
                <div style="width: 120px; height: 120px; border-radius: 50%; background: var(--bg-main); display: flex; align-items: center; justify-content: center; font-size: 4rem; margin: 0 auto 20px auto; border: 4px solid var(--primary);">
                    ${user.avatar || '👤'}
                </div>
                <h2 style="margin: 0 0 5px 0; font-size: 2rem;">${user.name}</h2>
                <p style="color: var(--text-muted); margin: 0 0 30px 0;">@${user.username}</p>
                
                <div style="display: flex; justify-content: center; gap: 20px; margin-bottom: 40px;">
                    <div style="background: var(--primary-light); color: white; padding: 10px 20px; border-radius: var(--radius-full); font-weight: 700;">Nivel ${user.level}</div>
                    <div style="background: var(--warning); color: white; padding: 10px 20px; border-radius: var(--radius-full); font-weight: 700;">${user.xp} XP</div>
                </div>

                <button class="btn-hover" data-action="logout" style="padding: 12px 30px; background: transparent; border: 2px solid var(--error); color: var(--error); border-radius: var(--radius-full); font-weight: 700; font-size: 1.1rem;">
                    Cerrar Sesión
                </button>
            </div>
        `;
    };

    const renderSettings = () => {
        return `
            <div class="animate-in" style="max-width: 600px; margin: 0 auto; background: var(--bg-surface); padding: 40px; border-radius: var(--radius-lg); box-shadow: var(--shadow-md);">
                <h2 style="margin-top: 0; margin-bottom: 30px; border-bottom: 1px solid var(--border-color); padding-bottom: 15px;">Ajustes de Accesibilidad y App</h2>
                
                <div style="display: flex; flex-direction: column; gap: 25px;">
                    <div>
                        <label style="display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 10px;">
                            <span>Tamaño de fuente</span>
                            <span id="font-val">1.0x</span>
                        </label>
                        <input type="range" min="0.8" max="1.4" step="0.1" value="1.0" style="width: 100%;" oninput="document.getElementById('font-val').innerText = this.value + 'x'; window.AccessibilityManager?.setFontScale(this.value)">
                    </div>

                    <div>
                        <label style="display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 10px;">
                            <span>Velocidad de Lectura (TTS)</span>
                            <span id="tts-val">1.0x</span>
                        </label>
                        <input type="range" min="0.5" max="2.0" step="0.1" value="1.0" style="width: 100%;" oninput="document.getElementById('tts-val').innerText = this.value + 'x'; window.AccessibilityManager?.setTTSRate(this.value)">
                    </div>

                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <span style="font-weight: 600;">Modo Oscuro</span>
                        <input type="checkbox" id="dark-mode-toggle" onchange="document.body.classList.toggle('dark-mode', this.checked); window.AccessibilityManager?.toggleDarkMode()" style="width: 20px; height: 20px;">
                    </div>
                    
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <span style="font-weight: 600;">Animaciones</span>
                        <input type="checkbox" checked onchange="window.AccessibilityManager?.setAnimations(this.checked)" style="width: 20px; height: 20px;">
                    </div>

                    <button class="btn-hover" style="margin-top: 20px; padding: 15px; background: var(--primary); color: white; border: none; border-radius: var(--radius-md); font-weight: 700;">
                        Guardar Configuración
                    </button>
                </div>
            </div>
        `;
    };

    const renderAdmin = () => {
        const reports = window.ReportSystem?.getReports() || [];
        return `
            <div class="animate-in">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                    <h2 style="margin: 0;">Panel de Administración</h2>
                    <button class="btn-hover" style="padding: 10px 20px; background: var(--success); color: white; border: none; border-radius: var(--radius-full); font-weight: 600;">
                        📥 Exportar Datos
                    </button>
                </div>
                
                <h3 style="color: var(--text-muted);">Reportes de Usuarios (${reports.length})</h3>
                <div style="background: var(--bg-surface); border-radius: var(--radius-md); border: 1px solid var(--border-color); overflow: hidden;">
                    ${reports.length ? reports.map(r => `
                        <div style="padding: 15px 20px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <strong style="color: var(--error);">ID Ejercicio: ${r.exerciseId}</strong>
                                <div style="font-size: 0.9rem; color: var(--text-main); margin-top: 5px;">${r.reason || 'Sin detalles'}</div>
                            </div>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">${r.date || 'Reciente'}</span>
                        </div>
                    `).join('') : '<div style="padding: 30px; text-align: center; color: var(--text-muted);">No hay reportes pendientes.</div>'}
                </div>
            </div>
        `;
    };

    // --- EVENTS & INIT ---

    const handleGlobalClicks = (e) => {
        // Handle Navigation
        const navTarget = e.target.closest('[data-navigate]');
        if (navTarget) {
            const view = navTarget.dataset.navigate;
            setView(view);
            return;
        }

        // Handle Actions
        const actionTarget = e.target.closest('[data-action]');
        if (actionTarget) {
            const action = actionTarget.dataset.action;
            
            if (action === 'logout') {
                if(window.AuthManager) window.AuthManager.logout();
                if(window.AppState) window.AppState.setUser(null);
                renderCurrentView();
            }
            else if (action === 'start-practice') {
                const type = actionTarget.dataset.type;
                const rule = actionTarget.dataset.rule;
                startPracticeSession({ type, ruleId: rule });
            }
            else if (action === 'practice-reading') {
                const readingId = actionTarget.dataset.id;
                // Buscar en lecturas oficiales y en las de la comunidad
                const official = window.READINGS_DATA || [];
                const reading = official.find(r => r.id === readingId) || communityReadings.find(r => r.id === readingId);
                
                if (reading && reading.content) {
                    startPracticeSession({ readingContent: reading.content });
                } else {
                    if (window.showToast) window.showToast('No se pudo cargar el texto de la lectura', 'error');
                }
            }
            else if (action === 'open-reading-modal') {
                document.getElementById('create-reading-modal').style.display = 'flex';
            }
            else if (action === 'close-reading-modal') {
                document.getElementById('create-reading-modal').style.display = 'none';
            }
            else if (action === 'report-exercise') {
                if (window.ReportSystem) window.ReportSystem.submitReport({ exerciseId: actionTarget.dataset.id, reason: 'Reportado por usuario' });
                if (window.showToast) window.showToast('Ejercicio reportado. ¡Gracias!', 'info');
                actionTarget.style.color = 'var(--error)';
            }
            else if (action === 'submit-text-answer') {
                const input = document.getElementById('text-answer-input');
                if (input && input.value.trim() !== '') {
                    handleAnswer(input.value.trim().toLowerCase());
                }
            }
            return;
        }

        // Handle option clicks in practice
        const optionBtn = e.target.closest('.option-btn');
        if (optionBtn) {
            handleAnswer(optionBtn.dataset.answer, optionBtn);
        }

        // Handle avatar selection in login
        const avatarBtn = e.target.closest('.avatar-option');
        if (avatarBtn) {
            document.querySelectorAll('.avatar-option').forEach(el => el.style.borderColor = 'var(--border-color)');
            avatarBtn.style.borderColor = 'var(--primary)';
            avatarBtn.dataset.selected = 'true';
        }
    };

    const handleForms = (e) => {
        if (e.target.id === 'login-form') {
            e.preventDefault();
            const name = document.getElementById('login-name').value;
            const username = document.getElementById('login-username').value;
            const selectedAvatarEl = document.querySelector('.avatar-option[data-selected="true"]') || document.querySelector('.avatar-option');
            const avatar = selectedAvatarEl ? selectedAvatarEl.dataset.avatar : '👤';
            
            const user = { name, username, avatar, level: 1, xp: 0, streak: 0 };
            
            if (window.AuthManager) window.AuthManager.login(name, username, 'pass', avatar);
            if (window.AppState) {
                window.AppState.setUser(user);
                window.AppState.setView('dashboard');
            }
            renderCurrentView();
        }
        else if (e.target.id === 'create-reading-form') {
            e.preventDefault();
            const newReading = {
                id: 'com_' + Date.now(),
                title: document.getElementById('r-title').value,
                author: document.getElementById('r-author').value,
                reference: document.getElementById('r-ref').value,
                sourceUrl: document.getElementById('r-url').value,
                level: document.getElementById('r-level').value,
                icon: document.getElementById('r-icon').value,
                content: document.getElementById('r-content').value,
                rating: 0
            };
            communityReadings.push(newReading);
            if (window.StorageManager) window.StorageManager.set('community_readings', communityReadings);
            
            document.getElementById('create-reading-modal').style.display = 'none';
            if (window.showToast) window.showToast('Lectura creada exitosamente', 'success');
            renderCurrentView(); // refresh readings
        }
    };

    return {
        init: () => {
            rootEl = document.getElementById('app');
            if (!rootEl) {
                console.error('CRITICAL: Element #app not found in DOM');
                return;
            }

            injectCoreStyles();
            
            // Subscribe to state if available
            if (window.AppState && window.AppState.subscribe) {
                window.AppState.subscribe(renderCurrentView);
            }

            // Global listeners
            document.body.addEventListener('click', handleGlobalClicks);
            document.body.addEventListener('submit', handleForms);
            
            // Initial render
            renderCurrentView();
        }
    };

})();

document.addEventListener('DOMContentLoaded', () => {
    window.AppController.init();
});
