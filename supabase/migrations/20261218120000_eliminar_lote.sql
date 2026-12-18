-- =============================================================================
-- Elysium — Eliminar un lote abierto, también desde el teléfono
--
-- Hasta acá un lote solo se borraba desde la administración, con un `delete`
-- directo sobre `lotes`. Eso tenía dos problemas:
--
--   1. la productora no tenía cómo sacarse de encima una producción que no
--      existió (una carga de prueba, un pedido que se aprobó por error), y
--      quedaba para siempre en "Falta cargar el resultado";
--   2. si el lote había nacido de un pedido de materia prima (§17), el pedido
--      quedaba 'aprobada' con `lote_id` en nulo: un pedido resuelto sin la
--      producción que era su prueba de entrega.
--
-- El pedido y el lote son la misma cosa vista de dos lados (§17), así que se
-- van juntos. Solo mientras el lote está abierto: un lote cerrado movió stock y
-- congeló costos, y esos asientos son inmutables (§03) — el `on delete
-- restrict` de los movimientos lo impediría igual, pero conviene un mensaje que
-- se entienda.
-- =============================================================================

create or replace function eliminar_lote(p_lote_id uuid)
returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_l      lotes%rowtype;
  v_soy_yo boolean;
begin
  select * into v_l from lotes where id = p_lote_id for update;
  if not found then raise exception 'lote inexistente: %', p_lote_id; end if;

  select exists (
    select 1 from personas pe
    where pe.id = v_l.responsable_persona_id and pe.perfil_id = auth.uid()
  ) into v_soy_yo;

  if not v_soy_yo and not es_admin() then
    raise exception 'no sos responsable de este lote';
  end if;
  if v_l.estado <> 'abierto' then
    raise exception 'el lote ya está cerrado: movió stock y congeló costos, no se puede eliminar';
  end if;

  -- El pedido primero: su `lote_id` es `on delete set null`, y después de borrar
  -- el lote ya no habría forma de encontrarlo. Sus líneas caen en cascada.
  delete from solicitudes where lote_id = p_lote_id;

  -- `lote_insumos` y `lote_personas` caen en cascada.
  delete from lotes where id = p_lote_id;
end;
$$;

revoke execute on function eliminar_lote(uuid) from public, anon;
grant  execute on function eliminar_lote(uuid) to authenticated;
