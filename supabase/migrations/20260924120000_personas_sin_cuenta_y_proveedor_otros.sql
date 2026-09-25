-- =============================================================================
-- Elysium — 19. Personas sin cuenta, y el proveedor "Otros"
--
-- La migración 16 cerró el padrón: al padrón se entraba registrándose, y solo
-- así. En uso real eso no aguanta: hay gente que compra, que queda debiendo, y
-- que nunca se va a crear una cuenta. Con la regla anterior esa venta solo se
-- podía cargar como de mostrador, y la deuda no quedaba en ningún lado.
--
-- Se vuelve a permitir el alta a mano, pero **por una sola puerta**:
-- `crear_persona()`. El INSERT sobre `personas` sigue sin estar abierto a nadie.
-- La función existe por lo mismo que motivó cerrar el padrón: dos fichas para
-- la misma persona parten su deuda al medio. Por eso rechaza un teléfono que ya
-- figure en otra ficha, y por eso el teléfono importa: es con lo que
-- `alta_de_cuenta()` reconoce a esta persona el día que se registre, y la
-- vincula en vez de crearle una ficha nueva.
--
-- El teléfono igual es opcional. Hay compradores de los que no se sabe; esos
-- quedan sin vincular si algún día se registran, y el padrón lo avisa.
-- =============================================================================
create or replace function crear_persona(
  p_nombre        text,
  p_apellido      text,
  p_telefono      text,
  p_es_revendedor boolean default false,
  p_notas         text    default null
)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_nombre   text := btrim(coalesce(p_nombre, ''));
  v_apellido text := nullif(btrim(coalesce(p_apellido, '')), '');
  v_telefono text := nullif(btrim(coalesce(p_telefono, '')), '');
  v_id       uuid;
begin
  if not es_admin() then
    raise exception 'solo un admin puede cargar personas';
  end if;

  if v_nombre = '' then
    raise exception 'la persona necesita un nombre';
  end if;

  if v_telefono is not null and exists (
    select 1 from personas
    where solo_digitos(telefono) is not null
      and solo_digitos(telefono) = solo_digitos(v_telefono)
  ) then
    raise exception 'ese teléfono ya figura en otra ficha';
  end if;

  insert into personas (nombre, apellido, telefono, es_revendedor, notas)
  values (v_nombre, v_apellido, v_telefono, coalesce(p_es_revendedor, false),
          nullif(btrim(coalesce(p_notas, '')), ''))
  returning id into v_id;

  return v_id;
end;
$$;

revoke execute on function crear_persona(text, text, text, boolean, text) from public, anon;
grant  execute on function crear_persona(text, text, text, boolean, text) to authenticated;

comment on column personas.telefono is
  'Obligatorio en el alta por la app; opcional en una persona cargada por un admin. Es con lo que alta_de_cuenta() vincula a quien se registra con su ficha previa.';

-- ---------------------------------------------------------------------------
-- El proveedor genérico
--
-- Para la compra puntual a alguien que no vale la pena dar de alta. El nombre
-- real va en el comentario del gasto. Es una fila más y no un caso especial:
-- `gastos.proveedor_id` ya era opcional, lo que faltaba era poder decir "fue
-- otro" sin dejarlo en blanco, que se lee como "no se sabe".
-- ---------------------------------------------------------------------------
insert into proveedores (nombre, notas)
values ('Otros', 'Genérico, para compras puntuales. El proveedor real va en el comentario del gasto.')
on conflict (nombre) do nothing;
