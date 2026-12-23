import type React from "react";
import { franjaCorta, franjaPrecio } from "@/lib/ficha";
import { getProductBySlug } from "@/lib/products";
import { sinStock } from "@/lib/amazon-datos";
import { precioHoy } from "@/lib/precios-hoy";
import type { Product } from "@/lib/types";

/** «Nº 2 en ventas en Escritorios de oficina de Amazon», solo en el top 100. */
export async function RankingAmazon({ producto, style }: { producto: Product; style?: React.CSSProperties }) {
  const asin = getProductBySlug(producto.slug)?.[0];
  const r = asin ? (await precioHoy(asin))?.ranking : null;
  if (!r || r.puesto > 100) return null;
  return (
    <p className="bs-kicker" style={{ color: "var(--bs-verde-botella)", ...style }}>
      Nº {r.puesto} en ventas en {r.categoria} de Amazon
    </p>
  );
}

/**
 * Lo que se enseña del precio junto al CTA.
 *
 * Con dato de la Creators API de esta hora: el precio de hoy con la hora en
 * que se consultó (Amazon lo exige), y su posición frente a la franja, que
 * pasa a ser la referencia del precio habitual. La franja se sigue viendo
 * porque los datos estructurados la declaran.
 * Sin dato de la API (sin credenciales, sin acceso o con error): la franja de
 * siempre, como hasta el 3/12/2026.
 */

const euros = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const hora = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" });

export type Comparacion = "debajo" | "dentro" | "encima";
export function compararConHabitual(precio: number, p: Product): Comparacion | null {
  if (p.precio_min === null || p.precio_max === null) return null;
  return precio < p.precio_min ? "debajo" : precio > p.precio_max ? "encima" : "dentro";
}

export async function PrecioHoy({
  producto,
  ficha = false,
  style,
}: {
  producto: Product;
  ficha?: boolean;
  style?: React.CSSProperties;
}) {
  const asin = getProductBySlug(producto.slug)?.[0];
  const hoy = asin ? await precioHoy(asin) : null;
  const franja = franjaPrecio(producto);
  const clase = ficha ? "bs-afiliado" : "bs-afiliado bs-afiliado-mini";

  if (!hoy) return franja ? <p className={clase} style={style}>{franja}</p> : null;

  const [dia, hhmm] = hora(hoy.consultado).split(", ");
  const cuando = `a las ${hhmm} del ${dia}`;
  const habitual = franjaCorta(producto);

  if (sinStock(hoy) || hoy.precio === null) {
    return (
      <p className={clase} style={style}>
        <strong>{hoy.stock === "OUT_OF_STOCK" ? "Agotado" : "Sin oferta"} ahora mismo en Amazon.es</strong> (consultado {cuando}).
        {habitual && ` Precio habitual: ${habitual}.`}
        {ficha && (
          <>
            {" "}
            <a href="#alternativas">Mira las alternativas</a>.
          </>
        )}
      </p>
    );
  }

  const c = compararConHabitual(hoy.precio, producto);
  const frase =
    c === "debajo"
      ? `Por debajo de su precio habitual (${habitual}).`
      : c === "encima"
        ? `Por encima de su precio habitual (${habitual}): si no tienes prisa, espera.`
        : c === "dentro"
          ? `Dentro de su precio habitual (${habitual}).`
          : null;

  // Lo que dice la propia Amazon: oferta en curso y precio más bajo de 30 días.
  const hasta = hoy.oferta?.hasta
    ? new Date(hoy.oferta.hasta).toLocaleDateString("es-ES", { timeZone: "Europe/Madrid", day: "numeric", month: "numeric" })
    : null;
  const amazon = [
    hoy.oferta && `${hoy.oferta.etiqueta} de Amazon${hasta ? ` hasta el ${hasta}` : ""}`,
    hoy.minimo30 !== null &&
      (hoy.precio < hoy.minimo30
        ? `más barato que su mínimo de los últimos 30 días (${euros(hoy.minimo30)})`
        : hoy.precio === hoy.minimo30
          ? "igual que su mínimo de los últimos 30 días"
          : null),
  ].filter(Boolean);

  return (
    <p className={clase} style={style}>
      <strong style={{ color: "var(--bs-tinta, inherit)", fontSize: ficha ? "1.15em" : "1.1em" }}>{euros(hoy.precio)}</strong> en
      Amazon.es, consultado {cuando}; puede cambiar.
      {hoy.stock === "AVAILABLE_DATE" && " Ahora mismo no se envía al momento."}
      {frase && (
        <>
          <br />
          {c === "debajo" ? <strong>{frase}</strong> : frase}
        </>
      )}
      {amazon.length > 0 && (
        <>
          <br />
          {amazon.join(", ").replace(/^./, (x) => x.toUpperCase())}.
        </>
      )}
    </p>
  );
}
