import {
  Anchor,
  Box,
  Button,
  Drawer,
  Group,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { IconMinus, IconPlus, IconShoppingBag, IconTrash } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router';

import { useAuth } from '@/app/useAuth';
import { useCarrito } from '@/features/tienda/carritoContext';
import { plata } from '@/lib/formato';

/**
 * El carrito, en un panel que entra desde la derecha y no en una página: se
 * mira, se ajusta y se vuelve a lo que se estaba viendo.
 *
 * Por ahora es solo front. "Enviar pedido" está apagado a propósito: el pedido
 * que le llega a la administración se arma en el paso siguiente, y un botón que
 * parece mandar algo y no manda nada es peor que uno que dice que todavía no.
 */
export function CarritoDrawer() {
  const carrito = useCarrito();
  const { session } = useAuth();
  const { pathname } = useLocation();

  return (
    <Drawer
      opened={carrito.abierto}
      onClose={carrito.cerrar}
      position="right"
      size={420}
      className="usuario carrito"
      title={
        <Text className="display" fz={22} fw={800}>
          Tu carrito
        </Text>
      }
      styles={{
        content: {
          background: 'var(--ely-fondo)',
          display: 'flex',
          flexDirection: 'column',
        },
        header: {
          background: 'var(--ely-fondo)',
          borderBottom: '1px solid var(--ely-borde-tenue)',
        },
        body: { flexGrow: 1, display: 'flex', flexDirection: 'column', padding: 0 },
      }}
    >
      {carrito.lineas.length === 0 ? (
        <Stack
          align="center"
          justify="center"
          gap={8}
          py={80}
          px="lg"
          style={{ flexGrow: 1 }}
        >
          <IconShoppingBag size={40} stroke={1.2} color="var(--ely-texto-3)" />
          <Text fw={600} mt={6}>
            Todavía está vacío
          </Text>
          <Text fz={13} c="var(--ely-texto-2)" ta="center">
            Agregá productos desde el catálogo y aparecen acá.
          </Text>
          <Button
            component={Link}
            to="/catalogo"
            onClick={carrito.cerrar}
            variant="light"
            radius="xl"
            mt="md"
          >
            Ver el catálogo
          </Button>
        </Stack>
      ) : (
        <>
          <Box px="md" style={{ flexGrow: 1, overflowY: 'auto' }}>
            {carrito.lineas.map((l, i) => (
              <Group
                key={l.tamanoId}
                wrap="nowrap"
                gap={12}
                py={16}
                style={{
                  borderTop: i === 0 ? undefined : '1px solid var(--ely-borde-tenue)',
                }}
              >
                <Box style={{ flexGrow: 1, minWidth: 0 }}>
                  <Text fz={15} fw={600} lineClamp={2}>
                    {l.producto}
                  </Text>
                  <Text fz={12} c="var(--ely-texto-2)" mt={2}>
                    {l.medida} · {plata(l.precio)} c/u
                  </Text>
                  <Group gap={10} mt={10}>
                    <span className="stepper">
                      <button
                        type="button"
                        aria-label="Uno menos"
                        onClick={() => carrito.cambiar(l.tamanoId, l.cantidad - 1)}
                      >
                        <IconMinus size={14} />
                      </button>
                      <Text
                        component="span"
                        fz={14}
                        fw={600}
                        w={26}
                        ta="center"
                        className="tabular"
                      >
                        {l.cantidad}
                      </Text>
                      <button
                        type="button"
                        aria-label="Uno más"
                        onClick={() => carrito.cambiar(l.tamanoId, l.cantidad + 1)}
                      >
                        <IconPlus size={14} />
                      </button>
                    </span>
                    <UnstyledButton
                      aria-label={`Quitar ${l.producto}`}
                      onClick={() => carrito.quitar(l.tamanoId)}
                      c="var(--ely-texto-3)"
                      p={6}
                    >
                      <IconTrash size={16} />
                    </UnstyledButton>
                  </Group>
                </Box>
                <Text className="display" fz={17} fw={600} style={{ flexShrink: 0 }}>
                  {plata(l.precio * l.cantidad)}
                </Text>
              </Group>
            ))}
          </Box>

          <Box
            p="md"
            style={{
              borderTop: '1px solid var(--ely-borde-tenue)',
              background: 'var(--ely-superficie)',
            }}
          >
            <Group justify="space-between" align="baseline">
              <Text className="rotulo">Total</Text>
              <Text className="display" fz={28} fw={800} c="cian.4">
                {plata(carrito.total)}
              </Text>
            </Group>
            <Text fz={11.5} c="var(--ely-texto-3)" mt={2}>
              {carrito.unidades} {carrito.unidades === 1 ? 'producto' : 'productos'}. Los
              precios son orientativos: el importe final se confirma con el pedido.
            </Text>

            <Button fullWidth size="md" radius="xl" mt="md" disabled>
              Enviar pedido
            </Button>
            <Text fz={12} c="var(--ely-texto-2)" ta="center" mt={8}>
              {session ? (
                'Muy pronto vas a poder enviar el pedido desde acá.'
              ) : (
                <>
                  Para pedir vas a necesitar tu cuenta.{' '}
                  <Anchor
                    component={Link}
                    to="/entrar"
                    state={{ desde: pathname }}
                    onClick={carrito.cerrar}
                    c="cian.4"
                    fz={12}
                  >
                    Entrá o creala
                  </Anchor>
                </>
              )}
            </Text>
            <Group justify="center" mt={6}>
              <Anchor
                component="button"
                type="button"
                fz={12}
                c="var(--ely-texto-3)"
                onClick={carrito.vaciar}
              >
                Vaciar carrito
              </Anchor>
            </Group>
          </Box>
        </>
      )}
    </Drawer>
  );
}
