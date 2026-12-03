import * as React from "react";

export function Field({ label, id, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input
        id={id}
        className="min-h-12 w-full rounded-xl border border-line bg-bg px-4 text-base placeholder:text-muted focus:border-primary"
        {...props}
      />
    </div>
  );
}
