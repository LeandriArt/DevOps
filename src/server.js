const { createApp } = require('./app');
const app = createApp();
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, '0.0.0.0', () => console.log(JSON.stringify({ level: 'info', event: 'started', port })));
function shutdown() {
  server.close(() => { app.locals.store.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
