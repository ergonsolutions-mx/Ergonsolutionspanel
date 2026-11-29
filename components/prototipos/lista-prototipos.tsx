"use client";

import { useActionState, useTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirmar } from "@/components/ui/confirmar";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Campo, ErrorForm } from "@/components/ui/campo";
import { BASE_PROTOTIPOS, ESTADOS_PROTOTIPO, GIROS_PROTOTIPO, type Prototipo } from "@/lib/prototipos-tipos";
import { cambiarEstadoPrototipo, eliminarPrototipo, registrarPrototipo } from "@/app/(panel)/catalogo/acciones-prototipos";

type PropuestaCorta = { id: string; folio: string; prospecto_nombre: string };

function Registrar({ propuestas }: { propuestas: PropuestaCorta[] }) {
  const [estado, enviar, enviando] = useActionState(registrarPrototipo, undefined);
  return (
    <form action={enviar} className="grid gap-3 rounded-[1.25rem] border border-white/70 bg-card p-4 shadow-sm">
      <div>
        <p className="font-bold text-ergon-navy">Registrar prototipo</p>
        <p className="text-sm text-muted-foreground">Primero se crea en Claude Code con /nuevo-prototipo; aquí se registra para ligarlo a su propuesta.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo id="p-nombre" etiqueta="Negocio (como sale en el prototipo)">
          <Input id="p-nombre" name="nombre" required maxLength={120} />
        </Campo>
        <Campo id="p-cliente" etiqueta="Prospecto">
          <Input id="p-cliente" name="cliente" required maxLength={120} />
        </Campo>
        <Campo id="p-slug" etiqueta={`Slug (${BASE_PROTOTIPOS.replace("https://", "")}…)`}>
          <Input id="p-slug" name="slug" required maxLength={60} placeholder="barberia-don-memo" pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </Campo>
        <Campo id="p-giro" etiqueta="Giro">
          <NativeSelect id="p-giro" name="giro" required defaultValue="">
            <option value="" disabled>
              Elige…
            </option>
            {Object.entries(GIROS_PROTOTIPO).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </NativeSelect>
        </Campo>
      </div>
      <Campo id="p-propuesta" etiqueta="Propuesta (opcional)">
        <NativeSelect id="p-propuesta" name="propuesta_id" defaultValue="">
          <option value="">Sin propuesta por ahora</option>
          {propuestas.map((p) => (
            <option key={p.id} value={p.id}>
              {p.folio} · {p.prospecto_nombre}
            </option>
          ))}
        </NativeSelect>
      </Campo>
      <Campo id="p-notas" etiqueta="Notas internas">
        <Textarea id="p-notas" name="notas" rows={2} />
      </Campo>
      <ErrorForm mensaje={estado?.error} />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={enviando}>
          <Plus /> {enviando ? "Registrando…" : "Registrar"}
        </Button>
        {estado?.ok ? (
          <span role="status" className="text-sm text-emerald-700">
            {estado.ok}
          </span>
        ) : null}
      </div>
    </form>
  );
}

function Fila({ p }: { p: Prototipo }) {
  const [pendiente, startTransition] = useTransition();
  const [confirmar, ventana] = useConfirmar();
  return (
    <li className="grid gap-3 rounded-[1.25rem] border border-white/70 bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="min-w-0">
        <p className="font-bold text-ergon-navy">
          {p.nombre} <span className="font-normal text-muted-foreground">· {GIROS_PROTOTIPO[p.giro]}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {p.cliente}
          {p.folio && p.propuesta_id ? (
            <>
              {" · "}
              <Link href={`/propuestas/${p.propuesta_id}`} className="font-bold text-primary hover:underline">
                {p.folio}
              </Link>
            </>
          ) : (
            " · sin propuesta"
          )}
        </p>
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm font-bold text-primary hover:underline">
          {p.url.replace("https://", "")} <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
        </a>
      </div>
      <div className="flex items-center gap-2">
        <NativeSelect
          aria-label={`Estado de ${p.nombre}`}
          value={p.estado}
          disabled={pendiente}
          onChange={(e) => startTransition(() => cambiarEstadoPrototipo(p.id, e.target.value))}
          className="w-36"
        >
          {Object.entries(ESTADOS_PROTOTIPO).map(([v, n]) => (
            <option key={v} value={v}>
              {n}
            </option>
          ))}
        </NativeSelect>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Quitar ${p.nombre}`}
          className="text-destructive hover:bg-destructive/10"
          disabled={pendiente}
          onClick={async () => {
            if (await confirmar(`¿Quitar "${p.nombre}" del panel?`, { accion: "Quitar", texto: "El prototipo publicado no se borra: eso se hace en el repo de demos." }))
              startTransition(() => eliminarPrototipo(p.id));
          }}
        >
          <Trash2 />
        </Button>
        {ventana}
      </div>
    </li>
  );
}

export function ListaPrototipos({ prototipos, propuestas }: { prototipos: Prototipo[]; propuestas: PropuestaCorta[] }) {
  return (
    <div className="grid gap-4">
      {prototipos.length ? (
        <ul className="grid gap-3">
          {prototipos.map((p) => (
            <Fila key={p.id} p={p} />
          ))}
        </ul>
      ) : (
        <p className="rounded-[1.25rem] border border-dashed p-6 text-center text-sm text-muted-foreground">Todavía no hay prototipos.</p>
      )}
      <Registrar propuestas={propuestas} />
    </div>
  );
}
