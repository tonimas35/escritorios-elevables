# Mantenimiento del catálogo

Este fichero es el índice de los productos que viven en la web y la rutina para
mantenerlos al día. **No es la fuente de los datos**: la fuente es
`data/productos.json` y solo esa. Aquí están el índice estable (ASIN y slug, que
no cambian), dónde aparece cada modelo y qué hay que revisar cada cuánto.

Si al leer esto la tabla no coincide con el JSON, manda el JSON.

## El catálogo: 16 modelos activos y 4 retirados

Última revisión de precios: **9/12/2026** (la siguiente, el 15/01/2027). El
23/12 los 16 estaban dentro de su franja.

| ASIN | slug | Modelo | Franja | Ficha propia |
|---|---|---|---|---|
| `B0FSQ8W2C1` | `vasagle-100` | VASAGLE 100x60 | 70–90 € | `/vasagle-100-opiniones` (plantilla) |
| `B0D9MGDDHD` | `ergear-120` | ErGear 120x60 | 90–120 € | `/ergear-120-opiniones` (plantilla) |
| `B0CF29CLCP` | `vasagle-160` | ~~VASAGLE 160x70~~ retirado el 24/09/2026 (sucesor `songmics-160`) | — | `/vasagle-160-opiniones` redirige a `/songmics-160-opiniones` |
| `B0CKVJ1C8M` | `devoko-120` | Devoko 120x60 (hasta el 3/12/2026, `B0CKVPFSTD`, que Amazon redirige aquí y la API daba agotado) | 100–140 € | `/devoko-120-opiniones` (plantilla) |
| `B0DZCV1MVF` | `fezibo-120` | FEZIBO 120x60 | 100–160 € | `/fezibo-opiniones` |
| `B0CV4V22XL` | `songmics-160` | SONGMICS 160x70 | 120–160 € | `/songmics-160-opiniones` (plantilla) |
| `B0CKVPZ93G` | `devoko-160` | ~~Devoko 160x70~~ retirado el 24/09/2026 (sucesor `songmics-160`) | — | — |
| `B0CDLBJ1VW` | `sanodesk-140` | SANODESK 140x60 | 140–180 € | `/sanodesk-140-opiniones` (plantilla) |
| `B0G4MLM62V` | `flexispot-eg1` | FLEXISPOT EG1 (marco; hasta el 2/12/2026, `B084KW7N8C`, que se quedó sin oferta destacada; las 8 variantes subieron a 166–190 € y el 9/12 dejó de ser el marco con anticolisión más asequible) | 150–210 € | `/flexispot-eg1-opiniones` (plantilla; `/flexispot-e7-opiniones` redirige), `/flexispot-vs-maidesite` |
| `B0DG2VTCXS` | `maidesite-t2-pro-max` | ~~MAIDeSITe T2 Pro MAX~~ retirado el 25/09/2026 (sucesor `maidesite-t2-pro-plus`) | — | `/maidesite-t2-pro-opiniones` redirige a `/maidesite-t2-pro-plus-opiniones` |
| `B09TQR3MMM` | `maidesite-s2-pro` | MAIDeSITe S2 Pro 140x70 | 380–480 € | `/maidesite-s2-pro-opiniones` (plantilla), `/flexispot-vs-maidesite` |
| `B09R746JHX` | `flexispot-160x80` | ~~FLEXISPOT 160x80~~ retirado el 22/10/2026 (sucesor `maidesite-s2-pro`) | — | `/flexispot-160x80-opiniones` redirige a `/maidesite-s2-pro-opiniones`; sigue como referencia en `/sanodesk-vs-flexispot` |
| `B0CQNV8WBS` | `ergear-marco` | ErGear marco 2 motores | 150–190 € | `/ergear-marco-opiniones` (plantilla) |
| `B08DXZ6JJ5` | `maidesite-t1` | MAIDeSITe T1 (marco) | 150–200 € | `/maidesite-t1-opiniones` (plantilla) |
| `B083T9Z4SG` | `maidesite-t2-pro-dual` | MAIDeSITe T2 Pro (marco) | 260–330 € | `/maidesite-t2-pro-dual-opiniones` (plantilla) |
| `B087JF3B5S` | `maidesite-t2-pro-plus` | MAIDeSITe T2 Pro Plus (marco) | 290–370 € | `/maidesite-t2-pro-plus-opiniones` (plantilla) |
| `B0727PTRVL` | `flexispot-e1-pro` | FLEXISPOT E1 Pro (marco) | 160–220 € | `/flexispot-e1-pro-opiniones` (plantilla) |
| `B0D9B2ST4N` | `flexispot-140x70` | FLEXISPOT 140x70 doble motor | 260–340 € | `/flexispot-140x70-opiniones` (plantilla) |
| `B0GQKLHPZZ` | `woltu-80` | WOLTU 80x48 | 70–100 € | `/woltu-80-opiniones` (plantilla) |
| `B0FQBQFZR5` | `ergear-160` | ErGear 160x80 | 120–150 € | `/ergear-160-opiniones` (plantilla) |

Los activos salen además en la home, en `/mejor-escritorio-elevable` y en
`/comparador`.

### Huecos conocidos

Cuatro modelos activos tienen el campo `define` vacío: `ergear-120`,
`devoko-120`, `fezibo-120` y `songmics-160`. Se dejó así cuando sus specs no los
distinguían entre sí; tras la verificación del 24–25/09 ya no son idénticos
(el ErGear declara 80 kg, el Devoko trae soporte de monitor, el FEZIBO
anticolisión y el SONGMICS es el de más valoraciones). Rellenarlos es texto
editorial: necesita visto bueno de Toni antes de entrar en el JSON. Aparcado
(`SEO-PLAN.md` §0).

## Qué decide dónde sale cada modelo

Tres campos del JSON gobiernan el reparto. Conviene saberlo antes de tocarlos:

- **`disponible`** — si es `false`, el modelo desaparece de **todos** los
  listados: home, `/mejor-escritorio-elevable`, `/escritorio-elevable-barato`,
  `/comparador` y las recomendaciones de `/calculadora-altura`. Es el
  interruptor para dar de baja algo sin borrarlo. Lo que **no** apaga son las
  fichas propias de la tabla de arriba, que buscan el modelo por su `slug`.
- **`precio`** — **no se publica en ninguna parte, pero segmenta las páginas.**
  `/escritorio-elevable-barato` muestra los de `precio < 220` (hoy, doce de los
  dieciséis) y `/mejor-escritorio-elevable` reparte en premium (`> 300`), medio
  (`150–300`) y entrada (`< 150`). Si alguien lo borra pensando que sobra porque
  ahora publicamos franjas, esas páginas se rompen sin dar ningún error.
- **La nota** — ordena el ranking en todas las listas. Ya no está en el JSON:
  la calcula `lib/nota.ts` con la fórmula de `METODO.md` §5 a partir de
  `specs`, `rating` y `num_reviews`. Cambiar una spec cambia la nota.
- **`precio_min` y `precio_max`** — deciden la franja (A, B, C, M1 o M2, por el
  punto medio) y con ella la posición del modelo y sus alternativas.
- **`titular`** — si lo tiene y no tiene review propia, el modelo tiene
  ficha en `/{slug}-opiniones` y entra en el sitemap.

## Rutina

El criterio está en `METODO.md`; esto es el cómo. Antes y después de tocar
datos: `npm run validar` (errores rompen, avisos avisan) y `npm test`. La CI de
GitHub los ejecuta también en cada push.

### Cada mes (~1 h, el día 15): franjas de precio y stock

**Desde el 1/12/2026**, el workflow «Precios» (`scripts/precios-amazon.ts`)
hace los pasos 2 y 3 cada mañana con la Creators API de Amazon y deja en la
rama `analitica` (`datos/precios.json`) si cada modelo está por debajo,
dentro o por encima de su franja, si hay stock y quién lo vende, sin precios
exactos. Mientras tenga acceso, basta con leer ese fichero; Amazon lo corta
si hay menos de 10 ventas en 30 días, y entonces se vuelve a mirar a mano.

1. `npm run validar`: lista las franjas con más de 45 días.
2. Abre cada ASIN activo en Amazon.es. ¿Tiene stock? Si lleva más de 30 días
   sin él, es motivo de salida (METODO.md §4). Mira también quién lo vende y
   quién lo envía. El 30/09: VASAGLE y SONGMICS, Amazon; ErGear 120x60,
   ErGear marco, T1, T2 Pro y T2 Pro Plus, envío de Amazon; el resto, el
   propio vendedor. Vigila si la oferta pasa a un revendedor que no es la
   marca (el FEZIBO lo vende YNV Supplies): el precio y el stock cambian sin
   aviso.
3. En `data/productos.json`, ajusta `precio_min` y `precio_max` si hace falta
   (±15 % sobre el precio visto, redondeado a la decena) y pon
   `precio_verificado` a la fecha de hoy, **siempre**, en `AAAA-MM-DD`. Los
   tres campos van juntos; `null` en los tres retira la franja.
   **El 9/12/2026** se recalcularon con el historial de Keepa: media de 90 y
   180 días del precio de producto nuevo, −10 % / +10 %, redondeado a la
   decena. Los datos están en el proyecto de Claude
   («elevable-keepa-2026-12-09»), no en el repositorio, que es público. Quedó
   fuera el FEZIBO, que ese día no tenía oferta: vuelve a haberla y se
   recalcula en la revisión de enero. El EG1 (150–210 €) y el FLEXISPOT
   140x70 (260–340 €, pasa de la franja B a la C) van en cambios aparte.
4. Si un modelo cambia de franja al moverse el precio, su posición y sus
   alternativas cambian solas. Revisa que su titular siga siendo cierto.
5. Si este mes se ha cambiado contenido de verdad (precios, textos, modelos,
   páginas), pon `REVISION` en `lib/fecha.ts` a la fecha de hoy. De ella
   salen el `lastmod` del sitemap y el «Actualizado en …» de todo el sitio.
   Si no se ha tocado nada, se deja: una fecha que avanza sola sin cambios
   no es cierta y Google aprende a ignorarla.

**Black Friday: franjas congeladas del 17/11 al 1/12** (decidido el
29/10/2026). La página `/black-friday-escritorio-elevable` usa la franja de
cada modelo como precio de referencia para saber si una oferta es real: si
la franja se moviera con las rebajas, todo saldría «dentro de su franja» y la
página dejaría de servir. Por eso:

- La revisión de noviembre se hace el **16/11**, antes de las ofertas de
  Amazon. Si un modelo ya está rebajado ese día, la franja se calcula sobre
  su precio habitual de los últimos tres meses en Keepa, no sobre la oferta.
- Del 17/11 al 1/12 no se tocan `precio_min`, `precio_max` ni
  `precio_verificado`, aunque el precio del día esté fuera de la franja. Un
  modelo sin stock sí se puede retirar.
- La siguiente revisión, la de diciembre, se hace el 2/12 con los precios ya
  sin ofertas.
- Desde el 23/12/2026 la página sirve todo el año y enseña el precio de hoy
  frente al habitual. Antes de cada noviembre solo hay que cambiar la
  constante `BLACK_FRIDAY` con el año y las fechas; las de 2027 (26 y 29 de
  noviembre) ya están.

### Cada trimestre (3–4 h, enero, abril, julio y octubre): barrido de mercado

0. **Que el ASIN sea el modelo que nombramos.** El 24/09/2026 se descubrió
   que el "Flexispot E7" que enlazábamos desde marzo era un EG1: otro marco,
   de un motor. En cada activo, comprobar que el título y las fotos de la
   ficha de Amazon corresponden al nombre y a las specs que publicamos, no
   solo que las specs sueltas cuadren.
1. Por franja (A, B, C, M1, M2), los ~10 más vendidos y las novedades en Amazon.es.
2. Filtro de entrada (METODO.md §3): nota ≥ 4,3 con 100 valoraciones o más,
   specs completas con fuente, garantía declarada, sin clones de lo que ya hay.
3. De los que pasan, las 20 reseñas de 1–2★ más recientes: ¿se repite algún
   fallo? Resumen en `nota_resenas`.
4. Claude calcula la nota de candidatos y activos y propone entradas y
   salidas por franja. Solo se sustituye con 0,3 puntos o más de diferencia.
   Un hueco libre lo puede ocupar un más vendido que cumpla los requisitos,
   aunque no tenga la mejor nota (METODO.md §3).
5. Cada alta, baja o corrección, con fecha y motivo, en
   `data/cambios-catalogo.json`. Se publica solo en `/metodologia`.
6. Rellena en los activos lo que falte: `fuente_specs`, `specs_verificado`
   (las specs caducan a los 120 días) y `nota_resenas`.
7. Relee los titulares y las frases con "del catálogo": dependen de qué
   modelos haya.

### Cada semestre (1 h): la fórmula

Revisar pesos y umbrales de `METODO.md` §5. Nunca para favorecer lo que más
vende o más comisión deja. Si cambian, se cambia primero `METODO.md`, con
fecha, luego `lib/nota.ts`, y cada nota que se mueva va al registro.

### Al dar de alta o de baja un modelo

**Baja rápida:** `disponible: false` y `estado: "retirado"`, con entrada en el
registro. Sale de las listas, del sitemap y de las alternativas.

**Baja con sucesor:** además, `sucesor` con el slug del que lo sustituye. Si
tenía página propia, esa URL debe redirigir (301) al sucesor en
`next.config.ts`, nunca quedarse en 404.

**Baja definitiva:** antes de borrar la entrada del JSON, comprueba que su
`slug` no esté fijado en ninguna página (`grep -rn 'getProductBySlug(' app/`)
ni en `RUTAS_FIJAS` de `lib/rutas.ts`.

**Alta:** replica la estructura de una entrada existente. Obligatorios:
`slug`, `nombre`, `marca`, `modelo`, `precio`, `disponible`, `specs`
completas, `imagen`, `imagen_alt`, más `alta`, `estado` y la fuente de las
specs. La franja de precio a `null` hasta mirar el precio de verdad. La ficha
en `/{slug}-opiniones` aparece sola cuando el modelo tiene `titular`, que
necesita visto bueno antes de entrar.

**El tamaño del catálogo lo decide lo que puedes mantener a mano, no el
mercado.** Cinco por franja como máximo y 20 en total. Rotar antes que acumular.

## La API de Amazon (Creators API): en uso desde el 1/12/2026

Da el precio de hoy, el stock, las ofertas y las fotos (`lib/precios-hoy.ts`)
y la comprobación diaria de franjas (`scripts/precios-amazon.ts`). Las
credenciales son secretos de GitHub y variables de Vercel que creó Toni.

**Amazon exige 10 ventas aptas en los últimos 30 días para mantenerla.** Las
27 de noviembre salen de esa ventana entre finales de diciembre y principios
de enero, así que lo normal es que el acceso se corte por esas fechas si no
hay ventas nuevas. **No hay que hacer nada ese día:**

- La web vuelve sola a la franja con su fecha, el título de las fichas pasa de
  «precio hoy» a «precio habitual» y ningún precio viejo se queda puesto.
- `datos/precios.json` dice `acceso: false`. Desde ese momento la revisión
  mensual de precio y stock se vuelve a hacer a mano o con Keepa.
- Cuando vuelva a haber 10 ventas en 30 días, se prueba otra vez: si Amazon
  devuelve el acceso, la web enseña el precio de hoy sin tocar código.

**Antigüedad del precio.** Las páginas se regeneran cada hora solo si hay
visitas; `expireTime` (`next.config.ts`) impide servir una de más de un día, que
es lo que Amazon permite, y el workflow «Precios» las visita todas cada mañana.

**Un modelo que Amazon no devuelve** sale como «Sin oferta ahora mismo» y su
ficha lleva a las alternativas. Si dura más de 30 días, sale del catálogo
(METODO.md §4).
