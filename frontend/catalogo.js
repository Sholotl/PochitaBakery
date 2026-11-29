'use strict';

// Cada opción: [valor que entiende el backend (Cake.java), etiqueta visible, precio].
// Los precios solo sirven para la cotización en pantalla; el total
// oficial siempre lo calcula el servidor (Cake.calculateTotalPrice).
const catalogo = {
  flavor: { label: 'Sabor', opciones: [
    ['VANILLA', 'Vainilla', 70], ['LEMON', 'Limón', 80], ['CHOCOLATE', 'Chocolate', 100],
    ['STRAWBERRY', 'Fresa', 110], ['RED VELVET', 'Red velvet', 130]] },
  cover: { label: 'Cobertura', opciones: [
    ['WHIPPED CREAM', 'Chantillí', 80], ['BUTTERCREAM', 'Buttercream', 110], ['FONDANT', 'Fondant', 150]] },
  toppings: { label: 'Decoración', opciones: [
    ['NONE', 'Ninguna', 0], ['SPRINKLES', 'Granillo', 20], ['FRESH FRUIT', 'Fruta fresca', 80],
    ['CHOCOLATE CHIPS', 'Chispas de chocolate', 50], ['COOKIES', 'Galletas', 60]] },
  shape: { label: 'Forma', opciones: [
    ['ROUND', 'Redondo', 0], ['SQUARE', 'Cuadrado', 20], ['HEART', 'Corazón', 40],
    ['STAR', 'Estrella', 80], ['FLOWER', 'Flor', 100]] },
  size: { label: 'Tamaño', opciones: [
    ['SMALL', 'Chico', 100], ['MEDIUM', 'Mediano', 180], ['LARGE', 'Grande', 280], ['EXTRA-LARGE', 'Extragrande', 350]] },
  floors: { label: 'Pisos', opciones: [['1', '1', 0], ['2', '2', 100], ['3', '3', 200]] }
};

const opcion = (clave, valor) =>
  catalogo[clave].opciones.find(o => o[0] === String(valor));

const etiqueta = (clave, valor) => opcion(clave, valor)?.[1] ?? String(valor);

function cotizar(pastel) {
  return Object.keys(catalogo).reduce((total, clave) => {
    const o = opcion(clave, pastel[clave]);
    if (!o) throw new Error('Opción de pastel inválida');
    return total + o[2];
  }, 0);
}