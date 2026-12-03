import { PageTransition } from "@/components/app/motion";
import { AppShell } from "@/components/app/shell";
import { requireAccess } from "@/lib/auth/session";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAccess();
  return <AppShell><PageTransition>{children}</PageTransition></AppShell>;
}
