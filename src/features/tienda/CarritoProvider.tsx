import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  CarritoCtx,
  type CarritoCtxValor,
  type LineaCarrito,
} from '@/features/tienda/carritoContext';

const CLAVE = 'elysium.carrito.v1';

function leer(): LineaCarrito[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    const datos = crudo ? (JSON.parse(crudo) as unknown) : [];
    return Array.isArray(datos) ? (datos as LineaCarrito[]) : [];
  } catch {
    return [];
  }
}

/**
 * El carrito de la tienda. Por ahora es solo del navegador: vive en
 * `localStorage`, sobrevive a una recarga y a entrar con la cuenta, y no toca la
 * base. Convertirlo en un pedido que le llegue a la administración es el paso
 * siguiente, y va a salir de acá (`lineas`).
 */
export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [lineas, setLineas] = useState<LineaCarrito[]>(leer);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(lineas));
  }, [lineas]);

  const agregar = useCallback<CarritoCtxValor['agregar']>((l, cantidad = 1) => {
    setLineas((ls) => {
      const ya = ls.find((x) => x.tamanoId === l.tamanoId);
      if (ya)
        return ls.map((x) =>
          x.tamanoId === l.tamanoId ? { ...x, ...l, cantidad: x.cantidad + cantidad } : x,
        );
      return [...ls, { ...l, cantidad }];
    });
  }, []);

  const cambiar = useCallback((tamanoId: string, cantidad: number) => {
    setLineas((ls) =>
      cantidad <= 0
        ? ls.filter((x) => x.tamanoId !== tamanoId)
        : ls.map((x) => (x.tamanoId === tamanoId ? { ...x, cantidad } : x)),
    );
  }, []);

  const quitar = useCallback(
    (tamanoId: string) => setLineas((ls) => ls.filter((x) => x.tamanoId !== tamanoId)),
    [],
  );

  const valor = useMemo<CarritoCtxValor>(
    () => ({
      lineas,
      unidades: lineas.reduce((s, l) => s + l.cantidad, 0),
      total: lineas.reduce((s, l) => s + l.precio * l.cantidad, 0),
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiar,
      quitar,
      vaciar: () => setLineas([]),
    }),
    [lineas, abierto, agregar, cambiar, quitar],
  );

  return <CarritoCtx value={valor}>{children}</CarritoCtx>;
}
