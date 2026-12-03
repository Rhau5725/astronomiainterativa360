"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { sendMagicLink, signInWithPassword } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { cn } from "@/lib/utils";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"link" | "password">("link");
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(true);
  const [linkState, linkAction, linkPending] = useActionState(sendMagicLink, {});
  const [passState, passAction, passPending] = useActionState(signInWithPassword, {});
  const isLink = mode === "link";
  const pending = isLink ? linkPending : passPending;

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-bg p-1" role="group" aria-label="Forma de acesso">
        {([["link", "Link por e-mail"], ["password", "Senha"]] as const).map(([value, label]) => (
          <button
            key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}
            className={cn("min-h-11 cursor-pointer rounded-lg text-sm font-medium text-muted", mode === value && "bg-card text-text")}
          >
            {label}
          </button>
        ))}
      </div>

      <form action={isLink ? linkAction : passAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field id="email" name="email" type="email" label="E-mail da compra" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        {!isLink && <Field id="password" name="password" type="password" label="Senha" autoComplete="current-password" required />}
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)}
            className="size-5 accent-primary" />
          Manter conectado
        </label>
        <FormMessage state={isLink ? linkState : passState} />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Aguarde…" : isLink ? "Enviar link de acesso" : "Entrar"}
        </Button>
      </form>

      <Link href="/recuperar" className="mt-3 flex min-h-11 items-center justify-center text-sm text-primary-2 hover:underline">
        Esqueci minha senha
      </Link>
    </>
  );
}
