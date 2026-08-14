# ✦ Ortografía Inteligente

**Ortografía Inteligente** es una plataforma web educativa interactiva y gamificada diseñada especialmente para estudiantes de primaria (4.º y 5.º grado). Su objetivo es enseñar ortografía de forma progresiva, adaptativa y entretenida.

---

## 🚀 Características Principales

- 🎮 **Gamificación Completa**: Sistema de Experiencia (XP), Niveles progresivos, Rachas diarias, Insignias/Logros y Desafíos.
- 💡 **Enfoque Pedagógico**: Cada error muestra una explicación clara con la regla ortográfica correspondiente y permite reintentar o guardar el error en el *Cuaderno de Errores*.
- 🤖 **Analítica Adaptativa**: El sistema identifica las reglas débiles del estudiante y prioriza automáticamente esos ejercicios en los siguientes entrenamientos.
- 📖 **Comprensión Lector y Extracción**: Módulo de lecturas interactivas que extrae dinámicamente las palabras clave para generar ejercicios.
- 📊 **Panel Administrativo Docente**: Analítica general del grupo, regla de mayor dificultad y exportación de reportes en CSV.
- 🌐 **Sincronización con Google Sheets**: Backend sin servidor mediante Google Apps Script.
- 📱 **Diseño Responsivo y PWA**: Funciona en computadores, tablets y celulares con soporte offline completo.

---

## 🛠️ Estructura del Proyecto

```
/ortografia-inteligente
├── index.html                           # Estructura de vistas SPA
├── README.md                            # Documentación general
├── INSTRUCCIONES_GITHUB_APPSCRIPT.md    # Guía de despliegue
├── codigo_appscript.gs                  # Backend para Google Sheets
├── manifest.json                        # Configuración PWA
├── service-worker.js                    # Cache Offline PWA
│
├── css/
│   ├── main.css                         # Sistema de diseño y variables
│   ├── components.css                   # Componentes UI (Cards, Modals, Exercises)
│   ├── responsive.css                   # Adaptabilidad a pantallas móviles
│   └── themes.css                       # Modo Oscuro
│
├── js/
│   ├── app.js                           # Controlador principal y Router
│   ├── auth.js                          # Autenticación y Avatares
│   ├── state.js                         # Estado reactivo central
│   ├── storage.js                       # Persistencia local
│   ├── api.js                           # Conector Google Apps Script
│   ├── exercises.js                     # Generador y validador de 10 tipos de ejercicios
│   ├── rules.js                         # Motor de reglas ortográficas
│   ├── gamification.js                  # Motor de XP, Niveles y Logros
│   ├── analytics.js                     # Motor de analítica adaptativa
│   ├── accessibility.js                 # Ajustes de accesibilidad
│   └── utils.js                         # Helpers de sonidos, confeti y lectura
│
└── data/
    ├── rules.js                         # Reglas ortográficas (B/V, H, Tildes...)
    ├── words.js                         # Banco de palabras categorizado
    ├── readings.js                      # Lecturas educativas
    ├── achievements.js                  # Definición de insignias
    └── challenges.js                    # Retos diarios
```

---

## 📄 Licencia

Desarrollado para fines educativos. LIBRE USO Y ADAPTACIÓN.
