const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG || "escritoriosel-21";

/**
 * Un ID de seguimiento por tipo de página, para que el informe de Afiliados
 * diga qué tipo de página vende (decidido con Toni el 1/12/2026; los dos ID
 * nuevos los creó él en Afiliados > Gestionar mis ID de seguimiento):
 * - fichas de modelo (`/…-opiniones`) y cualquier enlace sin ruta: el de siempre;
 * - Black Friday y ofertas: elevableofertas-21;
 * - el resto (portada, guías, comparativas, comparador, calculadora): elevablecomp-21.
 * El formato del enlace no cambia: solo el valor de `tag`.
 */
const TAG_OFERTAS = "elevableofertas-21";
const TAG_COMPARATIVAS = "elevablecomp-21";
const RUTAS_OFERTAS = ["/black-friday-escritorio-elevable"];

export function tagParaRuta(ruta?: string | null): string {
  if (!ruta) return AMAZON_TAG;
  if (RUTAS_OFERTAS.some((r) => ruta === r || ruta.startsWith(`${r}/`))) return TAG_OFERTAS;
  if (ruta.endsWith("-opiniones")) return AMAZON_TAG;
  return TAG_COMPARATIVAS;
}

export function affiliateLink(asin: string, ruta?: string | null): string {
  return `https://www.amazon.es/dp/${asin}?tag=${tagParaRuta(ruta)}&linkCode=ogi&th=1&psc=1`;
}

export function trackClick(asin: string) {
  if (typeof window !== "undefined") {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === "function") {
      w.gtag("event", "affiliate_click", {
        event_category: "affiliate",
        event_label: asin,
      });
    }
  }
}
