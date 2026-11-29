'use strict';
/*
This file is the only place where the frontend talks to the Java backend
(PochitaController). It wraps fetch() so the rest of the code can call
simple functions and never deal with URLs, headers or status codes.

Endpoints:
  POST   /orders        -> creates an order        (201)
  GET    /orders/{id}   -> returns an order        (200)
  DELETE /orders/{id}   -> deletes an order        (204)
  DELETE /clients/{id}  -> deletes a client        (204)
*/

const API_URL = 'http://localhost:8080';

/* __________________________________________________________
   Sends one HTTP request to the backend and returns the parsed
   JSON body (null when the status is 204). Network failures and
   {"error": "..."} responses are turned into Error objects with
   a readable message.
   ___________________________________________________________ */
async function request(method, path, body)
{
  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('Could not reach the server (' + API_URL + '). Is it running?');
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Error ' + res.status);
  return data;
}

/* __________________________________________________________
   One function per backend endpoint. Each one returns a promise.
   createOrder(body)  -> OrderResponse
   getOrder(id)       -> OrderResponse
   deleteOrder(id)    -> null
   deleteClient(id)   -> null
   ___________________________________________________________ */
const api = {
  createOrder:  body => request('POST', '/orders', body),
  getOrder:     id   => request('GET', '/orders/' + id),
  deleteOrder:  id   => request('DELETE', '/orders/' + id),
  deleteClient: id   => request('DELETE', '/clients/' + id)
};