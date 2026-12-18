import { createBrowserRouter, Navigate } from 'react-router';

import { RutaProductora, RutaProtegida } from '@/components/RutaProtegida';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AppLayout } from '@/components/layout/AppLayout';
import { TiendaLayout } from '@/components/layout/TiendaLayout';
import { InsumoFormPage } from '@/features/insumos/InsumoFormPage';
import { InsumoPage } from '@/features/insumos/InsumoPage';
import { InsumosPage } from '@/features/insumos/InsumosPage';
import { ProveedoresPage } from '@/features/insumos/ProveedoresPage';
import { GastosPage } from '@/features/gastos/GastosPage';
import { DeudorPage } from '@/features/deudores/DeudorPage';
import { DeudoresPage } from '@/features/deudores/DeudoresPage';
import { PersonasPage } from '@/features/deudores/PersonasPage';
import { LoteNuevoPage } from '@/features/lotes/LoteNuevoPage';
import { LotePage } from '@/features/lotes/LotePage';
import { LotesPage } from '@/features/lotes/LotesPage';
import { LineasPage } from '@/features/productos/LineasPage';
import { ProductoFormPage } from '@/features/productos/ProductoFormPage';
import { ProductoPage } from '@/features/productos/ProductoPage';
import { ProductosPage as ProductosAdminPage } from '@/features/productos/ProductosPage';
import { TamanoPage } from '@/features/productos/TamanoPage';
import { CalculadoraPage } from '@/features/simulador/CalculadoraPage';
import { SimuladorPage } from '@/features/simulador/SimuladorPage';
import { SolicitudesPage } from '@/features/solicitudes/SolicitudesPage';
import { MovimientosPage } from '@/features/stock/MovimientosPage';
import { RecuentoPage } from '@/features/stock/RecuentoPage';
import { RecuentosPage } from '@/features/stock/RecuentosPage';
import { StockInsumosPage } from '@/features/stock/StockInsumosPage';
import { StockPage } from '@/features/stock/StockPage';
import { UbicacionesPage } from '@/features/stock/UbicacionesPage';
import { CuentasPage } from '@/features/ventas/CuentasPage';
import { VentaNuevaPage } from '@/features/ventas/VentaNuevaPage';
import { VentaPage } from '@/features/ventas/VentaPage';
import { VentasPage } from '@/features/ventas/VentasPage';
import { HistoricoPage } from '@/features/ventas/HistoricoPage';
import { EconomiaPage } from '@/features/economia/EconomiaPage';
import { InicioPage as InicioAdminPage } from '@/features/inicio/InicioPage';
import { CatalogoPage } from '@/features/tienda/CatalogoPage';
import { LandingPage } from '@/features/tienda/LandingPage';
import { InicioPage } from '@/pages/InicioPage';
import { LoginPage } from '@/pages/LoginPage';
import { MateriaPrimaPage } from '@/pages/MateriaPrimaPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProduccionPage } from '@/pages/ProduccionPage';

export const router = createBrowserRouter([
  { path: '/entrar', element: <LoginPage /> },
  // La tienda es pública: portada y catálogo sin sesión. Quien entra con su
  // cuenta ve lo mismo, más su menú (TiendaLayout).
  {
    element: <TiendaLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/catalogo', element: <CatalogoPage /> },
    ],
  },
  {
    // El panel de quien tiene cuenta: deuda y pedidos para todos, materia prima
    // y producción para quien fabrica lotes.
    element: <RutaProtegida />,
    children: [
      {
        path: '/panel',
        element: <AppLayout />,
        children: [
          { index: true, element: <InicioPage /> },
          {
            element: <RutaProductora />,
            children: [
              { path: 'materia-prima', element: <MateriaPrimaPage /> },
              { path: 'produccion', element: <ProduccionPage /> },
            ],
          },
        ],
      },
    ],
  },
  // Las direcciones de antes de la tienda siguen entrando.
  { path: '/productos', element: <Navigate to="/catalogo" replace /> },
  { path: '/materia-prima', element: <Navigate to="/panel/materia-prima" replace /> },
  { path: '/produccion', element: <Navigate to="/panel/produccion" replace /> },
  {
    // Cada área del admin es una ruta, y cada subsección también: no hay tabs
    // anidados en ningún lado.
    element: <RutaProtegida rol="admin" />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <InicioAdminPage /> },
          { path: 'insumos', element: <InsumosPage /> },
          { path: 'insumos/nuevo', element: <InsumoFormPage /> },
          { path: 'insumos/proveedores', element: <ProveedoresPage /> },
          { path: 'insumos/:id', element: <InsumoPage /> },
          { path: 'insumos/:id/editar', element: <InsumoFormPage /> },
          { path: 'productos', element: <ProductosAdminPage /> },
          { path: 'productos/nuevo', element: <ProductoFormPage /> },
          { path: 'productos/lineas', element: <LineasPage /> },
          // El tamaño cuelga de /productos y no de /productos/:id/tamanos/:tid:
          // es una entidad con identidad propia (es el SKU), y su ficha se
          // alcanza desde stock, lotes y ventas, no solo desde su producto.
          { path: 'productos/tamanos/:id', element: <TamanoPage /> },
          { path: 'productos/:id', element: <ProductoPage /> },
          { path: 'productos/:id/editar', element: <ProductoFormPage /> },
          { path: 'lotes', element: <LotesPage /> },
          { path: 'lotes/nuevo', element: <LoteNuevoPage /> },
          { path: 'lotes/:id', element: <LotePage /> },
          // Stock son dos áreas, no una con una subsección: insumos y productos
          // se miran por separado. `/admin/stock` queda como atajo al de
          // productos para no romper un link viejo.
          { path: 'stock', element: <Navigate to="/admin/stock/productos" replace /> },
          { path: 'stock/productos', element: <StockPage /> },
          { path: 'stock/insumos', element: <StockInsumosPage /> },
          { path: 'stock/movimientos', element: <MovimientosPage /> },
          { path: 'stock/ubicaciones', element: <UbicacionesPage /> },
          { path: 'stock/recuentos', element: <RecuentosPage /> },
          { path: 'stock/recuentos/:id', element: <RecuentoPage /> },
          { path: 'stock/pedidos', element: <SolicitudesPage /> },
          { path: 'ventas', element: <VentasPage /> },
          { path: 'ventas/nueva', element: <VentaNuevaPage /> },
          { path: 'ventas/cuentas', element: <CuentasPage /> },
          { path: 'ventas/historico', element: <HistoricoPage /> },
          // Los pedidos vivían dentro de ventas; ahora cuelgan del stock, que
          // es contra lo que se responden. El link viejo sigue entrando.
          {
            path: 'ventas/solicitudes',
            element: <Navigate to="/admin/stock/pedidos" replace />,
          },
          { path: 'ventas/:id', element: <VentaPage /> },
          { path: 'deudores', element: <DeudoresPage /> },
          { path: 'deudores/:id', element: <DeudorPage /> },
          { path: 'personas', element: <PersonasPage /> },
          { path: 'gastos', element: <GastosPage /> },
          { path: 'economia', element: <EconomiaPage /> },
          { path: 'simulador', element: <SimuladorPage /> },
          { path: 'simulador/calculadora', element: <CalculadoraPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
