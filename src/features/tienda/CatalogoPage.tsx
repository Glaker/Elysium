import {
  Alert,
  Box,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { TarjetaProducto } from '@/features/tienda/TarjetaProducto';
import { cargarCatalogo } from '@/features/tienda/api';
import { CATEGORIAS, categoriaPorValor } from '@/features/tienda/categorias';
import { useAsync } from '@/lib/useAsync';

/** Sin tildes ni mayúsculas: "hialuronico" encuentra "Hialurónico". */
const normal = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * El catálogo de la tienda. Lo ve cualquiera, con o sin cuenta; la base decide
 * qué precio le toca a cada uno.
 *
 * La categoría va en la URL (`?categoria=facial`) para que los links de la
 * portada y del pie lleguen filtrados y el filtro se pueda compartir.
 */
export function CatalogoPage() {
  const [params, setParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  const categoria = categoriaPorValor(params.get('categoria'));
  const catalogo = useAsync(cargarCatalogo, []);

  const elegir = (valor: string | null) =>
    setParams(valor ? { categoria: valor } : {}, { replace: true });

  const q = normal(busqueda.trim());
  const visibles = (catalogo.datos ?? []).filter(
    (i) =>
      (!categoria || i.categoria === categoria.valor) &&
      (!q || normal(`${i.producto} ${i.descripcion ?? ''}`).includes(q)),
  );
  const esCosto = catalogo.datos?.some((i) => i.esCosto);

  return (
    <Box
      className="contenedor"
      pt={{ base: 36, md: 56 }}
      pb={96}
      style={{ position: 'relative' }}
    >
      <Box className="halo" top={-260} left={-200} w={620} h={620} />

      <Box style={{ position: 'relative' }}>
        <Text className="rotulo" mb={10}>
          Catálogo
        </Text>
        <h1 className="titulo-seccion" style={{ margin: 0 }}>
          {categoria?.nombre ?? 'Todos los productos'}
        </h1>
        <Text fz={15} c="var(--ely-texto-2)" mt={12} maw={560}>
          {esCosto
            ? 'Estás viendo tus precios de entrega para reventa.'
            : 'Cosmética natural, formulada en el CIAB de la UTN La Plata.'}
        </Text>

        <Group justify="space-between" mt={32} gap={16} align="center">
          <Group gap={8} style={{ overflowX: 'auto' }} wrap="nowrap" pb={4}>
            <button
              type="button"
              className="filtro"
              aria-pressed={!categoria}
              onClick={() => elegir(null)}
            >
              Todos
            </button>
            {CATEGORIAS.map((c) => (
              <button
                key={c.valor}
                type="button"
                className="filtro"
                aria-pressed={categoria?.valor === c.valor}
                onClick={() => elegir(c.valor)}
              >
                {c.nombre}
              </button>
            ))}
          </Group>

          <TextInput
            placeholder="Buscar un producto"
            leftSection={<IconSearch size={16} />}
            value={busqueda}
            onChange={(e) => setBusqueda(e.currentTarget.value)}
            radius="xl"
            size="md"
            w={{ base: '100%', sm: 260 }}
            styles={{
              input: {
                background: 'var(--ely-superficie)',
                borderColor: 'var(--ely-borde)',
              },
            }}
          />
        </Group>

        {catalogo.error && (
          <Alert
            color="error"
            variant="light"
            title="No se pudo cargar el catálogo"
            mt="xl"
          >
            {catalogo.error}
          </Alert>
        )}

        <Box mt={32}>
          {catalogo.cargando ? (
            <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 4 }} spacing={18}>
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} h={420} radius={20} />
              ))}
            </SimpleGrid>
          ) : visibles.length ? (
            <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 4 }} spacing={18}>
              {visibles.map((item) => (
                <TarjetaProducto key={item.tamanoId} item={item} />
              ))}
            </SimpleGrid>
          ) : (
            <Stack align="center" gap={6} py={80}>
              <Text fw={600}>No hay productos para mostrar</Text>
              <Text fz={14} c="var(--ely-texto-2)">
                {q
                  ? 'Probá con otra búsqueda.'
                  : 'Esta sección todavía no tiene productos.'}
              </Text>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}
