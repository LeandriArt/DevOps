const express = require('express');
const path = require('node:path');
const { createStore, validateTitle, parseId } = require('./store');

function createApp({ dbPath = process.env.DB_PATH || 'data/tareas.sqlite', logger = console.log } = {}) {
  const store = createStore(dbPath);
  const app = express();
  app.disable('x-powered-by');
  app.locals.store = store;
  const metrics = { requests: 0, errors: 0, durationMs: 0, started: Date.now() };
  app.use((req, res, next) => {
    const started = performance.now();
    metrics.requests++;
    res.on('finish', () => {
      const ms = performance.now() - started;
      metrics.durationMs += ms;
      if (res.statusCode >= 500) metrics.errors++;
      logger(JSON.stringify({ time: new Date().toISOString(), level: res.statusCode >= 500 ? 'error' : 'info', service: 'tareas', method: req.method, path: req.path, status: res.statusCode, ms: +ms.toFixed(2) }));
    });
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'");
    next();
  });
  app.use(express.json({ limit: '16kb' }));
  app.get('/health', (req, res) => {
    store.ping();
    res.json({ estado: 'ok', database: 'sqlite' });
  });
  app.get('/metrics', (req, res) => {
    res.type('text/plain').send([
      '# TYPE app_requests_total counter', 'app_requests_total ' + metrics.requests,
      '# TYPE app_errors_total counter', 'app_errors_total ' + metrics.errors,
      '# TYPE app_request_duration_ms_total counter', 'app_request_duration_ms_total ' + metrics.durationMs,
      '# TYPE app_uptime_seconds gauge', 'app_uptime_seconds ' + (Date.now() - metrics.started) / 1000,
      '# TYPE app_tasks gauge', 'app_tasks ' + store.list().length, ''
    ].join('\n'));
  });
  app.get('/api/tareas', (req, res) => res.json(store.list()));
  app.post('/api/tareas', (req, res) => res.status(201).json(store.create(validateTitle(req.body?.titulo))));
  app.param('id', (req, res, next, id) => { req.taskId = parseId(id); next(); });
  app.patch('/api/tareas/:id', (req, res) => {
    const changes = req.body || {};
    if (Object.keys(changes).some(key => !['titulo', 'completada'].includes(key))) return res.status(400).json({ error: 'Campo desconocido' });
    if (changes.titulo !== undefined) changes.titulo = validateTitle(changes.titulo);
    if (changes.completada !== undefined && typeof changes.completada !== 'boolean') return res.status(400).json({ error: 'Completada debe ser booleano' });
    const task = store.update(req.taskId, changes);
    if (!task) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(task);
  });
  app.delete('/api/tareas/:id', (req, res) => {
    if (!store.remove(req.taskId)) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).end();
  });
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
  // Express reconoce los manejadores de errores por sus cuatro parámetros.
  app.use((err, req, res, _next) => {
    const status = err.status === 400 || err.type === 'entity.parse.failed' ? 400 : err.status === 413 ? 413 : 500;
    if (status === 500) logger(JSON.stringify({ time: new Date().toISOString(), level: 'error', message: err.message }));
    res.status(status).json({ error: status === 500 ? 'Error interno del servidor' : status === 413 ? 'Solicitud demasiado grande' : 'Datos inválidos' });
  });
  return app;
}
module.exports = { createApp };
