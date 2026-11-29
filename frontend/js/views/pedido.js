import { el, button } from '../ui.js';

export function vistaInicio(ir) {
  return [
    el('article', { class: 'hero' },
      el('section', { class: 'herocopy' },
        el('span', { class: 'kicker' }, 'Mesa de pedidos'),
        el('h1', {}, 'Pasteles ', el('br'), el('i', {}, 'a la medida.')),
        button('Crear pedido  ↗', () => ir('nuevo'), 'primary')
      ),
      el('img', { src: 'assets/pastel.jpg', alt: 'Pastel de crema con frambuesas y cerezas' })
    )
  ];
}