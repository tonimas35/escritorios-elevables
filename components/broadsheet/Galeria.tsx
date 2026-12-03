"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Foto principal de la ficha con las demás fotos del listado de Amazon debajo
 * (de la Creators API, ver lib/precios-hoy.ts). Al tocar una miniatura pasa a
 * ser la grande. Sin fotos de la API, solo la principal del JSON, como antes.
 */
export function Galeria({ principal, alt, fotos }: { principal: string; alt: string; fotos: string[] }) {
  const todas = [principal, ...fotos.filter((f) => f !== principal)].slice(0, 7);
  const [actual, setActual] = useState(0);
  return (
    <div>
      <div className="bs-marco" style={{ padding: 16 }}>
        <div style={{ height: "clamp(200px, 24vw, 280px)" }}>
          <Image
            src={todas[actual]}
            alt={actual === 0 ? alt : `${alt}: foto ${actual + 1} de ${todas.length} del listado de Amazon`}
            width={340}
            height={280}
            priority={actual === 0}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      </div>
      {todas.length > 1 && (
        <div role="list" aria-label="Más fotos" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))", gap: 8, marginTop: 10 }}>
          {todas.map((src, i) => (
            <button
              key={src}
              type="button"
              role="listitem"
              onClick={() => setActual(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === actual}
              style={{
                aspectRatio: "1",
                padding: 4,
                background: "var(--bs-crema, #fff)",
                border: i === actual ? "2px solid var(--bs-verde-botella)" : "1px solid var(--bs-neutro-300, #ddd)",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              <Image src={src} alt="" width={60} height={60} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </button>
          ))}
        </div>
      )}
      {todas.length > 1 && (
        <p className="bs-afiliado bs-afiliado-mini" style={{ marginTop: 6 }}>
          Fotos del listado de Amazon.
        </p>
      )}
    </div>
  );
}
