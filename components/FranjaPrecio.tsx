import { PrecioHoy } from "@/components/broadsheet/PrecioHoy";
import type { Product } from "@/lib/types";

/**
 * Precio junto al CTA en las páginas con el diseño anterior. Desde el
 * 3/12/2026 delega en PrecioHoy: precio de hoy de la Creators API con su
 * hora, o la franja de siempre si no hay dato.
 */
export async function FranjaPrecio({ product }: { product: Product }) {
  return <PrecioHoy producto={product} style={{ marginBottom: 8 }} />;
}
