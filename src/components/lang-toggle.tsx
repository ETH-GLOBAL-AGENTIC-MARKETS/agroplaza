"use client";

import { setLang, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const opciones = ["en", "es"] as const;

/** Language switch. English is the default. */
export function LangToggle({ className }: { className?: string }) {
  const { lang, t } = useT();

  return (
    <div
      role="group"
      aria-label={t.site.langSwitch}
      className={cn("flex rounded-full bg-ink/8 p-0.5", className)}
    >
      {opciones.map((opcion) => (
        <button
          key={opcion}
          type="button"
          onClick={() => setLang(opcion)}
          aria-pressed={lang === opcion}
          className={cn(
            "etiqueta min-h-8 rounded-full px-2.5 transition-colors duration-200 ease-soft",
            lang === opcion ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink",
          )}
        >
          {opcion}
        </button>
      ))}
    </div>
  );
}
