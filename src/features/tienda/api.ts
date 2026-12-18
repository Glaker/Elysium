import type { Database } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

type Fila = Database['public']['Functions']['catalogo_tienda']['Returns'][number];

/** Un tamaño a la venta: es lo que se agrega al carrito. */
export type ItemTienda = {
  tamanoId: string;
  productoId: string;
  producto: string;
  descripcion: string | null;
  categoria: string | null;
  /** "75 g", o el nombre propio del tamaño si lo tiene. */
  medida: string;
  /** Nulo cuando no hay precio cargado: nunca un cero (DISENIO-USUARIO §3). */
  precio: number | null;
  /** Revendedor logueado: el precio que ve es su costo de entrega. */
  esCosto: boolean;
};

/**
 * El catálogo de la tienda. La misma llamada para quien no tiene sesión y para
 * quien la tiene: la base decide qué precio corresponde (`catalogo_tienda`).
 */
export async function cargarCatalogo(): Promise<ItemTienda[]> {
  const { data, error } = await supabase.rpc('catalogo_tienda');
  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((f) => ({
    tamanoId: f.tamano_id,
    productoId: f.producto_id,
    producto: f.producto,
    descripcion: f.descripcion,
    categoria: f.categoria,
    medida: f.tamano?.trim() || `${Number(f.magnitud)} ${f.unidad}`,
    precio: f.completo && f.importe != null ? Number(f.importe) : null,
    esCosto: f.base === 'costo',
  }));
}
