import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const at = name => fileURLToPath(new URL(name, import.meta.url));
// Give the deployed stylesheet a new URL whenever its contents change.
const style = fs.readFileSync(at('style.css'));
const styleVersion = createHash('sha256').update(style).digest('hex').slice(0, 12);
const stylePath = `style.${styleVersion}.css`;
fs.writeFileSync(at(stylePath), style);
const projects = JSON.parse(fs.readFileSync(at('project-data.json'), 'utf8'));
const [pdm, ...others] = projects;
const esc = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[c]);
const site = 'https://juliomacmac.github.io/';
const arrow = '<svg class="arrow" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 12.5 12.5 3.5M5 3.5h7.5V11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const meta = (title, description, id, type = 'website') => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Julio Maculan</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)} · Julio Maculan">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${type}">
<meta property="og:image" content="${site}assets/${id}/board.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${stylePath}">
</head><body>
<a class="skip" href="#main">Skip to content</a>`;

const header = home => `<header class="site-header frame">
  <a class="identity" href="index.html"><span class="monogram" aria-hidden="true">JM</span><span>Julio Maculan<small>Hardware &amp; PCB design</small></span></a>
  <nav aria-label="Main"><a ${home ? 'aria-current="page" ' : ''}href="index.html#work">Projects</a><a href="pdm.html#topology">PDM overview</a><a href="https://github.com/juliomacmac">GitHub ${arrow}</a></nav>
</header>`;
const footer = `<footer class="site-footer frame">
  <div><strong>Julio Maculan</strong><br><span>PCB design · EESC-USP Tupã Formula SAE</span></div>
  <a href="https://github.com/juliomacmac">GitHub ${arrow}</a>
</footer></body></html>`;
const cards = others.map((p, i) => `  <article class="project-card">
    <a class="card-image board-stage" href="${p.id}.html" aria-label="View ${esc(p.name)}">
      <img src="assets/${p.id}/board.jpg" alt="Altium 3D render of the ${esc(p.name)} PCB" loading="lazy" decoding="async">
      <span class="plate-id" aria-hidden="true">${String(i+2).padStart(2,'0')}</span>
    </a>
    <div class="card-copy">
      <p class="label">${esc(p.revision)}</p>
      <h3><a href="${p.id}.html">${esc(p.name)} ${arrow}</a></h3>
      <p>${esc(p.summary)}</p>
      <p class="card-role">${esc(p.role)}</p>
    </div>
  </article>`).join('\n');

const home = `${meta('PCB design portfolio', 'PCB design and vehicle electronics projects by Julio Maculan for EESC-USP Tupã Formula SAE.', 'pdm')}
${header(true)}
<main id="main" class="frame">
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-copy">
    <p class="label team-label">EESC-USP Tupã · Formula SAE</p>
    <h1 id="hero-title">PCB design for<br> Formula SAE<span>.</span></h1>
    <p class="lede">I’m an electrical engineering student at USP and Télécom Paris. These are boards I worked on with Tupã Formula SAE, from the power distribution module to the display and shutdown circuits.</p>
    <div class="actions">
      <a class="button button-main" href="pdm.html">Explore the PDM <span aria-hidden="true">→</span></a>
      <a class="button button-quiet" href="#work">Browse more boards <span aria-hidden="true">↓</span></a>
    </div>
  </div>
  <a class="hero-board" href="pdm.html" aria-label="View the Power Distribution Module case study">
    <div class="hero-plate">
      <span class="plate-id" aria-hidden="true">01 / T11</span>
      <img src="assets/pdm/board.jpg" alt="Top view of the four-layer PDM and its main connector" width="570" height="520" fetchpriority="high">
    </div>
    <div class="hero-caption"><div><p class="label">Featured project</p><p class="feature-name">Power Distribution Module</p></div><span class="feature-arrow" aria-hidden="true">${arrow}</span></div>
  </a>
</section>
<section class="feature-strip" aria-label="PDM highlights">
  <div><span class="label">01 / Hardware</span><strong>4-layer PCB</strong></div>
  <div><span class="label">02 / Control</span><strong>STM32G4 · CAN</strong></div>
  <div><span class="label">03 / Build</span><strong>Built and tested</strong></div>
  <a href="pdm.html#schematics"><span><span class="label">04 / Design files</span><strong>7 schematic sheets</strong></span><span aria-hidden="true">→</span></a>
</section>
<section class="work" id="work" aria-labelledby="work-title">
  <div class="work-heading"><div><p class="label">Project archive</p><h2 id="work-title">More boards</h2></div><p>Display, safety and vehicle interfaces.</p></div>
  <div class="gallery">
${cards}
  </div>
</section>
<section class="system-callout" aria-labelledby="system-title">
  <div><p class="label">Inside the PDM</p><h2 id="system-title">PDM system overview</h2><p>Block diagram, PCB layout, and seven schematic sheets.</p></div>
  <a class="button button-main" href="pdm.html#topology">View system overview <span aria-hidden="true">→</span></a>
</section>
</main>${footer}`;

const sheetData = [
  ['top-level','System overview'], ['power-supply','Power supply'], ['mcu','Microcontroller'],
  ['high-side-switches','High-side switches'], ['can-leds','CAN and LEDs'],
  ['measurement','Measurement'], ['connectors','Connectors'],
];
const sectionTitle = (title, label) => `<div class="section-title"><h2>${title}</h2><span class="label">${label}</span></div>`;
const diagram = (file, title, lazy = true) => `<a class="diagram" href="assets/pdm/${file}.svg" target="_blank" rel="noopener"><img src="assets/pdm/${file}.svg" alt="${title}"${lazy ? ' loading="lazy"' : ''}></a>`;
const topology = `<section class="sheet-group" id="topology">${sectionTitle('PDM system overview','General topology')}
<p>How the main functional blocks connect. Select the drawing to open it full size.</p>
${diagram('top-level','PDM topology: power supply, controller, high-side switches, current measurement and CAN interfaces')}
</section>`;
const sheets = `<section class="sheet-group" id="schematics">${sectionTitle('PDM schematics','7 sheets')}<p>Open a sheet below to inspect the design.</p>
${sheetData.map(([file,title]) => `<details class="sheet"><summary>${title}<span>View sheet</span></summary><div class="sheet-body">${diagram(file,'PDM: '+title+' schematic')}<p><a href="assets/pdm/${file}.svg" target="_blank" rel="noopener">Open full-size drawing ${arrow}</a></p></div></details>`).join('\n')}
</section>`;

function viewer(p) {
  const full = p.id === 'pdm';
  return `<section class="interactive-study" id="interactive">
${sectionTitle('Explore the PCB', full ? '3D · Copper layers · Schematics' : '3D · Copper layers')}
<p>Scroll to zoom and drag to rotate the 3D model, or switch to PCB to inspect the layout.${full ? ' Switch to SCH to browse all seven circuit sheets.' : ''}</p>
<div class="viewer-shell" data-viewer-shell> 
  <div class="viewer-toolbar">
    <span class="label">Altium 365 viewer</span>
    <button class="button button-quiet viewer-expand" type="button" data-viewer-expand hidden>Full screen</button>
    <span class="viewer-status small" data-viewer-status role="status"></span>
  </div>
<div class="altium-ecad-viewer" data-project-src="${site}${p.id}-viewer.zip" data-active-view="3d" data-enabled-views="${full ? 'sch,pcb,3d' : 'pcb,3d'}" data-src-type="Design" data-hide-project-src data-project-outputs="none"><a href="https://www.altium365.com/viewer/">PCB File Viewer by Altium</a></div>
</div>
<p class="small">The original board render is also available above.</p>
<script defer src="viewer.js"></script>
<script defer src="https://viewer.altium.com/client/static/js/embed.js"></script>
</section>`;
}
function project(p, i) {
  const full = p.id === 'pdm';
  return `${meta(p.name, p.summary, p.id, 'article')}
${header(false)}
<main id="main" class="frame project-page">
<a class="back" href="index.html#work"><span aria-hidden="true">←</span> All projects</a>
<div class="project-title"><p class="label">Project ${String(i+1).padStart(2,'0')} · ${esc(p.revision)} · EESC-USP Tupã</p><h1>${esc(p.name)}</h1><p class="lede">${esc(p.summary)}</p>
<div class="actions"><a class="button button-main" href="#interactive">Explore the PCB <span aria-hidden="true">↓</span></a>${full ? '<a class="button button-quiet" href="#schematics">View schematics <span aria-hidden="true">↓</span></a>' : ''}</div></div>
<div class="project-main">
  <figure class="board-figure"><a class="board-stage" href="assets/${p.id}/board.jpg" target="_blank" rel="noopener"><img src="assets/${p.id}/board.jpg" alt="Complete ${esc(p.name)} PCB, Altium 3D model"></a><figcaption>Altium 3D model · ${esc(p.revision)}</figcaption></figure>
  <div class="project-info"><p class="label">${esc(p.role)}</p><h2>My contribution</h2><p>${esc(p.contribution)}</p><h2>Design</h2><p>${esc(p.description)}</p>${p.note ? `<p class="small">${esc(p.note)}</p>` : ''}</div>
</div>
<section class="facts-section"><h2>Board details</h2><dl>${p.facts.map(([label,value]) => `<div><dt class="label">${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>
${viewer(p)}
${full ? topology+sheets : ''}
</main>${footer}`;
}
fs.writeFileSync(at('index.html'), home+'\n');
projects.forEach((p, i) => fs.writeFileSync(at(p.id+'.html'), project(p,i)+'\n'));
fs.writeFileSync(at('schematics.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=pdm.html#schematics"><title>PDM schematics</title></head><body><a href="pdm.html#schematics">PDM schematics</a></body></html>\n');
