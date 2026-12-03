"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { body } from "@/lib/astro/compare";
import { GALAXIES } from "@/lib/astro/galaxies";
import { CONSTELLATIONS } from "@/lib/astro/sky";
import { TOOLS } from "@/lib/catalog";
import { FAVORITES, parseList, useRaw } from "@/lib/store";
import { EmptyState } from "./empty-state";
import { FavoriteButton } from "./favorite-button";

type Item = { id: string; name: string; href: string; group: string };

function resolve(id: string): Item | null {
  const [kind, key] = id.split(":");
  if (kind === "tool") {
    const t = TOOLS.find((v) => v.slug === key);
    return t ? { id, name: t.name, href: `/${t.section}/${t.slug}`, group: "Ferramentas" } : null;
  }
  if (kind === "const") {
    const c = CONSTELLATIONS.find((v) => v.id === key);
    return c ? { id, name: c.name, href: `/exploracao/constelacoes#${key}`, group: "Constelações" } : null;
  }
  if (kind === "gal") {
    const g = GALAXIES.find((v) => v.id === key);
    return g ? { id, name: g.name, href: `/exploracao/galaxias#${key}`, group: "Galáxias" } : null;
  }
  const item = kind === "obj" ? body(key) : undefined;
  return item ? { id, name: item.name, href: "/simuladores/comparador", group: "Objetos celestes" } : null;
}

export function Favorites() {
  const items = parseList(useRaw(FAVORITES)).map(resolve).filter((v): v is Item => v !== null);
  if (!items.length) {
    return <EmptyState icon={Heart} title="Nada salvo ainda">Toque em “Favoritar” em uma ferramenta, constelação, galáxia ou objeto do comparador.</EmptyState>;
  }
  return (
    <div className="space-y-6">
      {[...new Set(items.map((i) => i.group))].map((group) => (
        <section key={group}>
          <h2 className="mb-2 text-lg font-semibold">{group}</h2>
          <ul className="space-y-2">
            {items.filter((i) => i.group === group).map((item) => (
              <li key={item.id}>
                <Card className="flex items-center justify-between gap-3 p-3">
                  <Link href={item.href} className="flex min-h-11 flex-1 items-center font-semibold">{item.name}</Link>
                  <FavoriteButton id={item.id} name={item.name} />
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
