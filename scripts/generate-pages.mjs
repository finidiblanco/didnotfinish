#!/usr/bin/env node
// =================================================================
// GENERADOR DE PÁGINAS DE DIDNOTFINISH
//
//   node scripts/generate-pages.mjs
//
// Sin dependencias (solo Node 18+). Lee:
//   index.html          -> tablas de récords y calendario (siguen editándose ahí)
//   news-data.js        -> crónicas, previas y noticias
//   galeria-data.js     -> álbumes
//   resultados-data.js  -> competiciones (qué crónica/álbum tiene cada una)
//   fichas-data.js      -> atletas y clubes con ficha
// y escribe páginas HTML estáticas con su propia dirección (buenas para Google):
//   /records/  /calendario/  /resultados/  /resultados/<slug>/
//   /atletas/  /atletas/<slug>/  /clubes/  /clubes/<slug>/
//   /sitemap.xml  /robots.txt  /fichas.json
// Vuelve a ejecutarlo cada vez que publiques una crónica o cambies datos.
// =================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://didnotfinish.netlify.app';
const SITE_NAME = 'DIDNOTFINISH';
const load = rel => import(pathToFileURL(path.join(ROOT, rel)).href);

const { ALL_NEWS, getSlug, plainText } = await load('news-data.js');
const { GALERIA } = await load('galeria-data.js');
const { COMPETICIONES } = await load('resultados-data.js');
const { ATLETAS, CLUBES } = await load('fichas-data.js');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// ---------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const isoParts = iso => iso.split('-').map(Number);
const fechaCorta = iso => { const [y, m, d] = isoParts(iso); return `${d} ${MES_CORTO[m - 1]} ${y}`; };
const fechaLarga = iso => { const [y, m, d] = isoParts(iso); return `${d} de ${MES_LARGO[m - 1]} de ${y}`; };
const newsIso = date => {
  const m = /(\d{1,2})\s+([a-záéíóú]{3})[a-z]*\s+(\d{4})/i.exec(date || '');
  if (!m) return null;
  const mi = MES_CORTO.indexOf(m[2].toLowerCase());
  return mi < 0 ? null : `${m[3]}-${String(mi + 1).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
};
const write = (rel, content) => {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
const rmDir = rel => fs.rmSync(path.join(ROOT, rel), { recursive: true, force: true });
const GENERATED = '<!-- Página generada por scripts/generate-pages.mjs · no editar a mano: edita los datos y vuelve a ejecutar el script -->';
const ABS = p => SITE + p;

// Categorías de base: nunca se citan en las fichas ni en los resúmenes.
const MINOR_RE = /\bsub[-\s]?(?:12|14|16|18)\b|nacid[oa]s?\s+en\s+20(?:0[89]|1\d)/i;

// ---------------------------------------------------------------
// Datos derivados de las noticias
// ---------------------------------------------------------------
const docs = ALL_NEWS.map((n, order) => {
  const slug = getSlug(n);
  const iso = newsIso(n.date);
  const sentences = [];
  const tables = [];
  const images = [];
  const addText = (html, heading) => {
    const t = plainText(html);
    if (!t) return;
    t.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«“"(])/u).forEach(s => sentences.push({ text: s.trim(), heading: heading || '' }));
  };
  addText(n.body);
  for (const s of n.sections || []) {
    (s.paragraphs || []).forEach(p => addText(p, s.heading));
    (s.list || []).forEach(p => addText(p, s.heading));
    (s.after || []).forEach(p => addText(p, s.heading));
    for (const t of s.tables || []) tables.push({ caption: plainText(t.caption), headers: t.headers.map(plainText), rows: t.rows.map(r => r.map(plainText)), heading: s.heading || '' });
    if (s.image) images.push({ src: s.image, alt: s.imageAlt || '', caption: plainText(s.imageCaption || ''), heading: s.heading || '' });
  }
  if (n.image) images.push({ src: n.image, alt: n.imageAlt || '', caption: plainText(n.imageCaption || ''), heading: '' });
  return { n, order, slug, iso, url: `/noticias/${slug}`, title: plainText(n.title), sentences, tables, images };
}).filter(d => d.iso);
docs.sort((a, b) => (b.iso.localeCompare(a.iso)) || a.order - b.order);
const docBySlug = Object.fromEntries(docs.map(d => [d.slug, d]));

// ---------------------------------------------------------------
// Récords (se leen de index.html, que sigue siendo la fuente)
// ---------------------------------------------------------------
const REC_LABEL = { 'rec-al-h': 'Aire libre · hombres', 'rec-al-m': 'Aire libre · mujeres', 'rec-pc-h': 'Pista cubierta · hombres', 'rec-pc-m': 'Pista cubierta · mujeres' };
const recOpen = '<div class="subpanel" id="panel-records-and">';
const recStart = indexHtml.indexOf(recOpen);
const recEnd = indexHtml.indexOf('<div class="subpanel active" id="panel-news-and">');
if (recStart < 0 || recEnd < 0) throw new Error('No encuentro el panel de récords en index.html');
const recHtml = indexHtml.slice(recStart + recOpen.length, recEnd).trim().replace(/<\/div>\s*$/, '').trim();
const recordRows = [];
{
  const groupRe = /<div class="rec-group[^"]*" id="(rec-[a-z-]+)">([\s\S]*?)(?=<div class="rec-group|<p class="board-foot">|$)/g;
  let g;
  while ((g = groupRe.exec(recHtml))) {
    const rowRe = /<tr[^>]*>\s*<td class="event">([\s\S]*?)<\/td>\s*<td class="mark">([\s\S]*?)<\/td>\s*<td class="who">([\s\S]*?)<\/td>\s*<td class="meta">([\s\S]*?)<\/td>/g;
    let r;
    while ((r = rowRe.exec(g[2]))) {
      const club = (/<span class="club">([\s\S]*?)<\/span>/.exec(r[3]) || [])[1] || '';
      const name = plainText(r[3].replace(/<span class="club">[\s\S]*?<\/span>/, ''));
      recordRows.push({ group: g[1], label: REC_LABEL[g[1]] || g[1], event: plainText(r[1]), mark: plainText(r[2]), name, club: plainText(club), meta: plainText(r[4]) });
    }
  }
}

// ---------------------------------------------------------------
// Fichas: coincidencias de cada atleta o club en lo ya publicado
// ---------------------------------------------------------------
const matcher = e => {
  const parts = e.aliases.map(escRe);
  if (e.regex) parts.push(e.regex);
  return new RegExp(parts.join('|'), 'u');
};
const excerpt = (text, idx) => {
  if (text.length <= 380) return text;
  let a = Math.max(0, idx - 170), b = Math.min(text.length, idx + 210);
  if (a > 0) a = text.indexOf(' ', a) + 1 || a;
  if (b < text.length) { const sp = text.lastIndexOf(' ', b); b = sp > idx ? sp : b; }
  return (a > 0 ? '… ' : '') + text.slice(a, b).trim() + (b < text.length ? ' …' : '');
};
const hl = (text, re) => {
  const g = new RegExp(re.source, 'gu');
  let out = '', last = 0, m;
  while ((m = g.exec(text))) {
    if (!m[0]) { g.lastIndex++; continue; }
    out += esc(text.slice(last, m.index)) + `<strong>${esc(m[0])}</strong>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
};

function buildEntity(e, kind) {
  const re = matcher(e);
  const mentions = [];            // frases
  const tableHits = new Map();    // doc|caption -> { doc, caption, headers, rows }
  const figures = [...(e.fotos || []).map(f => ({ src: f.src, alt: f.alt || e.name, caption: '', album: f.album }))];
  const sentenceKeys = new Set();
  const docsSeen = new Set();
  for (const d of docs) {
    let perDoc = 0;
    for (const s of d.sentences) {
      const m = re.exec(s.text);
      if (!m || MINOR_RE.test(s.text) || MINOR_RE.test(s.heading)) continue;
      sentenceKeys.add(d.slug + '|' + s.text);
      docsSeen.add(d.slug);
      if (perDoc < 4 && mentions.length < 14) { mentions.push({ d, html: hl(excerpt(s.text, m.index), re) }); perDoc++; }
    }
    for (const t of d.tables) {
      if (MINOR_RE.test(t.caption) || MINOR_RE.test(t.heading)) continue;
      for (const row of t.rows) {
        const line = row.join(' · ');
        if (!re.test(line) || MINOR_RE.test(line)) continue;
        docsSeen.add(d.slug);
        const k = d.slug + '|' + t.caption + '|' + t.headers.join();
        if (!tableHits.has(k)) tableHits.set(k, { d, caption: t.caption, headers: t.headers, rows: [] });
        const h = tableHits.get(k);
        if (h.rows.length < 8) h.rows.push(row);
      }
    }
    for (const im of d.images) {
      const txt = `${im.alt} ${im.caption}`;
      if (re.test(txt) && !MINOR_RE.test(txt)) { docsSeen.add(d.slug); figures.push({ ...im, d }); }
    }
  }
  const records = recordRows.filter(r => re.test(kind === 'club' ? `${r.name} ${r.club}` : r.name));
  const comps = COMPETICIONES.filter(c => [c.cronica, ...(c.extra || []), c.previa].filter(Boolean).some(s => docsSeen.has(s)));
  const empty = !mentions.length && !tableHits.size && !records.length && !figures.length;
  return { ...e, kind, re, mentions, tables: [...tableHits.values()], figures, records, comps, sentenceKeys, docCount: docsSeen.size, empty };
}
const atletas = ATLETAS.map(e => buildEntity(e, 'atleta'));
const clubes = CLUBES.map(e => buildEntity(e, 'club'));
for (const e of [...atletas, ...clubes]) if (e.empty) console.warn(`  · sin datos, no se crea la ficha de ${e.name}`);
const fichasAtletas = atletas.filter(e => !e.empty);
const fichasClubes = clubes.filter(e => !e.empty);
const entityUrl = e => `/${e.kind === 'club' ? 'clubes' : 'atletas'}/${e.slug}/`;

// Relación atleta <-> club: aparecen juntos en la misma frase o en el mismo récord
const together = (a, c) => {
  for (const k of a.sentenceKeys) if (c.sentenceKeys.has(k)) return true;
  return a.records.some(r => c.re.test(r.club));
};
for (const a of fichasAtletas) a.related = fichasClubes.filter(c => together(a, c));
for (const c of fichasClubes) c.related = fichasAtletas.filter(a => together(a, c));

// ---------------------------------------------------------------
// Plantilla común
// ---------------------------------------------------------------
const NAV = [
  ['/#noticias', 'NOTICIAS', ''],
  ['/#andalucia', 'ATLETISMO ANDALUZ', ''],
  ['/records/', 'RÉCORDS', 'records'],
  ['/calendario/', 'CALENDARIO', 'calendario'],
  ['/resultados/', 'RESULTADOS', 'resultados'],
  ['/atletas/', 'ATLETAS', 'atletas'],
  ['/galeria', 'GALERÍA', 'galeria'],
];
const navLinks = active => NAV.map(([h, t, k]) => `<a href="${h}"${k && k === active ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('\n      ');
const COMMON_JS = `
(function(){
  var el=document.getElementById('navTime');
  if(el){var s=Date.now(),p=function(n){return String(n).padStart(2,'0')};
    (function t(){var e=Date.now()-s;el.textContent=p(Math.floor(e/3600000))+':'+p(Math.floor(e%3600000/60000))+':'+p(Math.floor(e%60000/1000))+'.'+p(Math.floor(e%1000/100)*10);requestAnimationFrame(t)})();}
  var b=document.getElementById('menuToggle'),m=document.getElementById('mobileMenu');
  if(b&&m)b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')});
})();`;

function layout({ path: p, title, description, active, body, og, ld = [], script = '', type = 'website' }) {
  const full = title === SITE_NAME ? title : `${title} — ${SITE_NAME}`;
  const image = ABS(og || '/images/portada.jpg');
  const ldTags = ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
${GENERATED}
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${ABS(p)}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${ABS(p)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/images/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Work+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
${ldTags}
</head>
<body>
<header class="nav">
  <div class="nav-inner">
    <a href="/" class="brand"><img class="logo" src="/images/logo.png" alt="" width="30" height="30"><span>DIDNOTFINISH</span></a>
    <nav class="links" aria-label="Principal">
      ${navLinks(active)}
    </nav>
    <div class="nav-clock"><span class="dot"></span><span id="navTime">00:00:00.00</span></div>
    <button class="menu-toggle" id="menuToggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobileMenu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
  </div>
  <nav class="mobile-menu" id="mobileMenu" aria-label="Menú móvil">
    ${navLinks(active)}
  </nav>
</header>
${body}
<footer>
  <div class="wrap footer-inner">
    <div>
      <a href="/" class="brand footer-brand"><img class="logo" src="/images/logo.png" alt="" width="38" height="38"><span>DIDNOTFINISH</span></a>
      <p>Un cuaderno independiente de atletismo. Récords, disciplinas y contexto, actualizado a mano.</p>
    </div>
    <div class="fcol">
      <h4>Explorar</h4>
      <a href="/#noticias">Noticias</a>
      <a href="/records/">Récords de Andalucía</a>
      <a href="/calendario/">Calendario</a>
      <a href="/resultados/">Resultados</a>
      <a href="/atletas/">Atletas</a>
      <a href="/clubes/">Clubes</a>
      <a href="/galeria">Galería</a>
    </div>
  </div>
</footer>
<script>${COMMON_JS}${script ? '\n' + script : ''}</script>
<script data-goatcounter="https://didnotfinish.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
`;
}
const pageHead = ({ crumbs, tag, h1, lead }) => `
<div class="page-head">
  <div class="wrap">
    <nav class="crumbs" aria-label="Migas de pan">${crumbs.map(([h, t]) => (h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`)).join(' / ')}</nav>
    <span class="tag">${esc(tag)}</span>
    <h1>${esc(h1)}</h1>
    ${lead ? `<p>${lead}</p>` : ''}
  </div>
</div>`;
const breadcrumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([p, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ABS(p) })) });
const btn = (href, text, solid) => `<a class="btn${solid ? ' solid' : ''}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;
const table = (headers, rows, cls = 'news-table', caption = '') => `
<div class="news-table-wrap"><table class="${cls}">
  ${caption ? `<caption>${esc(caption)}</caption>` : ''}
  <thead><tr>${headers.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;

// Álbumes públicos disponibles
const albumPublic = galeria => { const g = GALERIA.find(x => x.albumUrl === galeria); return !!g && g.acceso !== 'privado'; };
const compThumb = c => { const g = GALERIA.find(x => x.albumUrl && x.albumUrl === c.galeria); return g && g.thumb ? g.thumb : null; };

// ---------------------------------------------------------------
// /records/
// ---------------------------------------------------------------
function buildRecords() {
  const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], [null, 'Récords']], tag: 'Atletismo andaluz', h1: 'Récords de Andalucía absolutos', lead: 'Las mejores marcas de la historia del atletismo andaluz, al aire libre y en pista cubierta (short track), en hombres y mujeres. Busca por prueba, atleta o club.' })}
<section class="andalucia"><div class="wrap">
  <div id="recPage">
    <label class="sr-only" for="recSearch">Buscar prueba, atleta o club</label>
    <input class="rec-search" id="recSearch" type="search" placeholder="Buscar: 100 m, Peláez, Trops…" autocomplete="off">
    ${recHtml}
  </div>
</div></section>
</main>`;
  const script = `
(function(){
  var root=document.getElementById('recPage'),btns=root.querySelectorAll('.rec-filter-btn'),groups=root.querySelectorAll('.rec-group'),q=document.getElementById('recSearch');
  function show(id){btns.forEach(function(b){var on=b.dataset.rec===id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)});groups.forEach(function(g){g.classList.toggle('active',g.id===id)})}
  btns.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.rec);history.replaceState(null,'','#'+b.dataset.rec)})});
  var h=location.hash.slice(1);if(h&&document.getElementById(h)&&/^rec-/.test(h))show(h);
  function norm(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()}
  q.addEventListener('input',function(){
    var t=norm(q.value.trim());
    root.classList.toggle('searching',!!t);
    groups.forEach(function(g){
      var any=false;
      g.querySelectorAll('tbody tr').forEach(function(tr){var ok=!t||norm(tr.textContent).indexOf(t)>-1;tr.hidden=!ok;if(ok)any=true});
      g.style.display=t?(any?'block':'none'):'';
    });
  });
})();`;
  write('records/index.html', layout({
    path: '/records/', title: 'Récords de Andalucía de atletismo', active: 'records', body, script,
    description: 'Récords de Andalucía absolutos de atletismo al aire libre y en pista cubierta (short track), hombres y mujeres: marca, atleta, club, lugar y fecha.',
    ld: [breadcrumbLd([['/', 'Inicio'], ['/records/', 'Récords']])],
  }));
}

// ---------------------------------------------------------------
// /calendario/
// ---------------------------------------------------------------
function buildCalendario() {
  const sStart = indexHtml.indexOf('<section class="calendario" id="calendario">');
  const sEnd = indexHtml.indexOf('<section class="manifesto"');
  if (sStart < 0 || sEnd < 0) throw new Error('No encuentro el calendario en index.html');
  const sec = indexHtml.slice(sStart, sEnd);
  let inner = sec.slice(sec.indexOf('<div class="cal-intro">')).replace(/<\/div>\s*<\/section>\s*$/, '').trim();
  const events = [];
  inner = inner.replace(/<li class="race"[^>]*data-date="([^"]+)"[\s\S]*?<\/li>/g, (li, date) => {
    const name = plainText((/<h3>([\s\S]*?)<\/h3>/.exec(li) || [])[1]);
    const place = plainText((/<span class="place">([\s\S]*?)<\/span>/.exec(li) || [])[1]);
    events.push({ '@context': 'https://schema.org', '@type': 'SportsEvent', name, startDate: date, ...(/data-end="([^"]+)"/.test(li) && { endDate: /data-end="([^"]+)"/.exec(li)[1] }), location: { '@type': 'Place', name: place, address: place }, url: ABS('/calendario/') });
    const comp = COMPETICIONES.find(c => c.date === date);
    if (!comp) return li;
    const links = [];
    if (comp.cronica && docBySlug[comp.cronica]) links.push(`<a href="/resultados/${comp.slug}/">Resultados</a>`, `<a href="/noticias/${comp.cronica}">Crónica</a>`);
    else if (comp.previa && docBySlug[comp.previa]) links.push(`<a href="/noticias/${comp.previa}">Previa</a>`);
    if (comp.galeria && albumPublic(comp.galeria)) links.push(`<a href="${comp.galeria}">Fotos</a>`);
    if (comp.albumExterno) links.push(`<a href="${esc(comp.albumExterno)}" target="_blank" rel="noopener">Fotos</a>`);
    if (!links.length) return li;
    return li.replace(/(\s*<\/div>\s*)(<div class="race-count">)/, `\n            <div class="cal-links">${links.join('')}</div>$1$2`);
  });
  const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], [null, 'Calendario']], tag: 'Agenda de carreras', h1: 'Calendario de pruebas', lead: 'Las pruebas de atletismo, cross y trail que cubre DIDNOTFINISH. Cada cita ya disputada enlaza con sus resultados, su crónica y su álbum de fotos.' })}
<section class="calendario"><div class="wrap">
${inner}
</div></section>
</main>`;
  const script = `
(function(){
  var today=new Date();today.setHours(0,0,0,0);var nextMarked=false;
  document.querySelectorAll('.race[data-date]').forEach(function(el){
    var d=new Date(el.dataset.date+'T00:00:00'),diff=Math.round((d-today)/86400000),end=new Date((el.dataset.end||el.dataset.date)+'T00:00:00'),n=el.querySelector('.race-count .n'),l=el.querySelector('.race-count .l');
    if(end<today){el.classList.add('done');n.textContent='FIN';l.textContent='disputada';return}
    if(diff<=0){n.textContent='HOY';l.textContent='en carrera'}
    else if(diff===1){n.textContent='1';l.textContent='día'}
    else{n.textContent=diff;l.textContent='días'}
    if(!nextMarked){el.classList.add('next');nextMarked=true}
  });
})();`;
  write('calendario/index.html', layout({
    path: '/calendario/', title: 'Calendario de atletismo, cross y trail', active: 'calendario', body, script,
    description: 'Calendario de pruebas de atletismo andaluz, cross y trail cubiertas por DIDNOTFINISH, con enlaces a resultados, crónicas y fotos de cada cita.',
    ld: [breadcrumbLd([['/', 'Inicio'], ['/calendario/', 'Calendario']]), ...events],
  }));
}

// ---------------------------------------------------------------
// /resultados/ y /resultados/<slug>/
// ---------------------------------------------------------------
const compsSorted = [...COMPETICIONES].sort((a, b) => b.date.localeCompare(a.date));
const compDocs = c => [c.cronica, ...(c.extra || [])].map(s => docBySlug[s]).filter(Boolean);
const compEntities = c => {
  const slugs = new Set([c.cronica, ...(c.extra || [])].filter(Boolean));
  const has = e => docs.some(d => slugs.has(d.slug) && (d.sentences.some(s => e.re.test(s.text) && !MINOR_RE.test(s.text)) || d.tables.some(t => !MINOR_RE.test(t.caption) && t.rows.some(r => e.re.test(r.join(' · '))))));
  return { clubes: fichasClubes.filter(has), atletas: fichasAtletas.filter(has) };
};
const chips = list => `<ul class="chips">${list.map(e => `<li><a href="${entityUrl(e)}">${esc(e.name)}</a></li>`).join('')}</ul>`;
const compLinks = (c, solid = true) => {
  const out = [];
  if (c.cronica && docBySlug[c.cronica]) out.push(btn(`/noticias/${c.cronica}`, 'Crónica completa', solid));
  for (const s of c.extra || []) if (docBySlug[s]) out.push(btn(`/noticias/${s}`, 'Balance andaluz'));
  if (c.previa && docBySlug[c.previa]) out.push(btn(`/noticias/${c.previa}`, 'Previa'));
  if (c.galeria && albumPublic(c.galeria)) out.push(btn(c.galeria, 'Álbum de fotos'));
  if (c.albumExterno) out.push(btn(c.albumExterno, 'Álbum de fotos'));
  if (c.actas) out.push(btn(c.actas, 'Actas oficiales (PDF)'));
  return out.join('');
};
const compSummary = c => { const d = docBySlug[c.cronica]; return d ? plainText(d.n.subtitle || d.n.body) : ''; };

function buildResultados() {
  rmDir('resultados');
  let lastMonth = '';
  let list = '';
  for (const c of compsSorted) {
    const [y, m] = isoParts(c.date);
    const key = `${y}-${m}`;
    if (key !== lastMonth) {
      if (lastMonth) list += '</ol>';
      list += `<h2 style="margin-top:${lastMonth ? 40 : 0}px">${MES_LARGO[m - 1][0].toUpperCase() + MES_LARGO[m - 1].slice(1)} ${y}</h2><ol class="comp-list">`;
      lastMonth = key;
    }
    const sum = compSummary(c);
    const ent = compEntities(c);
    list += `
<li class="comp">
  <div class="comp-date">${fechaCorta(c.date)}</div>
  <div>
    <span class="kind${c.andaluz ? ' andaluz' : ''}">${esc(c.kind)}</span>
    <h3>${c.cronica ? `<a href="/resultados/${c.slug}/">${esc(c.name)}</a>` : esc(c.name)}</h3>
    <div class="place">${esc(c.place)}</div>
    ${sum ? `<p class="sub">${esc(sum)}</p>` : ''}
    ${ent.clubes.length ? `<span class="chips-label">Clubes andaluces citados</span>${chips(ent.clubes)}` : ''}
    <div class="btnrow">${c.cronica ? btn(`/resultados/${c.slug}/`, 'Ver resultados', true) : ''}${compLinks(c, false)}</div>
  </div>
</li>`;
  }
  list += '</ol>';
  const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], [null, 'Resultados']], tag: 'Archivo', h1: 'Resultados por competición', lead: 'Todas las pruebas cubiertas por DIDNOTFINISH, de la más reciente a la más antigua: clasificaciones, crónica, previa y álbum de fotos de cada una.' })}
<section><div class="wrap page-wrap">
${list}
</div></section>
</main>`;
  write('resultados/index.html', layout({
    path: '/resultados/', title: 'Resultados de atletismo, cross y trail', active: 'resultados', body,
    description: 'Archivo de resultados de las competiciones de atletismo andaluz, cross y trail cubiertas por DIDNOTFINISH: clasificaciones, crónicas, previas y fotos.',
    ld: [breadcrumbLd([['/', 'Inicio'], ['/resultados/', 'Resultados']])],
  }));

  compsSorted.forEach((c, i) => {
    if (!c.cronica || !docBySlug[c.cronica]) return;
    const d = docBySlug[c.cronica];
    const sum = compSummary(c);
    const blocks = [];
    for (const s of d.n.sections || []) {
      if (!s.heading) continue;
      const hasTables = (s.tables || []).length > 0;
      let html = '';
      if (hasTables) {
        html = (s.tables || []).map(t => `<div class="news-table-wrap"><table class="news-table">${t.caption ? `<caption>${t.caption}</caption>` : ''}<thead><tr>${t.headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
      } else {
        const first = plainText((s.paragraphs || [])[0] || (s.list || [])[0] || '');
        if (first) html = `<p style="max-width:760px;line-height:1.65">${esc(first.length > 260 ? first.slice(0, first.lastIndexOf(' ', 257)) + '…' : first)}</p>`;
      }
      if (html) blocks.push(`<div class="res-block"><h3>${s.heading}</h3>${html}</div>`);
    }
    const ent = compEntities(c);
    const prev = compsSorted[i + 1] && compsSorted[i + 1].cronica ? compsSorted[i + 1] : null;
    const next = compsSorted[i - 1] && compsSorted[i - 1].cronica ? compsSorted[i - 1] : null;
    const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], ['/resultados/', 'Resultados'], [null, c.name]], tag: `${c.kind} · ${fechaLarga(c.date)}`, h1: c.name, lead: `${esc(c.place)}${sum ? ' · ' + esc(sum) : ''}` })}
<section><div class="wrap page-wrap">
  <div class="btnrow" style="margin:0 0 30px">${compLinks(c)}</div>
  ${blocks.length ? `<h2>Resultados y titulares</h2>${blocks.join('')}` : ''}
  <p class="table-note">Datos tomados de la <a href="/noticias/${c.cronica}">crónica de DIDNOTFINISH</a>, a partir de las clasificaciones oficiales. Si encuentras un error, escríbenos por Instagram (@Finidiblanco).</p>
</div></section>
${ent.clubes.length || ent.atletas.length ? `<section><div class="wrap page-wrap">
  <h2>Quién aparece</h2>
  ${ent.clubes.length ? `<span class="chips-label">Clubes</span>${chips(ent.clubes)}` : ''}
  ${ent.atletas.length ? `<span class="chips-label">Atletas</span>${chips(ent.atletas)}` : ''}
</div></section>` : ''}
${prev || next ? `<section><div class="wrap page-wrap"><div class="btnrow" style="margin:0">
  ${prev ? btn(`/resultados/${prev.slug}/`, `← ${prev.name}`) : ''}${next ? btn(`/resultados/${next.slug}/`, `${next.name} →`) : ''}
</div></div></section>` : ''}
</main>`;
    write(`resultados/${c.slug}/index.html`, layout({
      path: `/resultados/${c.slug}/`, title: `${c.name} · resultados`, active: 'resultados', body, og: (d.n.image || compThumb(c) || '/images/portada.jpg'), type: 'article',
      description: (sum || `Resultados, crónica y fotos de ${c.name} (${c.place}).`).slice(0, 200),
      ld: [breadcrumbLd([['/', 'Inicio'], ['/resultados/', 'Resultados'], [`/resultados/${c.slug}/`, c.name]]),
        { '@context': 'https://schema.org', '@type': 'SportsEvent', name: c.name, startDate: c.date, location: { '@type': 'Place', name: c.place, address: c.place }, url: ABS(`/resultados/${c.slug}/`) }],
    }));
  });
}

// ---------------------------------------------------------------
// /atletas/ , /clubes/ y sus fichas
// ---------------------------------------------------------------
function entityPage(e) {
  const isClub = e.kind === 'club';
  const group = {}; // tablas agrupadas por noticia
  for (const t of e.tables) (group[t.d.slug] ||= { d: t.d, items: [] }).items.push(t);
  const kindLabel = isClub ? 'Club' : 'Atleta';
  const parts = [];
  parts.push(`<div class="stat-row">
    <div class="stat"><b>${e.docCount}</b><span>${e.docCount === 1 ? 'crónica' : 'crónicas y noticias'}</span></div>
    <div class="stat"><b>${e.records.length}</b><span>${e.records.length === 1 ? 'récord de Andalucía' : 'récords de Andalucía'}</span></div>
    <div class="stat"><b>${e.comps.length}</b><span>${e.comps.length === 1 ? 'competición' : 'competiciones'}</span></div>
  </div>`);
  let main = '';
  if (e.records.length) {
    main += `<section><div class="wrap page-wrap"><h2>Récords de Andalucía</h2>${table(['Prueba', 'Marca', isClub ? 'Atleta / equipo' : 'Club', 'Dónde y cuándo', 'Tipo'], e.records.map(r => [r.event, r.mark, isClub ? r.name : r.club, r.meta, r.label]), 'news-table')}
    <p class="table-note">Marcas del <a href="/records/">listado de récords de Andalucía absolutos</a>. El club es el que figura en el listado en el momento de la marca.</p></div></section>`;
  }
  if (e.mentions.length) {
    main += `<section><div class="wrap page-wrap"><h2>En las crónicas</h2><ul class="mentions">${e.mentions.map(m => `<li>${m.html}<cite><a href="${m.d.url}">${esc(m.d.title)}</a> · ${fechaCorta(m.d.iso)}</cite></li>`).join('')}</ul></div></section>`;
  }
  if (Object.keys(group).length) {
    main += `<section><div class="wrap page-wrap"><h2>En las clasificaciones</h2>${Object.values(group).map(g => `<div class="res-block"><h3><a href="${g.d.url}" style="text-decoration:none">${esc(g.d.title)}</a></h3>${g.items.map(t => table(t.headers, t.rows, 'news-table', t.caption)).join('')}</div>`).join('')}</div></section>`;
  }
  if (e.figures.length) {
    main += `<section><div class="wrap page-wrap"><h2>Fotos</h2><div class="fig-row">${e.figures.map(f => `<figure><img src="${esc(f.src)}" alt="${esc(f.alt)}" loading="lazy">${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div></section>`;
  }
  const albums = e.comps.filter(c => (c.galeria && albumPublic(c.galeria)) || c.albumExterno);
  if (e.comps.length) {
    main += `<section><div class="wrap page-wrap"><h2>Competiciones</h2><ul class="chips">${e.comps.map(c => `<li><a href="${c.cronica ? `/resultados/${c.slug}/` : '/resultados/'}">${esc(c.name)} · ${fechaCorta(c.date)}</a></li>`).join('')}</ul>
    ${albums.length ? `<span class="chips-label">Álbumes de fotos de esas pruebas</span><ul class="chips">${albums.map(c => `<li><a href="${esc(c.galeria || c.albumExterno)}"${c.albumExterno ? ' target="_blank" rel="noopener"' : ''}>${esc(c.name)}</a></li>`).join('')}</ul>` : ''}</div></section>`;
  }
  if (e.related.length) {
    main += `<section><div class="wrap page-wrap"><h2>${isClub ? 'Atletas con ficha' : 'Clubes con los que aparece'}</h2>${chips(e.related)}</div></section>`;
  }
  const lead = isClub
    ? `Todo lo que DIDNOTFINISH ha publicado sobre ${esc(e.name)}: apariciones en crónicas, clasificaciones y récords de Andalucía.`
    : `Todo lo que DIDNOTFINISH ha publicado sobre ${esc(e.name)}: apariciones en crónicas, clasificaciones y récords de Andalucía.`;
  const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], [isClub ? '/clubes/' : '/atletas/', isClub ? 'Clubes' : 'Atletas'], [null, e.name]], tag: kindLabel, h1: e.name, lead })}
<section style="padding-bottom:24px"><div class="wrap page-wrap">${parts.join('')}</div></section>
${main}
<section><div class="wrap page-wrap"><p class="table-note">Ficha generada automáticamente con lo ya publicado en DIDNOTFINISH. ¿Falta algo o hay un error? Escríbenos por Instagram (@Finidiblanco).</p></div></section>
</main>`;
  const url = entityUrl(e);
  const desc = `${e.name}: ${e.docCount} ${e.docCount === 1 ? 'crónica' : 'crónicas'}, ${e.records.length} ${e.records.length === 1 ? 'récord' : 'récords'} de Andalucía y ${e.comps.length} ${e.comps.length === 1 ? 'competición' : 'competiciones'} en DIDNOTFINISH, el cuaderno de atletismo andaluz.`;
  const img = (e.figures.find(f => f.src) || {}).src;
  write(`${url.slice(1)}index.html`, layout({
    path: url, title: `${e.name} · ${isClub ? 'club de atletismo' : 'atleta'}`, active: 'atletas', body, description: desc, og: img, type: 'profile',
    ld: [breadcrumbLd([['/', 'Inicio'], [isClub ? '/clubes/' : '/atletas/', isClub ? 'Clubes' : 'Atletas'], [url, e.name]])],
  }));
}

function entityIndex(list, kind) {
  const isClub = kind === 'club';
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const body = `
<main class="page">
${pageHead({ crumbs: [['/', 'Inicio'], [null, isClub ? 'Clubes' : 'Atletas']], tag: 'Atletismo andaluz', h1: isClub ? 'Clubes' : 'Atletas', lead: isClub ? 'Los clubes andaluces que más aparecen en las crónicas, con sus resultados y récords.' : 'Atletas con trayectoria pública en el atletismo andaluz: sus apariciones en las crónicas, resultados y récords de Andalucía.' })}
<section><div class="wrap page-wrap">
  <div class="btnrow" style="margin:0 0 26px">${btn('/atletas/', 'Atletas', !isClub)}${btn('/clubes/', 'Clubes', isClub)}</div>
  <ul class="cards">${sorted.map(e => `<li><a class="card" href="${entityUrl(e)}"><span class="k">${isClub ? 'Club' : 'Atleta'}</span><span class="n">${esc(e.name)}</span><span class="m">${e.docCount} ${e.docCount === 1 ? 'crónica' : 'crónicas'}${e.records.length ? ` · ${e.records.length} ${e.records.length === 1 ? 'récord' : 'récords'}` : ''}</span></a></li>`).join('')}</ul>
</div></section>
</main>`;
  write(`${isClub ? 'clubes' : 'atletas'}/index.html`, layout({
    path: `/${isClub ? 'clubes' : 'atletas'}/`, title: isClub ? 'Clubes de atletismo andaluz' : 'Atletas del atletismo andaluz', active: 'atletas', body,
    description: isClub ? 'Fichas de los clubes de atletismo andaluz: Trops-Cueva de Nerja, Unicaja Jaén, Trotasierra Hornachuelos y más, con sus resultados y récords.' : 'Fichas de atletas andaluces con sus apariciones en las crónicas, resultados y récords de Andalucía.',
    ld: [breadcrumbLd([['/', 'Inicio'], [`/${isClub ? 'clubes' : 'atletas'}/`, isClub ? 'Clubes' : 'Atletas']])],
  }));
}

function buildFichas() {
  rmDir('atletas'); rmDir('clubes');
  entityIndex(fichasAtletas, 'atleta');
  entityIndex(fichasClubes, 'club');
  [...fichasAtletas, ...fichasClubes].forEach(entityPage);
  // Índice para enlazar nombres dentro de las crónicas (index.html lo usa en el navegador)
  const idx = [...fichasAtletas, ...fichasClubes].map(e => ({ u: entityUrl(e), a: e.aliases }));
  write('fichas.json', JSON.stringify(idx));
}

// ---------------------------------------------------------------
// sitemap.xml y robots.txt
// ---------------------------------------------------------------
function buildSitemap() {
  const urls = [];
  const add = (p, lastmod, pri) => urls.push({ p, lastmod, pri });
  const newest = docs[0] ? docs[0].iso : undefined;
  add('/', newest, '1.0');
  add('/records/', newest, '0.9'); add('/calendario/', newest, '0.8'); add('/resultados/', newest, '0.9');
  add('/atletas/', newest, '0.6'); add('/clubes/', newest, '0.6'); add('/galeria', newest, '0.6');
  for (const c of compsSorted) if (c.cronica && docBySlug[c.cronica]) add(`/resultados/${c.slug}/`, docBySlug[c.cronica].iso, '0.8');
  for (const d of docs) add(d.url, d.iso, '0.7');
  for (const e of [...fichasAtletas, ...fichasClubes]) add(entityUrl(e), newest, '0.5');
  for (const g of GALERIA) if (g.albumUrl && g.albumUrl.startsWith('/') && g.acceso !== 'privado') add(g.albumUrl, g.date, '0.5');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${ABS(u.p)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.pri}</priority></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  return urls.length;
}

buildRecords();
buildCalendario();
buildResultados();
buildFichas();
const nUrls = buildSitemap();
console.log(`Listo: ${recordRows.length} récords leídos · ${compsSorted.length} competiciones · ${fichasAtletas.length} fichas de atletas · ${fichasClubes.length} de clubes · ${nUrls} direcciones en el sitemap.`);
