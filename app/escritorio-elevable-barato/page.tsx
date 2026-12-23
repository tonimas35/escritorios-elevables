import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { rutaFicha } from "@/lib/rutas";
import { garantiaFrase } from "@/lib/ficha";
import { coma, nota } from "@/lib/format";
import { NOMBRE_FRANJA, posicionEnFranja } from "@/lib/nota";
import { FECHA, FECHA_EN_FRASE, ANIO } from "@/lib/fecha";
import { AffiliateButton } from "@/components/AffiliateButton";
import { AvisoAfiliadoPagina, AvisoAfiliadoTabla } from "@/components/AvisoAfiliado";
import { FranjaPrecio } from "@/components/FranjaPrecio";
import { ProsConsBox } from "@/components/ProsConsBox";
import { CompactRatings } from "@/components/CompactRatings";
import { FadeIn } from "@/components/FadeIn";
import { productSchema, itemListSchema } from "@/lib/schema";
import type { Product } from "@/lib/types";

/** Los de la página: disponibles y por debajo de 220 € de referencia. */
const esBarato = (p: Product) => p.disponible && p.precio < 220;

export const metadata: Metadata = {
  title: `Mejores escritorios elevables baratos ${ANIO}`,
  description: `Los ${getAllProducts().filter(([, p]) => esBarato(p)).length} escritorios elevables más baratos que recomendamos en Amazon, con y sin tablero: motor, carga, garantía, precio y qué sacrificas en cada uno.`,
  alternates: { canonical: "/escritorio-elevable-barato" },
};


export default function EscritorioBaratoPage() {
  const cheapProducts = getAllProducts()
    .filter(([, p]) => esBarato(p))
    .sort(([, a], [, b]) => b.puntuacion.total - a.puntuacion.total);

  // Las notas de gamas distintas no se comparan (METODO.md §5): el que se
  // recomienda es el nº 1 de la franja mas barata, no la nota mas alta.
  const todos = getAllProducts().map(([, p]) => p);
  const winner =
    cheapProducts.find(([, p]) => {
      const pos = posicionEnFranja(p, todos);
      return pos?.franja === "A" && pos.posicion === 1;
    }) ?? cheapProducts[0];
  // Para quien ya tiene tablero: el nº 1 de los marcos baratos, calculado,
  // no un modelo fijo en el texto.
  const mejorMarco = cheapProducts.find(([, p]) => {
    const pos = posicionEnFranja(p, todos);
    return pos?.franja === "M1" && pos.posicion === 1;
  })?.[1];
  const medio = (p: (typeof todos)[number]) => (p.precio_min !== null && p.precio_max !== null ? (p.precio_min + p.precio_max) / 2 : p.precio);
  const masBarato = [...cheapProducts].sort(([, a], [, b]) => medio(a) - medio(b))[0];
  const w = winner?.[1];
  const rasgos = w
    ? [
        w.specs.presets_memoria !== null ? `${w.specs.presets_memoria} memorias` : null,
        `${w.specs.peso_max_carga_kg} kg de carga`,
        w.specs.sistema_anticolision ? "anticolisión" : null,
        garantiaFrase(w),
      ].filter((x): x is string => x !== null)
    : [];
  const enLista = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}`);
  const baratos = cheapProducts.map(([, p]) => p);
  const rango = (xs: number[]) => {
    const [a, b] = [Math.min(...xs), Math.max(...xs)];
    return a === b ? coma(a) : `${coma(a)} y ${coma(b)}`;
  };
  const ruidosBaratos = baratos.map((p) => p.specs.ruido_db).filter((r): r is number => r !== null);
  const anticolisionBarato = [...baratos]
    .filter((p) => p.specs.sistema_anticolision && p.incluye_tablero)
    .sort((a, b) => medio(a) - medio(b))[0];
  const dobles = todos.filter((p) => p.specs.tipo_motor === "doble" && p.disponible);
  // Se calculan para que el texto no se quede viejo cuando cambia el
  // catalogo: el doble motor mas asequible y, entre los marcos baratos,
  // el que mas carga aguanta.
  const dobleMasBarato = [...dobles].sort((a, b) => medio(a) - medio(b))[0];
  const hayCompletoDobleBarato = baratos.some((p) => p.incluye_tablero && p.specs.tipo_motor === "doble");
  const cargaMejorMarco = mejorMarco?.specs.peso_max_carga_kg ?? 0;
  const marcoFuerte = baratos
    .filter((p) => !p.incluye_tablero && p.specs.peso_max_carga_kg > cargaMejorMarco)
    .sort((a, b) => b.specs.peso_max_carga_kg - a.specs.peso_max_carga_kg)[0];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://elevable.es" },
      { "@type": "ListItem", position: 2, name: "Escritorios Elevables Baratos", item: "https://elevable.es/escritorio-elevable-barato" },
    ],
  };

  const faqItems = [
    {
      q: "¿Cuál es el escritorio elevable más barato que merece la pena?",
      a: `El ${w?.marca} ${w?.modelo}, el nº 1 de los ${NOMBRE_FRANJA.A.toLowerCase()}: ${enLista(rasgos)}.${masBarato && masBarato[0] !== winner?.[0] ? ` Si buscas lo más barato del catálogo, el ${masBarato[1].marca} ${masBarato[1].modelo}.` : ""}`,
    },
    {
      q: "¿Motor simple o doble para un escritorio barato?",
      a: `En la gama de entrada, casi todos llevan motor simple. Es más lento y aguanta menos carga, pero para un setup normal de portátil y monitor va de sobra.${hayCompletoDobleBarato ? "" : " Ninguno de los baratos con tablero incluido lleva doble motor."}${dobleMasBarato ? ` El más asequible con doble motor es el ${dobleMasBarato.marca} ${dobleMasBarato.modelo}${dobleMasBarato.incluye_tablero ? "" : ", un marco sin tablero"}.` : ""}`,
    },
    {
      q: "¿Cuánto dura un escritorio elevable barato?",
      a: "Los fabricantes que lo declaran prueban el motor para entre 20.000 y 50.000 ciclos de subida y bajada, que con 2-4 cambios al día son muchos años. Aparte, en España la garantía legal es de tres años.",
    },
    {
      q: "¿Necesito herramientas especiales para montarlo?",
      a: "No: los fabricantes incluyen las herramientas básicas y las instrucciones. Si el paquete pasa de 25 kg, mejor montarlo entre dos. Un destornillador eléctrico ayuda pero no es obligatorio.",
    },
    {
      q: "¿Qué sacrifico por comprar un escritorio elevable barato?",
      a: `Velocidad y carga del motor, estabilidad a máxima altura y acabado del tablero. También recorrido: los baratos suben hasta entre ${rango(baratos.map((p) => p.specs.rango_altura_max_cm))} cm y los de doble motor hasta entre ${rango(dobles.map((p) => p.specs.rango_altura_max_cm))} cm, algo que se nota si eres alto y trabajas de pie.`,
    },
    {
      q: "Anticolisión: ¿es necesario en un escritorio barato?",
      a: `Sí. Para el motor si detecta un obstáculo (cajón, silla, rodilla). Sin anticolisión, el motor sigue y puede romper cosas.${anticolisionBarato ? ` Entre los baratos, el más asequible que la declara es el ${anticolisionBarato.marca} ${anticolisionBarato.modelo}.` : ""} Si la ficha no la menciona, no des por hecho que la tiene.`,
    },
  ];

  const cheapSchemas = cheapProducts.map(([a, p]) =>
    productSchema(a, p, "/escritorio-elevable-barato")
  );

  const listSchema = itemListSchema(
    "Mejores escritorios elevables baratos",
    cheapProducts,
    "/escritorio-elevable-barato"
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };


  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }}
      />
      {cheapSchemas.map((sch, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(sch) }}
        />
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Breadcrumb */}
      <nav className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
        <Link href="/" className="hover:underline" style={{ color: 'var(--verde-estructura)' }}>Inicio</Link>
        {" "}&gt;{" "}Escritorios elevables baratos
      </nav>

      <FadeIn>
        <div className="editorial-rule mb-6" />
        <p className="editorial-mark mb-3" style={{ color: 'var(--color-secondary)' }}>
          Guía de compra &middot; {FECHA}
        </p>
        <h1 className="text-3xl md:text-5xl heading-accent" >
          Mejores escritorios elevables <span className="bs-fluor">baratos</span> {ANIO}
        </h1>
        <p className="mt-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          Actualizado: {FECHA_EN_FRASE} &middot; {cheapProducts.length} modelos analizados de la gama de entrada
        </p>
        <div className="mt-1">
          <AvisoAfiliadoPagina />
        </div>
        <div className="editorial-rule mt-6" />
      </FadeIn>

      {/* Intro editorial */}
      <FadeIn delay={100}>
        <div className="mt-8 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            No necesitas irte a la gama alta. Si tu setup es portátil + monitor + teclado, la gama de entrada te vale. Mi recomendación rápida:{mejorMarco && <> el <strong>{mejorMarco.marca} {mejorMarco.modelo}</strong>, el nº 1 de los {NOMBRE_FRANJA.M1.toLowerCase()}, si ya tienes tablero</>}{anticolisionBarato && <>, el <strong>{anticolisionBarato.marca} {anticolisionBarato.modelo}</strong> si buscas anticolisión</>}{masBarato && <>, y el <strong>{masBarato[1].marca} {masBarato[1].modelo}</strong>, el más barato del catálogo, para probar con lo mínimo</>}.
          </p>
        </div>
      </FadeIn>

      {/* Winner callout */}
      {winner && (
        <FadeIn delay={200}>
          <div className="mt-8 p-6 rounded" style={{ background: 'linear-gradient(135deg, var(--color-secondary-light), white)', borderLeft: '3px solid var(--verde-estructura)' }}>
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-[140px] h-[140px] rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center product-image-container">
                <Image src={winner[1].imagen} alt={winner[1].imagen_alt} width={140} height={140} className="object-contain p-1" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-secondary)' }}>Nº 1 · {NOMBRE_FRANJA.A}</p>
                <h2 className="text-xl font-semibold mt-1" >
                  {winner[1].nombre}
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{winner[1].veredicto}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="text-2xl font-bold">{nota(winner[1].puntuacion.total)}</span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>sobre 10</span>
                  <AffiliateButton asin={winner[0]} size="sm" />
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      )}

      {/* Quick comparison table */}
      <FadeIn delay={150}>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full text-sm" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr style={{ background: 'var(--color-secondary)', color: 'white' }}>
                <th className="text-left p-3 rounded-tl" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>#</th>
                <th className="text-left p-3" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Modelo</th>
                <th className="text-center p-3" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Tablero</th>
                <th className="text-center p-3" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Carga</th>
                <th className="text-center p-3" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Anticolisión</th>
                <th className="text-center p-3" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>Nota</th>
                <th className="text-center p-3 rounded-tr" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}></th>
              </tr>
            </thead>
            <tbody>
              {cheapProducts.map(([asin, product], i) => (
                <tr key={asin} className="transition-colors hover:bg-[var(--verde-estructura-claro)]" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="p-3">
                    <span className="text-xs font-bold" style={{ color: 'var(--color-secondary)' }}>{String(i + 1).padStart(2, '0')}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-[80px] h-[80px] rounded-lg flex-shrink-0 overflow-hidden flex items-center justify-center product-image-container">
                        <Image src={product.imagen} alt={product.imagen_alt} width={80} height={80} className="object-contain p-1" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{product.marca} {product.modelo}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{coma(product.rating)}★</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-center text-sm">{product.incluye_tablero ? `${product.specs.ancho_tablero_cm}x${product.specs.profundidad_tablero_cm}` : "Sin tablero"}</td>
                  <td className="p-3 text-center text-sm">{product.specs.peso_max_carga_kg} kg</td>
                  {/* null es "la ficha no lo dice": se marca aparte, no como un no. */}
                  <td className="p-3 text-center text-sm" style={{ color: product.specs.sistema_anticolision === null ? 'var(--text-muted)' : product.specs.sistema_anticolision ? 'var(--rating-good)' : 'var(--rating-bad)' }}>{product.specs.sistema_anticolision === null ? 'Sin dato' : product.specs.sistema_anticolision ? '✓' : '✗'}</td>
                  <td className="p-3 text-center font-bold" style={{ color: 'var(--bs-tinta)' }}>{nota(product.puntuacion.total)}</td>
                  <td className="p-3 text-center">
                    <AffiliateButton asin={asin} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
              <AvisoAfiliadoTabla />
        </div>
      </FadeIn>

      {/* How to choose section */}
      <FadeIn>
        <div className="mt-12 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
          <h2 className="text-2xl mb-4 heading-accent" style={{  color: 'var(--text-primary)' }}>
            Cómo elegir un escritorio elevable barato (sin arrepentirte)
          </h2>
          <div className="space-y-4 text-sm leading-relaxed">
            <p>
              En esta franja, casi todos llevan motor simple: más lento y algo más ruidoso. Acepta eso de entrada. Lo que sí deberías exigir: <strong>memorias de altura</strong> (si no, al cuarto día dejas de usarlo), <strong>tablero de al menos 120 cm</strong> si usas monitor externo, y <strong>anticolisión</strong> para que el motor pare si hay algo debajo.
            </p>
            <p>
              La garantía importa mucho, y muchas fichas baratas no declaran los años. Si no lo dice, cuenta con la legal de tres años. Si dos modelos te convencen igual, elige el que la declara.
            </p>
          </div>
        </div>
      </FadeIn>

      {/* What you sacrifice section */}
      <FadeIn>
        <div className="mt-8 max-w-3xl p-6 rounded-lg" style={{ background: 'var(--bg-secondary)' }}>
          <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            Qué sacrificas por el precio (hablando claro)
          </h3>
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <p>
              Motor simple va sobrado para un setup normal. Lo que notas es la estabilidad a máxima altura: si mides 1,85 m, hay algo de vibración lateral al escribir de pie. No es dramática, pero perceptible.
            </p>
            <p>
              Los tableros baratos son de aglomerado o madera de ingeniería. El ruido{ruidosBaratos.length > 0 && <> (los que lo declaran dan entre {rango(ruidosBaratos)} dB)</>} se nota en una habitación en silencio, pero solo mientras cambias de altura.
            </p>
          </div>
        </div>
      </FadeIn>

      {/* Detailed analysis of each product */}
      <div className="mt-12 space-y-16">
        {cheapProducts.map(([asin, product], i) => {
          const editorial = "";
          const imageRight = i % 2 === 1;

          return (
          <FadeIn key={asin} delay={i * 60}>
            <section id={product.slug}>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-sm font-bold" style={{ color: 'var(--color-secondary)' }}>#{String(i + 1).padStart(2, '0')}</span>
                <h2 className="text-2xl" >
                  {product.nombre}
                </h2>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{product.veredicto}</p>

              <div className={`mt-4 flex flex-col gap-6 ${imageRight ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0 product-image-container">
                  <Image src={product.imagen} alt={product.imagen_alt} width={180} height={180} className="object-contain p-2" />
                </div>
                <div className="flex-1">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: "Motor", value: product.specs.tipo_motor === 'doble' ? 'Doble' : 'Simple' },
                      { label: "Carga máx.", value: `${product.specs.peso_max_carga_kg} kg` },
                      { label: "Tablero", value: product.incluye_tablero ? `${product.specs.ancho_tablero_cm}x${product.specs.profundidad_tablero_cm} cm` : "Sin tablero" },
                    ].map((spec) => (
                      <div key={spec.label} className="p-2 rounded" style={{ background: 'var(--bg-secondary)' }}>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{spec.label}</p>
                        <p className="text-sm font-semibold">{spec.value}</p>
                      </div>
                    ))}
                  </div>
                  <ProsConsBox pros={product.pros} cons={product.contras} />
                </div>
              </div>

              {/* Editorial analysis */}
              {editorial && (
                <div className="mt-5 max-w-3xl">
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {editorial}
                  </p>
                </div>
              )}

              <div className="mt-4 max-w-md">
                <CompactRatings puntuacion={product.puntuacion} />
              </div>

              <p className="mt-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <strong>Ideal para:</strong> {product.ideal_para}
              </p>

              <div className="mt-4">
                <FranjaPrecio product={product} />
                <AffiliateButton asin={asin} size="lg" />
              </div>
            </section>
          </FadeIn>
          );
        })}
      </div>

      {/* Price tiers guide */}
      <FadeIn>
        <section className="mt-16 max-w-3xl">
          <h2 className="text-2xl mb-4 heading-accent" >
            ¿Qué deberías exigir en cada escalón?
          </h2>
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>Para probar:</strong> motor simple y tableros de 100 cm. Con solo un portátil encima va bien.
            </p>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>El punto dulce:</strong> memorias de altura, tableros de 120-140 cm y, si la ficha la declara, anticolisión. Para teletrabajo estándar, cualquiera de estos cumple.
            </p>
            <p>
              <strong style={{ color: 'var(--text-primary)' }}>Si ya tienes tablero:</strong>{" "}
              {mejorMarco && (
                <>
                  el{" "}
                  <Link href={rutaFicha(mejorMarco) ?? "/bases-elevables"} className="underline" style={{ color: 'var(--verde-estructura)' }}>
                    {mejorMarco.marca} {mejorMarco.modelo}
                  </Link>
                  , el nº 1 de los {NOMBRE_FRANJA.M1.toLowerCase()}{garantiaFrase(mejorMarco) && `, con ${garantiaFrase(mejorMarco)}`}.
                </>
              )}
              {marcoFuerte && (
                <>
                  {" "}Y si necesitas más carga, el{" "}
                  <Link href={rutaFicha(marcoFuerte) ?? "/mejor-escritorio-elevable"} className="underline" style={{ color: 'var(--verde-estructura)' }}>
                    {marcoFuerte.marca} {marcoFuerte.modelo}
                  </Link>{" "}
                  aguanta {marcoFuerte.specs.peso_max_carga_kg} kg{marcoFuerte.specs.tipo_motor === "doble" ? " con doble motor" : ""}.
                </>
              )}
            </p>
          </div>
        </section>
      </FadeIn>

      {/* Internal links */}
      <FadeIn>
        <section className="mt-10 max-w-3xl p-6 rounded" style={{ background: 'var(--color-secondary-light)', borderLeft: '3px solid var(--color-secondary)' }}>
          <h3 className="text-lg font-semibold mb-3" >
            Otras guías que te pueden interesar
          </h3>
          <div className="space-y-2 text-sm">
            <p>
              <Link href="/black-friday-escritorio-elevable" className="underline" style={{ color: 'var(--verde-estructura)' }}>Ofertas de escritorios elevables</Link> — El precio de hoy de cada modelo frente al habitual, para saber si es una rebaja de verdad.
            </p>
            <p>
              <Link href="/mejor-escritorio-elevable" className="underline" style={{ color: 'var(--verde-estructura)' }}>Los mejores escritorios elevables de {ANIO}</Link> — Incluye modelos premium si decides subir de presupuesto.
            </p>
            <p>
              <Link href="/bases-elevables" className="underline" style={{ color: 'var(--verde-estructura)' }}>Bases elevables sin tablero</Link> — Si ya tienes tablero o lo quieres a medida.
            </p>
            <p>
              <Link href="/escritorio-elevable-ikea" className="underline" style={{ color: 'var(--verde-estructura)' }}>Escritorio elevable de IKEA o de Amazon</Link> — Qué te llevas en cada tienda por el mismo dinero.
            </p>
          </div>
        </section>
      </FadeIn>

      {/* FAQ for SEO */}
      <section className="mt-16 max-w-3xl">
        <FadeIn>
          <div className="p-8 rounded-lg" style={{ background: 'var(--bg-secondary)' }}>
            <h2 className="text-2xl mb-2 heading-accent" >
              Preguntas frecuentes
            </h2>
            <div className="mt-6">
              {faqItems.map((faq, i) => (
                <FadeIn key={faq.q} delay={i * 60}>
                  <div className="faq-item">
                    <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{faq.q}</h3>
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{faq.a}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
