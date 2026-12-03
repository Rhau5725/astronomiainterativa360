"use client";

import { useEffect } from "react";
import { saveVisit } from "@/lib/progress";

/** Registra a visita só quando a página é de fato aberta. */
export function RecordVisit({ slug }: { slug: string }) {
  useEffect(() => saveVisit(slug), [slug]);
  return null;
}
