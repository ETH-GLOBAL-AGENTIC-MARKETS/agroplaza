/**
 * Runs the agent without the web server.
 *
 *   npx tsx scripts/agente.mts solicitud <cliente> <montoUsd> <plazoDias>
 *   npx tsx scripts/agente.mts tick
 *   npx tsx scripts/agente.mts decisiones [limite]
 *
 * Add `--cuenta 0x…` to act on that wallet's desk; the default is the show desk.
 *
 * Loads .env.local and calls the same functions as the routes. Never prints keys.
 */
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../.env.local"), quiet: true });

const argumentos = process.argv.slice(2);
const i = argumentos.indexOf("--cuenta");
const cuenta = i >= 0 ? argumentos.splice(i, 2)[1] : undefined;
const [comando, ...resto] = argumentos;

async function mesa() {
  const { MESA_MUESTRA, mesaDe } = await import("../src/lib/chain/lectura");
  if (!cuenta) return MESA_MUESTRA;
  const m = await mesaDe(cuenta);
  if (!m) throw new Error(`La wallet ${cuenta} no tiene mesa`);
  return m;
}

function mostrar(titulo: string, r: { decisiones: unknown[]; modo?: string; bloqueos?: string[]; falloModelo?: string }) {
  console.log(`${titulo}: ${r.decisiones.length} decisión(es), modo ${r.modo ?? "-"}`);
  if (r.falloModelo) console.log(`  respaldo: ${r.falloModelo}`);
  for (const b of r.bloqueos ?? []) console.log(`  política: ${b}`);
  console.log(JSON.stringify(r.decisiones, null, 2));
}

try {
  if (comando === "solicitud") {
    const [cliente, monto, plazo] = resto;
    if (!cliente || !monto || !plazo) throw new Error("Uso: solicitud <cliente> <montoUsd> <plazoDias>");
    const { solicitar } = await import("../src/agent/agente");
    mostrar("solicitud", await solicitar({ cliente, montoUsd: Number(monto), plazoDias: Number(plazo) }, await mesa()));
  } else if (comando === "tick") {
    const { revisarLibro } = await import("../src/agent/agente");
    mostrar("tick", await revisarLibro(await mesa()));
  } else if (comando === "decisiones") {
    const { leerTema } = await import("../src/agent/cadena");
    const lista = await leerTema((await mesa()).tema, Number(resto[0] ?? 50));
    for (const d of lista) {
      const cifra = d.montoUsd !== undefined ? ` ${d.montoUsd} US$` : d.toneladas !== undefined ? ` ${d.toneladas} t` : "";
      console.log(`#${d.secuencia} ${d.consenso} ${d.tipo}/${d.resultado} ${d.cliente ?? ""}${cifra} tx=${d.tx ?? "-"}\n    ${d.motivo}`);
    }
    console.log(`${lista.length} decisiones leídas del tema`);
  } else {
    throw new Error("Comandos: solicitud, tick, decisiones");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
process.exit(process.exitCode ?? 0);
