"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowUpRight, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { ErrorForm } from "@/components/ui/campo";
import { ligarPrototipo } from "@/app/(panel)/catalogo/acciones-prototipos";

type Opcion = { id: string; nombre: string; cliente: string; url: string; propuesta_id: string | null; folio?: string | null };

/** Liga el prototipo del prospecto a la propuesta: su link sale en la página del cliente y en el PDF. */
export function SelectorPrototipo({ propuestaId, prototipos }: { propuestaId: string; prototipos: Opcion[] }) {
  const [estado, enviar, enviando] = useActionState(ligarPrototipo.bind(null, propuestaId), undefined);
  const actual = prototipos.find((p) => p.propuesta_id === propuestaId);
  return (
    <section aria-labelledby="t-proto" className="rounded-[1.25rem] border border-white/70 bg-card p-4 shadow-sm">
      <h2 id="t-proto" className="flex items-center gap-2 font-black text-ergon-navy">
        <Smartphone className="size-4 text-ergon-blue" aria-hidden /> Prototipo
      </h2>
      <p className="mb-3 text-sm text-muted-foreground">Si le hicimos un prototipo, su link sale en la propuesta (página y PDF).</p>
      {prototipos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay prototipos registrados.{" "}
          <Link href="/catalogo?vista=prototipos" className="font-bold text-primary hover:underline">
            Registrar uno
          </Link>
        </p>
      ) : (
        <form action={enviar} className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <NativeSelect name="prototipo_id" aria-label="Prototipo" defaultValue={actual?.id ?? ""} key={actual?.id ?? "ninguno"}>
            <option value="">Sin prototipo</option>
            {prototipos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} · {p.cliente}
                {p.folio && p.propuesta_id !== propuestaId ? ` (ligado a ${p.folio})` : ""}
              </option>
            ))}
          </NativeSelect>
          <Button type="submit" variant="outline" disabled={enviando}>
            {enviando ? "Guardando…" : "Guardar"}
          </Button>
        </form>
      )}
      {actual ? (
        <a href={actual.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
          {actual.url.replace("https://", "")} <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      ) : null}
      <ErrorForm mensaje={estado?.error} />
      {estado?.ok ? (
        <p role="status" className="mt-2 text-sm text-emerald-700">
          {estado.ok}
        </p>
      ) : null}
    </section>
  );
}
