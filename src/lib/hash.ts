"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

/** Item selecionado guardado no endereço (#id), para os favoritos abrirem direto. */
export function useHash() {
  const hash = useSyncExternalStore(subscribe, () => decodeURIComponent(location.hash.slice(1)), () => "");
  const set = (value: string) => {
    history.replaceState(null, "", `#${value}`);
    window.dispatchEvent(new Event("hashchange"));
  };
  return [hash, set] as const;
}
