"use client";

import { useSyncExternalStore } from "react";

// Armazenamento só neste aparelho; se o navegador bloquear, o site continua funcionando.
const EVENT = "ai360-store";
export const FAVORITES = "ai360-favoritos";
export const MARKS = "ai360-marcos";

export function parseList(raw: string | null): string[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(data) ? data.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function write(key: string, list: string[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { return; }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener(EVENT, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(EVENT, notify); };
};

export const useRaw = (key: string) => useSyncExternalStore(subscribe, () => read(key), () => null);

export function toggleFavorite(id: string) {
  const list = parseList(read(FAVORITES));
  write(FAVORITES, list.includes(id) ? list.filter((v) => v !== id) : [...list, id]);
}

/** Registra uma ação real do usuário, usada nas conquistas. */
export function mark(id: string) {
  const list = parseList(read(MARKS));
  if (!list.includes(id)) write(MARKS, [...list, id]);
}
