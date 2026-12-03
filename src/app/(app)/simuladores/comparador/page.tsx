import type { Metadata } from "next";
import { Comparator } from "@/components/sim/comparator";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Comparador de tamanhos" };

export default function Page() {
  return <ToolPage slug="comparador"><Comparator /></ToolPage>;
}
