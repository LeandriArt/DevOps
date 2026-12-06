const $ = id => document.getElementById(id);
let tasks = [];
let filter = 'todas';
let editId = null;
async function api(path = '', options = {}) {
  const response = await fetch('/api/tareas' + path, { ...options, headers: { 'Content-Type': 'application/json' } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'No se pudo conectar con el servidor');
  }
  return response.status === 204 ? null : response.json();
}
function render() {
  $('total').textContent = tasks.length;
  $('completadas').textContent = tasks.filter(t => t.completada).length;
  $('pendientes').textContent = tasks.filter(t => !t.completada).length;
  const visible = tasks.filter(t => filter === 'todas' || (filter === 'completadas' ? t.completada : !t.completada));
  $('lista').replaceChildren();
  $('vacio').hidden = visible.length > 0;
  for (const task of visible) {
    const li = document.createElement('li'); li.className = 'task' + (task.completada ? ' done' : '');
    const label = document.createElement('label');
    const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.completada;
    check.setAttribute('aria-label', 'Marcar completada: ' + task.titulo);
    check.onchange = () => mutate(() => api('/' + task.id, { method: 'PATCH', body: JSON.stringify({ completada: check.checked }) }));
    const title = document.createElement('span'); title.className = 'title'; title.textContent = task.titulo;
    label.append(check, title);
    const actions = document.createElement('div'); actions.className = 'actions';
    const edit = document.createElement('button'); edit.textContent = 'Editar'; edit.setAttribute('aria-label', 'Editar: ' + task.titulo);
    edit.onclick = () => { editId = task.id; $('edit-title').value = task.titulo; $('edit-error').textContent = ''; $('editar').showModal(); };
    const remove = document.createElement('button'); remove.className = 'delete'; remove.textContent = 'Eliminar'; remove.setAttribute('aria-label', 'Eliminar: ' + task.titulo);
    remove.onclick = () => { if (confirm('¿Eliminar esta tarea?')) mutate(() => api('/' + task.id, { method: 'DELETE' })); };
    actions.append(edit, remove); li.append(label, actions); $('lista').append(li);
  }
}
async function load() {
  tasks = await api(); render(); $('conexion').textContent = '● Sistema en línea'; $('conexion').className = 'badge online';
}
async function mutate(action) {
  try { await action(); await load(); $('mensaje').textContent = 'Cambios guardados.'; }
  catch (error) { $('mensaje').textContent = error.message; await load().catch(() => {}); }
}
$('form').onsubmit = async event => {
  event.preventDefault(); $('agregar').disabled = true;
  try { await api('', { method: 'POST', body: JSON.stringify({ titulo: $('titulo').value }) }); $('titulo').value = ''; await load(); $('mensaje').textContent = 'Tarea agregada.'; }
  catch (error) { $('mensaje').textContent = error.message; }
  finally { $('agregar').disabled = false; }
};
$('edit-form').onsubmit = async event => {
  event.preventDefault();
  try { await api('/' + editId, { method: 'PATCH', body: JSON.stringify({ titulo: $('edit-title').value }) }); $('editar').close(); await load(); }
  catch (error) { $('edit-error').textContent = error.message; }
};
$('cancel-edit').onclick = () => $('editar').close();
document.querySelectorAll('[data-filter]').forEach(button => {
  button.onclick = () => { filter = button.dataset.filter; document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === button)); render(); };
});
load().catch(error => { $('conexion').textContent = 'Sin conexión'; $('mensaje').textContent = error.message; });
