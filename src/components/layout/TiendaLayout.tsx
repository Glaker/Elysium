import {
  Box,
  Burger,
  Button,
  Drawer,
  Group,
  Indicator,
  Menu,
  SimpleGrid,
  Stack,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';
import {
  IconArrowsLeftRight,
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconBuildingFactory2,
  IconChevronDown,
  IconFlask,
  IconLayoutDashboard,
  IconListDetails,
  IconLogout,
  IconMail,
  IconShoppingBag,
  IconUser,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { useAuth } from '@/app/useAuth';
import { Logo } from '@/components/Logo';
import { ModalCuenta } from '@/features/cuenta/ModalCuenta';
import { CarritoDrawer } from '@/features/tienda/CarritoDrawer';
import { useCarrito } from '@/features/tienda/carritoContext';
import { CATEGORIAS } from '@/features/tienda/categorias';
import { CONTACTO, linkWhatsapp } from '@/features/tienda/marca';

const NAV = [
  { a: '/', texto: 'Inicio' },
  { a: '/catalogo', texto: 'Catálogo' },
  { a: '/#nosotros', texto: 'Quiénes somos' },
  { a: '/#preguntas', texto: 'Preguntas' },
  { a: '/#contacto', texto: 'Contacto' },
];

/**
 * El shell de la tienda pública: portada y catálogo. No pide sesión.
 *
 * Quien entra con su cuenta ve lo mismo que cualquiera, más su menú. Lo que
 * cambia según quién sea está todo en ese menú —y, para quien produce o
 * administra, también a la vista en el encabezado—: el panel con su deuda y sus
 * pedidos para todos; materia prima y producción para quien fabrica lotes; y la
 * administración para el admin. Un usuario normal no ve ni el nombre de esas
 * herramientas.
 */
export function TiendaLayout() {
  const { session, perfil, persona, cargando } = useAuth();
  const carrito = useCarrito();
  const { pathname, hash } = useLocation();
  const [menu, menuCtl] = useDisclosure(false);
  const [cuenta, setCuenta] = useState(false);
  const escritorio = useMediaQuery('(min-width: 992px)', false, {
    getInitialValueInEffect: false,
  });

  const esAdmin = perfil?.rol === 'admin';
  const produce = esAdmin || !!persona?.esProductor;

  // Los links a secciones de la portada (`/#nosotros`) llevan hasta ahí; al
  // cambiar de página sin ancla, se arranca desde arriba.
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  const actual = (a: string) => (a.includes('#') ? false : a === pathname);

  const botonCarrito = (
    <Indicator
      label={carrito.unidades}
      disabled={carrito.unidades === 0}
      size={18}
      offset={4}
      color="cian"
      styles={{ indicator: { fontWeight: 700, fontSize: 11 } }}
    >
      <UnstyledButton
        className="chip-encabezado"
        onClick={carrito.abrir}
        aria-label={`Carrito, ${carrito.unidades} productos`}
      >
        <IconShoppingBag size={18} stroke={1.7} />
        <Text fz={13} fw={500} visibleFrom="sm">
          Carrito
        </Text>
      </UnstyledButton>
    </Indicator>
  );

  const menuCuenta = session ? (
    <Menu position="bottom-end" width={240} offset={8} withinPortal={false}>
      <Menu.Target>
        <UnstyledButton className="chip-encabezado" aria-label="Tu cuenta">
          <IconUser size={17} stroke={1.7} />
          <Text fz={13} fw={500} visibleFrom="sm" maw={140} truncate>
            {perfil?.nombre ?? persona?.nombrePila ?? 'Mi cuenta'}
          </Text>
          <IconChevronDown size={14} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown
        style={{ background: 'var(--ely-superficie)', borderColor: 'var(--ely-borde)' }}
      >
        <Menu.Item
          component={Link}
          to="/panel"
          leftSection={<IconListDetails size={16} />}
        >
          Mis pedidos y cuenta
        </Menu.Item>
        {produce && (
          <>
            <Menu.Label>Producción</Menu.Label>
            <Menu.Item
              component={Link}
              to="/panel/materia-prima"
              leftSection={<IconFlask size={16} />}
            >
              Pedir materia prima
            </Menu.Item>
            <Menu.Item
              component={Link}
              to="/panel/produccion"
              leftSection={<IconBuildingFactory2 size={16} />}
            >
              Mis producciones
            </Menu.Item>
          </>
        )}
        {esAdmin && (
          <Menu.Item
            component={Link}
            to="/admin"
            leftSection={<IconLayoutDashboard size={16} />}
          >
            Panel de administración
          </Menu.Item>
        )}
        <Menu.Divider />
        <Menu.Item leftSection={<IconUser size={16} />} onClick={() => setCuenta(true)}>
          Mis datos
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  ) : cargando ? null : (
    <Button
      component={Link}
      to="/entrar"
      state={{ desde: pathname }}
      variant="default"
      radius="xl"
      size="sm"
      styles={{ root: { borderColor: 'var(--ely-borde)', background: 'transparent' } }}
    >
      Entrar
    </Button>
  );

  return (
    <Box className="usuario tienda">
      <Box component="header" className="encabezado-tienda">
        <Group className="contenedor" h={68} justify="space-between" wrap="nowrap">
          <Group gap={14} wrap="nowrap">
            {!escritorio && (
              <Burger
                opened={menu}
                onClick={menuCtl.toggle}
                size="sm"
                aria-label="Menú"
              />
            )}
            <Group
              gap={10}
              wrap="nowrap"
              renderRoot={(p) => <Link to="/" {...p} />}
              style={{ textDecoration: 'none' }}
            >
              <Logo size={26} />
              <Text
                className="display"
                fz={19}
                fw={800}
                style={{ letterSpacing: '0.14em' }}
              >
                ELYSIUM
              </Text>
            </Group>
          </Group>

          {escritorio && (
            <Group gap={26} wrap="nowrap">
              {NAV.map((n) => (
                <Link
                  key={n.a}
                  to={n.a}
                  className="link-nav"
                  aria-current={actual(n.a) ? 'page' : undefined}
                >
                  {n.texto}
                </Link>
              ))}
            </Group>
          )}

          <Group gap={8} wrap="nowrap">
            {/*
              Las herramientas de quien no es un cliente, a la vista: son su
              trabajo, no una opción escondida en un menú.
            */}
            {escritorio && produce && (
              <UnstyledButton
                component={Link}
                to="/panel/materia-prima"
                className="chip-encabezado"
              >
                <IconFlask size={16} stroke={1.7} />
                <Text fz={13} fw={500}>
                  Materia prima
                </Text>
              </UnstyledButton>
            )}
            {escritorio && esAdmin && (
              <UnstyledButton component={Link} to="/admin" className="chip-encabezado">
                <IconArrowsLeftRight size={16} stroke={1.7} />
                <Text fz={13} fw={500}>
                  Administración
                </Text>
              </UnstyledButton>
            )}
            {botonCarrito}
            {menuCuenta}
          </Group>
        </Group>
      </Box>

      <Box component="main" style={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <PieTienda />

      <Drawer
        opened={menu && !escritorio}
        onClose={menuCtl.close}
        size={300}
        className="usuario"
        title={
          <Group gap={10}>
            <Logo size={22} />
            <Text
              className="display"
              fz={17}
              fw={800}
              style={{ letterSpacing: '0.14em' }}
            >
              ELYSIUM
            </Text>
          </Group>
        }
        styles={{
          content: { background: 'var(--ely-fondo)' },
          header: { background: 'var(--ely-fondo)' },
        }}
      >
        <Stack gap={2}>
          {NAV.map((n) => (
            <UnstyledButton
              key={n.a}
              component={Link}
              to={n.a}
              onClick={menuCtl.close}
              py={12}
              px={8}
              className="fila-atajo"
            >
              <Text fz={17} fw={600}>
                {n.texto}
              </Text>
            </UnstyledButton>
          ))}
          {produce && (
            <>
              <Text className="rotulo" px={8} pt={18} pb={4}>
                Producción
              </Text>
              <UnstyledButton
                component={Link}
                to="/panel/materia-prima"
                onClick={menuCtl.close}
                py={12}
                px={8}
                className="fila-atajo"
              >
                <Group gap={10}>
                  <IconFlask size={18} color="var(--mantine-color-cian-4)" />
                  <Text fz={16} fw={500}>
                    Pedir materia prima
                  </Text>
                </Group>
              </UnstyledButton>
              <UnstyledButton
                component={Link}
                to="/panel/produccion"
                onClick={menuCtl.close}
                py={12}
                px={8}
                className="fila-atajo"
              >
                <Group gap={10}>
                  <IconBuildingFactory2 size={18} color="var(--mantine-color-cian-4)" />
                  <Text fz={16} fw={500}>
                    Mis producciones
                  </Text>
                </Group>
              </UnstyledButton>
            </>
          )}
          {esAdmin && (
            <UnstyledButton
              component={Link}
              to="/admin"
              onClick={menuCtl.close}
              py={12}
              px={8}
              className="fila-atajo"
            >
              <Group gap={10}>
                <IconLayoutDashboard size={18} color="var(--mantine-color-cian-4)" />
                <Text fz={16} fw={500}>
                  Panel de administración
                </Text>
              </Group>
            </UnstyledButton>
          )}
        </Stack>
      </Drawer>

      <CarritoDrawer />
      {cuenta && <ModalCuenta onClose={() => setCuenta(false)} />}
    </Box>
  );
}

function PieTienda() {
  const { session, salir } = useAuth();

  return (
    <Box component="footer" className="pie-tienda">
      <Box className="contenedor" py={56}>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing={40}>
          <Box>
            <Group gap={10}>
              <Logo size={28} />
              <Text
                className="display"
                fz={18}
                fw={800}
                style={{ letterSpacing: '0.14em' }}
              >
                ELYSIUM
              </Text>
            </Group>
            <Text fz={13.5} c="var(--ely-texto-2)" mt={14} lh={1.6} maw={260}>
              Ciencia sustentable. Cosmética natural desarrollada en el CIAB, UTN Facultad
              Regional La Plata.
            </Text>
          </Box>

          <Stack gap={9}>
            <Text className="rotulo" mb={4}>
              Tienda
            </Text>
            {CATEGORIAS.map((c) => (
              <Link key={c.valor} to={`/catalogo?categoria=${c.valor}`}>
                <Text fz={14}>{c.nombre}</Text>
              </Link>
            ))}
          </Stack>

          <Stack gap={9}>
            <Text className="rotulo" mb={4}>
              Elysium
            </Text>
            <Link to="/#nosotros">
              <Text fz={14}>Quiénes somos</Text>
            </Link>
            <Link to="/#preguntas">
              <Text fz={14}>Preguntas frecuentes</Text>
            </Link>
            {session ? (
              <>
                <Link to="/panel">
                  <Text fz={14}>Mis pedidos y cuenta</Text>
                </Link>
                <UnstyledButton onClick={() => void salir()} c="var(--ely-texto-2)">
                  <Group gap={6}>
                    <IconLogout size={14} />
                    <Text fz={14}>Salir</Text>
                  </Group>
                </UnstyledButton>
              </>
            ) : (
              <Link to="/entrar">
                <Text fz={14}>Entrar o crear cuenta</Text>
              </Link>
            )}
          </Stack>

          <Stack gap={9}>
            <Text className="rotulo" mb={4}>
              Contacto
            </Text>
            <a href={linkWhatsapp()} target="_blank" rel="noreferrer">
              <Group gap={8} wrap="nowrap">
                <IconBrandWhatsapp size={16} />
                <Text fz={14}>{CONTACTO.whatsappTexto}</Text>
              </Group>
            </a>
            <a
              href={`https://instagram.com/${CONTACTO.instagram}`}
              target="_blank"
              rel="noreferrer"
            >
              <Group gap={8} wrap="nowrap">
                <IconBrandInstagram size={16} />
                <Text fz={14}>@{CONTACTO.instagram}</Text>
              </Group>
            </a>
            <a href={`mailto:${CONTACTO.email}`}>
              <Group gap={8} wrap="nowrap">
                <IconMail size={16} />
                <Text fz={14}>{CONTACTO.email}</Text>
              </Group>
            </a>
          </Stack>
        </SimpleGrid>

        <Text
          fz={12}
          c="var(--ely-texto-3)"
          mt={44}
          pt={20}
          style={{ borderTop: '1px solid var(--ely-borde-tenue)' }}
        >
          © {new Date().getFullYear()} Elysium Ciencia Sustentable · La ciencia de cuidar
          naturalmente.
        </Text>
      </Box>
    </Box>
  );
}
