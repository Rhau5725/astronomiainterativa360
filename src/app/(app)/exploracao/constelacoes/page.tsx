import type { Metadata } from "next";
import { SkyMap } from "@/components/sim/sky-map";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Constelações" };

export default function Page() {
  return <ToolPage slug="constelacoes"><SkyMap /></ToolPage>;
}
