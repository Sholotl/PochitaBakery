'use strict';
/*
Cake options available in the form. Each option is
[value sent to the backend (must match Cake.java), visible label, price].
Prices are only used for the on-screen estimate: the official total is
always calculated by the server (Cake.calculateTotalPrice).
*/

const catalog = {
  flavor: { label: 'Flavor', options: [
    ['VANILLA', 'Vanilla', 70], ['LEMON', 'Lemon', 80], ['CHOCOLATE', 'Chocolate', 100],
    ['STRAWBERRY', 'Strawberry', 110], ['RED VELVET', 'Red velvet', 130]] },
  cover: { label: 'Cover', options: [
    ['WHIPPED CREAM', 'Whipped cream', 80], ['BUTTERCREAM', 'Buttercream', 110], ['FONDANT', 'Fondant', 150]] },
  toppings: { label: 'Toppings', options: [
    ['NONE', 'None', 0], ['SPRINKLES', 'Sprinkles', 20], ['FRESH FRUIT', 'Fresh fruit', 80],
    ['CHOCOLATE CHIPS', 'Chocolate chips', 50], ['COOKIES', 'Cookies', 60]] },
  shape: { label: 'Shape', options: [
    ['ROUND', 'Round', 0], ['SQUARE', 'Square', 20], ['HEART', 'Heart', 40],
    ['STAR', 'Star', 80], ['FLOWER', 'Flower', 100]] },
  size: { label: 'Size', options: [
    ['SMALL', 'Small', 100], ['MEDIUM', 'Medium', 180], ['LARGE', 'Large', 280], ['EXTRA-LARGE', 'Extra large', 350]] },
  floors: { label: 'Floors', options: [['1', '1', 0], ['2', '2', 100], ['3', '3', 200]] }
};

/* __________________________________________________________
   Finds the [value, label, price] entry of one option, or
   undefined if the value is not in the catalog.
   ___________________________________________________________ */
function findOption(key, value)
{
  return catalog[key].options.find(o => o[0] === String(value));
}

/* __________________________________________________________
   Returns the visible label of an option. Falls back to the
   raw value if it is unknown.
   ___________________________________________________________ */
function labelOf(key, value)
{
  return findOption(key, value)?.[1] ?? String(value);
}

/* __________________________________________________________
   Adds up the price of every option of a cake configuration
   ({flavor, cover, toppings, shape, size, floors}). Throws if
   any value is not in the catalog.
   ___________________________________________________________ */
function estimatePrice(cake)
{
  return Object.keys(catalog).reduce((total, key) => {
    const option = findOption(key, cake[key]);
    if (!option) throw new Error('Invalid cake option');
    return total + option[2];
  }, 0);
}