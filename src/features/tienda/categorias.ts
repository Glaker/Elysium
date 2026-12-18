import {
  IconDroplet,
  IconLeaf,
  IconShieldHeart,
  IconSparkles,
  type Icon,
} from '@tabler/icons-react';

export type Categoria = {
  valor: 'capilar' | 'facial' | 'corporal' | 'bienestar';
  nombre: string;
  /** Una línea para la tarjeta de la portada. */
  bajada: string;
  icono: Icon;
  /**
   * El tono del tile del producto. Sale de la misma familia que el logo
   * —violeta y cian— corrida un poco por categoría, para que la grilla se lea
   * por secciones sin traer cuatro colores nuevos al sistema.
   */
  tono: [string, string];
};

/** Las cuatro secciones de la tienda. Es el check de `productos.categoria`. */
export const CATEGORIAS: Categoria[] = [
  {
    valor: 'capilar',
    nombre: 'Cuidado capilar',
    bajada: 'Shampoos sólidos, acondicionador y tónico',
    icono: IconLeaf,
    tono: ['#3a2a6b', '#1d6f8c'],
  },
  {
    valor: 'facial',
    nombre: 'Cuidado facial',
    bajada: 'Sérums, cremas y limpieza',
    icono: IconSparkles,
    tono: ['#4b2a7d', '#6a3aa8'],
  },
  {
    valor: 'corporal',
    nombre: 'Corporal e hidratación',
    bajada: 'Cremas para todo el cuerpo',
    icono: IconDroplet,
    tono: ['#22305f', '#2f7fa8'],
  },
  {
    valor: 'bienestar',
    nombre: 'Bienestar y protección',
    bajada: 'Bálsamos, repelente y post solar',
    icono: IconShieldHeart,
    tono: ['#3b2559', '#7a3f8f'],
  },
];

export const categoriaPorValor = (v: string | null | undefined) =>
  CATEGORIAS.find((c) => c.valor === v) ?? null;
