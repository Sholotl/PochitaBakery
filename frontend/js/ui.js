/*
Helpers para construir HTML desde JavaScript.
*/

// ---------- Elemento genérico ----------
// el('p', {class: 'notice', onclick: fn}, 'texto', otroElemento)
//   - claves que empiezan con "on" se registran como eventos (onclick -> click)
//   - "class" asigna el nombre de clase CSS
//   - un valor false omite el atributo; true lo deja sin valor (ej. required)
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) {
      node.addEventListener(key.slice(2), value);
    } else if (key === 'class') {
      node.className = value;
    } else if (value !== false) {
      node.setAttribute(key, value === true ? '' : value);
    }
  }

  node.append(...children);
  return node;
}

// Botón con texto y acción. "style" es la clase CSS ('link', 'primary' o 'danger').
export function button(text, action, style = 'link') {
  return el('button', { type: 'button', class: style, onclick: action }, text);
}

// Etiqueta con un control de formulario dentro.
export function field(title, control) {
  return el('label', { class: 'field' }, title, control);
}