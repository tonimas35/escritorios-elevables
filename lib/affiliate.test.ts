import { test } from "node:test";
import assert from "node:assert/strict";
import { affiliateLink, tagParaRuta } from "./affiliate.ts";

test("cada tipo de página lleva su ID de seguimiento", () => {
  assert.equal(tagParaRuta("/flexispot-e1-pro-opiniones"), "escritoriosel-21");
  assert.equal(tagParaRuta("/fezibo-opiniones"), "escritoriosel-21");
  assert.equal(tagParaRuta("/black-friday-escritorio-elevable"), "elevableofertas-21");
  assert.equal(tagParaRuta("/"), "elevablecomp-21");
  assert.equal(tagParaRuta("/mejor-escritorio-elevable"), "elevablecomp-21");
  assert.equal(tagParaRuta("/flexispot-vs-maidesite"), "elevablecomp-21");
  assert.equal(tagParaRuta(null), "escritoriosel-21");
});

test("el formato del enlace no cambia, solo el tag", () => {
  assert.equal(
    affiliateLink("B084KW7N8C"),
    "https://www.amazon.es/dp/B084KW7N8C?tag=escritoriosel-21&linkCode=ogi&th=1&psc=1",
  );
  assert.equal(
    affiliateLink("B084KW7N8C", "/comparador"),
    "https://www.amazon.es/dp/B084KW7N8C?tag=elevablecomp-21&linkCode=ogi&th=1&psc=1",
  );
});
