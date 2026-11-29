import { ArrowUpRight, Smartphone } from "lucide-react";

/** Link al prototipo dentro de la propuesta (revisión y página del cliente). */
export function TarjetaPrototipo({ prototipo }: { prototipo: { nombre: string; url: string } }) {
  return (
    <section aria-labelledby="t-prototipo" className="relative overflow-hidden rounded-[1.5rem] bg-ergon-navy p-6 text-white shadow-md">
      <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-ergon-sky/25 blur-3xl" aria-hidden />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-ergon-sky">
            <Smartphone className="size-5" aria-hidden />
          </span>
          <div>
            <h2 id="t-prototipo" className="text-sm font-black uppercase tracking-wide text-ergon-sky">
              Pruébalo funcionando
            </h2>
            <p className="mt-1 font-bold">Preparamos un prototipo de {prototipo.nombre}.</p>
            <p className="text-sm text-white/75">Ábrelo en tu celular: así lo verían tus clientes y así lo usarías tú.</p>
          </div>
        </div>
        <a
          href={prototipo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ergon-navy hover:bg-white/90"
        >
          Abrir prototipo <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
