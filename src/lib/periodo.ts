/** Rangos de fechas de los reportes del admin. */

export type Periodo = { desde: string; hasta: string };

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Los rangos que se piden siempre. "Todo" arranca antes de la primera venta cargada. */
export function periodoDe(clave: string): Periodo {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = hoy.getMonth();
  switch (clave) {
    case 'mes':
      return { desde: iso(new Date(y, m, 1)), hasta: iso(new Date(y, m + 1, 0)) };
    case 'anterior':
      return { desde: iso(new Date(y, m - 1, 1)), hasta: iso(new Date(y, m, 0)) };
    case '3m':
      return { desde: iso(new Date(y, m - 2, 1)), hasta: iso(new Date(y, m + 1, 0)) };
    case 'anio':
      return { desde: iso(new Date(y, 0, 1)), hasta: iso(new Date(y, 11, 31)) };
    case 'todo':
      return { desde: '2024-01-01', hasta: iso(new Date(y, m + 1, 0)) };
    default:
      return { desde: iso(new Date(y, m - 11, 1)), hasta: iso(new Date(y, m + 1, 0)) };
  }
}

export const PRESETS = [
  { value: 'mes', label: 'Este mes' },
  { value: 'anterior', label: 'Mes pasado' },
  { value: '3m', label: '3 meses' },
  { value: '12m', label: '12 meses' },
  { value: 'anio', label: 'Este año' },
  { value: 'todo', label: 'Todo' },
];
