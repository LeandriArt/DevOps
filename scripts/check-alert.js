// Requiere haber detenido app con docker compose stop app.
async function run() {
  const deadline = Date.now() + 150000;
  while (Date.now() < deadline) {
    const response = await fetch('http://127.0.0.1:9090/api/v1/alerts', { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('No se pudo consultar Prometheus');
    const result = await response.json();
    if (result.data.alerts.some(alert => alert.labels.alertname === 'AppDown' && alert.state === 'firing')) {
      const alerts = await fetch('http://127.0.0.1:9093/api/v2/alerts', { signal: AbortSignal.timeout(5000) });
      if (!alerts.ok) throw new Error('No se pudo consultar Alertmanager');
      if ((await alerts.json()).some(alert => alert.labels.alertname === 'AppDown')) {
        console.log('Alerta OK: AppDown está firing y llegó a Alertmanager');
        return;
      }
    }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  throw new Error('AppDown no llegó a Alertmanager dentro del plazo');
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
