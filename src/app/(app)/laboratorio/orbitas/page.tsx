import type { Metadata } from "next";
import { OrbitLab } from "@/components/sim/orbit-lab";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Laboratório de órbitas" };

export default function Page() {
  return <ToolPage slug="orbitas"><OrbitLab /></ToolPage>;
}
