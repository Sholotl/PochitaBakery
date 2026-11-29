/*
Funciones para dar formato a valores que se muestran o se guardan.
*/

// 650 -> "$650" (pesos mexicanos, sin decimales)
export function money(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  }).format(value);
}

// Date -> "2026-12-05" (fecha local, formato que usa el input type="date")
export function localDate(day = new Date()) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0')
  ].join('-');
}

// "2026-12-05" -> "5 dic 2026" (para mostrar al usuario)
export function dateLabel(value) {
  return new Date(value + 'T12:00:00').toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}