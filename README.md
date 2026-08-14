# ✦ Ortografía Inteligente

**Ortografía Inteligente** es una plataforma web educativa, interactiva y configurable para personas desde los 10 años. Analiza textos, selecciona palabras útiles para estudiar y genera prácticas de ortografía con explicaciones verificables.

---

## 🚀 Características Principales

- 🎮 **Gamificación Completa**: Sistema de Experiencia (XP), Niveles progresivos, Rachas diarias, Insignias/Logros y Desafíos.
- 💡 **Enfoque Pedagógico**: Cada error muestra una explicación clara con la regla ortográfica correspondiente y permite reintentar o guardar el error en el *Cuaderno de Errores*.
- 🔎 **Analizador de Textos**: Extrae palabras relevantes, muestra división silábica, sílaba tónica, clasificación y regla.
- 🧠 **Motor Ortográfico**: Reconoce hiatos, diptongos, triptongos, monosílabas, agudas, graves, esdrújulas y sobresdrújulas.
- 🤖 **Práctica Adaptativa**: Prioriza errores pendientes y reglas con menor precisión sin repetir siempre la misma sesión.
- 📖 **Comprensión Lectora**: Las lecturas se convierten en ejercicios después de una extracción explicable.
- 🌐 **Sincronización con Google Sheets**: Backend sin servidor mediante Google Apps Script.
- 🎨 **Personalización**: Perfiles visuales infantil, juvenil y adulto; cuatro paletas, tamaños de letra, sonido y velocidad de lectura.
- 📱 **Diseño Responsivo y PWA**: Funciona en computadores, tabletas y celulares y conserva los recursos principales sin conexión.

## ✅ Validación actual

La suite ejecuta 158 comprobaciones deterministas de acentuación, silabificación y generación de ejercicios. Se ejecuta manualmente desde el repositorio de palabras; no se ejecuta en cada carga de la aplicación.

## 🔐 Alcance del acceso

El acceso actual utiliza un alias local y no solicita contraseña. El panel docente permanece desactivado hasta implementar autenticación verificada. No debe presentarse este modo como una cuenta segura.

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
│   ├── auth.js                          # Perfil local por alias y avatares
│   ├── state.js                         # Estado reactivo central
│   ├── storage.js                       # Persistencia local
│   ├── api.js                           # Conector Google Apps Script
│   ├── orthography.js                   # Silabificación, hiatos y acentuación
│   ├── exercises.js                     # Extracción, generación y validación
│   ├── rules.js                         # Motor de reglas ortográficas
│   ├── gamification.js                  # Motor de XP, Niveles y Logros
│   ├── analytics.js                     # Motor de analítica adaptativa
│   ├── accessibility.js                 # Temas, perfiles y accesibilidad
│   ├── tests.js                         # Pruebas ortográficas deterministas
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
