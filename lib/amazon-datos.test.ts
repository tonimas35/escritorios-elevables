import { test } from "node:test";
import assert from "node:assert/strict";
import { conReintentos, leerItem, sinOferta, sinStock, vigentes } from "./amazon-datos.ts";

// Forma real de la respuesta de la Creators API (3/12/2026), con importes de ejemplo.
const item = {
  asin: "B0G4MLM62V",
  browseNodeInfo: {
    browseNodes: [
      { contextFreeName: "Escritorios de oficina", displayName: "Escritorios", salesRank: 183 },
      { contextFreeName: "Paid Social", displayName: "Paid Social" },
    ],
  },
  images: {
    primary: { large: { url: "https://m.media-amazon.com/images/I/a.jpg" } },
    variants: [{ large: { url: "https://m.media-amazon.com/images/I/b.jpg" } }, { large: { url: "https://m.media-amazon.com/images/I/a.jpg" } }],
  },
  offersV2: {
    listings: [
      { condition: { value: "Used" }, isBuyBoxWinner: false, price: { money: { amount: 50 } } },
      {
        availability: { type: "IN_STOCK" },
        condition: { value: "New" },
        dealDetails: { badge: "Oferta flash", endTime: "2026-12-06T22:59:59Z" },
        isBuyBoxWinner: true,
        merchantInfo: { name: "FLEXISPOT GmbH" },
        price: {
          money: { amount: 123.49, displayAmount: "123,49 €" },
          savingBasis: { money: { amount: 129.99 }, savingBasisType: "LOWEST_PRICE_STRIKETHROUGH" },
        },
      },
    ],
  },
};

test("lee precio, stock, oferta, mínimo de 30 días, ranking y fotos", () => {
  const d = leerItem(item, "2026-12-03T10:00:00Z");
  assert.equal(d.precio, 123.49);
  assert.equal(d.stock, "IN_STOCK");
  assert.equal(d.vendedor, "FLEXISPOT GmbH");
  assert.deepEqual(d.oferta, { etiqueta: "Oferta flash", hasta: "2026-12-06T22:59:59Z" });
  assert.equal(d.minimo30, 129.99);
  assert.deepEqual(d.ranking, { puesto: 183, categoria: "Escritorios de oficina" });
  assert.deepEqual(d.imagenes, ["https://m.media-amazon.com/images/I/a.jpg", "https://m.media-amazon.com/images/I/b.jpg"]);
});

test("sin ofertas nuevas no hay precio, y nunca se usa la de segunda mano", () => {
  const d = leerItem({ asin: "X", offersV2: { listings: [{ condition: { value: "Used" }, price: { money: { amount: 50 } } }] } }, "t");
  assert.equal(d.precio, null);
  assert.equal(d.ranking, null);
  assert.deepEqual(d.imagenes, []);
});

test("un modelo que Amazon no devuelve, o agotado, cuenta como sin stock; con precio, no", () => {
  assert.equal(sinStock(sinOferta("t")), true);
  assert.equal(sinOferta("t").consultado, "t");
  assert.equal(sinStock({ ...leerItem(item, "t"), stock: "OUT_OF_STOCK" }), true);
  assert.equal(sinStock(leerItem(item, "t")), false);
  // Se envía más tarde, pero se puede comprar.
  assert.equal(sinStock({ ...leerItem(item, "t"), stock: "AVAILABLE_DATE" }), false);
});

test("repite un 429 o un 5xx, pero no una negativa de acceso", async () => {
  const guion = (codigos: number[]) => {
    let n = 0;
    return { pedir: async () => new Response(null, { status: codigos[n++] }), veces: () => n };
  };
  const a = guion([429, 503, 200]);
  assert.equal((await conReintentos(a.pedir, [1, 1, 1])).status, 200);
  assert.equal(a.veces(), 3);
  const b = guion([403, 200]);
  assert.equal((await conReintentos(b.pedir, [1])).status, 403);
  assert.equal(b.veces(), 1);
  await assert.rejects(conReintentos(guion([429, 429]).pedir, [1]));
});

test("un dato de más de 24 horas no se enseña", () => {
  const ahora = Date.parse("2026-12-23T20:00:00Z");
  const d = { a: sinOferta("2026-12-23T01:00:00Z"), b: sinOferta("2026-12-22T19:00:00Z") };
  assert.deepEqual(Object.keys(vigentes(d, ahora)), ["a"]);
});
