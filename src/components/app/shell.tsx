"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { LogOut, Menu, Orbit, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { signOut } from "@/app/auth/actions";
import { isActive, NAV, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

const KEY = "ai360-sidebar";
const listeners = new Set<() => void>();
let memory = false;
function readCollapsed() {
  try { return localStorage.getItem(KEY) === "1"; } catch { return memory; }
}
function writeCollapsed(value: boolean) {
  memory = value;
  try { localStorage.setItem(KEY, value ? "1" : "0"); } catch { /* armazenamento bloqueado */ }
  listeners.forEach((notify) => notify());
}
const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };

function SideLink({ item, collapsed, onClick }: { item: NavItem; collapsed?: boolean; onClick?: () => void }) {
  const active = isActive(usePathname(), item.href);
  return (
    <Link
      href={item.href} onClick={onClick} aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn("flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm text-muted hover:bg-card hover:text-text",
        active && "bg-card text-text", collapsed && "justify-center")}
    >
      <item.icon className={cn("size-5 shrink-0", active && "text-primary-2")} aria-hidden />
      <span className={cn(collapsed && "sr-only")}>{item.label}</span>
    </Link>
  );
}

function SignOutButton({ collapsed }: { collapsed?: boolean }) {
  return (
    <form action={signOut}>
      <button type="submit" title={collapsed ? "Sair" : undefined}
        className={cn("flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-muted hover:bg-card hover:text-text", collapsed && "justify-center")}>
        <LogOut className="size-5 shrink-0" aria-hidden />
        <span className={cn(collapsed && "sr-only")}>Sair</span>
      </button>
    </form>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false);
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = NAV.filter((i) => i.mobilePrimary);
  const secondary = NAV.filter((i) => !i.mobilePrimary);
  const moreActive = secondary.some((i) => isActive(pathname, i.href));

  return (
    <div className="lg:flex">
      <a href="#conteudo" className="sr-only z-50 rounded-lg bg-card p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Ir para o conteúdo</a>

      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-bg-2 p-3 lg:flex", collapsed ? "w-20" : "w-64")}>
        <div className={cn("mb-4 flex items-center gap-2", collapsed ? "flex-col" : "justify-between")}>
          <span className="flex items-center gap-2 px-1 font-display font-semibold">
            <Orbit className="size-6 shrink-0 text-primary" aria-hidden />
            <span className={cn(collapsed && "sr-only")}>Astronomia 360°</span>
          </span>
          <button type="button" onClick={() => writeCollapsed(!collapsed)} aria-expanded={!collapsed}
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
            className="grid size-11 cursor-pointer place-items-center rounded-lg text-muted hover:bg-card hover:text-text">
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>
        </div>
        <nav aria-label="Principal" className="flex-1 space-y-1 overflow-y-auto">
          {NAV.map((item) => <SideLink key={item.href} item={item} collapsed={collapsed} />)}
        </nav>
        <SignOutButton collapsed={collapsed} />
      </aside>

      <main id="conteudo" className="min-w-0 flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pb-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      <nav aria-label="Principal (celular)" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-bg-2 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {primary.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
              className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs text-muted", active && "text-primary-2")}>
              <item.icon className="size-5" aria-hidden />{item.short}
            </Link>
          );
        })}
        <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
          <Dialog.Trigger className={cn("flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 text-xs text-muted", moreActive && "text-primary-2")}>
            <Menu className="size-5" aria-hidden />Mais
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
            <Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-bg-2 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <div className="mb-2 flex items-center justify-between">
                <Dialog.Title className="font-display font-semibold">Mais opções</Dialog.Title>
                <Dialog.Close aria-label="Fechar" className="grid size-11 cursor-pointer place-items-center rounded-lg text-muted"><X className="size-5" /></Dialog.Close>
              </div>
              {secondary.map((item) => <SideLink key={item.href} item={item} onClick={() => setMoreOpen(false)} />)}
              <SignOutButton />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </nav>
    </div>
  );
}
