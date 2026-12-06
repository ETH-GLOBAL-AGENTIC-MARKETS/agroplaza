"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { EntregaInline } from "@/components/entrega";
import { PedirBilletera, useFirma } from "@/components/billetera";
import { campo } from "@/components/panel";
import { PageHeader, Superficie } from "@/components/ui";
import { clientes } from "@/lib/clientes";
import { useT } from "@/lib/i18n";

export function SiloView() {
  const { t } = useT();
  const { puede } = useFirma();
  const [id, setId] = useState("");
  const a = t.silo;

  // `?client=` picks the client; read after mount so the page stays static.
  useEffect(() => {
    const pedido = new URLSearchParams(window.location.search).get("client") ?? new URLSearchParams(window.location.search).get("cliente");
    if (pedido && clientes.some((c) => c.id === pedido)) startTransition(() => setId(pedido));
  }, []);

  return (
    <>
      <Link
        href="/credits"
        className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {a.volver}
      </Link>
      <PageHeader title={a.titulo}>{a.sub}</PageHeader>

      <Superficie className="max-w-xl space-y-4">
        <div>
          <label htmlFor="silo-cliente" className="text-sm text-ink-soft">
            {a.cliente}
          </label>
          <select
            id="silo-cliente"
            value={id}
            onChange={(e) => setId(e.target.value)}
            className={campo}
          >
            <option value="">{a.elegir}</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        {id ? puede ? <EntregaInline key={id} cliente={id} /> : <PedirBilletera /> : null}
      </Superficie>
    </>
  );
}
