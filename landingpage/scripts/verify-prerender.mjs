import fs from 'node:fs/promises';
import path from 'node:path';
import {
  PUBLIC_COLLECTIONS,
  selectRegisteredCollection,
  selectPublicProperties,
} from '../src/utils/catalogCollections.mjs';
const dist = path.join(process.cwd(), 'dist');
const read = (file) => fs.readFile(path.join(dist, file), 'utf8');
const robots = await read('robots.txt');
const sitemap = await read('sitemap.xml');
if (robots.includes('<!doctype html>') || !robots.includes('OAI-SearchBot') || !robots.includes('Sitemap: https://www.brokermikecr.com/sitemap.xml')) throw new Error('robots.txt is missing crawler rules');
if (sitemap.includes('<!doctype html>') || !sitemap.startsWith('<?xml') || !sitemap.includes('/propiedades/')) throw new Error('sitemap.xml is invalid or missing property URLs');
if (sitemap.includes('<lastmod>')) throw new Error('sitemap.xml must omit lastmod until reliable per-URL modification dates are available');
if (sitemap.includes('https://www.brokermikecr.com/propiedades/</loc>') || sitemap.includes('https://www.brokermikecr.com/en/properties/</loc>')) throw new Error('form-only inquiry routes must not be included in sitemap.xml');
const inquiryPage = await read('propiedades/index.html');
const inquiryEnglishPage = await read('en/properties/index.html');
if (!inquiryPage.includes('<h1>Consulta privada de propiedades</h1>') || !inquiryPage.includes('https://www.brokermikecr.com/propiedades/')) throw new Error('Spanish inquiry page is missing its heading or canonical URL');
if (!inquiryEnglishPage.includes('<h1>Private property consultation</h1>') || !inquiryEnglishPage.includes('https://www.brokermikecr.com/en/properties/')) throw new Error('English inquiry page is missing its heading or canonical URL');
const detail = await read('propiedades/prop-158/index.html');
for (const expected of ['Lote de 311', 'Desamparados de Alajuela', '₡50,000,000', 'canonical']) if (!detail.includes(expected)) throw new Error(`detail page missing ${expected}`);
const breadcrumbScript = detail.match(/<script type="application\/ld\+json" data-seo-jsonld="true">([\s\S]*?)<\/script>/);
if (!breadcrumbScript) throw new Error('detail page is missing prerendered BreadcrumbList JSON-LD');
const detailJsonLd = JSON.parse(breadcrumbScript[1]);
const breadcrumbData = detailJsonLd['@graph']?.find((item) => item['@type'] === 'BreadcrumbList');
const listingData = detailJsonLd['@graph']?.find((item) => item['@type'] === 'RealEstateListing');
if (detailJsonLd['@context'] !== 'https://schema.org' || breadcrumbData?.itemListElement?.[1]?.item !== 'https://www.brokermikecr.com/propiedades/prop-158/' || listingData?.url !== 'https://www.brokermikecr.com/propiedades/prop-158/') throw new Error('detail page JSON-LD does not match its canonical URL');
if (!detail.includes('hreflang="en"') || !detail.includes('https://www.brokermikecr.com/en/properties/prop-158/')) throw new Error('detail page is missing its English alternate URL');
if (!detail.includes('href="/catalogo?tipo=venta&ubicacion=alajuela"')) throw new Error('property detail page is missing its global category/location collection link');
const herediaDetail = await read('propiedades/prop-173/index.html');
if (!herediaDetail.includes('href="/alquiler/apartamentos/heredia/"')) throw new Error('Heredia detail page is missing its registered collection link');
const herediaEnglishDetail = await read('en/properties/prop-173/index.html');
if (!herediaEnglishDetail.includes('href="/en/rent/apartments/heredia/"')) throw new Error('English Heredia detail page is missing its registered collection link');
const twoBedroomDetail = await read('propiedades/prop-19/index.html');
if (!twoBedroomDetail.includes('href="/alquiler/apartamentos/heredia/2-habitaciones/"')) throw new Error('Two-bedroom detail page is missing its most specific registered collection link');
const crcPriceDetail = await read('propiedades/prop-1/index.html');
if (!crcPriceDetail.includes('₡500 000 / mes') || crcPriceDetail.includes('Consultar precio / mes')) throw new Error('explicit CRC price was not preserved in the prerendered property page');
try { await read('propiedades/does-not-exist/index.html'); throw new Error('unknown property was generated'); } catch (error) { if (error.code !== 'ENOENT') throw error; }

const catalog = JSON.parse(await fs.readFile(path.join(process.cwd(), 'public/assets/property-catalog.json'), 'utf8'));
const publicProperties = selectPublicProperties(catalog.catalogProperties);
const expectedCollections = PUBLIC_COLLECTIONS.flatMap((collection) => ['es', 'en'].map((language) => {
  const route = collection.routes[language];
  const alternateLanguage = language === 'en' ? 'es' : 'en';
  return {
    file: `${route.slice(1)}index.html`,
    expected: selectRegisteredCollection(publicProperties, collection.id),
    canonical: `https://www.brokermikecr.com${route}`,
    alternate: `https://www.brokermikecr.com${collection.routes[alternateLanguage]}`,
  };
}));

for (const collection of expectedCollections) {
  const html = await read(collection.file);
  const generatedIds = [...html.matchAll(/href="\/(?:en\/properties|propiedades)\/([^/]+)\//g)].map((match) => match[1]);
  const expectedIds = collection.expected.map((property) => property.id);
  if (!html.includes(collection.canonical)) throw new Error(`${collection.file} is missing its canonical URL`);
  if (!html.includes(collection.alternate)) throw new Error(`${collection.file} is missing its alternate language URL`);
  if (JSON.stringify(generatedIds) !== JSON.stringify(expectedIds)) throw new Error(`${collection.file} contains an incorrect listing set`);
}

console.log('Prerender verification passed.');
