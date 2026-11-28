"use server";

import { refresh } from "next/cache";
import { obtenerUsuario } from "@/lib/auth";
import { crearClienteServidor } from "@/lib/supabase/server";
import { FECHA_VALIDA } from "@/lib/fechas";

const UUID = /^[0-9a-f-]{36}$/i;

/** Anota un pendiente rápido (no es tarea ni proyecto). La fecha es opcional. */
export async function anotarPendiente(texto: string, fecha: string | null): Promise<{ ok: boolean; id?: string }> {
  await obtenerUsuario();
  const limpio = texto.trim().slice(0, 500);
  if (!limpio) return { ok: false };
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("anotaciones")
    .insert({ texto: limpio, fecha: fecha && FECHA_VALIDA.test(fecha) ? fecha : null })
    .select("id")
    .single();
  refresh();
  return { ok: !error, id: data?.id };
}

export async function marcarAnotacion(id: string, hecho: boolean): Promise<{ ok: boolean }> {
  await obtenerUsuario();
  if (!UUID.test(id)) return { ok: false };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("anotaciones").update({ hecho, hecho_en: hecho ? new Date().toISOString() : null }).eq("id", id);
  refresh();
  return { ok: !error };
}

export async function borrarAnotacion(id: string): Promise<{ ok: boolean }> {
  await obtenerUsuario();
  if (!UUID.test(id)) return { ok: false };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("anotaciones").delete().eq("id", id);
  refresh();
  return { ok: !error };
}

/** Quita de la lista todos los que ya están hechos. */
export async function limpiarHechas(): Promise<{ ok: boolean }> {
  await obtenerUsuario();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("anotaciones").delete().eq("hecho", true);
  refresh();
  return { ok: !error };
}
