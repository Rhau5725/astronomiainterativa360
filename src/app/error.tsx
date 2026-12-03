"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">Algo não saiu como esperado</h1>
        <p className="mt-2 text-muted">Verifique sua conexão e tente novamente.</p>
        <Button className="mt-6" onClick={reset}>Tentar novamente</Button>
      </div>
    </main>
  );
}
