'use strict';
/*
Vector illustration of the cake. It uses the same values that are sent
to the backend, so the picture always matches the order being placed.
*/

/* __________________________________________________________
   Builds the SVG markup (as a string) for a cake configuration:
   plate, tiers with their shape, cover and toppings, and a slice
   showing the flavor.
   ___________________________________________________________ */
function cakeArtwork(cake)
{
  const crumb = { VANILLA: '#e8bb7b', LEMON: '#ebce61', CHOCOLATE: '#67412e', STRAWBERRY: '#d9868f', 'RED VELVET': '#9b3943' }[cake.flavor];
  const [light, middle, shade] = {
    'WHIPPED CREAM': ['#fffdf7', '#f7efe1', '#d9cab8'],
    BUTTERCREAM:     ['#fff1c6', '#ecd39d', '#c1a171'],
    FONDANT:         ['#ffebea', '#e9b8ba', '#bf8e94']
  }[cake.cover];
  const size = { SMALL: .77, MEDIUM: .85, LARGE: .93, 'EXTRA-LARGE': 1 }[cake.size];

  const ellipse = (x, y, rx, ry, color) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + color + '"/>';

  /* __________________________________________________________
     Returns the SVG path of the cake outline for the chosen shape.
     ___________________________________________________________ */
  function outline()
  {
    if (cake.shape === 'SQUARE') return 'M-90 -10 L15 -34 L90 8 L-15 32 Z';
    if (cake.shape === 'HEART') return 'M0 36 C-19 24 -96 9 -88 -12 C-81 -37 -24 -39 0 -18 C27 -41 80 -35 88 -15 C101 6 35 29 0 36Z';
    if (cake.shape === 'ROUND') return 'M-92 0 A92 31 0 1 0 92 0 A92 31 0 1 0 -92 0Z';

    // STAR and FLOWER are generated point by point.
    const points = [];
    const star = cake.shape === 'STAR';
    const count = star ? 10 : 120;
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count - Math.PI / 2;
      const r = star ? (i % 2 ? .48 : 1) : .85 + .15 * Math.cos(6 * angle);
      points.push((i ? 'L' : 'M') + (94 * r * Math.cos(angle)).toFixed(2) + ' ' + (34 * r * Math.sin(angle)).toFixed(2));
    }
    return points.join(' ') + 'Z';
  }
  const path = outline();

  /* __________________________________________________________
     Returns the SVG of one topping piece placed at (x, y).
     The index i only varies the sprinkle colors.
     ___________________________________________________________ */
  function topping(x, y, i)
  {
    if (cake.toppings === 'FRESH FRUIT') return ellipse(x, y, 6, 4.7, '#a93148') + ellipse(x - 1.5, y - 2, 1.7, 1, '#f7b7a8') + ellipse(x + 2, y - 4.4, 2.8, 1.1, '#688052');
    if (cake.toppings === 'COOKIES') return ellipse(x, y, 7, 4.8, '#ad7549') + ellipse(x, y - 1, 6.5, 4, '#dbab72') + ellipse(x - 2, y - 1, 1, 1, '#694734') + ellipse(x + 2, y, 1.2, 1, '#694734');
    if (cake.toppings === 'CHOCOLATE CHIPS') return '<path d="M' + (x - 3) + ' ' + y + 'q2 -2 3 -6q1 4 3 6q-3 3 -6 0" fill="#513126"/>';
    if (cake.toppings === 'SPRINKLES') return '<path d="M' + x + ' ' + y + 'l3 1.4" stroke="' + ['#b83b57', '#568883', '#e5a448', '#b78cbe'][i % 4] + '" stroke-width="2.4" stroke-linecap="round"/>';
    return '';
  }

  /* __________________________________________________________
     Draws one tier: walls, cover texture, top surface and, only
     on the highest tier, the toppings. Returns a positioned <g>.
     ___________________________________________________________ */
  function tier(scale, baseline, decorate)
  {
    let body = '';

    // Overlapping, shifted outlines form continuous walls even for concave shapes.
    for (let y = 40; y >= 1; y--) body += '<path d="' + path + '" transform="translate(0 ' + y + ')" fill="url(#icing-wall)"/>';

    if (cake.cover !== 'FONDANT') {
      for (const y of (cake.cover === 'WHIPPED CREAM' ? [10, 19, 28, 37] : [33, 37])) {
        body += '<path d="' + path + '" transform="translate(0 ' + y + ')" fill="none" stroke="' + shade + '" stroke-width="1" opacity=".46"/>';
      }
    }
    body += '<path d="' + path + '" fill="url(#icing-top)" stroke="' + shade + '" stroke-width=".8"/>';

    if (decorate) {
      const count = cake.toppings === 'SPRINKLES' ? 55 : 14;
      for (let i = 0; i < count; i++) {
        const angle = i * 2.39996;
        const radius = Math.sqrt((i + .5) / count);
        const x = 42 * radius * Math.cos(angle);
        const y = 12 * radius * Math.sin(angle) + (cake.shape === 'HEART' ? 8 : 0);
        body += topping(x, y, i);
      }
    }
    return '<g transform="translate(144 ' + baseline + ') scale(' + scale + ')">' + body + '</g>';
  }

  // Stack the tiers from the bottom up; each one is smaller than the previous.
  let levels = '', base = 197;
  for (let i = 0; i < Number(cake.floors); i++) {
    const scale = size * (1 - .22 * i);
    const top = base - 40 * scale;
    levels += tier(scale, top, i === Number(cake.floors) - 1);
    base = top;
  }

  let pores = '';
  for (let i = 0; i < 38; i++) pores += ellipse(2 + (i * 37 % 51), 5 + (i * 13 % 29), i % 3 === 0 ? 1.1 : .6, .6, '#74462e');
  const slice = '<g transform="translate(247 190)">' + ellipse(29, 41, 40, 5, '#e4d2c2') +
    '<path d="M0 0L58 4V40L0 34Z" fill="' + crumb + '"/><g opacity=".35">' + pores + '</g>' +
    '<path d="M0 12l58 5v3L0 15ZM0 23l58 5v3L0 26Z" fill="' + light + '"/>' +
    '<path d="M0 -3L22 -13L59 1L58 6L0 1Z" fill="' + light + '"/><path d="M58 5l4 -3v36l-4 3Z" fill="' + middle + '"/></g>';

  return '<defs><linearGradient id="icing-wall"><stop stop-color="' + shade + '"/><stop offset=".37" stop-color="' + middle + '"/><stop offset=".65" stop-color="' + light + '"/><stop offset="1" stop-color="' + shade + '"/></linearGradient><linearGradient id="icing-top" x2=".3" y2="1"><stop stop-color="' + light + '"/><stop offset="1" stop-color="' + middle + '"/></linearGradient></defs>' +
    ellipse(144, 225, 106, 10, '#e8d9cc') + '<path d="M131 200h26l4 17q3 3 18 5q2 6 -35 6t-35 -6q16 -2 19 -5Z" fill="#cfbead"/>' +
    ellipse(144, 201, 113, 32, '#cebdac') + ellipse(144, 197, 114, 32, '#f6eee3') + levels + slice;
}

/* __________________________________________________________
   Draws the cake inside an <svg> element and sets an accessible
   description built from the chosen options.
   ___________________________________________________________ */
function renderCakePreview(svg, cake)
{
  svg.innerHTML = cakeArtwork(cake);
  svg.setAttribute('aria-label',
    ['shape', 'size', 'flavor', 'cover', 'toppings'].map(k => labelOf(k, cake[k])).join(', ') +
    ', ' + cake.floors + ' floor(s)');
}