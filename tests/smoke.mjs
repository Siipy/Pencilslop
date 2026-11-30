import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const profile = await mkdtemp(join(tmpdir(), 'pencilslop-'));
const chrome = spawn(process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome'), [
  '--headless=new', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'
], { stdio: 'ignore' });
const exited = once(chrome, 'exit').catch(() => {});
let socket;
try {
  let port;
  for (let i = 0; i < 65 && !port; i++) {
    try { port = parseInt(await readFile(join(profile, 'DevToolsActivePort'), 'utf8'), 10); }
    catch { await wait(100); }
  }
  assert.ok(port, 'Chrome started (override its path with CHROME_PATH)');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const pending = new Map();
  const errors = [];
  let sequence = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
  };
  async function send(method, params = {}) {
    const id = ++sequence;
    const message = await new Promise((resolve) => {
      pending.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    assert.equal(message.error, undefined, JSON.stringify(message.error));
    return message.result;
  }
  async function evaluate(expression) {
    const reply = await send('Runtime.evaluate', { expression, returnByValue: true });
    assert.equal(reply.exceptionDetails, undefined, JSON.stringify(reply.exceptionDetails));
    return reply.result.value;
  }
  const motion = (value) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] });
  await send('Runtime.enable');
  await motion('reduce');
  await send('Page.navigate', { url: new URL('../index.html', import.meta.url).href });
  for (let i = 0; i < 65; i++) {
    if (await evaluate(`!!document.querySelector('#map-contours path') && !!document.querySelector('.hero-image img').naturalWidth`)) break;
    await wait(100);
  }
  const report = await evaluate(`(() => {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    function check(test, label) { if (!test) throw Error(label); }
    check($('.hero-image img').naturalWidth === 860, 'hero SVG loaded');
    check($$('#map-contours path').length === 17, 'map generated');
    check($('#telemetry-control').hidden, 'reduced motion freezes telemetry');
    $$('#theater-controls button').forEach((button, i, buttons) => {
      const previous = $('#map-contours path').getAttribute('d');
      button.click();
      check(button.getAttribute('aria-pressed') === 'true' && buttons.filter(el => el.getAttribute('aria-pressed') === 'true').length === 1, 'theater state');
      check($('#theater-name').textContent === ('0' + (i + 1) + ' / ' + button.textContent.slice(2).trim().toUpperCase()), 'theater name');
      check(!i || previous !== $('#map-contours path').getAttribute('d'), 'distinct map');
    });
    $$('#ordnance-controls button').forEach((button, i) => {
      button.click();
      check($('#ordnance-name').textContent.startsWith(button.textContent), 'ordnance name');
      check(parseInt($('#ordnance-radius').textContent) === [2, 4, 7, 10, 14][i], 'ordnance radius');
    });
    check($('#threat-meter').value === 0, 'initial detector score');
    const symptoms = $$('.audit input');
    symptoms.forEach((input, i) => {
      input.click();
      check($('#threat-meter').value === (i + 1) * 25, 'detector score increment');
    });
    check($('#threat-output span').textContent === 'TERMINAL PENCILSLOP', 'maximum detector score');
    symptoms.forEach(input => input.click());
    check($('#threat-meter').value === 0, 'detector reset');
    check($$('a[href^="#"]').every(link => document.getElementById(link.hash.slice(1))), 'anchor targets');
    const destinations = {
      discord: 'https://discord.gg/ew92V7w5xU',
      group: 'https://www.roblox.com/communities/570581477/Anti-pencil-slop-studios#!/about',
      play: 'https://www.roblox.com/games/117288602894424/Copperfield#!'
    };
    Object.entries(destinations).forEach(([id, url]) => {
      const link = $('#' + id + '-link');
      check(link.href === url && !link.hidden && $('#' + id + '-status').hidden, id + ' published destination');
    });
    check($$('[data-destination="play"]').every(cta => cta.href === destinations.play), 'play CTAs use the published destination');
    ['tiktok', 'ironfield'].forEach(id => check($('#' + id + '-link').hidden && !$('#' + id + '-status').hidden, id + ' placeholder stays unpublished'));
    $$('.game-card').forEach(card => {
      const [aegis, opfor] = card.querySelectorAll('.faction-toggle button');
      const panel = f => card.querySelector('.faction-panel[data-faction="' + f + '"]');
      check(!panel('aegis').hidden && panel('opfor').hidden, 'AEGIS briefing shown first');
      opfor.click();
      check(card.dataset.faction === 'opfor' && panel('aegis').hidden && !panel('opfor').hidden && opfor.getAttribute('aria-pressed') === 'true', 'OPFOR toggle');
      aegis.click();
      check(card.dataset.faction === 'aegis' && !panel('aegis').hidden, 'AEGIS toggle');
    });
    check($$('.game-card .status-badge').map(b => b.textContent).join('|') === 'Playable Milestone|In Active Development', 'status badges');
    check($$('.timeline li').length === 5, 'devlog timeline');
    return 'All 8 theaters, 5 ordnance choices, 2 faction toggles, detector states, site links, SVG and reduced motion passed.';
  })()`);
  console.log(report);
  const widths = [1440, 1160, 1024, 992, 800, 768, 688, 687, 430, 375, 320];
  async function checkWidths(page) {
    for (const width of widths) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
      await wait(50);
      assert.equal(await evaluate(`document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('main h1, main h2, main h3, main h4')].every(el => el.scrollWidth <= el.clientWidth + 2)`), true, `No layout overflow on ${page} at ${width}px`);
    }
  }
  await checkWidths('index.html');
  assert.deepEqual(await evaluate(`(() => {
    const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('nav');
    menu.click(); const opened = getComputedStyle(nav).display !== 'none';
    nav.querySelector('a').focus();
    nav.querySelector('a').dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    return [opened, getComputedStyle(nav).display, document.activeElement === menu];
  })()`), [true, 'none', true]);
  await motion('no-preference');
  await wait(100);
  assert.equal(await evaluate(`(() => {
    const button = document.querySelector('#telemetry-control');
    if (button.hidden) return false;
    button.click(); const paused = button.textContent === 'Resume';
    button.click(); return paused && button.textContent === 'Pause';
  })()`), true);
  await wait(4500);
  assert.equal(await evaluate(`document.querySelector('#purged').textContent !== '98.4%'`), true);
  await send('Emulation.clearDeviceMetricsOverride');
  await motion('reduce');
  await send('Page.navigate', { url: new URL('../ironfield.html', import.meta.url).href });
  for (let i = 0; i < 65; i++) {
    if (await evaluate(`document.querySelectorAll('.unit-card').length > 0 && !!document.querySelector('.hero-image img').naturalWidth`)) break;
    await wait(100);
  }
  console.log(await evaluate(`(() => {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    function check(test, label) { if (!test) throw Error(label); }
    const visible = () => $$('.unit-card').filter(card => !card.hidden);
    check($('.hero-image img').naturalWidth === 860, 'Ironfield SVG loaded');
    check($$('.unit-card').length === 19, '19 units');
    check($$('.unit-card .variant').length === 38, 'AEGIS and OPFOR variant per unit');
    check($$('.stat-bars div').length === 38 * 4, 'four ratings per variant');
    const filters = $$('#roster-filters button');
    check(filters.length === 9, 'All + 8 role filters');
    const expected = { all: 19, armor: 3, ifv: 3, shorad: 2, artillery: 3, logistics: 2, helicopters: 2, jets: 2, infantry: 2 };
    filters.forEach(button => {
      button.click();
      const count = visible().length;
      check(count === expected[button.dataset.filter], 'filter ' + button.dataset.filter);
      check(visible().every(card => button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter), 'filter match ' + button.dataset.filter);
      check($('#roster-count').textContent.startsWith('SHOWING ' + String(count).padStart(2, '0') + ' / 19'), 'roster count');
      check(filters.filter(b => b.getAttribute('aria-pressed') === 'true').length === 1, 'one active filter');
    });
    filters[0].click();
    const views = $$('#roster-factions button');
    const shown = f => getComputedStyle(visible()[0].querySelector('.variant-' + f)).display !== 'none';
    views.forEach(button => {
      button.click();
      const view = button.dataset.view;
      check($('#roster-grid').dataset.view === view, 'faction view ' + view);
      check(shown('aegis') === (view !== 'opfor') && shown('opfor') === (view !== 'aegis'), 'faction visibility ' + view);
    });
    views[0].click();
    check($$('a[href^="#"]').every(link => document.getElementById(link.hash.slice(1))), 'roster anchor targets');
    return 'Roster: 19 units, 9 filters, 3 faction views passed.';
  })()`));
  await checkWidths('ironfield.html');
  assert.deepEqual(errors, []);
  console.log('Eleven widths (320–1440px) on both pages, menu keyboard behavior and live telemetry passed with no JS exceptions.');
} finally {
  socket?.close();
  chrome.kill();
  await exited;
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
}