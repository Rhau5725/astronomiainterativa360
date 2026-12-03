import type { Metadata } from "next";
import { Gravity } from "@/components/sim/gravity";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Gravidade planetária" };

export default function Page() {
  return <ToolPage slug="gravidade"><Gravity /></ToolPage>;
}
