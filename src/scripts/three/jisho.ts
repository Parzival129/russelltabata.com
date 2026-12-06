// 3D clamshell electronic dictionary with a hinged lid.
import * as THREE from 'three';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { PX, canvasTexture, plastic, roundedRectShape, slab, decal, keycap, type KeyStyle } from './kit';
import { projects, awards } from '../../data/site';
import { screenHole, type Stage } from './core';

const TB = 46; // base thickness
const TL = 24; // lid thickness
const HINGE_Z = 490;
const CX = 450;
const CY = 640;
const OPEN = THREE.MathUtils.degToRad(78);

const light: KeyStyle = { color: '#f7f3ea', text: '#4b4740', rim: 'rgba(170,158,128,0.5)' };
const grey: KeyStyle = { color: '#d8d1bf', text: '#4b4740' };
const blue: KeyStyle = { color: '#d3e3f0', text: '#2f5e88' };
const orange: KeyStyle = { color: '#ee9a3e', text: '#fff' };
const sub: KeyStyle = { color: '#e4e3f7', text: '#4d4a7a' };

const fnRow: [string, string, string][] = [
  ['電源', 'POWER', 'power'],
  ['自己紹介', 'ABOUT', 'go:about'],
  ['作品', 'WORKS', 'go:projects'],
  ['経歴', 'CAREER', 'go:experience'],
  ['学歴', 'SCHOOL', 'go:education'],
  ['受賞', 'AWARDS', 'go:awards'],
  ['ルーツ', 'ROOTS', 'go:heritage'],
  ['連絡', 'CONTACT', 'go:contact'],
];

function baseDecal() {
  return canvasTexture(900, 500, (c) => {
    c.translate(0, -480);
    c.textAlign = 'center';
    fnRow.forEach(([jp, en], i) => {
      c.fillStyle = '#5a564c';
      c.font = '700 11px "Instrument Sans", sans-serif';
      c.fillText(jp, 100 + i * 100, 540);
      c.fillStyle = '#8a8476';
      c.font = '600 8px "Instrument Sans"';
      c.fillText(en, 100 + i * 100, 553);
    });
    // speaker grille
    c.fillStyle = '#e6dec8';
    c.beginPath();
    c.roundRect(58, 782, 128, 112, 18);
    c.fill();
    c.fillStyle = '#b4a98b';
    for (let r = 0; r < 6; r++)
      for (let k = 0; k < 8; k++) {
        c.beginPath();
        c.arc(74 + k * 14, 798 + r * 16, 3.2, 0, Math.PI * 2);
        c.fill();
      }
    // sub screen
    c.fillStyle = '#8f8bb8';
    c.beginPath();
    c.roundRect(318, 776, 304, 132, 14);
    c.fill();
    c.fillStyle = '#d2d0f0';
    c.beginPath();
    c.roundRect(330, 786, 280, 112, 8);
    c.fill();
    c.fillStyle = '#4d4a7a';
    c.font = '700 13px "Instrument Sans"';
    c.fillText('目次', 400, 806);
    c.fillText('移動', 540, 806);
    // d-pad ring
    c.fillStyle = '#e6decb';
    c.beginPath();
    c.arc(760, 850, 80, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#cdbf9f';
    c.lineWidth = 2;
    c.stroke();
    c.strokeStyle = '#8a8476';
    c.stroke(new Path2D('M116,914 a8,8 0 0,0 16,0 M124,922 v10 M116,932 h16'));
  });
}

function lidDecal() {
  return canvasTexture(900, 480, (c) => {
    c.fillStyle = '#2f3a5a';
    c.font = '800 22px "Instrument Sans"';
    c.fillText('T A B A T A', 96, 58);
    c.fillStyle = '#6b675e';
    c.font = '700 13px "Instrument Sans"';
    c.textAlign = 'right';
    c.fillText('RT-129 電子辞書', 806, 58);
    c.textAlign = 'center';
    const badges = [
      { t: ['作品', `${projects.length}本`], bg: '#fbf7ec', fg: '#5a564c' },
      { t: ['受賞', `${awards.length}件`], bg: '#4a4858', fg: '#fff' },
      { t: ['UofT', '2030'], bg: '#fbf7ec', fg: '#5a564c' },
      { t: ['TOR', 'CA'], bg: '#ef9a3c', fg: '#fff' },
    ];
    badges.forEach((b, i) => {
      c.fillStyle = b.bg;
      c.strokeStyle = '#d6caa9';
      c.beginPath();
      c.roundRect(76, 78 + i * 86, 74, 76, 8);
      c.fill();
      c.stroke();
      c.fillStyle = b.fg;
      c.font = '700 14px "Instrument Sans"';
      c.fillText(b.t[0], 113, 108 + i * 86);
      c.font = '700 18px "Instrument Sans"';
      c.fillText(b.t[1], 113, 134 + i * 86);
    });
    c.fillStyle = '#2b2d33';
    c.beginPath();
    c.roundRect(168, 72, 546, 346, 12);
    c.fill();
    c.fillStyle = '#8fb3c4';
    for (let i = 0; i < 60; i++) {
      c.beginPath();
      c.arc(200 + i * 8, 440, 2.2, 0, Math.PI * 2);
      c.fill();
    }
  });
}

export function buildJisho(stage: Stage, screenEl: HTMLElement) {
  const model = new THREE.Group();
  model.scale.setScalar(PX);
  model.position.set(-CX * PX, 0, -CY * PX);
  stage.float.add(model);

  const shell = plastic('#efe7d4', { roughness: 0.5, clearcoat: 0.3 });

  // base
  model.add(slab(roundedRectShape(30, 498, 840, 464, 34), TB, 0, 8, shell));
  model.add(decal(baseDecal(), 0, 480, 900, 500, TB + 0.4));
  // hinge barrel
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 716, 32), plastic('#e3d9c1', { roughness: 0.4 }));
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(450, TB + 4, HINGE_Z);
  hinge.castShadow = true;
  model.add(hinge);
  for (const x of [127, 773]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(23, 23, 70, 32), plastic('#d4c8ad'));
    cap.rotation.z = Math.PI / 2;
    cap.position.set(x, TB + 4, HINGE_Z);
    model.add(cap);
  }

  const add = (k: THREE.Object3D) => {
    model.add(k);
    stage.addPickable(k);
  };
  fnRow.forEach(([, en, action], i) => add(keycap(100 + i * 100, 570, 82, 14, TB, '', action, i === 0 ? grey : light, { height: 5, radius: 6 })));
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const f = (n: number) => `700 ${n}px "Instrument Sans"`;
  rows[0].split('').forEach((k, i) => add(keycap(135 + i * 70, 622, 60, 42, TB, k, `key:${k}`, { ...light, font: f(20) }, { height: 11, radius: 10 })));
  rows[1].split('').forEach((k, i) => add(keycap(170 + i * 70, 674, 60, 42, TB, k, `key:${k}`, { ...light, font: f(20) }, { height: 11, radius: 10 })));
  rows[2].split('').forEach((k, i) => add(keycap(205 + i * 70, 726, 60, 42, TB, k, `key:${k}`, { ...light, font: f(20) }, { height: 11, radius: 10 })));
  add(keycap(812, 674, 70, 42, TB, '削除\nBS', 'bs', { ...light, font: f(13) }, { height: 11, radius: 10 }));
  add(keycap(106, 726, 82, 42, TB, 'SHIFT', 'select', { ...blue, font: f(14) }, { height: 11, radius: 10 }));
  add(keycap(722, 726, 110, 42, TB, '空白\nSPACE', 'key:space', { ...light, font: f(13) }, { height: 11, radius: 10 }));
  add(keycap(822, 726, 70, 42, TB, '入力\n↵', 'ok', { ...light, font: f(13) }, { height: 11, radius: 10 }));
  (
    [
      ['音量 ＋', 'up', 796],
      ['音量 －', 'down', 836],
      ['♪ 癒し', 'chill', 876],
      ['戻る', 'back', 916],
    ] as [string, string, number][]
  ).forEach(([l, a, z]) => add(keycap(250, z, 92, 30, TB, l, a, { ...light, font: f(13) }, { height: 8, radius: 9 })));
  (
    [
      ['◀◀', 'left', 378, 74],
      ['決定', 'ok', 470, 84],
      ['▶▶', 'right', 562, 74],
    ] as [string, string, number, number][]
  ).forEach(([l, a, x, w]) => add(keycap(x, 852, w, 50, TB, l, a, { ...sub, font: f(18) }, { height: 6, radius: 8 })));
  (
    [
      ['▲', 'up', 760, 792, 50, 40],
      ['▼', 'down', 760, 908, 50, 40],
      ['◀', 'left', 702, 850, 40, 50],
      ['▶', 'right', 818, 850, 40, 50],
    ] as [string, string, number, number, number, number][]
  ).forEach(([l, a, x, z, w, d]) => add(keycap(x, z, w, d, TB, l, a, { ...grey, font: f(16) }, { height: 10, radius: 10 })));
  const center = keycap(760, 850, 58, 58, TB, '入力', 'ok', { color: '#cdc6b2', text: '#3b3a36', font: f(16) }, { height: 12, radius: 28 });
  add(center);
  add(keycap(656, 792, 50, 26, TB, '端末', 'term', { ...light, font: f(12) }, { height: 7, radius: 8 }));
  add(keycap(656, 910, 50, 26, TB, '退出', 'back', { ...light, font: f(12) }, { height: 7, radius: 8 }));

  // lid: built lying flat beyond the hinge, then rotated up about the hinge axis
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, TB + 4, HINGE_Z);
  model.add(lidPivot);
  const lid = new THREE.Group();
  lid.position.set(0, -TL / 2, -HINGE_Z - 4); // lid z in its own coords: 14..470
  lidPivot.add(lid);
  // the lid's own art is authored with y down from its top edge; flip so its bottom (z=470) sits at the hinge
  const lidFlip = new THREE.Group();
  lidFlip.scale.z = 1;
  lid.add(lidFlip);
  // place lid so z=470 → near hinge: shift by (HINGE_Z - 476)
  lidFlip.position.z = HINGE_Z - 476 + 4;
  lidFlip.add(slab(roundedRectShape(50, 14, 800, 456, 30), TL, 0, 6, shell));
  lidFlip.add(decal(lidDecal(), 0, 0, 900, 480, TL + 0.4));
  const lidKeys: [string, string, number, KeyStyle][] = [
    ['♪', 'chill', 98, orange],
    ['目録', 'menu', 150, light],
    ['戻る', 'back', 206, light],
    ['端末', 'term', 262, light],
    ['▲', 'up', 318, light],
    ['▼', 'down', 374, light],
  ];
  lidKeys.forEach(([l, a, z, s]) => {
    const k = keycap(782, z, 62, z === 98 ? 34 : 40, TL, l, a, { ...s, font: f(16) }, { height: 7, radius: 8 });
    lidFlip.add(k);
    stage.addPickable(k);
  });
  // live screen
  screenEl.style.width = '518px';
  screenEl.style.height = '322px';
  const scr = new CSS3DObject(screenEl);
  scr.rotation.x = -Math.PI / 2;
  scr.position.set(182 + 259, TL + 1, 84 + 161);
  lidFlip.add(scr);
  const hole = screenHole(518, 322);
  hole.rotation.x = -Math.PI / 2;
  hole.position.copy(scr.position);
  hole.position.y += 0.5;
  lidFlip.add(hole);
  stage.addPickable(hole);
  // lid back: embossed logo, spec sticker, battery door, screws, rubber feet
  const back = decal(
    canvasTexture(900, 480, (c) => {
      const rr = (x: number, y: number, w: number, h: number, r: number) => {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
      };
      // battery door seam
      rr(560, 250, 250, 150, 14);
      c.strokeStyle = 'rgba(120,108,84,0.55)';
      c.lineWidth = 2.5;
      c.stroke();
      rr(562, 252, 250, 150, 14);
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.lineWidth = 1.2;
      c.stroke();
      for (let i = 0; i < 5; i++) {
        c.fillStyle = 'rgba(120,108,84,0.4)';
        c.fillRect(780 - i * 8, 315, 3, 22);
      }
      c.fillStyle = 'rgba(110,98,76,0.7)';
      c.font = '600 12px "Instrument Sans"';
      c.fillText('▼ OPEN', 590, 388);
      c.fillText('CR2032 × 2', 590, 280);
      // embossed logo (light + dark offset)
      c.textAlign = 'center';
      c.font = '700 46px "Archivo Variable", sans-serif';
      c.fillStyle = 'rgba(255,255,255,0.55)';
      c.fillText('T A B A T A', 451, 151);
      c.fillStyle = 'rgba(126,112,86,0.7)';
      c.fillText('T A B A T A', 450, 150);
      c.font = '600 15px "Instrument Sans"';
      c.fillText('RT-129 · ELECTRONIC DICTIONARY', 450, 182);
      c.textAlign = 'left';
      // spec sticker
      c.save();
      c.translate(110, 255);
      c.rotate(-0.012);
      c.shadowColor = 'rgba(0,0,0,0.18)';
      c.shadowBlur = 6;
      c.fillStyle = '#f7f4ec';
      c.fillRect(0, 0, 330, 150);
      c.shadowBlur = 0;
      c.fillStyle = '#26252b';
      c.fillRect(0, 0, 330, 26);
      c.fillStyle = '#f7f4ec';
      c.font = '16px "RT Pixel", DotGothic16';
      c.fillText('MODEL RT-129  電子辞書', 10, 19);
      c.fillStyle = '#3a382f';
      c.font = '13px "RT Pixel", DotGothic16';
      ['DESIGNED IN TORONTO, CANADA', 'DC 3V  0.2W', 'SER. NO. 2026-1206-129'].forEach((t, i) => c.fillText(t, 12, 50 + i * 19));
      for (let x = 0; x < 200; ) {
        const w = [1, 2, 3][(x * 7) % 3];
        c.fillRect(12 + x, 112, w, 28);
        x += w + [1, 2, 3][(x * 5) % 3];
      }
      c.fillStyle = '#e2481c';
      c.beginPath();
      c.arc(290, 120, 18, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff';
      c.font = '700 11px "Instrument Sans"';
      c.fillText('QC', 281, 124);
      c.restore();
      // screws + rubber feet
      [[80, 60], [820, 60], [80, 420], [820, 420]].forEach(([x, y]) => {
        c.fillStyle = 'rgba(90,82,66,0.45)';
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(60,54,42,0.6)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 5, y);
        c.lineTo(x + 5, y);
        c.moveTo(x, y - 5);
        c.lineTo(x, y + 5);
        c.stroke();
      });
      [[200, 40], [700, 40]].forEach(([x, y]) => {
        rr(x - 50, y - 9, 100, 18, 9);
        c.fillStyle = '#4a463e';
        c.fill();
      });
    }),
    0,
    0,
    900,
    480,
    -0.4,
  );
  back.rotation.x = Math.PI / 2;
  back.scale.y = -1;
  back.scale.x = -1;
  lidFlip.add(back);

  // lid rests at OPEN, intro swings it open from closed
  // lid in lidFlip coords lies toward −z from the hinge; rotating the pivot by +θ about x raises it
  lidPivot.rotation.x = Math.PI - 0.02;
  let t0 = -1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = stage.onFrame((t) => {
    if (t0 < 0) t0 = t;
    const k = reduce ? 1 : Math.min(1, Math.max(0, (t - t0 - 0.35) / 1.6));
    const e = 1 - Math.pow(1 - k, 3);
    lidPivot.rotation.x = THREE.MathUtils.lerp(Math.PI - 0.02, OPEN, e);
    if (k >= 1) off();
  });

  return {
    dispose() {
      stage.float.remove(model);
      scr.element.remove();
    },
  };
}
