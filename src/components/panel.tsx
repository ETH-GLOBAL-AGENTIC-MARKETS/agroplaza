"use client";

import { ArrowUpRight, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { nombreCliente } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";
import { Badge, Button, Superficie } from "./ui";

/** A figure card: label, the number and one line of what it means. */
export function Dato({
  etiqueta,
  valor,
  nota,
  children,
  className,
}: {
  etiqueta: string;
  valor: ReactNode;
  nota?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Superficie className={className}>
      <p className="text-sm text-ink-soft">{etiqueta}</p>
      <p className="titular mt-2 text-3xl">{valor}</p>
      {nota ? <p className="mt-1.5 text-xs text-ink-soft">{nota}</p> : null}
      {children}
    </Superficie>
  );
}

/** A thin bar split in parts that add up to the whole, in order. */
export function BarraPartes({
  partes,
  etiqueta,
}: {
  partes: { valor: number; clase: string }[];
  etiqueta: string;
}) {
  const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
  return (
    <div
      role="img"
      aria-label={etiqueta}
      className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-wash"
    >
      {partes.map((p, i) => (
        <div key={i} className={p.clase} style={{ width: `${(p.valor / total) * 100}%` }} />
      ))}
    </div>
  );
}

/** A suggestion that fills an input. */
export function Sugerencia({
  children,
  activa,
  ...props
}: ComponentProps<"button"> & { activa?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={activa}
      className={cn(
        "min-h-9 rounded-full border px-3.5 text-sm transition-colors duration-200 ease-soft focus-visible:outline-2 focus-visible:outline-accent",
        activa
          ? "border-accent bg-accent/15 text-ink"
          : "border-line text-ink-soft hover:border-ink-soft hover:text-ink",
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Loading state of a list. */
export function Cargando({ texto }: { texto?: string }) {
  const { t } = useT();
  return (
    <p
      role="status"
      className="flex items-center gap-2 py-3 text-sm text-ink-soft"
    >
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {texto ?? t.comun.cargando}
    </p>
  );
}

/** An empty list, said plainly. */
export function Vacio({ children }: { children: ReactNode }) {
  return <p className="py-3 text-sm text-ink-soft">{children}</p>;
}

/** Something went wrong. One plain sentence, and a way to try again when there is one. */
export function Aviso({
  children,
  alReintentar,
  tono = "error",
}: {
  children: ReactNode;
  alReintentar?: () => void;
  tono?: "error" | "ok";
}) {
  const { t } = useT();
  return (
    <div
      role={tono === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm",
        tono === "error" ? "bg-accent/12 text-warn" : "bg-ok/12 text-ok",
      )}
    >
      <span>{children}</span>
      {alReintentar ? (
        <Button variant="quiet" className="min-h-9" onClick={alReintentar}>
          {t.comun.reintentar}
        </Button>
      ) : null}
    </div>
  );
}

/** Reading failed: the book on screen, if any, is the last good one. */
export function ErrorLectura({ alReintentar }: { alReintentar: () => void }) {
  const { t } = useT();
  return <Aviso alReintentar={alReintentar}>{t.comun.errorRed}</Aviso>;
}

/** Link out to the explorer. */
export function Enlace({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-xs text-ink-soft underline-offset-4 transition-colors duration-200 ease-soft hover:text-ink hover:underline"
    >
      {children}
      <ArrowUpRight className="size-3" aria-hidden />
    </a>
  );
}

/** Name of a client, or the plain note that it is not in the directory. */
export function Cliente({ id }: { id: string | null | undefined }) {
  const { t } = useT();
  const nombre = nombreCliente(id ?? null);
  if (!nombre) return <span className="text-ink-soft">{t.comun.fueraDirectorio}</span>;
  return <>{nombre}</>;
}

export function EstadoCredito({ vencida, estado }: { vencida: boolean; estado: string }) {
  const { t } = useT();
  const clave = (vencida ? "vencida" : estado) as keyof typeof t.comun.estados;
  const tono = { vigente: "neutral", vencida: "warn", saldada: "ok", arrastrada: "dark", incumplida: "warn" } as const;
  return <Badge tone={tono[clave]}>{t.comun.estados[clave]}</Badge>;
}

/** The two inputs every form here shares. */
export const campo =
  "mt-2 min-h-11 w-full rounded-xl border border-line bg-canvas px-4 text-base text-ink placeholder:text-ink-soft/60 focus:border-accent focus:outline-none";

/** A placeholder block that pulses softly while data loads. */
export function Esqueleto({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-lg bg-wash motion-reduce:animate-none", className)}
    />
  );
}

/** Placeholders for a grid or list of cards that is about to appear. */
export function TarjetasEsqueleto({
  n = 4,
  className = "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
}: {
  n?: number;
  className?: string;
}) {
  return (
    <div className={className} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <Superficie key={i} className="space-y-3">
          <Esqueleto className="h-3 w-1/2" />
          <Esqueleto className="h-7 w-2/3" />
          <Esqueleto className="h-3 w-full" />
        </Superficie>
      ))}
    </div>
  );
}
