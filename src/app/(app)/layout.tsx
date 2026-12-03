import { PageTransition } from "@/components/app/motion";
import { AppShell } from "@/components/app/shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppShell><PageTransition>{children}</PageTransition></AppShell>;
}
