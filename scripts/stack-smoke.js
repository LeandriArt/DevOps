// Se ejecuta dentro del contenedor app para comprobar la red interna de Compose.
async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(url + ': HTTP ' + response.status);
  return response.json();
}
async function check() {
  await fetch('http://127.0.0.1:3000/health');
  const grafana = await json('http://grafana:3000/api/health');
  if (grafana.database !== 'ok') throw new Error('Grafana no está listo');
  const ready = await fetch('http://alertmanager:9093/-/ready', { signal: AbortSignal.timeout(5000) });
  if (!ready.ok) throw new Error('Alertmanager no está listo');
  const metrics = await json('http://prometheus:9090/api/v1/query?query=' + encodeURIComponent('up{job="tareas"}'));
  if (!metrics.data.result.some(item => item.value[1] === '1')) throw new Error('Prometheus todavía no recibe métricas');
  const logs = await json('http://loki:3100/loki/api/v1/query_range?query=' + encodeURIComponent('{job="docker"}') + '&limit=5');
  if (!logs.data.result.length) throw new Error('Loki todavía no recibe logs de Alloy');
}
async function run() {
  const deadline = Date.now() + 120000;
  while (true) {
    try { await check(); console.log('Stack OK: métricas Prometheus, logs Loki/Alloy, Grafana y Alertmanager'); return; }
    catch (error) {
      if (Date.now() >= deadline) throw error;
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
