-- =============================================================================
-- Elysium — La tienda: catálogo público con categoría y descripción
--
-- La página deja de ser solo una app con cuenta: la portada es una landing y el
-- catálogo se ve sin loguearse, como en la tienda de Tiendanube. Hace falta:
--
--   1. `productos.categoria`: las cuatro secciones de la tienda (capilar,
--      facial, corporal, bienestar). Es un dato de vidriera, no de costo, y no
--      tiene nada que ver con `linea_negocio_id`.
--   2. `catalogo_tienda()`: el mismo precio que `catalogo_para_usuario()` —venta
--      al público, o costo si quien mira es revendedor— más descripción y
--      categoría, y ejecutable también por `anon`. Sin sesión, `auth.uid()` es
--      nulo y la función cae siempre en el precio de venta: el desglose de costo
--      nunca sale de la base.
-- =============================================================================

alter table productos
  add column if not exists categoria text
  check (categoria in ('capilar', 'facial', 'corporal', 'bienestar'));
comment on column productos.categoria is 'Sección de la tienda pública. Nulo = aparece solo en "Todos".';

-- Carga inicial, por nombre. Lo que no matchee queda sin categoría y se asigna
-- desde la ficha del producto.
update productos set categoria = 'capilar'
  where categoria is null and nombre in ('Acondicionador', 'S bentonita', 'S cafe', 'S coco', 'Tonico capilar');
update productos set categoria = 'facial'
  where categoria is null and nombre in ('Contorno de ojos', 'Espuma facial', 'Crema Sericina', 'Niacinamida', 'Hialuronico');
update productos set categoria = 'corporal'
  where categoria is null and nombre in ('Brillo', 'Crema Q10', 'Aceite masajes', 'Jabon Liquido', 'Espuma de afeitar');
update productos set categoria = 'bienestar'
  where categoria is null and nombre in ('Balsamos', 'Repelentes', 'Gel post solar', 'Descongestivo');

-- Descripciones de vidriera, solo donde no había ninguna.
update productos p set descripcion = d.texto
from (values
  ('S cafe',           'Shampoo sólido que estimula los folículos y activa la microcirculación del cuero cabelludo.'),
  ('S bentonita',      'Shampoo sólido que purifica el cuero cabelludo, elimina impurezas y regula la oleosidad.'),
  ('S coco',           'Shampoo sólido que limpia sin resecar y deja el cabello suave y nutrido.'),
  ('Acondicionador',   'Mejora la manejabilidad y el brillo después del lavado. El complemento de los shampoos sólidos.'),
  ('Tonico capilar',   'Actúa sobre el folículo para estimular el crecimiento y aumentar el grosor del cabello.'),
  ('Contorno de ojos', 'Descongestivo para la zona periorbitaria: reduce la hinchazón y atenúa las ojeras.'),
  ('Espuma facial',    'Limpieza facial suave, para todos los días.'),
  ('Crema Sericina',   'Crema hidratante con sericina para rostro y cuerpo.'),
  ('Niacinamida',      'Sérum que equilibra, ilumina y purifica la piel.'),
  ('Hialuronico',      'Sérum que capta y retiene la humedad en las capas profundas de la piel.'),
  ('Brillo',           'Crema con brillitos finos que realzan la silueta.'),
  ('Crema Q10',        'Crema hidratante con coenzima Q10.'),
  ('Balsamos',         'Bálsamo de triple acción —antiinflamatoria, cicatrizante y calmante— para molestias musculares y articulares.'),
  ('Repelentes',       'Repelente natural con extracto de aguaribay y aceites esenciales.'),
  ('Gel post solar',   'Para después del sol, sobre piel enrojecida o castigada.'),
  ('Descongestivo',    'Descongestivo natural de aplicación tópica, con aceites esenciales.')
) as d(nombre, texto)
where p.nombre = d.nombre and p.descripcion is null;

create or replace function catalogo_tienda()
returns table (
  tamano_id uuid, producto_id uuid, producto text, descripcion text, categoria text,
  tamano text, magnitud numeric, unidad unidad_tamano,
  importe numeric, base text, completo boolean
)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare v_paga_costo boolean;
begin
  select coalesce(bool_or(pe.es_revendedor), false) into v_paga_costo
  from personas pe where pe.perfil_id = auth.uid();

  return query
  select t.id, p.id, p.nombre, p.descripcion, p.categoria,
         t.nombre, t.magnitud, t.unidad,
         case when v_paga_costo then c.costo_con_etiqueta else pv.precio end,
         case when v_paga_costo then 'costo' else 'precio_venta' end,
         case when v_paga_costo then c.completo else pv.precio is not null end
  from tamanos t
  join productos p on p.id = t.producto_id
  left join lateral (
    select tp.precio from tamano_precios tp
    where tp.tamano_id = t.id and tp.variante = 'elysium' and tp.vigente_desde <= current_date
    order by tp.vigente_desde desc, tp.creado_en desc limit 1
  ) pv on true
  -- El costo solo se calcula para quien lo va a ver.
  left join lateral (
    select * from costo_tamano(t.id, current_date, null, 'elysium') where v_paga_costo
  ) c on true
  where t.activo and p.activo
  order by p.nombre, t.magnitud;
end;
$$;

revoke execute on function catalogo_tienda() from public;
grant  execute on function catalogo_tienda() to anon, authenticated;
