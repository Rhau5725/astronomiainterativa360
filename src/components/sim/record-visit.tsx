"use client";

import { useEffect, useRef } from "react";
import { recordVisit } from "@/app/(app)/simuladores/actions";

/** Registra a visita só quando a página é de fato aberta (não no pré-carregamento de links). */
export function RecordVisit({ slug }: { slug: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    recordVisit(slug).catch(() => { /* o registro nunca deve travar o simulador */ });
  }, [slug]);
  return null;
}
