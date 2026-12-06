const base = process.env.APP_URL || 'http://127.0.0.1:3000';
async function run() {
  const health = await fetch(base + '/health', { signal: AbortSignal.timeout(5000) });
  if (!health.ok || (await health.json()).estado !== 'ok') throw new Error('Health falló');
  const page = await fetch(base, { signal: AbortSignal.timeout(5000) });
  if (!page.ok || !(await page.text()).includes('Mis tareas')) throw new Error('Frontend no disponible');
  const metrics = await fetch(base + '/metrics', { signal: AbortSignal.timeout(5000) });
  if (!metrics.ok || !(await metrics.text()).includes('app_requests_total')) throw new Error('Métricas no disponibles');
  console.log('Smoke OK: frontend, API, SQLite y métricas');
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
