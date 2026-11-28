"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import * as m from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { CalendarDays, Check, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fechaRelativa, hoyISO } from "@/lib/fechas";
import type { Anotacion } from "@/lib/inicio";
import { anotarPendiente, borrarAnotacion, limpiarHechas, marcarAnotacion } from "@/app/(panel)/inicio/acciones";
import { DatePicker } from "@/components/ui/date-picker";
import { Iniciales } from "@/components/panel/usuario";
import { toast } from "@/components/avisos/toast";

type Cambio =
  | { tipo: "agregar"; nota: Anotacion }
  | { tipo: "marcar"; id: string; hecho: boolean }
  | { tipo: "borrar"; id: string }
  | { tipo: "limpiar" };

/** Pendientes rápidos que no son tareas ni proyectos: se escriben y se palomean. */
export function Anotaciones({ notas, yo }: { notas: Anotacion[]; yo: { nombre: string; color: string } }) {
  const [lista, aplicar] = useOptimistic(notas, (actual: Anotacion[], c: Cambio) => {
    if (c.tipo === "agregar") return [c.nota, ...actual];
    if (c.tipo === "marcar") return actual.map((n) => (n.id === c.id ? { ...n, hecho: c.hecho } : n));
    if (c.tipo === "borrar") return actual.filter((n) => n.id !== c.id);
    return actual.filter((n) => !n.hecho);
  });
  const [, startTransition] = useTransition();
  const [texto, setTexto] = useState("");
  const [fecha, setFecha] = useState("");
  const [conFecha, setConFecha] = useState(false);
  const [verHechas, setVerHechas] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const hoy = hoyISO();

  const pendientes = lista.filter((n) => !n.hecho);
  const hechas = lista.filter((n) => n.hecho);

  const agregar = () => {
    const t = texto.trim();
    if (!t) return;
    const f = conFecha && fecha ? fecha : null;
    setTexto("");
    setFecha("");
    setConFecha(false);
    startTransition(async () => {
      aplicar({ tipo: "agregar", nota: { id: `tmp-${Date.now()}`, texto: t, fecha: f, hecho: false, autor: yo } });
      const r = await anotarPendiente(t, f);
      if (!r.ok) toast.error("No se pudo anotar");
    });
    input.current?.focus();
  };

  const marcar = (n: Anotacion) =>
    startTransition(async () => {
      aplicar({ tipo: "marcar", id: n.id, hecho: !n.hecho });
      const r = await marcarAnotacion(n.id, !n.hecho);
      if (!r.ok) toast.error("No se pudo actualizar");
    });

  const borrar = (n: Anotacion) =>
    startTransition(async () => {
      aplicar({ tipo: "borrar", id: n.id });
      const r = await borrarAnotacion(n.id);
      if (!r.ok) toast.error("No se pudo borrar");
    });

  const fila = (n: Anotacion) => {
    const vencida = !n.hecho && n.fecha && n.fecha < hoy;
    return (
      <m.li
        key={n.id}
        layout
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.18 }}
        className="group flex items-start gap-3 border-t border-ergon-navy/[0.08] py-2.5 first:border-t-0"
      >
        <button
          type="button"
          onClick={() => marcar(n)}
          aria-label={n.hecho ? `Marcar "${n.texto}" como pendiente` : `Marcar "${n.texto}" como hecho`}
          aria-pressed={n.hecho}
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-colors",
            n.hecho ? "border-ergon-sky bg-ergon-sky text-white" : "border-ergon-navy/25 hover:border-ergon-sky",
          )}
        >
          {n.hecho ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
        </button>
        <span className="min-w-0 flex-1">
          <span className={cn("tachado block break-words text-sm text-ergon-navy", n.hecho && "tachado-activo text-muted-foreground")}>{n.texto}</span>
          {n.fecha || n.autor ? (
            <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              {n.fecha ? (
                <span className={cn("flex items-center gap-1", vencida && "font-semibold text-error")}>
                  <CalendarDays className="size-3" aria-hidden /> {fechaRelativa(n.fecha, hoy)}
                </span>
              ) : null}
              {n.autor ? <span>{n.autor.nombre.split(" ")[0]}</span> : null}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          onClick={() => borrar(n)}
          aria-label={`Borrar "${n.texto}"`}
          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground opacity-60 transition hover:bg-error/10 hover:text-error group-hover:opacity-100 md:opacity-0"
        >
          <Trash2 className="size-3.5" aria-hidden />
        </button>
      </m.li>
    );
  };

  return (
    <section className="rounded-[1.1rem] bg-card p-4 shadow-sm md:p-5" aria-labelledby="anotaciones">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="anotaciones" className="text-sm font-semibold text-ergon-navy">
          Anotaciones
        </h2>
        {pendientes.length ? (
          <span className="rounded-full bg-ergon-navy/[0.07] px-2 py-0.5 text-xs font-semibold tabular-nums text-ergon-navy">{pendientes.length}</span>
        ) : null}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          agregar();
        }}
        className="mb-2"
      >
        <div className="flex items-center gap-2 rounded-xl border border-input bg-card px-3 focus-within:border-ergon-blue focus-within:ring-4 focus-within:ring-ergon-blue/15">
          <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={input}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={500}
            placeholder="Anotar un pendiente…"
            aria-label="Anotar un pendiente"
            className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:h-10 md:text-sm"
          />
          <button
            type="button"
            onClick={() => setConFecha((v) => !v)}
            aria-pressed={conFecha}
            aria-label="Agregar fecha"
            title="Agregar fecha"
            className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-colors", conFecha ? "bg-ergon-sky/15 text-ergon-sky" : "text-muted-foreground hover:bg-ergon-navy/[0.06]")}
          >
            <CalendarDays className="size-4" aria-hidden />
          </button>
          {texto.trim() ? (
            <button type="submit" className="rounded-full bg-ergon-blue px-3 py-1 text-xs font-bold text-white">
              Anotar
            </button>
          ) : null}
        </div>
        {conFecha ? (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1">
              <DatePicker id="fecha-anotacion" name="fecha" valor={fecha} onCambio={setFecha} placeholder="¿Para cuándo?" opcional />
            </div>
            <button type="button" onClick={() => { setConFecha(false); setFecha(""); }} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-ergon-navy/[0.06]" aria-label="Quitar fecha">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </form>

      {pendientes.length ? (
        <ul>
          <AnimatePresence initial={false}>{pendientes.map(fila)}</AnimatePresence>
        </ul>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">Sin anotaciones. Escribe arriba y presiona Enter.</p>
      )}

      {hechas.length ? (
        <div className="mt-2 border-t border-ergon-navy/[0.08] pt-2">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setVerHechas((v) => !v)} className="text-xs font-semibold text-muted-foreground hover:text-ergon-navy" aria-expanded={verHechas}>
              {verHechas ? "Ocultar" : "Ver"} hechas ({hechas.length})
            </button>
            <button
              type="button"
              onClick={() =>
                startTransition(async () => {
                  aplicar({ tipo: "limpiar" });
                  await limpiarHechas();
                })
              }
              className="text-xs font-semibold text-muted-foreground hover:text-error"
            >
              Limpiar hechas
            </button>
          </div>
          {verHechas ? (
            <ul className="mt-1">
              <AnimatePresence initial={false}>{hechas.map(fila)}</AnimatePresence>
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
