import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import { obtenerUsuario } from "@/lib/auth";
import { obtenerServicios } from "@/lib/catalogo";
import { obtenerDemos } from "@/lib/demos";
import { Titulo } from "@/components/panel/titulo";
import { Button } from "@/components/ui/button";
import { Segmentos } from "@/components/ui/segmentos";
import { ExploradorCatalogo } from "@/components/catalogo/explorador";
import { BentoDemos } from "@/components/demos/bento";
import { ListaPrototipos } from "@/components/prototipos/lista-prototipos";
import { obtenerPrototipos } from "@/lib/prototipos";
import { obtenerPropuestas } from "@/lib/propuestas";

export const metadata: Metadata = { title: "Catálogo" };

/** Catálogo de servicios, la demo que se le enseña al cliente y los prototipos de cada prospecto. */
export default async function CatalogoPage({ searchParams }: PageProps<"/catalogo">) {
  await obtenerUsuario();
  const v = (await searchParams).vista;
  const vista = v === "demos" ? "demos" : v === "prototipos" ? "prototipos" : "servicios";
  return (
    <>
      <Titulo
        accion={
          vista === "servicios" ? (
            <Button asChild>
              <Link href="/catalogo/nuevo">
                <Plus /> Servicio
              </Link>
            </Button>
          ) : vista === "prototipos" ? null : (
            <Button asChild variant="outline">
              <Link href="/ajustes/demos">
                <Settings /> Editar demo
              </Link>
            </Button>
          )
        }
      >
        Catálogo
      </Titulo>
      <Segmentos
        etiqueta="Secciones del catálogo"
        activo={vista}
        className="mb-5"
        opciones={[
          { valor: "servicios", etiqueta: "Servicios", href: "/catalogo" },
          { valor: "demos", etiqueta: "Demo", href: "/catalogo?vista=demos" },
          { valor: "prototipos", etiqueta: "Prototipos", href: "/catalogo?vista=prototipos" },
        ]}
      />
      {vista === "servicios" ? <Servicios /> : vista === "demos" ? <Demos /> : <Prototipos />}
    </>
  );
}

async function Servicios() {
  const servicios = await obtenerServicios();
  return <ExploradorCatalogo servicios={servicios} />;
}

async function Prototipos() {
  const [prototipos, propuestas] = await Promise.all([obtenerPrototipos(), obtenerPropuestas({ estado: "", archivadas: false })]);
  return (
    <ListaPrototipos
      prototipos={prototipos}
      propuestas={propuestas.map((p) => ({ id: p.id, folio: p.folio, prospecto_nombre: p.prospecto_nombre }))}
    />
  );
}

async function Demos() {
  const demos = await obtenerDemos({ soloActivas: true });
  const url = demos.find((d) => d.url)?.url ?? null;
  return (
    <>
      <BentoDemos url={url} />
      {url ? null : (
        <p className="mt-4 text-sm text-muted-foreground">
          La demo todavía no tiene link. Cuando esté lista, agrégalo en{" "}
          <Link href="/ajustes/demos" className="font-bold text-primary hover:underline">
            Ajustes → Demos
          </Link>
          .
        </p>
      )}
      <p className="mt-4 text-xs text-muted-foreground">Cada demo tiene su propio acceso: este panel no comparte la sesión.</p>
    </>
  );
}
