"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Aviso de cookies (desde el 3/12/2026; antes GA4 se cargaba sin preguntar).
 * Google Analytics solo se carga si la persona acepta. Aceptar y rechazar
 * pesan lo mismo, y la elección se puede cambiar desde el aviso legal.
 * Mismo planteamiento que respirable.es.
 */
export const GA_ID = "G-DYSVBYSJN7";
const CLAVE = "elevable-cookies";

type Eleccion = "si" | "no" | null;

function leer(): Eleccion {
  try {
    const v = window.localStorage.getItem(CLAVE);
    return v === "si" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

function guardar(v: "si" | "no") {
  try {
    window.localStorage.setItem(CLAVE, v);
  } catch {
    // Sin almacenamiento, la elección vale solo para esta visita.
  }
}

function cargarAnalitica() {
  if (document.getElementById("ga4")) return;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function AvisoCookies() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const e = leer();
    if (e === "si") cargarAnalitica();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else if (e === null) setVisible(true);
  }, []);

  if (!visible) return null;

  const elegir = (v: "si" | "no") => {
    guardar(v);
    if (v === "si") cargarAnalitica();
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Aviso de cookies"
      style={{
        position: "fixed",
        left: 16,
        right: 16,
        bottom: 16,
        zIndex: 50,
        maxWidth: 620,
        margin: "0 auto",
        background: "var(--bs-crema)",
        border: "2px solid var(--bs-tinta)",
        borderRadius: "var(--bs-radio)",
        padding: 18,
        display: "flex",
        flexWrap: "wrap",
        gap: "14px 24px",
        alignItems: "center",
        fontSize: 15,
        lineHeight: 1.45,
      }}
    >
      <p style={{ flex: "1 1 280px" }}>
        Usamos cookies de Google Analytics para saber qué páginas se leen, solo si las aceptas.{" "}
        <Link href="/aviso-legal#cookies" className="underline">
          Qué cookies y para qué
        </Link>
        .
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="bs-cta bs-cta-mini" onClick={() => elegir("no")}>
          Rechazar
        </button>
        <button type="button" className="bs-cta bs-cta-mini" onClick={() => elegir("si")}>
          Aceptar
        </button>
      </div>
    </div>
  );
}

/** Para el aviso legal: borra la elección y vuelve a preguntar. */
export function CambiarCookies() {
  return (
    <button
      type="button"
      className="bs-cta bs-cta-mini"
      onClick={() => {
        try {
          window.localStorage.removeItem(CLAVE);
        } catch {
          // Nada que borrar.
        }
        window.location.reload();
      }}
    >
      Cambiar mi elección de cookies
    </button>
  );
}
