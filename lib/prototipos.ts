import "server-only";
import { crearClienteServidor } from "@/lib/supabase/server";
import { COLUMNAS_PROTOTIPO, type Prototipo } from "@/lib/prototipos-tipos";

const UUID = /^[0-9a-f-]{36}$/i;

/** Todos los prototipos, del más nuevo al más viejo, con el folio de su propuesta. */
export async function obtenerPrototipos(): Promise<Prototipo[]> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase
    .from("prototipos")
    .select(`${COLUMNAS_PROTOTIPO}, propuestas(folio)`)
    .order("creado_en", { ascending: false })
    .limit(500);
  type Fila = Prototipo & { propuestas: { folio: string } | { folio: string }[] | null };
  return ((data ?? []) as unknown as Fila[]).map(({ propuestas, ...p }) => ({
    ...p,
    folio: (Array.isArray(propuestas) ? propuestas[0]?.folio : propuestas?.folio) ?? null,
  }));
}

/** El prototipo activo ligado a una propuesta (el más reciente), para el PDF y la revisión. */
export async function prototipoDePropuesta(propuestaId: string): Promise<{ nombre: string; url: string } | null> {
  if (!UUID.test(propuestaId)) return null;
  const supabase = await crearClienteServidor();
  const { data } = await supabase
    .from("prototipos")
    .select("nombre, url")
    .eq("propuesta_id", propuestaId)
    .eq("estado", "activo")
    .order("creado_en", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ?? null;
}
