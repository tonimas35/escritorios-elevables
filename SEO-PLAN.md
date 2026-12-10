# Plan SEO — Elevable (elevable.es)

> Diagnóstico y hoja de ruta. Fecha: 2026-09-07.
> **Cómo usar este fichero:** cada bloque (B1…B5) es autocontenido. En una sesión
> nueva de Claude Code basta con decir *"ejecuta el bloque B1 de SEO-PLAN.md"*.
> No hace falta arrastrar el contexto de la conversación original.
>
> **Estado a 23/09/2026:** las cifras de §1 son del 07/09 y están superadas.
> Hecho desde entonces: B0, B1 salvo los H1 de las reviews (siguen siendo el
> título de Amazon; necesitan el campo `titular`, pendiente de aprobación), B2,
> las 89 menciones de precio en prosa (ya no queda ninguna), franjas de precio
> con fecha y `AggregateOffer`, 308 de www a elevable.es y retirada del
> `nofollow`. Search Console: 10 de 12 páginas indexadas. Las reviews tienen
> ~1.100 palabras renderizadas, no ~3.000. B3 (fichas nuevas) y el hueco de
> catálogo entre 160 y 370 € pasan a `PLAN-CATALOGO.md`. Siguen vigentes B3.5
> (canal IA), B4 y B5.
>
> **Estado a 25/09/2026: manda el §0.** Es el plan en curso. Del §1 en adelante
> queda como registro del diagnóstico del 07/09.
>
> **Estado a 21/10/2026:** ver «Del 9 al 20/10» y «Demanda: Google Trends» en
> el §0. Lo siguiente es el research profundo de huecos y el Black Friday.

---

## 0. Zoom out del 25/09/2026: dónde estamos y qué toca

### Dónde estamos

**Dinero** (Amazon Afiliados, 1 ene – 24 sep 2026): 270 clics, 16 productos
pedidos, conversión 5,93 %, 1.089,85 € facturados y **53,50 € de comisión**.
**EPC ~0,20 €.** Septiembre es el mejor mes en clics (~65, frente a ~26 en
agosto). La conversión es sana: **el problema no es la web, es cuánta gente
llega.**

**Qué se vende:** escritorios de **100–150 €** (pedidos sueltos de 104, 107,
116, 116 y 141 €: franjas de entrada y media y el marco EG1) más compras
colaterales de 13–50 € dentro de la cookie de 24 h. **Ningún modelo de
300–500 € se ha vendido.** Por eso la guía pone arriba el nº 1 de cada franja
y no empuja los caros.

**GA4, 90 días (27 jun – 24 sep):** 173 sesiones; ChatGPT 56 %, directo 29 %,
Google 14 % (este último con el 31 % de los clics a Amazon y creciendo desde
agosto). `/mejor-escritorio-elevable` da el 52 % de los clics a Amazon con el
29 % de las vistas.

**Tráfico** (GA4, 28 días al 06/09; pendiente de actualizar):

| Canal | Sesiones | Calidad |
|---|---|---|
| **ChatGPT** | **54 %** | La mejor: 19 s de interacción |
| Directo | 37 % | Baja: 4 s |
| Google | 7 % | Casi nula |

Casi todo lo que manda ChatGPT aterriza en **`/mejor-escritorio-elevable`**.

**Google** (Search Console, 6 meses al 25/09): 13 clics, 702 impresiones,
CTR 1,9 %, **posición media 28,7**. La indexación ya no es el problema (todas
las fichas están en el sitemap y se ha pedido su indexación); ahora el
problema es el ranking.

| Consulta | Impr. | Posición | Lectura |
|---|---|---|---|
| elevable | 115 | 26,0 | Coincide con el dominio; poca intención de compra |
| escritorios elevables | 94 | 54,0 | Genérica, muy disputada: largo plazo |
| escritorio elevable | 83 | 45,0 | Ídem |
| elevadesk | 25 | 28,8 | Marca que no cubrimos |
| bases elevables | 21 | 42,3 | Demanda de marcos; solo tenemos 2 |
| **maidesite vs flexispot** | 7 | **5,0** | **Única consulta en página 1** |

**Qué hemos hecho del 23 al 25/09** (PR #10 a #17): el catálogo, con método. Las
diez fichas verificadas contra Amazon.es, nota calculada por franja, franjas
de precio con fecha, dos modelos retirados, una ficha propia para cada uno de
los diez activos, la imagen equivocada del ErGear corregida, más datos
estructurados en la home y en las fichas, y `/llms.txt`.

### La lectura honesta

El trabajo de catálogo era necesario: sin datos fiables no hay nada que
recomendar, ni a Google ni a ChatGPT. **Pero no era el cuello de botella.**
Para llegar a ~100 €/mes, con un EPC de ~0,20 €, hacen falta ~500 clics de
afiliado al mes, **~17 al día**: unas ocho veces el tráfico de hoy. Eso no lo mueve pulir el catálogo; lo mueve llegar a
más gente por el canal que ya funciona, que es ChatGPT, y abrir el de Google
por donde ya muestra que se puede ganar, las comparativas.

**A partir de aquí el catálogo pasa a mantenimiento** (rutina de
`MANTENIMIENTO.md`) y el esfuerzo va a tráfico.

### Qué toca, por orden

**P1. Bing, para llegar a ChatGPT.** ✅ *Hecho el 25/09: web dada de alta en Bing
Webmaster Tools con el sitemap, e IndexNow tras cada despliegue a producción
(`scripts/indexnow.ts`). Mirar en Bing, a partir del 27/09, "Search Performance"
y "AI Performance" (citas en Copilot).* Cuando ChatGPT busca en la web se apoya
sobre todo en el índice de Bing, no en el de Google. Si la web no está bien
indexada en Bing, ChatGPT solo encuentra una parte.
- *Toni:* dar de alta la web en Bing Webmaster Tools importándola desde Search
  Console (botón "Importar desde Google Search Console", 5 minutos). Da además,
  por primera vez, datos de Bing y Copilot.
- *Claude:* IndexNow, para que cada despliegue avise a Bing de las páginas que
  cambian.

**P2. `/mejor-escritorio-elevable`, la página que cita ChatGPT.** ✅ *Hecho el
25/09 (PR #20): respuesta corta por franja, "Cuál comprar si…" (`lib/casos.ts`),
comparativa, modelo a modelo por franja, cómo elegir y preguntas frecuentes, sin
cifras sin fuente.* Es la página
que más vale y la que menos se ha tocado: no se ha rehecho con los componentes
de la home y las fichas. Objetivo: que responda en las primeras líneas lo que
se le pregunta a un asistente (cuál comprar según presupuesto y uso), con la
nota dentro de su franja, franjas con fecha y enlace a cada ficha. Un commit por
sección y verificación a 375 y 1440 px, como siempre.

**P3. Comparativas "marca vs marca"** (SANODESK vs FLEXISPOT hecha el 25/09), el único tipo de página que ya está en
la primera página de Google. La primera, SANODESK vs FLEXISPOT, que ya tiene
búsquedas y no tiene página. Se calculan del catálogo y no cruzan notas de
franjas distintas.

**P4. Marcos ("bases elevables").** ✅ *Hecho el 25/09: barrido de marcos
(entran ErGear marco de 2 motores, MAIDeSITe T1, T2 Pro y T2 Pro Plus; sale el
T2 Pro MAX por no llegar a 100 valoraciones; PR #23) y página
`/bases-elevables`.* Hay demanda y el catálogo tiene un marco por
franja (M1 y M2 por debajo del mínimo de dos). Primero adelantar al barrido de
octubre la búsqueda de marcos (*Toni:* capturas de los marcos más vendidos en
Amazon.es con "Envío desde / Vendido por"); después, la página.

**P5. Black Friday (27/11).** Revisión de franjas y stock la semana del 16/11,
y que las páginas que reciben tráfico lleguen al día.

**P6. ¿Un segundo nicho? Decisión en la revisión del 15/10, no antes.**
Idea de Toni (25/09): más dominios de afiliados para multiplicar ingresos.
Conclusión de ese día: todavía no.
- Hoy la web gana ~6 €/mes (53,50 € en 2026); los 50 €/mes son objetivo, no
  resultado. Multiplicar algo no demostrado multiplica trabajo, no ingresos.
- Cada dominio nuevo empieza sin autoridad ni citas de ChatGPT; el cuello de
  botella es el tiempo de Toni (capturas y revisión mensual por catálogo), no
  el dominio; y una red de webs de afiliados parecidas es el patrón que Google
  castiga.
- Lo reutilizable es la plantilla (catálogo JSON, nota calculada, fichas,
  `llms.txt`, IndexNow, tests y validación): un segundo nicho costaría una
  fracción de este.

**Condición para empezar:** dos o tres meses seguidos por encima de 30–50 €
de comisión. **Si se cumple:** un solo nicho, cercano y del mismo público
(sillas ergonómicas, brazos de monitor, reposapiés; ya salen como compras
colaterales en Amazon Afiliados), preferiblemente como sección de
elevable.es para aprovechar su autoridad. Un dominio aparte solo si el tema
no tiene relación.

**Idea de Toni del 22/10: ampliar la web por «qué hay en mi oficina».**
Apuntada para la revisión de los 60 días (24–30/11), con estos límites:
- Solo lo que va con un escritorio elevable: alfombrilla antifatiga, brazo
  de monitor, bandeja pasacables y reposapiés. Sillas, iluminación o
  decoración, no: diluyen la web y Google y ChatGPT la citan por ser «los de
  escritorios elevables».
- Como sección de elevable.es («Accesorios»), con la misma condición de
  arriba (30–50 €/mes durante dos o tres meses). Base: en 22/09–21/10, 3 de
  los 4 pedidos fueron indirectos, compras junto al escritorio.
- Antes de construir nada, probarlo en redes con un carrusel «Lo que
  necesitas alrededor de un escritorio elevable». Como guía, no como «mi
  mesa»: Toni no tiene escritorio elevable y no se cuenta como propio.
- Google Trends del 23/10 (abajo, «Accesorios en Google Trends»): primero el
  soporte o brazo de monitor; la alfombrilla antifatiga casi no se busca.

**Aparcado a propósito:**
- `nota_resenas` (revisión de las reseñas de 1–2★). Lo hará la tarea
  automática del 13/10.
- El texto de `define` en ErGear, Devoko, FEZIBO y SONGMICS. Necesita visto
  bueno.
- Consultas genéricas ("escritorio elevable"): no se persiguen de frente; llegan
  con la autoridad (B5).

### Auditoría SEO del 3/12, de cara a Navidad y 2027

**Datos:** Search Console a 1/12, GA4 a 2/12, Afiliados a 2/12 y Semrush
(base `es`, 3/12, 360 unidades de API).

- **Tendencia:** las impresiones semanales pasan de 315 a 698, 951 y 1.094,
  y los clics de 6 a 16, 18 y 31 (semanas 45 a 48). Las 29 URLs están
  indexadas. Tras el Cyber Monday baja a unos 2 clics al día desde Google y
  3 a Amazon: es estacional.
- **Ingresos:** noviembre cerró en 73,97 € (27 productos pedidos). Del 1 al
  2/12, ningún pedido. Riesgo: si diciembre baja de 10 ventas en 30 días,
  Amazon corta la Creators API (la web vuelve sola a las franjas).
- **Fuentes, 28 días:** Google 82 sesiones y 54 clics a Amazon, ChatGPT 54 y
  34, directo 66 y 24, y Gemini 9. Desde el 3/12, GA4 solo cuenta a quien
  acepta cookies.
- **Técnico:** robots y sitemap bien, canonical en cada página, sin errores
  de indexación. Faltaba el consentimiento de cookies: se arregló el 3/12.

**Hecho el 3/12:** precio de hoy, fotos, oferta y ranking de la Creators API;
aviso de cookies; títulos de ficha «opiniones y precio hoy» (CTR casi nulo
en fichas de la posición 7 a 10: SANODESK 140 con 239 impresiones y ningún
clic); el año de los títulos sale de `REVISION` y pasará a 2027 con la
primera revisión de enero; Devoko y EG1 movidos al ASIN que vende Amazon.

**Volumen en Semrush (3/12, ES):** «escritorio elevable», 8.100 (KD 25);
«flexispot», 9.900; «escritorio elevable ikea», 1.300 (KD 39, no salimos);
«flexispot e7», 720; «mesa elevable eléctrica», 590; «mejor escritorio
elevable», 210; «escritorio elevable amazon», 170; «escritorio de pie», 140;
«escritorio elevable manual» y «cinta de andar escritorio», 110;
«escritorio elevable en l», 90; los de medida (140x70 y 160x80), 70.

| Idea | Decisión | Motivo |
|---|---|---|
| Medir el efecto de los títulos nuevos en el CTR de las fichas | **Hacer** (revisión del 15/12) | Si en dos semanas no sube el CTR de las fichas en el top 10, se prueba otra fórmula |
| FLEXISPOT E7 en el catálogo | **Más adelante** (barrido de enero) | 720 búsquedas al mes y no lo tenemos; entra por METODO.md como cualquier otro |
| Escritorio elevable manual, en L y cinta de andar | **Más adelante** | 90–110 búsquedas cada una; contenido en pausa |
| Escritorio elevable de IKEA | **Más adelante** | 1.300 búsquedas y KD 39, pero hoy no salimos en ninguna consulta con «ikea»: la página existe y falta autoridad |
| «Mesa elevable» (9.900) | **Descartar** | El top 10 son mesas de centro elevables (Leroy Merlin, Norykhome), no escritorios |
| Páginas de «oferta» o «rebajas» de escritorio elevable | **Descartar** | Semrush no les da volumen; la de Black Friday ya cubre esa intención |
| «Regalo teletrabajo» para Navidad | **Descartar** | 30 búsquedas al mes |
| Genéricas («escritorio elevable», posición 26; «mejor escritorio elevable», 19) | **Más adelante** | Es cuestión de autoridad, no de contenido; Toni no quiere correos, así que la vía es que nos citen las IAs y que alguien enlace los datos propios |

### Estado del 24/11 y pausa de contenido

**Contenido en pausa desde el 24/11, hasta nuevo aviso de Toni:** no se
hacen posts ni páginas o guías nuevas. Lo que sigue en marcha es el
mantenimiento: las revisiones de precios (2/12 tras Black Friday, y la
mensual del día 15), el barrido trimestral de enero, la indexación y la
lectura de datos.

Cifras del 24/11:
- **Search Console:** las 29 URLs están indexadas. Impresiones por semana:
  285, 424, 698 y 951 (semanas 44 a 47); clics: 8, 11, 16 y 18. Lo que más
  sube es `/black-friday-escritorio-elevable` (153 impresiones, posición 6,6).
- **GA4, 28 días:** 182 sesiones y 100 clics a Amazon. Google orgánico trae
  67 sesiones y ChatGPT 61, con más clics a Amazon por sesión.
- **Amazon, 25/10 a 23/11:** 205 clics, 14 productos pedidos, 0 devueltos,
  849,79 € facturados y 41,50 € de comisiones. respirable-21 todavía no
  tiene clics.
- **Bing:** 16 URLs indexadas de 19 descubiertas (3 excluidas) y ninguna
  de las 29 del sitemap con error. De las 9 pedidas el 8/11 solo han
  entrado `maidesite-t2-pro-plus` y `sanodesk-vs-flexispot`. Hay 37
  impresiones desde octubre, casi todas en noviembre y con 0 clics; la
  que más trae es la calculadora. Copilot citó la web 12 veces (8 el
  14/11). No se vuelve a pedir indexación: falta autoridad, no avisos.
- **Pendiente de Toni:** el cuestionario fiscal de Amazon sigue sin
  rellenar.

### Investigación de palabras clave del 22/10

Datos sacados por Claude desde el Chrome de Toni: Semrush gratuito (base de
datos de España, 10 consultas al día), Google Trends (España, 12 meses),
Keepa y los resultados de búsqueda de cada modelo.

- **Las visitas están en las búsquedas generales**, no en los nombres de
  modelo (búsquedas al mes · dificultad): «escritorio elevable» 6.600 · 26 %;
  «escritorios elevables» 1.900 · 33 %; **«mesa escritorio elevable» 1.600 ·
  19 %**; **«escritorio elevable ikea» 1.300 · 39 %**; «escritorio elevable
  eléctrico» 1.000 · 22 %. 569 variantes suman 25.100.
- **Modelos:** «flexispot e7 pro» 480 · 21 % (no se vende en Amazon.es);
  «flexispot e1 pro» 90 (140 con variantes) · 19 %; «ergear escritorio
  elevable» 40; «escritorio elevable pequeño» 50; bases (7 variantes) 100;
  «escritorio elevable doble motor» 10; «escritorio elevable black friday» 10.
- **Trends:** FLEXISPOT es la única marca con búsquedas propias (media 57;
  MAIDeSITe, ErGear, SANODESK y HUANUO casi a 0) y se multiplica por 2,5 la
  semana del Black Friday (40 en octubre → 100 la semana del 23/11/2025).
  «Mesa elevable» se busca 4 veces más que «escritorio elevable», pero son
  mesas de centro (Jysk, Rapimueble): no se persigue.
- **Competencia:** las búsquedas de FLEXISPOT las tienen medios grandes
  (Xataka, Compradiccion, TechRadar, PcComponentes). Del ErGear 160x80 y del
  HUANUO 80x48 no hay ninguna opinión en español: hueco.
- **Keepa:** el FLEXISPOT E1 Pro ha oscilado entre unos 155 y 200 € en tres
  meses. Las rebajas existen; sirve para la página del Black Friday.

**Qué cambia:**
- **Nueva prioridad, P8: página «escritorio elevable IKEA o Amazon»**, antes
  del 15/11. Es la búsqueda con más volumen que no tenemos. Precios de IKEA,
  como los de Amazon: solo en franja con fecha.
- **«Mesa escritorio elevable»** entra en el título y la entradilla de
  `/mejor-escritorio-elevable`: 1.600 al mes y dificultad baja.
- **Las fichas nuevas se eligen por hueco de catálogo y ventas**, no por
  búsquedas de modelo, que son pocas: completan las guías generales y dan a
  ChatGPT algo que citar para cada presupuesto.

### Accesorios en Google Trends, 23/10

Para la decisión del 1/12. España, 12 meses, interés medio con «escritorio
elevable» como referencia (45, que son unas 6.600 búsquedas al mes según
Semrush). Trends es relativo: sirve para ordenar, no para dar volúmenes.

| Búsqueda | Media | Lectura |
|---|---|---|
| silla ergonomica | 64 | La más buscada, pero es otra categoría, muy disputada |
| soporte monitor | 55 | Más que «escritorio elevable»; «brazo monitor» se queda en 19 |
| pasacables | 44 | Mezclada con canaletas de casa, no solo de escritorio |
| reposapies | 79 | Engañosa: crucigramas y muebles; «reposapies escritorio» da 0 |
| alfombrilla / alfombra antifatiga | 0 | Casi nadie la busca en Google |

**Qué cambia:** si se abre la sección, se empieza por el soporte o brazo de
monitor, que es lo que la gente busca y va con un escritorio elevable. La
alfombrilla antifatiga baja de prioridad: se compra junto al escritorio, pero
no se busca. La silla sigue fuera por el motivo de arriba.

### Bing Webmaster Tools, 8/11

- **Sin rastrear nada nuevo desde el 21/10.** El explorador del sitio da 9 páginas indexadas y 1 excluida. La inspección página a página da más indexadas: home, guía, barato, calculadora, bases, qué comprar, comparador y las fichas de EG1, SONGMICS, SANODESK 140, T2 Pro Dual, FEZIBO, Devoko, S2 Pro, T1, ErGear marco y VASAGLE.
- **«Discovered but not crawled», 9 páginas:** Black Friday, SANODESK contra FlexiSpot, IKEA y las fichas de E1 Pro, 140x70, ErGear 160, ErGear 120, WOLTU 80 y T2 Pro Plus. Se pidió la indexación de las 9 el 8/11; el cupo es de 100 al día.
- **Causa probable, corregida en el PR 77:** IndexNow mandaba las ~30 URLs en cada despliegue, aunque no hubieran cambiado: 1.300 envíos desde el 9/10. Ahora solo se avisa de las URLs cuyo texto cambia. Las huellas están en `datos/indexnow-huellas.json` de la rama analitica.
- **Avisos de Bing en calculadora y bases:** título demasiado largo y descripción demasiado larga o corta. Es la versión que Bing tiene guardada; se revisa cuando vuelva a rastrearlas.
- **AI Performance (Copilot):** 1 cita en 36 días, el 26/10. Sin consultas de grounding con datos.
- **Revisar el 15/11:** si las 9 páginas pasan a indexadas.

### Semrush, 8/12: ¿más páginas de calculadora?

Idea a raíz de electrocalc.dev (541 clics en noviembre frente a 78 de
elevable): sacar variantes de la calculadora para búsquedas concretas.

- **Descartado:** una página por estatura («altura escritorio 1,70» o
  «1.80») o por uso («altura mesa elevable», «calculadora altura
  escritorio»). Semrush les da 0 búsquedas al mes, y serían páginas casi
  iguales entre sí.
- **Ya hecho el 8/11:** la familia grande («altura escritorio» 590,
  «altura mesa escritorio» 480, «altura de una mesa» 210, dificultad
  8–14). Un mes después, la calculadora tiene 209 impresiones en 28 días,
  con posición media de 6,8 en búsquedas largas. Para «mesa escritorio
  altura» está en la posición 57.
- **Quién sale arriba:** los blogs de tiendas de muebles y sillas
  (Manutan, Ofiprix, Sklum, Ofiprecios, missillasdeoficina, Mecablas…).
  Es una búsqueda informativa con resumen de IA. Lo que nos falta es
  autoridad del dominio (Authority Score 2), no otra página.
- **Más adelante**, cuando se reanude el contenido:
  - Una sección de medidas en la calculadora («medidas escritorio», 480 al
    mes, dificultad 13), con la NTP 602 y los tamaños del catálogo, sin
    medidas estándar inventadas.
  - Se vuelve a medir la calculadora el 8/1.

### Semrush, 8/11: la familia de «altura» y sinónimos del producto

Base de datos de España, búsquedas al mes · dificultad.

| Búsqueda | Al mes | Dificultad | Decisión |
|---|---|---|---|
| escritorio elevable eléctrico | 1.000 | 22 % | **Hecho 8/11:** entra en la entradilla y la descripción de la guía |
| mesa regulable en altura | 1.000 (+480 en plural) | 20 % | **Hecho 8/11:** en la entradilla. Ojo, la intención es mixta: mesas auxiliares, plegables, de IKEA |
| altura estandar escritorio | 140 | 13 % | **Más adelante:** no hay una fuente que dé una altura estándar; la NTP 602 no da cifra fija |
| altura ideal escritorio | 110 | 15 % | **Hecho 8/11:** cubierta por la calculadora retitulada |
| altura silla escritorio | 110 | 9 % | Cubierta por la calculadora, que ya da la altura de la silla |
| altura monitor | 110 | 14 % | **Más adelante:** la calculadora da el borde del monitor, pero la búsqueda va de monitores |
| escritorio de pie | 170 | 28 % | Sin acción: sinónimo flojo |
| altura mesa ordenador | 30 | n/d | **Descartado** |
| mesa elevable eléctrica | 590 | 17 % | **Descartado:** casi todo son mesas de centro elevables y extensibles |

**Hecho el 8/11 (PR 75):**

- **Calculadora:** el título pasa a «Altura de la mesa de escritorio según tu estatura (calculadora)» y el H1 a «¿A qué altura debe estar tu escritorio?». Lleva una tabla de 150 a 200 cm y lo que dice la NTP 602 del INSST: altura ajustable del percentil 5 de las mujeres al 95 de los hombres, superficie de unos 80 × 120 cm y ninguna altura fija.
- **Guía:** «eléctrico» y «regulable en altura» en la entradilla y la descripción.
- **Indexación pedida el 8/11:** las dos páginas anteriores, sanodesk-vs-flexispot, que-escritorio-elevable-comprar y las fichas de ErGear marco, VASAGLE 100, MAIDeSITe T2 Pro Dual, FLEXISPOT EG1, MAIDeSITe S2 Pro, SANODESK 140 y FLEXISPOT E1 Pro.
- **Quedan por pedir:** las fichas de FLEXISPOT 140x70, WOLTU 80, ErGear 160 y MAIDeSITe T2 Pro Plus, el comparador y la página de IKEA.

### Semrush, 4/11: altura de la mesa y competidores

Base de datos de España, búsquedas al mes · dificultad.

| Búsqueda | Al mes | Dificultad | Decisión |
|---|---|---|---|
| altura escritorio | 590 | 17 % | **Propuesto** (pendiente del visto bueno de Toni): la calculadora se titula por la altura de la mesa, no por «calculadora». 927 variantes suman 10.200 al mes |
| altura mesa escritorio | 480 | 14 % | Igual que la anterior |
| altura mesas escritorio | 210 | 9 % | Igual que la anterior |
| escritorio regulable en altura | 390 (+140 en plural) | 25 % | **Propuesto:** el sinónimo entra en la entradilla de la guía |
| mejor escritorio elevable | 210 | 25 % | Ya es el objetivo de la guía |
| mejores escritorios elevables | 170 | 10 % | Ya es el objetivo de la guía; dificultad muy baja |
| medidas escritorio | 480 | 13 % | **Más adelante:** una sección de medidas estándar en la calculadora, si se rehace |
| calculadora altura escritorio | 0 (11 variantes suman 50) | n/d | **Descartado** como objetivo: casi nadie lo busca así |
| altura escritorio de pie | 20 | n/d | **Descartado** |

Visión general del dominio, base de España:

| Dominio | Authority Score | Palabras clave | Páginas citadas por ChatGPT |
|---|---|---|---|
| elevable.es | 2 | 24 | 6 |
| cuidatupostura.com (Ergosetup) | 2 | 22 | 34 |
| mejoresresenas.es | 25 | 5.000 | 887 |

Ergosetup tiene nuestro tamaño en Google, pero ChatGPT cita 34 páginas suyas y 6 nuestras: abarca más productos. mejoresresenas.es es un generalista de reseñas, con más de diez veces nuestra autoridad.

### Semrush, 2/11: ofertas, tamaños y monitores

| Búsqueda | Al mes | Dificultad | Decisión |
|---|---|---|---|
| brazo monitor doble | 140 | 15 % | Se suma a «soporte monitor» (2.400) y «brazo monitor» (1.300) para la decisión de accesorios del 1/12 |
| escritorio elevable 160x80 | 70 | 13 % | **Propuesto:** que el título de cada ficha diga «escritorio elevable de 160x80» (pendiente del visto bueno de Toni: cambia un texto publicado) |
| escritorio elevable 140x70 | 70 | 11 % | Igual que la anterior |
| escritorio elevable 120x60 | 20 | n/d | Igual, menor |
| flexispot oferta | 0 | n/d | **Descartado** |
| oferta / rebajas / descuento escritorio elevable | sin datos | — | **Descartado:** en España no se busca así. La página de Black Friday se apoya en «black friday» y en el tráfico que ya llega |
| escritorio elevable 60 cm fondo / dos monitores | sin datos | — | **Descartado** como búsqueda; el post del fondo va por redes |

### Semrush, 26/10: tiendas y variantes

Base de datos de España, búsquedas al mes · dificultad.

| Búsqueda | Al mes | Dificultad | Decisión |
|---|---|---|---|
| escritorio elevable amazon | 170 | 32 % | **Hecho:** «en Amazon» entra en la descripción de `/mejor-escritorio-elevable` |
| escritorio elevable con cajones | 110 | 26 % | **Más adelante:** en el próximo barrido, mirar los candidatos con cajones (VASAGLE 160x80, Agilestic 120x60) |
| escritorio elevable manual | 110 | 20 % | **Más adelante:** no hay ningún manual de Amazon en el catálogo, así que no daría clics |
| escritorio elevable leroy merlin | 110 | 27 % | **Más adelante:** con Carrefour (50), Lidl (40) y El Corte Inglés (20) suman unas 220; se mira como sección de la página de IKEA si esa funciona (revisión de los 60 días) |
| escritorio elevable blanco | 40 | n/d | **Descartado:** poco volumen |
| escritorio elevable opiniones | 20 | n/d | **Descartado** |
| escritorio elevable gaming | 20 | n/d | **Descartado** |

### Semrush, 23/10 (segunda tanda)

Base de datos de España, búsquedas al mes · dificultad («n/d» = Semrush no
la da con tan poco volumen). El cupo gratuito se renueva 24 horas después de
usarlo, no a medianoche.

| Búsqueda | Al mes | Dificultad |
|---|---|---|
| soporte monitor | **2.400** | **15 %** |
| brazo monitor | 1.300 | 20 % |
| pasacables escritorio | 260 | 23 % |
| escritorio elevable 180x80 | 90 | 18 % |
| escritorio elevable en L | 90 | 23 % |
| flexispot black friday | 30 | n/d |
| maidesite vs flexispot | 20 | n/d |
| escritorio elevable barato | 20 | n/d |
| devoko escritorio elevable | 20 | n/d |
| mejores escritorios elevables calidad precio | 10 | n/d |

**Qué cambia:**
- **Accesorios, decisión del 1/12:** el soporte de monitor tiene más
  búsquedas que «escritorios elevables» (1.900) y la dificultad más baja de
  todo lo medido. Si se abre la sección, se empieza por ahí, con el brazo de
  monitor en la misma página.
- **Franja C:** el catálogo no tiene ningún tablero de más de 160 cm ni
  ningún escritorio en L. Las dos búsquedas son pequeñas pero fáciles: el
  próximo barrido de candidatos busca primero modelos de 180x80 y en L.
  (Corregido el 26/10: el 23/10 se dijo que tampoco los había entre los
  candidatos, y sí había varios pendientes de 180 y 200 cm.)
- **Barrido del 26/10, resultado:** ninguno entra. Los de 180x80 cuestan
  casi todos entre 140 y 260 € y caen en la franja B, que está llena; los
  que caen en la C se descartan por ficha contradictoria (FLEXISPOT 180x80 y
  200x80: el texto y las fotos dan cargas y alturas distintas), por datos que
  faltan (ErGear 180x80, Dripex, WALKINGDESK en L, Agilestic en L) o por
  estabilidad (FLEXISPOT 180x80 de roble: 6 de 20 reseñas negativas). Todo en
  `data/candidatos.json`. La franja C sigue con un modelo; el siguiente paso
  es mirar escritorios completos de gama alta (250–500 €) de 140–160 cm, no
  solo los grandes.
- **No más páginas de marca o de nicho pequeño:** las comparativas y las
  búsquedas largas que ya posicionan mueven 10–20 búsquedas al mes cada una.
  El volumen sigue en las genéricas («escritorio elevable», 6.600), y para
  esas lo que falta es autoridad (P7, enlaces externos), no más páginas.
- **Black Friday:** 30 al mes es la media del año; se concentra en noviembre
  (Trends, ×2,5 esa semana). No cambia el plan de P5.

### Bing, 2/11

Solo **9 de las 29 URLs** del sitemap estaban indexadas (ni la home, ni
baratos, ni bases, ni Black Friday, ni IKEA, ni las fichas nuevas), aunque
IndexNow avisa en cada despliegue. Enviadas a mano las 19 que faltaban
(herramienta «URL Submission», cupo de 100 al día). La primera
recomendación de Bing es «no hay suficientes enlaces entrantes de dominios
de calidad»: lo mismo que en Google, P7. **Copilot citó la web por primera
vez el 26/10** (1 cita en octubre). Se revisa en una semana cuántas ha
indexado.

### Posiciones en Bing y competidores, 4/11

Mirado a mano en Bing, en el navegador del PC de Toni, con resultados de
España.

- **Donde salimos:**
  - Con la marca, «elevable.es», salimos primeros.
  - En «flexispot vs maidesite» salimos segundos, detrás de
    entornoversatil.com.
- **Donde no salimos en la primera página:**
  - «mejores escritorios elevables», que domina mejoresresenas.es, por
    delante de Xataka, radarofertas.es y miarroba.
  - «sanodesk vs flexispot».
  - «calculadora altura escritorio», con 10 calculadoras por delante (Omni,
    ergola, ergonomiza…).
- **Título desfasado:** Bing enseña la guía como «13 mejores», y Google
  como «12 mejores». Ahora son 16.
- **Google no recrawlea desde septiembre:** según los datos del 4/11,
  Google no ha vuelto a rastrear la guía, la de barato, FlexiSpot contra
  MAIDeSITe ni FEZIBO desde el 10/09. El 4/11 Claude pidió la
  indexación en Search Console, desde el Chrome de Toni, de 8 URLs: esas 4
  y las fichas de SONGMICS 160, ErGear 120, Devoko 120 y MAIDeSITe T1.
  El 5/11 Google ya las había rastreado todas, el mismo 4/11 por la tarde.
  El 5/11 se pidieron Black Friday, bases y la home, y Search Console
  contestó «Cuota superada» en la cuarta. El cupo es de unas 10 cada 24
  horas, no por día natural.
- **Quedan por pedir:** sanodesk-vs-flexispot y las fichas de FLEXISPOT E1
  Pro, SANODESK 140, FLEXISPOT EG1, MAIDeSITe S2 Pro, ErGear 160, FLEXISPOT
  140x70, ErGear marco, VASAGLE 100, MAIDeSITe T2 Pro Dual y WOLTU 80. Todas
  se rastrearon por última vez antes del 2/11, cuando cambió el título de
  las fichas.
- **Corrección del 5/11:** la web existe desde marzo, no desde septiembre.
  El 10/09 era solo el último rastreo de la guía. Lo que frenó la web hasta
  octubre fue el reparto entre tres dominios (vercel.app, github.io y
  elevable.es), no la edad del dominio.
- **Competidores pequeños a vigilar:**
  - **Ergosetup** (cuidatupostura.com) es la más parecida: afiliación de
    Amazon, solo datos de la ficha, cita la NTP 1129 del INSST y el RD
    488/1997, y enseña el precio exacto con fecha.
  - entornoversatil.com, mejoresresenas.es, radarofertas.es, ergonomico.es,
    tuescritorioelevable.es, escritorioelevable.es y Trabajar por el Mundo,
    que tiene su propia comparativa de 5 modelos.
- **Propuesta pendiente del visto bueno de Toni:** citar las normas del
  INSST en la calculadora y en la metodología.

### P7 en marcha (2/11)

- **MediaVida**, hilo «Un "periférico" indispensable: La Mesa» (Hard & Soft,
  80 páginas, activo): Toni responde el 2/11 (#2387) a una pregunta sin
  contestar sobre marcos de gama media/alta, con datos del catálogo y un
  enlace a `/bases-elevables` avisando de que la web es suya. Ritmo: una
  respuesta útil por semana; Claude trae la pregunta y el borrador.
- **Chollometro**, en noviembre: comentar en las ofertas de FLEXISPOT con la
  franja como referencia, sin enlace (no se permiten).
- **Reddit**, pendiente: el navegador de Claude no puede entrar; Toni busca y
  pasa captura.
- Se mide en GA4 (fuente mediavida.com) en la revisión del 9/11.
- **Enlaces editoriales (2/11):** 10 correos preparados en el doc «Contactos
  para enlaces» (https://claude.ai/artifact/UuJR7Mt3kq8XN8yLPaDeUd), que
  manda Toni del 3 al 5/11 desde escritorioelevable@gmail.com. Ofrecen la
  calculadora y un dato del catálogo: de 16 modelos activos, solo 1 baja de
  70 cm, y 8 llegan a 120 cm. Destinatarios: WWWhatsnew, Trabajar por el
  Mundo, I am Beezy, 123tinta, Consumer, Welcome to the Jungle,
  ConsumoClaro (elDiario.es), Vitónica, Xataka Home y Qué!. Un solo
  recordatorio a los 7 días.
- **Resultado, 17/11:** salieron 6 el 8/11 (WWWhatsnew, 123tinta, Consumer,
  Welcome to the Jungle, ConsumoClaro y Qué!) y ninguno contestó ni mandó
  tráfico. El de ConsumoClaro rebotó: la dirección no existe. Toni decidió
  no mandar el recordatorio ni buscar otra vía para ConsumoClaro, así que
  esta ronda queda cerrada. Si se retoma P7, que sea con la nota de prensa
  de «Más adelante», no con otra ronda de correos fríos.
- **Posts de Black Friday (17/11):** aplazados por Toni, porque los posts
  traen poco. La página `/black-friday-escritorio-elevable` sigue igual.
- **Descartados para enlaces, para no volver a mirarlos:**
  - Sklum, Sunaofe y Odinlake venden muebles o escritorios, así que son
    competencia.
  - Omni Calculator y hacecuentas.com tienen su propia calculadora.
  - Xataka Selección, Compradiccion y Applesfera publican ofertas con
    afiliación, en competencia directa.
  - OCU no enlaza a webs comerciales.
  - Maldita Ciencia no tiene vía para proponer datos.
  - Emprendedores y Merca2 publican comunicados, que suelen ser de pago.
  - Moove Magazine y el blog de Ledbox no tienen contacto.
  - En idealista/news, el artículo es contenido patrocinado de 2018.
- **Más adelante:** una nota de prensa con datos propios, como la de efisio
  (octubre de 2025, recogida por Qué! y Emprendedores), cuando el catálogo o
  la calculadora den un dato más largo.
- **Correos desde el 3/12, los lleva Claude.** Toni no quiere hacer de
  intermediario. Montaje:
  - El conector de Gmail está en la cuenta personal de Toni.
  - escritorioelevable@gmail.com está verificada como «Enviar como» (nombre
    «Escritorio Elevable»), y las respuestas salen desde la dirección que
    recibió el correo.
  - Lo que llega a elevable se reenvía a la personal y la copia se queda en
    elevable.
  - Procedimiento:
    1. Claude crea el borrador con el conector. Sale como «Toni Mas».
    2. En el Chrome de Toni, Claude cambia «De» a Escritorio Elevable y
       escribe algo en el cuerpo, porque si solo cambia el remitente Gmail
       no guarda.
    3. Comprueba con `list_drafts` que el `sender` es escritorioelevable.
    4. Envía con `send_message` y el `draftId`, solo tras el «sí» de Toni a
       ese correo.
  - Nunca se envía ni se responde directamente con el conector: saldría con
    el nombre de Toni.
  - Enfoque: pocos sitios muy concretos y con un dato que solo tenemos
    nosotros. Nada de rondas de correos fríos genéricos.

### Revisión del 2/11: Amazon, GA4 y Search Console

- **Amazon Afiliados, 30 días (3/10–1/11):** 94 clics, 11 pedidos
  (conversión 11,7 %), 2 devueltos, 709,51 € facturados y **26,96 € de
  comisión**, otra vez el mejor mes (22,58 € el 29/10). EPC ~0,29 €.
- **GA4, por semanas (sesiones · clics a Amazon):** 5–11/10, 12 · 1;
  12–18/10, 34 · 17; 19–25/10, 64 · 13; 26/10–1/11, 35 · **24**. La última
  semana tiene la mitad de visitas que la anterior (el pico de redes del
  22/10 ya pasó) y casi el doble de clics: llega menos gente, pero más
  decidida. GA4 cuenta unos 55 clics a Amazon en 30 días y Amazon 94:
  parte de las visitas no llegan a GA4 (bloqueadores, consentimiento).
- **Qué páginas mandan a Amazon (28 días):** la guía 10, bases 8, la home 7,
  baratos 7, **la ficha del E1 Pro 6** (nueva del 22/10), Black Friday 4.
- **Canales (28 días, sesiones · eventos clave):** Google 63 · 16, directo
  29 · 13, **ChatGPT 27 · 23**, Instagram 18 · 0.
- **Search Console (4–31/10):** 27 clics y 952 impresiones. Por semanas, las
  impresiones suben (183 → 203 → 247 → 283) y los clics no (2 → 8 → 7 → 8),
  con la posición media quieta en torno a 11. Las genéricas siguen lejos
  («escritorio elevable» 25,5; «escritorios elevables» 21). «flexispot e1
  pro» ya sale en 8,8. Aparecen consultas largas en forma de pregunta
  («¿qué escritorios merece la pena comprar con buena garantía?», posición
  8; una sobre un despacho compartido, posición 3): son del modo IA de
  Google, que ya usa la web como fuente.

**Qué cambia:**
- **P7 (enlaces externos) pasa a ser lo siguiente en la web.** Las
  impresiones crecen pero la posición de las genéricas no se mueve: es
  autoridad, no contenido. Las fichas y páginas nuevas pueden esperar.
- Las redes siguen en prueba hasta el 13/11, sabiendo que de momento no
  traen clics a Amazon.

### Amazon Afiliados, 29/10 (30 días: 29/09–28/10)

Captura de Toni. **78 clics, 7 pedidos (conversión 8,97 %), 2 devueltos,
494,97 € facturados y 22,58 € de comisión**, el mejor mes hasta ahora (la
semana anterior, en sus 30 días: 57 clics, 2 pedidos, 15,99 €). EPC de
~0,29 €. Los días 27 y 28/10 son el pico del mes, unos 11 clics cada uno y
la mitad de la comisión: coinciden con el carrusel de la franja B (27/10,
13:30) y con las fichas nuevas, pero con dos días no se puede separar una
cosa de la otra. Para el objetivo de los 60 días (5 clics al día) faltan más
del doble: hoy son ~2,6.

**GA4, 28 días hasta el 28/10** (primera descarga automática, rama
`analitica`): 134 sesiones y 44 clics a Amazon. Por fuente: Google 56
sesiones y 7 eventos clave; directo 29 y 13; **ChatGPT 23 y 21**; Instagram
(bio) 18 y **0**; Gemini 2 y 3. El 27 y el 28/10 tienen 6 sesiones cada uno,
como los días anteriores: **el pico de Amazon no se ve en GA4**, así que no
viene de una subida de visitas (el carrusel de la franja B no trajo tráfico
visible) sino de que esas pocas visitas compraron más; parte de los clics de
Amazon tampoco llegan a GA4 (bloqueadores, consentimiento). Instagram trae
visitas que no hacen clic a Amazon; ChatGPT sigue siendo el canal que
convierte. **Search Console:** las 29 URLs del sitemap, indexadas, también
la de IKEA y las 4 fichas nuevas (rastreadas el 26/10).

### Revisión del 21/10

Datos sacados por Claude desde el navegador de Toni.

- **GA4, 28 días (23/09–20/10):** 79 sesiones (85 los 28 anteriores).
  Google 36 (antes 21), directo 22, **IA 19 (antes 39: la mitad)**. 32
  eventos clave: 16 de IA, 8 de Google y 8 de directo. La IA sigue siendo
  el canal que mejor convierte.
- **Páginas, 28 días:** `/mejor-escritorio-elevable` 33 vistas y 8 eventos
  clave; home 28 vistas y **1**; `/escritorio-elevable-barato` 12 vistas y
  **10**; `/bases-elevables` 8 vistas y **7**. Convierten las páginas de
  presupuesto, no la home.
- **Search Console, 3 meses:** 24 clics, 913 impresiones, **posición media
  20,1** (28,7 el 25/09). Cerca o en página 1: «maidesite vs flexispot»
  (5,4), «flexispot vs maidesite» (8,2), «sanodesk vs flexispot» (8,4),
  «maidesite t2 pro» (7,0), «maidesite» (8,7), «maidesite t2 pro max»
  (8,9), «mejores escritorios elevables calidad precio» (9,0), «devoko
  escritorio elevable» (11,1). Las genéricas siguen lejos (más allá de 40).
- **Amazon Afiliados, 30 días:** 57 clics, 2 pedidos (uno directo), **15,99 €
  de comisión** (8,57 € los 30 anteriores).
- **Bing Webmaster:** sitemap enviado el 25/09 y leído el 18/10 sin errores
  (24 URLs descubiertas); IndexNow funciona (25 URLs el 15/10). Pero Bing
  **solo indexa 5 páginas**, la home y las de presupuesto no están, 1
  impresión en Bing y **0 citas en Copilot**. No es técnico: Bing no ve
  autoridad suficiente. Probable causa de la caída del tráfico de IA.
- **Pendiente de la revisión del 15/10:** las franjas de precio siguen con
  fecha 30/09. Se revisan la semana del 16/11 (P5), antes del Black Friday.

**Qué cambia:**
- **Fuera retoques de diseño hasta el examen de los 60 días (24–30/11).**
  Las tres semanas anteriores fueron a la home, que no convierte.
- **P5 pasa a ser página propia:** `/black-friday-escritorio-elevable`, con
  la franja de cada modelo como precio de referencia para saber si una
  oferta es real. Tiene que estar indexada antes del 15/11.
- **Nuevo P7, enlaces externos:** es lo que le falta a Bing para indexar y a
  ChatGPT para citar. Participación real de Toni en foros y blogs donde se
  pregunta qué escritorio comprar; Claude prepara dónde y qué aportar.
- Las siguientes comparativas, sobre los modelos que Google ya asocia a la
  web (MAIDeSITe, Devoko).

### Revisión del 30/09 (cinco días después de los cambios)

Sin efecto medible todavía: del 26 al 29/09, 10 sesiones y 11 clics a
Amazon; del 22 al 25/09, 14 sesiones y 9 clics. Es ruido.

- **GA4, 28 días (2–29/09):** 85 sesiones (53 los 28 anteriores).
  ChatGPT 39 (46 %), directo 22, Google 21 (4 los 28 anteriores). ChatGPT
  hace el 62 % de los eventos clave. Es la única IA que manda tráfico. En
  90 días, ChatGPT aterriza más en la home (41) que en la guía (36).
- **Search Console, 6 meses:** 12 clics, 735 impresiones, posición 28.
  En página 1: «maidesite vs flexispot» (4,6) y «flexispot vs maidesite»
  (7,0). Cerca: «sanodesk vs flexispot» (11,2), «devoko escritorio
  elevable» (11,0). Las fichas nuevas ya salen (devoko-120 en 9,5). 10 de
  24 páginas indexadas. IA de Google: 7 impresiones en 3 meses.
- **Amazon Afiliados, 30 días:** 75 clics, 7 pedidos, 186,50 €, 8,57 € de
  comisión. **Los 7 pedidos son indirectos**: nadie compró el escritorio
  enlazado. Amazon no da el desglose por producto con este volumen.
- **GA4, dimensión «ASIN afiliado»** (`event_label` de `affiliate_click`)
  registrada el 30/09: desde ese día, qué modelo se pulsa sale en GA4.
  Antes no se puede reconstruir.
- **Bing Webmaster y AI Performance:** sin revisar; pendiente de iniciar
  sesión.
- **Hecho ese día:** revisión de precios (el EG1 sube a 140–180 €), garantía
  de marco y motor coherente, comparativa ordenada por franja, alternativas
  de su gama de precio, texto provisional fuera de la review del FEZIBO y
  cifras decorativas fuera del texto de la página.

### Del 9 al 20/10: qué se hizo y cómo va

**Hecho y en producción** (PR #27 a #33):
- Enlaces internos: la home y la guía enlazan las 13 fichas desde la tabla
  comparativa; Flexispot vs MAIDeSITe enlaza las fichas del 160x80 y el S2 Pro
  y la comparativa SANODESK vs FLEXISPOT.
- Método: los más vendidos pueden ocupar un hueco libre con la nota que les
  toque; hasta 5 modelos por franja y 20 en total; fuera la garantía como
  requisito en `/metodologia` (ya no lo era en METODO.md).
- Veredicto sin los «01» repetidos: la franja va encima de cada modelo.
- Atajos «¿Qué buscas?» bajo el titular de la home (barato, dos monitores,
  solo la base, «no lo sé» → test).
- Home en PC: tarjetas de tres en tres y menos aire arriba; se ven tres
  escritorios sin hacer scroll a 1920×915.
- Una sola fecha del sitio (`REVISION` en `lib/fecha.ts`), al 15/10; de ella
  salen el `lastmod` del sitemap y todos los «Actualizado en …». Paso 5 de la
  rutina mensual: actualizarla si ha cambiado contenido.

**Barrido de octubre (09/10), cerrado:** los escritorios elevables más vendidos
de Amazon.es ya estaban en el catálogo (SONGMICS #1, VASAGLE 100 #2, ErGear 120
#4, Devoko 120 #8, SANODESK #9, MAIDeSITe T1 #29). Descartados por reseñas de
1–2★: ErGear 160x80 (piezas rotas y fallos de motor) y FLEXISPOT 140x60
(fallos de motor y quejas de que no es de la marca). Toni pidió no seguir
retocando el catálogo este trimestre.

**Search Console, 15/10:** 22 páginas indexadas. Pedida la indexación de
`/comparador` (último rastreo 3 jul), MAIDeSITe S2 Pro y SANODESK 140.
Validación iniciada del «Error de redirección» (`www…/calculadora-altura`,
que ya redirige bien) y de «Fichas de comerciantes» (venía de la URL retirada
`/maidesite-t2-pro-opiniones`; **validado por Google el 20/10**).

**Cifras al 20/10:**

| | Dato |
|---|---|
| Search Console, 7 días (12–18/10) | 10 clics (3 la semana anterior), 212 impresiones, CTR 4,7 %, posición 10,5 |
| Posición media 28 días | ~28 a finales de sept. → 12,2 al 15/10 |
| «mejores escritorios elevables» | 27 → 10,6 en una semana (12,7 la siguiente) |
| Páginas en página 1 | SANODESK vs FLEXISPOT 4,9; Flexispot vs MAIDeSITe 7,8; SANODESK 140 6,9 |
| `/mejor-escritorio-elevable` | 6 de los 10 clics de la semana, CTR 10 % |
| Amazon, 30 días (20/09–19/10) | 62 clics, 2 pedidos (1 directo: se compró el escritorio enlazado), 5 enviados, **13,61 €** de comisión: el mejor mes del año |

### Demanda: Google Trends, España (21/10/2026)

Valores relativos (100 = máximo), no volumen absoluto.

- **«mesa elevable» es sobre todo mesa de centro de salón** (consultas
  relacionadas: «mesa centro», «mesa centro elevable», JYSK, Leroy Merlin).
  Parece el término más buscado, pero no es este público. No perseguirlo.
- **«escritorio elevable»**, consultas principales: mesa elevable 100, mesa
  escritorio elevable 100, mesa escritorio 99, **ikea escritorio 73, ikea 72,
  escritorio elevable ikea 72**, mesa de escritorio 25, escritorio elevable
  eléctrico 24, mesa elevable ikea 23, mesa escritorio ikea 22, flexispot 17,
  silla escritorio 12, **tablero escritorio 10**, escritorio jysk 10, jysk 9,
  escritorio plegable 8, escritorio gaming 5, songmics 4, maidesite 3,
  secretlab 2.
- En ascenso: **songmics +350 %**, secretlab +160 %. Temas: Leroy Merlin,
  FlexiSpot E7, nogal (Juglans regia, el acabado), PcComponentes, MAIDeSITe.
- 5 años: el interés por «escritorio elevable» se ha multiplicado por ~3
  desde 2021. **«flexispot» se busca casi tanto como el genérico** y tuvo su
  máximo de 5 años en el Black Friday de 2025.

**Huecos que señala** (por orden de tamaño, sin decidir):
1. **IKEA.** Es lo que más se busca junto a «escritorio elevable» y la web no
   lo menciona. Idea: «Escritorio elevable de IKEA o de Amazon: cuál comprar»
   (TROTTEN, MITTZON contra el catálogo por franja). IKEA no paga comisión;
   la página capta la búsqueda y deriva a las alternativas de Amazon.
2. **Marcas como búsqueda propia:** FlexiSpot (≈ genérico), SONGMICS (la que
   más sube), MAIDeSITe. Hoy solo hay comparativas de dos en dos.
3. **Tableros** («tablero escritorio»): guía para quien compra solo la base.
   Coincide con las dudas del hilo de foros (encimera, bambú, melamina,
   carpintería).
4. **Otras tiendas** (Leroy Merlin, PcComponentes, JYSK): la web solo habla
   de Amazon.
5. **«silla escritorio»** aparece: refuerza la idea de P6 (segundo nicho
   como sección de elevable.es), sin cambiar su condición de entrada.

**Pendiente: research profundo de huecos** (pedido por Toni el 21/10).
Preguntas para él:
- Volumen real (no relativo) de cada búsqueda y dificultad: herramienta de
  palabras clave o Search Console a 3 meses.
- Qué páginas posicionan hoy para «escritorio elevable ikea», «flexispot»,
  «tablero escritorio elevable» y qué les falta.
- Qué preguntan los asistentes de IA (ChatGPT, AI Mode de Google) y qué
  fuentes citan: el canal que más tráfico de calidad trae.
- Qué páginas del sitio tienen impresiones y no clics (título y descripción).
- Qué temas cubren los competidores (aiho, josepdeulofeu, ergohogar,
  entornoversatil) que aquí no existen.

**Calendario acordado** (recordatorios en el móvil de Toni):
- 26/10: borrador de la sección de Black Friday en la guía (y, si Toni
  quiere, de la página de IKEA, para desplegar una sola vez).
- 29/10: revisar Search Console (indexación de las tres páginas pedidas y
  las validaciones).
- 19/11: aviso junto a las franjas de que en Black Friday el precio puede
  estar por debajo; 02/12: quitarlo.

### Datos que faltan para confirmar este orden

Las cifras de tráfico y de dinero son del 07/09. Hay que refrescarlas:
1. **GA4 → Adquisición de tráfico**, 28 días, "Fuente / medio de la sesión":
   ¿sigue ChatGPT en el 54 %?
2. **GA4 → Páginas y pantallas**, 28 días: qué páginas reciben visitas.
3. **Amazon Afiliados**, 30 días, tabla de productos pedidos: ¿se venden
   escritorios o compras colaterales de la cookie de 24 h?
4. **Bing Webmaster Tools**: ¿dado de alta?

### Cómo se mide

Una vez al mes, el día 15 junto con la revisión de franjas:

| Métrica | 25/09 | Objetivo 3 meses | Objetivo 6 meses |
|---|---|---|---|
| Clics de afiliado / día (Amazon) | ~2 (sep) | 5 | 17 |
| Sesiones desde ChatGPT (28 días) | 29 (al 06/09) | ×3 | ×10 |
| Clics de Google (28 días) | ~2–3 | 30 | 100 |
| Consultas en página 1 de Google | 1 | 5 | 15 |

Si a los 60 días de P1–P3 los clics de afiliado no se mueven, se replantea en
vez de seguir añadiendo páginas.

---

## 1. Punto de partida (datos reales, no estimaciones)

| | Q2 2026 (abr–jun) | Q3 2026 (1 jul–6 sep) |
|---|---|---|
| Clics de afiliado | 94 | 65 |
| Clics/día | 1,03 | 0,96 |
| Pedidos | 4 | 5 |
| Conversión | 4,26 % | 7,69 % |
| Facturación generada | 543,06 € | 360,29 € |
| Comisión (5 %) | 27,16 € | 17,77 € |
| EPC | 0,29 € | 0,27 € |

**Acumulado: 44,93 €.** Cobrados 27,16 € (20 ago 2026); 12,56 € retenidos por el
umbral de 25 € de Amazon ES.

### GA4 — DE DÓNDE VIENE EL TRÁFICO (resuelto 2026-09-07)

**Últimos 28 días (10 ago – 6 sep), 54 sesiones / 43 usuarios:**

| Canal | Sesiones | Interacción media | Eventos |
|---|---|---|---|
| **AI Assistant** | **29 (53,7 %)** | **19 s** | 125 (58,1 %) |
| Direct | 20 (37,0 %) | 4 s | 75 (34,9 %) |
| Organic Search | 4 (7,4 %) | 8 s | 14 (6,5 %) |
| Unassigned | 1 (1,9 %) | – | 1 |

**Últimos 7 días, fuente/medio exacto:** `chatgpt.com / ai-assistant` **10
sesiones**, `(direct)/(none)` 1, `google/organic` **0**.

**La fuente principal de tráfico de esta web es ChatGPT.** No Google.

Y no es tráfico de relleno: con el 46 % de los usuarios genera el **58 % de los
eventos**, con **19 s** de interacción media frente a los 4 s del directo, y
0,80 sesiones con interacción por usuario frente a 0,29. Es, con diferencia, el
tráfico de más calidad que recibe el sitio.

**Página que se lo lleva casi todo:** `/mejor-escritorio-elevable` (9 de 12
vistas en 7 días). En esos mismos 7 días: 4 eventos `affiliate_click`.

### Google Search Console (añadido 2026-09-07)

| Métrica | Valor |
|---|---|
| Clics orgánicos (6 jun – 29 ago) | **5 en total** |
| Páginas indexadas | **2** |
| Páginas NO indexadas | 2 |
| Páginas que Google ni conoce | **6 de 10** |

El 23 jul 2026 una página pasó de indexada a no indexada (de 3 a 2).

**Dos hechos que lo reordenan todo:**

1. **Google solo tiene 2 páginas tuyas en el índice, de 10.** Y solo conoce 4.
2. **El tráfico que genera dinero NO viene de Google.** 5 clics orgánicos en 3
   meses frente a 65 clics de afiliado en Q3: el ~92 % de tus visitas llegan por
   otro canal sin identificar.

**Conclusión del diagnóstico:** la conversión y la monetización funcionan. El
tráfico está estancado en ~1 clic/día durante dos trimestres seguidos. El único
problema a resolver es **atraer visitas**.

---

## 2. Qué está bien (no tocar)

- **El contenido no es fino.** ~6.960 palabras en `/mejor-escritorio-elevable`,
  ~3.260 en `/flexispot-e7-opiniones`, ~1.560 en el home. Está por encima de la
  media del nicho.
- **Schema markup** de producto/review implementado en las páginas clave.
- **`metadataBase`** correcto (`https://elevable.es`) en `app/layout.tsx`.
- **`robots.txt` y `sitemap.xml` servidos** apuntan bien a elevable.es.
- **Enlazado interno entre reviews y pilares**: cada review enlaza a 3-4 páginas.

---

## 3. Problemas detectados

### CAUSA RAÍZ ENCONTRADA (2026-09-07)

**Hay TRES copias vivas e indexables del mismo sitio, y ninguna declara canonical.**

| Copia | Estado | robots.txt | Contenido |
|---|---|---|---|
| `elevable.es` | 200 | Allow all → sitemap de elevable.es | 6.962 palabras |
| `escritorios-elevables.vercel.app` | **200** | Allow all → sitemap de elevable.es | **6.962 palabras, idéntico** |
| `tonimas35.github.io/escritorios-elevables/` | **200** | Allow all → **sitemap propio de github.io** | 6.163 palabras (versión de marzo) |

Bien resuelto: `www.elevable.es` y `http://` redirigen a `https://elevable.es`.

El peor caso es GitHub Pages. **Sirve desde la rama `gh-pages`** (config:
`build_type: legacy`, `source: {branch: gh-pages, path: /}`), cuyo último commit
es del **23 mar 2026** — la versión congelada de aquel día. Incluye un
`robots.txt` que anuncia su propio sitemap con 9 URLs de github.io, pidiéndole
activamente a Google que indexe la copia vieja.

Nota: los ficheros del export estático que hay en la raíz de `master` **no** son
lo que sirve Pages. Son basura muerta del repo (conviene borrarlos, pero
borrarlos no apaga la copia). Lo que apaga la copia es desactivar Pages.

**Por qué esto explica los síntomas exactamente:** Google ve el mismo contenido
en tres dominios sin ninguna señal de cuál es el bueno. Elige uno por URL y
descarta los otros. Por eso `elevable.es` aparece con solo 2 páginas indexadas:
las otras 8 no es que estén rechazadas, es que Google se las ha atribuido a
`vercel.app` o a `github.io`. Y por eso una página "se desindexó" el 23/7 — no
desapareció, cambió de dominio ganador.

**CONFIRMADO EN SEARCH CONSOLE (2026-09-07).** Motivos de no indexación, en
palabras de Google:

| Motivo | Páginas |
|---|---|
| **"Duplicada: el usuario no ha indicado ninguna versión canónica"** | 1 |
| **"Página con redirección"** | 1 |
| "Rastreada: actualmente sin indexar" | 0 |

Indexadas: 2. Sin indexar: 2. Diagnóstico confirmado palabra por palabra.

### Y hay una cuarta copia que se me había pasado: www

El informe de *Páginas* del rendimiento lo deja claro:

| Página | Clics | Impresiones |
|---|---|---|
| `https://www.elevable.es/` | 3 | **254** |
| `https://elevable.es/` | 2 | 92 |
| `https://elevable.es/comparador` | 0 | 18 |

**Google trata `www` y sin `www` como dos páginas distintas**, y le da más peso a
la versión `www` — que además **redirige** a la otra (de ahí el motivo "Página
con redirección"). El redirect está bien hecho, pero sin canonical no basta:
Google reparte las señales entre las dos en vez de consolidarlas.

### Lo más grave de todo

**Solo el home y `/comparador` reciben impresiones. Nada más.**
`/mejor-escritorio-elevable` — 6.962 palabras, la página que ChatGPT cita y la
que genera el dinero — tiene **cero impresiones en Google**. No está indexada.

### Rendimiento actual en Google (6 jun – 5 sep)

- Clics: **5** · Impresiones: **358** · CTR: 1,4 % · **Posición media: 38,1**
- Consultas top: `escritorio elevable` (77 impr., 1 clic), `escritorios
  elevables` (76), `elevable` (42), `elevadesk` (20), `bases elevables` (19).

Traducción: Google **sí** te muestra para las keywords correctas del nicho, pero
en la **posición 38** — página 4. Por eso 358 impresiones dan 5 clics.

### El sitemap no es el problema

Enviado el 23 mar 2026, estado *Correcto*, **11 páginas descubiertas**. Pero
**la última lectura fue el 26 mar 2026**: Google no ha vuelto a leerlo en más de
cinco meses. Síntoma de prioridad de rastreo casi nula, consecuencia de lo
anterior.

### BLOQUEANTE
0. **Solo 2 de 10 páginas están indexadas en Google.** Verificado que NO es un
   problema técnico: el sitemap se sirve correctamente con las 10 URLs
   (`content-type: application/xml`, HTTP 200), ninguna página lleva `noindex`
   ni cabecera `X-Robots-Tag`, y las 10 responden 200.
   Las dos causas probables, por orden:
   - **El sitemap no está enviado en Search Console** (GSC solo conoce 4 URLs;
     si lo hubiera procesado conocería 10). → Comprobar en GSC → *Sitemaps*.
   - **Falta de autoridad**: sin enlaces entrantes, Google detecta las páginas
     pero decide no indexarlas ("Detectada: actualmente sin indexar"). Es el
     patrón típico de un sitio de afiliación nuevo. → Comprobar en GSC →
     *Páginas* → motivos de no indexación.

   **Mientras esto no se resuelva, escribir contenido nuevo no sirve de nada.**

### Críticos
1. **No hay etiquetas `<link rel="canonical">` en ninguna página.** Verificado en
   el HTML servido de `/`, `/mejor-escritorio-elevable` y `/flexispot-e7-opiniones`.
   `metadataBase` está puesto pero sin `alternates.canonical`, así que Next no
   emite la etiqueta. Riesgo de duplicados y de dilución de señales.
2. **El `<h1>` de las reviews es el título crudo de Amazon.** En
   `/flexispot-e7-opiniones` el h1 es *"Flexispot E7 Estructura Escritorio
   Elevable Doble Motor"* — nombre de producto, no keyword. El `<title>` sí está
   optimizado ("Flexispot E7 opiniones y review 2026"), pero el h1 no acompaña.
3. **Solo 10 URLs indexables.** Superficie mínima para captar long-tail. Es la
   causa raíz del techo de tráfico.

### Medios
4. **`/test` responde 200 en producción** y es rastreable (fuera del sitemap,
   pero `robots.txt` no lo bloquea y no tiene `noindex`).
5. **Herramientas huérfanas.** `/comparador` y `/calculadora-altura` no tienen
   ningún enlace interno saliente y casi nadie enlaza hacia ellas (solo
   `fezibo-opiniones`). Son el diferenciador real frente a la competencia y
   están enterradas.
6. **Catálogo inconsistente.** `data/productos.json` tiene 12 productos, pero 3
   (`B0DG2VTCXS`, `B09TQR3MMM`, `B09R746JHX`) solo llevan 14 campos frente a los
   20 de los otros 9.
7. **Ticket medio de 72-136 €** frente a un catálogo de 200-430 €: parte de las
   comisiones probablemente no son escritorios sino compras colaterales de la
   cookie de 24 h. **Verificar en Amazon Afiliados → Comisiones → tabla
   "Producto vinculado"** antes de decidir dónde poner el foco.

### Menores
8. Ficheros del export estático viejo commiteados en la raíz (`index.html`,
   `*.txt`, `_next/`, `robots.txt` con URL de github.io). No se sirven, pero
   ensucian el repo y confunden cualquier auditoría.

---

## 4. Estrategia

Con los datos de Search Console, la estrategia cambia de orden.

**El SEO todavía no ha empezado.** No es que posicione mal: es que Google apenas
tiene el sitio en el índice. Ampliar contenido (B3) antes de arreglar la
indexación es llenar un cubo agujereado.

**Y hay una incógnita mayor:** si el 92 % del tráfico no viene de Google, viene
de algún sitio que no hemos identificado y que ya está funcionando. Saber cuál
es puede ser más rentable que todo el SEO junto, porque es un canal ya probado.
Sale del informe de Adquisición de GA4.

**Hay dos canales, no uno, y el que funciona no es Google:**

- **Canal IA (ChatGPT): ya funciona.** Es el 54 % del tráfico y el de mejor
  calidad, sin haber hecho nada para conseguirlo. Es lo que ha pagado los
  44,93 €. Optimizar para ser citado por asistentes (datos estructurados,
  tablas comparativas, veredictos explícitos, precios frescos, schema limpio)
  es trabajo distinto del SEO clásico y es donde está el retorno probado.
- **Canal Google: a cero, pero por un bug, no por falta de calidad.** 4 sesiones
  orgánicas en 28 días con contenido de 7.000 palabras no es un problema de
  contenido: es el reparto entre tres dominios. Arreglarlo abre un canal entero
  que hoy no existe.

La buena noticia es que las dos cosas se alimentan: los duplicados también
confunden a los rastreadores de IA, y el contenido citable posiciona bien.

Cuando la indexación esté resuelta, la vía sigue siendo **long-tail** (cada
modelo, cada duda concreta = una puerta de entrada), porque competir de frente
por *"mejor escritorio elevable"* contra josepdeulofeu, ergohogar o aiho no es
viable sin autoridad. Con un EPC probado de ~0,28 €, **cada 100 clics/mes extra
son ~28 €/mes**.

---

## 5. Bloques ejecutables

### B0 — Matar los duplicados ✅ **COMPLETADO 2026-09-07**

Desplegado en producción (commit `c2713fc` en master). Verificado en vivo:
`elevable.es` sirve las 10 páginas con canonical absoluto y sin `X-Robots-Tag`;
`escritorios-elevables.vercel.app` devuelve `noindex, nofollow`;
`tonimas35.github.io` devuelve 404; `www.elevable.es` redirige.
Sitemap reenviado en GSC. Indexación manual solicitada para
`/mejor-escritorio-elevable`, `/escritorio-elevable-barato` y
`/flexispot-e7-opiniones`.

Dato que salió al inspeccionar: esas páginas tenían **"Último rastreo: N/D"** —
Google nunca las había llegado a rastrear, ni una sola vez.

Pendiente menor: solicitar indexación de `/fezibo-opiniones`,
`/maidesite-t2-pro-opiniones`, `/flexispot-vs-maidesite`, `/comparador` y
`/calculadora-altura`. No es urgente: las tres solicitadas enlazan a todas, así
que Google debería descubrirlas al rastrearlas.

---

#### Detalle de lo ejecutado

**En código (Claude, 1 sesión corta):**
1. **Canonicals absolutos** en las 10 páginas: `alternates: { canonical: "https://elevable.es/ruta" }`.
   Es la señal que resuelve el conflicto aunque las copias sigan vivas, y de
   paso consolida `www` con el dominio sin `www`, que hoy compiten entre sí.
2. **`middleware.ts`**: devolver `X-Robots-Tag: noindex` cuando el `host` no sea
   `elevable.es`. Mata la indexabilidad de `*.vercel.app` sin tocar producción.
3. **Borrar de la raíz del repo** los restos del export estático (`index.html`,
   `*.html`, `*.txt`, `_next/`, `robots.txt` con URL de github.io) y añadirlos
   al `.gitignore`. Es limpieza, no arregla nada por sí solo.

**Tú, en los paneles (5 minutos):**
4. ~~**GitHub → Settings → Pages → Branch: None.**~~ ✅ **HECHO (2026-09-07).**
   Verificado: la API de Pages devuelve 404 y todas las URLs de github.io
   (incluidos `robots.txt` y `sitemap.xml`) devuelven 404. Copia eliminada.
   Producción sin cambios (elevable.es sigue 200). Opcional: borrar la rama
   `gh-pages`, que ya no sirve para nada.
5. **Vercel → Settings → Domains**: dejar `elevable.es` como producción y, si el
   panel lo permite, redirigir el dominio `.vercel.app` hacia él.

**Tú, en Search Console (10 minutos):**
6. ~~*Sitemaps* → enviar el sitemap~~ **YA ESTÁ ENVIADO** (23 mar, estado
   Correcto, 11 páginas descubiertas). No hay nada que hacer aquí.
- *Páginas* → informe completo → anotar el motivo exacto de no indexación de
  cada URL. Ese motivo decide todo lo que viene después.
- *Inspección de URLs* → pedir indexación manual de las 8 páginas que faltan,
  **empezando por `/mejor-escritorio-elevable`**, que hoy tiene 0 impresiones.
- Averiguar qué página se desindexó el 23/7 y por qué.

**Impacto: máximo.** Es la explicación de los 5 clics orgánicos. Nada de lo
demás funciona hasta resolver esto, y una vez resuelto la indexación debería
recuperarse sola en 2-4 semanas sin escribir ni una palabra nueva.

### B1 — Higiene técnica *(1 sesión corta, esfuerzo normal)*
- Añadir `alternates: { canonical: "/ruta" }` al `metadata` de las 10 páginas.
- Arreglar los `<h1>` de las 4 reviews: keyword principal, no título de Amazon.
  Ej.: *"Flexispot E7: opiniones y review 2026"*.
- Eliminar `/test` (o `noindex` + `Disallow` en robots).
- Completar los 3 productos incompletos de `data/productos.json`.
- Limpiar de la raíz los restos del export estático y añadirlos a `.gitignore`.

**Impacto:** bajo-medio. **Coste:** bajo. Es la base sobre la que va lo demás.

### B2 — Rescatar las herramientas *(1 sesión, esfuerzo normal)*
- Enlazar `/comparador` y `/calculadora-altura` desde el home y desde las 4
  reviews y los 2 pilares.
- Añadir navegación de salida en ambas hacia los pilares.
- Revisar sus `title`/`description` (ya los tienen en sus `layout.tsx`, junto
  con schema BreadcrumbList — no hay que crearlos, solo afinarlos).
- Keywords objetivo: *"calculadora altura escritorio"*, *"altura ideal escritorio
  de pie"*, *"comparador escritorios elevables"* — long-tail informacional con
  competencia baja.

**Impacto:** medio. Son activos ya construidos que ahora mismo no rinden nada,
y son lo único que la competencia no tiene.

### B3 — Ampliar superficie: +6 reviews *(2-3 sesiones)*
Una review por modelo del catálogo que aún no la tenga. Plantilla ya probada en
las 4 existentes (~3.000 palabras, schema, tabla, veredicto).
Patrón de URL que ya funciona: `/{marca}-{modelo}-opiniones`.
Prioridad: los modelos con más búsquedas del catálogo actual.

**Impacto:** alto. Es la palanca principal. Cada review es una puerta nueva.

### B3.5 — Optimizar para asistentes de IA *(NUEVO, alta prioridad)*

#### ✅ Hecho 2026-09-07: rescatados los 3 premium (commit `d7d53a3`)
Los 3 escritorios de 370-430 EUR llevaban desde marzo sin mostrarse por un
esquema de datos incompatible (`amazonRating` vs `rating`, `carga_max_kg` vs
`peso_max_carga_kg`, y sin campo `disponible`, que todas las paginas filtran).
La web decia "12 mejores" y mostraba 9, con techo de 160 EUR.
Normalizados con datos verificados en Amazon.es ese dia. Corregida ademas una
afirmacion falsa ("1800+ reviews" cuando Amazon muestra 951).
**Efecto directo: la comision maxima posible pasa de 8 EUR a 21,50 EUR.**

#### ✅ Hecho 2026-09-07: schema de los 12 productos (commit en master)
El pilar solo emitia 3 bloques `Product` de 12. Ahora emite los 12, cada uno
con `additionalProperty` (motor, altura min/max, carga, tablero, garantia), mas
un `ItemList` de los 12 en orden de puntuacion. Verificado en produccion:
12 Product + 1 ItemList + 72 PropertyValue + 1 FAQPage, todo el JSON-LD parsea.

#### ✅ RESUELTO 2026-09-07: las tres paginas rotas ya funcionan

Las tres que mostraban "Producto no encontrado" desde marzo estan reparadas y
verificadas en produccion. `/maidesite-t2-pro-opiniones` y
`/flexispot-vs-maidesite` no se parchearon cambiando el slug: se **reescribieron**
para el catalogo real (T2 Pro MAX de 370 EUR sin tablero, y dos duelos
coherentes marco-vs-marco y completo-vs-completo).

**Las 10 paginas del sitemap: OK, con canonical, y con schema donde toca.**

#### ✅ RESUELTO 2026-09-07: politica de datos que caducan

El problema de fondo no era tener resenas mal: era **publicar datos que caducan
sin forma de mantenerlos**. Amazon cambia precios a diario y su Operating
Agreement prohibe mostrarlos desactualizados.

**La API no es viable todavia:** PA-API 5.0 se retiro el 15 may 2026, y su
sustituta exige ~10 ventas cualificadas en 30 dias para dar y conservar acceso.
Con ~2 ventas al mes no llegamos. (Ironia: la nueva API tampoco devuelve las
estrellas de resenas.)

**Decision: no publicar cifras exactas.** `lib/format.ts`:

| Dato | Antes | Ahora |
|---|---|---|
| Precio en pagina | `370 €` | banda: `300-400 €` |
| Precio en schema | `price: 370` | sin declarar |
| Precio tachado | `450 €` | eliminado (Directiva Omnibus) |
| Resenas | `522` | `mas de 500` |
| CTA | `370 € — Ver en Amazon` | `Ver precio en Amazon` |
| Specs | exactas | **exactas, no caducan** |

La clave: **las resenas solo suben**, asi que redondear a la baja da una cifra
cierta para siempre. Con los precios no existe ese truco. El campo `precio`
sigue en el JSON para ordenar y filtrar en el comparador.

Cuando el sitio llegue a ~10 ventas/mes, montar la Creators API y volver a
precios en vivo. Antes no.

#### ✅ RESUELTO 08/09: productos fantasma, garantias y texto editorial

17 menciones a productos fuera de catalogo (E7 Pro, T2 Pro Plus, EG1, JUMMICO)
sustituidas: cada una era un clic perdido. Eliminado el mapa `editorialContent`
del pilar, que tenia 9 de 11 entradas muertas y solo cubria 2 de 12 productos;
ahora usa `product.veredicto` y cubre los 12. Garantias de 2 años corregidas a
3 (minimo legal en España desde 2022).

#### Pendiente: 89 menciones de precio en la prosa

Los precios dinamicos (tablas, fichas, CTAs) ya salen como banda, pero el texto
escrito a mano sigue diciendo cifras exactas:

| Pagina | Menciones |
|---|---|
| `/escritorio-elevable-barato` | 29 |
| `/mejor-escritorio-elevable` | 26 |
| `/flexispot-vs-maidesite` | 10 |
| `/flexispot-e7-opiniones` | 9 |
| `/fezibo-opiniones` | 9 |
| `/maidesite-t2-pro-opiniones` | 6 |

Probada la conversion automatica el 08/09 y **descartada**: rompia rangos
("entre 40 y 150 euros" -> "entre 40 y 150-200 €") y dejaba frases mezclando
cifra y franja ("127 vs 300-400 €"). Necesita redaccion pagina por pagina, no
un script. Los precios que si contradecian el catalogo ya estan corregidos;
los que quedan son correctos hoy, solo caducables.

De los 3 productos verificados hoy en Amazon, **2 tenian el numero de resenas
inflado** en `data/productos.json`:

| Producto | Declaraba | Real |
|---|---|---|
| FLEXISPOT 160x80 | 1.823 | **951** |
| Marco FLEXISPOT (E7) | 3.200 | **522** |
| MAIDeSITe S2 Pro | 45 | 72 |

Dos de tres. Publicar cifras de resenas infladas es un problema de veracidad y
alimenta el schema `aggregateRating`, asi que Google y los asistentes lo leen
como dato. **Hay que verificar los 12 ASIN contra Amazon.es**, tambien los
precios, que cambian solos.

#### Historico: que estaba roto y por que

Al reconstruir el catalogo se cambiaron los slugs y las paginas que los
referencian no se actualizaron. Tres paginas mostraban literalmente
**"Producto no encontrado"**. `/fezibo-opiniones` ya esta reparada.

**Siguen rotas a proposito, porque no se arreglan cambiando el slug:**

| Pagina | Su texto describe | Producto que existe hoy |
|---|---|---|
| `/maidesite-t2-pro-opiniones` | T2 Pro **Plus**, 260-300 EUR, con tablero (14 menciones) | T2 Pro **MAX**, 370 EUR, marco **sin** tablero |
| `/flexispot-vs-maidesite` | E7 vs T2 Pro Plus, y un bloque EG1 vs S2 Pro (6 menciones de cada) | `flexispot-eg1` tampoco existe en el catalogo |

Apuntarlas al T2 Pro MAX haria que la review describiera un producto y
enlazara a otro, con enlace de afiliado de por medio. **Requieren decision:**

- **Opcion A — reescribir** ambas para el T2 Pro MAX y el catalogo actual.
  Es la que recupera dos paginas con contenido ya escrito.
- **Opcion B — repuntar** a `maidesite-s2-pro` (430 EUR, con tablero), que
  encaja mejor con el texto original, y ajustar precios y nombre.
- **Opcion C — retirarlas** del sitemap y de la navegacion hasta decidir.

Mientras tanto no engañan a nadie, pero tampoco venden.

#### Pendiente en este bloque
El canal que ya funciona. Trabajo concreto sobre `/mejor-escritorio-elevable`
primero, que es la página que ChatGPT cita:
- **Veredictos explícitos y extraíbles**: "el mejor para X es Y porque Z".
  Los modelos citan afirmaciones claras, no prosa evasiva.
- **Tablas comparativas** con specs completas y homogéneas por producto.
- **Precios y fechas frescos**: un modelo descarta lo que parece obsoleto.
  Automatizar la actualización de precios sería lo ideal.
- ~~Replicar el schema enriquecido~~ ✅ **HECHO**. `lib/schema.ts` centraliza
  el constructor (Product + Review + Offer con enlace de afiliado +
  additionalProperty con motor, alturas, carga, tablero y garantia) e ItemList.
  Aplicado al pilar (12), a `/escritorio-elevable-barato` (9), a
  `/flexispot-e7-opiniones` (que no tenia ninguno) y a `/fezibo-opiniones`.
  Las dos paginas rotas lo heredaran cuando se reescriban.
- **Veredictos mas extraibles**: frases del tipo "el mejor para X es Y porque Z"
  que un asistente pueda citar literalmente.
- **Hueco de catalogo entre 160 y 370 EUR**: no hay ningun producto en la franja
  200-350, que es justo donde compra mucha gente.
- **FAQ con preguntas en lenguaje natural**, que es como se pregunta a un chat.
- Replicar en las reviews individuales lo que funcione en el pilar.

**Impacto: el más alto con evidencia detrás.** Es el único canal del que
sabemos con certeza que convierte en esta web.

### B4 — Contenido informacional *(2 sesiones)*
Artículos que no venden directamente pero captan long-tail y alimentan enlaces
internos hacia los pilares:
- *"¿Merece la pena un escritorio elevable?"*
- *"Escritorio elevable eléctrico vs manual"*
- *"Altura ideal del escritorio según tu estatura"* (enlaza a la calculadora)
- *"Cuánto peso aguanta un escritorio elevable"*
- *"Problemas comunes de los escritorios elevables"*

**Impacto:** medio-alto, pero más lento en madurar.

### B5 — Autoridad externa *(manual, no automatizable)*
Sin enlaces entrantes el techo se mantiene, hagamos lo que hagamos on-page.
- Dar de alta en Google Search Console (imprescindible; hoy no sabemos ni qué
  keywords tenemos a tiro).
- Foros y comunidades españolas de teletrabajo/ergonomía/setup.
- Reddit (r/es, r/spain, r/teletrabajo), Forocoches setup, Mediavida hardware.
- La calculadora de altura es el mejor gancho enlazable: es útil y se comparte.

**Impacto:** el más alto a largo plazo. **Coste:** tiempo tuyo, no de Claude.

---

## 6. Orden recomendado

1. **B0** — matar los duplicados. Bloqueante para Google, y ayuda al canal IA.
2. **B1** (higiene) — los canonicals son señal de indexación, va acompañado.
3. **B2** (herramientas) — barato, y la calculadora es el mejor gancho para B5.
4. **Esperar 3-4 semanas** y volver a mirar *Páginas* en GSC. Si las 10 están
   indexadas, el motor funciona.
5. **B3.5** (optimizar para IA) — se puede hacer en paralelo desde ya, porque
   no depende de la indexación de Google.
6. **Solo entonces B3** (reviews). Con el motor parado no tiene sentido.
6. **B5** (autoridad) en paralelo desde el principio: si el motivo de no
   indexación es falta de autoridad, B5 deja de ser opcional y pasa a ser la
   única solución.

## 6.a Hecho el 2026-09-08: credibilidad, herramientas y calidad del texto

**Credibilidad (E-E-A-T).** La web no la firmaba nadie: cero paginas de autor,
metodologia o contacto, las 12 imagenes de Amazon, y a la vez el texto hablaba
en primera persona ("Yo llevo mas de un ano usando uno", "midiendo ruido y
estabilidad", "he leido cientos de opiniones"). Ese perfil —voz de experto sin
una sola señal de experiencia— es el que Google degrada desde los Helpful
Content Updates.
- Nueva `/metodologia`, que abre diciendo que **no probamos los escritorios
  fisicamente**. En un nicho lleno de resenas fingidas eso es diferencial.
- Fuera todas las afirmaciones de uso y medicion inventadas.
- Fuera "Est. 2025 · Madrid" del footer (la web es de 2026).

**Herramientas rescatadas.** Comparador, calculadora y un test de 5 preguntas
que estaba **terminado y sin un solo enlace**. Son lo unico que la competencia
no tiene y el mejor gancho para conseguir enlaces (B5).
- `/test` -> `/que-escritorio-elevable-comprar` (consulta real) con 301.
- Header: entran Calculadora y Que comprar; sale un enlace duplicado.
- Footer: columna de Herramientas + Metodologia.
- Sitemap: 10 -> 12 URLs.

**Calidad del texto.** El sitio entero estaba sin tildes; "5 anos de garantia"
aparecia 44 veces. 350 palabras acentuadas sin tocar identificadores de codigo.

**Datos falsos corregidos:** el pilar recomendaba dos productos que no estan en
el catalogo y hablaba de una franja de 80-550 EUR (real: 80-430). La review del
E7 lo situaba en 480 EUR cuando cuesta 127.

## 6.b Objetivo cuantificado: llegar a 10 ventas/mes

Calculado con datos reales (Amazon Q2+Q3, GA4 28 dias):

| | Hoy | Para 10 pedidos/mes |
|---|---|---|
| Conversion clic->pedido | **5,66 %** | se mantiene |
| Clics de afiliado / mes | 29 | **177** (x6,2) |
| Sesiones / mes | 58 | **356** (x6,2) |
| **Visitas al dia** | **1,9** | **12** |
| Pedidos / mes | 1,8 | 10 |

**No hace falta una web grande: hacen falta 12 visitas al dia.**

El cuello de botella no es la conversion (5,66 % es sano y en Q3 llego al
7,69 %), ni la monetizacion. Es que **el 80 % de la web es invisible**: 2 de
10 paginas indexadas, y las dos que lo estan son el home y el comparador, no
las que tienen el contenido bueno.

Palancas por orden de impacto:

1. **Indexacion (2 -> 10).** Ya en marcha. Multiplica por 5 la superficie
   visible sin escribir una palabra. Es lo unico que puede acercar sin
   trabajo nuevo. Medir a las 3-4 semanas.
2. **Reparacion del contenido.** Hasta ayer 3 paginas decian "Producto no
   encontrado" y solo se veian 9 de 12 productos. ChatGPT estaba citando una
   web rota. Ya arreglado; el efecto tarda en notarse.
3. **B3: 6 reviews nuevas** (10 -> 16 paginas). Cada una es una puerta nueva
   para Google y para los asistentes.
4. **B5: autoridad.** La posicion media es 38 (pagina 4). Sin enlaces
   entrantes no baja, y sin bajar no hay clics de Google por muchas
   impresiones que haya.
5. **Hueco de catalogo 160-370 EUR**, donde compra mucha gente.

**Plazo honesto:** 4-6 pedidos/mes en 2-3 meses si la indexacion cuaja;
los 10 sostenidos, 6-9 meses de trabajo constante. Y ojo: la API exige
**mantener** 10 ventas en 30 dias, no un pico aislado.

**Matiz importante:** las 10 ventas solo desbloquean la API, que es una
herramienta, no el objetivo. El objetivo es dinero. Con los premium ya
visibles, 5 ventas de 400 EUR (100 EUR de comision) rinden mas que 10 de
100 EUR (50 EUR). Subir el ticket medio puede valer mas que perseguir el
numero de ventas.

## 7. Métrica de éxito

Dos, y en este orden:

**1. Páginas indexadas en Google.** Hoy **2 de 10**. Sin llegar a 10 no hay
partido. Es la métrica de las próximas 4 semanas.

**2. Clics de afiliado por día.** Hoy 0,96.

- Objetivo 3 meses: **3 clics/día** (~25 €/mes).
- Objetivo 6 meses: **10 clics/día** (~85 €/mes).

Si tras B1+B2+B3 y 60 días la métrica no se mueve, el problema es de autoridad
(B5) y no de contenido: replantear en vez de seguir escribiendo.
