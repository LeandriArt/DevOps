const { createStore, validateTitle, parseId } = require('../src/store');
const { mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
describe('Validaciones unitarias', () => {
  test('normaliza espacios', () => expect(validateTitle('  Pipeline  ')).toBe('Pipeline'));
  test.each([undefined, null, 12, '', '   ', 'a'.repeat(121)])('rechaza título inválido: %p', value => expect(() => validateTitle(value)).toThrow());
  test('acepta 120 caracteres', () => expect(validateTitle('a'.repeat(120))).toHaveLength(120));
  test.each(['0', '-1', 'abc', '1.5', '1x', '9007199254740992'])('rechaza id inválido: %s', value => expect(() => parseId(value)).toThrow());
  test('convierte id válido', () => expect(parseId('10')).toBe(10));
});
describe('Repositorio SQLite', () => {
  let store;
  beforeEach(() => { store = createStore(':memory:'); });
  afterEach(() => store.close());
  test('CRUD, valores booleanos y alternancia', () => {
    const task = store.create('Pruebas');
    expect(store.list()).toEqual([task]);
    expect(store.update(task.id, {})).toMatchObject({ completada: true });
    expect(store.update(task.id, { titulo: 'Editar' })).toMatchObject({ titulo: 'Editar', completada: true });
    expect(store.update(task.id, { completada: false })).toMatchObject({ completada: false });
    expect(store.remove(task.id)).toBe(true);
    expect(store.list()).toEqual([]);
    expect(store.remove(task.id)).toBe(false);
    expect(store.update(999, {})).toBeNull();
  });
  test('los ids no se reutilizan al eliminar', () => {
    const first = store.create('Uno'); store.remove(first.id);
    expect(store.create('Dos').id).toBeGreaterThan(first.id);
  });
  test('persiste tras cerrar y abrir la base', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tareas-test-')); const file = join(dir, 'tareas.sqlite');
    let disk;
    try {
      disk = createStore(file); disk.create('Persistencia'); disk.close(); disk = null;
      disk = createStore(file);
      expect(disk.list()[0].titulo).toBe('Persistencia');
    } finally { if (disk) disk.close(); rmSync(dir, { recursive: true, force: true }); }
  });
});
