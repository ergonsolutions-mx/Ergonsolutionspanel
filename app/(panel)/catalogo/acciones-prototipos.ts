"use server";

import { refresh } from "next/cache";
import { obtenerUsuario } from "@/lib/auth";
import { crearClienteServidor } from "@/lib/supabase/server";
import { BASE_PROTOTIPOS, ESTADOS_PROTOTIPO, GIROS_PROTOTIPO } from "@/lib/prototipos-tipos";

export type EstadoForm = { error?: string; ok?: string } | undefined;

const UUID = /^[0-9a-f-]{36}$/i;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Registra un prototipo que ya se publicó con /nuevo-prototipo. */
export async function registrarPrototipo(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await obtenerUsuario();
  const slug = texto(fd, "slug").toLowerCase();
  const nombre = texto(fd, "nombre");
  const cliente = texto(fd, "cliente");
  const giro = texto(fd, "giro");
  const propuesta = texto(fd, "propuesta_id");
  if (!SLUG.test(slug)) return { error: "El slug solo lleva minúsculas, números y guiones (ej. barberia-don-memo)." };
  if (!nombre || !cliente) return { error: "Escribe el nombre del negocio y del prospecto." };
  if (!(giro in GIROS_PROTOTIPO)) return { error: "Elige el giro." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("prototipos").insert({
    slug,
    nombre,
    cliente,
    giro,
    url: `${BASE_PROTOTIPOS}${slug}`,
    propuesta_id: UUID.test(propuesta) ? propuesta : null,
    notas: texto(fd, "notas") || null,
  });
  if (error) return { error: error.code === "23505" ? "Ya hay un prototipo con ese slug." : "No se pudo registrar." };
  refresh();
  return { ok: "Prototipo registrado." };
}

export async function cambiarEstadoPrototipo(id: string, estado: string) {
  await obtenerUsuario();
  if (!UUID.test(id) || !(estado in ESTADOS_PROTOTIPO)) return;
  const supabase = await crearClienteServidor();
  await supabase.from("prototipos").update({ estado }).eq("id", id);
  refresh();
}

/** Quita el registro del panel. El prototipo publicado se borra a mano en el repo de demos. */
export async function eliminarPrototipo(id: string) {
  await obtenerUsuario();
  if (!UUID.test(id)) return;
  const supabase = await crearClienteServidor();
  await supabase.from("prototipos").delete().eq("id", id);
  refresh();
}

/** Liga un prototipo a una propuesta (o lo quita con prototipo_id vacío). Una propuesta lleva uno a la vez. */
export async function ligarPrototipo(propuestaId: string, _: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await obtenerUsuario();
  if (!UUID.test(propuestaId)) return { error: "Propuesta no válida." };
  const elegido = texto(fd, "prototipo_id");
  if (elegido && !UUID.test(elegido)) return { error: "Prototipo no válido." };
  const supabase = await crearClienteServidor();
  const quitar = await supabase.from("prototipos").update({ propuesta_id: null }).eq("propuesta_id", propuestaId);
  if (quitar.error) return { error: "No se pudo guardar." };
  if (elegido) {
    const { error } = await supabase.from("prototipos").update({ propuesta_id: propuestaId, estado: "activo" }).eq("id", elegido);
    if (error) return { error: "No se pudo ligar el prototipo." };
  }
  refresh();
  return { ok: elegido ? "Prototipo ligado. Sale en el link y en el PDF." : "Sin prototipo." };
}
