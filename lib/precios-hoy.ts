import { unstable_cache } from "next/cache";
import catalogo from "@/data/productos.json";

/**
 * Precio y stock de hoy en Amazon.es, de la Creators API (decidido con Toni
 * el 3/12/2026; CLAUDE.md, «Precios»).
 *
 * - Se pide una vez por hora para todo el catálogo (unstable_cache) y la web
 *   se regenera cada hora (revalidate en app/layout.tsx).
 * - Amazon solo deja enseñar precios que vienen de su API, y pide la fecha y
 *   la hora al lado si se refrescan menos de una vez por hora: por eso cada
 *   dato lleva `consultado`.
 * - Nunca se guarda en el repositorio. Si faltan las credenciales, Amazon
 *   quita el acceso (menos de 10 ventas en 30 días) o la API falla, devuelve
 *   un objeto vacío y la web enseña la franja de siempre.
 */

export type PrecioHoy = {
  precio: number | null;
  /** IN_STOCK, OUT_OF_STOCK, AVAILABLE_DATE… tal como lo da Amazon. */
  stock: string | null;
  vendedor: string | null;
  /** ISO de cuándo se pidió a Amazon. */
  consultado: string;
};

const MARKETPLACE = "www.amazon.es";
const API = "https://creatorsapi.amazon/catalog/v1/getItems";
const TOKEN: Record<string, string> = {
  "1": "https://api.amazon.com/auth/o2/token",
  "2": "https://api.amazon.co.uk/auth/o2/token",
  "3": "https://api.amazon.co.jp/auth/o2/token",
};

type Listing = {
  price?: { money?: { amount?: number | string }; amount?: number | string; displayAmount?: string };
  availability?: { type?: string; message?: string };
  merchantInfo?: { name?: string };
  isBuyBoxWinner?: boolean;
};
type Item = { asin?: string; ASIN?: string; offersV2?: { listings?: Listing[] } };

function aNumero(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const limpio = v.replace(/[^\d,.-]/g, "");
  const n = Number(limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio);
  return Number.isFinite(n) ? n : null;
}

async function pedirPrecios(): Promise<Record<string, PrecioHoy>> {
  const id = process.env.CREATORS_API_CREDENTIAL_ID;
  const secreto = process.env.CREATORS_API_CREDENTIAL_SECRET;
  const version = process.env.CREATORS_API_VERSION ?? "3.2";
  if (!id || !secreto) return {};
  try {
    const t = await fetch(TOKEN[version.trim().split(".").pop() ?? ""] ?? TOKEN["2"], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: secreto, scope: "creatorsapi::default" }),
      cache: "no-store",
    });
    if (!t.ok) return {};
    const token = (await t.json()).access_token as string;
    const asins = Object.entries(catalogo as Record<string, { estado?: string }>)
      .filter(([, p]) => p.estado === "activo")
      .map(([asin]) => asin);
    const consultado = new Date().toISOString();
    const salida: Record<string, PrecioHoy> = {};
    for (let i = 0; i < asins.length; i += 10) {
      const r = await fetch(API, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "x-marketplace": MARKETPLACE },
        body: JSON.stringify({
          itemIds: asins.slice(i, i + 10),
          itemIdType: "ASIN",
          marketplace: MARKETPLACE,
          partnerTag: "escritoriosel-21",
          resources: [
            "offersV2.listings.price",
            "offersV2.listings.availability",
            "offersV2.listings.merchantInfo",
            "offersV2.listings.isBuyBoxWinner",
          ],
        }),
        cache: "no-store",
      });
      if (!r.ok) return {};
      const datos = await r.json();
      const items: Item[] = datos?.itemsResult?.items ?? [];
      for (const item of items) {
        const asin = item.asin ?? item.ASIN;
        if (!asin) continue;
        const listings = item.offersV2?.listings ?? [];
        const l = listings.find((x) => x.isBuyBoxWinner) ?? listings[0];
        const p = l?.price;
        salida[asin] = {
          precio: aNumero(p?.money?.amount ?? p?.amount ?? p?.displayAmount),
          stock: l?.availability?.type ?? null,
          vendedor: l?.merchantInfo?.name ?? null,
          consultado,
        };
      }
    }
    return salida;
  } catch {
    return {};
  }
}

export const preciosHoy = unstable_cache(pedirPrecios, ["precios-amazon-v1"], { revalidate: 3600 });

/** Precio y stock de un ASIN, o null si hoy no hay dato de la API. */
export async function precioHoy(asin: string): Promise<PrecioHoy | null> {
  const todos = await preciosHoy();
  return todos[asin] ?? null;
}
