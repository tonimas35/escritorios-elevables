import { unstable_cache } from "next/cache";
import catalogo from "@/data/productos.json";
import { conReintentos, leerItem, sinOferta, vigentes, type DatoAmazon, type Item } from "./amazon-datos";

export type { DatoAmazon, PrecioHoy } from "./amazon-datos";

/**
 * Lo que Amazon dice hoy de cada modelo, de la Creators API (decidido con
 * Toni el 3/12/2026; CLAUDE.md, «Precios»): precio, stock, vendedor, oferta
 * de Amazon, precio más bajo de 30 días, puesto en ventas de su categoría y
 * fotos del listado.
 *
 * - Se pide una vez por hora para todo el catálogo (unstable_cache) y la web
 *   se regenera cada hora si hay visitas (revalidate en app/layout.tsx). El
 *   primero que entra tras horas sin visitas ve la copia anterior, así que
 *   next.config.ts pone un tope de un día (expireTime) y el workflow
 *   «Precios» visita todas las páginas dos veces cada mañana.
 * - Amazon solo deja enseñar precios que vienen de su API, con la fecha y la
 *   hora al lado: por eso cada dato lleva `consultado`.
 * - Nunca se guarda en el repositorio. Si faltan las credenciales, Amazon
 *   quita el acceso (menos de 10 ventas en 30 días) o la API falla, devuelve
 *   un objeto vacío y la web enseña lo de siempre: franja y foto del JSON.
 */

const MARKETPLACE = "www.amazon.es";
const API = "https://creatorsapi.amazon/catalog/v1/getItems";
const TOKEN: Record<string, string> = {
  "1": "https://api.amazon.com/auth/o2/token",
  "2": "https://api.amazon.co.uk/auth/o2/token",
  "3": "https://api.amazon.co.jp/auth/o2/token",
};
const RECURSOS = [
  "offersV2.listings.price",
  "offersV2.listings.availability",
  "offersV2.listings.merchantInfo",
  "offersV2.listings.isBuyBoxWinner",
  "offersV2.listings.condition",
  "offersV2.listings.dealDetails",
  "browseNodeInfo.browseNodes.salesRank",
  "images.primary.large",
  "images.variants.large",
];

async function pedirDatos(): Promise<Record<string, DatoAmazon>> {
  const id = process.env.CREATORS_API_CREDENTIAL_ID;
  const secreto = process.env.CREATORS_API_CREDENTIAL_SECRET;
  const version = process.env.CREATORS_API_VERSION ?? "3.2";
  if (!id || !secreto) return {};
  const t = await conReintentos(() =>
    fetch(TOKEN[version.trim().split(".").pop() ?? ""] ?? TOKEN["2"], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: secreto, scope: "creatorsapi::default" }),
      cache: "no-store",
    }),
  );
  if (!t.ok) return {};
  const token = (await t.json()).access_token as string;
  const asins = Object.entries(catalogo as Record<string, { estado?: string }>)
    .filter(([, p]) => p.estado === "activo")
    .map(([asin]) => asin);
  const consultado = new Date().toISOString();
  const salida: Record<string, DatoAmazon> = {};
  for (let i = 0; i < asins.length; i += 10) {
    const lote = asins.slice(i, i + 10);
    const r = await conReintentos(() =>
      fetch(API, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "x-marketplace": MARKETPLACE },
        body: JSON.stringify({
          itemIds: lote,
          itemIdType: "ASIN",
          marketplace: MARKETPLACE,
          partnerTag: "escritoriosel-21",
          resources: RECURSOS,
      }),
      cache: "no-store",
      }),
    );
    if (!r.ok) return {};
    const datos = await r.json();
    const items = (datos?.itemsResult?.items ?? []) as Item[];
    // Ningún artículo en todo el lote es un fallo de la API, no diez agotados.
    if (!items.length) throw new Error("Amazon: respuesta sin artículos");
    for (const asin of lote) salida[asin] = sinOferta(consultado);
    for (const item of items) {
      if (item.asin) salida[item.asin] = leerItem(item, consultado);
    }
  }
  return salida;
}

/** Una sola petición a la vez por proceso: las páginas que coinciden la comparten. */
let enCurso: Promise<Record<string, DatoAmazon>> | null = null;
const compartida = () => (enCurso ??= pedirDatos().finally(() => (enCurso = null)));

const guardados = unstable_cache(compartida, ["datos-amazon-v3"], { revalidate: 3600 });

/** Tras un fallo se deja de insistir un rato, para no frenar todas las páginas. */
const PAUSA_TRAS_FALLO = 60_000;
let falloHasta = 0;

/**
 * Todo lo de hoy, o vacío si no hay. Un fallo pasajero lanza un error dentro
 * de `guardados`, y así no se guarda: antes quedaba «sin datos» una hora
 * entera. Que Amazon niegue el acceso sí se guarda, como objeto vacío.
 */
export async function datosAmazon(): Promise<Record<string, DatoAmazon>> {
  if (Date.now() < falloHasta) return {};
  try {
    return vigentes(await guardados());
  } catch (e) {
    console.error(String(e));
    falloHasta = Date.now() + PAUSA_TRAS_FALLO;
    return {};
  }
}

/** Lo de hoy de un ASIN, o null si no hay dato de la API. */
export async function precioHoy(asin: string): Promise<DatoAmazon | null> {
  const todos = await datosAmazon();
  return todos[asin] ?? null;
}
