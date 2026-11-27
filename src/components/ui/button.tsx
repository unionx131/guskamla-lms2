import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-ocean text-white shadow-soft hover:bg-navy-800 dark:bg-primary dark:hover:bg-ocean",
        gradient: "bg-naval text-white shadow-soft hover:shadow-lift hover:brightness-110",
        gold: "bg-gold text-navy shadow-soft hover:bg-gold-300",
        outline: "border border-border bg-card hover:bg-muted text-foreground",
        ghost: "hover:bg-muted text-foreground",
        soft: "bg-ocean/10 text-ocean hover:bg-ocean/15 dark:bg-teal/15 dark:text-teal dark:hover:bg-teal/25",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        link: "text-ocean dark:text-teal underline-offset-4 hover:underline px-0",
      },
      size: {
        sm: "h-9 px-3 text-[13px]",
        default: "h-11 px-4",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, type = "button", ...props }, ref) => (
  <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";
