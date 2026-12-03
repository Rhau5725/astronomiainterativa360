"use client";

import { Heart } from "lucide-react";
import { FAVORITES, parseList, toggleFavorite, useRaw } from "@/lib/store";
import { cn } from "@/lib/utils";

export function FavoriteButton({ id, name }: { id: string; name: string }) {
  const on = parseList(useRaw(FAVORITES)).includes(id);
  return (
    <button type="button" aria-pressed={on} onClick={() => toggleFavorite(id)}
      aria-label={`${on ? "Remover dos favoritos" : "Favoritar"}: ${name}`}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-line px-3 text-sm text-muted hover:text-text">
      <Heart className={cn("size-4", on && "fill-primary-2 text-primary-2")} aria-hidden />
      {on ? "Favorito" : "Favoritar"}
    </button>
  );
}
