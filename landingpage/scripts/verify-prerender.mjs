import fs from 'node:fs/promises';
import path from 'node:path';
const dist = path.join(process.cwd(), 'dist');
const read = (file) => fs.readFile(path.join(dist, file), 'utf8');
const robots = await read('robots.txt');
const sitemap = await read('sitemap.xml');
if (robots.includes('<!doctype html>') || !robots.includes('OAI-SearchBot') || !robots.includes('Sitemap: https://www.brokermikecr.com/sitemap.xml')) throw new Error('robots.txt is missing crawler rules');
if (sitemap.includes('<!doctype html>') || !sitemap.startsWith('<?xml') || !sitemap.includes('/propiedades/')) throw new Error('sitemap.xml is invalid or missing property URLs');
const detail = await read('propiedades/prop-158/index.html');
for (const expected of ['Lote de 311', 'Desamparados de Alajuela', '₡50,000,000', 'canonical']) if (!detail.includes(expected)) throw new Error(`detail page missing ${expected}`);
try { await read('propiedades/does-not-exist/index.html'); throw new Error('unknown property was generated'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
console.log('Prerender verification passed.');
