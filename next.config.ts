import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Tope de antigüedad de una página guardada: un día. Por defecto es un año,
   * y con pocas visitas el primero que entraba veía precios de hacía horas o
   * días. Amazon no deja enseñar datos de su API de más de 24 horas.
   */
  expireTime: 86400,

  /**
   * www.elevable.es redirige a elevable.es con un 308 permanente.
   *
   * Google tenia indexada la home *con* www mientras el resto del sitio iba
   * sin www: dos copias del mismo contenido compitiendo entre si. El
   * middleware solo marcaba noindex, que borra la pagina del indice pero no
   * traslada nada; la redireccion permanente si consolida las dos versiones
   * en una.
   *
   * Va aqui y no en el middleware porque los redirects de next.config se
   * evaluan antes, y porque Vercel los resuelve en el CDN sin ejecutar la
   * aplicacion.
   */
  async redirects() {
    return [
      {
        source: "/:ruta*",
        has: [{ type: "host", value: "www.elevable.es" }],
        destination: "https://elevable.es/:ruta*",
        permanent: true,
      },
      {
        // El ASIN que se presentaba como "Flexispot E7" es un EG1
        // (data/cambios-catalogo.json, 24/09/2026). La review del E7
        // describia otro producto y se retira; su URL, ya indexada, lleva a
        // la ficha del modelo real en vez de dar un 404.
        source: "/flexispot-e7-opiniones",
        destination: "/flexispot-eg1-opiniones",
        permanent: true,
      },
      {
        // VASAGLE 160x70, retirado el 24/09/2026 (data/cambios-catalogo.json).
        // La URL, ya indexada, lleva a la ficha de su sucesor, el SONGMICS
        // 160x70, en vez de dar un 404.
        source: "/vasagle-160-opiniones",
        destination: "/songmics-160-opiniones",
        permanent: true,
      },
      {
        // MAIDeSITe T2 Pro MAX, retirado el 25/09/2026 por no llegar a 100
        // valoraciones (data/cambios-catalogo.json). Su review, ya indexada,
        // lleva a la ficha de su sucesor, el T2 Pro Plus.
        source: "/maidesite-t2-pro-opiniones",
        destination: "/maidesite-t2-pro-plus-opiniones",
        permanent: true,
      },
      {
        // FLEXISPOT 160x80, retirado el 22/10/2026 por nota por debajo de 7,5
        // (data/cambios-catalogo.json). Su ficha lleva a la del otro completo
        // de su franja, el MAIDeSITe S2 Pro, en vez de dar un 404.
        source: "/flexispot-160x80-opiniones",
        destination: "/maidesite-s2-pro-opiniones",
        permanent: true,
      },
      {
        // Enlaces cortos para la bio de las redes (21/10/2026): llevan a la
        // home con la UTM, para que GA4 cuente la visita como de esa red.
        // Temporales (307) a propósito: el destino puede cambiar y no son
        // páginas que deban indexarse.
        source: "/ig",
        destination: "/?utm_source=instagram&utm_medium=bio",
        permanent: false,
      },
      {
        source: "/tiktok",
        destination: "/?utm_source=tiktok&utm_medium=bio",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "images-na.ssl-images-amazon.com",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
