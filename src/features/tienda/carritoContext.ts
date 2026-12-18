import { createContext, use } from 'react';

export type LineaCarrito = {
  tamanoId: string;
  producto: string;
  medida: string;
  /** El precio que se vio al agregarlo. Orientativo: el que vale lo fija la venta. */
  precio: number;
  cantidad: number;
};

export type CarritoCtxValor = {
  lineas: LineaCarrito[];
  unidades: number;
  total: number;
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
  agregar: (l: Omit<LineaCarrito, 'cantidad'>, cantidad?: number) => void;
  cambiar: (tamanoId: string, cantidad: number) => void;
  quitar: (tamanoId: string) => void;
  vaciar: () => void;
};

/** El contexto vive en su propio archivo para no romper Fast Refresh. */
export const CarritoCtx = createContext<CarritoCtxValor | null>(null);

export function useCarrito() {
  const ctx = use(CarritoCtx);
  if (!ctx) throw new Error('useCarrito tiene que usarse dentro de <CarritoProvider>');
  return ctx;
}
