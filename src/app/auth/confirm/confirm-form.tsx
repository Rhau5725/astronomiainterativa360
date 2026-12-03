"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmEmailLink } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";

export function ConfirmForm({ tokenHash, type }: { tokenHash: string; type: string }) {
  const [state, action, pending] = useActionState(confirmEmailLink, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token_hash" value={tokenHash} />
      <input type="hidden" name="type" value={type} />
      <FormMessage state={state} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Aguarde…" : "Continuar"}</Button>
      {state.error && <Link href="/entrar" className="flex min-h-11 items-center justify-center text-sm text-primary-2 hover:underline">Voltar ao login</Link>}
    </form>
  );
}
