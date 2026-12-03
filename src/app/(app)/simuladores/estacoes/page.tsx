import type { Metadata } from "next";
import { Seasons } from "@/components/sim/seasons";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Estações do ano" };

export default function Page() {
  return <ToolPage slug="estacoes"><Seasons /></ToolPage>;
}
