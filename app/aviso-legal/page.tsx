import type { Metadata } from "next";
import { CORREO } from "@/lib/contacto";
import { CambiarCookies } from "@/components/Cookies";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Aviso legal, política de afiliación y privacidad.",
  alternates: { canonical: "/aviso-legal" },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: "https://elevable.es" },
    { "@type": "ListItem", position: 2, name: "Aviso Legal", item: "https://elevable.es/aviso-legal" },
  ],
};

export default function AvisoLegalPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <p className="section-label mb-2">Legal</p>
      <h1 className="text-3xl" >Aviso legal</h1>

      <section className="mt-8 space-y-6 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        <h2>Afiliación con Amazon</h2>
        <p>
          Este sitio web participa en el Programa de Afiliados de Amazon EU, un
          programa de publicidad para afiliados disenado para ofrecer a sitios
          web un modo de obtener comisiones por publicidad, publicitando e
          incluyendo enlaces a Amazon.es.
        </p>
        <p>
          Como asociado de Amazon, obtenemos ingresos por las compras adscritas
          que cumplen los requisitos aplicables. Esto significa que si haces
          click en uno de nuestros enlaces y compras un producto en Amazon,
          nosotros recibimos una pequeña comisión sin ningún coste adicional
          para ti.
        </p>
        <p>
          Nuestras recomendaciones son independientes de las comisiones que
          recibimos. Analizamos cada producto de forma objetiva y nuestras
          opiniones no están influenciadas por la relación de afiliación.
        </p>

        <h2>Precios y disponibilidad</h2>
        <p>
          Los precios mostrados en este sitio web son orientativos y pueden
          variar en Amazon.es. Verificamos los precios periodicamente, pero no
          podemos garantizar que sean exactos en el momento de tu compra.
          Consulta siempre el precio final en Amazon antes de comprar.
        </p>

        <h2>Contenido</h2>
        <p>
          La información proporcionada en este sitio tiene caracter informativo.
          Nos esforzamos por mantener la información actualizada y precisa, pero
          no garantizamos la exactitud completa de todos los datos.
        </p>

        <h2>Política de privacidad</h2>
        <p>
          Este sitio no pide datos personales ni tiene registro de usuarios.
        </p>

        <h2 id="cookies">Cookies</h2>
        <p>
          Si lo aceptas en el aviso, usamos Google Analytics 4 para saber qué
          páginas se visitan y qué enlaces se pulsan. Guarda cookies propias de
          medición (las que empiezan por _ga) durante un máximo de dos años. Si
          lo rechazas, no se carga nada de Google y el sitio funciona igual.
        </p>
        <p>
          Tu elección se guarda en tu navegador, no en una cookie, y la puedes
          cambiar cuando quieras.
        </p>
        <p style={{ marginTop: 12 }}>
          <CambiarCookies />
        </p>
        <p>
          Al pulsar un enlace a Amazon sales de este sitio. Amazon y otros
          terceros pueden colocar y leer cookies en tu navegador, o usar
          tecnologías parecidas, para atribuir la compra y por sus propios
          motivos; se aplican las condiciones y la política de privacidad de
          Amazon.
        </p>

        <h2>Contacto</h2>
        <p>
          Para cualquier consulta relacionada con este sitio, o para avisarnos
          de un error, escríbenos a{" "}
          <a href={`mailto:${CORREO}`} className="underline" style={{ color: "var(--verde-estructura)" }}>{CORREO}</a>.
        </p>
      </section>
    </div>
  );
}
