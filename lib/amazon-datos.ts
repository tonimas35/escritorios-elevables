/**
 * Lectura de la respuesta de la Creators API (sin dependencias de Next, para
 * poder probarla). La usa lib/precios-hoy.ts.
 */

export type DatoAmazon = {
  precio: number | null;
  /** IN_STOCK, OUT_OF_STOCK, AVAILABLE_DATE… tal como lo da Amazon. */
  stock: string | null;
  vendedor: string | null;
  /** Oferta de Amazon en curso («Oferta flash»…) y cuándo acaba (ISO). */
  oferta: { etiqueta: string; hasta: string | null } | null;
  /** Precio más bajo de los últimos 30 días, si Amazon lo da como referencia. */
  minimo30: number | null;
  /** Puesto en ventas dentro de su categoría de Amazon. */
  ranking: { puesto: number; categoria: string } | null;
  /** Fotos del listado (500 px), la principal primero. */
  imagenes: string[];
  /** ISO de cuándo se pidió a Amazon. */
  consultado: string;
};
/** Compatibilidad con el nombre del 3/12. */
export type PrecioHoy = DatoAmazon;

type Dinero = { money?: { amount?: number | string; displayAmount?: string } };
type Listing = {
  price?: Dinero & {
    amount?: number | string;
    displayAmount?: string;
    savingBasis?: Dinero & { savingBasisType?: string };
  };
  availability?: { type?: string };
  merchantInfo?: { name?: string };
  isBuyBoxWinner?: boolean;
  condition?: { value?: string };
  dealDetails?: { badge?: string; endTime?: string };
};
export type Item = {
  asin?: string;
  offersV2?: { listings?: Listing[] };
  browseNodeInfo?: { browseNodes?: { contextFreeName?: string; displayName?: string; salesRank?: number }[] };
  images?: { primary?: { large?: { url?: string } }; variants?: { large?: { url?: string } }[] };
};

export function aNumero(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const limpio = v.replace(/[^\d,.-]/g, "");
  const n = Number(limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio);
  return Number.isFinite(n) ? n : null;
}

/**
 * Lo que se guarda de un modelo que Amazon no devuelve en una consulta que sí
 * ha ido bien: sin oferta. Sin esto se confundía con «la API no responde» y
 * la web enseñaba la franja como si se pudiera comprar (marco de ErGear, del
 * 3 al 15/12/2026).
 */
export function sinOferta(consultado: string): DatoAmazon {
  return { precio: null, stock: null, vendedor: null, oferta: null, minimo30: null, ranking: null, imagenes: [], consultado };
}

/** Si no se puede comprar ahora: agotado, sin oferta nueva o sin devolver. */
export function sinStock(d: DatoAmazon): boolean {
  return d.stock === "OUT_OF_STOCK" || d.precio === null;
}

/** Convierte un artículo de la API en lo que usa la web. Exportada para los tests. */
export function leerItem(item: Item, consultado: string): DatoAmazon {
  const listings = (item.offersV2?.listings ?? []).filter((l) => !l.condition?.value || l.condition.value === "New");
  const l = listings.find((x) => x.isBuyBoxWinner) ?? listings[0];
  const p = l?.price;
  const base = p?.savingBasis;
  const nodo = (item.browseNodeInfo?.browseNodes ?? [])
    .filter((n) => typeof n.salesRank === "number")
    .sort((a, b) => (a.salesRank ?? 0) - (b.salesRank ?? 0))[0];
  const imagenes = [item.images?.primary?.large?.url, ...(item.images?.variants ?? []).map((v) => v.large?.url)].filter(
    (u): u is string => typeof u === "string",
  );
  return {
    precio: aNumero(p?.money?.amount ?? p?.amount ?? p?.money?.displayAmount ?? p?.displayAmount),
    stock: l?.availability?.type ?? null,
    vendedor: l?.merchantInfo?.name ?? null,
    oferta: l?.dealDetails?.badge ? { etiqueta: l.dealDetails.badge, hasta: l.dealDetails.endTime ?? null } : null,
    minimo30:
      base?.savingBasisType === "LOWEST_PRICE_STRIKETHROUGH" ? aNumero(base.money?.amount ?? base.money?.displayAmount) : null,
    ranking: nodo ? { puesto: nodo.salesRank!, categoria: nodo.contextFreeName ?? nodo.displayName ?? "su categoría" } : null,
    imagenes: [...new Set(imagenes)],
    consultado,
  };
}

