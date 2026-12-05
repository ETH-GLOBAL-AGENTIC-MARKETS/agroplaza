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
  return {
    num: (value: number) => num.format(value),
    usd: (value: number) => `US$ ${whole.format(value)}`,
    ton: (value: number) => `${num.format(value)} t`,
  };
}

const formatters = {
  en: buildFormatters("en-US"),
  es: buildFormatters("es-BO"),
} as const;
