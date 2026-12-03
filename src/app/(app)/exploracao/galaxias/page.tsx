import type { Metadata } from "next";
import { Galaxies } from "@/components/sim/galaxies";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Galáxias" };

export default function Page() {
  return <ToolPage slug="galaxias"><Galaxies /></ToolPage>;
}
