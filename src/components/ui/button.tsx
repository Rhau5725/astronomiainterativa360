import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const styles = cva(
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-60",
  {
    variants: {
      variant: {
        // texto escuro sobre roxo claro para manter contraste AA
        primary: "bg-primary-2 text-bg hover:bg-[#bba6fc]",
        outline: "border border-line bg-transparent text-text hover:bg-card",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof styles> & { asChild?: boolean };

export function Button({ className, variant, asChild, ...props }: Props) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(styles({ variant }), className)} {...props} />;
}
