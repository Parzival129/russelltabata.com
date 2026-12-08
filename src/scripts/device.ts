// ─────────────────────────────────────────────────────────────
//  Shared device controller.
//  Every skin is just artwork: any element with [data-action]
//  is a button. This file owns menu state, renders the screen,
//  handles keyboard input, skin/mode switching and 3D tilt.
// ─────────────────────────────────────────────────────────────
import { pixelIcon } from './pixelIcons';

type Section = { id: string; label: string; jp: string; icon: string };
type Proj = { slug: string; title: string; jp: string; subtitle: string };
type View = 'off' | 'boot' | 'menu' | 'projects' | 'loading' | 'term' | 'chill';

const data = JSON.parse(document.getElementById('device-data')!.textContent!) as {
  sections: Section[];
  projects: Proj[];
};

const stage = document.querySelector<HTMLElement>('[data-stage]')!;
const devices = [...stage.querySelectorAll<HTMLElement>('[data-skin]')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const webgl = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
})();
// organizer = flat illustration; dictionary = 3D model (needs WebGL)
const SKINS = webgl ? ['organizer', 'jisho'] : ['organizer'];
const KONAMI = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a', 'start'];
const COLS = 3;

const state = {
  skin: SKINS[0],
  mode: 'flat' as 'flat' | '3d',
  view: 'boot' as View,
  menuIdx: 0,
  projIdx: 0,
  term: [] as string[],
  input: '',
  shell: 'rt129',
  hist: [] as string[], // terminal command history (▲/▼)
  histIdx: 0,
  seq: [] as string[],
  loadingLabel: '',
  busy: false,
};

const timers: number[] = [];
const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
const clearTimers = () => timers.splice(0).forEach(clearTimeout);

// ── helpers ──────────────────────────────────────────────────
const active = () => devices.find((d) => d.dataset.skin === state.skin) ?? devices[0];
let screenOverride: HTMLElement | null = null;
const screenEl = () => screenOverride ?? active().querySelector<HTMLElement>('[data-screen]')!;
// every string that reaches innerHTML goes through esc() (terminal lines are pre-escaped in runCommand)
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

// projects list has a leading "view all" row
const projRows = () => [{ slug: '__all', title: 'View all', jp: '一覧', subtitle: 'scroll to the shelf' }, ...data.projects];

// ── screen views ─────────────────────────────────────────────
const views: Record<View, () => string> = {
  off: () => `<div class="scr-off"></div>`,

  boot: () => `
    <div class="scr-boot">
      <div class="scr-logo">${pixelIcon('field')}<span>TABATA RT-129</span></div>
      <p>MEM CHECK 640K ........ OK</p>
      <p>LCD ................... OK</p>
      <p>LOADING 目録 ...</p>
      <div class="scr-progress"><i></i></div>
    </div>`,

  menu: () => `
    <div class="scr-bar"><span>${state.skin === 'jisho' ? 'MENU 目録' : '目録 MENU'}</span><span>${clock()}</span></div>
    <div class="scr-grid">
      ${data.sections
        .map(
          (s, i) => `
        <button class="tile ${i === state.menuIdx ? 'sel' : ''}" data-scr="menu:${i}" tabindex="-1" aria-label="${esc(s.label)}">
          <span class="tile-n">${i + 1}</span>
          ${pixelIcon(s.icon)}
          <b>${esc(s.jp)}</b><small>${esc(s.label)}</small>
        </button>`,
        )
        .join('')}
    </div>
    <div class="scr-foot"><span>✥ move</span><span>A/ENTER select</span><span>X term</span></div>`,

  projects: () => {
    const rows = projRows();
    const start = Math.max(0, Math.min(state.projIdx - 2, rows.length - 5));
    return `
    <div class="scr-bar"><span>作品 PROJECTS</span><span>${state.projIdx + 1}/${rows.length}</span></div>
    <div class="scr-list">
      ${rows
        .slice(start, start + 5)
        .map((p, k) => {
          const i = start + k;
          return `<button class="row ${i === state.projIdx ? 'sel' : ''}" data-scr="proj:${i}" tabindex="-1">
            <span class="caret">${i === state.projIdx ? '▶' : ''}</span>
            <span class="row-t">${esc(p.title)}</span><span class="row-jp">${esc(p.jp)}</span>
          </button>`;
        })
        .join('')}
    </div>
    <div class="scr-foot"><span>▲▼ move</span><span>A open</span><span>B back</span></div>`;
  },

  loading: () => `
    <div class="scr-loading">
      <p class="blink">LOADING</p>
      <p class="big">${esc(state.loadingLabel)}</p>
      <div class="scr-progress"><i></i></div>
    </div>`,

  term: () => `
    <div class="scr-term">
      ${state.term.slice(-9).map((l) => `<p>${l}</p>`).join('')}
      <p class="in">${state.shell}&gt; ${esc(state.input)}<i class="cursor"></i></p>
    </div>`,

  chill: () => `
    <div class="scr-graph">
      <svg viewBox="0 0 96 64" preserveAspectRatio="none" aria-hidden="true">
        <path class="axes" d="M0 32H96M48 0V64$M0 31v2M8 31v2M16 31v2M24 31v2M32 31v2M40 31v2M48 31v2M56 31v2M64 31v2M72 31v2M80 31v2M88 31v2M96 31v2$M47 0h2M47 8h2M47 16h2M47 24h2M47 32h2M47 40h2M47 48h2M47 56h2M47 64h2" />
        <polyline class="plot" pathLength="1" points="0,32.0 2,26.3 4,20.9 6,16.4 8,12.9 10,10.7 12,10.0 14,10.8 16,13.1 18,16.6 20,21.3 22,26.6 24,32.4 26,38.1 28,43.4 30,47.9 32,51.3 34,53.4 36,54.0 38,53.1 40,50.7 42,47.1 44,42.4 46,37.0 48,31.3 50,25.6 52,20.3 54,15.9 56,12.5 58,10.5 60,10.0 62,11.0 64,13.4 66,17.2 68,21.9 70,27.3 72,33.1 74,38.8 76,44.0 78,48.4 80,51.6 82,53.5 84,54.0 86,52.9 88,50.4 90,46.6 92,41.8 94,36.3 96,30.6" />
      </svg>
      <p class="graph-t">Y1=sin(X)</p>
    </div>`,
};

function render() {
  const el = screenEl();
  el.dataset.view = state.view;
  el.innerHTML = views[state.view]();
  const term = el.querySelector('.scr-term');
  if (term) term.scrollTop = term.scrollHeight;
}

function setView(v: View) {
  state.view = v;
  render();
}

// ── navigation ───────────────────────────────────────────────
function goSection(id: string, label?: string) {
  const sec = data.sections.find((s) => s.id === id);
  state.loadingLabel = label ?? (sec ? (state.skin === 'jisho' ? `→ ${sec.label} ${sec.jp}` : `→ ${sec.jp} ${sec.label}`) : `→ ${id}`);
  clearTimers();
  setView('loading');
  later(
    () => {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      later(() => setView('menu'), 500);
    },
    reduceMotion ? 50 : 750,
  );
}

function openProject(slug: string) {
  state.loadingLabel = '→ ' + (data.projects.find((p) => p.slug === slug)?.title ?? slug);
  clearTimers();
  setView('loading');
  later(() => {
    location.hash = `#/projects/${slug}`;
    later(() => setView('projects'), 300);
  }, reduceMotion ? 50 : 600);
}

function boot() {
  clearTimers();
  setView('boot');
  later(() => setView('menu'), reduceMotion ? 100 : 1300);
}

// ── terminal ─────────────────────────────────────────────────
const print = (...lines: string[]) => state.term.push(...lines);

function openTerm(fresh = false) {
  // cancel any pending boot / loading transition, or it would flip the screen back to the menu
  clearTimers();
  if (fresh || state.term.length === 0) {
    state.shell = 'rt129';
    state.term = ['RT-129 MONITOR v1.29', "type 'help' ↵"];
  }
  state.input = '';
  setView('term');
}

function bootNue() {
  clearTimers();
  state.shell = 'nue';
  state.term = [];
  state.input = '';
  setView('term');
  const lines = [
    'GRUB loading.',
    "Booting 'Nue'",
    '[gdt] kernel/user segments ok',
    '[idt] 32 exc + 16 irq remapped',
    '[pmm] 4KiB frames: 32512 free',
    '[kbd] ps/2 ready',
    '鵺 nue 0.1 — you found it :)',
  ];
  lines.forEach((l, i) =>
    later(() => {
      print(l);
      if (state.view === 'term') render();
    }, (reduceMotion ? 10 : 260) * (i + 1)),
  );
}

// loose name matching: hyphens/spaces optional and a prefix is enough
// ("fpga", "fpgaminer", "ironman"), since the dictionary's keyboard has no '-' key
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function findProject(q?: string) {
  if (!q) return undefined;
  const n = norm(q);
  if (n.length < 2) return undefined;
  return (
    data.projects.find((p) => norm(p.slug) === n || norm(p.title) === n) ??
    data.projects.find((p) => norm(p.slug).startsWith(n) || norm(p.title).startsWith(n))
  );
}
function findSection(q: string | undefined, ids: string[]) {
  if (!q) return undefined;
  const n = norm(q);
  return n.length < 2 ? undefined : ids.find((id) => id === n) ?? ids.find((id) => id.startsWith(n));
}

function runCommand(raw: string) {
  const cmd = raw.trim().toLowerCase();
  print(`${state.shell}&gt; ${esc(raw)}`);
  if (cmd && state.hist.at(-1) !== cmd) state.hist.push(cmd);
  state.histIdx = state.hist.length;
  const [c, arg] = cmd.split(/\s+/);
  const secIds = data.sections.map((s) => s.id).concat('heritage');
  if (!c) return;
  if (c === 'help') print('ls · cd &lt;sec&gt; · open &lt;proj&gt;', 'whoami · uname · clear · exit');
  else if (c === 'ls') print(arg === 'projects' ? data.projects.map((p) => p.slug).join(' ') : secIds.join(' '));
  else if (c === 'whoami') print('russell — comp eng @ uoft', 'cpus · fpgas · tiny computers');
  else if (c === 'uname') print(state.shell === 'nue' ? 'Nue 0.1 i386 multiboot' : state.skin === 'jisho' ? 'RT-129 電子辞書 OS' : 'RT-129 8-bit organizer OS');
  else if (c === 'clear') state.term = [];
  else if (c === 'exit' || c === 'quit') return setView('menu');
  else if (c === 'sudo') print('nice try.');
  else if (c === 'konnichiwa' || c === 'こんにちは' || c === 'hello' || c === 'hi') print('こんにちは！ welcome ✿');
  else if (c === 'cd' || c === 'open') {
    const sec = findSection(arg, secIds);
    const proj = c === 'open' ? findProject(arg) : undefined;
    if (sec) return goSection(sec);
    if (proj) return openProject(proj.slug);
    print(arg ? `${esc(arg)}: not found — try 'ls'` : `usage: ${c} &lt;name&gt;`);
  } else if (secIds.includes(c)) return goSection(c);
  else if (findProject(c) && norm(c).length >= 3) return openProject(findProject(c)!.slug);
  else print(`${esc(c)}: command not found`);
}

// ── input dispatch ───────────────────────────────────────────
function trackSeq(a: string): boolean {
  state.seq.push(a);
  if (state.seq.length > KONAMI.length) state.seq.shift();
  if (KONAMI.every((k, i) => state.seq[i] === k)) {
    state.seq = [];
    bootNue();
    return true;
  }
  return false;
}
// while the code is being entered, A/B shouldn't navigate away
const midSequence = () => {
  const s = state.seq;
  for (let n = Math.min(s.length, KONAMI.length); n >= 6; n--) {
    if (s.slice(-n).every((k, i) => k === KONAMI[i])) return true;
  }
  return false;
};

function act(action: string) {
  if (!action) return;
  const [verb, arg] = action.split(':');

  // ---- seq tracking (dpad + a/b/start)
  if (['up', 'down', 'left', 'right', 'a', 'b', 'start'].includes(verb)) {
    if (trackSeq(verb)) return;
    if ((verb === 'a' || verb === 'b') && midSequence()) return;
  }

  if (verb === 'power') {
    if (state.view === 'off' || arg === 'on') boot();
    else {
      clearTimers();
      setView('off');
    }
    return;
  }
  if (state.view === 'off') {
    if (verb === 'start' || verb === 'a' || verb === 'ok') boot();
    else if (verb === 'term') openTerm(); // the terminal key wakes the screen straight into the terminal
    return;
  }

  // direct jumps work from anywhere
  if (verb === 'go') return goSection(arg);
  if (verb === 'term') return state.view === 'term' ? setView('menu') : openTerm();
  if (verb === 'chill') return setView(state.view === 'chill' ? 'menu' : 'chill');
  if (verb === 'menu' || verb === 'home') {
    clearTimers();
    return setView('menu');
  }
  if (verb === 'num') {
    const i = Number(arg) - 1;
    if (state.view === 'term') return typeChar(arg);
    if (i >= 0 && i < data.sections.length) {
      state.menuIdx = i;
      return select();
    }
    if (arg === '0') return setView('menu');
    return;
  }

  // terminal captures typing
  if (state.view === 'term') {
    if (verb === 'key') return typeChar(arg === 'space' ? ' ' : arg);
    if (verb === 'bs') {
      state.input = state.input.slice(0, -1);
      return render();
    }
    if (verb === 'ok' || verb === 'a' || verb === 'enter') {
      const line = state.input;
      state.input = '';
      runCommand(line);
      if (state.view === 'term') render();
      return;
    }
    if (verb === 'back' || verb === 'b') return setView('menu');
    // ▲/▼ walk the command history
    if ((verb === 'up' || verb === 'down') && state.hist.length) {
      state.histIdx = Math.max(0, Math.min(state.hist.length, state.histIdx + (verb === 'up' ? -1 : 1)));
      state.input = state.hist[state.histIdx] ?? '';
      return render();
    }
    return;
  }

  switch (state.view) {
    case 'boot':
    case 'loading':
      return;
    case 'chill':
      if (verb === 'b' || verb === 'back' || verb === 'start') setView('menu');
      return;
    case 'menu': {
      const n = data.sections.length;
      if (verb === 'left') state.menuIdx = (state.menuIdx - 1 + n) % n;
      else if (verb === 'right' || verb === 'select') state.menuIdx = (state.menuIdx + 1) % n;
      else if (verb === 'up') state.menuIdx = (state.menuIdx - COLS + n) % n;
      else if (verb === 'down') state.menuIdx = (state.menuIdx + COLS) % n;
      else if (verb === 'ok' || verb === 'a' || verb === 'enter') return select();
      else if (verb === 'start') return setView('chill');
      else if (verb === 'key' && arg) {
        // typing a letter on the menu jumps to the terminal
        openTerm();
        return typeChar(arg === 'space' ? ' ' : arg);
      } else return;
      return render();
    }
    case 'projects': {
      const n = projRows().length;
      if (verb === 'up' || verb === 'left') state.projIdx = (state.projIdx - 1 + n) % n;
      else if (verb === 'down' || verb === 'right' || verb === 'select') state.projIdx = (state.projIdx + 1) % n;
      else if (verb === 'ok' || verb === 'a' || verb === 'enter') {
        const row = projRows()[state.projIdx];
        return row.slug === '__all' ? goSection('projects') : openProject(row.slug);
      } else if (verb === 'back' || verb === 'b') return setView('menu');
      else return;
      return render();
    }
  }
}

function select() {
  const sec = data.sections[state.menuIdx];
  if (sec.id === 'projects') {
    state.projIdx = 0;
    return setView('projects');
  }
  goSection(sec.id);
}

function typeChar(ch: string) {
  if (state.input.length < 28) state.input += ch.toLowerCase();
  render();
}

// ── wire up buttons ──────────────────────────────────────────
function press(el: Element) {
  el.classList.add('pressed');
  setTimeout(() => el.classList.remove('pressed'), 140);
}

stage.addEventListener('click', (e) => {
  const t = e.target as Element;
  const scr = t.closest<HTMLElement>('[data-scr]');
  if (scr) {
    const [kind, i] = scr.dataset.scr!.split(':');
    if (kind === 'menu') {
      state.menuIdx = Number(i);
      return select();
    }
    if (kind === 'proj') {
      state.projIdx = Number(i);
      return act('ok');
    }
  }
  const btn = t.closest<HTMLElement>('[data-action]');
  if (btn && stage.contains(btn)) {
    press(btn);
    act(btn.dataset.action!);
  }
});
// SVG buttons (role=button) need keyboard activation
stage.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (state.view === 'term') return; // terminal owns Enter/Space
  if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('[data-action][role="button"]')) {
    e.preventDefault();
    e.stopPropagation();
    press(t);
    act(t.dataset.action!);
  }
});

// physical keyboard while the device has focus
const keyMap: Record<string, string> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Enter: 'ok',
  Escape: 'back',
  Backspace: 'bs',
};
stage.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target as HTMLElement;
  if (t.closest('[data-switcher]')) return;
  if (state.view !== 'term' && t.matches('[data-action][role="button"]') && (e.key === 'Enter' || e.key === ' ')) return;
  let a = keyMap[e.key];
  if (state.view === 'term') {
    if (e.key.length === 1) a = `key:${e.key === ' ' ? 'space' : e.key}`;
  } else {
    if (e.key === 'Backspace') a = 'back';
    if (/^[0-9]$/.test(e.key)) a = `num:${e.key}`;
    if (e.key === '`' || e.key === 't') a = 'term';
    if (e.key === 'b') a = 'b';
    if (e.key === 'a') a = 'a';
    if (e.key === 's') a = 'start';
  }
  if (a) {
    e.preventDefault();
    act(a);
  }
});

// ── skin / mode switching ────────────────────────────────────
const params = new URLSearchParams(location.search);
const saved = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

const slot = stage.querySelector<HTMLElement>('[data-slot]')!;
const glWrap = stage.querySelector<HTMLElement>('[data-gl]')!;
type Hero = Awaited<ReturnType<typeof import('./three/hero').mountHero>>;
let hero: Hero | null = null;
let heroLoading: Promise<void> | null = null;

// without WebGL the 3D dictionary isn't offered
document.querySelectorAll<HTMLElement>('[data-set-skin]').forEach((b) => (b.hidden = !SKINS.includes(b.dataset.setSkin!)));

function applySkin(skin: string) {
  if (!SKINS.includes(skin)) skin = SKINS[0];
  state.skin = skin;
  devices.forEach((d) => (d.hidden = d.dataset.skin !== skin));
  stage.dataset.activeSkin = skin;
  document.querySelectorAll<HTMLElement>('[data-set-skin]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setSkin === skin)));
  document.querySelectorAll<HTMLElement>('[data-fig-name]').forEach((el) => (el.textContent = el.dataset[skin === 'jisho' ? 'figJisho' : 'figOrganizer'] ?? ''));
  save('rt-skin', skin);
  applyMode(skin === 'jisho' ? '3d' : 'flat');
}

async function applyMode(mode: string) {
  state.mode = mode === '3d' && webgl ? '3d' : 'flat';
  stage.dataset.mode = state.mode;
  if (state.mode === '3d') {
    slot.hidden = true;
    glWrap.hidden = false;
    if (!hero && !heroLoading) {
      stage.dataset.loading = '';
      heroLoading = import('./three/hero').then(async ({ mountHero }) => {
        hero = await mountHero(glWrap, state.skin, {
          act,
          setScreen: (el) => {
            screenOverride = el;
            if (el) render();
          },
        });
        delete stage.dataset.loading;
        heroLoading = null;
        if (state.mode !== '3d') teardown3d();
      });
    }
  } else {
    teardown3d();
    slot.hidden = false;
    glWrap.hidden = true;
    fit();
    render();
  }
}
function teardown3d() {
  if (hero) {
    hero.dispose();
    hero = null;
  }
  screenOverride = null;
}

document.querySelectorAll<HTMLElement>('[data-set-skin]').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.dataset.setSkin === state.skin) return;
    applySkin(b.dataset.setSkin!);
    boot();
    syncUrl();
  }),
);
document.querySelector('[data-reset-view]')?.addEventListener('click', () => hero?.resetView());
// keyboard focus follows the pointer into the 3D view
glWrap.addEventListener('pointerdown', () => glWrap.focus({ preventScroll: true }));

function syncUrl() {
  if (!params.has('device')) return;
  params.set('device', state.skin);
  params.delete('mode');
  history.replaceState(null, '', `${location.pathname}?${params}${location.hash}`);
}

// ── responsive scale (2D) ────────────────────────────────────
const wide = matchMedia('(min-width: 961px)');
const mac = document.documentElement.dataset.platform === 'mac';
function fit() {
  const d = active();
  const w = Number(d.dataset.w);
  const h = Number(d.dataset.h);
  const availW = stage.clientWidth;
  // macOS desktop: the flat stage grows to fit the device, so size it by the
  // column width, capped by the window height (short, wide laptop screens)
  const availH = mac && wide.matches ? Math.max(380, window.innerHeight * 0.92) : Math.max(380, stage.clientHeight || window.innerHeight * 0.75);
  const s = Math.min(availW / w, availH / h, 1);
  d.style.setProperty('--s', String(s));
  const sc = d.querySelector<HTMLElement>('.device-scale')!;
  sc.style.width = `${w}px`;
  sc.style.height = `${h}px`;
  slot.style.width = `${w * s}px`;
  slot.style.height = `${h * s}px`;
}
new ResizeObserver(fit).observe(stage);
window.addEventListener('resize', fit);

// ── clock tick on menu ───────────────────────────────────────
setInterval(() => state.view === 'menu' && render(), 30_000);

// ── init ─────────────────────────────────────────────────────
applySkin(params.get('device') ?? saved('rt-skin') ?? 'jisho');
boot();
