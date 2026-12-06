// Hotspots on the original organizer artwork (public/art/organizer.webp),
// in the image's pixel space. Each one becomes an invisible button in
// Organizer.astro; `action` is dispatched by scripts/device.ts.

export const VB: [number, number, number, number] = [95, 120, 1030, 990];
export const lcd = { x: 686, y: 250, w: 318, h: 210 };

/** centre (x, y), size (w, h), corner radius r */
export interface Hot {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  action: string;
  aria: string;
}

const hot = (x: number, y: number, w: number, h: number, action: string, aria: string, r = Math.min(h / 2, 12)): Hot => ({ x, y, w, h, r, action, aria });
const fn = (x: number, y: number, action: string, aria: string) => hot(x, y, 54, 34, action, aria);
const letter = (l: string, x: number, y: number) => hot(x, y, 50, 28, `key:${l}`, `Letter ${l}`);
const key = (x: number, y: number, action: string, aria: string) => hot(x, y, 64, 36, action, aria);
const num = (n: string, x: number, y: number, aria = `Number ${n}`) => key(x, y, `num:${n}`, aria);
const game = (x: number, y: number, action: string, aria: string, w = 56, h = 80) => hot(x, y, w, h, action, aria, 8);

export const hotspots: Hot[] = [
  // ── left panel ──
  hot(185, 245, 58, 32, 'power:on', 'Power on'),
  hot(185, 306, 58, 32, 'power', 'Power off'),
  fn(255, 245, 'go:education', 'Education'),
  fn(319, 245, 'go:experience', 'Experience'),
  fn(384, 245, 'go:contact', 'Contact'),
  fn(447, 245, 'go:awards', 'Awards'),
  fn(255, 306, 'go:about', 'About'),
  fn(319, 306, 'go:projects', 'Projects'),
  fn(384, 306, 'go:heritage', 'Heritage'),
  fn(447, 306, 'term', 'Terminal'),
  hot(184, 358, 46, 26, 'term', 'Terminal'),
  hot(248, 358, 46, 26, 'select', 'Next item'),
  hot(312, 358, 46, 26, 'back', 'Back'),
  hot(205, 420, 86, 44, 'up', 'Up'),
  hot(293, 420, 86, 44, 'down', 'Down'),
  hot(402, 395, 64, 68, 'left', 'Left'),
  hot(486, 395, 64, 68, 'right', 'Right'),

  // ── right panel: letters ──
  ...(
    [
      ['A', 696, 556], ['B', 760, 556], ['C', 825, 556], ['D', 890, 556], ['F', 1020, 556],
      ['G', 696, 602], ['H', 760, 602], ['I', 825, 602], ['M', 696, 648], ['O', 825, 648],
      ['V', 890, 694], ['X', 1020, 694], ['Y', 696, 740],
    ] as const
  ).map(([l, x, y]) => letter(l, x, y)),
  hot(825, 740, 50, 28, 'key:space', 'Space'),
  hot(890, 740, 50, 28, 'ok', 'Enter'),
  hot(982, 740, 112, 28, 'ok', 'Enter'),

  // ── right panel: function + number pad ──
  key(693, 794, 'term', 'Open terminal'),
  key(770, 794, 'chill', 'Chill mode'),
  key(848, 794, 'go:about', 'About me'),
  key(928, 794, 'bs', 'Backspace'),
  key(1007, 794, 'back', 'Back'),
  num('7', 693, 843), num('8', 770, 843), key(1007, 843, 'menu', 'Menu'),
  num('4', 693, 891), num('5', 770, 891), key(1007, 891, 'go:awards', 'Awards'),
  num('1', 693, 940), num('2', 770, 940), num('3', 848, 940), key(928, 940, 'key:-', 'Minus'), key(1007, 940, 'go:projects', 'Projects'),
  num('0', 693, 988, 'Home'), key(770, 988, 'key:.', 'Dot'), key(848, 988, 'key:%', 'Percent'), key(928, 988, 'key:+', 'Plus'), key(1007, 988, 'ok', 'Enter'),

  // ── taped-on game buttons ──
  game(947, 570, 'term', 'X — terminal'),
  game(877, 622, 'chill', 'Y — chill mode'),
  game(1012, 622, 'a', 'A — select'),
  game(947, 672, 'b', 'B — back'),
  game(848, 866, 'select', 'Select — next item', 64, 92),
  game(928, 866, 'start', 'Start', 64, 92),

  // ── d-pad arms ──
  hot(750, 645, 50, 46, 'up', 'D-pad up', 6),
  hot(750, 739, 50, 46, 'down', 'D-pad down', 6),
  hot(703, 692, 46, 50, 'left', 'D-pad left', 6),
  hot(797, 692, 46, 50, 'right', 'D-pad right', 6),
];
