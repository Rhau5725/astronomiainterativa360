import type { Metadata } from "next";
import { Stellar } from "@/components/sim/stellar";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Evolução estelar" };

export default function Page() {
  return <ToolPage slug="evolucao-estelar"><Stellar /></ToolPage>;
}
