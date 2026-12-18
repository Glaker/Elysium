import {
  Accordion,
  Box,
  Button,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import {
  IconArrowRight,
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconDroplet,
  IconFlask2,
  IconLeaf,
  IconMail,
  IconPlant2,
  IconRecycle,
  IconTruckDelivery,
  type Icon,
} from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Logo } from '@/components/Logo';
import { TarjetaProducto } from '@/features/tienda/TarjetaProducto';
import { cargarCatalogo } from '@/features/tienda/api';
import { CATEGORIAS } from '@/features/tienda/categorias';
import { CONTACTO, PREGUNTAS, VALORES, linkWhatsapp } from '@/features/tienda/marca';
import { useAsync } from '@/lib/useAsync';

/**
 * Sube y aparece la primera vez que entra en pantalla. Una sola vez: una
 * sección que se esconde y vuelve a aparecer cada vez que se pasa por encima
 * distrae de leerla.
 */
function Aparecer({
  children,
  demora = 0,
}: {
  children: React.ReactNode;
  demora?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`aparecer${visible ? ' visible' : ''}`}
      style={{ transitionDelay: `${demora}ms`, height: '100%' }}
    >
      {children}
    </div>
  );
}

const PILARES: { icono: Icon; titulo: string; texto: string }[] = [
  {
    icono: IconPlant2,
    titulo: 'Ingredientes naturales',
    texto: 'De origen vegetal y mineral, sin derivados del petróleo.',
  },
  {
    icono: IconDroplet,
    titulo: 'Aroma de aceites esenciales',
    texto: 'Sin fragancias artificiales.',
  },
  {
    icono: IconRecycle,
    titulo: 'Envases reciclables',
    texto: 'Y opciones veganas en toda la línea.',
  },
  {
    icono: IconTruckDelivery,
    titulo: 'Envíos a todo el país',
    texto: 'Llegan en 3 a 7 días hábiles.',
  },
];

const FLOTANTES: { texto: string; top: string; left: string }[] = [
  { texto: 'Aceite de coco', top: '6%', left: '-4%' },
  { texto: 'Vitamina E', top: '20%', left: '74%' },
  { texto: 'Ácido hialurónico', top: '80%', left: '62%' },
  { texto: 'Aceites esenciales', top: '72%', left: '-8%' },
];

/**
 * La portada pública. Lo que la tienda de Tiendanube decía en cuatro páginas
 * —quiénes son, qué venden, las preguntas, el contacto— en una sola, con el
 * catálogo a un click.
 */
export function LandingPage() {
  const catalogo = useAsync(cargarCatalogo, []);
  const destacados = (catalogo.datos ?? [])
    .filter((i) => i.precio != null && i.descripcion)
    .slice(0, 4);

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <Box component="section" className="hero">
        <Box className="trama" />
        <Box className="halo halo-inicio" top={-260} right={-200} w={900} h={900} />

        <Box className="contenedor" style={{ position: 'relative' }}>
          <SimpleGrid
            cols={{ base: 1, md: 2 }}
            spacing={56}
            style={{ alignItems: 'center' }}
          >
            <Box className="entrada-inicio">
              <Group gap={8} mb={22}>
                <Box
                  w={8}
                  h={8}
                  style={{
                    borderRadius: '50%',
                    background: 'var(--mantine-color-cian-4)',
                    boxShadow: '0 0 12px var(--mantine-color-cian-4)',
                  }}
                />
                <Text className="rotulo" c="var(--ely-texto-2)">
                  Ciencia sustentable · UTN La Plata
                </Text>
              </Group>

              <h1 className="titulo-hero" style={{ margin: 0 }}>
                La ciencia de <span className="acento">cuidar naturalmente</span>.
              </h1>

              <Text
                fz={{ base: 16, md: 18 }}
                c="var(--ely-texto-2)"
                mt={24}
                lh={1.6}
                maw={500}
              >
                Cosmética natural creada en un laboratorio universitario: biotecnología,
                ingeniería química e ingredientes nobles, para cuidar la piel, el cuerpo y
                el ambiente.
              </Text>

              <Group gap={12} mt={34}>
                <Button
                  component={Link}
                  to="/catalogo"
                  size="lg"
                  radius="xl"
                  rightSection={<IconArrowRight size={18} />}
                >
                  Ver el catálogo
                </Button>
                <Button
                  component={Link}
                  to="/#nosotros"
                  size="lg"
                  radius="xl"
                  variant="default"
                  styles={{
                    root: { background: 'transparent', borderColor: 'var(--ely-borde)' },
                  }}
                >
                  Quiénes somos
                </Button>
              </Group>

              {/* La entrada directa a WhatsApp e Instagram, sin bajar hasta el contacto. */}
              <Group gap={18} mt={28}>
                <Text fz={13} c="var(--ely-texto-3)">
                  Hablemos:
                </Text>
                <Group
                  gap={7}
                  renderRoot={(p) => (
                    <a href={linkWhatsapp()} target="_blank" rel="noreferrer" {...p} />
                  )}
                  c="var(--ely-texto-2)"
                  style={{ textDecoration: 'none' }}
                  className="link-nav"
                >
                  <IconBrandWhatsapp size={18} color="#25d366" />
                  <Text fz={14} fw={500}>
                    WhatsApp
                  </Text>
                </Group>
                <Group
                  gap={7}
                  renderRoot={(p) => (
                    <a
                      href={`https://instagram.com/${CONTACTO.instagram}`}
                      target="_blank"
                      rel="noreferrer"
                      {...p}
                    />
                  )}
                  c="var(--ely-texto-2)"
                  style={{ textDecoration: 'none' }}
                  className="link-nav"
                >
                  <IconBrandInstagram size={18} color="#e1306c" />
                  <Text fz={14} fw={500}>
                    @{CONTACTO.instagram}
                  </Text>
                </Group>
              </Group>
            </Box>

            <Box visibleFrom="xs" py={20}>
              <Box className="orbita" aria-hidden>
                <Box className="anillo punteado" style={{ inset: 0 }}>
                  <span className="satelite" />
                </Box>
                <Box className="anillo lento" style={{ inset: '14%' }}>
                  <span className="satelite" />
                </Box>
                <Box className="anillo" style={{ inset: '26%', opacity: 0.6 }} />
                <Box className="nucleo">
                  <Logo size={92} />
                </Box>
                <Box style={{ position: 'absolute', inset: 0 }}>
                  {FLOTANTES.map((f) => (
                    <span
                      key={f.texto}
                      className="etiqueta-flotante"
                      style={{ top: f.top, left: f.left }}
                    >
                      <IconLeaf size={13} color="var(--mantine-color-cian-4)" />
                      {f.texto}
                    </span>
                  ))}
                </Box>
              </Box>
            </Box>
          </SimpleGrid>
        </Box>
      </Box>

      {/* --------------------------------------------------------- pilares */}
      <Box component="section" className="franja">
        <SimpleGrid
          className="contenedor"
          cols={{ base: 1, xs: 2, md: 4 }}
          spacing={0}
          py={8}
        >
          {PILARES.map((p) => (
            <Group key={p.titulo} gap={14} wrap="nowrap" py={20} pr={16}>
              <Box
                w={42}
                h={42}
                style={{
                  flexShrink: 0,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(58, 199, 248, 0.08)',
                  border: '1px solid rgba(58, 199, 248, 0.22)',
                }}
              >
                <p.icono size={21} stroke={1.6} color="var(--mantine-color-cian-4)" />
              </Box>
              <Box>
                <Text fz={14.5} fw={600}>
                  {p.titulo}
                </Text>
                <Text fz={12.5} c="var(--ely-texto-2)" mt={2}>
                  {p.texto}
                </Text>
              </Box>
            </Group>
          ))}
        </SimpleGrid>
      </Box>

      {/* ------------------------------------------------------ categorías */}
      <Box component="section" className="seccion">
        <Box className="contenedor">
          <Group justify="space-between" align="flex-end" mb={36}>
            <Box>
              <Text className="rotulo" mb={10}>
                La línea
              </Text>
              <h2 className="titulo-seccion" style={{ margin: 0 }}>
                Para cada parte de tu rutina
              </h2>
            </Box>
            <Button
              component={Link}
              to="/catalogo"
              variant="subtle"
              radius="xl"
              rightSection={<IconArrowRight size={16} />}
            >
              Todos los productos
            </Button>
          </Group>

          <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing={18}>
            {CATEGORIAS.map((c, i) => (
              <Aparecer key={c.valor} demora={i * 80}>
                <Link
                  to={`/catalogo?categoria=${c.valor}`}
                  className="tarjeta tarjeta-categoria"
                  style={{
                    height: '100%',
                    background: `radial-gradient(circle at 85% 10%, ${c.tono[1]}55 0%, transparent 55%), linear-gradient(160deg, ${c.tono[0]}aa 0%, var(--ely-superficie) 75%)`,
                  }}
                >
                  <Box
                    w={52}
                    h={52}
                    style={{
                      borderRadius: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.16)',
                    }}
                  >
                    <c.icono size={26} stroke={1.5} color="#fff" />
                  </Box>
                  <Box>
                    <Text className="display" fz={22} fw={800} lh={1.15}>
                      {c.nombre}
                    </Text>
                    <Text fz={13.5} c="var(--ely-texto-2)" mt={6}>
                      {c.bajada}
                    </Text>
                    <Group gap={6} mt={14} c="cian.4">
                      <Text fz={13} fw={600}>
                        Ver productos
                      </Text>
                      <IconArrowRight size={15} />
                    </Group>
                  </Box>
                </Link>
              </Aparecer>
            ))}
          </SimpleGrid>
        </Box>
      </Box>

      {/* ------------------------------------------------------ destacados */}
      <Box component="section" className="seccion" pt={0}>
        <Box className="contenedor">
          <Text className="rotulo" mb={10}>
            Destacados
          </Text>
          <h2 className="titulo-seccion" style={{ margin: '0 0 36px' }}>
            Los que más se piden
          </h2>

          <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing={18}>
            {catalogo.cargando
              ? [0, 1, 2, 3].map((i) => <Skeleton key={i} h={420} radius={20} />)
              : destacados.map((item, i) => (
                  <Aparecer key={item.tamanoId} demora={i * 80}>
                    <TarjetaProducto item={item} />
                  </Aparecer>
                ))}
          </SimpleGrid>
        </Box>
      </Box>

      {/* ---------------------------------------------------------- origen */}
      <Box
        component="section"
        id="nosotros"
        className="seccion"
        style={{
          scrollMarginTop: 68,
          background:
            'radial-gradient(ellipse 60% 50% at 15% 50%, rgba(134,59,255,0.12), transparent 70%)',
          borderTop: '1px solid var(--ely-borde-tenue)',
        }}
      >
        <Box className="contenedor">
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing={64}>
            <Aparecer>
              <Text className="rotulo" mb={10}>
                Quiénes somos
              </Text>
              <h2 className="titulo-seccion" style={{ margin: 0 }}>
                Nacimos en un laboratorio, no en una góndola.
              </h2>
              <Text fz={16} c="var(--ely-texto-2)" mt={22} lh={1.7}>
                Elysium nació como un spin-off del Grupo de Investigaciones
                Agrobiotecnológicas (GIAB) de la Universidad Tecnológica Nacional,
                Facultad Regional La Plata, con una idea simple: desarrollar productos
                naturales, saludables y sustentables.
              </Text>
              <Text fz={16} c="var(--ely-texto-2)" mt={14} lh={1.7}>
                Cada fórmula combina biotecnología, ingeniería química y cosmética natural
                para que sea eficaz y segura, con ingredientes de origen natural que
                respetan el equilibrio de la piel y del ambiente. Productos para hidratar,
                regenerar, purificar y proteger, todos los días.
              </Text>

              <Group gap={8} mt={28}>
                {VALORES.map((v) => (
                  <Box
                    key={v}
                    px={14}
                    py={7}
                    style={{
                      borderRadius: 999,
                      border: '1px solid var(--ely-borde)',
                      background: 'var(--ely-superficie)',
                    }}
                  >
                    <Text fz={13} fw={500}>
                      {v}
                    </Text>
                  </Box>
                ))}
              </Group>
            </Aparecer>

            <Aparecer demora={120}>
              <Stack gap={28}>
                <Box className="borde-luz" p={{ base: 24, md: 32 }}>
                  <IconFlask2
                    size={28}
                    stroke={1.4}
                    color="var(--mantine-color-cian-4)"
                  />
                  <Text
                    className="display"
                    fz={{ base: 24, md: 28 }}
                    fw={800}
                    lh={1.25}
                    mt={14}
                  >
                    “Más que una marca: creemos que la ciencia tiene que estar al servicio
                    de la vida.”
                  </Text>
                  <Text fz={13} c="var(--ely-texto-3)" mt={14}>
                    Elysium Ciencia Sustentable
                  </Text>
                </Box>

                <Box pl={4}>
                  {[
                    {
                      t: 'GIAB · UTN FRLP',
                      d: 'Elysium nace como spin-off del grupo de investigación.',
                    },
                    {
                      t: 'Tres años de trabajo',
                      d: 'El grupo crece y se convierte en el CIAB, Centro de Investigaciones Agrobiotecnológicas.',
                    },
                    {
                      t: 'Hoy',
                      d: 'Desde el CIAB, una línea completa de cosmética natural y productos de bienestar.',
                    },
                  ].map((h) => (
                    <Box key={h.t} className="hito">
                      <Text fz={15} fw={600} lh={1.2}>
                        {h.t}
                      </Text>
                      <Text fz={13.5} c="var(--ely-texto-2)" mt={4} lh={1.5}>
                        {h.d}
                      </Text>
                    </Box>
                  ))}
                </Box>
              </Stack>
            </Aparecer>
          </SimpleGrid>
        </Box>
      </Box>

      {/* ------------------------------------------------------- preguntas */}
      <Box
        component="section"
        id="preguntas"
        className="seccion"
        style={{ scrollMarginTop: 68, borderTop: '1px solid var(--ely-borde-tenue)' }}
      >
        <Box className="contenedor">
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing={48}>
            <Box>
              <Text className="rotulo" mb={10}>
                Preguntas frecuentes
              </Text>
              <h2 className="titulo-seccion" style={{ margin: 0 }}>
                Lo que siempre nos preguntan
              </h2>
              <Text fz={15} c="var(--ely-texto-2)" mt={18} lh={1.6}>
                ¿No encontrás lo que buscás? Escribinos y te asesoramos sobre qué producto
                te conviene.
              </Text>
            </Box>
            <Box style={{ gridColumn: 'span 2' }} className="preguntas">
              <Accordion
                variant="separated"
                radius={16}
                chevronPosition="right"
                styles={{
                  item: {
                    background: 'var(--ely-superficie)',
                    border: '1px solid var(--ely-borde-tenue)',
                  },
                  control: { paddingTop: 6, paddingBottom: 6 },
                  label: { fontWeight: 600, fontSize: 15.5 },
                  content: {
                    color: 'var(--ely-texto-2)',
                    fontSize: 14.5,
                    lineHeight: 1.65,
                  },
                }}
              >
                {PREGUNTAS.map((p) => (
                  <Accordion.Item key={p.pregunta} value={p.pregunta}>
                    <Accordion.Control>{p.pregunta}</Accordion.Control>
                    <Accordion.Panel>{p.respuesta}</Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Box>
          </SimpleGrid>
        </Box>
      </Box>

      {/* -------------------------------------------------------- contacto */}
      <Box
        component="section"
        id="contacto"
        className="seccion"
        style={{ scrollMarginTop: 68 }}
        pt={0}
      >
        <Box className="contenedor">
          <Box
            className="borde-luz"
            p={{ base: 28, md: 56 }}
            style={{ overflow: 'hidden' }}
          >
            <Box className="halo" top={-200} right={-120} w={520} h={520} />
            <SimpleGrid
              cols={{ base: 1, md: 2 }}
              spacing={40}
              style={{ position: 'relative' }}
            >
              <Box>
                <Text className="rotulo" mb={10}>
                  Contacto
                </Text>
                <h2 className="titulo-seccion" style={{ margin: 0 }}>
                  ¿Querés probar antes de elegir?
                </h2>
                <Text fz={16} c="var(--ely-texto-2)" mt={18} lh={1.6} maw={440}>
                  Escribinos y coordinamos. También nos encontrás en ferias y eventos, y
                  te ayudamos a armar tu rutina.
                </Text>
              </Box>
              <Stack gap={12} justify="center">
                <Button
                  component="a"
                  href={linkWhatsapp('Hola Elysium! Quería hacerles una consulta.')}
                  target="_blank"
                  rel="noreferrer"
                  size="lg"
                  radius="xl"
                  leftSection={<IconBrandWhatsapp size={20} />}
                >
                  Escribinos por WhatsApp
                </Button>
                <SimpleGrid cols={2} spacing={12}>
                  <Button
                    component="a"
                    href={`https://instagram.com/${CONTACTO.instagram}`}
                    target="_blank"
                    rel="noreferrer"
                    size="md"
                    radius="xl"
                    variant="default"
                    leftSection={<IconBrandInstagram size={18} />}
                    styles={{
                      root: {
                        background: 'transparent',
                        borderColor: 'var(--ely-borde)',
                      },
                    }}
                  >
                    Instagram
                  </Button>
                  <Button
                    component="a"
                    href={`mailto:${CONTACTO.email}`}
                    size="md"
                    radius="xl"
                    variant="default"
                    leftSection={<IconMail size={18} />}
                    styles={{
                      root: {
                        background: 'transparent',
                        borderColor: 'var(--ely-borde)',
                      },
                    }}
                  >
                    Email
                  </Button>
                </SimpleGrid>
              </Stack>
            </SimpleGrid>
          </Box>
        </Box>
      </Box>
    </>
  );
}
