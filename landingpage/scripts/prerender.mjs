import fs from 'node:fs/promises';
import path from 'node:path';
import {
  selectHerediaApartmentRentals,
  selectHerediaTwoBedroomRentals,
  selectPublicProperties,
} from '../src/utils/catalogCollections.mjs';
import { getPropertyPriceDisplay } from '../src/utils/catalogPricing.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const catalogPath = path.join(root, 'public', 'assets', 'property-catalog.json');
const baseUrl = 'https://www.brokermikecr.com';
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
const publicProperties = selectPublicProperties(catalog.catalogProperties);
const herediaApartments = selectHerediaApartmentRentals(publicProperties);
const herediaTwoBedroomApartments = selectHerediaTwoBedroomRentals(publicProperties);
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const publicPages = [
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
  ['/alquiler/apartamentos/heredia/', 'Apartamentos en alquiler en Heredia | Broker Mike', 'Compare apartamentos disponibles en alquiler en Heredia, Costa Rica, con Broker Mike.', 'es'],
  ['/alquiler/apartamentos/heredia/2-habitaciones/', 'Apartamentos de 2 habitaciones en alquiler en Heredia | Broker Mike', 'Compare apartamentos disponibles de 2 habitaciones en alquiler en Heredia, Costa Rica, con Broker Mike.', 'es'],
  ['/en/rent/apartments/heredia/', 'Apartments for rent in Heredia | Broker Mike', 'Compare available apartments for rent in Heredia, Costa Rica, with Broker Mike.', 'en'],
  ['/en/rent/apartments/heredia/2-bedrooms/', 'Two-bedroom apartments for rent in Heredia | Broker Mike', 'Compare available two-bedroom apartments for rent in Heredia, Costa Rica, with Broker Mike.', 'en'],
];

const localized = (property, language) => ({
  title: language === 'en' ? property.translations?.en?.title ?? property.title : property.title,
  location: language === 'en' ? property.translations?.en?.location ?? property.location : property.location,
  price: getPropertyPriceDisplay(property, language === 'en'),
  details: language === 'en' ? property.translations?.en?.details ?? property.details : property.details,
});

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
  const collectionPath = `${language === 'en' ? '/en/catalog' : '/catalogo'}${collectionParams.toString() ? `?${collectionParams.toString()}` : ''}`;
  const locationLabel = property.location || (language === 'en' ? 'the catalog' : 'el catálogo');
  const collectionLabel = searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar'
    ? (language === 'en' ? `View more properties in ${locationLabel}` : `Ver más propiedades en ${locationLabel}`)
    : (language === 'en' ? 'View more properties in the catalog' : 'Ver más propiedades en el catálogo');
  const status = property.status === 'rentada' ? (language === 'en' ? 'Rented' : 'Rentada') : property.status === 'vendida' ? (language === 'en' ? 'Sold' : 'Vendida') : (language === 'en' ? 'Available' : 'Disponible');
  const details = (item.details ?? []).map((detail) => `<li>${escapeHtml(detail)}</li>`).join('');
  const collectionLink = collectionPath ? `<p><a href="${collectionPath}">${collectionLabel}</a></p>` : '';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Broker Mike', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: item.title, item: `${baseUrl}${url}` },
    ],
  };
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  return `<script type="application/ld+json" data-seo-jsonld="true">${serializedJsonLd}</script><main><nav aria-label="Breadcrumb"><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</a> / ${escapeHtml(item.title)}</nav>${collectionLink}<article><h1>${escapeHtml(item.title)}</h1><p>${escapeHtml(item.location)}</p><p>${escapeHtml(status)}</p><p>${escapeHtml(item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio'))}</p><p>${property.beds > 0 ? `${property.beds} ${language === 'en' ? 'bedrooms' : 'habitaciones'}` : ''}${property.beds > 0 && property.baths > 0 ? ' · ' : ''}${property.baths > 0 ? `${property.baths} ${language === 'en' ? 'bathrooms' : 'baños'}` : ''}</p><ul>${details}</ul>${property.contactPhone ? `<p>${escapeHtml(property.contactPhone)}</p>` : ''}<a href="${language === 'en' ? '/en' : '/'}?propiedad=${encodeURIComponent(property.id)}&origen=detalle#contacto">${language === 'en' ? 'Ask about this property' : 'Consultar por esta propiedad'}</a><img src="${escapeHtml(property.image)}" alt="${escapeHtml(item.title)}"></article></main>`;
};

const pageBody = (route, language) => route.includes('catalog') ? `<main><h1>${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</h1><p>${language === 'en' ? 'Browse published property opportunities.' : 'Consulta las propiedades publicadas.'}</p><ul>${propertyLinks(language)}</ul></main>` : `<main><h1>Broker Mike</h1><p>${language === 'en' ? 'Real estate advisory and property opportunities in Costa Rica.' : 'Asesoría inmobiliaria y oportunidades de propiedad en Costa Rica.'}</p><p><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Browse properties' : 'Ver propiedades'}</a></p></main>`;

const collectionLinks = (language) => `<section><h2>${language === 'en' ? 'Apartments for rent in Heredia' : 'Apartamentos en alquiler en Heredia'}</h2><p><a href="${language === 'en' ? '/en/rent/apartments/heredia/' : '/alquiler/apartamentos/heredia/'}">${language === 'en' ? 'All Heredia apartment rentals' : 'Todos los apartamentos en alquiler en Heredia'}</a></p><p><a href="${language === 'en' ? '/en/rent/apartments/heredia/2-bedrooms/' : '/alquiler/apartamentos/heredia/2-habitaciones/'}">${language === 'en' ? 'Two-bedroom apartments in Heredia' : 'Apartamentos de 2 habitaciones en Heredia'}</a></p></section>`;

const collectionBody = (route, language) => {
  const isTwoBedrooms = route.includes('/2-habitaciones/') || route.includes('/2-bedrooms/');
  const properties = isTwoBedrooms ? herediaTwoBedroomApartments : herediaApartments;
  const countText = language === 'en'
    ? `${properties.length} currently available ${isTwoBedrooms ? 'two-bedroom apartments' : 'apartments'} in Heredia.`
    : `${properties.length} ${isTwoBedrooms ? 'apartamentos disponibles de 2 habitaciones' : 'apartamentos disponibles'} en Heredia.`;
  const title = language === 'en'
    ? (isTwoBedrooms ? 'Two-bedroom apartments for rent in Heredia' : 'Apartments for rent in Heredia')
    : (isTwoBedrooms ? 'Apartamentos en alquiler en Heredia con 2 habitaciones' : 'Apartamentos en alquiler en Heredia');
  const alternate = isTwoBedrooms
    ? (language === 'en' ? '/alquiler/apartamentos/heredia/2-habitaciones/' : '/en/rent/apartments/heredia/2-bedrooms/')
    : (language === 'en' ? '/alquiler/apartamentos/heredia/' : '/en/rent/apartments/heredia/');
  const cards = properties.map((property) => {
    const item = localized(property, language);
    const propertyPath = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
    const beds = property.beds > 0 ? `${property.beds} ${language === 'en' ? 'bedrooms' : 'habitaciones'}` : '';
    const baths = property.baths > 0 ? `${property.baths} ${language === 'en' ? 'bathrooms' : 'baños'}` : '';
    const facts = [beds, baths].filter(Boolean).join(' · ');
    return `<li><article><h2><a href="${propertyPath}">${escapeHtml(item.title)}</a></h2><p>${escapeHtml(item.location)}</p>${facts ? `<p>${escapeHtml(facts)}</p>` : ''}<p>${escapeHtml(item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio'))}</p></article></li>`;
  }).join('');
  const crossLinkLabel = language === 'en'
    ? (isTwoBedrooms ? 'View all Heredia apartment rentals' : 'View two-bedroom apartments')
    : (isTwoBedrooms ? 'Ver todos los apartamentos en alquiler en Heredia' : 'Ver apartamentos de 2 habitaciones');
  return `<main><nav aria-label="Breadcrumb"><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</a> / ${language === 'en' ? 'Heredia rentals' : 'Alquileres en Heredia'}</nav><h1>${escapeHtml(title)}</h1><p>${escapeHtml(countText)}</p><p><a href="${alternate}">${crossLinkLabel}</a></p><ul>${cards}</ul>${collectionLinks(language)}</main>`;
};

const localizedPairs = [
  ['/alquiler/apartamentos/heredia/', '/en/rent/apartments/heredia/'],
  ['/alquiler/apartamentos/heredia/2-habitaciones/', '/en/rent/apartments/heredia/2-bedrooms/'],
];

const render = (route, title, description, language, body) => {
  const pair = localizedPairs.find((paths) => paths.includes(route));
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
  const isHerediaCollection = route.includes('/alquiler/apartamentos/heredia/') || route.includes('/en/rent/apartments/heredia/');
  const body = isHerediaCollection ? collectionBody(route, language) : pageBody(route, language);
  const linkedBody = route === '/' || route === '/en' || route.includes('catalog') || route.includes('site-map') || route.includes('mapa-del-sitio')
    ? body.replace('</main>', `${collectionLinks(language)}</main>`)
    : body;
  await fs.writeFile(output, render(route, title, description, language, linkedBody));
}

for (const property of publicProperties) {
  for (const language of ['es', 'en']) {
    const route = language === 'en' ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`;
    const item = localized(property, language);
    const output = path.join(dist, route.slice(1), 'index.html');
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, render(route, `${item.title} | Broker Mike`, `${item.title} — ${item.location}. ${item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio')}.`, language, propertyBody(property, language)));
  }
}

await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
const sitemapRoutes = [...publicPages.map(([route]) => route), ...publicProperties.flatMap((property) => [`/propiedades/${property.id}/`, `/en/properties/${property.id}/`])];
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapRoutes.map((route) => `<url><loc>${baseUrl}${route}</loc></url>`).join('')}</urlset>\n`);

console.log(`Prerendered ${sitemapRoutes.length} public URLs and crawler files.`);
