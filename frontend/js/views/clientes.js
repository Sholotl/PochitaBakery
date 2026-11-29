/*
Pantalla "Clientes": elimina un cliente por su ID (DELETE /clients/{id}).
El backend borra también todos los pedidos de ese cliente.
*/

import { el, field } from '../ui.js';
import { borrarCliente } from '../api.js';

export function vistaClientes() {
  const aviso = el('p', { role: 'status', class: 'notice' });
  const idCliente = el('input', { name: 'id', type: 'number', min: 1, step: 1, required: true });

  const form = el('form', { class: 'panel narrow' },
    el('h2', {}, 'Eliminar cliente'),
    el('p', { class: 'muted' }, 'Se eliminan también todos los pedidos de ese cliente.'),
    field('ID del cliente', idCliente),
    el('button', { class: 'danger' }, 'Eliminar cliente')
  );

  form.onsubmit = async event => {
    event.preventDefault();
    aviso.textContent = '';
    const id = Number(idCliente.value);

    if (!confirm(`¿Eliminar al cliente ${id} y todos sus pedidos? Esta acción no se puede deshacer.`)) return;

    try {
      await borrarCliente(id);
      form.reset();
      aviso.textContent = `Cliente ${id} eliminado junto con sus pedidos.`;
    } catch (error) {
      aviso.textContent = error.message;
    }
  };

  return [el('h1', {}, 'Clientes'), form, aviso];
}