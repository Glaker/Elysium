-- =============================================================================
-- Elysium — Kits, INCI, fórmula en texto y los reportes de caja e histórico
--
-- 1. `productos.inci` y `productos.formula_texto`: dos datos de ficha, libres,
--    que carga Johanna. No tocan el costo: la receta que cuenta sigue siendo
--    `formula_lineas`.
-- 2. Kits: un producto marcado `es_kit` cuyo tamaño se arma con otros tamaños
--    (`kit_componentes`). El kit se vende con su propio precio, pero no tiene
--    stock propio: al confirmar la venta salen sus componentes. Anular la venta
--    ya devuelve cada movimiento espejo, así que los componentes vuelven solos.
--    El costo de un kit (entrega para reventa) es la suma de los costos de sus
--    componentes.
-- 3. Reportes (security invoker: la RLS deja ver todo solo al admin):
--    - `resumen_economico(desde, hasta)`: por mes, vendido, cobrado y gastos.
--    - `caja_por_cuenta(desde, hasta)`: entradas y salidas por cuenta.
--    - `historico_productos(desde, hasta)`: por tamaño, inventario inicial,
--      entradas, ajustes, vendido y stock final.
--
-- Cobrado = pagos registrados + ventas confirmadas sin persona. Una venta sin
-- persona no puede tener pagos (pagos.persona_id es obligatorio), así que se la
-- toma como cobrada al contado en la cuenta de la venta.
--
-- Vendido, en el histórico, sale de `venta_lineas` y no de los movimientos:
-- las ventas importadas del Excel no generaron movimientos, y así cuentan igual.
-- Por la misma razón, el stock del histórico excluye los movimientos de venta y
-- entrega, para no contar dos veces lo que sí los generó.
-- =============================================================================

-- ---------------------------------------------------------------- 1. ficha
alter table productos add column if not exists inci text;
alter table productos add column if not exists formula_texto text;
comment on column productos.inci is 'Nomenclatura INCI del producto. Texto libre, para etiqueta y ficha.';
comment on column productos.formula_texto is 'Fórmula descriptiva, texto libre. NO es la receta de costo: esa es formula_lineas.';

-- ----------------------------------------------------------------- 2. kits
alter table productos add column if not exists es_kit boolean not null default false;
comment on column productos.es_kit is 'Un kit no se fabrica ni tiene stock propio: sus tamaños se arman con kit_componentes.';

-- Un kit se cuenta por unidades, no por gramos ni mililitros.
alter type unidad_tamano add value if not exists 'u';

create table if not exists kit_componentes (
  id                   uuid primary key default gen_random_uuid(),
  kit_tamano_id        uuid not null references tamanos (id) on delete cascade,
  componente_tamano_id uuid not null references tamanos (id) on delete restrict,
  cantidad             numeric not null default 1 check (cantidad > 0),
  unique (kit_tamano_id, componente_tamano_id),
  check (kit_tamano_id <> componente_tamano_id)
);
comment on table kit_componentes is 'Qué lleva un kit. Al vender el kit, salen del stock sus componentes, no el kit.';

alter table kit_componentes enable row level security;
create policy kit_componentes_select on kit_componentes for select to authenticated using (true);
create policy kit_componentes_admin on kit_componentes for all to authenticated
  using (es_admin()) with check (es_admin());

-- Un componente no puede ser a su vez un kit: un nivel alcanza, y evita ciclos.
create or replace function kit_componente_valido()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from tamanos t join productos p on p.id = t.producto_id
    where t.id = new.componente_tamano_id and p.es_kit
  ) then
    raise exception 'un kit no puede llevar otro kit adentro';
  end if;
  return new;
end;
$$;

drop trigger if exists kit_componente_valido on kit_componentes;
create trigger kit_componente_valido before insert or update on kit_componentes
  for each row execute function kit_componente_valido();

/** Costo de un kit: la suma de sus componentes. */
create or replace function costo_kit(
  p_tamano_id uuid,
  p_fecha     date default current_date,
  p_variante  variante_producto default 'elysium'
)
returns table (costo numeric, completo boolean, faltantes text[])
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_costo numeric := 0; v_completo boolean := true; v_falt text[] := '{}'; r record; c record;
begin
  for r in select * from kit_componentes where kit_tamano_id = p_tamano_id loop
    select * into c from costo_tamano(r.componente_tamano_id, p_fecha, null, p_variante);
    v_costo := v_costo + coalesce(c.costo_con_etiqueta, 0) * r.cantidad;
    if not coalesce(c.completo, false) then
      v_completo := false;
      v_falt := v_falt || coalesce(c.faltantes, '{}');
    end if;
  end loop;
  if not found then
    v_completo := false; v_falt := array['el kit no tiene componentes'];
  end if;
  return query select v_costo, v_completo, v_falt;
end;
$$;

create or replace function confirmar_venta(p_venta_id uuid, p_ubicacion_id uuid default null)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_v ventas%rowtype; v_ubic uuid; v_imp numeric; v_tipo tipo_mov_producto;
  v_origen origen_importe; v_costo record; r record; k record; v_es_kit boolean;
begin
  select * into v_v from ventas where id = p_venta_id for update;
  if not found then raise exception 'venta inexistente: %', p_venta_id; end if;
  if v_v.estado <> 'borrador' then raise exception 'la venta % no está en borrador', p_venta_id; end if;

  v_ubic := coalesce(p_ubicacion_id, v_v.ubicacion_id, ubicacion_default());
  if v_ubic is null then raise exception 'no hay ubicación de salida'; end if;
  v_tipo := case when v_v.tipo = 'directa' then 'venta' else 'entrega' end::tipo_mov_producto;

  for r in select * from venta_lineas where venta_id = p_venta_id loop
    v_es_kit := exists (select 1 from kit_componentes where kit_tamano_id = r.tamano_id);

    v_imp := r.importe_unitario; v_origen := r.origen_importe;
    if v_imp is null then
      if v_v.tipo = 'directa' then
        select precio into v_imp from tamano_precios
        where tamano_id = r.tamano_id and variante = r.variante and vigente_desde <= v_v.fecha
        order by vigente_desde desc, creado_en desc limit 1;
        if v_imp is null then
          raise exception 'el tamaño % (%) no tiene precio de venta vigente al %',
            r.tamano_id, r.variante, v_v.fecha;
        end if;
        v_origen := 'precio_venta';
      else
        if v_es_kit then
          select costo, completo, faltantes into v_costo from costo_kit(r.tamano_id, v_v.fecha, r.variante);
          if not v_costo.completo then
            raise exception 'no se puede resolver el costo del kit %: %',
              r.tamano_id, array_to_string(v_costo.faltantes, ', ');
          end if;
          v_imp := v_costo.costo;
        else
          select * into v_costo from costo_tamano(r.tamano_id, v_v.fecha, null, r.variante);
          if not v_costo.completo then
            raise exception 'no se puede resolver el costo del tamaño %: %',
              r.tamano_id, array_to_string(v_costo.faltantes, ', ');
          end if;
          v_imp := v_costo.costo_con_etiqueta;
        end if;
        v_origen := 'costo';
      end if;
      update venta_lineas set importe_unitario = v_imp, origen_importe = v_origen where id = r.id;
    end if;

    if v_es_kit then
      -- El kit no tiene stock: salen sus componentes.
      for k in select * from kit_componentes where kit_tamano_id = r.tamano_id loop
        insert into movimientos_producto
          (tamano_id, ubicacion_id, cantidad, tipo, fecha, venta_id, motivo)
        values (k.componente_tamano_id, v_ubic, -(r.cantidad * k.cantidad), v_tipo,
                v_v.fecha, p_venta_id, 'Venta ' || p_venta_id::text || ' (kit)');
      end loop;
    else
      insert into movimientos_producto
        (tamano_id, ubicacion_id, cantidad, tipo, fecha, venta_id, motivo)
      values (r.tamano_id, v_ubic, -r.cantidad, v_tipo, v_v.fecha, p_venta_id,
              'Venta ' || p_venta_id::text);
    end if;
  end loop;

  update ventas set estado='confirmada', confirmada_en=now(), ubicacion_id=v_ubic
  where id = p_venta_id;
end;
$$;

-- La tienda: el costo de un kit para un revendedor es el de sus componentes.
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
         case when v_paga_costo then c.costo else pv.precio end,
         case when v_paga_costo then 'costo' else 'precio_venta' end,
         case when v_paga_costo then c.completo else pv.precio is not null end
  from tamanos t
  join productos p on p.id = t.producto_id
  left join lateral (
    select tp.precio from tamano_precios tp
    where tp.tamano_id = t.id and tp.variante = 'elysium' and tp.vigente_desde <= current_date
    order by tp.vigente_desde desc, tp.creado_en desc limit 1
  ) pv on true
  left join lateral (
    select ck.costo, ck.completo from costo_kit(t.id) ck where v_paga_costo and p.es_kit
    union all
    select ct.costo_con_etiqueta, ct.completo
    from costo_tamano(t.id, current_date, null, 'elysium') ct
    where v_paga_costo and not p.es_kit
  ) c on true
  where t.activo and p.activo
  order by p.nombre, t.magnitud;
end;
$$;

-- ------------------------------------------------------------- 3. reportes

create or replace function resumen_economico(p_desde date, p_hasta date)
returns table (
  mes date, vendido numeric, ventas bigint, cobrado_pagos numeric,
  cobrado_contado numeric, gastos numeric
)
language sql
stable
set search_path = public, pg_temp
as $$
  with meses as (
    select generate_series(date_trunc('month', p_desde), date_trunc('month', p_hasta), interval '1 month')::date as mes
  ),
  v as (
    select date_trunc('month', d.fecha)::date as mes, sum(d.total) as vendido, count(*) as ventas,
           sum(d.total) filter (where d.persona_id is null) as contado
    from v_deuda_venta d
    where d.fecha between p_desde and p_hasta
    group by 1
  ),
  pg as (
    select date_trunc('month', fecha)::date as mes, sum(monto) as monto
    from pagos where fecha between p_desde and p_hasta group by 1
  ),
  gs as (
    select date_trunc('month', fecha)::date as mes, sum(total) as total
    from gastos where fecha between p_desde and p_hasta group by 1
  )
  select m.mes, coalesce(v.vendido, 0), coalesce(v.ventas, 0), coalesce(pg.monto, 0),
         coalesce(v.contado, 0), coalesce(gs.total, 0)
  from meses m
  left join v  on v.mes  = m.mes
  left join pg on pg.mes = m.mes
  left join gs on gs.mes = m.mes
  order by m.mes;
$$;

create or replace function caja_por_cuenta(p_desde date, p_hasta date)
returns table (cuenta_id uuid, cuenta text, entradas numeric, salidas numeric)
language sql
stable
set search_path = public, pg_temp
as $$
  with mov as (
    select p.cuenta_id, p.monto as entrada, 0::numeric as salida
    from pagos p where p.fecha between p_desde and p_hasta
    union all
    select v.cuenta_id, d.total, 0
    from v_deuda_venta d join ventas v on v.id = d.venta_id
    where d.persona_id is null and d.fecha between p_desde and p_hasta
    union all
    select g.cuenta_id, 0, g.total
    from gastos g where g.fecha between p_desde and p_hasta
  )
  select mov.cuenta_id, coalesce(c.nombre, 'Sin cuenta'), sum(entrada), sum(salida)
  from mov left join cuentas c on c.id = mov.cuenta_id
  group by mov.cuenta_id, c.nombre
  order by sum(entrada) desc;
$$;

create or replace function historico_productos(p_desde date, p_hasta date)
returns table (
  tamano_id uuid, producto text, tamano text, magnitud numeric, unidad unidad_tamano,
  es_kit boolean,
  inicial numeric, entradas numeric, ajustes numeric,
  vendidas numeric, en_kits numeric, importe numeric, final numeric
)
language sql
stable
set search_path = public, pg_temp
as $$
  with lineas as (
    -- Cada línea confirmada, con los kits abiertos en sus componentes.
    select vl.tamano_id, v.fecha, vl.cantidad, vl.importe_total, false as por_kit
    from venta_lineas vl join ventas v on v.id = vl.venta_id
    where v.estado = 'confirmada'
    union all
    select kc.componente_tamano_id, v.fecha, vl.cantidad * kc.cantidad, 0, true
    from venta_lineas vl
    join ventas v on v.id = vl.venta_id
    join kit_componentes kc on kc.kit_tamano_id = vl.tamano_id
    where v.estado = 'confirmada'
  ),
  salidas as (
    select l.tamano_id,
      sum(l.cantidad) filter (where l.fecha < p_desde and not exists
        (select 1 from kit_componentes k where k.kit_tamano_id = l.tamano_id)) as antes,
      sum(l.cantidad) filter (where l.fecha between p_desde and p_hasta and not l.por_kit) as vendidas,
      sum(l.cantidad) filter (where l.fecha between p_desde and p_hasta and l.por_kit) as en_kits,
      sum(l.importe_total) filter (where l.fecha between p_desde and p_hasta and not l.por_kit) as importe
    from lineas l group by l.tamano_id
  ),
  movs as (
    select m.tamano_id,
      sum(m.cantidad) filter (where m.fecha < p_desde) as antes,
      sum(m.cantidad) filter (where m.fecha between p_desde and p_hasta
                                and m.tipo in ('stock_inicial', 'produccion')) as entradas,
      sum(m.cantidad) filter (where m.fecha between p_desde and p_hasta
                                and m.tipo not in ('stock_inicial', 'produccion')) as ajustes
    from movimientos_producto m
    where m.tipo not in ('venta', 'entrega')
    group by m.tamano_id
  )
  select t.id, p.nombre, t.nombre, t.magnitud, t.unidad, p.es_kit,
    case when p.es_kit then null else coalesce(mv.antes, 0) - coalesce(s.antes, 0) end,
    case when p.es_kit then null else coalesce(mv.entradas, 0) end,
    case when p.es_kit then null else coalesce(mv.ajustes, 0) end,
    coalesce(s.vendidas, 0),
    coalesce(s.en_kits, 0),
    coalesce(s.importe, 0),
    case when p.es_kit then null else
      coalesce(mv.antes, 0) - coalesce(s.antes, 0) + coalesce(mv.entradas, 0)
      + coalesce(mv.ajustes, 0) - coalesce(s.vendidas, 0) - coalesce(s.en_kits, 0) end
  from tamanos t
  join productos p on p.id = t.producto_id
  left join salidas s on s.tamano_id = t.id
  left join movs mv on mv.tamano_id = t.id
  where p.activo or s.vendidas is not null or mv.antes is not null
  order by p.nombre, t.magnitud;
$$;

grant execute on function costo_kit(uuid, date, variante_producto) to authenticated;
grant execute on function resumen_economico(date, date) to authenticated;
grant execute on function caja_por_cuenta(date, date) to authenticated;
grant execute on function historico_productos(date, date) to authenticated;
