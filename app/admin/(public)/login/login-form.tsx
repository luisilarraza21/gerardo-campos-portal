"use client";

import { useState, useTransition } from "react";
import { signInWithPassword } from "./actions";

export function LoginForm({ nextUrl }: { nextUrl: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const result = await signInWithPassword(formData);
          if (result?.error) setError(result.error);
        });
      }}
      className="space-y-3"
    >
      <input type="hidden" name="next" value={nextUrl} />
      <label className="block">
        <span className="text-xs text-neutral-600">Tu email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          placeholder="tu@correo.com"
        />
      </label>
      <label className="block">
        <span className="text-xs text-neutral-600">Contraseña</span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900"
          placeholder="••••••••"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {isPending ? "Entrando..." : "Entrar"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
