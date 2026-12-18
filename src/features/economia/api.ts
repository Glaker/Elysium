import type { Periodo } from '@/lib/periodo';
import { supabase } from '@/lib/supabase';

export type Mes = {
  mes: string;
  vendido: number;
  ventas: number;
  /** Pagos registrados más ventas sin persona, que se toman como cobradas al contado. */
  cobrado: number;
  gastos: number;
};

export type CuentaCaja = {
  cuentaId: string | null;
  cuenta: string;
  entradas: number;
  salidas: number;
};

/** Por mes: vendido, cobrado y gastos. La cuenta la hace la base (`resumen_economico`). */
export async function resumenEconomico(p: Periodo): Promise<Mes[]> {
  const { data, error } = await supabase.rpc('resumen_economico', {
    p_desde: p.desde,
    p_hasta: p.hasta,
  });
  if (error) throw new Error(error.message);
  return data.map((m) => ({
    mes: m.mes,
    vendido: Number(m.vendido),
    ventas: Number(m.ventas),
    cobrado: Number(m.cobrado_pagos) + Number(m.cobrado_contado),
    gastos: Number(m.gastos),
  }));
}

export async function cajaPorCuenta(p: Periodo): Promise<CuentaCaja[]> {
  const { data, error } = await supabase.rpc('caja_por_cuenta', {
    p_desde: p.desde,
    p_hasta: p.hasta,
  });
  if (error) throw new Error(error.message);
  return data.map((c) => ({
    cuentaId: c.cuenta_id,
    cuenta: c.cuenta,
    entradas: Number(c.entradas),
    salidas: Number(c.salidas),
  }));
}

export type FilaHistorico = {
  tamanoId: string;
  producto: string;
  tamano: string;
  esKit: boolean;
  /** Nulo en un kit: no tiene stock propio. */
  inicial: number | null;
  entradas: number | null;
  ajustes: number | null;
  vendidas: number;
  enKits: number;
  importe: number;
  final: number | null;
};

export async function historicoProductos(p: Periodo): Promise<FilaHistorico[]> {
  const { data, error } = await supabase.rpc('historico_productos', {
    p_desde: p.desde,
    p_hasta: p.hasta,
  });
  if (error) throw new Error(error.message);
  const n = (v: number | null) => (v == null ? null : Number(v));
  return data.map((f) => ({
    tamanoId: f.tamano_id,
    producto: f.producto,
    tamano: f.tamano?.trim() || `${Number(f.magnitud)} ${f.unidad}`,
    esKit: f.es_kit,
    inicial: n(f.inicial),
    entradas: n(f.entradas),
    ajustes: n(f.ajustes),
    vendidas: Number(f.vendidas),
    enKits: Number(f.en_kits),
    importe: Number(f.importe),
    final: n(f.final),
  }));
}
