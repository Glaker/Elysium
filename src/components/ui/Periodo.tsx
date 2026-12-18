import { Group, SegmentedControl, TextInput } from '@mantine/core';

import { PRESETS, periodoDe, type Periodo } from '@/lib/periodo';

/**
 * El rango de fechas de un reporte: los atajos de siempre y, al lado, las dos
 * fechas a mano para lo que no entra en un atajo. Elegir un atajo pisa las
 * fechas; tocar una fecha deja el atajo sin marcar.
 */
export function SelectorPeriodo({
  preset,
  periodo,
  onChange,
}: {
  preset: string | null;
  periodo: Periodo;
  onChange: (preset: string | null, p: Periodo) => void;
}) {
  return (
    <Group gap="xs" wrap="wrap">
      <SegmentedControl
        size="xs"
        value={preset ?? ''}
        onChange={(v) => onChange(v, periodoDe(v))}
        data={PRESETS}
      />
      <TextInput
        type="date"
        size="xs"
        aria-label="Desde"
        value={periodo.desde}
        onChange={(e) =>
          e.currentTarget.value &&
          onChange(null, { ...periodo, desde: e.currentTarget.value })
        }
      />
      <TextInput
        type="date"
        size="xs"
        aria-label="Hasta"
        value={periodo.hasta}
        onChange={(e) =>
          e.currentTarget.value &&
          onChange(null, { ...periodo, hasta: e.currentTarget.value })
        }
      />
    </Group>
  );
}
