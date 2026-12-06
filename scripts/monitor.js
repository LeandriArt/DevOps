const base = process.env.APP_URL || 'http://127.0.0.1:3000';
async function check() {
  const res = await fetch(base + '/health', { signal: AbortSignal.timeout(5000) });
  if (!res.ok || (await res.json()).estado !== 'ok') throw new Error('API o SQLite no disponible');
  const metrics = await fetch(base + '/metrics', { signal: AbortSignal.timeout(5000) });
  if (!metrics.ok) throw new Error('Métricas no disponibles');
  const errors = Number((await metrics.text()).match(/^app_errors_total (\d+)/m)?.[1] || 0);
  if (errors > 0) throw new Error('Se detectaron ' + errors + ' errores HTTP 5xx desde el inicio');
  console.log(JSON.stringify({ time: new Date().toISOString(), level: 'info', status: 'healthy' }));
}
check().catch(error => { console.error(JSON.stringify({ time: new Date().toISOString(), level: 'alert', message: error.message })); process.exitCode = 1; });
