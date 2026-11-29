/*
Catálogo de opciones del pastel.

Cada opción tiene:
  - nombre: lo que ve el usuario (en español)
  - codigo: lo que entiende el backend (tal cual lo espera Cake.java)
  - precio: debe coincidir con los precios de Cake.java

El pastel dentro del frontend se maneja con los nombres
(ej. {flavor: 'Vainilla'}) y solo se traduce a códigos al hablar con la API.
*/

export const catalogo = {
  flavor: {
    label: 'Sabor',
    opciones: [
      { nombre: 'Vainilla',   codigo: 'VANILLA',    precio: 70 },
      { nombre: 'Limón',      codigo: 'LEMON',      precio: 80 },
      { nombre: 'Chocolate',  codigo: 'CHOCOLATE',  precio: 100 },
      { nombre: 'Fresa',      codigo: 'STRAWBERRY', precio: 110 },
      { nombre: 'Red velvet', codigo: 'RED VELVET', precio: 130 }
    ]
  },
  cover: {
    label: 'Cobertura',
    opciones: [
      { nombre: 'Chantillí',   codigo: 'WHIPPED CREAM', precio: 80 },
      { nombre: 'Buttercream', codigo: 'BUTTERCREAM',   precio: 110 },
      { nombre: 'Fondant',     codigo: 'FONDANT',       precio: 150 }
    ]
  },
  toppings: {
    label: 'Decoración',
    opciones: [
      { nombre: 'Ninguna',              codigo: 'NONE',            precio: 0 },
      { nombre: 'Granillo',             codigo: 'SPRINKLES',       precio: 20 },
      { nombre: 'Fruta fresca',         codigo: 'FRESH FRUIT',     precio: 80 },
      { nombre: 'Chispas de chocolate', codigo: 'CHOCOLATE CHIPS', precio: 50 },
      { nombre: 'Galletas',             codigo: 'COOKIES',         precio: 60 }
    ]
  },
  shape: {
    label: 'Forma',
    opciones: [
      { nombre: 'Redondo',  codigo: 'ROUND',  precio: 0 },
      { nombre: 'Cuadrado', codigo: 'SQUARE', precio: 20 },
      { nombre: 'Corazón',  codigo: 'HEART',  precio: 40 },
      { nombre: 'Estrella', codigo: 'STAR',   precio: 80 },
      { nombre: 'Flor',     codigo: 'FLOWER', precio: 100 }
    ]
  },
  size: {
    label: 'Tamaño',
    opciones: [
      { nombre: 'Chico',       codigo: 'SMALL',       precio: 100 },
      { nombre: 'Mediano',     codigo: 'MEDIUM',      precio: 180 },
      { nombre: 'Grande',      codigo: 'LARGE',       precio: 280 },
      { nombre: 'Extragrande', codigo: 'EXTRA-LARGE', precio: 350 }
    ]
  },
  floors: {
    label: 'Pisos',
    opciones: [
      { nombre: '1', codigo: 1, precio: 0 },
      { nombre: '2', codigo: 2, precio: 100 },
      { nombre: '3', codigo: 3, precio: 200 }
    ]
  }
};

// Precio de una opción: precioDe('flavor', 'Chocolate') -> 100
export function precioDe(clave, nombre) {
  const opcion = catalogo[clave].opciones.find(o => o.nombre === nombre);
  if (!opcion) throw new Error('Opción de pastel inválida');
  return opcion.precio;
}

// Suma de las seis opciones. Es solo una cotización en pantalla:
// el precio final lo calcula el backend.
export function cotizar(pastel) {
  return Object.keys(catalogo).reduce(
    (total, clave) => total + precioDe(clave, pastel[clave]),
    0
  );
}

// {flavor: 'Chocolate', ...} -> {flavor: 'CHOCOLATE', ...}  (para enviar al backend)
export function aCodigos(pastel) {