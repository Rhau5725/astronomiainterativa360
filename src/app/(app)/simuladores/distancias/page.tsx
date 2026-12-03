import type { Metadata } from "next";
import { Distances } from "@/components/sim/distances";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Distâncias espaciais" };

export default function Page() {
  return <ToolPage slug="distancias"><Distances /></ToolPage>;
}
