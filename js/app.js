class Tarea {
  constructor(id, descripcion, fechaLimite) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = 'pendiente';
    this.fechaCreacion = new Date().toLocaleDateString();
    this.fechaLimite = fechaLimite;
  }
  cambiarEstado = () => {
    this.estado = this.estado === 'pendiente' ? 'completada' : 'pendiente';
  }
}

class GestorTareas {
  constructor() {
    this.tareas = JSON.parse(localStorage.getItem('tareas')) || [];
    this.idActual = this.tareas.length > 0 ? Math.max(...this.tareas.map(t => t.id)) + 1 : 1;
  }
  
  agregarTarea = (descripcion, fechaLimite) => {
    setTimeout(() => {
      const nuevaTarea = new Tarea(this.idActual++, descripcion, fechaLimite);
      this.tareas = [...this.tareas, nuevaTarea]; 
      this.guardar();
      this.mostrarTareas();
      this.mostrarNotificacion('Tarea agregada con éxito!');
    }, 500);
  }
  
  eliminarTarea = (id) => {
    this.tareas = this.tareas.filter(tarea => tarea.id !== id);
    this.guardar();
    this.mostrarTareas();
  }

  guardar = () => localStorage.setItem('tareas', JSON.stringify(this.tareas));
  
  mostrarTareas = () => {
    const lista = document.getElementById('lista-tareas');
    lista.innerHTML = this.tareas.map(({id, descripcion, estado, fechaLimite}) => `
      <li class="tarea ${estado}" data-id="${id}">
        <span>${descripcion} ${fechaLimite ? `| Vence: ${fechaLimite}` : ''}</span>
        <div>
          <button class="btn-completar">Completar</button>
          <button class="btn-eliminar">Eliminar</button>
        </div>
      </li>
    `).join('');
    document.getElementById('contador').innerText = `(${this.tareas.length})`;
  }
  
  mostrarNotificacion = (mensaje) => {
    const noti = document.getElementById('notificacion');
    noti.innerText = mensaje;
    noti.classList.remove('oculto');
    setTimeout(() => { noti.classList.add('oculto'); }, 2000);
  }
  
  cargarDesdeAPI = async () => {
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=3');
      const data = await res.json();
      data.forEach(({title}) => this.agregarTarea(title, ''));
    } catch (error) { console.error('Error API:', error); }
  }
}

const gestor = new GestorTareas();

document.getElementById('form-tarea').addEventListener('submit', (e) => {
  e.preventDefault();
  const { descripcion, fechaLimite } = e.target.elements;
  if(descripcion.value.trim() === '') { alert('La descripción no puede estar vacía'); return; }
  gestor.agregarTarea(descripcion.value, fechaLimite.value);
  e.target.reset();
});

document.getElementById('lista-tareas').addEventListener('click', (e) => {
  if(!e.target.closest('li')) return;
  const id = Number(e.target.closest('li').dataset.id);
  if(e.target.classList.contains('btn-eliminar')) gestor.eliminarTarea(id);
  if(e.target.classList.contains('btn-completar')) {
    const tarea = gestor.tareas.find(t => t.id === id);
    tarea.cambiarEstado();
    gestor.guardar();
    gestor.mostrarTareas();
  }
});

gestor.mostrarTareas();
gestor.cargarDesdeAPI();