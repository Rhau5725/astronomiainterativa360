import type { Metadata } from "next";
import { BlackHole } from "@/components/sim/black-hole";
import { ToolPage } from "@/components/sim/tool-page";

export const metadata: Metadata = { title: "Buracos negros" };

export default function Page() {
  return <ToolPage slug="buracos-negros"><BlackHole /></ToolPage>;
}
