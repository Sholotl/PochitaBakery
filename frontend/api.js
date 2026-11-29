'use strict';

const API_URL = 'http://localhost:8080';

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor (' + API_URL + '). ¿Está iniciado?');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Error ' + res.status);
  return data;
}

const api = {
  createOrder: body => request('POST', '/orders', body),
  getOrder:    id   => request('GET', '/orders/' + id),
  deleteOrder: id   => request('DELETE', '/orders/' + id),
  deleteClient: id  => request('DELETE', '/clients/' + id)
};