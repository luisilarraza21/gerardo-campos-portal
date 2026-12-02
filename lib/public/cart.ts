"use client";

/**
 * Carrito client-side simple — localStorage + useSyncExternalStore.
 * Sin Zustand para no sumar deps. Una obra única por entrada.
 */
import { useCallback, useSyncExternalStore } from "react";

export type CartItem = {
  artistSlug: string;
  workId: string;
  workSlug: string;
  title: string;
  priceUsd: number;
  imageUrl: string | null;
};

const KEY = "innova_cart_v1";
type Listener = () => void;
const listeners = new Set<Listener>();

function readRaw(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

// Snapshot estable (misma referencia mientras el contenido no cambia).
// useSyncExternalStore necesita esto para no caer en loops.
let cachedSnapshot: CartItem[] = [];
let lastSerialized = "[]";

function getSnapshot(): CartItem[] {
  const current = readRaw();
  const serialized = JSON.stringify(current);
  if (serialized !== lastSerialized) {
    cachedSnapshot = current;
    lastSerialized = serialized;
  }
  return cachedSnapshot;
}

const SERVER_SNAPSHOT: CartItem[] = [];
function getServerSnapshot(): CartItem[] {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function write(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  cachedSnapshot = items;
  lastSerialized = JSON.stringify(items);
  listeners.forEach((l) => l());
}

export function useCart() {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const add = useCallback((item: CartItem) => {
    const current = readRaw();
    if (current.some((c) => c.workId === item.workId)) return;
    write([...current, item]);
  }, []);

  const remove = useCallback((workId: string) => {
    write(readRaw().filter((c) => c.workId !== workId));
  }, []);

  const clear = useCallback(() => write([]), []);

  const total = items.reduce((sum, i) => sum + i.priceUsd, 0);

  return { items, add, remove, clear, total };
}
