/*
Comunicación con el backend. Es el ÚNICO archivo que usa fetch.

Las vistas trabajan con objetos en español y con los nombres del catálogo
(ej. 'Chocolate'). Aquí se traducen al formato que espera la API
(ej. 'CHOCOLATE') y de regreso.
*/

import { aCodigos, desdeCodigos } from './catalogo.js';

const URL_BASE = 'http://localhost:8080';

// Mensajes del backend (en inglés) -> texto para el usuario
const MENSAJES = {
  'Client is already registered.': 'Ese cliente ya está registrado.',
  'Name and phone are required.': 'El nombre y el teléfono son obligatorios.',
  'Client ID does not match any existing client.': 'No existe un cliente con ese ID.',
  'Order ID does not match any existing order.': 'No existe un pedido con ese ID.'
};

function traducirError(mensaje, estado) {
  if (MENSAJES[mensaje]) return MENSAJES[mensaje];
  if (estado === 404) return 'No se encontró lo que buscas.';
  if (estado >= 500) return 'Error interno del servidor.';
  return 'La solicitud no es válida.';
}

// Hace la petición y devuelve el JSON (o null si no hay cuerpo, como en 204).
// Si el servidor responde con error, lanza un Error con mensaje en español.
async function pedir(metodo, ruta, cuerpo) {
  let respuesta;

  try {
    respuesta = await fetch(URL_BASE + ruta, {
      method: metodo,
      headers: cuerpo ? { 'Content-Type': 'application/json' } : {},
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa que el backend esté encendido.');
  }

  if (respuesta.status === 204) return null;

  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new Error(traducirError(datos?.error, respuesta.status));
  return datos;
}

// Respuesta de la API -> objeto que usan las vistas
function aPedido(r) {
  return {
    id: r.id,
    cliente: { id: r.client.id, nombre: r.client.name, telefono: r.client.phone },
    pastel: desdeCodigos(r.cake),
    fecha: r.deliveryDate,
    total: r.totalPrice
  };
}

// ---------- Operaciones ----------

// pedido: { cliente: {nuevo: true, nombre, telefono} | {nuevo: false, id},
//           pastel: {flavor: 'Chocolate', ...}, fecha: '2026-12-05' }
export async function crearPedido({ cliente, pastel, fecha }) {
  const datos = await pedir('POST', '/orders', {
    newClient: cliente.nuevo,
    clientId: cliente.nuevo ? 0 : cliente.id,
    name: cliente.nombre,
    phone: cliente.telefono,
    ...aCodigos(pastel),
    deliveryDate: fecha
  });
  return aPedido(datos);
}

export async function obtenerPedido(id) {
  return aPedido(await pedir('GET', `/orders/${id}`));
}

export async function borrarPedido(id) {
  await pedir('DELETE', `/orders/${id}`);
}

export async function borrarCliente(id) {
  await pedir('DELETE', `/clients/${id}`);
}