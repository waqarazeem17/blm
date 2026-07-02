import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "accent" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-ctl font-medium " +
  "transition-[background-color,border-color,color,transform,filter] duration-150 " +
  "active:scale-[.98] disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  accent: "btn-shimmer bg-accent text-white hover:brightness-110 hover:-translate-y-0.5",
  ghost: "border border-line text-text hover:border-white/25 hover:bg-white/[.04]",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  href?: string;
  className?: string;
  children: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
} & Omit<ComponentProps<"button">, "className" | "children" | "onClick">;

export default function Button({
  variant = "accent",
  size = "md",
  href,
  className = "",
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    const external = href.startsWith("http");
    return (
      <Link
        href={href}
        className={classes}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
