// Start screen (MSFS-style): pick an aircraft, a flying field, a challenge
// and graphics quality, see the model turning, then press Fly.
import { AIRCRAFT } from '../aircraft/index.js';
import { listedLocations, LOCATION } from '../sim/location.js';
import { QUALITY } from '../world/quality.js';
import { MODES, LEVELS } from '../game/challenges.js';

// Short tags for each field (the long description stays on the field's data).
const FIELD_INFO = {
  waterbeach: { badge: 'Real site', meta: 'Cambridgeshire · cricket pitch strip' },
  home: { badge: 'Made up', meta: 'Rolling country · grass strip' },
  impington: { badge: 'Real site', meta: 'Cambridgeshire · school playing fields' },
  glocknerhof: { badge: 'Real site', meta: 'Austria · valley grass runway' },
  reiteralm: { badge: 'Real site', meta: 'Austria · alpine meadow · snow in winter' },
  dolomites: { badge: 'Made up', meta: 'Dolomites · alpine lake · stone viaduct' },
  bohinj: { badge: 'Real site', meta: 'Slovenia · Ribčev Laz · Lake Bohinj' },
};
const ASSIST = { off: 'Manual', as3x: 'AS3X gyro', safe: 'SAFE' };

/** A short kind label for an aircraft, from its id. */
function kindOf(entry) {
  const id = entry.id;
  if (id.endsWith('-floats')) return 'Float plane';
  if (id.startsWith('arrows-') || id.includes('habu') || id.includes('futura')) return 'EDF jet';
  if (id === 'eflite-se5a-900') return 'Biplane';
  if (id.startsWith('buschtrottel-')) return 'Bush plane';
  if (id.startsWith('fms-super-cub')) return 'Super Cub';
  if (id === 'ft-mini-f22') return 'Pusher jet';
  if (id === 'hobbyzone-aeroscout') return 'Trainer';
  if (id === 'multiplex-easystar') return 'Glider';
  if (id === 'kestrel-3d') return '3D aerobat';
  return 'Model aircraft';
}

const spanText = (m) => (m < 1 ? `${Math.round(m * 1000)} mm` : `${m.toFixed(2)} m`);

function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null) e.append(c);
  return e;
}

/** A selectable row: title, optional meta line and a small badge. */
function pickItem({ title, meta, badge, titleText, onPick }) {
  return el('button', { type: 'button', class: 'pick-item', role: 'option', 'aria-selected': 'false', title: titleText || title, onclick: onPick },
    el('span', { class: 'pick-body' },
      el('span', { class: 'pick-title' }, title),
      meta ? el('span', { class: 'pick-meta' }, meta) : null),
    badge ? el('span', { class: 'pick-badge' }, badge) : null);
}

export class Splash {
  /**
   * @param {{ onAircraft(id: string): void, onField(id: string): void, onLaunch(value: string): void,
   *   onChallenge(id: string): void, onLevel(id: string): void, onGraphics(value: string): void,
   *   onTurn(): void, onStart(): void }} opts
   */
  constructor(opts) {
    this.opts = opts;
    this.root = document.getElementById('splash');
    this.aircraftList = document.getElementById('splash-aircraft');
    this.fieldList = document.getElementById('splash-field');
    this.nameEl = document.getElementById('splash-name');
    this.kindEl = document.getElementById('splash-kind');
    this.summaryEl = document.getElementById('splash-summary');
    this.specsEl = document.getElementById('splash-specs');
    this.countEl = document.getElementById('aircraft-count');
    this.statusEl = document.getElementById('splash-status');
    this.startEl = document.getElementById('start');
    // (Hides the challenge HUD and other in-game overlays behind the menu.)
    document.body.classList.add('splash-up');

    // Aircraft list.
    this.aircraftButtons = new Map();
    for (const a of AIRCRAFT) {
      const b = pickItem({
        title: a.name,
        meta: [kindOf(a), spanText(a.def.wingSpan), `${a.def.mass.toFixed(2)} kg`].filter(Boolean).join(' · '),
        titleText: a.summary,
        onPick: () => opts.onAircraft(a.id),
      });
      b.dataset.id = a.id;
      this.aircraftButtons.set(a.id, b);
      this.aircraftList.append(b);
    }

    // Field list.
    this.fieldButtons = new Map();
    for (const l of listedLocations(LOCATION.id)) {
      const info = FIELD_INFO[l.id] ?? {};
      const b = pickItem({
        title: l.name,
        meta: info.meta,
        badge: info.badge,
        titleText: l.summary,
        onPick: () => opts.onField(l.id),
      });
      b.dataset.id = l.id;
      this.fieldButtons.set(l.id, b);
      this.fieldList.append(b);
    }

    // Launch site (the options change with the field and the aircraft).
    const la = document.getElementById('splash-launch');
    la.addEventListener('change', (e) => opts.onLaunch(e.target.value));
    this.launchEl = la;

    // Challenge and difficulty.
    const c = document.getElementById('splash-challenge');
    for (const [k, m] of Object.entries(MODES)) c.append(new Option(m.title, k));
    c.addEventListener('change', (e) => {
      this.#showLevel(e.target.value !== 'none');
      opts.onChallenge(e.target.value);
    });
    this.challengeEl = c;
    const lv = document.getElementById('splash-level');
    for (const [k, t] of Object.entries(LEVELS)) lv.append(new Option(t, k));
    lv.addEventListener('change', (e) => opts.onLevel(e.target.value));
    this.levelEl = lv;
    this.levelRow = document.getElementById('splash-level-row');

    // Graphics quality.
    const g = document.getElementById('splash-graphics');
    for (const [k, q] of Object.entries(QUALITY)) g.append(new Option(q.name, k));
    g.addEventListener('change', (e) => opts.onGraphics(e.target.value));
    this.graphicsEl = g;

    // Upright on a phone: turn the screen now, not only on Fly.
    const turn = document.getElementById('splash-turn');
    turn.addEventListener('click', () => opts.onTurn());
    this.turnEl = turn;

    // Controls sheet.
    this.sheet = document.getElementById('controls-sheet');
    this.toggle = document.getElementById('controls-toggle');
    this.toggle.addEventListener('click', () => this.showControls(this.sheet.hidden));
    document.getElementById('controls-close').addEventListener('click', () => this.showControls(false));
    this.sheet.addEventListener('click', (e) => {
      if (e.target === this.sheet) this.showControls(false);
    });

    this.startEl.addEventListener('click', () => opts.onStart());
  }

  /** Mark one button in a pick list as chosen. */
  #mark(map, id) {
    for (const [key, b] of map) {
      const on = key === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  #showLevel(on) {
    this.levelRow.hidden = !on;
  }

  selectField(id) {
    this.#mark(this.fieldButtons, id);
  }

  /** Show this aircraft (a registry entry) in the stage and mark its row. */
  setAircraft(entry) {
    this.#mark(this.aircraftButtons, entry.id);
    const i = AIRCRAFT.findIndex((a) => a.id === entry.id);
    this.countEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(AIRCRAFT.length).padStart(2, '0')}`;
    this.kindEl.textContent = kindOf(entry);
    this.nameEl.textContent = entry.name;
    this.summaryEl.textContent = entry.summary;
    const def = entry.def;
    const prop = def.motor?.prop;
    const takeoff = def.floats ? 'Grass or water' : def.handLaunch ? 'Hand launch' : 'Runway or grass';
    const specs = [
      ['Wingspan', spanText(def.wingSpan)],
      ['Weight', `${def.mass.toFixed(2)} kg`],
      prop ? ['Prop', `${prop.diameterIn} × ${prop.pitchIn} in${prop.blades > 2 ? ` · ${prop.blades} blades` : ''}`] : null,
      ['Take-off', takeoff],
      ['Flight assist', ASSIST[entry.defaultAssist] ?? 'Manual'],
    ].filter(Boolean);
    this.specsEl.replaceChildren(
      ...specs.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v))),
    );
  }

  /** Fill the launch-site list and select one value. */
  setLaunch(options, value) {
    this.launchEl.replaceChildren(...Object.entries(options).map(([id, label]) => new Option(label, id)));
    this.launchEl.value = value;
  }

  setChallenge(value) {
    this.challengeEl.value = value;
    this.#showLevel(value !== 'none');
  }

  setLevel(value) {
    this.levelEl.value = value;
  }

  setGraphics(value) {
    this.graphicsEl.value = value;
  }

  setTurnVisible(can) {
    this.turnEl.classList.toggle('can', !!can);
  }

  status(text) {
    this.statusEl.textContent = text;
  }

  showControls(open) {
    this.sheet.hidden = !open;
    this.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) document.getElementById('controls-close').focus();
    else this.toggle.focus();
  }

  dispose() {
    this.sheet.hidden = true;
    document.body.classList.remove('splash-up');
  }
}
