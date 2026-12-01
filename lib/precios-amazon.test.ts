import { test } from "node:test";
import assert from "node:assert/strict";
import { compararConFranja, precioDe } from "../scripts/precios-amazon.ts";

test("el precio de hoy se compara con la franja guardada", () => {
  assert.equal(compararConFranja(90, 100, 130), "debajo");
  assert.equal(compararConFranja(100, 100, 130), "dentro");
  assert.equal(compararConFranja(130, 100, 130), "dentro");
  assert.equal(compararConFranja(131, 100, 130), "encima");
  assert.equal(compararConFranja(null, 100, 130), "sin_precio");
  assert.equal(compararConFranja(120, null, 130), "sin_franja");
});

test("el precio se lee venga como venga en la respuesta", () => {
  assert.equal(precioDe({ price: { money: { amount: 199.99 } } }), 199.99);
  assert.equal(precioDe({ price: { amount: 150 } }), 150);
  assert.equal(precioDe({ price: { displayAmount: "1.234,50 €" } }), 1234.5);
  assert.equal(precioDe({ price: { displayAmount: "199,99 €" } }), 199.99);
  assert.equal(precioDe(undefined), null);
  assert.equal(precioDe({}), null);
});
