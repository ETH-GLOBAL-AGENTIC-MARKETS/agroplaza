"use client";

import { ArrowUpRight, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { nombreCliente } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Badge, Button } from "./ui";

/** A figure with its label and one line of context. */
export function Dato({
  etiqueta,
  valor,
  nota,
}: {
  etiqueta: string;
  valor: ReactNode;
  nota?: ReactNode;
}) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="etiqueta text-ink-soft">{etiqueta}</dt>
      <dd className="titular mt-3 text-3xl sm:text-4xl">{valor}</dd>
      {nota ? <dd className="mt-2 text-xs text-ink-soft">{nota}</dd> : null}
    </div>
  );
}

/** Loading state of a list. */
export function Cargando({ texto }: { texto?: string }) {
  const { t } = useT();
  return (
    <p
      role="status"
      className="flex items-center gap-2 border-t border-line py-5 text-sm text-ink-soft"
    >
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
      {texto ?? t.comun.cargando}
    </p>
  );
}

/** An empty list, said plainly. */
export function Vacio({ children }: { children: ReactNode }) {
  return <p className="border-t border-line py-5 text-sm text-ink-soft">{children}</p>;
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
