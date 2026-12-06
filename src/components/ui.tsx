import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-[background-color,color,transform] duration-200 ease-soft active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40";

const buttonVariants = {
  /** La acción principal de la vista. Usar una sola por pantalla. */
  primary: "bg-accent text-canvas hover:bg-accent-deep",
  secondary: "bg-ink text-canvas hover:bg-ink/85",
  outline: "border border-line text-ink hover:bg-wash",
  /** Acciones secundarias: discretas, sin competir con la principal. */
  quiet: "px-3 text-ink-soft hover:bg-wash hover:text-ink",
} as const;

type Variant = keyof typeof buttonVariants;

export function Button({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button
      className={cn(buttonBase, buttonVariants[variant], className)}
      {...props}
    />
  );
}

export function LinkButton({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link
      className={cn(buttonBase, buttonVariants[variant], className)}
      {...props}
    />
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-3xl bg-surface p-5 sm:p-8", className)}
      {...props}
    />
  );
}

const badgeTones = {
  neutral: "bg-wash text-ink-soft",
  ok: "bg-ok/12 text-ok",
  warn: "bg-accent/15 text-warn",
  dark: "bg-ink text-canvas",
  danger: "bg-danger/15 text-danger",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("etiqueta text-ink-soft", className)} {...props} />;
}

/** Compact page header: a title, one muted line and, when there is one, the screen's main action. */
export function PageHeader({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-6">
      <div className="min-w-0">
        <h1 className="titular text-2xl sm:text-3xl">{title}</h1>
        {children ? <p className="mt-1.5 max-w-xl text-sm text-ink-soft">{children}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

/** Title of a block inside a screen. */
export function SectionTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("text-base font-semibold text-ink", className)} {...props} />;
}

/** The one container of the panel: a step above the page, thin border, rounded. */
export function Superficie({
  className,
  tono = "normal",
  ...props
}: ComponentProps<"div"> & { tono?: "normal" | "acento" | "tenue" }) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-surface p-4 sm:p-5",
        tono === "acento" ? "border-accent/70" : "border-line",
        tono === "tenue" && "opacity-55",
        className,
      )}
      {...props}
    />
  );
}

/** Cifra grande con su unidad. */
export function Cifra({
  children,
  unidad,
  className,
}: {
  children: ReactNode;
  unidad?: string;
  className?: string;
}) {
  return (
    <p className={cn("titular text-4xl sm:text-5xl", className)}>
      {children}
      {unidad ? (
        <span className="ml-1.5 font-mono text-sm font-normal tracking-normal text-ink-soft">
          {unidad}
        </span>
      ) : null}
    </p>
  );
}
