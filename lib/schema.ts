import { affiliateLink } from "./affiliate";
import { CORREO } from "./contacto";
import type { Product } from "./types";

const SITE = "https://elevable.es";

/**
 * Quien publica la web. Lo leen buscadores y asistentes de IA para saber de
 * donde sale lo que citan; el metodo y el contacto son publicos.
 */
export const ORGANIZACION = {
  "@type": "Organization",
  "@id": `${SITE}/#organizacion`,
  name: "Elevable",
  url: SITE,
  logo: `${SITE}/logo.png`,
  email: CORREO,
  description:
    "Comparativa independiente de escritorios elevables a la venta en Amazon España, con una nota calculada con un método público y franjas de precio con fecha de verificación.",
  publishingPrinciples: `${SITE}/metodologia`,
};

/**
 * Schema.org Product completo para un producto del catalogo.
 *
 * Incluye `additionalProperty` con las especificaciones que la gente pregunta
 * de verdad (motor, altura, carga, tablero, garantia). Los asistentes de IA
 * son hoy la principal fuente de trafico del sitio y leen datos estructurados,
 * asi que cuanto mas completo sea esto, mejor pueden recomendar el producto.
 */
export function productSchema(asin: string, p: Product, pageUrl?: string, agotado = false) {
  // `agotado` sale de la Creators API (ver sinStock en lib/amazon-datos.ts):
  // no se declara en stock lo que la página dice que no se puede comprar.
  const availability = `https://schema.org/${agotado ? "OutOfStock" : "InStock"}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nombre,
    image: p.imagen,
    description: p.veredicto,
    brand: { "@type": "Brand", name: p.marca },
    ...(p.modelo ? { model: p.modelo } : {}),
    ...(pageUrl ? { url: `${SITE}${pageUrl}#${p.slug}` } : {}),
    review: {
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: p.puntuacion.total,
        bestRating: 10,
      },
      author: { "@type": "Organization", name: "Elevable.es" },
    },
    // Sin `aggregateRating`. Declaraba reviewCount con num_reviews, un dato
    // que ya no es visible en ninguna pagina desde que se retiraron los
    // recuentos de opiniones, y Google pide que lo declarado se pueda ver.
    // Quitar solo reviewCount deja el bloque invalido —AggregateRating exige
    // reviewCount o ratingCount— asi que se retira entero. La valoracion
    // propia sigue publicandose en `review`, que si es visible: es la nota
    // sobre 10 que aparece en la ficha.
    // AggregateOffer con lowPrice/highPrice, no Offer con `price`.
    //
    // El precio exacto sigue sin declararse aunque la pagina lo ensene desde
    // el 3/12/2026: Google guarda lo declarado durante dias y Amazon exige que
    // cada precio vaya con su hora. Se declara la franja, que el lector ve en
    // la pagina como precio habitual. Google exige que lo
    // declarado se corresponda con lo visible, y aqui se corresponde.
    //
    // AggregateOffer ademas describe lo que este sitio es —un comparador que
    // enlaza a un vendedor— en vez de una ficha de comerciante, que es como
    // Google interpretaba el Offer suelto y por lo que reclamaba
    // shippingDetails y hasMerchantReturnPolicy. Esos datos son de Amazon,
    // no nuestros, y declararlos seria inventar.
    //
    // Si el modelo no tiene los tres campos de precio, se cae al Offer sin
    // precio de antes: es preferible el aviso de Search Console a un dato
    // inventado.
    offers:
      p.precio_min !== null && p.precio_max !== null && p.precio_verificado
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "EUR",
            lowPrice: p.precio_min,
            highPrice: p.precio_max,
            offerCount: 1,
            availability,
            url: affiliateLink(asin),
          }
        : {
            "@type": "Offer",
            priceCurrency: "EUR",
            availability,
            url: affiliateLink(asin),
          },
    // Solo lo que declara la ficha del fabricante: un dato en null no se
    // publica, ni como "No" ni como cero (METODO.md §5).
    additionalProperty: especificaciones(p).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
  };
}

/**
 * Especificaciones declaradas del modelo, como pares [nombre, valor]. Las
 * usan el schema de producto y /llms.txt, para que los dos digan lo mismo.
 */
export function especificaciones(p: Product): [string, string][] {
  const s = p.specs;
  const coma = (n: number) => String(n).replace(".", ",");
  const filas: [string, string | null][] = [
    ["Tipo de motor", s.tipo_motor === "doble" ? "Doble motor" : s.tipo_motor === "simple" ? "Un motor" : "Manual"],
    ["Altura mínima", `${coma(s.rango_altura_min_cm)} cm`],
    ["Altura máxima", `${coma(s.rango_altura_max_cm)} cm`],
    ["Carga máxima", `${coma(s.peso_max_carga_kg)} kg`],
    ["Tablero incluido", s.tablero_incluido ? "Sí" : "No"],
    ["Medidas del tablero", s.tablero_incluido ? `${s.ancho_tablero_cm}x${s.profundidad_tablero_cm} cm` : null],
    ["Memorias de altura", s.presets_memoria !== null ? String(s.presets_memoria) : null],
    ["Sistema anticolisión", s.sistema_anticolision === null ? null : s.sistema_anticolision ? "Sí" : "No"],
    ["Velocidad", s.velocidad_cm_s !== null ? `${coma(s.velocidad_cm_s)} cm/s` : null],
    ["Ruido declarado", s.ruido_db !== null ? `${s.ruido_db} dB` : null],
    ["Garantía", s.garantia_anos === null ? null : s.garantia_estructura_anos && s.garantia_estructura_anos > s.garantia_anos ? `${s.garantia_estructura_anos} años en el marco, ${s.garantia_anos} en el motor` : `${s.garantia_anos} años`],
  ];
  return filas.filter((f): f is [string, string] => f[1] !== null);
}

/** ItemList: la estructura que describe una comparativa "los mejores X". */
export function itemListSchema(
  name: string,
  entries: [string, Product][],
  pageUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: entries.length,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: entries.map(([, p], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.nombre,
      url: `${SITE}${pageUrl}#${p.slug}`,
    })),
  };
}
