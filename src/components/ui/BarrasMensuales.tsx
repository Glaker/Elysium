import { Box, Group, Text, Tooltip } from '@mantine/core';

import { etiquetaMes } from '@/lib/formato';

export type Serie = { nombre: string; color: string };
export type PuntoMes = { mes: string; valores: number[] };

/**
 * Barras agrupadas por mes. Sin librería: son pocas barras, y un gráfico que
 * hay que cargar aparte para mostrar doce números es más peso que dato.
 *
 * Cada barra tiene su tooltip con la cifra exacta: la altura sirve para ver la
 * tendencia, el número para usarlo.
 */
export function BarrasMensuales({
  series,
  puntos,
  formato,
  alto = 180,
}: {
  series: Serie[];
  puntos: PuntoMes[];
  formato: (n: number) => string;
  alto?: number;
}) {
  const max = Math.max(1, ...puntos.flatMap((p) => p.valores));

  return (
    <Box>
      <Group gap="md" mb="xs">
        {series.map((s) => (
          <Group key={s.nombre} gap={6}>
            <Box w={10} h={10} style={{ borderRadius: 2, background: s.color }} />
            <Text size="xs" c="dimmed">
              {s.nombre}
            </Text>
          </Group>
        ))}
      </Group>
      <Box
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puntos.length}, minmax(0, 1fr))`,
          gap: 6,
          alignItems: 'end',
          height: alto,
          borderBottom: '1px solid var(--mantine-color-default-border)',
        }}
      >
        {puntos.map((p) => (
          <Group
            key={p.mes}
            gap={2}
            align="flex-end"
            wrap="nowrap"
            h="100%"
            justify="center"
          >
            {p.valores.map((v, i) => (
              <Tooltip
                key={i}
                label={`${series[i]?.nombre} · ${etiquetaMes(p.mes)}: ${formato(v)}`}
              >
                <Box
                  style={{
                    flex: 1,
                    maxWidth: 22,
                    height: `${(v / max) * 100}%`,
                    minHeight: v > 0 ? 2 : 0,
                    background: series[i]?.color,
                    borderRadius: '3px 3px 0 0',
                  }}
                />
              </Tooltip>
            ))}
          </Group>
        ))}
      </Box>
      <Box
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puntos.length}, minmax(0, 1fr))`,
          gap: 6,
        }}
        mt={4}
      >
        {puntos.map((p) => (
          <Text key={p.mes} size="xs" c="dimmed" ta="center" className="tabular">
            {etiquetaMes(p.mes)}
          </Text>
        ))}
      </Box>
    </Box>
  );
}
