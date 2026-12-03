import type { Metadata } from "next";
import { MoonPhases } from "@/components/sim/moon-phases";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Fases da Lua" };

export default function Page() {
  return <ToolPage slug="fases-da-lua"><MoonPhases /></ToolPage>;
}
