const { DatabaseSync } = require('node:sqlite');
const { mkdirSync } = require('node:fs');
const { dirname } = require('node:path');

function invalid() { const error = new Error('Datos inválidos'); error.status = 400; throw error; }
function validateTitle(value) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 120) invalid();
  return value.trim();
}
function parseId(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) invalid();
  return Number(value);
}
function createStore(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS tareas (id INTEGER PRIMARY KEY AUTOINCREMENT, titulo TEXT NOT NULL CHECK(length(titulo) BETWEEN 1 AND 120), completada INTEGER NOT NULL DEFAULT 0 CHECK(completada IN (0,1)))');
  const row = value => value ? { ...value, completada: Boolean(value.completada) } : null;
  const get = id => row(db.prepare('SELECT * FROM tareas WHERE id=?').get(id));
  return {
    ping: () => db.prepare('SELECT 1').get(),
    list: () => db.prepare('SELECT * FROM tareas ORDER BY id DESC').all().map(row),
    create(titulo) { return get(Number(db.prepare('INSERT INTO tareas(titulo) VALUES (?)').run(titulo).lastInsertRowid)); },
    update(id, changes) {
      const current = get(id);
      if (!current) return null;
      const title = changes.titulo ?? current.titulo;
      const completed = changes.completada ?? (changes.titulo === undefined ? !current.completada : current.completada);
      db.prepare('UPDATE tareas SET titulo=?, completada=? WHERE id=?').run(title, Number(completed), id);
      return get(id);
    },
    remove: id => db.prepare('DELETE FROM tareas WHERE id=?').run(id).changes > 0,
    close: () => db.close()
  };
}
module.exports = { createStore, validateTitle, parseId };
