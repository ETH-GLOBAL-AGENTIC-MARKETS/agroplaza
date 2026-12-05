"use client";

import { OperarTokens } from "@/components/operar-tokens";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getFondo, getSaldos } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";

/** Demo buyer account. */
const CUENTA = "aceitera-01";

export function CompradorView() {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const fondo = getFondo();
  const saldos = getSaldos(CUENTA);
  const c = t.comprador;

  const total = fondo.reduce((suma, b) => suma + b.dolares, 0);
  const mio = fondo.find((b) => b.id === CUENTA)?.dolares ?? 0;
  const soya = precios.find((p) => p.grano === "soya")?.precio ?? 0;
  const tenencia = saldos.reduce((suma, s) => suma + s.toneladas, 0);

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title}>
        {c.intro}
      </PageHeader>

      <dl className="mb-21 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
        <Dato etiqueta={c.depositado} valor={fmt.usd(mio)} />
        <Dato etiqueta={c.oferta} valor={fmt.usd(soya)} nota={c.porTonelada} />
        <Dato etiqueta={c.tenencia} valor={fmt.ton(tenencia)} />
      </dl>

      <section aria-labelledby="fondo" className="mb-21">
        <SectionTitle id="fondo">{c.fondo}</SectionTitle>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">{c.fondoNota}</p>
        <ul className="mt-5">
          {fondo.map((b) => (
            <li
              key={b.id}
              className="flex items-baseline justify-between gap-5 border-t border-line py-4"
            >
              <span className="font-mono text-sm text-ink-soft">{b.id}</span>
              <span className="titular text-3xl">{fmt.usd(b.dolares)}</span>
            </li>
          ))}
          <li className="flex items-baseline justify-between gap-5 border-y border-line py-4">
            <span className="text-sm">
              {c.total}
              <span className="ml-2 text-ink-soft">
                {soya > 0 ? c.alcanza(fmt.ton(Math.floor(total / soya))) : null}
              </span>
            </span>
            <span className="titular text-3xl text-accent">{fmt.usd(total)}</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="retirar">
        <SectionTitle id="retirar">{c.retirar}</SectionTitle>
        <div className="mt-3">
          <OperarTokens saldos={saldos} modo="retirar" />
        </div>
      </section>
    </>
  );
}

function Dato({
  etiqueta,
  valor,
  nota,
}: {
  etiqueta: string;
  valor: string;
  nota?: string;
}) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="etiqueta text-ink-soft">{etiqueta}</dt>
      <dd className="titular mt-3 text-4xl sm:text-5xl">
        {valor}
        {nota ? (
          <span className="ml-1.5 font-mono text-sm font-normal tracking-normal text-ink-soft">
            {nota}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
