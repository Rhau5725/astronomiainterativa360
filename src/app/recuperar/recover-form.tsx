"use client";

import { useActionState } from "react";
import { requestRecovery } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";

export function RecoverForm() {
  const [state, action, pending] = useActionState(requestRecovery, {});
  return (
    <form action={action} className="space-y-4">
      <Field id="email" name="email" type="email" label="E-mail" autoComplete="email" required />
      <FormMessage state={state} />
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Aguarde…" : "Enviar instruções"}</Button>
    </form>
  );
}
