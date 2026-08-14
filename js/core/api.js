window.ApiConnector = {
  getScriptUrl() {
    return window.StorageManager.get('script_url', '');
  },
  async sendRequest(action, payload) {
    const url = this.getScriptUrl();
    if (!url) return { success: false, error: 'No URL set' };
    try {
      const resp = await fetch(`${url}?action=${action}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      return await resp.json();
    } catch(e) {
      this.queueOfflineRequest(action, payload);
      return { success: false, error: 'Offline' };
    }
  },
  syncProgress(username, stats) {
    return this.sendRequest('sync', { username, stats });
  },
  queueOfflineRequest(action, payload) {
    const q = window.StorageManager.get('offline_queue', []);
    q.push({ action, payload, time: Date.now() });
    window.StorageManager.set('offline_queue', q);
  },
  async flushOfflineQueue() {
    const q = window.StorageManager.get('offline_queue', []);
    if (q.length === 0) return;
    const remains = [];
    for (const item of q) {
      const res = await this.sendRequest(item.action, item.payload);
      if (!res.success) remains.push(item);
    }
    window.StorageManager.set('offline_queue', remains);
  }
};
