import {
  ActionIcon,
  Alert,
  Button,
  Group,
  NumberInput,
  Paper,
  Select,
  Stack,
  Table,
  Text,
} from '@mantine/core';
import { IconPackages, IconPlus, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';

import {
  etiquetaTamano,
  guardarComponente,
  listarComponentes,
  listarProductos,
  quitarComponente,
  type Tamano,
} from '@/features/productos/api';
import { useAsync } from '@/lib/useAsync';

/**
 * Qué lleva un kit, por tamaño. Es lo único que hace falta para que el kit se
 * venda bien: al confirmar la venta, la base descuenta del stock estos
 * componentes y no el kit, que no tiene stock propio.
 *
 * Solo se ofrecen tamaños de productos que no son kits: un kit dentro de otro
 * lo rechaza la base, y acá ni se propone.
 */
export function KitComponentes({ tamanos }: { tamanos: Tamano[] }) {
  const ids = tamanos.map((t) => t.id);
  const componentes = useAsync(() => listarComponentes(ids), [ids.join()]);
  const catalogo = useAsync(listarProductos, []);
  const [error, setError] = useState<string | null>(null);

  const opciones = (catalogo.datos ?? [])
    .filter((p) => !p.esKit && p.activo)
    .flatMap((p) =>
      p.tamanos
        .filter((t) => t.activo)
        .map((t) => ({ value: t.id, label: `${p.nombre} · ${etiquetaTamano(t)}` })),
    );
  const nombreDe = new Map(opciones.map((o) => [o.value, o.label]));

  async function hacer(fn: () => Promise<void>) {
    setError(null);
    try {
      await fn();
      componentes.recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  if (tamanos.length === 0) {
    return (
      <Alert variant="light" color="advertencia" icon={<IconPackages size={16} />}>
        Para armar el kit, primero cargale un tamaño (por ejemplo 1 u) con su precio de
        venta.
      </Alert>
    );
  }

  return (
    <Stack gap="xs">
      <Group justify="space-between" align="flex-end">
        <Text fw={600} size="sm">
          Componentes del kit
        </Text>
        <Text size="xs" c="dimmed">
          Al vender el kit se descuentan estos productos del stock.
        </Text>
      </Group>

      {error && (
        <Alert color="error" variant="light" title="No se pudo guardar">
          {error}
        </Alert>
      )}

      {tamanos.map((t) => {
        const suyos = (componentes.datos ?? []).filter((c) => c.kitTamanoId === t.id);
        return (
          <Paper key={t.id} withBorder p="sm">
            {tamanos.length > 1 && (
              <Text size="xs" c="dimmed" mb={6}>
                {etiquetaTamano(t)}
              </Text>
            )}
            <Table verticalSpacing={4}>
              <Table.Tbody>
                {suyos.map((c) => (
                  <Table.Tr key={c.id}>
                    <Table.Td>
                      <Text size="sm">{nombreDe.get(c.componenteTamanoId) ?? '…'}</Text>
                    </Table.Td>
                    <Table.Td w={130}>
                      <NumberInput
                        size="xs"
                        min={1}
                        allowDecimal={false}
                        defaultValue={c.cantidad}
                        suffix=" u"
                        onBlur={(e) => {
                          const n = Number(e.currentTarget.value.replace(/\D/g, ''));
                          if (n > 0 && n !== c.cantidad)
                            void hacer(() =>
                              guardarComponente(t.id, c.componenteTamanoId, n),
                            );
                        }}
                      />
                    </Table.Td>
                    <Table.Td w={40}>
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        aria-label="Quitar del kit"
                        onClick={() => void hacer(() => quitarComponente(c.id))}
                      >
                        <IconTrash size={15} />
                      </ActionIcon>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
            {!componentes.cargando && suyos.length === 0 && (
              <Text size="sm" c="advertencia.4" mb={6}>
                Todavía no lleva nada: así no se puede vender.
              </Text>
            )}
            <AgregarComponente
              opciones={opciones.filter(
                (o) => !suyos.some((c) => c.componenteTamanoId === o.value),
              )}
              onAgregar={(comp, n) => hacer(() => guardarComponente(t.id, comp, n))}
            />
          </Paper>
        );
      })}
    </Stack>
  );
}

function AgregarComponente({
  opciones,
  onAgregar,
}: {
  opciones: { value: string; label: string }[];
  onAgregar: (componente: string, cantidad: number) => Promise<void>;
}) {
  const [comp, setComp] = useState<string | null>(null);
  const [n, setN] = useState<number | string>(1);
  const [guardando, setGuardando] = useState(false);

  return (
    <Group gap="xs" mt="xs" wrap="nowrap" align="flex-end">
      <Select
        size="xs"
        placeholder="Agregar un producto al kit"
        searchable
        data={opciones}
        value={comp}
        onChange={setComp}
        style={{ flexGrow: 1 }}
      />
      <NumberInput
        size="xs"
        w={90}
        min={1}
        allowDecimal={false}
        value={n}
        onChange={setN}
        suffix=" u"
      />
      <Button
        size="xs"
        leftSection={<IconPlus size={14} />}
        disabled={!comp || !(Number(n) > 0)}
        loading={guardando}
        onClick={async () => {
          if (!comp) return;
          setGuardando(true);
          await onAgregar(comp, Number(n));
          setGuardando(false);
          setComp(null);
          setN(1);
        }}
      >
        Agregar
      </Button>
    </Group>
  );
}
