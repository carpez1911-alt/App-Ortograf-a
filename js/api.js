/**
 * Conector API con Google Apps Script y Google Sheets
 */

window.Api = {
  async sendRequest(action, payload = {}) {
    const scriptUrl = localStorage.getItem('oi_script_url') || window.CONFIG.GOOGLE_SCRIPT_URL;

    if (!scriptUrl || !navigator.onLine) {
      if (action === 'get_readings') {
        return { status: 'success', readings: [], offline: true };
      }
      console.log(`[API OFFLINE] Guardando acción en cola local: ${action}`);
      window.Storage.addToSyncQueue(action, payload);
      return { success: true, offline: true };
    }

    try {
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, payload })
      });

      const result = await response.json();
      if (!response.ok || result.status === 'error') {
        throw new Error(result.message || `Error HTTP ${response.status}`);
      }
      return result;
    } catch (error) {
      console.warn(`Error de conexión con Apps Script (${action}), guardando offline:`, error);
      window.Storage.addToSyncQueue(action, payload);
      return { success: true, offline: true, error };
    }
  },

  async syncPendingData() {
    const queue = window.Storage.getSyncQueue();
    if (queue.length === 0 || !navigator.onLine) return;

    const scriptUrl = localStorage.getItem('oi_script_url') || window.CONFIG.GOOGLE_SCRIPT_URL;
    if (!scriptUrl) return;

    window.showToast('Sincronizando datos con Google Sheets...', 'info', '🔄');

    const remainingQueue = [];
    for (const item of queue) {
      try {
        const response = await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: item.action, payload: item.payload })
        });
        const result = await response.json();
        if (!response.ok || result.status === 'error') throw new Error(result.message || 'Error de sincronización');
      } catch (e) {
        remainingQueue.push(item);
      }
    }

    if (remainingQueue.length < queue.length) {
      window.Storage.set('SYNC_QUEUE', remainingQueue);
      window.showToast('¡Datos sincronizados correctamente!', 'success', '✓');
    }
  }
};

window.addEventListener('online', () => window.Api.syncPendingData());
