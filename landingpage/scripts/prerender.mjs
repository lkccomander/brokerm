import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const catalogPath = path.join(root, 'public', 'assets', 'property-catalog.json');
const baseUrl = 'https://www.brokermikecr.com';
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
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
];

const localized = (property, language) => ({
  title: language === 'en' ? property.translations?.en?.title ?? property.title : property.title,
  location: language === 'en' ? property.translations?.en?.location ?? property.location : property.location,
  price: language === 'en' ? property.translations?.en?.priceLabel ?? property.priceLabel : property.priceLabel,
  details: language === 'en' ? property.translations?.en?.details ?? property.details : property.details,
});

const propertyLinks = (language) => catalog.catalogProperties.map((property) => {
  const item = localized(property, language);
  const url = language === 'en' ? `/en/properties/${property.id}` : `/propiedades/${property.id}`;
  return `<li><a href="${url}">${escapeHtml(item.title)} — ${escapeHtml(item.location)}</a></li>`;
}).join('');

const propertyBody = (property, language) => {
  const item = localized(property, language);
  const url = language === 'en' ? `/en/properties/${property.id}` : `/propiedades/${property.id}`;
  const status = property.status === 'rentada' ? (language === 'en' ? 'Rented' : 'Rentada') : property.status === 'vendida' ? (language === 'en' ? 'Sold' : 'Vendida') : (language === 'en' ? 'Available' : 'Disponible');
  const details = (item.details ?? []).map((detail) => `<li>${escapeHtml(detail)}</li>`).join('');
  return `<main><nav aria-label="Breadcrumb"><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</a> / ${escapeHtml(item.title)}</nav><article><h1>${escapeHtml(item.title)}</h1><p>${escapeHtml(item.location)}</p><p>${escapeHtml(status)}</p><p>${escapeHtml(item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio'))}</p><p>${property.beds > 0 ? `${property.beds} ${language === 'en' ? 'bedrooms' : 'habitaciones'}` : ''}${property.beds > 0 && property.baths > 0 ? ' · ' : ''}${property.baths > 0 ? `${property.baths} ${language === 'en' ? 'bathrooms' : 'baños'}` : ''}</p><ul>${details}</ul>${property.contactPhone ? `<p>${escapeHtml(property.contactPhone)}</p>` : ''}<a href="${language === 'en' ? '/en' : '/'}?propiedad=${encodeURIComponent(property.id)}&origen=detalle#contacto">${language === 'en' ? 'Ask about this property' : 'Consultar por esta propiedad'}</a><img src="${escapeHtml(property.image)}" alt="${escapeHtml(item.title)}"></article></main>`;
};

const pageBody = (route, language) => route.includes('catalog') ? `<main><h1>${language === 'en' ? 'Property catalog' : 'Catálogo de propiedades'}</h1><p>${language === 'en' ? 'Browse published property opportunities.' : 'Consulta las propiedades publicadas.'}</p><ul>${propertyLinks(language)}</ul></main>` : `<main><h1>Broker Mike</h1><p>${language === 'en' ? 'Real estate advisory and property opportunities in Costa Rica.' : 'Asesoría inmobiliaria y oportunidades de propiedad en Costa Rica.'}</p><p><a href="${language === 'en' ? '/en/catalog' : '/catalogo'}">${language === 'en' ? 'Browse properties' : 'Ver propiedades'}</a></p></main>`;

const render = (route, title, description, language, body) => template
  .replace(/<html lang="[^"]+">/, `<html lang="${language}">`)
  .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${baseUrl}${route}">`)
  .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

for (const [route, title, description, language] of publicPages) {
  const output = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.slice(1), 'index.html');
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, render(route, title, description, language, pageBody(route, language)));
}

for (const property of catalog.catalogProperties) {
  for (const language of ['es', 'en']) {
    const route = language === 'en' ? `/en/properties/${property.id}` : `/propiedades/${property.id}`;
    const item = localized(property, language);
    const output = path.join(dist, route.slice(1), 'index.html');
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, render(route, `${item.title} | Broker Mike`, `${item.title} — ${item.location}. ${item.price ?? (language === 'en' ? 'Price on request' : 'Consultar precio')}.`, language, propertyBody(property, language)));
  }
}

await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
const sitemapRoutes = [...publicPages.map(([route]) => route), ...catalog.catalogProperties.flatMap((property) => [`/propiedades/${property.id}`, `/en/properties/${property.id}`])];
const lastmod = catalog.generatedAt ? `<lastmod>${escapeHtml(catalog.generatedAt.slice(0, 10))}</lastmod>` : '';
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapRoutes.map((route) => `<url><loc>${baseUrl}${route}</loc>${lastmod}</url>`).join('')}</urlset>\n`);

console.log(`Prerendered ${sitemapRoutes.length} public URLs and crawler files.`);
