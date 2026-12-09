import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { CambioCatalogo, Product, ProductMap } from "./types";
import { validarCatalogo, validarCandidatos, DIAS_FRANJA } from "./validacion.ts";

const leer = <T>(ruta: string): T =>
  JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8")) as T;

const real = leer<ProductMap>("data/productos.json");
const cambios = leer<CambioCatalogo[]>("data/cambios-catalogo.json");
// "Hoy" es la ultima fecha de verificacion del catalogo: asi el test no
// ve fechas futuras cada vez que se actualizan las franjas.
const HOY = new Date(
  Object.values(real)
    .flatMap((p) => [p.precio_verificado, p.specs_verificado])
    .filter((f): f is string => !!f)
    .sort()
    .at(-1)!,
);

/** Copia del catálogo real con un modelo modificado. */
function catalogoCon(slug: string, cambio: (p: Product) => void): ProductMap {
  const copia = structuredClone(real);
  const p = Object.values(copia).find((q) => q.slug === slug)!;
  cambio(p);
  return copia;
}

const errores = (c: ProductMap, cam = cambios, hoy = HOY) => validarCatalogo(c, cam, hoy).errores;
const avisos = (c: ProductMap, cam = cambios, hoy = HOY) => validarCatalogo(c, cam, hoy).avisos;

test("el catálogo real no tiene errores", () => {
  assert.deepEqual(errores(real), []);
});

test("precio suelto o recuento de reseñas en el texto es error", () => {
  const c1 = catalogoCon("flexispot-eg1", (p) => p.pros.push("Cuesta solo 110 €"));
  assert.match(errores(c1).join("\n"), /cifra prohibida en pros/);
  const c2 = catalogoCon("flexispot-eg1", (p) => (p.veredicto = "Con más de 500 valoraciones"));
  assert.match(errores(c2).join("\n"), /cifra prohibida en veredicto/);
});

test("franja de precio incompleta es error", () => {
  const c = catalogoCon("flexispot-eg1", (p) => (p.precio_verificado = null));
  assert.match(errores(c).join("\n"), /van juntos o ninguno/);
});

test("franja con mínimo mayor que máximo es error", () => {
  const c = catalogoCon("flexispot-eg1", (p) => (p.precio_min = 300));
  assert.match(errores(c).join("\n"), /precio_min mayor que precio_max/);
});

test("franja vieja es aviso, no error", () => {
  const tarde = new Date(HOY.getTime() + (DIAS_FRANJA + 30) * 86_400_000);
  assert.deepEqual(errores(real, cambios, tarde), []);
  assert.match(avisos(real, cambios, tarde).join("\n"), /franja verificada hace/);
});

test("slug repetido es error", () => {
  const c = catalogoCon("ergear-120", (p) => (p.slug = "fezibo-120"));
  assert.match(errores(c).join("\n"), /slug repetido/);
});

test("retirado pero disponible es error", () => {
  const c = catalogoCon("fezibo-120", (p) => (p.estado = "retirado"));
  assert.match(errores(c).join("\n"), /retirado pero sigue/);
});

test("sucesor inexistente o no disponible es error", () => {
  const c1 = catalogoCon("fezibo-120", (p) => (p.sucesor = "no-existe"));
  assert.match(errores(c1).join("\n"), /no existe/);
  const c2 = catalogoCon("ergear-120", (p) => (p.disponible = false, p.estado = "retirado"));
  const c3 = structuredClone(c2);
  Object.values(c3).find((p) => p.slug === "fezibo-120")!.sucesor = "ergear-120";
  assert.match(errores(c3).join("\n"), /no está disponible/);
});

test("falta un campo de specs es error", () => {
  const c = catalogoCon("flexispot-eg1", (p) => delete (p.specs as Partial<Product["specs"]>).garantia_anos);
  assert.match(errores(c).join("\n"), /specs.garantia_anos/);
});

test("el registro de cambios solo admite slugs del catálogo", () => {
  const mal = [...cambios, { fecha: "2026-09-23", tipo: "baja", slug: "fantasma", motivo: "x" } as CambioCatalogo];
  assert.match(errores(real, mal).join("\n"), /"fantasma" no está en el catálogo/);
});

test("avisa de franjas con más de cinco modelos", () => {
  // La franja B tiene 4 modelos desde el 9/12/2026 (el FLEXISPOT 140x70
  // pasó a C); se reactivan dos de sus retirados: 4 + 2 = 6.
  const c = structuredClone(real);
  for (const p of Object.values(c)) {
    if (p.slug === "vasagle-160" || p.slug === "devoko-160") {
      p.disponible = true;
      p.estado = "activo";
    }
  }
  assert.match(avisos(c).join("\n"), /franja B: 6 modelos activos \(máximo 5\)/);
});

test("con cinco modelos en una franja no avisa", () => {
  // El catálogo real tiene 5 en la franja B desde el 22/10/2026.
  const c = structuredClone(real);
  assert.doesNotMatch(avisos(c).join("\n"), /franja B: \d modelos activos \(máximo/);
});

test("el titular tampoco puede llevar precio", () => {
  const c = catalogoCon("vasagle-100", (p) => (p.titular = "VASAGLE 100x60 por 79 €"));
  assert.match(errores(c).join("\n"), /cifra prohibida en titular/);
});

test("el filtro de cifras no confunde un nombre de modelo con un recuento", () => {
  const c = catalogoCon("flexispot-eg1", (p) => (p.titular = "Flexispot E7, opiniones: marco de doble motor"));
  assert.deepEqual(errores(c), []);
  for (const mal of ["2.100 valoraciones", "951 opiniones", "2100+ reviews", "12,50 €", "110 EUR"]) {
    const c2 = catalogoCon("flexispot-eg1", (p) => (p.veredicto = mal));
    assert.match(errores(c2).join("\n"), /cifra prohibida/, mal);
  }
});

test("avisa, sin romper, de un modelo por debajo de la nota mínima", () => {
  const c = catalogoCon("vasagle-100", (p) => {
    p.specs.sistema_anticolision = false;
    p.specs.presets_memoria = 0;
    p.specs.peso_max_carga_kg = 20;
    p.rating = 3.8;
  });
  assert.deepEqual(errores(c), []);
  assert.match(avisos(c).join("\n"), /vasagle-100: nota .* por debajo de 7,?5/);
});

test("la lista de candidatos real no tiene errores", () => {
  const candidatos = JSON.parse(readFileSync(new URL("../data/candidatos.json", import.meta.url), "utf8")).modelos;
  assert.deepEqual(validarCandidatos(candidatos, real).errores, []);
});

test("un candidato con cifra o que choca con el catálogo es error", () => {
  const base = { asin: "B0FQBQFZR5", nombre: "ErGear 160x80", tipo: "completo", revisado: "2026-10-22" };
  const r = validarCandidatos(
    [
      { ...base, estado: "descartado", motivo: "Tiene 4.135 valoraciones" },
      { ...base, asin: "X1", estado: "en-catalogo", motivo: "Entró." },
    ],
    real,
  ).errores.join("\n");
  assert.match(r, /cifra prohibida/);
  assert.match(r, /activo en el catálogo pero figura como descartado/);
  assert.match(r, /figura en el catálogo pero no está activo/);
});
