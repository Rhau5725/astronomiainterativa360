import type { FormState } from "@/lib/auth/form-state";

export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-accent">{state.success}</p>}
    </div>
  );
}
