/*
Pantalla "Nuevo pedido": arma el pastel, muestra la vista previa y la
cotización, y envía el pedido al backend (POST /orders).
*/

import { el, button, field } from '../ui.js';
import { catalogo, cotizar, precioDe } from '../catalogo.js';
import { renderCakePreview } from '../preview.js';
import { money, localDate } from '../format.js';
import { crearPedido } from '../api.js';
import { detallePedido } from '../detallePedido.js';

export function vistaNuevoPedido(ir) {
  const aviso = el('p', { role: 'status', class: 'notice' });

  // ---------- Opciones del pastel ----------
  const selects = Object.fromEntries(
    Object.entries(catalogo).map(([clave, grupo]) => [
      clave,
      el('select', { name: clave }, ...grupo.opciones.map(o => el('option', { value: o.nombre }, o.nombre)))
    ])
  );
  const camposPastel = Object.entries(catalogo).map(([clave, grupo]) => field(grupo.label, selects[clave]));
  const pastel = () => Object.fromEntries(Object.keys(catalogo).map(c => [c, selects[c].value]));

  // ---------- Cliente: nuevo o ya registrado ----------
  const tipo = el('select', { name: 'tipo' },
    el('option', { value: 'new' }, 'Cliente nuevo'),
    el('option', { value: 'existing' }, 'Cliente ya registrado')
  );
  const nombre = el('input', { name: 'name', required: true, maxlength: 100, autocomplete: 'name' });
  const telefono = el('input', { name: 'phone', required: true, type: 'tel', maxlength: 22, autocomplete: 'tel' });
  const idCliente = el('input', { name: 'clientId', required: true, type: 'number', min: 1, step: 1 });

  const camposNuevo = [field('Nombre', nombre), field('Teléfono', telefono)];
  const campoExistente = field('ID del cliente', idCliente);

  // Muestra los campos que corresponden. Los inputs ocultos se desactivan
  // para que el navegador no exija rellenarlos.
  const alternarCliente = () => {
    const esNuevo = tipo.value === 'new';
    camposNuevo.forEach(campo => { campo.hidden = !esNuevo; });
    campoExistente.hidden = esNuevo;
    nombre.disabled = telefono.disabled = !esNuevo;
    idCliente.disabled = esNuevo;
  };
  tipo.onchange = alternarCliente;
  alternarCliente();

  // ---------- Fecha de entrega ----------
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const fecha = el('input', { type: 'date', name: 'date', required: true, min: localDate(manana) });

  // ---------- Vista previa y cotización ----------
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 335 260');
  svg.setAttribute('role', 'img');
  const leyenda = el('figcaption', { 'aria-live': 'polite' });
  const vistaPrevia = el('figure', { class: 'cake-preview' }, el('h2', {}, 'Tu pastel'), svg, leyenda);

  const cotizacion = el('dl', { class: 'lines', 'aria-live': 'polite' });
  const recibo = el('section', { class: 'panel receipt' }, el('h2', {}, 'Cotización'), cotizacion);

  const actualizar = () => {
    const p = pastel();
    renderCakePreview(svg, p);
    leyenda.textContent = 'Pan de ' + p.flavor.toLocaleLowerCase() + ' · ' + p.cover;
    cotizacion.replaceChildren(
      ...Object.entries(catalogo).flatMap(([clave, grupo]) => [
        el('dt', {}, grupo.label + ' · ' + p[clave]),