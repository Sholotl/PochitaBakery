/*
Arranque de la app y navegación entre pantallas.
Cada vista es una función que recibe "ir" y devuelve la lista de nodos
que se muestran dentro de <main>.
*/

import { button } from './ui.js';
import { vistaInicio } from './views/inicio.js';
import { vistaNuevoPedido } from './views/nuevoPedido.js';
import { vistaPedidos } from './views/pedidos.js';
import { vistaClientes } from './views/clientes.js';

const paginas = {
  inicio:   ['Inicio', vistaInicio],
  nuevo:    ['Nuevo pedido', vistaNuevoPedido],
  pedidos:  ['Pedidos', vistaPedidos],
  clientes: ['Clientes', vistaClientes]
};

const nav = document.querySelector('nav');
const main = document.querySelector('main');

function ir(destino) {
  nav.replaceChildren(...Object.entries(paginas).map(([id, [titulo]]) => {
    const tab = button(titulo, () => ir(id));
    if (id === destino) tab.setAttribute('aria-current', 'page');
    return tab;
  }));

  const [, vista] = paginas[destino];
  main.replaceChildren(...vista(ir));
}

ir('inicio');