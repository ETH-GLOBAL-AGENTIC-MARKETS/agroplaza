"use client";

import { ArrowUpRight, PenLine } from "lucide-react";
import { Badge, PageHeader, SectionTitle } from "@/components/ui";
import { site } from "@/lib/config";
import { getComparacion, getDecisiones, getLibro, getPrecios } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AgenteView() {
  const { t, fmt } = useT();
  const precios = getPrecios();
  const decisiones = getDecisiones();
  const libro = getLibro();
  const comparacion = getComparacion();

  const ingresos = libro.filter((m) => m.monto > 0).reduce((s, m) => s + m.monto, 0);
  const costos = libro.filter((m) => m.monto < 0).reduce((s, m) => s + m.monto, 0);
  const mejora =
    ((comparacion.conAgente - comparacion.sinAgente) / comparacion.sinAgente) * 100;
  const dinero = (valor: number) =>
    `${valor < 0 ? "−" : ""}US$ ${fmt.num(Math.abs(valor))}`;

  return (
    <>
      <PageHeader eyebrow={t.agente.eyebrow} title={t.agente.title}>
        {t.agente.intro}
      </PageHeader>

      <section aria-labelledby="precios" className="mb-21">
        <SectionTitle id="precios">{t.agente.precios}</SectionTitle>
        <dl className="mt-3 grid gap-x-8 sm:grid-cols-3">
          {precios.map((p) => (
            <div key={p.grano} className="border-t border-line py-4">
              <dt className="flex items-center justify-between text-sm text-ink-soft">
                {t.granos[p.grano]}
                <Badge tone={p.variacion >= 0 ? "ok" : "neutral"}>
                  {p.variacion >= 0 ? "+" : ""}
                  {fmt.num(p.variacion)}%
                </Badge>
              </dt>
              <dd className="titular mt-2 text-5xl">
                {fmt.usd(p.precio)}
                <span className="ml-1.5 font-mono text-sm font-normal tracking-normal text-ink-soft">
                  / t
                </span>
              </dd>
              <dd className="mt-2 font-mono text-xs text-ink-soft">
                {t.agente.fuente}: {p.fuente} · {t.data.publicado}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-21 lg:grid-cols-[1.618fr_1fr] lg:gap-13">
        <section aria-labelledby="decisiones">
          <SectionTitle id="decisiones">{t.agente.decisiones}</SectionTitle>
          <ol className="mt-5 space-y-8 border-l border-line pl-5">
            {decisiones.map((d, i) => (
              <li key={d.id} className="relative">
                <span
                  className={cn(
                    "absolute top-1.5 -left-[25px] size-2.5 rounded-full",
                    d.requiereFirma ? "bg-accent" : "bg-brand",
                  )}
                />
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-soft">
                  <span>{t.data.decisiones[i].cuando}</span>
                  <Badge>{t.agente.tipos[d.tipo]}</Badge>
                  {d.requiereFirma ? (
                    <Badge tone="warn">
                      <PenLine className="size-3" aria-hidden />
                      {t.agente.esperaFirma}
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-2 font-semibold">{t.data.decisiones[i].titulo}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  {t.data.decisiones[i].motivo}
                </p>
                <a
                  href={`${site.explorer}/topic/${d.registro.split("@")[0]}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1 font-mono text-xs text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                >
                  {t.agente.verRegistro} {d.registro}
                  <ArrowUpRight className="size-3" aria-hidden />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <div className="space-y-21">
          <section aria-labelledby="comparacion">
            <SectionTitle id="comparacion">{t.agente.comparacion}</SectionTitle>
            <p className="mt-2 text-xs text-ink-soft">
              {t.agente.comparacionNota(comparacion.campania)}
            </p>
            <div className="mt-5 space-y-4">
              <Barra
                etiqueta={t.agente.sinAgente}
                valor={fmt.usd(comparacion.sinAgente)}
                ancho={(comparacion.sinAgente / comparacion.conAgente) * 100}
              />
              <Barra
                etiqueta={t.agente.conAgente}
                valor={fmt.usd(comparacion.conAgente)}
                ancho={100}
                destacada
              />
            </div>
            <p className="mt-5 border-t border-line pt-4">
              <span className="titular text-4xl text-accent">+{fmt.num(mejora)}%</span>{" "}
              <span className="text-sm text-ink-soft">{t.agente.porTonelada}</span>
            </p>
          </section>

          <section aria-labelledby="libro">
            <SectionTitle id="libro">{t.agente.libro}</SectionTitle>
            <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-line py-4 text-sm">
              <Total etiqueta={t.agente.ingresos} valor={dinero(ingresos)} />
              <Total etiqueta={t.agente.costos} valor={dinero(costos)} />
              <Total
                etiqueta={t.agente.resultado}
                valor={dinero(ingresos + costos)}
                fuerte
              />
            </dl>
            <ul className="text-sm">
              {libro.map((m, i) => (
                <li
                  key={m.id}
                  className="flex justify-between gap-5 border-t border-line py-3"
                >
                  <div>
                    <p>{t.data.libro[i].concepto}</p>
                    <p className="mt-0.5 font-mono text-xs text-ink-soft">
                      {t.data.libro[i].cuando} · {t.data.libro[i].contraparte}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "font-mono",
                      m.monto > 0 ? "text-ok" : "text-ink-soft",
                    )}
                  >
                    {m.monto > 0 ? "+" : "−"}
                    {fmt.num(Math.abs(m.monto))}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function Barra({
  etiqueta,
  valor,
  ancho,
  destacada,
}: {
  etiqueta: string;
  valor: string;
  ancho: number;
  destacada?: boolean;
}) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-ink-soft">{etiqueta}</span>
        <span className="font-mono">{valor}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-wash">
        <div
          className={cn("h-full rounded-full", destacada ? "bg-accent" : "bg-brand/50")}
          style={{ width: `${ancho}%` }}
        />
      </div>
    </div>
  );
}

function Total({
  etiqueta,
  valor,
  fuerte,
}: {
  etiqueta: string;
  valor: string;
  fuerte?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{etiqueta}</dt>
      <dd className={cn("mt-1", fuerte ? "titular text-2xl" : "font-mono")}>{valor}</dd>
    </div>
  );
}
