window.ReportSystem = {
  showReportModal(exerciseId, exerciseData) {
    console.log('Report modal for', exerciseId, exerciseData);
    window.showToast('Reporte enviado (simulado)', 'success', '🚩');
  },
  submitReport(report) {
    const reports = this.getReports();
    reports.push(report);
    window.StorageManager.set('reports', reports);
  },
  getReports() {
    return window.StorageManager.get('reports', []);
  },
  resolveReport(reportId) {
    let reports = this.getReports();
    reports = reports.filter(r => r.id !== reportId);
    window.StorageManager.set('reports', reports);
  }
};
