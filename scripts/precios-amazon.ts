/**
 * Comprueba cada mañana, con la Creators API de Amazon (la sucesora de
 * PA-API 5), si los modelos activos del catálogo siguen dentro de su franja
 * de precio y si hay stock. Sustituye a mirar los 16 modelos a mano en el
 * Chrome de Toni (MANTENIMIENTO.md, «Cada mes»).
 *
 * No cambia data/productos.json ni guarda precios exactos: el precio al
 * céntimo vive en Amazon (CLAUDE.md, «Precios») y los datos de la API no se
 * deben almacenar. Solo deja, para cada modelo, si el precio de hoy está por
 * debajo, dentro o por encima de su franja, si hay stock y quién lo vende.
 * Con eso Claude propone a Toni qué franjas revisar; los cambios siguen
 * pasando por un PR con su visto bueno.
 *
 * Credenciales: secretos de GitHub CREATORS_API_CREDENTIAL_ID,
 * CREATORS_API_CREDENTIAL_SECRET y CREATORS_API_VERSION, creados por Toni el
 * 1/12/2026 en Afiliados > API para creadores. Amazon exige al menos 10 ventas
 * válidas en los últimos 30 días para dar y mantener el acceso: si se pierde,
 * el script lo dice y termina sin error, y se vuelve a la revisión a mano.
 */
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";

const MARKETPLACE = "www.amazon.es";
const PARTNER_TAG = "escritoriosel-21";
const API = "https://creatorsapi.amazon/catalog/v1/getItems";
// La versión de la credencial decide el endpoint del token (x.1 NA, x.2 EU, x.3 FE).
const TOKEN: Record<string, string> = {
  "1": "https://api.amazon.com/auth/o2/token",
  "2": "https://api.amazon.co.uk/auth/o2/token",
  "3": "https://api.amazon.co.jp/auth/o2/token",
};

type Producto = {
  nombre: string;
  estado?: string;
  precio_min: number | null;
  precio_max: number | null;
  precio_verificado: string | null;
};

export type Estado = "debajo" | "dentro" | "encima" | "sin_precio" | "sin_franja";

/** Lo que usamos de una oferta de la respuesta (offersV2.listings[]). */
type Listing = {
  price?: { money?: { amount?: number | string }; amount?: number | string; displayAmount?: string };
  availability?: { type?: string; message?: string };
  merchantInfo?: { name?: string };
  isBuyBoxWinner?: boolean;
};
type Item = { asin?: string; ASIN?: string; offersV2?: { listings?: Listing[] } };
type Fila = {
  asin: string;
  nombre: string;
  franja: string | null;
  franja_verificada: string | null;
  estado: Estado | "no_encontrado";
  stock: string;
  vendedor: string | null;
};

/** Dónde cae un precio respecto a la franja guardada. */
export function compararConFranja(precio: number | null, min: number | null, max: number | null): Estado {
  if (min === null || max === null) return "sin_franja";
  if (precio === null) return "sin_precio";
  if (precio < min) return "debajo";
  if (precio > max) return "encima";
  return "dentro";
}

/** El precio de la oferta, venga en `price.money.amount` o en `price.amount`. */
export function precioDe(listing: Listing | undefined): number | null {
  const p = listing?.price;
  const v = p?.money?.amount ?? p?.amount ?? p?.displayAmount;
  // «1.234,50 €» → 1234.5; «199.99» → 199.99
  const limpio = typeof v === "string" ? v.replace(/[^\d,.-]/g, "") : "";
  const n = typeof v === "string" ? Number(limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

async function token(id: string, secreto: string, version: string): Promise<string> {
  const url = TOKEN[version.trim().split(".").pop() ?? ""] ?? TOKEN["2"];
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: secreto, scope: "creatorsapi::default" }),
  });
  const cuerpo = await r.text();
  if (!r.ok) throw new Error(`Token: HTTP ${r.status} ${cuerpo.slice(0, 300)}`);
  return JSON.parse(cuerpo).access_token;
}

async function main() {
  const id = process.env.CREATORS_API_CREDENTIAL_ID;
  const secreto = process.env.CREATORS_API_CREDENTIAL_SECRET;
  const version = process.env.CREATORS_API_VERSION ?? "3.2";
  const hoy = new Date().toISOString().slice(0, 10);
  const salida = "salida/precios";
  mkdirSync(salida, { recursive: true });
  const resumen = (t: string) => process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + "\n");

  if (!id || !secreto) {
    console.log("Faltan los secretos de la Creators API: no se comprueba nada.");
    return;
  }

  const catalogo: Record<string, Producto> = JSON.parse(readFileSync("data/productos.json", "utf8"));
  const activos = Object.entries(catalogo).filter(([, p]) => p.estado === "activo");

  const acceso = await token(id, secreto, version);
  const filas: Fila[] = [];
  let noElegible = "";
  for (let i = 0; i < activos.length; i += 10) {
    const lote = activos.slice(i, i + 10);
    const r = await fetch(API, {
      method: "POST",
      headers: { Authorization: `Bearer ${acceso}`, "Content-Type": "application/json", "x-marketplace": MARKETPLACE },
      body: JSON.stringify({
        itemIds: lote.map(([asin]) => asin),
        itemIdType: "ASIN",
        marketplace: MARKETPLACE,
        partnerTag: PARTNER_TAG,
        resources: [
          "offersV2.listings.price",
          "offersV2.listings.availability",
          "offersV2.listings.merchantInfo",
          "offersV2.listings.isBuyBoxWinner",
        ],
      }),
    });
    const texto = await r.text();
    if (!r.ok) {
      if (/NotEligible/i.test(texto)) {
        noElegible = texto.slice(0, 300);
        break;
      }
      throw new Error(`getItems: HTTP ${r.status} ${texto.slice(0, 300)}`);
    }
    const datos = JSON.parse(texto);
    const items: Item[] = datos?.itemsResult?.items ?? datos?.ItemsResult?.Items ?? [];
    // Los ASIN que Amazon no devuelve vienen con su motivo en `errors`.
    for (const e of (datos?.errors ?? datos?.Errors ?? []) as { code?: string; Code?: string; message?: string; Message?: string }[])
      console.log(`Aviso de Amazon: ${e.code ?? e.Code} ${(e.message ?? e.Message ?? "").slice(0, 200)}`);
    if (i === 0 && items[0]) console.log("Campos de la respuesta:", Object.keys(items[0]).join(", "));
    for (const [asin, p] of lote) {
      const item = items.find((x) => (x.asin ?? x.ASIN) === asin);
      const listings: Listing[] = item?.offersV2?.listings ?? [];
      const l = listings.find((x) => x.isBuyBoxWinner) ?? listings[0];
      const precio = precioDe(l);
      filas.push({
        asin,
        nombre: p.nombre,
        franja: p.precio_min !== null && p.precio_max !== null ? `${p.precio_min}-${p.precio_max}` : null,
        franja_verificada: p.precio_verificado,
        estado: item ? compararConFranja(precio, p.precio_min, p.precio_max) : "no_encontrado",
        stock: l ? (l.availability?.type ?? l.availability?.message ?? "con oferta") : "sin oferta",
        vendedor: l?.merchantInfo?.name ?? null,
      });
    }
  }

  if (noElegible) {
    console.log(`Amazon aún no da acceso a la API (${noElegible}). Hasta 48 h tras crear la credencial; si sigue, faltan las 10 ventas en 30 días.`);
    writeFileSync(`${salida}/precios.json`, JSON.stringify({ fecha: hoy, acceso: false, motivo: "AssociateNotEligible" }, null, 2));
    resumen(`## Precios ${hoy}\n\nSin acceso a la Creators API todavía (AssociateNotEligible).`);
    return;
  }

  writeFileSync(`${salida}/precios.json`, JSON.stringify({ fecha: hoy, acceso: true, modelos: filas }, null, 2));
  const fuera = filas.filter((f) => f.estado !== "dentro");
  const linea = (f: Fila) => `| ${f.nombre} | ${f.franja ?? "—"} | ${f.estado} | ${f.stock} | ${f.vendedor ?? "—"} |`;
  resumen(
    [
      `## Precios ${hoy}`,
      "",
      `${filas.length - fuera.length} de ${filas.length} dentro de su franja.`,
      "",
      "| Modelo | Franja | Hoy | Stock | Vende |",
      "|---|---|---|---|---|",
      ...filas.map(linea),
    ].join("\n"),
  );
  console.log(`${filas.length - fuera.length} de ${filas.length} dentro de su franja.`);
  for (const f of fuera) console.log(`- ${f.nombre}: ${f.estado} (${f.stock})`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
