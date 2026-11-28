-- Anotaciones: pendientes rápidos que no son tareas ni proyectos (se ven en el Inicio).
create table public.anotaciones (
  id             uuid primary key default gen_random_uuid(),
  texto          text not null check (length(trim(texto)) between 1 and 500),
  fecha          date,
  hecho          boolean not null default false,
  hecho_en       timestamptz,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  creado_por     uuid references auth.users (id) on delete set null default auth.uid()
);

create index anotaciones_pendientes_idx on public.anotaciones (hecho, fecha);

create trigger anotaciones_actualizado_en before update on public.anotaciones
  for each row execute function public.tocar_actualizado_en();
create trigger anotaciones_bitacora after insert or update or delete on public.anotaciones
  for each row execute function public.registrar_bitacora();

alter table public.anotaciones enable row level security;
create policy "miembros leen anotaciones" on public.anotaciones
  for select to authenticated using ((select privado.es_miembro()));
create policy "miembros crean anotaciones" on public.anotaciones
  for insert to authenticated with check ((select privado.es_miembro()));
create policy "miembros editan anotaciones" on public.anotaciones
  for update to authenticated using ((select privado.es_miembro())) with check ((select privado.es_miembro()));
create policy "miembros borran anotaciones" on public.anotaciones
  for delete to authenticated using ((select privado.es_miembro()));
