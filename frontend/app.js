'use strict';
/*
Single-page interface of Pochita Bakery. It has three views:
  Home          -> cover with shortcuts
  New order     -> POST /orders
  Manage order  -> GET /orders/{id}, DELETE /orders/{id}, DELETE /clients/{id}
Nothing is stored in the browser: every piece of data comes from the backend.
*/

//============= DOM helpers =============

/* __________________________________________________________
   Creates a DOM element. Attributes starting with "on" become
   event listeners, "class" sets className, true creates a
   boolean attribute and false skips the attribute.
   ___________________________________________________________ */
function el(tag, attrs = {}, ...children)
{
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (value !== false) node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children);
  return node;
}

/* Creates a <button type="button"> that runs `action` when clicked. */
function button(text, action, style = 'link')
{
  return el('button', { type: 'button', class: style, onclick: action }, text);
}

/* Wraps a form control in a <label> with a visible title. */
function field(title, control)
{
  return el('label', { class: 'field' }, title, control);
}

/* __________________________________________________________
   Creates a text input that only accepts a positive whole
   number: no spin buttons, no letters, no signs, no decimals,
   no leading zeros. Anything typed or pasted that is not a digit
   is removed immediately. The browser also validates the final
   value with the pattern (1 to 9 digits, first digit not 0).
   The 9-digit limit keeps the value below the Java int maximum.
   ___________________________________________________________ */
function idInput(name = '')
{
  const input = el('input', {
    type: 'text',
    name,
    required: true,
    inputmode: 'numeric',
    pattern: '[1-9][0-9]{0,8}',
    maxlength: 9,
    autocomplete: 'off',
    title: 'Whole number greater than 0 (digits only)'
  });
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').replace(/^0+/, '');
  });
  return input;
}

/* Wraps content in a white rounded section. */
function panel(...children)
{
  return el('section', { class: 'panel' }, ...children);
}

/* Formats a number as Mexican pesos, e.g. 550 -> "MX$550". */
function money(value)
{
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
}

/* Formats a date as YYYY-MM-DD in local time (the format <input type="date"> uses). */
function localDate(day = new Date())
{
  return [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
}

/* Turns "2026-12-10" into a readable date such as "December 10, 2026". */
function dateLabel(value)
{
  return new Date(value + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

//============= Page structure =============

const main = el('main');
const notice = el('p', { role: 'status', class: 'notice' });
const nav = el('nav', { 'aria-label': 'Main navigation' });

document.body.append(
  el('header', {}, el('div', { class: 'bar' }, el('p', { class: 'brand' }, 'Pochita ', el('i', {}, 'Bakery')), nav)),
  main);

const pages = { home: 'Home', order: 'New order', manage: 'Manage order' };
const views = { home: home, order: newOrder, manage: manage };
let view = 'home';

/* __________________________________________________________
   Shows a message in the notice bar. Errors are drawn in red.
   An empty message clears the bar.
   ___________________________________________________________ */
function say(message = '', isError = false)
{
  notice.textContent = message;
  notice.classList.toggle('error', isError);
  if (message) notice.scrollIntoView({ block: 'nearest' });
}

/* __________________________________________________________
   Switches to another view: rebuilds the navigation (marking the
   current tab), shows an optional message and draws the view.
   ___________________________________________________________ */
function go(next, message = '')
{
  view = next;
  nav.replaceChildren(...Object.entries(pages).map(([id, label]) => {
    const tab = button(label, () => go(id));
    if (id === view) tab.setAttribute('aria-current', 'page');
    return tab;
  }));
  main.replaceChildren(notice, ...views[view]());
  say(message);
  window.scrollTo(0, 0);
}

/* __________________________________________________________
   Runs a backend call. If it fails, the error message is shown
   on screen and undefined is returned instead of throwing.
   ___________________________________________________________ */
async function attempt(action)
{
  try { return await action(); }
  catch (error) { say(error.message, true); return undefined; }
}

/* __________________________________________________________
   Builds the list of details of an order exactly as returned by
   the backend (OrderResponse): client, cake, delivery date and
   the total price calculated by the server.
   ___________________________________________________________ */
function orderDetails(order)
{
  const rows = [
    ['Client', order.client.name + ' (ID ' + order.client.id + ')'],
    ['Phone', order.client.phone],
    ...Object.entries(catalog).map(([key, group]) => [group.label, labelOf(key, order.cake[key])]),
    ['Delivery', dateLabel(order.deliveryDate)],
    ['Total', money(order.totalPrice)]
  ];
  return el('dl', { class: 'details' },
    ...rows.flatMap(([term, value]) => [el('dt', {}, term), el('dd', {}, value)]));
}

//============= View: Home =============

/* __________________________________________________________
   Cover page with a picture and two shortcuts: place an order
   and manage an order.
   ___________________________________________________________ */
function home()
{
  return [el('section', { class: 'hero' },
    el('article', { class: 'herocopy' },
      el('span', { class: 'kicker' }, 'Order desk'),
      el('h1', {}, 'Cakes ', el('br'), el('i', {}, 'made to order.')),
      el('p', { class: 'actions' },
        button('Place order  ↗', () => go('order'), 'primary'),
        button('Manage order', () => go('manage'), 'secondary'))),
    el('img', { src: 'assets/pastel.jpg', alt: 'Cream cake with raspberries and cherries' }))];
}

//============= View: New order (POST /orders) =============

/* __________________________________________________________
   Order form: cake options, delivery date and client (new or
   existing). It shows a live preview and a price estimate, and
   on submit sends the order with POST /orders.
   ___________________________________________________________ */
function newOrder()
{
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const selects = Object.entries(catalog).map(([key, group]) =>
    field(group.label, el('select', { name: key },
      ...group.options.map(([value, label]) => el('option', { value }, label)))));
  const date = field('Delivery date',
    el('input', { type: 'date', name: 'deliveryDate', required: true, min: localDate(tomorrow) }));

  const choice = (value, text, checked) =>
    el('label', { class: 'choice' }, el('input', { type: 'radio', name: 'clientType', value, checked }), text);
  const newFields = el('fieldset', { class: 'fields' },
    field('Name', el('input', { name: 'name', required: true, maxlength: 100, autocomplete: 'name' })),
    field('Phone', el('input', { name: 'phone', required: true, type: 'tel', maxlength: 22, autocomplete: 'tel' })));
  const existingFields = el('fieldset', { class: 'fields' },
    field('Client ID', idInput('clientId')));

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 335 260');
  svg.setAttribute('role', 'img');
  const caption = el('figcaption', { 'aria-live': 'polite' });
  const preview = el('figure', { class: 'cake-preview' }, el('h2', {}, 'Your cake'), svg, caption);
  const receipt = el('aside', { class: 'panel receipt', 'aria-label': 'Price estimate' });
  const submit = el('button', { class: 'primary' }, 'Confirm order');

  const form = el('form', { class: 'panel' },
    el('fieldset', {}, el('legend', {}, 'Cake'), el('div', { class: 'fields' }, ...selects, date)),
    el('fieldset', {}, el('legend', {}, 'Client'),
      el('p', { class: 'choices' }, choice('new', 'New client', true), choice('existing', 'Existing client', false)),
      newFields, existingFields),
    submit);

  /* Reads the six cake options from the form as {flavor, cover, ...}. */
  function configuration()
  {
    return Object.fromEntries(Object.keys(catalog).map(k => [k, form.elements[k].value]));
  }

  /* True when the "New client" radio is selected. */
  function isNewClient()
  {
    return form.elements.clientType.value === 'new';
  }

  /* Shows only the fields of the selected client type and disables the other group so it is not validated or sent. */
  function toggleClient()
  {
    const isNew = isNewClient();
    newFields.hidden = !isNew;
    existingFields.hidden = isNew;
    newFields.disabled = !isNew;
    existingFields.disabled = isNew;
  }

  /* Redraws the cake preview, its caption and the price estimate. */
  function update()
  {
    const cake = configuration();
    renderCakePreview(svg, cake);
    caption.textContent = labelOf('flavor', cake.flavor) + ' cake · ' + labelOf('cover', cake.cover);
    receipt.replaceChildren(el('h2', {}, 'Estimate'),
      el('ul', { class: 'rows' },
        ...Object.entries(catalog).map(([key, group]) =>
          el('li', { class: 'row' },
            el('span', {}, el('small', {}, group.label), el('br'), labelOf(key, cake[key])),
            money(findOption(key, cake[key])[2]))),
        el('li', { class: 'row total', 'aria-live': 'polite' }, 'Estimated total', money(estimatePrice(cake)))));
  }

  form.onchange = () => { toggleClient(); update(); };
  toggleClient();
  update();

  /* Builds the CreateOrderRequest body, sends it and shows the confirmation (or the error). */
  form.onsubmit = async event => {
    event.preventDefault();
    const values = new FormData(form);
    const isNew = isNewClient();
    const body = {
      newClient: isNew,
      clientId: isNew ? 0 : Number(values.get('clientId')),
      name: isNew ? values.get('name').trim() : '',
      phone: isNew ? values.get('phone').trim() : '',
      ...configuration(),
      floors: Number(form.elements.floors.value),
      deliveryDate: values.get('deliveryDate')
    };

    submit.disabled = true;
    const order = await attempt(() => api.createOrder(body));
    submit.disabled = false;

    if (order) {
      main.replaceChildren(notice, confirmation(order));
      say('');
      window.scrollTo(0, 0);
    }
  };

  return [el('h1', {}, 'New order'),
    el('section', { class: 'split builder' }, form, el('aside', { class: 'preview-column' }, preview, receipt))];
}

/* __________________________________________________________
   Confirmation screen shown after creating an order. It displays
   the order ID in large type so the user can write it down, plus
   the client ID needed for future orders.
   ___________________________________________________________ */
function confirmation(order)
{
  return panel(
    el('p', { class: 'kicker' }, 'Order placed'),
    el('p', { class: 'muted' }, 'Write down this number to look up or cancel your order:'),
    el('strong', { class: 'big-id' }, '#' + order.id),
    orderDetails(order),
    el('p', { class: 'muted' }, 'Your client ID is ' + order.client.id + '. Use it next time as an existing client.'),
    el('p', { class: 'actions' },
      button('Place another order', () => go('order'), 'primary'),
      button('Manage order', () => go('manage'), 'secondary')));
}

//============= View: Manage order =============

/* __________________________________________________________
   Builds a small form with one whole-number ID field and one
   button. When submitted it disables the button, calls
   onSubmit(id, form) and enables the button again.
   ___________________________________________________________ */
function idForm(label, buttonText, buttonClass, onSubmit)
{
  const input = idInput();
  const submit = el('button', { class: buttonClass }, buttonText);
  const form = el('form', { class: 'idform' }, field(label, input), submit);

  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    await onSubmit(Number(input.value), form);
    submit.disabled = false;
  };
  return form;
}

/* __________________________________________________________
   Asks for confirmation and deletes an order with
   DELETE /orders/{id}. Returns true only if it was deleted.
   ___________________________________________________________ */
async function removeOrder(id)
{
  if (!confirm('Delete order #' + id + '? This cannot be undone.')) return false;
  const done = await attempt(async () => { await api.deleteOrder(id); return true; });
  if (done) say('Order #' + id + ' deleted.');
  return Boolean(done);
}

/* __________________________________________________________
   Quick management screen with three blocks:
     1. Find order    -> GET /orders/{id}, with a delete button
     2. Delete order  -> DELETE /orders/{id}
     3. Delete client -> DELETE /clients/{id} (also deletes the
                         client's orders)
   Every delete asks for confirmation first.
   ___________________________________________________________ */
function manage()
{
  const result = el('section', { 'aria-live': 'polite' });

  /* Draws the details of a found order with a button to delete it. */
  function showOrder(order)
  {
    result.replaceChildren(
      el('h3', {}, 'Order #' + order.id),
      orderDetails(order),
      el('p', {}, button('Delete order', async () => {
        if (await removeOrder(order.id)) result.replaceChildren();
      }, 'danger')));
  }

  const find = idForm('Order ID', 'Search', 'primary', async id => {
    say('');
    result.replaceChildren();
    const order = await attempt(() => api.getOrder(id));
    if (order) showOrder(order);
  });

  const deleteOrder = idForm('Order ID', 'Delete order', 'danger', async (id, form) => {
    say('');
    if (await removeOrder(id)) { form.reset(); result.replaceChildren(); }
  });

  const deleteClient = idForm('Client ID', 'Delete client', 'danger', async (id, form) => {
    say('');
    if (!confirm('Delete client ' + id + ' and ALL of their orders? This cannot be undone.')) return;
    const done = await attempt(async () => { await api.deleteClient(id); return true; });
    if (done) { form.reset(); result.replaceChildren(); say('Client ' + id + ' and their orders deleted.'); }
  });

  return [el('h1', {}, 'Manage order'),
    panel(el('h2', {}, 'Find order'), find, result),
    panel(el('h2', {}, 'Delete order'), deleteOrder),
    panel(el('h2', {}, 'Delete client'),
      el('p', { class: 'muted' }, 'This also deletes all of the client\'s orders.'), deleteClient)];
}

go('home');