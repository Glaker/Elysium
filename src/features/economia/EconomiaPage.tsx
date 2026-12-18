import { Alert, Paper, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { useState } from 'react';

import { BarrasMensuales } from '@/components/ui/BarrasMensuales';
import { Pagina } from '@/components/ui/Pagina';
import { SelectorPeriodo } from '@/components/ui/Periodo';
import { periodoDe, type Periodo } from '@/lib/periodo';
import { cajaPorCuenta, resumenEconomico } from '@/features/economia/api';
import { listarDeudores } from '@/features/deudores/api';
import { etiquetaMes, importe } from '@/lib/formato';
import { useAsync } from '@/lib/useAsync';

const plata = (n: number) => importe(n, 'ARS');

function Cifra({
  rotulo,
  valor,
  pie,
  color,
}: {
  rotulo: string;
  valor: number | null;
  pie: string;
  color?: string;
}) {
  return (
    <Paper withBorder p="md">
      <Text size="xs" c="dimmed">
        {rotulo}
      </Text>
      <Text className="tabular" fz={26} fw={700} lh={1.2} mt={2} c={color}>
        {valor == null ? '—' : plata(valor)}
      </Text>
      <Text size="xs" c="dimmed" mt={6}>
        {pie}
      </Text>
    </Paper>
  );
}

/**
 * El resumen de caja: cuánto se vendió, cuánto entró de verdad y cuánto salió,
 * en el período que se elija.
 *
 * Vendido y cobrado no son lo mismo y por eso van separados: la diferencia es
 * la deuda que se generó. Cobrado incluye los pagos registrados y las ventas
 * sin persona, que se toman como cobradas al contado en la cuenta de la venta.
 */
export function EconomiaPage() {
  const [preset, setPreset] = useState<string | null>('12m');
  const [periodo, setPeriodo] = useState<Periodo>(periodoDe('12m'));

  const meses = useAsync(() => resumenEconomico(periodo), [periodo]);
  const cuentas = useAsync(() => cajaPorCuenta(periodo), [periodo]);
  const deudores = useAsync(listarDeudores, []);

  const total = (k: 'vendido' | 'cobrado' | 'gastos' | 'ventas') =>
    meses.datos ? meses.datos.reduce((s, m) => s + m[k], 0) : null;
  const vendido = total('vendido');
  const cobrado = total('cobrado');
  const gastos = total('gastos');
  const resultado = cobrado != null && gastos != null ? cobrado - gastos : null;
  const deuda = deudores.datos
    ? deudores.datos.filter((d) => d.deudaTotal > 0).reduce((s, d) => s + d.deudaTotal, 0)
    : null;

  return (
    <Pagina
      titulo="Análisis económico"
      descripcion="Vendido, cobrado y gastado en el período, y por qué cuenta pasó la plata."
      acciones={
        <SelectorPeriodo
          preset={preset}
          periodo={periodo}
          onChange={(p, per) => {
            setPreset(p);
            setPeriodo(per);
          }}
        />
      }
    >
      {(meses.error || cuentas.error) && (
        <Alert
          color="error"
          variant="light"
          icon={<IconAlertTriangle size={16} />}
          title="No se pudo cargar"
        >
          {meses.error ?? cuentas.error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 5 }} spacing="md">
        <Cifra
          rotulo="Vendido"
          valor={vendido}
          pie={`${total('ventas') ?? 0} ventas confirmadas`}
        />
        <Cifra rotulo="Cobrado" valor={cobrado} pie="Pagos + ventas al contado" />
        <Cifra rotulo="Gastos" valor={gastos} pie="Compras y gastos cargados" />
        <Cifra
          rotulo="Resultado de caja"
          valor={resultado}
          pie="Cobrado menos gastos"
          color={resultado != null && resultado < 0 ? 'error.4' : undefined}
        />
        <Cifra
          rotulo="Por cobrar hoy"
          valor={deuda}
          pie="Deuda del padrón, a la fecha"
          color={deuda ? 'advertencia.4' : undefined}
        />
      </SimpleGrid>

      <Paper withBorder p="md">
        <Text fw={600} size="sm" mb="sm">
          Mes a mes
        </Text>
        {meses.datos && (
          <BarrasMensuales
            series={[
              { nombre: 'Vendido', color: 'var(--mantine-color-cian-6)' },
              { nombre: 'Cobrado', color: 'var(--mantine-color-cian-3)' },
              { nombre: 'Gastos', color: 'var(--mantine-color-advertencia-6)' },
            ]}
            puntos={meses.datos.map((m) => ({
              mes: m.mes,
              valores: [m.vendido, m.cobrado, m.gastos],
            }))}
            formato={plata}
          />
        )}
      </Paper>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Stack gap="xs">
          <Text fw={600} size="sm">
            Detalle por mes
          </Text>
          <Paper withBorder>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mes</Table.Th>
                  <Table.Th ta="right">Vendido</Table.Th>
                  <Table.Th ta="right">Cobrado</Table.Th>
                  <Table.Th ta="right">Gastos</Table.Th>
                  <Table.Th ta="right">Resultado</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {[...(meses.datos ?? [])].reverse().map((m) => {
                  const r = m.cobrado - m.gastos;
                  return (
                    <Table.Tr key={m.mes}>
                      <Table.Td>{etiquetaMes(m.mes)}</Table.Td>
                      <Table.Td ta="right">{plata(m.vendido)}</Table.Td>
                      <Table.Td ta="right">{plata(m.cobrado)}</Table.Td>
                      <Table.Td ta="right">{plata(m.gastos)}</Table.Td>
                      <Table.Td ta="right" c={r < 0 ? 'error.4' : undefined} fw={600}>
                        {plata(r)}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Paper>
        </Stack>

        <Stack gap="xs">
          <Text fw={600} size="sm">
            Por cuenta
          </Text>
          <Paper withBorder>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Cuenta</Table.Th>
                  <Table.Th ta="right">Entró</Table.Th>
                  <Table.Th ta="right">Salió</Table.Th>
                  <Table.Th ta="right">Neto</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(cuentas.datos ?? []).map((c) => (
                  <Table.Tr key={c.cuentaId ?? 'sin'}>
                    <Table.Td c={c.cuentaId ? undefined : 'dimmed'}>{c.cuenta}</Table.Td>
                    <Table.Td ta="right">{plata(c.entradas)}</Table.Td>
                    <Table.Td ta="right">{plata(c.salidas)}</Table.Td>
                    <Table.Td ta="right" fw={600}>
                      {plata(c.entradas - c.salidas)}
                    </Table.Td>
                  </Table.Tr>
                ))}
                {cuentas.datos?.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={4}>
                      <Text size="sm" c="dimmed" ta="center" py="sm">
                        No hubo movimientos de plata en el período.
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Paper>
          <Text size="xs" c="dimmed">
            Es la cuenta a la que entró cada pago o venta al contado, y de la que salió
            cada gasto. "Sin cuenta" es lo que se cargó sin indicarla.
          </Text>
        </Stack>
      </SimpleGrid>
    </Pagina>
  );
}
