-- Prototipos: la demo con la cara de un prospecto (ergon-demos.vercel.app/p/<slug>).
-- Se crean en Claude Code con /nuevo-prototipo y se registran aquí para ligarlos a su propuesta.
-- Su link sale en la propuesta (página pública y PDF). Se borran a mano.

create table public.prototipos (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre         text not null check (length(trim(nombre)) > 0),        -- nombre del negocio en el prototipo
  cliente        text not null check (length(trim(cliente)) > 0),       -- prospecto (para nosotros)
  giro           text not null check (giro in ('barberia', 'restaurante', 'consultorio', 'gimnasio', 'tienda',
                                                'escuela', 'distribuidora', 'manufactura', 'constructora')),
  url            text not null check (url ~ '^https://'),
  propuesta_id   uuid references public.propuestas (id) on delete set null,
  estado         text not null default 'activo' check (estado in ('activo', 'firmado', 'archivado')),
  notas          text,  -- internas
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  creado_por     uuid references auth.users (id) on delete set null default auth.uid()
);

create index prototipos_propuesta_idx on public.prototipos (propuesta_id);

create trigger prototipos_actualizado_en before update on public.prototipos
  for each row execute function public.tocar_actualizado_en();
create trigger prototipos_bitacora after insert or update or delete on public.prototipos
  for each row execute function public.registrar_bitacora();

alter table public.prototipos enable row level security;
create policy "miembros leen prototipos" on public.prototipos
  for select to authenticated using ((select privado.es_miembro()));
create policy "miembros crean prototipos" on public.prototipos
  for insert to authenticated with check ((select privado.es_miembro()));
create policy "miembros editan prototipos" on public.prototipos
  for update to authenticated using ((select privado.es_miembro())) with check ((select privado.es_miembro()));
create policy "miembros borran prototipos" on public.prototipos
  for delete to authenticated using ((select privado.es_miembro()));

-- La propuesta pública ahora incluye el prototipo activo ligado (el más reciente), si hay.
create or replace function public.propuesta_publica(p_token text, p_marcar_vista boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.propuestas%rowtype;
begin
  if p_token is null or length(p_token) < 32 then
    return jsonb_build_object('estado', 'no_existe');
  end if;

  select * into p from public.propuestas where token_publico = p_token and not archivada;
  if not found or p.estado = 'borrador' then
    return jsonb_build_object('estado', 'no_existe');
  end if;

  if p.estado = 'vencida' or (p.vence_en is not null and p.vence_en < now() and p.estado in ('enviada', 'vista')) then
    return jsonb_build_object('estado', 'vencida', 'folio', p.folio);
  end if;

  if p_marcar_vista and p.vista_en is null and p.estado = 'enviada' then
    update public.propuestas set estado = 'vista', vista_en = now() where id = p.id;
    perform privado.avisar_propuesta(p.id, 'propuesta_vista', 'Propuesta vista',
      p.folio || ' · ' || p.prospecto_nombre || ' la abrió.');
    p.estado := 'vista';
  end if;

  return jsonb_build_object(
    'estado', 'ok',
    'propuesta', jsonb_build_object(
      'folio', p.folio,
      'estado', p.estado,
      'prospecto_nombre', p.prospecto_nombre,
      'prospecto_negocio', p.prospecto_negocio,
      'problema', p.problema,
      'solucion', p.solucion,
      'enviada_en', p.enviada_en,
      'vence_en', p.vence_en,
      'total_instalacion', p.total_instalacion,
      'total_mensual', p.total_mensual,
      'con_iva', p.con_iva,
      'creado_en', p.creado_en
    ),
    'conceptos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'titulo', c.titulo, 'descripcion', c.descripcion, 'cantidad', c.cantidad,
        'precio_instalacion', c.precio_instalacion, 'precio_mensual', c.precio_mensual
      ) order by c.orden)
      from public.propuesta_conceptos c where c.propuesta_id = p.id
    ), '[]'::jsonb),
    'prototipo', (
      select jsonb_build_object('nombre', t.nombre, 'url', t.url)
      from public.prototipos t
      where t.propuesta_id = p.id and t.estado = 'activo'
      order by t.creado_en desc
      limit 1
    )
  );
end;
$$;
revoke all on function public.propuesta_publica(text, boolean) from public;
grant execute on function public.propuesta_publica(text, boolean) to anon, authenticated;
