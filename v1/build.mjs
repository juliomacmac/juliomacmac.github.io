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
const cards = others.map(p => `  <article class="project-card">
    <a class="project-card-link" href="${p.id}.html" aria-labelledby="card-${p.id}">
      <div class="card-image board-stage">
        <img src="assets/${p.id}/board.jpg" alt="" loading="lazy" decoding="async">
      </div>
      <div class="card-copy">
        <p class="label">${esc(p.revision)}</p>
        <h3 id="card-${p.id}">${esc(p.name)} ${arrow}</h3>
        <p class="card-summary">${esc(p.summary)}</p>
        <p class="card-role">${esc(p.role)}</p>
      </div>
    </a>
  </article>`).join('\n');

const home = `${meta('PCB design portfolio', 'PCB design and vehicle electronics projects by Julio Maculan for EESC-USP Tupã Formula SAE.', 'pdm')}
${header(true)}
<main id="main" class="frame">
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-copy">
    <p class="label team-label">EESC-USP Tupã · Formula SAE</p>
    <h1 id="hero-title">PCB design for<br> Formula SAE<span>.</span></h1>
    <p class="lede">I study electrical engineering at USP and Télécom Paris. With Tupã Formula SAE, I worked on power distribution, display, and vehicle safety boards.</p>
    <div class="actions">
      <a class="button button-main" href="pdm.html">Explore the PDM <span aria-hidden="true">→</span></a>
      <a class="button button-quiet" href="#work">Browse projects <span aria-hidden="true">↓</span></a>
    </div>
  </div>
  <a class="hero-board" href="pdm.html" aria-label="View the Power Distribution Module case study">
    <div class="hero-plate">
      <img src="assets/pdm/board.jpg" alt="Top view of the four-layer PDM and its main connector" width="570" height="520" fetchpriority="high">
    </div>
    <div class="hero-caption"><div><p class="label">Featured project</p><p class="feature-name">Power Distribution Module</p></div><span class="feature-arrow" aria-hidden="true">${arrow}</span></div>
  </a>
</section>
<section class="feature-strip" aria-label="PDM highlights">
  <div><span class="label">Board</span><strong>4-layer PCB</strong></div>
  <div><span class="label">Controller</span><strong>STM32G4 · CAN</strong></div>
  <div><span class="label">Validation</span><strong>Built and tested</strong></div>
  <a href="pdm.html#schematics"><span><span class="label">Design files</span><strong>7 schematic sheets</strong></span><span aria-hidden="true">→</span></a>
</section>
<section class="work" id="work" aria-labelledby="work-title">
  <div class="work-heading"><h2 id="work-title">Project gallery</h2><p>Display, safety and vehicle interfaces.</p></div>
  <div class="gallery">
${cards}
  </div>
</section>
<section class="system-callout" aria-labelledby="system-title">
  <div><h2 id="system-title">PDM system overview</h2><p>Block diagram, PCB layout, and seven schematic sheets.</p></div>
  <a class="button button-main" href="pdm.html#topology">View system overview <span aria-hidden="true">→</span></a>
</section>
</main>${footer}`;

const sheetData = {
  pdm: [
    ['top-level', 'System overview'],
    ['power-supply', 'Power supply'],
    ['mcu', 'Microcontroller'],
    ['high-side-switches', 'High-side switches'],
    ['can-leds', 'CAN and LEDs'],
    ['measurement', 'Measurement'],
    ['connectors', 'Connectors'],
  ],
  display: [
    ['controller', 'ESP32 controller'],
    ['power-supply', 'Power supply'],
    ['connectors', 'Connectors'],
  ],
  bspd: [
    ['schematic', 'BSPD circuit'],
    ['connectors', 'Connectors'],
    ['protection', 'Protection circuit'],
  ],
  bss: [
    ['bms', 'BMS circuit'],
    ['imd', 'IMD circuit'],
    ['reset-switch', 'Reset switch'],
    ['connectors', 'Connectors'],
  ],
  precharge: [
    ['schematic', 'Precharge circuit'],
    ['connectors', 'Connectors'],
    ['pc-shut', 'PCSHUT'],
  ],
  hv: [
    ['connectors', 'Connectors'],
    ['discharge', 'Discharge circuit'],
    ['tslc', 'TSLC'],
    ['ir-converter', 'IR converter'],
  ],
  ssi: [
    ['schematic', 'SSI indicator circuit'],
  ],
};
const sectionTitle = (title, label) => `<div class="section-title"><h2>${title}</h2><span class="label">${label}</span></div>`;
const diagram = (path, title) => `<a class="diagram" href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${esc(title)}" loading="lazy"></a>`;
const topology = `<section class="sheet-group" id="topology">${sectionTitle('PDM system overview','General topology')}
<p>How the main functional blocks connect. Select the drawing to open it full size.</p>
${diagram('assets/pdm/top-level.svg','PDM topology: power supply, controller, high-side switches, current measurement and CAN interfaces')}
</section>`;
function schematics(p) {
  const drawings = sheetData[p.id].map(([file, title]) => {
    const path = `assets/${p.id}/${file}.svg`;
    return `<details class="sheet"><summary>${esc(title)}<span>View sheet</span></summary>
  <div class="sheet-body">${diagram(path, p.short + " schematic, " + title)}
  <p><a href="${path}" target="_blank" rel="noopener">Open full-size drawing ${arrow}</a></p></div>
</details>`;
  }).join('\n');
  const exportCount = sheetData[p.id].length;
  const caption = exportCount === 1 ? '1 drawing' : exportCount + ' drawings';
  return `<section class="sheet-group" id="schematics">
${sectionTitle(esc(p.short) + ' schematics', caption)}
<p>Open a sheet below to inspect the design.${p.id === "ssi" ? ' The Acionamento sheet is in the <a href="#interactive">Altium viewer</a>.' : ""}</p>
${drawings}
</section>`;
}

function viewer(p) {
  const archive = p.id === 'pdm' ? 'pdm-viewer.zip' : p.id + '-schematics-viewer.zip';
  return `<section class="interactive-study" id="interactive">
${sectionTitle('Explore the PCB', '3D · Copper layers · Schematics')}
<p>Drag to rotate the board in 3D. Switch to PCB to inspect the copper layers. Open SCH to browse the schematic sheets.</p>
<div class="viewer-shell" data-viewer-shell>
  <div class="viewer-toolbar">
    <span class="label">Altium 365 viewer</span>
    <button class="button button-quiet viewer-expand" type="button" data-viewer-expand hidden>Full screen</button>
    <span class="viewer-status small" data-viewer-status role="status"></span>
  </div>
<div class="altium-ecad-viewer" data-project-src="${site}${archive}" data-active-view="3d" data-enabled-views="sch,pcb,3d" data-src-type="Design" use-border="false" data-hide-project-src data-project-outputs="none"><a href="https://www.altium365.com/viewer/">PCB File Viewer by Altium</a></div>
</div>
<script defer src="viewer.js"></script>
<script defer src="https://viewer.altium.com/client/static/js/embed.js"></script>
</section>`;
}
function project(p, i) {
  const full = p.id === 'pdm';
  const next = projects[i + 1];
  return `${meta(p.name, p.summary, p.id, 'article')}
${header(false)}
<main id="main" class="frame project-page">
<a class="back" href="index.html#work"><span aria-hidden="true">←</span> All projects</a>
<div class="project-title"><p class="label">EESC-USP Tupã · ${esc(p.revision)}</p><h1>${esc(p.name)}</h1><p class="lede">${esc(p.summary)}</p>
<div class="actions"><a class="button button-main" href="#interactive">Explore the PCB <span aria-hidden="true">↓</span></a><a class="button button-quiet" href="#schematics">View schematics <span aria-hidden="true">↓</span></a></div></div>
<div class="project-main">
  <figure class="board-figure"><a class="board-stage" href="assets/${p.id}/board.jpg" target="_blank" rel="noopener"><img src="assets/${p.id}/board.jpg" alt="Complete ${esc(p.name)} PCB, Altium 3D model"></a><figcaption>Altium 3D model · ${esc(p.revision)}</figcaption></figure>
  <div class="project-info"><h2>My contribution</h2><p class="project-role">${esc(p.role)}</p><p>${esc(p.contribution)}</p><h2>Design</h2><p>${esc(p.description)}</p>${p.note ? `<p class="small">${esc(p.note)}</p>` : ''}</div>
</div>
<section class="facts-section"><h2>Board details</h2><dl>${p.facts.map(([label,value]) => `<div><dt class="label">${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>
${viewer(p)}
${full ? topology + '\n' : ''}
${schematics(p)}
<nav class="project-nav" aria-label="Browse projects">
  <a class="button button-quiet" href="index.html#work"><span aria-hidden="true">←</span> Project gallery</a>
${next ? `<a class="project-next" href="${next.id}.html"><span><span class="label">Next project</span><strong>${esc(next.name)}</strong></span><span aria-hidden="true">→</span></a>` : ''}
</nav>
</main>${footer}`;
}
fs.writeFileSync(at('index.html'), home+'\n');
projects.forEach((p, i) => fs.writeFileSync(at(p.id+'.html'), project(p,i)+'\n'));
fs.writeFileSync(at('schematics.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=pdm.html#schematics"><title>PDM schematics</title></head><body><a href="pdm.html#schematics">PDM schematics</a></body></html>\n');
