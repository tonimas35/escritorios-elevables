import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { coma, nota } from "@/lib/format";
import {
  carga,
  caminos,
  dudas,
  etiquetasSpec,
  metaFila,
  motorCorto,
  exclusion,
  franjaPrecio,
  franjaCorta,
  notaFranjas,
  publicable,
  recorrido,
  garantia,
  tablero,
  standfirst,
  tituloModelo,
} from "@/lib/ficha";
import { Cifra } from "@/components/broadsheet/Cifra";
import { Cta } from "@/components/broadsheet/Cta";
import { PrecioHoy } from "@/components/broadsheet/PrecioHoy";
import { Afiliado } from "@/components/broadsheet/Afiliado";
import { Firma } from "@/components/broadsheet/Firma";
import { Comparativa, type FilaComparativa } from "@/components/broadsheet/Comparativa";
import { CRITERIOS } from "@/lib/metodologia";
import { NOMBRE_FRANJA, posicionEnFranja, type Franja } from "@/lib/nota";
import { infoFranja } from "@/lib/comparativa";
import { PosicionNota, RotuloFranja } from "@/components/broadsheet/PosicionNota";
import { CtaFijo } from "@/components/broadsheet/CtaFijo";
import { Cuadros, PASTEL } from "@/components/broadsheet/Cuadros";
import { rutaFicha } from "@/lib/rutas";
import { ANIO } from "@/lib/fecha";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  const catalogo = getAllProducts()
    .filter(([, p]) => p.disponible)
    .sort(([, a], [, b]) => b.puntuacion.total - a.puntuacion.total);

  const tresCaminos = caminos(catalogo);
  const notaPrecios = notaFranjas(catalogo.map(([, p]) => p));
  const productos = catalogo.map(([, p]) => p);
  // Lo que declaran las fichas, en cuadraditos (sección Nº 05).
  const conAnti = productos.filter((p) => p.specs.sistema_anticolision === true).length;
  const dobles = productos.filter((p) => p.specs.tipo_motor === "doble").length;
  const conGarantia = productos.filter((p) => p.specs.garantia_anos !== null).length;
  const enCuadros = [
    {
      id: "anticolision",
      pregunta: "¿Para si choca con algo?",
      grupos: [
        { n: conAnti, color: PASTEL.azul, texto: "Declaran anticolisión" },
        { n: productos.length - conAnti, color: PASTEL.arena, texto: "No lo dicen" },
      ],
    },
    {
      id: "motor",
      pregunta: "¿Uno o dos motores?",
      grupos: [
        { n: productos.length - dobles, color: PASTEL.azul, texto: "Un motor" },
        { n: dobles, color: PASTEL.lavanda, texto: "Doble motor" },
      ],
    },
    {
      id: "garantia",
      pregunta: "¿Garantía por escrito?",
      grupos: [
        { n: conGarantia, color: PASTEL.verde, texto: "Declaran los años" },
        { n: productos.length - conGarantia, color: PASTEL.arena, texto: "No los dicen (la legal, 3 años)" },
      ],
    },
  ];
  // El primero de cada franja, en el orden de las franjas.
  const primeros = (Object.keys(NOMBRE_FRANJA) as Franja[]).flatMap((f) =>
    catalogo.filter(([, p]) => {
      const pos = posicionEnFranja(p, productos);
      return pos?.franja === f && pos.posicion === 1;
    }),
  );

  // Seccion 3: el nº 1 de la franja B y sus dos siguientes, no la nota mas
  // alta del catalogo, que mezclaria gamas (METODO.md §5). Si la franja B
  // se quedara vacia, el primero de la primera franja con modelos.
  const enFranja = (f: Franja) =>
    catalogo
      .map(([asin, p]) => ({ asin, p, pos: posicionEnFranja(p, productos) }))
      .filter((x) => x.pos?.franja === f)
      .sort((a, b) => a.pos!.posicion - b.pos!.posicion)
      .map(({ asin, p }): [string, typeof p] => [asin, p]);
  const franjaDestacada: Franja = enFranja("B").length
    ? "B"
    : (posicionEnFranja(primeros[0][1], productos)?.franja ?? "B");
  const grupoDestacado = enFranja(franjaDestacada);
  const [asinTop, top] = grupoDestacado[0] ?? primeros[0];

  // Atajos de arriba: llevan a quien ya sabe lo que busca directo a la
  // ficha del modelo que le toca, con su CTA. Salen del catálogo, como los
  // caminos: el nº 1 de la franja A y el camino de más carga.
  const primeroA = primeros.find(([, p]) => posicionEnFranja(p, productos)?.franja === "A");
  const caminoCarga = tresCaminos.find((c) => c.etiqueta === "Dos monitores o setup grande");
  const atajos = [
    { texto: "Barato, hasta 120 €", href: (primeroA && rutaFicha(primeroA[1])) || "/escritorio-elevable-barato" },
    { texto: "Grande, para dos monitores", href: (caminoCarga && rutaFicha(caminoCarga.producto)) || "/mejor-escritorio-elevable" },
    { texto: "Solo la base, con mi tablero", href: "/bases-elevables" },
    { texto: "No lo sé, ayúdame a elegir", href: "/que-escritorio-elevable-comprar" },
  ];
  const podio = grupoDestacado.slice(1, 3);
  const prosTop = top.pros.filter(publicable).slice(0, 3);
  const exclusionTop = exclusion(top);
  const empateTop = posicionEnFranja(top, productos)?.empateCon ?? [];

  const tresDudas = dudas(catalogo);

  // Datos estructurados de lo que la home ya enseña: el nº 1 de cada franja
  // (seccion 1) y las tres dudas (seccion 5). Buscadores y asistentes de IA
  // citan mejor lo que esta declarado; no se declara nada que no sea visible.
  const SITE = "https://elevable.es";
  const schemaHome = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: `Los mejores escritorios elevables de ${ANIO}, franja a franja`,
        // Franjas distintas no se ordenan entre si (METODO.md §5).
        itemListOrder: "https://schema.org/ItemListUnordered",
        numberOfItems: primeros.length,
        itemListElement: primeros.map(([, p], i) => {
          const pos = posicionEnFranja(p, productos);
          const ruta = rutaFicha(p);
          return {
            "@type": "ListItem",
            position: i + 1,
            name: `${p.marca} ${p.modelo}`,
            description: `Nº 1 de ${pos!.de} · ${NOMBRE_FRANJA[pos!.franja]}. Nota ${nota(p.puntuacion.total)} sobre 10.`,
            url: ruta ? `${SITE}${ruta}` : `${SITE}/mejor-escritorio-elevable#${p.slug}`,
          };
        }),
      },
      {
        "@type": "FAQPage",
        mainEntity: tresDudas.map((d) => ({
          "@type": "Question",
          name: d.pregunta,
          acceptedAnswer: {
            "@type": "Answer",
            text: [
              ...d.parrafos,
              ...(d.enlace ? [`${d.enlace.previo} ${d.enlace.texto} ${d.enlace.posterior}`] : []),
            ].join(" "),
          },
        })),
      },
    ],
  };

  const filas: FilaComparativa[] = catalogo.map(([asin, p]) => ({
    asin,
    nombre: `${p.marca} ${p.modelo}`,
    ruta: rutaFicha(p),
    imagen: p.imagen,
    alt: p.imagen_alt,
    nota: nota(p.puntuacion.total),
    notaNum: p.puntuacion.total,
    rating: coma(p.rating),
    motor: motorCorto(p),
    carga: p.specs.peso_max_carga_kg,
    cargaTxt: carga(p),
    ancho: p.specs.ancho_tablero_cm,
    tablero: p.incluye_tablero,
    tableroTxt: tablero(p),
    recorrido: recorrido(p),
    garantia: garantia(p),
    franja: franjaCorta(p),
    ...infoFranja(p, productos),
  }));

  return (
    <div className="bs-pagina">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaHome) }} />
      {/* ============================================================
          Nº 01 · Veredicto
          ============================================================ */}
      {/* Menos aire arriba en pantallas anchas, para que en un PC se vean
          los escritorios sin hacer scroll. En móvil se queda en 52px. */}
      <section className="bs-contenido bs-seccion" style={{ paddingTop: "clamp(52px, 4vw, 56px)" }}>
        <p className="bs-kicker">Nº 01 · Veredicto</p>

        {/* Sin un "mejor" absoluto: las notas de gamas distintas no se
            comparan, así que el veredicto es el primero de cada franja
            (METODO.md §5, "Cómo se publica la nota"). */}
        <h1 className="bs-h1" style={{ marginTop: 14, maxWidth: "30ch" }}>
          Los mejores escritorios elevables de {ANIO},{" "}
          <span className="bs-fluor">franja a franja</span>
        </h1>

        <p className="bs-standfirst" style={{ maxWidth: "62ch", marginTop: 18 }}>
          Cada escritorio se mide contra lo que se puede esperar por su precio.
          Estos son los primeros de cada franja.
        </p>

        {/* Atajos: quien ya sabe lo que busca va directo a su modelo. */}
        <nav aria-label="¿Qué buscas?" style={{ marginTop: 28 }}>
          <p className="bs-etiqueta" style={{ marginBottom: 10 }}>¿Qué buscas?</p>
          <div className="bs-atajos">
            {atajos.map((a) => (
              <Link key={a.texto} href={a.href} className="bs-atajo">
                {a.texto}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Cinco franjas: en escritorio van de tres en tres (el CTA no cabe
            en un cuarto de ancho); en tableta, de dos; en móvil, una. */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
            gap: "32px var(--bs-hueco-columnas)",
            marginTop: 36,
          }}
        >
          {primeros.map(([asin, p]) => (
            <div key={asin} className="bs-camino">
              <div className="bs-marco" style={{ padding: 10 }}>
                <div style={{ height: 130 }}>
                  <Image
                    src={p.imagen}
                    alt={p.imagen_alt}
                    width={280}
                    height={130}
                    priority
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
              </div>

              <div>
                <RotuloFranja producto={p} catalogo={productos} />
                <h2 className="bs-h3" style={{ marginTop: 4 }}>
                  {p.marca} {p.modelo}
                </h2>
              </div>

              <PosicionNota producto={p} catalogo={productos} sinCifra />

              {franjaPrecio(p) && (
                <p className="bs-afiliado bs-afiliado-mini">{franjaPrecio(p)}</p>
              )}

              <Cta asin={asin} ancho mini />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end" style={{ gap: "16px 40px", marginTop: 28 }}>
          <div style={{ flex: "1 1 320px", maxWidth: "62ch" }}>
            <Afiliado />
          </div>
          <Firma total={catalogo.length} />
        </div>
      </section>

      {/* ============================================================
          Nº 02 · Tres caminos
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº 02 · Tres caminos</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            Según lo que necesites
          </h2>
          <p className="bs-cuerpo" style={{ maxWidth: "58ch", marginTop: 16, color: "var(--bs-neutro-800)" }}>
            El precio lo ordenan las franjas de arriba; lo que decide dentro de
            ellas es el uso. Estas son las tres decisiones reales.
          </p>

          <div className="bs-caminos" style={{ marginTop: 40 }}>
            {tresCaminos.map((camino) => (
              <div key={camino.asin} className="bs-camino">
                <div>
                  <p className="bs-etiqueta">{camino.etiqueta}</p>
                  <p style={{ fontSize: 14, color: "var(--bs-neutro-700)", marginTop: 4 }}>
                    {camino.subtitulo}
                  </p>
                </div>

                <div className="bs-marco" style={{ padding: 10 }}>
                  <div style={{ height: 130 }}>
                    <Image
                      src={camino.producto.imagen}
                      alt={camino.producto.imagen_alt}
                      width={280}
                      height={130}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </div>
                </div>

                <h3 className="bs-h3">
                  {camino.producto.marca} {camino.producto.modelo}
                </h3>

                <p style={{ fontSize: 15, color: "var(--bs-neutro-700)" }}>
                  Nota <strong style={{ color: "var(--bs-tinta)" }}>{nota(camino.producto.puntuacion.total)}</strong>
                  {" · "}
                  {coma(camino.producto.rating)}★ en Amazon
                  {primeros.some(([asin]) => asin === camino.asin) && (
                    <span style={{ color: "var(--bs-tinta)" }}> · nº 1 de su franja</span>
                  )}
                </p>

                <p style={{ fontSize: 16, lineHeight: 1.55 }}>{camino.texto}</p>

                <PrecioHoy producto={camino.producto} />

                <Cta asin={camino.asin} ancho mini />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          Nº 03 · El podio
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº 03 · El podio</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            {NOMBRE_FRANJA[franjaDestacada]}, en detalle
          </h2>

          <div className="bs-tarjeta" style={{ marginTop: 32 }}>
            <div className="flex items-center gap-4" style={{ marginBottom: 22 }}>
              <Cifra valor="01" tamano="40px" fondo="var(--bs-superficie)" />
              <span className="bs-sello">Nº 1 de su franja</span>
            </div>

            <div className="flex flex-wrap" style={{ gap: "clamp(20px, 3vw, 36px)" }}>
              <div style={{ flex: "0 1 250px" }}>
                <div className="bs-marco" style={{ padding: 14 }}>
                  <div style={{ height: 190 }}>
                    <Image
                      src={top.imagen}
                      alt={top.imagen_alt}
                      width={250}
                      height={190}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </div>
                </div>
                {/* La cifra grande de la tarjeta ya es la posicion ("01");
                    la nota va en texto (METODO.md §5). */}
                <p style={{ fontSize: 15, marginTop: 14, color: "var(--bs-neutro-700)" }}>
                  Nota <strong style={{ color: "var(--bs-tinta)" }}>{nota(top.puntuacion.total)}</strong> sobre 10
                  {" · "}
                  {coma(top.rating)}★ en Amazon
                </p>
                {empateTop.length > 0 && (
                  <p style={{ fontSize: 13, lineHeight: 1.4, marginTop: 8, color: "var(--bs-neutro-700)" }}>
                    Empate técnico con {empateTop.map((q) => `${q.marca} ${q.modelo}`).join(", ").replace(/, ([^,]*)$/, " y $1")}.
                  </p>
                )}
              </div>

              <div style={{ flex: "1 1 340px" }}>
                <p
                  style={{
                    fontSize: 12,
                    letterSpacing: "var(--bs-track-riel)",
                    textTransform: "uppercase",
                    color: "var(--bs-neutro-700)",
                  }}
                >
                  {top.marca}
                </p>
                <h3 className="bs-h3" style={{ marginTop: 6 }}>
                  {tituloModelo(top)}
                </h3>

                {/* publicable() descarta el `veredicto` si trae un precio suelto
                    dentro; entonces cae al resumen compuesto con specs, que dice
                    lo mismo sin cifras que caducan. Hoy todos lo pasan. */}
                <p
                  style={{
                    fontSize: "clamp(16px, 1.6vw, 18px)",
                    lineHeight: 1.55,
                    marginTop: 14,
                  }}
                >
                  {publicable(top.veredicto) ? top.veredicto : standfirst(top)}
                </p>

                <div className="flex flex-wrap" style={{ gap: 7, marginTop: 18 }}>
                  {etiquetasSpec(top).map((e) => (
                    <span key={e} className="bs-spec">
                      {e}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col" style={{ gap: 8, marginTop: 20 }}>
                  {prosTop.map((pro) => (
                    <p key={pro} className="bs-pro">
                      <span aria-hidden="true">✓</span>
                      <span>{pro}</span>
                    </p>
                  ))}
                </div>

                {exclusionTop && (
                  <p className="bs-exclusion" style={{ marginTop: 18, fontSize: 15 }}>
                    {exclusionTop.arranque && <strong>{exclusionTop.arranque}</strong>}{" "}
                    {exclusionTop.motivo}
                  </p>
                )}

                <div style={{ marginTop: 24 }}>
                  <Cta asin={asinTop} ancho />
                </div>
              </div>
            </div>
          </div>

          {podio.length > 0 && (
            <p className="bs-kicker" style={{ marginTop: 44, marginBottom: 6 }}>
              Los siguientes de la franja
            </p>
          )}
          {podio.map(([asin, p], i) => (
            <div key={asin} className="bs-fila">
              <Cifra valor={String(i + 2).padStart(2, "0")} tamano="26px" />
              <div className="bs-marco" style={{ padding: 6, flex: "0 0 auto" }}>
                <div style={{ width: 62, height: 56 }}>
                  <Image
                    src={p.imagen}
                    alt={p.imagen_alt}
                    width={62}
                    height={56}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
              </div>
              <div style={{ flex: "1 1 220px" }}>
                <p style={{ fontSize: 16, fontWeight: 600 }}>
                  {p.marca} {p.modelo}
                </p>
                <p style={{ fontSize: 13, color: "var(--bs-neutro-700)" }}>{metaFila(p)}</p>
                {p.define && (
                  <p style={{ fontSize: 14, marginTop: 4 }}>{p.define}</p>
                )}
              </div>
              <span style={{ fontSize: 22, fontWeight: 700 }}>{nota(p.puntuacion.total)}</span>
              <Cta asin={asin} mini />
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          Nº 04 · Comparativa
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº 04 · Comparativa</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            Los {catalogo.length} modelos analizados
          </h2>

          <Comparativa filas={filas} />

          <p className="bs-afiliado" style={{ marginTop: 20, maxWidth: "66ch" }}>
            Nota sobre 10 según nuestra <a href="#metodologia">metodología</a>.
            {notaPrecios && ` ${notaPrecios}`} Todos los enlaces son de afiliado: si
            compras, Amazon nos paga una comisión y tú pagas lo mismo.
          </p>
        </div>
      </section>

      {/* ============================================================
          Nº 05 · Antes de comprar
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº 05 · Antes de comprar</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            Las tres dudas de siempre
          </h2>

          {/* El catálogo en cuadraditos, como en los carruseles: un cuadrado
              por modelo, con lo que declara su ficha. */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
              gap: 16,
              marginTop: 28,
            }}
          >
            {enCuadros.map((c) => (
              <div key={c.id} className="bs-tarjeta" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
                <p className="bs-h3" style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>{c.pregunta}</p>
                <Cuadros id={c.id} grupos={c.grupos} />
              </div>
            ))}
          </div>
          <p className="bs-cuerpo" style={{ marginTop: 12, fontSize: 14, color: "var(--bs-neutro-800)" }}>
            Un cuadrado por cada uno de los {productos.length} modelos del catálogo, con lo que declara su ficha.
          </p>

          <div
            className="flex flex-col"
            style={{ gap: "var(--bs-hueco-bloques)", marginTop: 36 }}
          >
            {tresDudas.map((duda) => (
              <div
                key={duda.pregunta}
                className="flex flex-wrap"
                style={{ gap: "clamp(12px, 3vw, 40px)" }}
              >
                <h3 className="bs-h3" style={{ flex: "1 1 260px" }}>
                  {duda.pregunta}
                </h3>
                <div style={{ flex: "1 1 380px" }}>
                  {duda.parrafos.map((parrafo, i) => (
                    <p
                      key={i}
                      className="bs-cuerpo"
                      style={{
                        marginTop: i === 0 ? 0 : 14,
                        color: i === 0 ? "var(--bs-tinta)" : "var(--bs-neutro-800)",
                      }}
                    >
                      {parrafo}
                    </p>
                  ))}
                  {duda.enlace && (
                    <p className="bs-cuerpo" style={{ marginTop: 14, color: "var(--bs-neutro-800)" }}>
                      {duda.enlace.previo}{" "}
                      <Link href={duda.enlace.href}>{duda.enlace.texto}</Link>{" "}
                      {duda.enlace.posterior}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          Nº 06 · Metodología
          ============================================================ */}
      <section className="bs-contenido bs-seccion" id="metodologia">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Nº 06 · Metodología</p>
          <h2 className="bs-h2" style={{ marginTop: 12 }}>
            Cómo analizamos los escritorios
          </h2>

          <p
            className="bs-standfirst"
            style={{ marginTop: 18, fontWeight: 600, color: "var(--bs-tinta)" }}
          >
            No probamos los escritorios físicamente. Conviene decirlo antes que nada.
          </p>
          <p className="bs-cuerpo" style={{ maxWidth: "62ch", marginTop: 14, color: "var(--bs-neutro-800)" }}>
            Elevable es un trabajo de análisis de datos, no un laboratorio.
            Reunimos las especificaciones de {catalogo.length} escritorios, las
            contrastamos con lo que declara cada fabricante en Amazon y las
            ordenamos con un criterio explícito. Nos parece más útil eso que una
            reseña que finge haber usado quince escritorios distintos.
          </p>

          <div className="flex flex-wrap" style={{ gap: "var(--bs-hueco-columnas)", marginTop: 40 }}>
            <div style={{ flex: "1 1 320px" }}>
              <h3 className="bs-h3">Cómo puntuamos</h3>
              <p className="bs-cuerpo" style={{ marginTop: 12, color: "var(--bs-neutro-800)" }}>
                Cada modelo recibe una nota sobre 10 en cinco apartados, calculada
                a partir de sus datos con una{" "}
                <Link href="/metodologia" className="underline">
                  fórmula publicada
                </Link>
. Cada escritorio se mide contra lo que se puede esperar en su gama
                de precio, no contra el más caro del mercado.
              </p>
              <div className="flex flex-col" style={{ gap: 16, marginTop: 20 }}>
                {CRITERIOS.map((c) => (
                  <div
                    key={c.nombre}
                    style={{ paddingLeft: 14, borderLeft: "2px solid var(--bs-verde-botella)" }}
                  >
                    <p style={{ fontSize: 16, fontWeight: 600 }}>
                      {c.nombre}{" "}
                      <span style={{ fontWeight: 400, color: "var(--bs-neutro-700)" }}>
                        · {Math.round(c.peso * 100)} %
                      </span>
                    </p>
                    <p style={{ fontSize: 15, color: "var(--bs-neutro-800)", marginTop: 2 }}>
                      {c.base}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ flex: "1 1 320px" }}>
              <h3 className="bs-h3">De dónde salen los datos</h3>
              <ul className="flex flex-col" style={{ gap: 12, marginTop: 14, fontSize: 15 }}>
                <li>
                  <strong>Especificaciones:</strong> ficha del fabricante en Amazon
                  España. Altura, carga, motor, velocidad, ruido, memorias y garantía.
                </li>
                <li>
                  <strong>Valoraciones:</strong> nota media de Amazon España,
                  redondeada a la baja porque solo puede subir.
                </li>
                <li>
                  <strong>Precios:</strong> el de hoy lo da Amazon, con la hora
                  en que lo consultamos, y al lado va la franja en la que suele
                  estar cada modelo, para saber si es buen momento. Si Amazon no
                  nos da el de hoy, solo enseñamos la franja con su fecha.
                </li>
              </ul>

              <h3 className="bs-h3" style={{ marginTop: 30 }}>
                Cómo se financia esto
              </h3>
              <p style={{ fontSize: 15, marginTop: 12, color: "var(--bs-neutro-800)" }}>
                Con comisiones de afiliado de Amazon. Si compras a través de un
                enlace de la web, Amazon nos paga un porcentaje y tú pagas lo mismo.
                No cobramos de ninguna marca ni aceptamos productos a cambio de
                reseñas, entre otras cosas porque no hacemos reseñas de uso. El
                orden de los modelos sale de la puntuación, no de la comisión, que
                en escritorios es el mismo porcentaje para todas las marcas.
              </p>

              <div style={{ marginTop: 26 }}>
                <Firma total={catalogo.length} />
              </div>
            </div>
          </div>

          {/* La matriz de notas por apartado queda fuera de alcance por
              decision del proyecto (design-ref/README.md). */}
        </div>
      </section>

      <CtaFijo asin={asinTop} nombre={`${top.marca} ${top.modelo}`} etiqueta={`Nº 1 · ${NOMBRE_FRANJA[franjaDestacada]}`} />
    </div>
  );
}
