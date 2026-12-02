/**
 * Brief estratégico (REF GCE-BRIEF-01) — definición única de secciones y
 * preguntas. La usan el formulario (cliente), la validación (server action)
 * y el admin, así que el servidor nunca confía en lo que mande el navegador.
 */

export type BriefQuestion = {
  id: string;
  label: string;
  type: "text" | "email" | "tel" | "date" | "area" | "radio" | "check";
  req?: boolean;
  half?: boolean;
  hint?: string;
  auto?: string;
  opts?: readonly string[];
};

export type BriefSection = {
  n: string;
  title: string;
  q: readonly BriefQuestion[];
};

export const BRIEF_SECTIONS: readonly BriefSection[] = [
  {
    n: "01",
    title: "Sus datos",
    q: [
      { id: "nombre", label: "Nombre y apellido", type: "text", req: true, half: true, auto: "name" },
      { id: "cargo", label: "Cargo", type: "text", half: true, auto: "organization-title" },
      { id: "marca", label: "Empresa o marca", type: "text", req: true, half: true, auto: "organization" },
      { id: "email", label: "Correo electrónico", type: "email", req: true, half: true, auto: "email" },
      { id: "telefono", label: "WhatsApp / teléfono", type: "tel", half: true, auto: "tel" },
      { id: "web", label: "Sitio web o Instagram actual", type: "text", half: true, hint: "Si aún no tiene, déjelo en blanco." },
    ],
  },
  {
    n: "02",
    title: "El ADN de su marca",
    q: [
      { id: "adn", label: "¿Qué hace su negocio, por qué existe y qué lo hace distinto de cualquier otra opción en su mercado?", type: "area", req: true },
      { id: "vision", label: "¿Qué historia le gustaría que su marca contara dentro de cinco años?", type: "area" },
      { id: "valores", label: "Tres valores que su marca nunca debería traicionar.", type: "text" },
    ],
  },
  {
    n: "03",
    title: "Su público",
    q: [
      { id: "publico", label: "¿Quién es su cliente ideal? Edad, estilo de vida, poder adquisitivo y valores.", type: "area", req: true },
      { id: "emocion", label: "Al ver su marca por primera vez, ¿qué tres palabras debería sentir?", type: "text", hint: "Por ejemplo: exclusividad, confianza, audacia, calma, pertenencia." },
      { id: "competencia", label: "¿Quiénes son sus principales competidores?", type: "area" },
    ],
  },
  {
    n: "04",
    title: "Referentes estéticos",
    q: [
      { id: "referentes", label: "De tres a cinco marcas, artistas, espacios o piezas cuya estética admire, y qué le atrae de cada una.", type: "area", hint: "De cualquier industria. Puede pegar enlaces." },
      { id: "antireferente", label: "Una marca o estética a la que no quiere parecerse, y por qué.", type: "area" },
      { id: "identidad_actual", label: "¿Su marca ya tiene una identidad visual?", type: "radio", opts: ["No, partimos de cero", "Sí, pero queremos renovarla por completo", "Sí, y queremos conservar algunos elementos"] },
      { id: "conservar", label: "Si quiere conservar elementos, ¿cuáles?", type: "text" },
    ],
  },
  {
    n: "05",
    title: "Necesidades digitales",
    q: [
      { id: "digital", label: "¿Qué papel debe cumplir su presencia digital?", type: "radio", opts: ["Aún no necesito sitio web; bastan las redes sociales", "Una landing page enfocada en una sola acción", "Un sitio completo de varias secciones"] },
      { id: "funciones", label: "¿Qué debe poder hacer su sitio? Marque todo lo que aplique.", type: "check", opts: ["Tienda en línea", "Reservas o citas", "Portafolio o catálogo", "Blog o noticias", "Varios idiomas", "Formulario de contacto"] },
      { id: "redes", label: "¿Necesita contenido para redes sociales con una dirección visual definida?", type: "radio", opts: ["Sí", "No", "Aún no lo sé"] },
      { id: "dominio", label: "¿Ya tiene dominio y hosting?", type: "radio", opts: ["Sí, ambos", "Solo dominio", "No"] },
    ],
  },
  {
    n: "06",
    title: "Necesidades físicas y espaciales",
    q: [
      { id: "fisico", label: "¿Su marca vive también en el mundo físico? Marque todo lo que aplique.", type: "check", opts: ["Empaques o etiquetas de producto", "Papelería e impresos", "Stand para ferias o eventos", "Mobiliario, punto de venta o vitrina", "Renders 3D, animación o mascota de marca", "Evento de lanzamiento o experiencia inmersiva"] },
      { id: "fisico_detalle", label: "Si ya los conoce, describa cantidades, medidas o materiales.", type: "area" },
    ],
  },
  {
    n: "07",
    title: "Plazos",
    q: [
      { id: "fecha_clave", label: "¿Hay una fecha clave para el proyecto?", type: "date", half: true, hint: "Un lanzamiento, una feria, una apertura." },
      { id: "fecha_motivo", label: "¿Qué ocurre en esa fecha?", type: "text", half: true },
      { id: "plazo", label: "¿Cuál es su plazo ideal y cuál el límite absoluto?", type: "text" },
    ],
  },
  {
    n: "08",
    title: "Etapa actual",
    q: [
      { id: "etapa", label: "¿En qué punto se encuentra hoy?", type: "radio", req: true, opts: ["Idea en validación, sin marca todavía", "Negocio en marcha que necesita profesionalizar su imagen", "Marca establecida que busca un rebranding", "Lanzamiento de una nueva marca, línea o producto"] },
    ],
  },
  {
    n: "09",
    title: "Rango de inversión",
    q: [
      { id: "inversion", label: "Para diseñar una propuesta realista, ¿qué rango de inversión contempla?", type: "radio", req: true, opts: ["$600 – $1,200 USD", "$1,500 – $3,000 USD", "$4,500 – $8,000 USD", "Más de $8,000 USD, o prefiero una cotización a medida"] },
    ],
  },
  {
    n: "10",
    title: "Para cerrar",
    q: [
      { id: "decisor", label: "¿Quién más participa en las decisiones sobre la marca?", type: "text" },
      { id: "extra", label: "¿Algo más que debamos saber?", type: "area" },
      { id: "origen", label: "¿Cómo conoció a Gerardo Campos Estudio?", type: "text" },
    ],
  },
];

export const BRIEF_QUESTIONS: readonly BriefQuestion[] = BRIEF_SECTIONS.flatMap(
  (s) => s.q,
);

export type BriefAnswers = Record<string, string | string[]>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (v: string) => EMAIL_RE.test(v);

export const isAnswered = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v.length > 0 : !!v;

/**
 * Valida respuestas contra la definición. Devuelve las respuestas ya
 * saneadas (solo ids conocidos, opciones existentes, largos acotados) o los
 * ids de todas las preguntas inválidas. Se usa en el cliente (UX) y en el
 * servidor (la validación que cuenta).
 */
export function checkBrief(
  raw: Record<string, unknown>,
): { ok: true; answers: BriefAnswers } | { ok: false; questionIds: string[] } {
  const answers: BriefAnswers = {};
  const bad: string[] = [];
  for (const q of BRIEF_QUESTIONS) {
    const v = raw[q.id];
    let invalid = false;
    if (q.type === "check") {
      const arr = Array.isArray(v) ? v.map(String) : [];
      if (arr.some((o) => !q.opts?.includes(o))) invalid = true;
      answers[q.id] = arr;
    } else if (q.type === "radio") {
      const s = typeof v === "string" ? v : "";
      if (s && !q.opts?.includes(s)) invalid = true;
      answers[q.id] = s;
    } else {
      const s = (typeof v === "string" ? v : "").trim();
      if (s.length > (q.type === "area" ? 4000 : 400)) invalid = true;
      if (q.type === "email" && s && !isEmail(s)) invalid = true;
      answers[q.id] = s;
    }
    if (q.req && !isAnswered(answers[q.id])) invalid = true;
    if (invalid) bad.push(q.id);
  }
  return bad.length ? { ok: false, questionIds: bad } : { ok: true, answers };
}

/** Texto plano del brief (email al estudio, copiar al portapapeles). */
export function briefAsText(answers: BriefAnswers): string {
  const lines = ["BRIEF ESTRATÉGICO · GERARDO CAMPOS ESTUDIO", ""];
  for (const s of BRIEF_SECTIONS) {
    lines.push(`${s.n} ${s.title.toUpperCase()}`);
    for (const q of s.q) {
      const v = answers[q.id];
      lines.push(`${q.label}\n${(Array.isArray(v) ? v.join(", ") : v) || "—"}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
