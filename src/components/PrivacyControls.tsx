"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./PrivacyControls.module.css";

const STORAGE_KEY = "alira-privacy-choice-v1";
const CHOICE_TTL = 180 * 24 * 60 * 60 * 1000;
const METRIKA_ID = 114625715;
const JIVO_WIDGET_ID = "DeHx9ZcLLI";

type Preferences = { analytics: boolean; chat: boolean };
type StoredChoice = Preferences & { savedAt: number };
type MetrikaFunction = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };

declare global {
  interface Window {
    ym?: MetrikaFunction;
    dataLayer?: unknown[];
    __aliraMetrikaScript?: HTMLScriptElement;
    __aliraJivoScript?: HTMLScriptElement;
    __aliraFieldMaskObserver?: MutationObserver;
    jivo_api?: { close?: () => void };
  }
}

const noOptionalServices: Preferences = { analytics: false, chat: false };

function readChoice(): StoredChoice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<StoredChoice>;
    if (typeof value.savedAt !== "number" || Date.now() - value.savedAt > CHOICE_TTL) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { analytics: value.analytics === true, chat: value.chat === true, savedAt: value.savedAt };
  } catch {
    return null;
  }
}

function maskFormFields() {
  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input:not([type="hidden"]), textarea'
  ).forEach((field) => field.classList.add("ym-disable-keys"));
}

function startMetrika() {
  if (window.__aliraMetrikaScript) return;

  maskFormFields();
  window.__aliraFieldMaskObserver = new MutationObserver(maskFormFields);
  window.__aliraFieldMaskObserver.observe(document.documentElement, { childList: true, subtree: true });

  const ym = function (...args: unknown[]) {
    (ym.a = ym.a || []).push(args);
  } as MetrikaFunction;
  ym.a = [];
  ym.l = Date.now();
  window.ym = ym;
  window.dataLayer = window.dataLayer || [];
  ym(METRIKA_ID, "init", {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: "dataLayer",
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });

  const script = document.createElement("script");
  script.id = "alira-yandex-metrika";
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
  window.__aliraMetrikaScript = script;
  document.head.appendChild(script);
}

function stopMetrika() {
  try {
    window.ym?.(METRIKA_ID, "destruct");
  } catch {}
  window.__aliraMetrikaScript?.remove();
  delete window.__aliraMetrikaScript;
  delete window.ym;
  window.__aliraFieldMaskObserver?.disconnect();
  delete window.__aliraFieldMaskObserver;

  const names = document.cookie.split(";").map((part) => part.trim().split("=")[0]).filter((name) => name.startsWith("_ym"));
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname}; SameSite=Lax`;
  }
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("_ym")) localStorage.removeItem(key);
    }
  } catch {}
}

function startJivo() {
  if (window.__aliraJivoScript) return;
  const script = document.createElement("script");
  script.id = "alira-jivo-chat";
  script.async = true;
  script.src = `https://code.jivo.ru/widget/${JIVO_WIDGET_ID}`;
  window.__aliraJivoScript = script;
  document.body.appendChild(script);
}

function stopJivo() {
  try {
    window.jivo_api?.close?.();
  } catch {}
  window.__aliraJivoScript?.remove();
  delete window.__aliraJivoScript;
  document.querySelectorAll('iframe[src*="jivo"], iframe[id*="jivo"], [id^="jivo"]').forEach((element) => element.remove());
}

export function PrivacySettingsButton() {
  return (
    <button
      type="button"
      className={styles.footerButton}
      onClick={() => window.dispatchEvent(new Event("alira:open-privacy-settings"))}
    >
      Настройки cookies
    </button>
  );
}

export function PrivacyControls() {
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(noOptionalServices);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice) {
      setPreferences({ analytics: choice.analytics, chat: choice.chat });
      setSaved(true);
    }
    setMounted(true);
    const openSettings = () => setSettingsOpen(true);
    window.addEventListener("alira:open-privacy-settings", openSettings);
    return () => window.removeEventListener("alira:open-privacy-settings", openSettings);
  }, []);

  useEffect(() => {
    if (!mounted || !saved) return;
    if (preferences.analytics) startMetrika();
    else stopMetrika();
    if (preferences.chat) startJivo();
    else stopJivo();
  }, [mounted, saved, preferences]);

  const save = (next: Preferences) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, savedAt: Date.now() } satisfies StoredChoice));
    } catch {}
    setPreferences(next);
    setSaved(true);
    setSettingsOpen(false);
  };

  if (!mounted) return null;

  return (
    <>
      {!saved && !settingsOpen && (
        <aside className={styles.notice} aria-label="Настройки cookies">
          <div className={styles.copy}>
            <strong>Настройки cookies</strong>
            <p>
              Необходимые технологии обеспечивают работу сайта. С вашего разрешения подключим Яндекс Метрику и чат Jivo.
              <Link href="/privacy#cookies"> Подробнее в политике</Link>.
            </p>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => save(noOptionalServices)}>Только необходимые</button>
            <button type="button" className={styles.primary} onClick={() => save({ analytics: true, chat: true })}>Разрешить аналитику и чат</button>
            <button type="button" className={styles.linkButton} onClick={() => setSettingsOpen(true)}>Настроить</button>
          </div>
        </aside>
      )}

      {settingsOpen && (
        <section className={styles.settings} aria-label="Выбор дополнительных сервисов">
          <div className={styles.settingsHeader}>
            <div>
              <strong>Настройки cookies</strong>
              <p>Необходимые технологии всегда включены. Остальные можно выключить.</p>
            </div>
            <button type="button" className={styles.close} onClick={() => setSettingsOpen(false)} aria-label="Закрыть настройки">×</button>
          </div>
          <label className={styles.option}>
            <span><strong>Необходимые</strong><small>Защита и работа сайта</small></span>
            <input type="checkbox" checked disabled aria-label="Необходимые технологии включены" />
          </label>
          <label className={styles.option}>
            <span><strong>Аналитика</strong><small>Яндекс Метрика и Вебвизор</small></span>
            <input type="checkbox" checked={preferences.analytics} onChange={(event) => setPreferences((current) => ({ ...current, analytics: event.target.checked }))} />
          </label>
          <label className={styles.option}>
            <span><strong>Онлайн-чат</strong><small>Jivo</small></span>
            <input type="checkbox" checked={preferences.chat} onChange={(event) => setPreferences((current) => ({ ...current, chat: event.target.checked }))} />
          </label>
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => save(noOptionalServices)}>Только необходимые</button>
            <button type="button" className={styles.primary} onClick={() => save(preferences)}>Сохранить выбор</button>
          </div>
        </section>
      )}
    </>
  );
}
