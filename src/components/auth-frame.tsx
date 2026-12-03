import { Orbit } from "lucide-react";
import { Card } from "@/components/ui/card";

export function AuthFrame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <p className="mb-6 flex items-center justify-center gap-2 font-display font-semibold">
          <Orbit className="size-6 text-primary" aria-hidden /> Astronomia Interativa 360°
        </p>
        <Card className="bg-bg-2 p-6">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="mt-1 mb-5 text-sm text-muted">{description}</p>
          {children}
        </Card>
      </div>
    </main>
  );
}
