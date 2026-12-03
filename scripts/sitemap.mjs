// Génère public/sitemap.xml à partir des projets de src/data/seed.js (lancé avant chaque build).
// Les projets créés uniquement depuis l'admin n'y figurent pas : les ajouter à seed.js pour les référencer.
import { writeFileSync } from 'node:fs';
import { seedProjects } from '../src/data/seed.js';

const SITE = 'https://charbel-oke.vercel.app';
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...seedProjects.filter((p) => p.published).map((p) => `/projets/${p.slug}`)];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml : ${urls.length} adresses`);
