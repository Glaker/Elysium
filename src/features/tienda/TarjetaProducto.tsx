import { Box, Button, Group, Text } from '@mantine/core';
import { IconFlask, IconMinus, IconPlus, IconShoppingBagPlus } from '@tabler/icons-react';

import type { ItemTienda } from '@/features/tienda/api';
import { useCarrito } from '@/features/tienda/carritoContext';
import { categoriaPorValor } from '@/features/tienda/categorias';
import { plata } from '@/lib/formato';

/**
 * El dibujo del producto mientras no haya fotos: el frasco de vidrio sobre el
 * tono de su categoría, con el ícono de la sección adentro y la medida abajo.
 * Es decoración, por eso `aria-hidden`: el nombre y la medida se leen igual en
 * el texto de la tarjeta.
 */
export function VisualProducto({ item }: { item: ItemTienda }) {
  const cat = categoriaPorValor(item.categoria);
  const [a, b] = cat?.tono ?? ['#2d2540', '#4b3a6b'];
  const Icono = cat?.icono ?? IconFlask;

  return (
    <Box
      className="tile"
      aria-hidden
      style={{
        background: `radial-gradient(circle at 75% 20%, ${b} 0%, transparent 60%), linear-gradient(150deg, ${a} 0%, #17141f 100%)`,
      }}
    >
      <Box className="frasco" w="34%" style={{ aspectRatio: '3 / 4' }}>
        <Box className="tapa" />
        <Icono size={30} stroke={1.4} color="rgba(255,255,255,0.85)" />
      </Box>
      <span className="chip-tile">{item.medida}</span>
    </Box>
  );
}

/**
 * Un tamaño a la venta. En la tienda sí son tarjetas y no filas: acá no se
 * compara una columna de precios, se elige qué llevar, y la tarjeta tiene lugar
 * para la descripción y el dibujo (DISENIO-USUARIO §8).
 *
 * Una vez en el carrito, el botón se vuelve el − n +: el estado del carrito se
 * ve en la misma tarjeta sin abrirlo.
 */
export function TarjetaProducto({ item }: { item: ItemTienda }) {
  const carrito = useCarrito();
  const enCarrito = carrito.lineas.find((l) => l.tamanoId === item.tamanoId);
  const cat = categoriaPorValor(item.categoria);

  return (
    <Box className="tarjeta" h="100%">
      <VisualProducto item={item} />

      <Box p={18} style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        {cat && (
          <Text className="rotulo" mb={6}>
            {cat.nombre}
          </Text>
        )}
        <Text className="display" fz={20} fw={800} lh={1.2}>
          {item.producto}
        </Text>
        {item.descripcion && (
          <Text fz={13.5} c="var(--ely-texto-2)" mt={6} lh={1.5} lineClamp={3}>
            {item.descripcion}
          </Text>
        )}

        <Group justify="space-between" align="flex-end" mt="auto" pt={16} wrap="nowrap">
          <Box>
            {item.precio != null ? (
              <Text className="display" fz={22} fw={600} c="cian.4" lh={1}>
                {plata(item.precio)}
              </Text>
            ) : (
              <>
                <Text className="display" fz={22} fw={600} c="var(--ely-texto-3)" lh={1}>
                  —
                </Text>
                <Text fz={11} c="advertencia.4" mt={3}>
                  Sin precio
                </Text>
              </>
            )}
            {item.esCosto && item.precio != null && (
              <Text fz={11} c="var(--ely-texto-3)" mt={4}>
                Tu precio de reventa
              </Text>
            )}
          </Box>

          {enCarrito ? (
            <span className="stepper">
              <button
                type="button"
                aria-label="Uno menos"
                onClick={() => carrito.cambiar(item.tamanoId, enCarrito.cantidad - 1)}
              >
                <IconMinus size={15} />
              </button>
              <Text
                component="span"
                fz={14}
                fw={600}
                w={26}
                ta="center"
                className="tabular"
              >
                {enCarrito.cantidad}
              </Text>
              <button
                type="button"
                aria-label="Uno más"
                onClick={() => carrito.cambiar(item.tamanoId, enCarrito.cantidad + 1)}
              >
                <IconPlus size={15} />
              </button>
            </span>
          ) : (
            <Button
              radius="xl"
              size="sm"
              variant="light"
              disabled={item.precio == null}
              leftSection={<IconShoppingBagPlus size={16} />}
              onClick={() =>
                item.precio != null &&
                carrito.agregar({
                  tamanoId: item.tamanoId,
                  producto: item.producto,
                  medida: item.medida,
                  precio: item.precio,
                })
              }
            >
              Agregar
            </Button>
          )}
        </Group>
      </Box>
    </Box>
  );
}
