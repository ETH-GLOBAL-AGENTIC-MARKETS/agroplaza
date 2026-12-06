"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui";
import { site } from "@/lib/config";
import { despliegues, sponsors, veredictos } from "@/lib/docs";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const seccionesDocs = ["agente", "sponsors", "despliegue", "alcance"] as const;

/** Technical docs: how the agent decides, what is used and what is deployed. */
export function Docs() {
  const { t } = useT();
  const d = t.docs;

  return (
    <>
      <Banda id="agente">
        <Partida etiqueta={d.index.agente} titulo={d.cupoTitle}>
          <ul>
            {d.decisiones.map((x) => (
              <li
                key={x.nombre}
                className="grid gap-2 border-t border-line py-4 sm:grid-cols-[10rem_1fr] sm:gap-5"
              >
                <span className="font-semibold">{x.nombre}</span>
                <span className="text-sm text-ink-soft">{x.detalle}</span>
              </li>
            ))}
          </ul>
        </Partida>

        <div className="mt-21">
          <Partida etiqueta={d.index.agente} titulo={d.decide}>
            <ul>
              {d.veredictos.map((v, i) => (
                <li
                  key={v.nombre}
                  className="grid gap-2 border-t border-line py-4 sm:grid-cols-[9rem_1fr] sm:gap-5"
                >
                  <span>
                    <Badge tone={veredictos[i]} className="font-mono">
                      {v.nombre}
                    </Badge>
                  </span>
                  <span>
                    <span className="block">{v.cuando}</span>
                    <span className="mt-1 block text-sm text-ink-soft">{v.hace}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Partida>
        </div>
      </Banda>

      <Banda id="sponsors" tono="surface">
        <Encabezado etiqueta={d.index.sponsors} titulo={d.sponsorsTitle} />
        <Tabla
          minimo="44rem"
          columnas={[d.cols.sponsor, d.cols.producto, d.cols.uso, d.cols.estado]}
        >
          {sponsors.map((s, i) => (
            <tr key={s.producto} className="border-t border-line">
              <Td className="font-semibold">{s.sponsor}</Td>
              <Td className="font-mono text-xs">{s.producto}</Td>
              <Td className="text-ink-soft">{d.sponsorsUso[i]}</Td>
              <Td>
                <Badge tone="ok">
                  {d.estados[s.estado]}
                </Badge>
              </Td>
            </tr>
          ))}
        </Tabla>
      </Banda>

      <Banda id="despliegue">
        <Encabezado etiqueta={d.index.despliegue} titulo={d.deployTitle} />
        <p className="mt-4 max-w-2xl text-sm text-ink-soft">{d.deployNota}</p>
        <Tabla
          minimo="40rem"
          columnas={[d.cols.componente, d.cols.tipo, d.cols.red, d.cols.id]}
        >
          {despliegues.map((item, i) => (
            <tr key={d.despliegues[i].componente} className="border-t border-line">
              <Td className="font-semibold">{d.despliegues[i].componente}</Td>
              <Td className="text-ink-soft">{d.despliegues[i].tipo}</Td>
              <Td className="text-ink-soft">{item.red}</Td>
              <Td>
                {item.id && item.explorador ? (
                  <a
                    href={`${site.explorer}/${item.explorador}/${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-accent underline-offset-4 hover:underline"
                  >
                    {item.id}
                    <ArrowUpRight className="size-3" aria-hidden />
                  </a>
                ) : item.id ? (
                  <span className="font-mono text-xs">{item.id}</span>
                ) : (
                  <span className="font-mono text-xs text-ink-soft">
                    {d.porDesplegar}
                  </span>
                )}
              </Td>
            </tr>
          ))}
        </Tabla>
      </Banda>

      <Banda id="alcance" tono="surface">
        <Encabezado etiqueta={d.index.alcance} titulo={d.scopeTitle} />
        <div className="mt-8 grid gap-13 lg:grid-cols-2">
          <Tabla columnas={[d.cols.real, d.cols.demo]} suelta>
            {d.realYDemo.map((fila) => (
              <tr key={fila.real} className="border-t border-line align-top">
                <Td>{fila.real}</Td>
                <Td className="text-ink-soft">{fila.demo}</Td>
              </tr>
            ))}
          </Tabla>
          <Tabla columnas={[d.cols.hoy, d.cols.sigue]} suelta>
            {d.limites.map((fila) => (
              <tr key={fila.hoy} className="border-t border-line align-top">
                <Td className="text-ink-soft">{fila.hoy}</Td>
                <Td>
                  <span className="flex gap-2">
                    <ArrowRight
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden
                    />
                    {fila.sigue}
                  </span>
                </Td>
              </tr>
            ))}
          </Tabla>
        </div>
      </Banda>
    </>
  );
}

/** Section band. Tones alternate to set the rhythm of the page. */
function Banda({
  id,
  tono = "canvas",
  children,
}: {
  id: string;
  tono?: "canvas" | "surface";
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-16", tono === "surface" && "bg-surface")}>
      <div className="mx-auto w-full max-w-6xl px-5 py-13 sm:py-21">{children}</div>
    </section>
  );
}

function Encabezado({ etiqueta, titulo }: { etiqueta: string; titulo: string }) {
  return (
    <header>
      <p className="etiqueta text-accent">{etiqueta}</p>
      <h2 className="titular mt-3 text-3xl leading-[1.05] sm:text-4xl">{titulo}</h2>
    </header>
  );
}

/** Heading on the left, content on the right. */
function Partida({
  etiqueta,
  titulo,
  children,
}: {
  etiqueta: string;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.618fr] lg:gap-13">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Encabezado etiqueta={etiqueta} titulo={titulo} />
      </div>
      <div>{children}</div>
    </div>
  );
}

function Tabla({
  columnas,
  minimo,
  suelta,
  children,
}: {
  columnas: string[];
  minimo?: string;
  suelta?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("overflow-x-auto", !suelta && "mt-8")}>
      <table
        className="w-full text-left text-sm"
        style={minimo ? { minWidth: minimo } : undefined}
      >
        <thead>
          <tr className="etiqueta text-ink-soft">
            {columnas.map((c) => (
              <th key={c} scope="col" className="pr-5 pb-3 font-normal">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("py-4 pr-5", className)}>{children}</td>;
}
