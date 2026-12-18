import {
  Alert,
  Anchor,
  Button,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconAlertTriangle,
  IconBuildingFactory2,
  IconPlus,
  IconReceipt2,
  IconUsersGroup,
} from '@tabler/icons-react';
import { Link } from 'react-router';

import { BarrasMensuales } from '@/components/ui/BarrasMensuales';
import { Pagina } from '@/components/ui/Pagina';
import { periodoDe } from '@/lib/periodo';
import { historicoProductos, resumenEconomico } from '@/features/economia/api';
import { cargarResumen } from '@/features/inicio/api';
import { cantidad, importe } from '@/lib/formato';
import { useAsync } from '@/lib/useAsync';

type Tarjeta = {
  rotulo: string;
  valor: number;
  formato?: (n: number) => string;
  pie: string;
  a: string;
  /** Lo que espera respuesta se pinta; lo que solo informa, no. */
  color?: string;
};

/**
 * La primera pantalla del admin.
 *
 * Responde "¿hay algo esperándome?" antes de que haya que abrir cuatro áreas
 * para enterarse. Son cifras que ya existen en otras pantallas: acá no se
 * decide nada, se entra. Por eso cada tarjeta es un link a la pantalla donde
 * ese número se puede tocar, y no hay ninguna acción que solo viva acá.
 */
export function InicioPage() {
  const { datos, cargando, error } = useAsync(cargarResumen, []);
  const meses = useAsync(() => resumenEconomico(periodoDe('12m')), []);
  // Los más vendidos de los últimos 90 días, por lo facturado.
  const top = useAsync(async () => {
    const hasta = new Date();
    const desde = new Date(hasta.getTime() - 90 * 864e5);
    const filas = await historicoProductos({
      desde: desde.toISOString().slice(0, 10),
      hasta: hasta.toISOString().slice(0, 10),
    });
    return filas
      .filter((f) => f.importe > 0)
      .sort((a, b) => b.importe - a.importe)
      .slice(0, 6);
  }, []);
  const maxTop = Math.max(1, ...(top.datos ?? []).map((f) => f.importe));

  const tarjetas: Tarjeta[] = [
    {
      rotulo: 'Pedidos sin responder',
      valor: datos?.pendientes ?? 0,
      pie: 'Lo que la gente pidió desde su cuenta',
      a: '/admin/stock/pedidos',
      color: (datos?.pendientes ?? 0) > 0 ? 'advertencia.4' : undefined,
    },
    {
      rotulo: 'Ventas en borrador',
      valor: datos?.borradores ?? 0,
      pie: 'Sin confirmar: todavía no descontaron stock',
      a: '/admin/ventas',
    },
    {
      rotulo: 'Deuda del padrón',
      valor: datos?.deudaTotal ?? 0,
      formato: (n) => importe(n, 'ARS'),
      pie: `${datos?.deudores ?? 0} ${datos?.deudores === 1 ? 'persona debe' : 'personas deben'}`,
      a: '/admin/deudores',
    },
    {
      rotulo: 'Vendido este mes',
      valor: datos?.ventasDelMes ?? 0,
      formato: (n) => importe(n, 'ARS'),
      pie: `${datos?.cuantasVentas ?? 0} ventas confirmadas · ${importe(datos?.gastosDelMes ?? 0, 'ARS')} de gastos`,
      a: '/admin/ventas',
    },
  ];

  return (
    <Pagina
      titulo="Tablero de control"
      descripcion="Lo que está esperando respuesta, cómo viene el año y qué es lo que más se vende."
      acciones={
        <>
          <Button
            variant="default"
            component={Link}
            to="/admin/lotes/nuevo"
            leftSection={<IconBuildingFactory2 size={15} />}
          >
            Nuevo lote
          </Button>
          <Button
            component={Link}
            to="/admin/ventas/nueva"
            leftSection={<IconPlus size={15} />}
          >
            Nueva venta
          </Button>
        </>
      }
    >
      {error && (
        <Alert
          color="error"
          variant="light"
          icon={<IconAlertTriangle size={16} />}
          title="No se pudo cargar el resumen"
        >
          {error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {tarjetas.map((t) => (
          // `c` y `td` no son decoración: la tarjeta es un `<a>`, y un link sin
          // color propio toma el del navegador — que en esquema oscuro pinta lo
          // ya visitado de violeta y ensuciaba las cuatro cifras.
          <Paper
            key={t.rotulo}
            withBorder
            p="md"
            c="var(--mantine-color-text)"
            td="none"
            component={Link}
            to={t.a}
            className="tarjeta-link"
          >
            <Text size="xs" c="dimmed">
              {t.rotulo}
            </Text>
            <Text className="tabular" fz={30} fw={700} lh={1.2} mt={2} c={t.color}>
              {cargando ? '—' : (t.formato ?? cantidad)(t.valor)}
            </Text>
            <Text size="xs" c="dimmed" mt={6}>
              {t.pie}
            </Text>
          </Paper>
        ))}
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="md">
        <Paper withBorder p="md" style={{ gridColumn: 'span 2' }}>
          <Group justify="space-between" mb="sm">
            <Text fw={600} size="sm">
              Últimos 12 meses
            </Text>
            <Anchor component={Link} to="/admin/economia" size="xs" c="cian.4">
              Ver análisis económico
            </Anchor>
          </Group>
          {meses.datos && (
            <BarrasMensuales
              series={[
                { nombre: 'Vendido', color: 'var(--mantine-color-cian-6)' },
                { nombre: 'Gastos', color: 'var(--mantine-color-advertencia-6)' },
              ]}
              puntos={meses.datos.map((m) => ({
                mes: m.mes,
                valores: [m.vendido, m.gastos],
              }))}
              formato={(n) => importe(n, 'ARS')}
            />
          )}
        </Paper>

        <Paper withBorder p="md">
          <Group justify="space-between" mb="sm">
            <Text fw={600} size="sm">
              Lo más vendido · 90 días
            </Text>
            <Anchor component={Link} to="/admin/ventas/historico" size="xs" c="cian.4">
              Histórico
            </Anchor>
          </Group>
          <Stack gap={10}>
            {(top.datos ?? []).map((f) => (
              <Stack key={f.tamanoId} gap={3}>
                <Group justify="space-between" wrap="nowrap" gap="xs">
                  <Text size="sm" truncate>
                    {f.producto}{' '}
                    <Text span size="xs" c="dimmed">
                      {f.tamano}
                    </Text>
                  </Text>
                  <Text size="sm" className="tabular" style={{ flexShrink: 0 }}>
                    {importe(f.importe, 'ARS')}
                  </Text>
                </Group>
                <Progress value={(f.importe / maxTop) * 100} size={4} color="cian" />
                <Text size="xs" c="dimmed">
                  {cantidad(f.vendidas)} unidades
                </Text>
              </Stack>
            ))}
            {top.datos?.length === 0 && (
              <Text size="sm" c="dimmed">
                No hubo ventas en los últimos 90 días.
              </Text>
            )}
          </Stack>
        </Paper>
      </SimpleGrid>

      {/*
        Dos apuntes, no dos tarjetas: no son datos de hoy, son cosas que conviene
        saber una vez. Con recuadro pesaban igual que las cuatro cifras de arriba
        y llenaban media pantalla para decir algo que se lee en cinco segundos.
      */}
      <Stack gap={8} mt={4}>
        <Group gap={8} wrap="nowrap">
          <IconUsersGroup size={15} color="var(--mantine-color-dimmed)" />
          <Text size="xs" c="dimmed">
            ¿Se registró alguien nuevo? Aparece solo en{' '}
            <Anchor component={Link} to="/admin/personas" size="xs" inherit c="cian.4">
              Personas
            </Anchor>
            : ahí le das su rol.
          </Text>
        </Group>
        <Group gap={8} wrap="nowrap">
          <IconReceipt2 size={15} color="var(--mantine-color-dimmed)" />
          <Text size="xs" c="dimmed">
            Un{' '}
            <Anchor component={Link} to="/admin/gastos" size="xs" inherit c="cian.4">
              gasto
            </Anchor>{' '}
            que es la compra de un insumo entra al stock en el mismo acto.
          </Text>
        </Group>
      </Stack>
    </Pagina>
  );
}
