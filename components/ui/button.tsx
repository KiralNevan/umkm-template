import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 font-sans text-[11px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "cut-corners bg-primary text-primary-foreground hover:bg-ink focus-visible:ring-cream",
        secondary:
          "border border-control-border bg-transparent text-cocoa hover:border-cocoa hover:bg-cream",
        ghost: "bg-transparent text-cocoa hover:bg-cream",
        wa: "cut-corners bg-wa text-white hover:bg-green/90 focus-visible:ring-cream",
        destructive:
          "bg-danger text-white hover:bg-danger/90 focus-visible:ring-cream",
      },
      size: {
        sm: "min-h-10 px-4 text-[10px]",
        md: "min-h-11 px-5 text-[11px]",
        lg: "min-h-12 px-6 text-xs",
        icon: "h-11 w-11 px-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
