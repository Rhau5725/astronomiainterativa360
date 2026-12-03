"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { MIN_PASSWORD } from "@/lib/auth/validation";

export function PasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, {});
  return (
    <form action={action} className="space-y-4">
      <Field id="password" name="password" type="password" label="Nova senha" autoComplete="new-password" minLength={MIN_PASSWORD} required />
      <Field id="confirm" name="confirm" type="password" label="Repita a nova senha" autoComplete="new-password" minLength={MIN_PASSWORD} required />
      <FormMessage state={state} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Salvando…" : "Salvar senha"}</Button>
    </form>
  );
}
