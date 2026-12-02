/**
 * Premios y reconocimientos que se muestran al final de /trabajos (Colaboraciones).
 * Viven en código porque `exhibitions.type` solo admite exhibition/collaboration/press
 * (check constraint). Para agregar uno: sumar un objeto aquí y desplegar.
 */
export type Award = {
  year: number;
  title: string;
  es: string;
  en: string;
};

export const AWARDS: Award[] = [
  {
    year: 2024,
    title: "Premios Occamys",
    es: "Ganador a Mejor Artista Plástico / Contemporáneo del año.",
    en: "Winner of Best Visual / Contemporary Artist of the Year.",
  },
];
