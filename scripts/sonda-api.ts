// Sonda temporal (rama sonda/creators-api, no se mergea): enseña la forma de
// la respuesta de la Creators API con todos los recursos, sin imprimir precios.
const MARKETPLACE = "www.amazon.es";
const id = process.env.CREATORS_API_CREDENTIAL_ID!;
const secreto = process.env.CREATORS_API_CREDENTIAL_SECRET!;
const r0 = await fetch("https://api.amazon.co.uk/auth/o2/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: secreto, scope: "creatorsapi::default" }) });
const token = (await r0.json()).access_token;
const resources = ["browseNodeInfo.browseNodes","browseNodeInfo.browseNodes.salesRank","browseNodeInfo.websiteSalesRank","images.primary.large","images.variants.large","itemInfo.title","itemInfo.features","itemInfo.productInfo","itemInfo.technicalInfo","itemInfo.manufactureInfo","itemInfo.byLineInfo","offersV2.listings.availability","offersV2.listings.condition","offersV2.listings.dealDetails","offersV2.listings.isBuyBoxWinner","offersV2.listings.merchantInfo","offersV2.listings.price","offersV2.listings.type","parentASIN"];
const r = await fetch("https://creatorsapi.amazon/catalog/v1/getItems", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "x-marketplace": MARKETPLACE }, body: JSON.stringify({ itemIds: ["B0G4MLM62V", "B0D9MGDDHD", "B0CKVPFSTD"], itemIdType: "ASIN", marketplace: MARKETPLACE, partnerTag: "escritoriosel-21", resources }) });
const d = await r.json();
// Oculta los importes: cualquier número bajo una clave de precio.
const ocultar = (k: string, v: unknown) => (/amount|price|saving/i.test(k) && typeof v === "number" ? "<num>" : v);
console.log(JSON.stringify(d, ocultar, 1).slice(0, 12000));
