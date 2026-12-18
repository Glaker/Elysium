import { Alert, Anchor, Badge, Group, Paper, SimpleGrid, Text } from '@mantine/core';
import { IconAlertTriangle, IconInfoCircle } from '@tabler/icons-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Pagina } from '@/components/ui/Pagina';
import { SelectorPeriodo } from '@/components/ui/Periodo';
import { periodoDe, type Periodo } from '@/lib/periodo';
import { Tabla, type Columna } from '@/components/ui/Tabla';
import { historicoProductos, type FilaHistorico } from '@/features/economia/api';
import { cantidad, importe } from '@/lib/formato';
import { useAsync } from '@/lib/useAsync';

/** Una cifra de unidades. Nulo es "no aplica" (un kit no tiene stock), no cero. */
function Unidades({ n, rojoSiNegativo }: { n: number | null; rojoSiNegativo?: boolean }) {
  if (n == null)
    return (
      <Text size="sm" c="dimmed">
        —
      </Text>
    );
  return (
    <Text
      size="sm"
      className="tabular"
      c={rojoSiNegativo && n < 0 ? 'error.4' : n === 0 ? 'dimmed' : undefined}
      fw={rojoSiNegativo ? 600 : undefined}
    >
      {cantidad(n)}
    </Text>
  );
}

/**
 * Qué pasó con cada producto en el período: con cuánto se arrancó, cuánto
 * entró, cuánto se vendió y con cuánto se terminó.
 *
 * El inventario inicial es el stock a la fecha "desde": todo lo que entró antes
 * (la carga de stock inicial, la producción, los ajustes) menos todo lo vendido
 * antes. Lo vendido sale de las ventas confirmadas —incluidas las importadas
 * del Excel, que no movieron stock—, con los kits abiertos en sus componentes.
 */
export function HistoricoPage() {
  const [preset, setPreset] = useState<string | null>('anio');
  const [periodo, setPeriodo] = useState<Periodo>(periodoDe('anio'));
  const { datos, cargando, error } = useAsync(
    () => historicoProductos(periodo),
    [periodo],
  );

  const filas = datos?.filter(
    (f) => f.vendidas || f.enKits || f.inicial || f.entradas || f.ajustes,
  );
  const unidades = (datos ?? []).reduce((s, f) => s + f.vendidas, 0);
  const facturado = (datos ?? []).reduce((s, f) => s + f.importe, 0);
  const negativos = (datos ?? []).filter((f) => f.final != null && f.final < 0).length;

  const columnas: Columna<FilaHistorico>[] = [
    {
      clave: 'producto',
      titulo: 'Producto',
      orden: (f) => f.producto,
      render: (f) => (
        <Group gap={6} wrap="nowrap">
          <Text size="sm" fw={500}>
            {f.producto}
          </Text>
          {f.esKit && (
            <Badge size="xs" variant="light" color="cian">
              Kit
            </Badge>
          )}
        </Group>
      ),
    },
    {
      clave: 'tamano',
      titulo: 'Tamaño',
      render: (f) => (
        <Text size="sm" c="dimmed">
          {f.tamano}
        </Text>
      ),
    },
    {
      clave: 'inicial',
      titulo: 'Inventario inicial',
      numerica: true,
      orden: (f) => f.inicial,
      render: (f) => <Unidades n={f.inicial} />,
    },
    {
      clave: 'entradas',
      titulo: 'Entradas',
      numerica: true,
      orden: (f) => f.entradas,
      render: (f) => <Unidades n={f.entradas} />,
    },
    {
      clave: 'ajustes',
      titulo: 'Ajustes',
      numerica: true,
      orden: (f) => f.ajustes,
      render: (f) => <Unidades n={f.ajustes} />,
    },
    {
      clave: 'vendidas',
      titulo: 'Vendidas',
      numerica: true,
      orden: (f) => f.vendidas,
      render: (f) => <Unidades n={f.vendidas} />,
    },
    {
      clave: 'enKits',
      titulo: 'En kits',
      numerica: true,
      orden: (f) => f.enKits,
      render: (f) => <Unidades n={f.enKits} />,
    },
    {
      clave: 'importe',
      titulo: 'Facturado',
      numerica: true,
      orden: (f) => f.importe,
      render: (f) => (
        <Text size="sm" className="tabular">
          {importe(f.importe, 'ARS')}
        </Text>
      ),
    },
    {
      clave: 'final',
      titulo: 'Stock final',
      numerica: true,
      orden: (f) => f.final,
      render: (f) => <Unidades n={f.final} rojoSiNegativo />,
    },
  ];

  return (
    <Pagina
      titulo="Histórico de ventas"
      descripcion="Por producto: inventario inicial, entradas, ventas y stock al final del período."
      volver={{ a: '/admin/ventas', texto: 'Volver a ventas' }}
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
      {error && (
        <Alert
          color="error"
          variant="light"
          icon={<IconAlertTriangle size={16} />}
          title="No se pudo cargar"
        >
          {error}
        </Alert>
      )}

      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <Paper withBorder p="md">
          <Text size="xs" c="dimmed">
            Unidades vendidas
          </Text>
          <Text className="tabular" fz={26} fw={700}>
            {cargando ? '—' : cantidad(unidades)}
          </Text>
        </Paper>
        <Paper withBorder p="md">
          <Text size="xs" c="dimmed">
            Facturado
          </Text>
          <Text className="tabular" fz={26} fw={700}>
            {cargando ? '—' : importe(facturado, 'ARS')}
          </Text>
        </Paper>
        <Paper withBorder p="md">
          <Text size="xs" c="dimmed">
            Productos con stock negativo
          </Text>
          <Text
            className="tabular"
            fz={26}
            fw={700}
            c={negativos ? 'error.4' : undefined}
          >
            {cargando ? '—' : negativos}
          </Text>
        </Paper>
      </SimpleGrid>

      {negativos > 0 && (
        <Alert variant="light" color="advertencia" icon={<IconInfoCircle size={16} />}>
          Hay productos que terminan en negativo: se vendió más de lo que figura como
          entrado. Casi siempre es que falta el inventario inicial. Se carga con un{' '}
          <Anchor component={Link} to="/admin/stock/recuentos" inherit c="cian.4">
            recuento de stock inicial
          </Anchor>{' '}
          con la fecha en que se contó, y desde ahí el histórico cierra.
        </Alert>
      )}

      <Tabla
        filas={filas ?? null}
        idDe={(f) => f.tamanoId}
        columnas={columnas}
        cargando={cargando}
        textoBusqueda={(f) => `${f.producto} ${f.tamano}`}
        placeholderBusqueda="Buscar producto"
        anchoMinimo={980}
        vacio={{
          titulo: 'Nada en este período',
          descripcion: 'No hubo ventas ni movimientos de stock entre esas fechas.',
        }}
      />
    </Pagina>
  );
}
