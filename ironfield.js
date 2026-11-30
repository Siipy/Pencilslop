'use strict';

// Ironfield roster. PROVISIONAL: unit designations are working names and every
// stat is a placeholder balance value (1–10). Replace them with the dev build's
// numbers before treating this page as a reference.
const ironfieldCategories = Object.freeze([
  { id: 'armor', label: 'Armor' },
  { id: 'ifv', label: 'IFV' },
  { id: 'shorad', label: 'SHORAD' },
  { id: 'artillery', label: 'Artillery' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'helicopters', label: 'Helicopters' },
  { id: 'jets', label: 'Strike Jets' },
  { id: 'infantry', label: 'Infantry' }
]);

// Each slot pairs the AEGIS and OPFOR answer to the same battlefield job.
// Stat order: [armor, firepower, mobility, optics].
const ironfieldUnits = Object.freeze([
  { category: 'armor', role: 'Main battle tank', brief: 'The line holder. Breaks armored pushes and anchors every assault.',
    aegis: { name: 'Bastion', stats: [9, 8, 5, 8], note: 'Thermal sights and a stabilized gun reward long, steady engagements.' },
    opfor: { name: 'Grom', stats: [8, 9, 6, 6], note: 'Lower profile and a faster autoloader. It wants to close the distance.' } },
  { category: 'armor', role: 'Light recon tank', brief: 'Fast screening armor that finds the enemy line before the heavies commit.',
    aegis: { name: 'Kestrel', stats: [5, 5, 8, 9], note: 'Mast optics spot through tree lines without breaking cover.' },
    opfor: { name: 'Lynx', stats: [5, 6, 9, 6], note: 'Amphibious hull. It takes river crossings other armor has to bridge.' } },
  { category: 'armor', role: 'Missile tank destroyer', brief: 'Long-range anti-armor overwatch. Fragile up close, lethal at distance.',
    aegis: { name: 'Halberd', stats: [4, 9, 6, 8], note: 'Top-attack missiles punish tanks parked in the open.' },
    opfor: { name: 'Volk', stats: [5, 9, 6, 7], note: 'Twin rails fire a salvo to beat active protection.' } },
  { category: 'ifv', role: 'Tracked IFV', brief: 'Carries a full squad into contact and supports it with an autocannon.',
    aegis: { name: 'Bulwark', stats: [6, 6, 7, 7], note: 'Extra armor modules trade speed for survivability.' },
    opfor: { name: 'Taiga', stats: [5, 7, 7, 6], note: 'A 30 mm gun and an ATGM rail on one turret.' } },
  { category: 'ifv', role: 'Wheeled 8×8 carrier', brief: 'Road-fast infantry transport for flanks and quick reinforcement.',
    aegis: { name: 'Ranger', stats: [4, 4, 9, 6], note: 'Highest road speed in the AEGIS motor pool.' },
    opfor: { name: 'Vepr', stats: [4, 5, 9, 5], note: 'Remote weapon station with a heavy MG.' } },
  { category: 'ifv', role: 'Scout vehicle', brief: 'Line-of-sight reconnaissance. Spots targets for every other unit in the battlegroup.',
    aegis: { name: 'Sentinel', stats: [3, 3, 8, 10], note: 'Extended sensor mast with the longest spotting radius in the roster.' },
    opfor: { name: 'Sokol', stats: [3, 4, 8, 9], note: 'Launches a short-lived recon drone to look over ridgelines.' } },
  { category: 'shorad', role: 'Gun/missile SHORAD', brief: 'Mobile air defense that keeps helicopters and jets off the advance.',
    aegis: { name: 'Canopy', stats: [4, 7, 7, 9], note: 'Radar-cued cannon. Strong against helicopters at short range.' },
    opfor: { name: 'Zarya', stats: [5, 8, 6, 8], note: 'Paired guns and missiles cover low and medium altitude.' } },
  { category: 'shorad', role: 'Missile SHORAD', brief: 'Wider-area air umbrella. It needs a spotter or radar time to lock.',
    aegis: { name: 'Picket', stats: [3, 8, 6, 9], note: 'Fire-and-forget missiles that keep firing after it relocates.' },
    opfor: { name: 'Burya', stats: [4, 9, 5, 8], note: 'Longest engagement range, slowest to pack up.' } },
  { category: 'artillery', role: 'Self-propelled howitzer', brief: 'Indirect fire on spotted targets. It hits only what someone else can see.',
    aegis: { name: 'Longbow', stats: [4, 9, 5, 5], note: 'Precision rounds cut scatter on spotted targets.' },
    opfor: { name: 'Molot', stats: [5, 9, 4, 4], note: 'Larger magazine for sustained barrages.' } },
  { category: 'artillery', role: 'Rocket artillery', brief: 'Area saturation that breaks infantry and soft vehicles.',
    aegis: { name: 'Tempest', stats: [3, 10, 6, 4], note: 'A quick reload pod lets it shoot and move again.' },
    opfor: { name: 'Kaskad', stats: [3, 10, 5, 4], note: 'Wider salvo footprint that is harder to dodge.' } },
  { category: 'artillery', role: 'Mortar carrier', brief: 'Close indirect support that keeps up with the assault line.',
    aegis: { name: 'Anvil', stats: [5, 6, 7, 5], note: 'Smoke and illumination rounds as standard.' },
    opfor: { name: 'Kosa', stats: [5, 7, 7, 4], note: 'Heavier bomb that trades rate of fire for damage.' } },
  { category: 'logistics', role: 'Supply truck', brief: 'Rearms vehicles in the field. No supply, no sustained fight.',
    aegis: { name: 'Mule', stats: [2, 1, 8, 4], note: 'Drops a forward ammo point that the battlegroup can share.' },
    opfor: { name: 'Yak', stats: [3, 1, 7, 4], note: 'Larger cargo bed that holds more rearm charges.' } },
  { category: 'logistics', role: 'Recovery & repair', brief: 'Repairs damaged vehicles and returns disabled ones to the fight.',
    aegis: { name: 'Wrench', stats: [6, 2, 6, 5], note: 'The fastest field repair in the roster.' },
    opfor: { name: 'Tyaga', stats: [7, 2, 5, 4], note: 'Tows disabled armor out of the line of fire.' } },
  { category: 'helicopters', role: 'Attack helicopter', brief: 'Hunts armor from behind cover. It has to respect SHORAD.',
    aegis: { name: 'Kite', stats: [4, 9, 9, 9], note: 'Mast-mounted sight lets it fire from behind terrain.' },
    opfor: { name: 'Strizh', stats: [5, 9, 8, 7], note: 'Armored cockpit and heavy rocket pods.' } },
  { category: 'helicopters', role: 'Utility transport', brief: 'Air-assaults a squad onto objectives and resupplies cut-off units.',
    aegis: { name: 'Heron', stats: [3, 3, 9, 6], note: 'Door guns and a flare dispenser.' },
    opfor: { name: 'Volna', stats: [4, 3, 8, 5], note: 'Carries a larger assault squad.' } },
  { category: 'jets', role: 'Multirole strike jet', brief: 'Off-map strike called onto spotted targets, with a cooldown.',
    aegis: { name: 'Falchion', stats: [3, 9, 10, 8], note: 'Precision-guided bombs with a tight impact zone.' },
    opfor: { name: 'Krechet', stats: [3, 9, 10, 7], note: 'Stand-off missiles launched from outside SHORAD range.' } },
  { category: 'jets', role: 'Close air support jet', brief: 'Low, slow, armored gun runs over the front line.',
    aegis: { name: 'Mattock', stats: [6, 10, 7, 6], note: 'Rotary cannon strafe that shreds light armor.' },
    opfor: { name: 'Kuvalda', stats: [6, 9, 7, 6], note: 'Unguided rocket salvos over a wide footprint.' } },
  { category: 'infantry', role: 'Rifle section', brief: 'Holds buildings and tree lines, and spots for the battlegroup.',
    aegis: { name: 'Rifle Section', stats: [2, 4, 4, 7], note: 'Carries binoculars that extend spotting range.' },
    opfor: { name: 'Motor Rifle Squad', stats: [2, 5, 4, 5], note: 'Larger squad that is harder to pin down.' } },
  { category: 'infantry', role: 'Anti-armor team', brief: 'Man-portable missiles that ambush armor from cover.',
    aegis: { name: 'Lance Team', stats: [1, 8, 3, 7], note: 'Top-attack launcher with a long lock time.' },
    opfor: { name: 'Rapira Team', stats: [1, 8, 3, 6], note: 'Tandem warhead that beats reactive armor.' } }
]);

const statLabels = ['Armor', 'Firepower', 'Mobility', 'Optics'];

function renderRoster() {
  const grid = document.getElementById('roster-grid');
  if (!grid) return;
  const filters = document.getElementById('roster-filters');
  const factions = document.getElementById('roster-factions');
  const count = document.getElementById('roster-count');
  const categoryLabel = Object.fromEntries(ironfieldCategories.map(({ id, label }) => [id, label]));
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function variant(faction, unit) {
    const side = el('div', `variant variant-${faction}`);
    side.dataset.faction = faction;
    const head = el('p', 'variant-head mono');
    head.append(el('span', 'faction-chip', faction.toUpperCase()), el('span', '', 'PROVISIONAL'));
    const name = el('h4', '', unit.name);
    const stats = el('dl', 'stat-bars');
    unit.stats.forEach((value, i) => {
      const row = el('div');
      row.style.setProperty('--value', value);
      const bar = el('span', 'bar');
      bar.setAttribute('aria-hidden', 'true');
      row.append(el('dt', '', statLabels[i]), el('dd', '', `${value}/10`), bar);
      stats.append(row);
    });
    side.append(head, name, stats, el('p', 'variant-note', unit.note));
    return side;
  }

  const cards = ironfieldUnits.map((unit, index) => {
    const card = el('article', 'unit-card');
    card.dataset.category = unit.category;
    const code = `IF-${String(index + 1).padStart(2, '0')}`;
    const tag = el('p', 'card-tag mono');
    tag.append(el('span', '', `${code} // ${categoryLabel[unit.category].toUpperCase()}`), el('span', 'unit-index', `${index + 1}/${ironfieldUnits.length}`));
    card.append(tag, el('h3', '', unit.role), el('p', 'unit-brief', unit.brief));
    const compare = el('div', 'variants');
    compare.append(variant('aegis', unit.aegis), variant('opfor', unit.opfor));
    card.append(compare);
    return card;
  });
  grid.replaceChildren(...cards);

  const filterButtons = [{ id: 'all', label: 'All' }, ...ironfieldCategories].map(({ id, label }) => {
    const button = el('button', '', label);
    button.type = 'button';
    button.dataset.filter = id;
    const total = id === 'all' ? ironfieldUnits.length : ironfieldUnits.filter((unit) => unit.category === id).length;
    button.append(el('span', 'filter-count', String(total)));
    return button;
  });
  filters.replaceChildren(...filterButtons);

  let activeFilter = 'all';
  let activeFaction = 'compare';
  function sync() {
    let shown = 0;
    cards.forEach((card) => {
      const visible = activeFilter === 'all' || card.dataset.category === activeFilter;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    grid.dataset.view = activeFaction;
    filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
    factions.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.view === activeFaction)));
    const view = activeFaction === 'compare' ? 'AEGIS VS OPFOR' : activeFaction.toUpperCase();
    count.textContent = `SHOWING ${String(shown).padStart(2, '0')} / ${ironfieldUnits.length} UNITS // ${view}`;
  }
  filterButtons.forEach((button) => button.addEventListener('click', () => { activeFilter = button.dataset.filter; sync(); }));
  factions.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => { activeFaction = button.dataset.view; sync(); }));
  sync();
}

renderRoster();
