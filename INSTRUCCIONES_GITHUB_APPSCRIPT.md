# Guía de Despliegue: Google Apps Script y GitHub Pages

Esta guía te explica paso a paso cómo configurar el almacenamiento en **Google Sheets** mediante **Google Apps Script** y cómo publicar la aplicación en **GitHub Pages**.

---

## 📊 PASO 1: Configurar Google Sheets y Apps Script

1. **Crear una nueva Hoja de Cálculo**:
   - Entra a [Google Sheets](https://sheets.google.com) y crea una hoja de cálculo en blanco.
   - Nómbrala: `Ortografía Inteligente - Almacenamiento`.

2. **Abrir el Editor de Apps Script**:
   - En el menú superior de Google Sheets, ve a `Extensiones` > `Apps Script`.

3. **Copiar el Código Backend**:
   - Borra el contenido por defecto del archivo `Código.gs`.
   - Abre el archivo `codigo_appscript.gs` de este proyecto, copia todo su contenido y pégalo en el editor de Apps Script.
   - Haz clic en el icono de guardar (💾).

4. **Publicar como Aplicación Web (Web App)**:
   - Haz clic en el botón **Desplegar** (esquina superior derecha) > **Nuevo despliegue**.
   - Haz clic en el icono de engranaje (⚙️) y selecciona **Aplicación web**.
   - Configura las opciones:
     - **Descripción**: `Backend Ortografía Inteligente v2.0`
     - **Ejecutar como**: `Yo` (tu cuenta de correo).
     - **Quién tiene acceso**: selecciona, de preferencia, únicamente los usuarios de tu institución o dominio.
   - Haz clic en **Desplegar**.
   - Autoriza los permisos solicitados seleccionando tu cuenta de Google y haciendo clic en *Avanzado* > *Ir a Ortografía Inteligente (no seguro)* > *Permitir*.

5. **Obtener y Configurar la URL de la Web App**:
   - Copia la **URL de la aplicación web** generada (empieza por `https://script.google.com/macros/s/.../exec`).
   - Abre la aplicación web en tu navegador, ve a **⚙️ Configuración** en el menú lateral y pega la URL en el campo correspondiente.

### Advertencia de privacidad y seguridad

- Google Apps Script y Google Sheets sirven para un piloto educativo, pero no reemplazan un sistema de autenticación.
- Si tu cuenta no permite restringir el acceso y debes elegir **Cualquiera**, utiliza solo alias y evita nombres completos, correos, documentos, calificaciones u otros datos sensibles.
- No compartas la hoja de cálculo de almacenamiento con los estudiantes.
- Para un despliegue institucional con cuentas reales se requiere autenticación verificada y una política de tratamiento de datos.

---

## 🚀 PASO 2: Despliegue en GitHub Pages

1. **Crear Repositorio en GitHub**:
   - Entra a [GitHub](https://github.com) y crea un nuevo repositorio público o privado llamado `ortografia-inteligente`.

2. **Subir los Archivos del Proyecto**:
   - Sube todos los archivos del proyecto a la rama principal (`main` o `master`).

3. **Activar GitHub Pages**:
   - Dentro de tu repositorio en GitHub, ve a **Settings** > **Pages**.
   - En **Source**, selecciona la rama `main` (o `master`) y la carpeta `/ (root)`.
   - Haz clic en **Save**.

4. **¡Listo!**:
   - En un par de minutos, GitHub generará tu enlace público (ej. `https://tu-usuario.github.io/ortografia-inteligente/`) donde cualquier estudiante o docente podrá usar la plataforma.
