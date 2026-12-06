"use client";

import { useSyncExternalStore } from "react";
import { dicts, type Lang } from "./dict";

const KEY = "agroplaza-lang";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function read(): Lang {
  try {
    return window.localStorage.getItem(KEY) === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

/** English is the default. The choice is remembered on this device. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en");
}

export function setLang(lang: Lang) {
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // Storage unavailable: the choice lasts until the page reloads.
  }
  document.documentElement.lang = lang;
  listeners.forEach((callback) => callback());
}

/** Texts and number formats for the current language. */
export function useT() {
  const lang = useLang();
  return { lang, t: dicts[lang], fmt: formatters[lang] };
}

function buildFormatters(locale: string) {
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const tonelada = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const dia = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  // Date and time of a moment, both in the reader's own zone.
  const momento = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const hora = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const mes = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  return {
    num: (value: number) => num.format(value),
    usd: (value: number) => `US$ ${whole.format(value)}`,
    ton: (value: number) => `${num.format(value)} t`,
    /** Grain in the panel: one decimal, "9.0 t"; kilograms below 0.1 t. */
    peso: (value: number) =>
      value > 0 && value < 0.1
        ? `${whole.format(Math.round(value * 1000))} kg`
        : `${tonelada.format(value)} t`,
    /** A ratio as a signed percentage: 0.031 becomes "+3.1%". */
    pct: (ratio: number) =>
      `${ratio >= 0 ? "+" : "−"}${num.format(Math.abs(Math.round(ratio * 1000) / 10))}%`,
    /** A ratio as a plain percentage: 0.3 becomes "30%". */
    porc: (ratio: number) => `${num.format(Math.round(ratio * 1000) / 10)}%`,
    /** A day, from an ISO date. */
    fecha: (iso: string) => dia.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)),
    /** A day and the time, from an ISO date-time, in the reader's time zone. */
    fechaHora: (iso: string) => momento.format(new Date(iso)),
    /** The time of day of a moment, in the reader's zone. */
    hora: (iso: string) => hora.format(new Date(iso)),
    /** A short month name, from an ISO date. */
    mes: (iso: string) => mes.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`)),
  };
}

const formatters = {
  en: buildFormatters("en-US"),
  es: buildFormatters("es-BO"),
} as const;
