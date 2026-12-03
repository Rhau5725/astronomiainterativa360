import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-4 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Página não encontrada</h1>
        <p className="mt-2 text-muted">Este endereço não existe na plataforma.</p>
        <Button asChild className="mt-6"><Link href="/inicio">Voltar ao início</Link></Button>
      </div>
    </main>
  );
}
