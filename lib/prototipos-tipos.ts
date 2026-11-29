// Prototipos: la demo con la cara de un prospecto (ergon-demos.vercel.app/p/<slug>).

export const GIROS_PROTOTIPO = {
  barberia: "Barbería",
  restaurante: "Restaurante",
  consultorio: "Consultorio",
  gimnasio: "Gimnasio",
  tienda: "Tienda",
  escuela: "Escuela",
  distribuidora: "Distribuidora",
  manufactura: "Manufactura",
  constructora: "Constructora",
} as const;
export type GiroPrototipo = keyof typeof GIROS_PROTOTIPO;

export const ESTADOS_PROTOTIPO = { activo: "Activo", firmado: "Firmado", archivado: "Archivado" } as const;
export type EstadoPrototipo = keyof typeof ESTADOS_PROTOTIPO;

/** Dirección base de los prototipos. */
export const BASE_PROTOTIPOS = "https://ergon-demos.vercel.app/p/";

export type Prototipo = {
  id: string;
  slug: string;
  nombre: string;
  cliente: string;
  giro: GiroPrototipo;
  url: string;
  propuesta_id: string | null;
  estado: EstadoPrototipo;
  notas: string | null;
  creado_en: string;
  /** Folio de la propuesta ligada (si hay). */
  folio?: string | null;
};

export const COLUMNAS_PROTOTIPO = "id, slug, nombre, cliente, giro, url, propuesta_id, estado, notas, creado_en";
