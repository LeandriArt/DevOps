const request = require('supertest');
const { createApp } = require('../src/app');
describe('Integración HTTP + SQLite', () => {
  let app; let logs;
  beforeEach(() => { logs = []; app = createApp({ dbPath: ':memory:', logger: line => logs.push(JSON.parse(line)) }); });
  afterEach(() => app.locals.store.close());
  test('salud comprueba SQLite', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200); expect(res.body).toEqual({ estado: 'ok', database: 'sqlite' });
  });
  test('sirve el frontend con cabeceras y lo registra', async () => {
    const res = await request(app).get('/');
    expect(res.text).toContain('Mis tareas'); expect(res.headers['content-security-policy']).toContain("script-src 'self'");
    expect(res.headers['x-powered-by']).toBeUndefined(); expect(logs[0].path).toBe('/');
  });
  test('flujo completo crear, listar, editar, completar y eliminar', async () => {
    const created = await request(app).post('/api/tareas').send({ titulo: '  Pipeline  ' });
    expect(created.status).toBe(201); const id = created.body.id;
    expect(created.body).toMatchObject({ titulo: 'Pipeline', completada: false });
    expect((await request(app).get('/api/tareas')).body).toHaveLength(1);
    expect((await request(app).patch('/api/tareas/' + id).send({ titulo: 'CI/CD' })).body.titulo).toBe('CI/CD');
    expect((await request(app).patch('/api/tareas/' + id).send({ completada: true })).body.completada).toBe(true);
    expect((await request(app).patch('/api/tareas/' + id)).body.completada).toBe(false);
    expect((await request(app).delete('/api/tareas/' + id)).status).toBe(204);
    expect((await request(app).get('/api/tareas')).body).toEqual([]);
  });
  test.each([{}, { titulo: '' }, { titulo: 44 }, { titulo: 'a'.repeat(121) }])('valida creación %p', async body => {
    expect((await request(app).post('/api/tareas').send(body)).status).toBe(400);
  });
  test.each([{ completada: 'true' }, { titulo: '' }, { otro: 1 }])('valida edición %p', async body => {
    expect((await request(app).patch('/api/tareas/1').send(body)).status).toBe(400);
  });
  test.each(['patch', 'delete'])('%s inexistente devuelve 404', async method => {
    expect((await request(app)[method]('/api/tareas/999')).status).toBe(404);
  });
  test('id inválido y ruta desconocida', async () => {
    expect((await request(app).delete('/api/tareas/abc')).status).toBe(400);
    expect((await request(app).get('/no-existe')).status).toBe(404);
  });
  test('JSON malformado y cuerpo excesivo', async () => {
    expect((await request(app).post('/api/tareas').set('Content-Type', 'application/json').send('{')).status).toBe(400);
    expect((await request(app).post('/api/tareas').send({ titulo: 'a'.repeat(20000) })).status).toBe(413);
  });
  test('métricas Prometheus y logs JSON', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Medir' });
    const res = await request(app).get('/metrics');
    expect(res.text).toContain('app_requests_total 2'); expect(res.text).toContain('app_tasks 1');
    expect(logs[0]).toMatchObject({ method: 'POST', status: 201, service: 'tareas' });
  });
  test('error interno incrementa métrica sin exponer detalles', async () => {
    jest.spyOn(app.locals.store, 'ping').mockImplementation(() => { throw new Error('detalle privado'); });
    const res = await request(app).get('/health');
    expect(res.status).toBe(500); expect(res.body.error).toBe('Error interno del servidor');
    expect((await request(app).get('/metrics')).text).toContain('app_errors_total 1');
    expect(logs.some(log => log.level === 'error')).toBe(true);
  });
});
