import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAvailableProducts, getProductBySlug } from "@/lib/products";
import { rutaFicha } from "@/lib/rutas";
import { coma, nota } from "@/lib/format";
import { FECHA_EN_FRASE } from "@/lib/fecha";
import { NOMBRE_FRANJA, posicionEnFranja } from "@/lib/nota";
import {
  anticolision,
  carga,
  franjaCorta,
  franjaPrecio,
  garantia,
  garantiaFrase,
  motorLargo,
  notaFranjas,
  recorrido,
  SIN_DATO,
  tablero,
} from "@/lib/ficha";
import { productSchema } from "@/lib/schema";
import type { Product } from "@/lib/types";
import { Cta } from "@/components/broadsheet/Cta";
import { Afiliado } from "@/components/broadsheet/Afiliado";
import { Firma } from "@/components/broadsheet/Firma";
import { PosicionNota } from "@/components/broadsheet/PosicionNota";

/**
 * FLEXISPOT vs MAIDeSITe, pareja a pareja (rehecha el 1/12/2026).
 *
 * La versión anterior enfrentaba el marco más barato de FLEXISPOT (EG1) con
 * uno de los más caros de MAIDeSITe (T2 Pro Plus): quien busca «flexispot vs
 * maidesite» quiere saber qué marca comprar con un presupuesto parecido, y la
 * página casi no generaba clics. Ahora compara tres parejas del mismo tipo:
 * marco de un motor, marco de doble motor y mesa completa con tablero.
 *
 * Todas las frases salen de los datos de cada ficha. Las notas no se comparan
 * entre franjas (METODO.md §5): cada modelo dice su posición en la suya.
 */

const SITE = "https://elevable.es";
const RUTA = "/flexispot-vs-maidesite";

export const metadata: Metadata = {
  title: "FLEXISPOT vs MAIDeSITe 2026: cuál comprar, pareja a pareja",
  description:
    "FLEXISPOT o MAIDeSITe comparando lo comparable: marco de un motor, marco de doble motor y mesa completa con tablero. Carga, altura, garantía, ruido y franja de precio, con los datos de cada ficha.",
  alternates: { canonical: RUTA },
};

const PAREJAS: { titulo: string; subtitulo: string; flexispot: string; maidesite: string }[] = [
  {
    titulo: "Marco de un motor",
    subtitulo: "La opción más barata de cada marca para poner tu propio tablero.",
    flexispot: "flexispot-eg1",
    maidesite: "maidesite-t1",
  },
  {
    titulo: "Marco de doble motor",
    subtitulo: "Más estable y con más carga, también sin tablero.",
    flexispot: "flexispot-e1-pro",
    maidesite: "maidesite-t2-pro-dual",
  },
  {
    titulo: "Mesa completa con tablero",
    subtitulo: "Las dos de 140x70 cm, listas para montar.",
    flexispot: "flexispot-140x70",
    maidesite: "maidesite-s2-pro",
  },
];

type Modelo = [string, Product];

export default function FlexispotVsMaidesitePage() {
  const disponibles = getAvailableProducts();
  const catalogo = disponibles.map(([, p]) => p);
  const activo = (slug: string): Modelo | null => {
    const x = getProductBySlug(slug);
    return x && x[1].disponible ? x : null;
  };
  const parejas = PAREJAS.map((par) => ({ ...par, fx: activo(par.flexispot), md: activo(par.maidesite) })).filter(
    (par): par is typeof par & { fx: Modelo; md: Modelo } => !!par.fx && !!par.md,
  );
  const modelos = parejas.flatMap((par) => [par.fx, par.md]);
  const fechaFranjas = notaFranjas(modelos.map(([, p]) => p));
  const nombre = (p: Product) => `${p.marca} ${p.modelo}`;
  const medio = (p: Product) =>
    p.precio_min !== null && p.precio_max !== null ? (p.precio_min + p.precio_max) / 2 : null;
  const enFranja = (p: Product) => {
    const x = posicionEnFranja(p, catalogo);
    return x ? `nº ${x.posicion} de ${x.de} en ${NOMBRE_FRANJA[x.franja].toLowerCase()}` : "sin franja verificada";
  };

  // Quién gana en cada dato de una pareja, o null si empatan o falta el dato.
  const masBarato = (a: Product, b: Product) => {
    const ma = medio(a);
    const mb = medio(b);
    return ma === null || mb === null || ma === mb ? null : ma < mb ? a : b;
  };
  const masCarga = (a: Product, b: Product) =>
    a.specs.peso_max_carga_kg === b.specs.peso_max_carga_kg ? null : a.specs.peso_max_carga_kg > b.specs.peso_max_carga_kg ? a : b;
  const masGarantia = (a: Product, b: Product) => {
    const ga = a.specs.garantia_anos;
    const gb = b.specs.garantia_anos;
    return ga === null || gb === null || ga === gb ? null : ga > gb ? a : b;
  };

  const diferencias = (a: Product, b: Product): string[] => {
    const frases: string[] = [];
    const barato = masBarato(a, b);
    frases.push(
      barato
        ? `Precio: el ${nombre(barato)} es el más barato de los dos (${franjaCorta(barato) ?? SIN_DATO} frente a ${franjaCorta(barato === a ? b : a) ?? SIN_DATO}).`
        : `Precio: están en la misma franja.`,
    );
    const cargado = masCarga(a, b);
    frases.push(
      cargado
        ? `Carga: el ${nombre(cargado)} declara ${carga(cargado)}, frente a los ${carga(cargado === a ? b : a)} del ${(cargado === a ? b : a).modelo}.`
        : `Carga: los dos declaran ${carga(a)}.`,
    );
    frases.push(`Altura: ${recorrido(a)} el ${a.modelo} y ${recorrido(b)} el ${b.modelo}.`);
    const ga = garantiaFrase(a);
    const gb = garantiaFrase(b);
    if (ga && gb) frases.push(`Garantía: el ${a.modelo}, ${ga}; el ${b.modelo}, ${gb}.`);
    const conRuido = [a, b].filter((p) => p.specs.ruido_db !== null);
    frases.push(
      conRuido.length === 2
        ? `Ruido: ${a.specs.ruido_db} dB el ${a.modelo} y ${b.specs.ruido_db} dB el ${b.modelo}.`
        : conRuido.length === 1
          ? `Ruido: solo el ${nombre(conRuido[0])} lo declara (${conRuido[0].specs.ruido_db} dB); del otro no hay dato y no lo suponemos.`
          : `Ruido: ninguna de las dos fichas lo declara.`,
    );
    return frases;
  };

  const filas: [string, (p: Product) => string][] = [
    ["Franja de precio", (p) => franjaCorta(p) ?? SIN_DATO],
    ["Posición en su franja", (p) => {
      const pos = posicionEnFranja(p, catalogo);
      return pos ? `${pos.posicion} de ${pos.de} · nota ${nota(p.puntuacion.total)}` : `Nota ${nota(p.puntuacion.total)}`;
    }],
    ["Tablero", tablero],
    ["Motor", motorLargo],
    ["Carga", carga],
    ["Recorrido", recorrido],
    ["Anticolisión", anticolision],
    ["Ruido", (p) => (p.specs.ruido_db !== null ? `${p.specs.ruido_db} dB` : SIN_DATO)],
    ["Garantía", garantia],
    ["Valoración en Amazon", (p) => `${coma(p.rating)}★`],
  ];

  const nombreO = (p: Product | null) => (p ? nombre(p) : "Empate");
  const resumen = parejas.map((par) => ({
    titulo: par.titulo,
    barato: nombreO(masBarato(par.fx[1], par.md[1])),
    carga: nombreO(masCarga(par.fx[1], par.md[1])),
    garantia: nombreO(masGarantia(par.fx[1], par.md[1])),
  }));

  const faq: { q: string; a: string }[] = [];
  if (parejas.length) {
    const baratos = parejas.map((par) => masBarato(par.fx[1], par.md[1])).filter((p): p is Product => !!p);
    const fxBarato = baratos.filter((p) => p.marca.toUpperCase() === "FLEXISPOT").length;
    faq.push(
      {
        q: "¿Qué es mejor, FLEXISPOT o MAIDeSITe?",
        a: `Depende del tipo de mesa y del presupuesto. ${parejas
          .map((par) => `En ${par.titulo.toLowerCase()}, el ${nombre(par.fx[1])} está ${enFranja(par.fx[1])} y el ${nombre(par.md[1])}, ${enFranja(par.md[1])}.`)
          .join(" ")} La nota solo se compara dentro de la misma franja de precio.`,
      },
      {
        q: "¿Cuál es más barato?",
        a: `En ${fxBarato} de las ${parejas.length} parejas, el FLEXISPOT. Las franjas se comprueban en Amazon con fecha; el precio del día solo es fiable allí.`,
      },
      {
        q: "¿Cuál tiene más garantía?",
        a: parejas
          .map((par) => `${par.titulo}: ${garantia(par.fx[1])} el ${par.fx[1].modelo}, ${garantia(par.md[1])} el ${par.md[1].modelo}.`)
          .join(" "),
      },
      {
        q: "¿Cuál es más silencioso?",
        a: `Solo se puede comparar donde las dos fichas declaran el ruido. ${parejas
          .map((par) => `${par.titulo}: ${par.fx[1].specs.ruido_db !== null ? `${par.fx[1].specs.ruido_db} dB` : SIN_DATO.toLowerCase()} el ${par.fx[1].modelo}, ${par.md[1].specs.ruido_db !== null ? `${par.md[1].specs.ruido_db} dB` : SIN_DATO.toLowerCase()} el ${par.md[1].modelo}.`)
          .join(" ")}`,
      },
    );
  }

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: "FLEXISPOT vs MAIDeSITe", item: `${SITE}${RUTA}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="bs-pagina">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {modelos.map(([asin, p]) => (
        <script
          key={asin}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema(asin, p, RUTA)) }}
        />
      ))}

      {/* ============================================================
          Nº 01 · La respuesta corta
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <p className="bs-kicker">Nº 01 · Comparativa</p>
        <h1 className="bs-h1" style={{ marginTop: 14, maxWidth: "22ch" }}>
          FLEXISPOT o MAIDeSITe: cuál comprar
        </h1>
        <p className="bs-standfirst" style={{ maxWidth: "54ch", marginTop: 18 }}>
          Solo tiene sentido comparar lo comparable: marco con marco y mesa con
          mesa del mismo tipo. Aquí van {parejas.length} parejas del catálogo,
          cada una con lo que declara su ficha.
        </p>
        <p style={{ fontSize: 14, marginTop: 14, color: "var(--bs-neutro-700)" }}>
          Actualizado en {FECHA_EN_FRASE}.{fechaFranjas && ` ${fechaFranjas}`}
        </p>

        <div style={{ overflowX: "auto", marginTop: 32 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr>
                {["Tipo de mesa", "Más barato", "Más carga", "Más garantía"].map((h) => (
                  <th key={h} scope="col" style={{ textAlign: "left", padding: "10px 12px 10px 0", fontWeight: 600 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {resumen.map((r) => (
                <tr key={r.titulo} style={{ borderTop: "var(--bs-filete-fino)" }}>
                  <th scope="row" style={{ textAlign: "left", padding: "10px 12px 10px 0", fontWeight: 400, color: "var(--bs-neutro-700)" }}>
                    <a href={`#${r.titulo.toLowerCase().replace(/\s+/g, "-")}`}>{r.titulo}</a>
                  </th>
                  <td style={{ padding: "10px 12px 10px 0" }}>{r.barato}</td>
                  <td style={{ padding: "10px 12px 10px 0" }}>{r.carga}</td>
                  <td style={{ padding: "10px 12px 10px 0" }}>{r.garantia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-end" style={{ gap: "16px 40px", marginTop: 28 }}>
          <div style={{ flex: "1 1 320px", maxWidth: "62ch" }}>
            <Afiliado />
          </div>
          <Firma total={catalogo.length} />
        </div>
      </section>

      {/* ============================================================
          Nº 02–04 · Una sección por pareja
          ============================================================ */}
      {parejas.map((par, i) => (
        <section key={par.titulo} id={par.titulo.toLowerCase().replace(/\s+/g, "-")} className="bs-contenido bs-seccion">
          <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
            <p className="bs-kicker">Nº {String(i + 2).padStart(2, "0")} · {par.titulo}</p>
            <h2 className="bs-h2" style={{ marginTop: 12 }}>
              {nombre(par.fx[1])} o {nombre(par.md[1])}
            </h2>
            <p className="bs-cuerpo" style={{ marginTop: 10, maxWidth: "62ch", color: "var(--bs-neutro-800)" }}>
              {par.subtitulo}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                gap: "32px var(--bs-hueco-columnas)",
                marginTop: 28,
              }}
            >
              {[par.fx, par.md].map(([asin, p]) => {
                const ruta = rutaFicha(p);
                return (
                  <div key={asin} className="bs-camino">
                    <div className="bs-marco" style={{ padding: 10 }}>
                      <div style={{ height: 130 }}>
                        <Image
                          src={p.imagen}
                          alt={p.imagen_alt}
                          width={280}
                          height={130}
                          priority={i === 0}
                          style={{ width: "100%", height: "100%", objectFit: "contain" }}
                        />
                      </div>
                    </div>
                    <h3 className="bs-h3">{ruta ? <Link href={ruta}>{nombre(p)}</Link> : nombre(p)}</h3>
                    <PosicionNota producto={p} catalogo={catalogo} tamano="44px" />
                    {franjaPrecio(p) && <p className="bs-afiliado bs-afiliado-mini">{franjaPrecio(p)}</p>}
                    <Cta asin={asin} ancho mini />
                  </div>
                );
              })}
            </div>

            <ul className="flex flex-col" style={{ gap: 10, marginTop: 28, maxWidth: "66ch", paddingLeft: 14, borderLeft: "2px solid var(--bs-verde-botella)" }}>
              {diferencias(par.fx[1], par.md[1]).map((f) => (
                <li key={f} className="bs-cuerpo" style={{ color: "var(--bs-neutro-800)" }}>
                  {f}
                </li>
              ))}
            </ul>

            <div style={{ overflowX: "auto", marginTop: 28 }}>
              <table style={{ width: "100%", minWidth: 480, borderCollapse: "collapse", fontSize: 15 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "10px 12px 10px 0" }} />
                    {[par.fx, par.md].map(([asin, p]) => (
                      <th key={asin} scope="col" style={{ textAlign: "left", padding: "10px 12px", fontWeight: 600 }}>
                        {nombre(p)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filas.map(([etiqueta, valor]) => (
                    <tr key={etiqueta} style={{ borderTop: "var(--bs-filete-fino)" }}>
                      <th scope="row" style={{ textAlign: "left", padding: "10px 12px 10px 0", fontWeight: 400, color: "var(--bs-neutro-700)" }}>
                        {etiqueta}
                      </th>
                      {[par.fx, par.md].map(([asin, p]) => (
                        <td key={asin} style={{ padding: "10px 12px" }}>
                          {valor(p)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ))}

      {/* ============================================================
          Preguntas frecuentes
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº {String(parejas.length + 2).padStart(2, "0")} · Preguntas frecuentes</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            FLEXISPOT o MAIDeSITe, en corto
          </h2>
          <div className="flex flex-col" style={{ gap: "var(--bs-hueco-bloques)", marginTop: 36 }}>
            {faq.map((f) => (
              <div key={f.q} className="flex flex-wrap" style={{ gap: "clamp(12px, 3vw, 40px)" }}>
                <h3 className="bs-h3" style={{ flex: "1 1 260px" }}>
                  {f.q}
                </h3>
                <p className="bs-cuerpo" style={{ flex: "1 1 380px" }}>
                  {f.a}
                </p>
              </div>
            ))}
          </div>

          <p className="bs-afiliado" style={{ marginTop: 32, maxWidth: "66ch" }}>
            {fechaFranjas && `${fechaFranjas} `}«Sin dato» significa que la ficha del fabricante no lo declara; no lo
            estimamos. La nota se mide dentro de cada franja de precio, así que no se compara entre modelos de franjas
            distintas.
          </p>

          <h3 className="bs-h3" style={{ marginTop: 56 }}>
            Sigue leyendo
          </h3>
          <ul className="flex flex-col" style={{ gap: 10, marginTop: 14, fontSize: 16 }}>
            <li>
              <Link href="/mejor-escritorio-elevable">Los mejores escritorios elevables de 2026</Link>: todo el catálogo, franja a franja.
            </li>
            <li>
              <Link href="/sanodesk-vs-flexispot">SANODESK vs FLEXISPOT</Link>: la otra comparativa de marcas.
            </li>
            <li>
              <Link href="/bases-elevables">Bases elevables</Link>: los marcos sin tablero, todos juntos.
            </li>
            <li>
              <Link href="/metodologia">Metodología</Link>: cómo se calcula la nota y qué no hacemos.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
