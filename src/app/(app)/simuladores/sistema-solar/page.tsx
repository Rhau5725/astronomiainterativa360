import type { Metadata } from "next";
import { SolarSystem } from "@/components/sim/solar-system";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Sistema Solar" };

export default function Page() {
  return <ToolPage slug="sistema-solar"><SolarSystem /></ToolPage>;
}
