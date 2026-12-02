"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { ALLY_CONTACTS } from "@/lib/allies/config";
import {
  BRIEF_QUESTIONS,
  BRIEF_SECTIONS,
  briefAsText,
  checkBrief,
  isAnswered,
  type BriefAnswers,
  type BriefQuestion,
} from "@/lib/brief/questions";
import { submitBrief } from "./actions";

const DRAFT_KEY = "gce-brief-draft-v1";

const field =
  "w-full border-2 border-gce-canvas/25 bg-gce-structure-soft px-4 py-3 text-base text-bone placeholder:text-bone/40 focus:border-gce-accent focus:outline-none";

const emptyAnswers = (): BriefAnswers =>
  Object.fromEntries(
    BRIEF_QUESTIONS.map((q) => [q.id, q.type === "check" ? [] : ""]),
  );

const subscribeNoop = () => () => {};

function readDraft(): BriefAnswers {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) return { ...emptyAnswers(), ...JSON.parse(raw) };
  } catch {}
  return emptyAnswers();
}

/**
 * El borrador vive en localStorage, que no existe en el servidor: el form
 * se monta recién en el cliente (así arranca ya con el borrador restaurado,
 * sin setState en un efecto ni desajuste de hidratación).
 */
export function BriefForm() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  return mounted ? <BriefFormInner initial={readDraft()} /> : null;
}

function BriefFormInner({ initial }: { initial: BriefAnswers }) {
  const [answers, setAnswers] = useState<BriefAnswers>(initial);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [hp, setHp] = useState("");
  const [isPending, startTransition] = useTransition();

  // Borrador local: se guarda en cada cambio.
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
    } catch {}
  }, [answers]);

  const set = (id: string, v: string | string[]) =>
    setAnswers((a) => ({ ...a, [id]: v }));

  const answered = BRIEF_QUESTIONS.filter((q) => isAnswered(answers[q.id])).length;
  const total = BRIEF_QUESTIONS.length;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const checked = checkBrief(answers);
    if (!checked.ok) {
      setInvalid(checked.questionIds);
      setStatus("Faltan algunas respuestas marcadas.");
      const node = document.getElementById(`q-${checked.questionIds[0]}`);
      node?.scrollIntoView({ behavior: "smooth", block: "center" });
      node?.querySelector<HTMLElement>("input,textarea")?.focus({ preventScroll: true });
      return;
    }
    setInvalid([]);
    setStatus("Enviando…");
    startTransition(async () => {
      let res: Awaited<ReturnType<typeof submitBrief>> | null = null;
      try {
        res = await submitBrief({ answers: checked.answers, hp });
      } catch {}
      if (res?.ok) {
        setStatus("Brief enviado.");
        setDone(true);
        setFallback(false);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
        requestAnimationFrame(() =>
          document.getElementById("brief-done")?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } else {
        setStatus(res?.error ?? "No se pudo enviar.");
        setFallback(true);
        requestAnimationFrame(() =>
          document.getElementById("brief-fallback")?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
    });
  }

  async function copyAnswers() {
    try {
      await navigator.clipboard.writeText(briefAsText(answers));
      setStatus("Respuestas copiadas.");
    } catch {
      setStatus("No se pudo copiar. Seleccione el texto manualmente.");
    }
  }

  return (
    <>
      <form
        id="brief"
        onSubmit={onSubmit}
        noValidate
        className="mx-auto max-w-3xl px-5"
      >
        {BRIEF_SECTIONS.map((s) => (
          <section
            key={s.n}
            aria-labelledby={`h-${s.n}`}
            className="grid gap-x-8 gap-y-2 border-t-2 border-gce-concrete/15 py-11 sm:grid-cols-[96px_minmax(0,1fr)]"
          >
            <div aria-hidden className="display text-5xl text-gce-accent sm:text-6xl">
              {s.n}
            </div>
            <div className="grid min-w-0 gap-7">
              <h2 id={`h-${s.n}`} className="display text-3xl text-bone">
                {s.title}
              </h2>
              <div className="grid gap-7 sm:grid-cols-2">
                {s.q.map((q) => (
                  <Question
                    key={q.id}
                    q={q}
                    value={answers[q.id]}
                    onChange={(v) => set(q.id, v)}
                    invalid={invalid.includes(q.id)}
                  />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Honeypot: invisible para personas, tentador para bots. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            No llenar este campo
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
            />
          </label>
        </div>

        {done && (
          <div
            id="brief-done"
            className="gce-badge mt-8 grid gap-3 border-2 border-gce-accent p-6"
          >
            <div className="display text-3xl text-gce-accent">Brief recibido</div>
            <p className="text-bone/80">
              Gracias. Revisaremos sus respuestas y le contactaremos con una
              propuesta.
            </p>
          </div>
        )}

        {fallback && (
          <div
            id="brief-fallback"
            className="gce-badge mt-8 grid gap-4 border-2 border-gce-accent p-6"
          >
            <div className="display text-3xl text-gce-accent">
              Envíenos sus respuestas
            </div>
            <p className="text-bone/80">
              No pudimos guardar el brief desde esta vista. Copie sus respuestas
              y envíelas por WhatsApp a cualquiera de estos contactos:
            </p>
            <ul className="grid gap-1 text-sm text-bone/80">
              {ALLY_CONTACTS.filter((c) => c.phone).map((c) => (
                <li key={c.phone}>
                  <a
                    className="text-gce-accent hover:underline"
                    href={`https://wa.me/${c.phone}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <strong>{c.name}</strong>
                  </a>{" "}
                  · {c.role} · +{c.phone}
                </li>
              ))}
            </ul>
            <div>
              <button
                type="button"
                onClick={copyAnswers}
                className="border-2 border-gce-concrete px-5 py-2.5 text-sm text-bone hover:border-gce-accent"
              >
                Copiar respuestas
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-gce-concrete/15 bg-gce-structure/95 px-5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] pt-3.5 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4">
          <div className="grid min-w-[180px] flex-1 gap-1.5">
            <span className="eyebrow text-bone/60">
              {answered} de {total} preguntas respondidas
            </span>
            <div className="h-[3px] bg-gce-concrete/30">
              <div
                className="h-[3px] bg-gce-accent transition-[width] duration-300"
                style={{ width: `${(100 * answered) / total}%` }}
              />
            </div>
          </div>
          <span role="status" className="text-sm text-bone/60">
            {status}
          </span>
          <button
            type="submit"
            form="brief"
            disabled={isPending}
            className="gce-badge-filled display px-7 py-3.5 text-xl tracking-wide transition hover:bg-gce-canvas disabled:opacity-60"
          >
            {isPending ? "Enviando…" : "Enviar brief"}
          </button>
        </div>
      </div>
    </>
  );
}

function Question({
  q,
  value,
  onChange,
  invalid,
}: {
  q: BriefQuestion;
  value: string | string[];
  onChange: (v: string | string[]) => void;
  invalid: boolean;
}) {
  const wide = !q.half;
  const wrapCls = `grid min-w-0 content-start gap-2.5 ${wide ? "sm:col-span-2" : ""}`;
  const req = q.req ? (
    <span aria-hidden className="ml-1 text-gce-accent">
      *
    </span>
  ) : null;
  const hint = q.hint ? <div className="text-sm text-bone/50">{q.hint}</div> : null;
  const err = invalid ? (
    <div role="alert" className="justify-self-start bg-gce-depth px-2.5 py-1.5 text-sm text-bone">
      {q.type === "email"
        ? "Escriba un correo válido."
        : "Esta pregunta es necesaria para preparar la propuesta."}
    </div>
  ) : null;

  if (q.type === "radio" || q.type === "check") {
    const selected = Array.isArray(value) ? value : [value];
    return (
      <div id={`q-${q.id}`} className={wrapCls}>
        <fieldset className="m-0 grid min-w-0 gap-2.5 border-0 p-0">
          <legend className="mb-2.5 p-0 font-bold">
            {q.label}
            {req}
          </legend>
          {hint}
          <div className="flex flex-wrap gap-2.5">
            {q.opts?.map((o) => {
              const on = selected.includes(o);
              return (
                <label key={o} className="relative">
                  <input
                    type={q.type === "radio" ? "radio" : "checkbox"}
                    name={q.id}
                    value={o}
                    checked={on}
                    onChange={() =>
                      q.type === "radio"
                        ? onChange(o)
                        : onChange(on ? selected.filter((s) => s !== o) : [...selected, o])
                    }
                    className="peer absolute inset-0 m-0 cursor-pointer opacity-0"
                  />
                  <span className="block cursor-pointer border-2 border-gce-canvas/25 px-4 py-2.5 text-[15px] leading-snug transition peer-checked:border-gce-accent peer-checked:bg-gce-accent peer-checked:text-gce-structure peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gce-canvas hover:border-gce-concrete">
                    {o}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {err}
      </div>
    );
  }

  const id = `f-${q.id}`;
  return (
    <div id={`q-${q.id}`} className={wrapCls}>
      <label htmlFor={id} className="font-bold">
        {q.label}
        {req}
      </label>
      {hint}
      {q.type === "area" ? (
        <textarea
          id={id}
          name={q.id}
          rows={4}
          maxLength={4000}
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          aria-required={q.req || undefined}
          className={`${field} min-h-[120px] resize-y`}
        />
      ) : (
        <input
          id={id}
          name={q.id}
          type={q.type}
          maxLength={400}
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={q.auto}
          aria-required={q.req || undefined}
          className={field}
        />
      )}
      {err}
    </div>
  );
}
