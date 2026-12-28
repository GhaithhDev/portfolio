// Builds the site from content.json: index.html plus one page per project.
// Run: node build.mjs   (no dependencies). Commit the generated pages.
// `node build.mjs --preview <dir>` writes everything into a single page instead.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tankScene, lane, rooms } from './drawings.mjs';

const { site, projects, store, games, moreGames, experience, education, skills } =
  JSON.parse(readFileSync(new URL('content.json', import.meta.url)));
const previewDir = process.argv[2] === '--preview' ? process.argv[3] : null;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const link = (text, url) => `<a href="${esc(url)}">${esc(text)}</a>`;
const list = items => `<ul>${items.map(i => `<li>${rich(i)}</li>`).join('')}</ul>`;
const caseUrl = (p, root) => previewDir ? `#${p.slug}` : `${root}projects/${p.slug}.html`;
const homeUrl = (hash = '') => previewDir ? (hash || '#top') : `../index.html${hash}`;

const drawings = { lane, rooms };
function visual(v, root, eager = false) {
  const media = v.svg ? drawings[v.svg]
    : v.video ? `<video controls muted playsinline preload="none" poster="${root}assets/img/${v.poster}" width="${v.w}" height="${v.h}" aria-label="${esc(v.alt)}"><source src="${root}assets/img/${v.video}" type="video/mp4"></video>`
    : `<img src="${root}assets/img/${v.img}" width="${v.w}" height="${v.h}" alt="${esc(v.alt)}"${eager ? '' : ' loading="lazy"'}>`;
  return `<figure class="${v.h > v.w ? 'tall' : ''}">${media}<figcaption>${esc(v.caption)}</figcaption></figure>`;
}
const status = p => `<p class="status"><b>${esc(p.status)}</b> ${esc(p.statusNote)}</p>`;
const stack = p => `<ul class="stack" aria-label="Technologies">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
const contacts = root => [['GitHub', site.github], ['LinkedIn', site.linkedin], ...(site.cv ? [['CV (PDF)', root + site.cv]] : [])];

const header = (home, current) => `<a class="skip" href="#main">Skip to content</a>
<header class="top"><nav aria-label="Main"><a class="me" href="${current ? '#top' : homeUrl()}">${esc(site.name)}</a>
${[['Projects', '#projects'], ['Games', '#games'], ['Experience', '#experience'], ['Contact', '#contact']].map(([t, h]) => `<a href="${current ? h : homeUrl(h)}">${t}</a>`).join('')}</nav></header>`;

const footer = root => `<footer id="contact"><div class="wrap">
<h2>Hiring for 2027 or 2028? Write to me.</h2>
<p class="mail"><a href="mailto:${site.email}">${site.email}</a></p>
<ul class="links">${[...contacts(root), ['YouTube', site.youtube], ['Discord', site.discord], ['BuiltByBit store', site.store]].map(([t, u]) => `<li>${link(t, u)}</li>`).join('')}</ul>
<p>${esc(site.place)}</p></div></footer>`;

const card = (p, i, root) => `<article class="project">
${visual(p.visual, root, i === 0)}
<div><h3><a href="${caseUrl(p, root)}">${esc(p.title)}</a></h3>
${status(p)}
<p>${rich(p.summary)}</p><p>${rich(p.built)}</p>
${stack(p)}
<ul class="links"><li><a href="${caseUrl(p, root)}" aria-label="Case study: ${esc(p.title)}">Case study</a></li>${p.links.map(([t, u]) => `<li>${link(t, u)}</li>`).join('')}</ul></div></article>`;

const home = `<main id="main">
<section class="hero" id="top"><div class="wrap">
<div class="intro"><h1>${esc(site.name)}</h1>
<p class="lead">${esc(site.lead)}</p>
<ul class="links buttons"><li><a href="mailto:${site.email}">Email me</a></li>${contacts('').map(([t, u]) => `<li>${link(t, u)}</li>`).join('')}</ul>
<dl class="when">${site.availability.map(([w, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(w)}</dd></div>`).join('')}</dl>
<p class="place">${esc(site.place)}</p></div>
${tankScene}
</div></section>
<section id="projects"><div class="wrap"><h2>Projects</h2>
${projects.map((p, i) => card(p, i, '')).join('\n')}</div></section>
<section id="games"><div class="wrap"><h2>Roblox games and templates</h2>
<p class="lead">${rich(store.text)} ${link('Visit the store', site.store)}</p>
<dl class="numbers">${store.numbers.map(([n, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>
<p class="asof">${esc(store.asOf)}</p>
<div class="games">${games.map(g => `<article><h3>${link(g.title, g.url)}</h3><p class="note">${esc(g.note)}</p><p>${rich(g.text)}</p></article>`).join('')}</div>
<p class="more">More Roblox code: ${moreGames.map(([t, r]) => link(t, `${site.github}/${r}`)).join(', ')}.</p></div></section>
<section id="experience"><div class="wrap"><h2>Experience and education</h2>
<ol class="jobs">${[...experience, education].map(j => `<li><p class="date">${esc(j.when)}</p><div><h3>${esc(j.role)}</h3><p class="note">${esc(j.org)}</p><p>${rich(j.text)}</p></div></li>`).join('')}</ol>
<h2>Skills</h2><dl class="skills">${skills.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div></section>
</main>`;

const study = (p, root) => {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return `<article class="study"><div class="head"><div class="wrap"><h1>${esc(p.title)}</h1><p class="lead">${rich(p.summary)}</p>${status(p)}
<ul class="links buttons">${p.links.map(([t, u]) => `<li>${link(t, u)}</li>`).join('')}</ul></div></div>
<div class="wrap">${visual(p.visual, root, true)}
<div class="cols"><section><h2>The problem</h2><p>${rich(p.problem)}</p></section><section><h2>Built with</h2>${stack(p)}</section></div>
<section><h2>What I built</h2><div class="cols">${Object.entries(p.work).map(([t, items]) => `<div>${Object.keys(p.work).length > 1 ? `<h3>${esc(t)}</h3>` : ''}${list(items)}</div>`).join('')}</div></section>
${p.gallery ? `<div class="gallery">${p.gallery.map(v => visual(v, root)).join('')}</div>` : ''}
<section><h2>Decisions</h2><div class="decisions">${p.decisions.map(([t, d, u]) => `<div><h3>${esc(t)}</h3><div><p>${rich(d)}</p>${u ? `<p>${link('See it in the repo', u)}</p>` : ''}</div></div>`).join('')}</div></section>
<p class="next">Next project: <a href="${previewDir ? '#' + next.slug : next.slug + '.html'}">${esc(next.title)}</a></p></div></article>`;
};

const page = ({ title, description, path, root, body, script = '' }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.url}${path}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${site.url}assets/img/social.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)}, full-stack and embedded developer">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1552c8">
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/style.css">
</head><body>
${body}
${script}
</body></html>
`;

const tankScript = root => `<script src="${root}assets/tank.js" defer></script>`;
if (previewDir) {
  mkdirSync(previewDir, { recursive: true });
  const router = `<script>{const show=()=>{const id=location.hash.slice(1);const s=document.querySelector('.view[data-case="'+CSS.escape(id)+'"]');
for(const v of document.querySelectorAll('.view'))v.hidden=v!==(s||document.getElementById('home'));
if(s)scrollTo(0,0);else if(id)document.getElementById(id)?.scrollIntoView();else scrollTo(0,0)};addEventListener('hashchange',show);show()}</script>`;
  writeFileSync(`${previewDir}/index.html`, page({
    title: 'Ghaith Alabsi portfolio', description: site.description, path: '', root: '',
    body: header('', true) + `<div class="view" id="home">${home}</div>` + projects.map(p => `<main class="view" data-case="${p.slug}" hidden>${study(p, '')}</main>`).join('') + footer(''),
    script: tankScript('') + router,
  }));
} else {
  const out = new URL('./', import.meta.url);
  writeFileSync(new URL('index.html', out), page({ title: site.title, description: site.description, path: '', root: '', body: header('', true) + home + footer(''), script: tankScript('') }));
  rmSync(new URL('projects/', out), { recursive: true, force: true });
  mkdirSync(new URL('projects/', out));
  for (const p of projects)
    writeFileSync(new URL(`projects/${p.slug}.html`, out), page({ title: `${p.title} by ${site.name}`, description: p.summary, path: `projects/${p.slug}.html`, root: '../', body: header('../', false) + `<main id="main">${study(p, '../')}</main>` + footer('../') }));
}
