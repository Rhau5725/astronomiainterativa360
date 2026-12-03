import type { Metadata } from "next";
import { Rotation } from "@/components/sim/rotation";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Rotação e translação" };

export default function Page() {
  return <ToolPage slug="rotacao-translacao"><Rotation /></ToolPage>;
}
