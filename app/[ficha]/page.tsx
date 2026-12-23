import type { Metadata } from "next";
import type { Product } from "@/lib/types";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllProducts } from "@/lib/products";
import { fichaPorSegmento, fichasDePlantilla } from "@/lib/rutas";
import { coma, nota } from "@/lib/format";
import { anticolision, exclusion, franjaPrecio, garantia, metaFila, motorLargo, publicable, recorrido, SIN_DATO, standfirst } from "@/lib/ficha";
import { NOMBRE_FRANJA, posicionEnFranja } from "@/lib/nota";
import { productSchema } from "@/lib/schema";
import { alternativas } from "@/lib/alternativas";
import { rutaFicha } from "@/lib/rutas";
import { CRITERIOS } from "@/lib/metodologia";
import Link from "next/link";
import { Cta } from "@/components/broadsheet/Cta";
import { PrecioHoy, RankingAmazon } from "@/components/broadsheet/PrecioHoy";
import { Galeria } from "@/components/broadsheet/Galeria";
import { sinStock } from "@/lib/amazon-datos";
import { precioHoy } from "@/lib/precios-hoy";
import { Afiliado } from "@/components/broadsheet/Afiliado";
import { Firma } from "@/components/broadsheet/Firma";
import { PosicionNota } from "@/components/broadsheet/PosicionNota";
import { TableroEscala } from "@/components/broadsheet/TableroEscala";

/**
 * Plantilla de ficha de modelo (design-ref/code/README.md, pantalla 2).
 *
 * Sirve `/{slug}-opiniones` para cada modelo con `titular` aprobado que no
 * tenga review propia (lib/rutas.ts). Cualquier otra URL que caiga aqui es
 * un 404: las paginas estaticas del sitio tienen prioridad sobre esta ruta.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return fichasDePlantilla().map((f) => ({ ficha: f.segmento }));
}

type Props = { params: Promise<{ ficha: string }> };

/**
 * El título de Google. Los completos empiezan por «Escritorio elevable» y
 * llevan la medida del tablero, porque se busca así («escritorio elevable
 * 140x70»: Semrush, 2/11/2026). Los marcos empiezan por el modelo, que es
 * como se buscan («flexispot e1 pro»).
 *
 * Desde el 3/12/2026 terminan en «opiniones y precio hoy» en vez de
 * «opiniones 2026»: la ficha enseña el precio de hoy de la Creators API, y
 * fichas en primera página de Google con un CTR muy bajo (SANODESK 140: 239
 * impresiones, posición 8,2 y ningún clic en 28 días) necesitaban un motivo
 * para pulsar. El precio no va en el título ni en la descripción: Google los
 * guarda días y Amazon exige la hora junto a cada precio.
 *
 * `conPrecio`: solo promete el precio de hoy si la ficha lo enseña. Si Amazon
 * quita el acceso a la API, el título dice «precio habitual», que es la
 * franja, y no engaña.
 */
function tituloSeo(p: Product, conPrecio: boolean): string {
  const fin = conPrecio ? "opiniones y precio hoy" : "opiniones y precio habitual";
  if (p.incluye_tablero) {
    const medida = `${p.specs.ancho_tablero_cm}x${p.specs.profundidad_tablero_cm}`;
    const modelo = p.modelo.includes(medida) ? p.modelo : `${p.modelo} ${medida}`;
    return `Escritorio elevable ${p.marca} ${modelo}: ${fin}`;
  }
  const tipo = /marco/i.test(p.modelo) ? "" : ": marco elevable,";
  return `${p.marca} ${p.modelo}${tipo || ":"} ${fin}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = fichaPorSegmento((await params).ficha);
  if (!f) return {};
  const p = f.producto;
  const hoy = await precioHoy(f.asin);
  return {
    title: tituloSeo(p, hoy !== null && hoy.precio !== null),
    description: standfirst(p),
    alternates: { canonical: `/${f.segmento}` },
  };
}

export default async function FichaModelo({ params }: Props) {
  const f = fichaPorSegmento((await params).ficha);
  if (!f) notFound();
  const { asin, producto: p, segmento } = f;

  const catalogo = getAllProducts().map(([, q]) => q);
  const disponibles = catalogo.filter((q) => q.disponible);
  const enFranja = posicionEnFranja(p, catalogo);
  const franja = franjaPrecio(p);
  const hoy = await precioHoy(asin);

  const tecnica: [string, string][][] = [
    [
      ["Motor", motorLargo(p)],
      ["Velocidad", p.specs.velocidad_cm_s !== null ? `${coma(p.specs.velocidad_cm_s)} cm/s` : "Sin dato"],
      ["Carga máxima", `${p.specs.peso_max_carga_kg} kg`],
      ["Recorrido", recorrido(p)],
      ["Ruido", p.specs.ruido_db !== null ? `${p.specs.ruido_db} dB` : "Sin dato"],
    ],
    [
      ["Memorias", p.specs.presets_memoria !== null ? String(p.specs.presets_memoria) : SIN_DATO],
      ["Anticolisión", anticolision(p)],
      ["Peso estructura", p.specs.peso_estructura_kg !== null ? `${p.specs.peso_estructura_kg} kg` : "Sin dato"],
      ["Tablero", p.incluye_tablero ? `${p.specs.ancho_tablero_cm}x${p.specs.profundidad_tablero_cm} cm` : "No incluido"],
      ["Garantía", garantia(p)],
    ],
  ];
  // Los apartados de calcularNota(), en el orden y con el nombre de
  // CRITERIOS, que es lo que publica la metodologia.
  const claves = ["estabilidad", "funciones", "recorrido", "garantia", "valoracion"] as const;
  const desglose = claves.map((k, i) => ({ nombre: CRITERIOS[i].nombre, valor: p.puntuacion[k] }));
  const pros = p.pros.filter(publicable);
  const contras = p.contras.filter(publicable);
  const excl = exclusion(p);
  const alts = alternativas(p, catalogo);
  const ruta = `/${segmento}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://elevable.es" },
      { "@type": "ListItem", position: 2, name: "Mejores escritorios", item: "https://elevable.es/mejor-escritorio-elevable" },
      { "@type": "ListItem", position: 3, name: `${p.marca} ${p.modelo}`, item: `https://elevable.es${ruta}` },
    ],
  };

  return (
    <div className="bs-pagina">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productSchema(asin, p, ruta, hoy !== null && sinStock(hoy)), breadcrumb]) }}
      />

      {/* ============================================================
          Veredicto
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="flex flex-wrap" style={{ gap: "var(--bs-hueco-hero)" }}>
          <div style={{ flex: "1 1 400px" }}>
            <p className="bs-kicker">
              {enFranja
                ? `Nº ${enFranja.posicion} de ${enFranja.de} · ${NOMBRE_FRANJA[enFranja.franja]}`
                : p.marca}
            </p>

            {/* Escala de H1 de ficha del diseño, algo menor que la de la home. */}
            <h1
              className="bs-h1"
              style={{
                marginTop: 14,
                fontSize: "var(--bs-h1-ficha)",
                lineHeight: "var(--bs-lh-h1-ficha)",
                fontWeight: 600,
              }}
            >
              {p.titular}
            </h1>

            <p className="bs-standfirst" style={{ maxWidth: "38ch", marginTop: 18 }}>
              {standfirst(p)}
            </p>

            <PrecioHoy producto={p} ficha style={{ marginTop: 22 }} />
            <div style={{ marginTop: franja ? 10 : 24 }}>
              <Afiliado />
            </div>
            <div style={{ marginTop: 10 }}>
              <Cta asin={asin} />
            </div>

            <div style={{ marginTop: 28 }}>
              <Firma total={disponibles.length} />
            </div>
          </div>

          <div style={{ flex: "0 1 340px" }}>
            <Galeria principal={p.imagen} alt={p.imagen_alt} fotos={hoy?.imagenes ?? []} />

            <div style={{ marginTop: 22 }}>
              <RankingAmazon producto={p} style={{ marginBottom: 10 }} />
              <PosicionNota producto={p} catalogo={catalogo} />
            </div>
          </div>
        </div>
      </section>
      {/* ============================================================
          Ficha tecnica
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Ficha técnica</p>
          <h2 className="bs-h2" style={{ marginTop: 12, fontSize: "var(--bs-h2-ficha)" }}>
            Lo que declara el fabricante
          </h2>
          <div className="flex flex-wrap" style={{ gap: "10px 48px", marginTop: 24 }}>
            {tecnica.map((columna, i) => (
              <dl key={i} className="bs-ficha" style={{ flex: "1 1 280px", fontSize: 16, gap: "10px 20px" }}>
                {columna.map(([etiqueta, valor]) => (
                  <div key={etiqueta} style={{ display: "contents" }}>
                    <dt>{etiqueta}</dt>
                    <dd>{valor}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
          {p.incluye_tablero && p.specs.ancho_tablero_cm > 0 && p.specs.profundidad_tablero_cm > 0 && (
            <div className="bs-tarjeta" style={{ marginTop: 32, padding: 20, minWidth: 0 }}>
              <h3 className="bs-h3" style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
                Su tablero, a escala
              </h3>
              <p className="bs-cuerpo" style={{ marginTop: 6, fontSize: 14, color: "var(--bs-neutro-800)" }}>
                Visto desde arriba. En discontinua, uno de 180 × 80 cm para comparar.
              </p>
              <div style={{ marginTop: 16 }}>
                <TableroEscala ancho={p.specs.ancho_tablero_cm} fondo={p.specs.profundidad_tablero_cm} />
              </div>
            </div>
          )}
        </div>
      </section>
      {/* ============================================================
          Desglose de la nota
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28, maxWidth: 720 }}>
          <p className="bs-kicker">Desglose de la nota</p>
          <h2 className="bs-h2" style={{ marginTop: 12, fontSize: "var(--bs-h2-ficha)" }}>
            De dónde sale el {nota(p.puntuacion.total)}
          </h2>
          <div className="flex flex-col" style={{ gap: 12, marginTop: 24 }}>
            {desglose.map((d) => (
              <div key={d.nombre} className="flex items-center" style={{ gap: 12 }}>
                {/* 190px en escritorio; en movil encoge para que barra y cifra
                    quepan en la misma linea que la etiqueta. */}
                <span style={{ flex: "0 1 190px", fontSize: 15, lineHeight: 1.3 }}>{d.nombre}</span>
                <span
                  aria-hidden="true"
                  style={{ flex: "1 1 60px", height: 8, background: "#eae7e7", position: "relative" }}
                >
                  {d.valor !== null && (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: `${d.valor * 10}%`,
                        background: "var(--bs-verde-botella)",
                      }}
                    />
                  )}
                </span>
                <span style={{ flex: "0 0 40px", textAlign: "right", fontWeight: 600 }}>
                  {d.valor !== null ? nota(d.valor) : "—"}
                </span>
              </div>
            ))}
          </div>
          <div
            className="flex items-center justify-between"
            style={{ borderTop: "1px solid var(--bs-tinta)", marginTop: 16, paddingTop: 10 }}
          >
            <span style={{ fontSize: 15 }}>Nota global</span>
            <span style={{ fontSize: 20, fontWeight: 700 }}>{nota(p.puntuacion.total)}</span>
          </div>
          <p style={{ fontSize: 14, marginTop: 12, color: "var(--bs-neutro-700)" }}>
            Media ponderada de los apartados con dato.
            {p.puntuacion.valoracion === null &&
              " Este modelo no llega a 100 valoraciones en Amazon, así que la valoración de compradores no cuenta."}
            {p.puntuacion.garantia === null &&
              " La ficha no declara la garantía, así que ese apartado no cuenta."}{" "}
            <Link href="/metodologia">Cómo se calcula</Link>.
          </p>
        </div>
      </section>
      {/* ============================================================
          Si y no
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Sí y no</p>
          <h2 className="bs-h2" style={{ marginTop: 12, fontSize: "var(--bs-h2-ficha)" }}>
            Para quién es y para quién no
          </h2>
          <div className="flex flex-wrap" style={{ gap: "28px 48px", marginTop: 24 }}>
            <div style={{ flex: "1 1 300px" }}>
              <h3 className="bs-h3">Es tu mesa si</h3>
              {p.ideal_para && (
                <p style={{ fontStyle: "italic", marginTop: 10, fontSize: 16 }}>{p.ideal_para}</p>
              )}
              <div className="flex flex-col" style={{ gap: 8, marginTop: 14 }}>
                {pros.map((t) => (
                  <p key={t} className="bs-pro">
                    <span aria-hidden="true">✓</span>
                    <span>{t}</span>
                  </p>
                ))}
              </div>
            </div>
            <div style={{ flex: "1 1 300px" }}>
              <h3 className="bs-h3">No es tu mesa si</h3>
              {excl && (
                <p className="bs-exclusion" style={{ marginTop: 10, fontSize: 16 }}>
                  {/* El arranque "No es tu mesa si" ya es el titulo de la columna. */}
                  {excl.motivo.charAt(0).toUpperCase() + excl.motivo.slice(1)}
                </p>
              )}
              <div className="flex flex-col" style={{ gap: 8, marginTop: 14 }}>
                {contras.map((t) => (
                  <p key={t} className="bs-pro">
                    <span aria-hidden="true" style={{ color: "var(--bs-neutro-700)" }}>×</span>
                    <span>{t}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
          {publicable(p.veredicto) && (
            <p className="bs-cuerpo" style={{ maxWidth: "66ch", marginTop: 28 }}>
              {p.veredicto}
            </p>
          )}
        </div>
      </section>
      {/* ============================================================
          Alternativas
          ============================================================ */}
      <section id="alternativas" className="bs-contenido bs-seccion" style={{ scrollMarginTop: 80 }}>
        <div className="bs-filete-seccion" style={{ paddingTop: 28 }}>
          <p className="bs-kicker">Alternativas</p>
          <h2 className="bs-h2" style={{ marginTop: 12, fontSize: "var(--bs-h2-ficha)" }}>
            Si este no te encaja
          </h2>
          <div style={{ marginTop: 24 }}>
            {alts.map(({ motivo, producto: q }) => {
              const qAsin = getAllProducts().find(([, x]) => x.slug === q.slug)![0];
              const qRuta = rutaFicha(q);
              // La nota de otra franja no se compara con la de este modelo:
              // se publica junto a su puesto y su franja (METODO.md §5).
              const qPos = posicionEnFranja(q, catalogo);
              return (
                <div key={q.slug} className="bs-fila">
                  <div className="bs-marco" style={{ padding: 6, flex: "0 0 auto" }}>
                    <div style={{ width: 62, height: 56 }}>
                      <Image
                        src={q.imagen}
                        alt={q.imagen_alt}
                        width={62}
                        height={56}
                        style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      />
                    </div>
                  </div>
                  <div style={{ flex: "1 1 220px" }}>
                    <p className="bs-etiqueta">{motivo}</p>
                    <p style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
                      {qRuta ? <Link href={qRuta}>{q.marca} {q.modelo}</Link> : `${q.marca} ${q.modelo}`}
                    </p>
                    <p style={{ fontSize: 13, color: "var(--bs-neutro-700)" }}>{metaFila(q)}</p>
                    {qPos && (
                      <p style={{ fontSize: 13, color: "var(--bs-neutro-700)" }}>
                        Nº {qPos.posicion} de {qPos.de} en {NOMBRE_FRANJA[qPos.franja].toLowerCase()}
                      </p>
                    )}
                    {q.define && <p style={{ fontSize: 14, marginTop: 4 }}>{q.define}</p>}
                  </div>
                  <span style={{ fontSize: 22, fontWeight: 700, textAlign: "center", lineHeight: 1.1 }}>
                    {nota(q.puntuacion.total)}
                    <span style={{ display: "block", fontSize: 11, fontWeight: 400, color: "var(--bs-neutro-700)" }}>
                      en su franja
                    </span>
                  </span>
                  <Cta asin={qAsin} mini />
                </div>
              );
            })}
          </div>
        </div>
      </section>
      {/* ============================================================
          Cierre
          ============================================================ */}
      <section className="bs-contenido bs-seccion">
        <div className="bs-filete-seccion flex flex-wrap" style={{ paddingTop: 28, gap: "24px 48px" }}>
          <div style={{ flex: "1 1 360px" }}>
            <h2 className="bs-h2" style={{ fontSize: "var(--bs-h2-ficha)" }}>
              ¿Es para ti el {p.marca} {p.modelo}?
            </h2>
            <p className="bs-cuerpo" style={{ marginTop: 12, maxWidth: "58ch", color: "var(--bs-neutro-800)" }}>
              {enFranja
                ? `Es el número ${enFranja.posicion} de ${enFranja.de} en su franja (${NOMBRE_FRANJA[enFranja.franja].toLowerCase()}), con una nota de ${nota(p.puntuacion.total)} sobre 10. `
                : `Tiene una nota de ${nota(p.puntuacion.total)} sobre 10. `}
              Si encaja con lo que buscas, compruébalo en Amazon antes de decidir.
            </p>
          </div>
          <div style={{ flex: "0 1 340px" }}>
            <Cta asin={asin} ancho />
            <div style={{ marginTop: 10 }}>
              <Afiliado />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
