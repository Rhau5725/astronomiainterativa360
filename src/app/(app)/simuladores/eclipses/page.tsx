import type { Metadata } from "next";
import { Eclipses } from "@/components/sim/eclipses";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Eclipses" };

export default function Page() {
  return <ToolPage slug="eclipses"><Eclipses /></ToolPage>;
}
