import fs from 'node:fs/promises';
import path from 'node:path';
import {
  PUBLIC_COLLECTIONS,
  getBestPublicCollectionForProperty,
  getPublicCollectionByPath,
  selectRegisteredCollection,
  selectPublicProperties,
} from '../src/utils/catalogCollections.mjs';
import { getLocalizedProperty, getPropertyJsonLd, getPropertySeoData } from '../src/utils/propertySeo.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const catalogPath = path.join(root, 'public', 'assets', 'property-catalog.json');
const baseUrl = 'https://www.brokermikecr.com';
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
const publicProperties = selectPublicProperties(catalog.catalogProperties);
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const basePages = [
  ['/', 'Broker Mike | Real Estate Intelligence', 'Broker Mike real estate advisory and property opportunities in Costa Rica.', 'es'],
  ['/catalogo', 'Catálogo de propiedades | Broker Mike', 'Consulta propiedades disponibles para venta y alquiler con Broker Mike.', 'es'],
  ['/mapa-del-sitio', 'Mapa del sitio | Broker Mike', 'Navega por las páginas públicas de Broker Mike.', 'es'],
  ['/aviso-legal', 'Aviso legal | Broker Mike', 'Aviso legal de Broker Mike.', 'es'],
  ['/privacidad', 'Privacidad | Broker Mike', 'Política de privacidad de Broker Mike.', 'es'],
  ['/cookies', 'Cookies | Broker Mike', 'Política de cookies de Broker Mike.', 'es'],
  ['/en', 'Broker Mike | Real Estate Intelligence', 'Broker Mike real estate advisory and property opportunities in Costa Rica.', 'en'],
  ['/en/catalog', 'Property catalog | Broker Mike', 'Browse property opportunities for sale and rent with Broker Mike.', 'en'],
  ['/en/site-map', 'Site map | Broker Mike', 'Browse public Broker Mike pages.', 'en'],
  ['/en/legal-notice', 'Legal notice | Broker Mike', 'Broker Mike legal notice.', 'en'],
  ['/en/privacy', 'Privacy | Broker Mike', 'Broker Mike privacy policy.', 'en'],
  ['/en/cookies', 'Cookies | Broker Mike', 'Broker Mike cookie policy.', 'en'],
];
const collectionPages = PUBLIC_COLLECTIONS.flatMap((collection) => [
  [collection.routes.es, collection.title.es, collection.description.es, 'es'],
  [collection.routes.en, collection.title.en, collection.description.en, 'en'],
]);
const inquiryPages = [
  ['/propiedades/', 'Consulta privada de propiedades | Broker Mike', 'Solicite una consulta privada sobre una propiedad de Broker Mike.', 'es'],
  ['/en/properties/', 'Private property consultation | Broker Mike', 'Request a private consultation about a Broker Mike property.', 'en'],
];
const publicPages = [...basePages, ...collectionPages, ...inquiryPages];
const sitemapPages = [...basePages, ...collectionPages];

const localized = (property, language) => getLocalizedProperty(property, language);

const propertyLinks = (language) => publicProperties.map((property) => {
  const item = localized(property, language);
  const url = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
  return `<li><a href="${url}">${escapeHtml(item.title)} — ${escapeHtml(item.location)}</a></li>`;
}).join('');

const propertyBody = (property, language) => {
  const item = localized(property, language);
  const url = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
  const collectionParams = new URLSearchParams();
  if (['alquiler', 'venta', 'bodegas'].includes(property.category)) {
    collectionParams.set('tipo', property.category);
  }
  const searchLocationKey = typeof property.searchLocationKey === 'string' ? property.searchLocationKey.trim() : '';
  if (searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar') {
    collectionParams.set('ubicacion', searchLocationKey);
  }
  const registeredCollection = getBestPublicCollectionForProperty(property);
  const collectionPath = registeredCollection
    ? registeredCollection.routes[language]
    : `${language === 'en' ? '/en/catalog' : '/catalogo'}${collectionParams.toString() ? `?${collectionParams.toString()}` : ''}`;
  const locationLabel = property.location || (language === 'en' ? 'the catalog' : 'el catálogo');
  const collectionLabel = registeredCollection
    ? (language === 'en' ? `View more options: ${registeredCollection.heading.en}` : `Ver más opciones: ${registeredCollection.heading.es}`)
    : searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar'
    ? (language === 'en' ? `View more properties in ${locationLabel}` : `Ver más propiedades en ${locationLabel}`)
    : (language === 'en' ? 'View more properties in the catalog' : 'Ver más propiedades en el catálogo');
  const status = property.status === 'rentada' ? (language === 'en' ? 'Rented' : 'Rentada') : property.status === 'vendida' ? (language === 'en' ? 'Sold' : 'Vendida') : (language === 'en' ? 'Available' : 'Disponible');
  const details = (item.details ?? []).map((detail) => `<li>${escapeHtml(detail)}</li>`).join('');
  const collectionLink = collectionPath ? `<p><a href="${collectionPath}">${collectionLabel}</a></p>` : '';
  const jsonLd = getPropertyJsonLd(property, language, baseUrl);
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  return `<script type="application/ld+json" data-seo-jsonld="true">${serializedJsonLd}</script><main><nav aria-label="Breadcrumb"><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</a> / ${escapeHtml(item.title)}</nav>${collectionLink}<article><h1>${escapeHtml(item.title)}</h1><p>${escapeHtml(item.location)}</p><p>${escapeHtml(status)}</p><p>${escapeHtml(item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio'))}</p><p>${property.beds > 0 ? `${property.beds} ${language === 'en' ? 'bedrooms' : 'habitaciones'}` : ''}${property.beds > 0 && property.baths > 0 ? ' · ' : ''}${property.baths > 0 ? `${property.baths} ${language === 'en' ? 'bathrooms' : 'baños'}` : ''}</p><ul>${details}</ul>${property.contactPhone ? `<p>${escapeHtml(property.contactPhone)}</p>` : ''}<a href="${language === 'en' ? '/en' : '/'}?propiedad=${encodeURIComponent(property.id)}&origen=detalle#contacto">${language === 'en' ? 'Ask about this property' : 'Consultar por esta propiedad'}</a><img src="${escapeHtml(property.image)}" alt="${escapeHtml(item.title)}"></article></main>`;
};

const pageBody = (route, language) => {
  if (route.includes('catalog')) {
    return `<main><h1>${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</h1><p>${language === 'en' ? 'Browse published property opportunities.' : 'Consulta las propiedades publicadas.'}</p><ul>${propertyLinks(language)}</ul></main>`;
  }

  if (route === '/propiedades/' || route === '/en/properties/') {
    return `<main><h1>${language === 'en' ? 'Private property consultation' : 'Consulta privada de propiedades'}</h1><p>${language === 'en' ? 'Complete the form to request a private property consultation.' : 'Complete el formulario para solicitar una consulta privada sobre una propiedad.'}</p></main>`;
  }

  return `<main><h1>Broker Mike</h1><p>${language === 'en' ? 'Real estate advisory and property opportunities in Costa Rica.' : 'Asesoría inmobiliaria y oportunidades de propiedad en Costa Rica.'}</p><p><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Browse properties' : 'Ver propiedades'}</a></p></main>`;
};

const collectionLinks = (language) => `<section><h2>${language === 'en' ? 'Published property collections' : 'Colecciones publicadas de propiedades'}</h2>${PUBLIC_COLLECTIONS.map((collection) => `<p><a href="${collection.routes[language]}">${escapeHtml(collection.heading[language])}</a></p>`).join('')}</section>`;

const collectionBody = (route, language) => {
  const collection = getPublicCollectionByPath(route);
  const properties = selectRegisteredCollection(publicProperties, collection?.id);
  const countText = language === 'en'
    ? `${properties.length} ${collection.countLabel.en} ${collection.locationLabel.en}.`
    : `${properties.length} ${collection.countLabel.es} ${collection.locationLabel.es}.`;
  const title = collection.heading[language];
  const alternate = collection.routes[language === 'en' ? 'es' : 'en'];
  const cards = properties.map((property) => {
    const item = localized(property, language);
    const propertyPath = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
    const beds = property.beds > 0 ? `${property.beds} ${language === 'en' ? 'bedrooms' : 'habitaciones'}` : '';
    const baths = property.baths > 0 ? `${property.baths} ${language === 'en' ? 'bathrooms' : 'baños'}` : '';
    const facts = [beds, baths].filter(Boolean).join(' · ');
    return `<li><article><h2><a href="${propertyPath}">${escapeHtml(item.title)}</a></h2><p>${escapeHtml(item.location)}</p>${facts ? `<p>${escapeHtml(facts)}</p>` : ''}<p>${escapeHtml(item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio'))}</p></article></li>`;
  }).join('');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    numberOfItems: properties.length,
    itemListElement: properties.map((property, index) => {
      const item = localized(property, language);
      const propertyPath = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: `${baseUrl}${propertyPath}`,
      };
    }),
  };
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  const crossLinkLabel = language === 'en' ? 'View the other published collection' : 'Ver la otra colección publicada';
  return `<script type="application/ld+json" data-seo-jsonld="true">${serializedJsonLd}</script><main><nav aria-label="Breadcrumb"><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</a> / ${escapeHtml(collection.breadcrumbLabel[language])}</nav><h1>${escapeHtml(title)}</h1><p>${escapeHtml(countText)}</p><p><a href="${alternate}">${crossLinkLabel}</a></p><ul>${cards}</ul>${collectionLinks(language)}</main>`;
};

const localizedPairs = PUBLIC_COLLECTIONS.map((collection) => [collection.routes.es, collection.routes.en]);

const render = (route, title, description, language, body) => {
  const staticPair = localizedPairs.find((paths) => paths.includes(route));
  const spanishPropertyMatch = route.match(/^\/propiedades\/([^/]+)\/$/);
  const englishPropertyMatch = route.match(/^\/en\/properties\/([^/]+)\/$/);
  const propertyId = spanishPropertyMatch?.[1] ?? englishPropertyMatch?.[1];
  const pair = staticPair ?? (propertyId
    ? [`/propiedades/${propertyId}/`, `/en/properties/${propertyId}/`]
    : null);
  const alternates = pair
    ? `<link rel="alternate" hreflang="es" href="${baseUrl}${pair[0]}"><link rel="alternate" hreflang="en" href="${baseUrl}${pair[1]}"><link rel="alternate" hreflang="x-default" href="${baseUrl}${pair[0]}">`
    : '';
  return template
  .replace(/<html lang="[^"]+">/, `<html lang="${language}">`)
  .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${baseUrl}${route}">${alternates}`)
  .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
};

for (const [route, title, description, language] of publicPages) {
  const output = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html');
  await fs.mkdir(path.dirname(output), { recursive: true });
  const body = getPublicCollectionByPath(route) ? collectionBody(route, language) : pageBody(route, language);
  const linkedBody = route === '/' || route === '/en' || route.includes('catalog') || route.includes('site-map') || route.includes('mapa-del-sitio')
    ? body.replace('</main>', `${collectionLinks(language)}</main>`)
    : body;
  await fs.writeFile(output, render(route, title, description, language, linkedBody));
}

for (const property of publicProperties) {
  for (const language of ['es', 'en']) {
    const route = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
    const item = getPropertySeoData(property, language);
    const output = path.join(dist, route.slice(1), 'index.html');
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, render(route, `${item.title} | Broker Mike`, item.description, language, propertyBody(property, language)));
  }
}

await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
const sitemapRoutes = [...sitemapPages.map(([route]) => route), ...publicProperties.flatMap((property) => [`/propiedades/${property.id}/`, `/en/properties/${property.id}/`])];
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapRoutes.map((route) => `<url><loc>${baseUrl}${route}</loc></url>`).join('')}</urlset>\n`);

console.log(`Prerendered ${sitemapRoutes.length} public URLs and crawler files.`);
