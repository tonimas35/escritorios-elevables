import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AvisoCookies } from "@/components/Cookies";
import { ORGANIZACION } from "@/lib/schema";
import { ANIO } from "@/lib/fecha";


// Tema «Ficha técnica»: Inter para el cuerpo e Inter Tight para los
// titulares (app/globals.css, al final).
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
});

// Toda la web se regenera cada hora: el precio de hoy viene de la Creators
// API de Amazon (lib/precios-hoy.ts). Se regenera cuando entra alguien, así
// que tras un rato sin visitas el primero ve la copia anterior, con su hora;
// el tope es de un día (expireTime en next.config.ts).
export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    default: `Escritorios elevables ${ANIO}: comparativa y guía de compra — Elevable`,
    template: "%s — Elevable",
  },
  description:
    `Qué escritorio elevable comprar en ${ANIO}: comparativa por especificaciones de fabricante, franjas de precio con fecha de verificación y herramientas para elegir.`,
  metadataBase: new URL("https://elevable.es"),
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Elevable",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${interTight.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  name: "Elevable",
                  url: "https://elevable.es",
                  inLanguage: "es-ES",
                  publisher: { "@id": ORGANIZACION["@id"] },
                },
                ORGANIZACION,
              ],
            }),
          }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AvisoCookies />
      </body>
    </html>
  );
}
