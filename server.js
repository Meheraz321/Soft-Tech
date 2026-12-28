import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = fs.existsSync(path.join(__dirname, 'index.html')) ? __dirname : process.cwd();

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

// Collect all known product slugs from js/catalog-data.js so product URLs route to product.html
const productSlugs = new Set();
const categorySlugs = new Set();
try {
  const catalogSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'catalog-data.js'), 'utf8');
  const prodMatch = catalogSrc.match(/var ALL_PRODUCTS\s*=\s*(\[[\s\S]*?\]);\s*\n/);
  if (prodMatch) {
    for (const p of JSON.parse(prodMatch[1])) {
      if (p && p.slug) productSlugs.add(p.slug.toLowerCase());
    }
  }
  const catMatch = catalogSrc.match(/var CATEGORY_META\s*=\s*(\{[\s\S]*?\});\s*\n/);
  if (catMatch) {
    const meta = JSON.parse(catMatch[1]);
    for (const k of Object.keys(meta)) {
      categorySlugs.add(k.toLowerCase());
      for (const pill of (meta[k].pills || [])) {
        if (pill && pill.slug) categorySlugs.add(pill.slug.toLowerCase());
      }
    }
  }
  for (const c of categorySlugs) productSlugs.delete(c);
} catch (err) {
  console.warn('Could not preload product slugs:', err.message);
}

const INFO_PAGES = new Set([
  'about_us',
  'information/contact',
  'emi-terms',
  'privacy',
  'warranty-policy',
  'terms-and-conditions',
  'refund-policy',
  'star-point-policy',
  'online-delivery',
  'affiliate-program',
  'career',
  'blog',
  'complain',
  'tool/finder',
  'tool/btu_calculator'
]);

app.use(express.static(ROOT_DIR, { extensions: ['html'] }));

app.all('/api/ads', (_req, res) => {
  res.json([]);
});

app.get(['/', '/home'], (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.get('/information/offer', (req, res) => {
  res.redirect('/information/offer.html');
});

app.get(['/12-12-deal', '/12-12'], (req, res) => {
  res.redirect('/information/offer.html?offer=12-12');
});

app.get('/city-it-mega-fair-2026', (req, res) => {
  res.redirect('/information/offer.html?offer=city-it-mega-fair-2026');
});

app.get('/information/offer/info', (req, res) => {
  const id = req.query.offer_id ? '?offer_id=' + encodeURIComponent(String(req.query.offer_id)) : '';
  res.redirect('/information/offer.html' + id);
});

app.get('/winter-festival-laptop-deal', (req, res) => {
  res.redirect('/information/offer.html?offer=winter-festival-laptop-deal');
});

app.get('/tool/pc_builder', (req, res) => {
  res.redirect('/tool/pc_builder.html');
});

app.get('/account/login', (req, res) => {
  res.redirect('/account/login.html');
});

app.get('/account/register', (req, res) => {
  res.redirect('/account/register.html');
});

app.get(['/checkout/cart', '/checkout/checkout', '/checkout'], (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'checkout.html'));
});

app.get(['/product/compare', '/common/compare/index'], (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'compare.html'));
});

app.get(['/product/search', '/search'], (req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'category.html'));
});

app.get('*', (req, res) => {
  if (/\.(css|js|svg|png|jpe?g|webp|gif|woff2?|ttf|eot|ico|map)$/i.test(req.path)) {
    return res.status(404).end();
  }

  const cleanPath = req.path.replace(/^\/+|\/+$/g, '').toLowerCase();

  if (INFO_PAGES.has(cleanPath) || cleanPath.startsWith('service/') || cleanPath.startsWith('information/')) {
    return res.sendFile(path.join(ROOT_DIR, 'page.html'));
  }

  if (productSlugs.has(cleanPath)) {
    return res.sendFile(path.join(ROOT_DIR, 'product.html'));
  }

  return res.sendFile(path.join(ROOT_DIR, 'category.html'));
});

if (!process.env.VERCEL) {
  app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`);
  });
}

export default app;
