'use strict';

// Publish only verified studio destinations. Empty entries render as unpublished.
const studioLinks = Object.freeze({
  discord: 'https://discord.gg/ew92V7w5xU',
  group: 'https://www.roblox.com/communities/570581477/Anti-pencil-slop-studios#!/about',
  tiktok: 'https://www.tiktok.com/@antipencilslop',
  play: 'https://www.roblox.com/games/117288602894424/Copperfield#!',
  ironfield: 'https://www.roblox.com/games/105832687638143/Ironfield'
});
const allowedHosts = Object.freeze({
  discord: ['discord.gg', 'discord.com'],
  tiktok: ['tiktok.com', 'www.tiktok.com']
});
const byId = (id) => document.getElementById(id);
const setText = (id, value) => { byId(id).textContent = value; };

const theaters = [
  { name: 'Copperfield', type: 'Industrial valley', description: 'Rail yards, refinery stacks, and a river crossing that keeps both factions honest.', color: '#5ad9cf', target: [485, 149], amplitude: 43, frequency: 116 },
  { name: 'Iron Pine', type: 'Conifer highlands', description: 'Logging roads and wooded ridges break up sightlines around an exposed mill.', color: '#8ce598', target: [272, 126], amplitude: 73, frequency: 78 },
  { name: 'Iron Grid', type: 'Urban industrial', description: 'A tight factory district with block-by-block objectives and elevated walkways.', color: '#aebfff', target: [400, 169], amplitude: 23, frequency: 56, blocks: true },
  { name: 'Jade Delta', type: 'Floodplain', description: 'Causeways connect villages across a maze of channels and submerged fields.', color: '#3aeac3', target: [563, 167], amplitude: 44, frequency: 164 },
  { name: 'Arctic Fjord', type: 'Glacial coast', description: 'Snowbound switchbacks lead down to an ice harbor boxed in by steep cliffs.', color: '#a0ebff', target: [330, 132], amplitude: 89, frequency: 149 },
  { name: 'Black Gold', type: 'Desert extraction zone', description: 'Oil derricks and pipe runs interrupt a broad stretch of desert flats.', color: '#ffd087', target: [465, 176], amplitude: 26, frequency: 112, blocks: true },
  { name: 'Red Steppe', type: 'Open grassland', description: 'A dry riverbed and scattered farm buildings cut across rolling, rust-colored terrain.', color: '#ff9279', target: [499, 143], amplitude: 45, frequency: 185 },
  { name: 'Basalt Peak', type: 'Volcanic uplands', description: 'Jagged shelves and dark ravines funnel both sides toward a high crater rim.', color: '#e4a8ff', target: [377, 113], amplitude: 78, frequency: 92 }
];

const ordnance = [
  { name: 'TOW', tier: 'I', type: 'Precision', radius: 2, counter: 'Reactive shield pickup' },
  { name: 'HELLFIRE', tier: 'II', type: 'Impact burst', radius: 4, counter: 'Decoy pickup' },
  { name: 'TOMAHAWK', tier: 'III', type: 'Zone strike', radius: 7, counter: 'Defense node objective' },
  { name: 'MIRV', tier: 'IV', type: 'Cluster event', radius: 10, counter: 'Marked safe tiles' },
  { name: 'NUKE', tier: 'IV', type: 'Round event', radius: 14, counter: 'Team bunker checkpoint' }
];

function setupChoices(id, render) {
  if (!byId(id)) return;
  const buttons = [...byId(id).querySelectorAll('button')];
  function select(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    render(index);
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  select(0);
}

function drawMap(theater, index) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const lines = Array.from({ length: 17 }, (_, row) => {
    const path = document.createElementNS(svgNS, 'path');
    const points = Array.from({ length: 39 }, (_, col) => {
      const x = col * 20;
      const wave = Math.sin(x / theater.frequency + index * .82 + row * .07) * theater.amplitude;
      const ripple = Math.cos(x / 56 + row * .21) * theater.amplitude * .27;
      const y = 37 + row * 18 + wave + ripple;
      return `${x},${theater.blocks ? Math.round(y / 13) * 13 : Math.round(y)}`;
    });
    path.setAttribute('d', `M${points.join(' L')}`);
    path.setAttribute('opacity', row % 4 === 0 ? '.95' : '.45');
    return path;
  });
  byId('map-contours').replaceChildren(...lines);
  document.querySelector('.map-fallback').style.display = 'none';
}

setupChoices('theater-controls', (index) => {
  const theater = theaters[index];
  const number = String(index + 1).padStart(2, '0');
  const visual = byId('theater-visual');
  visual.style.setProperty('--map-color', theater.color);
  visual.style.setProperty('--target-x', `${theater.target[0]}px`);
  visual.style.setProperty('--target-y', `${theater.target[1]}px`);
  setText('theater-code', `FIELD // ${number}`);
  setText('theater-type', theater.type.toUpperCase());
  setText('theater-name', `${number} / ${theater.name.toUpperCase()}`);
  setText('theater-description', theater.description);
  drawMap(theater, index);
});

setupChoices('ordnance-controls', (index) => {
  const item = ordnance[index];
  setText('ordnance-name', `${item.name} // TIER ${item.tier}`);
  setText('ordnance-class', item.type);
  setText('ordnance-radius', `${item.radius} map tiles`);
  setText('ordnance-counter', item.counter);
  byId('blast-ring').style.setProperty('--blast', `${12 + item.radius * 5}%`);
});

// Faction toggles on the flagship cards: each card swaps its AEGIS / OPFOR briefing.
document.querySelectorAll('.game-card').forEach((card) => {
  const buttons = [...card.querySelectorAll('.faction-toggle button')];
  const panels = [...card.querySelectorAll('.faction-panel')];
  function show(faction) {
    card.dataset.faction = faction;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.faction === faction)));
    panels.forEach((panel) => { panel.hidden = panel.dataset.faction !== faction; });
  }
  buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.faction)));
  show('aegis');
});

const symptoms = [...document.querySelectorAll('.audit input[type="checkbox"]')];
const diagnoses = ['HIGH-CRAFT BUILD', 'TRACE PENCILSLOP', 'LEGACY WORKFLOW DETECTED', 'CRITICAL PENCILSLOP', 'TERMINAL PENCILSLOP'];
function updateAudit() {
  if (!byId('threat-meter')) return;
  const count = symptoms.filter((input) => input.checked).length;
  const score = count * 25;
  const meter = byId('threat-meter');
  const output = byId('threat-output');
  meter.value = score;
  meter.textContent = `${score}%`;
  output.querySelector('strong').textContent = `${score}%`;
  output.querySelector('span').textContent = diagnoses[count];
}
symptoms.forEach((input) => input.addEventListener('change', updateAudit));
window.addEventListener('pageshow', updateAudit);
updateAudit();

const menu = document.querySelector('.menu-toggle');
const nav = byId('site-nav');
const compact = matchMedia('(max-width: 72rem)');
function syncMenu() {
  if (!compact.matches && document.activeElement === menu) nav.querySelector('a').focus();
  menu.hidden = !compact.matches;
  if (compact.matches && nav.contains(document.activeElement)) menu.focus();
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false')));
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !compact.matches) return;
  const target = link.hash && link.origin === location.origin && byId(link.hash.slice(1));
  menu.setAttribute('aria-expanded', 'false');
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  } else {
    menu.focus();
  }
});
document.querySelector('.header-inner').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});
compact.addEventListener('change', syncMenu);
syncMenu();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const telemetry = byId('telemetry-control');
const samples = [98.4, 98.6, 98.5, 98.8, 98.7];
let timer;
let paused = false;
let sample = 0;
function syncTelemetry() {
  clearInterval(timer);
  if (!telemetry) return;
  telemetry.hidden = reduceMotion.matches;
  telemetry.textContent = paused ? 'Resume' : 'Pause';
  setText('telemetry-mode', paused && !reduceMotion.matches ? 'SIM PAUSED' : 'SIMULATED');
  if (paused || document.hidden || reduceMotion.matches) return;
  timer = setInterval(() => {
    sample = (sample + 1) % samples.length;
    setText('purged', `${samples[sample].toFixed(1)}%`);
  }, 4200);
}
telemetry?.addEventListener('click', () => { paused = !paused; syncTelemetry(); });
document.addEventListener('visibilitychange', syncTelemetry);
reduceMotion.addEventListener('change', syncTelemetry);
syncTelemetry();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!reduceMotion.matches) target.classList.add('reveal-in');
      observer.unobserve(target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.section-heading, .comparison, .game-card, .theater, .features, .ordnance, .timeline, .audit, .pipeline-grid, .roster-controls').forEach((element) => observer.observe(element));
}

for (const [channel, value] of Object.entries(studioLinks)) {
  if (!value) continue;
  let destination;
  try { destination = new URL(value); } catch { continue; }
  const hosts = allowedHosts[channel] || ['roblox.com', 'www.roblox.com'];
  if (destination.protocol !== 'https:' || !hosts.includes(destination.hostname)) continue;
  const link = byId(`${channel}-link`);
  if (link) {
    link.href = destination.href;
    link.hidden = false;
    link.rel = 'noopener';
    byId(`${channel}-status`).hidden = true;
  }
  document.querySelectorAll(`[data-destination="${channel}"]`).forEach((cta) => { cta.href = destination.href; });
}