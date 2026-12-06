import { contratos, granos } from "@/lib/precios";
import type { Grano, Mercado, Punto } from "@/lib/types";

const FUENTE = "https://query1.finance.yahoo.com/v8/finance/chart";
const VIGENCIA = 15 * 60 * 1000;

let guardado: { cuando: number; mercado: Mercado } | null = null;

async function serieDe(grano: Grano): Promise<Punto[]> {
  const { simbolo, bushels } = contratos[grano];
  const respuesta = await fetch(
    `${FUENTE}/${encodeURIComponent(simbolo)}?range=1y&interval=1d`,
    { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" },
  );
  if (!respuesta.ok) throw new Error(`${simbolo}: ${respuesta.status}`);

  const cuerpo = await respuesta.json();
  const resultado = cuerpo.chart.result[0];
  const cierres: (number | null)[] = resultado.indicators.quote[0].close;
  const tiempos: number[] = resultado.timestamp;

  return tiempos.flatMap((t, i) => {
    const cierre = cierres[i];
    if (cierre == null) return [];
    return [
      {
        fecha: new Date(t * 1000).toISOString().slice(0, 10),
        // Quoted in US cents per bushel.
        chicago: Math.round((cierre / 100) * bushels * 10) / 10,
      },
    ];
  });
}

/** One year of daily Chicago closes for soy, corn and wheat, in US dollars per tonne. */
export async function GET() {
  if (guardado && Date.now() - guardado.cuando < VIGENCIA) {
    return Response.json(guardado.mercado);
  }

  try {
    const series = await Promise.all(granos.map(serieDe));
    const mercado: Mercado = {
      actualizado: series[0][series[0].length - 1].fecha,
      vivo: true,
      series: Object.fromEntries(granos.map((g, i) => [g, series[i]])) as Record<
        Grano,
        Punto[]
      >,
    };
    guardado = { cuando: Date.now(), mercado };
    return Response.json(mercado);
  } catch {
    return Response.json({ error: "price source unavailable" }, { status: 502 });
  }
}
