// ─────────────────────────────────────────────────────────────
//  Exploded handheld deck for "Hardware, all the way down".
//  Seven layers (apps → enclosure) pull apart when the section comes
//  into view; leader lines connect each layer to its HTML label.
//  Authored in px inside a group scaled by PX (0.01).
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage } from './core';
import { PX, canvasTexture, plastic, metal, roundedRectShape, roundedRectPath, slab } from './kit';

const W = 560;
const D = 360;
const EX = 118; // gap between exploded layers
const SCREEN = { x: -160, z: -170, w: 320, h: 160 };
const KEYS = { x: -245, z: 18, w: 490, h: 150, cols: 10, rows: 4, kw: 42, kd: 30, gap: 6 };
const CPU = { x: -70, z: -60, s: 82 };
const FLASH = { x: 120, z: 50, w: 46, d: 30 };

// layer indices match the label order (top → bottom)
const L = { apps: 0, os: 1, io: 2, fw: 3, cpu: 4, pcb: 5, case: 6 } as const;

type Part = { g: THREE.Group; layer: number; ya: number; ye: number; fade?: THREE.Material[] };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function glassPlate(w: number, d: number, tint: string, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.15, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const plate = slab(roundedRectShape(-w / 2, -d / 2, w, d, 12), 4, 0, 1, mat);
  plate.castShadow = false;
  g.add(plate);
  const tex = canvasTexture(w, d, (c) => draw(c, w, d), 3);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 8, d - 8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  face.rotation.x = -Math.PI / 2;
  face.position.y = 4.5;
  g.add(face);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry, 30), new THREE.LineBasicMaterial({ color: tint, transparent: true, opacity: 0.9 }));
  edges.position.copy(plate.position);
  g.add(edges);
  return { g, fade: [mat, face.material as THREE.Material, edges.material as THREE.Material] };
}

export async function mountExploded(container: HTMLElement, root: HTMLElement) {
  await Promise.all(['16px "RT Pixel", DotGothic16', '700 12px "Instrument Sans"'].map((f) => document.fonts.load(f).catch(() => {})));
  const stage = createStage(container, {
    camPos: [8.6, 7.9, 10.2],
    target: [0, 3.3, 0],
    fov: 26,
    fitWidth: 7.4,
    fitHeight: 8.6,
    groundY: 0,
    hover: false,
    zoom: false,
    shadowSize: 6,
    bleed: [0.25, 0.2],
  });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const model = new THREE.Group();
  model.scale.setScalar(PX);
  stage.scene.add(model);
  const parts: Part[] = [];
  const part = (layer: number, ya: number, ye: number, fade?: THREE.Material[]) => {
    const g = new THREE.Group();
    g.userData.action = `layer:${layer}`;
    model.add(g);
    stage.addPickable(g);
    parts.push({ g, layer, ya, ye, fade });
    return g;
  };
  const anchors: THREE.Object3D[] = [];
  const anchor = (g: THREE.Group, layer: number, x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    g.add(o);
    anchors[layer] = o;
  };

  const shell = plastic('#e6dfcf', { roughness: 0.5, clearcoat: 0.25 });
  const dark = plastic('#2a2930', { roughness: 0.45 });
  const gold = metal('#c9a55a', 0.3);
  const steel = metal('#c3c4cb', 0.3);

  // ── enclosure: bottom tray ──
  {
    const g = part(L.case, 0, 0);
    g.add(slab(roundedRectShape(-W / 2, -D / 2, W, D, 44), 10, 0, 3, shell));
    const ring = roundedRectShape(-W / 2, -D / 2, W, D, 44);
    ring.holes.push(roundedRectPath(-W / 2 + 10, -D / 2 + 10, W - 20, D - 20, 36));
    g.add(slab(ring, 42, 0, 3, shell));
    for (const [x, z] of [[-238, -140], [238, -140], [-238, 140], [238, 140]]) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(8, 9, 18, 20), gold);
      s.position.set(x, 18, z);
      s.castShadow = true;
      g.add(s);
    }
    // battery pack
    const bat = new THREE.Mesh(new RoundedBoxGeometry(220, 12, 110, 3, 4), plastic('#3b4a5c', { roughness: 0.6 }));
    bat.position.set(40, 16, 70);
    g.add(bat);
    // USB-C cut-out
    const usb = new THREE.Mesh(new RoundedBoxGeometry(46, 12, 14, 2, 5), new THREE.MeshBasicMaterial({ color: '#1a1a1d' }));
    usb.position.set(0, 26, D / 2 - 2);
    g.add(usb);
    anchor(g, L.case, W / 2 - 6, 30, 70);
  }

  // ── PCB ──
  {
    const g = part(L.pcb, 14, EX);
    const bw = W - 36;
    const bd = D - 36;
    g.add(slab(roundedRectShape(-bw / 2, -bd / 2, bw, bd, 26), 6, 0, 1, plastic('#2f7a4e', { roughness: 0.6, clearcoat: 0.5 })));
    const traces = canvasTexture(bw, bd, (c) => {
      c.strokeStyle = 'rgba(150, 214, 160, 0.55)';
      c.lineWidth = 1.4;
      const rnd = (() => {
        let s = 7;
        return () => ((s = (s * 16807) % 2147483647) / 2147483647);
      })();
      for (let i = 0; i < 70; i++) {
        let x = rnd() * bw;
        let y = rnd() * bd;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          if (rnd() > 0.5) x += (rnd() - 0.5) * 160;
          else y += (rnd() - 0.5) * 120;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      // socket footprints (gold) where the CPU and flash sit
      c.fillStyle = '#d6b464';
      const cx = CPU.x + bw / 2;
      const cz = CPU.z + bd / 2;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) c.fillRect(cx - 34 + i * 9.2, cz - 34 + j * 9.2, 5, 5);
      const fx = FLASH.x + bw / 2;
      const fz = FLASH.z + bd / 2;
      for (let i = 0; i < 6; i++) {
        c.fillRect(fx - 20 + i * 8, fz - 22, 4, 8);
        c.fillRect(fx - 20 + i * 8, fz + 14, 4, 8);
      }
      c.fillStyle = 'rgba(240, 238, 225, 0.85)';
      c.font = '14px "RT Pixel", DotGothic16';
      c.fillText('RT-129 MAIN  REV.B', 24, bd - 22);
      c.fillText('U1 SoC', cx - 30, cz + 56);
      c.fillText('U2 FLASH', fx - 30, fz + 40);
      for (const [x, y] of [[18, 18], [bw - 18, 18], [18, bd - 18], [bw - 18, bd - 18]]) {
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.fillStyle = '#d6b464';
        c.fill();
        c.beginPath();
        c.arc(x, y, 5, 0, Math.PI * 2);
        c.fillStyle = '#1b2a20';
        c.fill();
      }
    }, 2);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), new THREE.MeshStandardMaterial({ map: traces, transparent: true, roughness: 0.5, depthWrite: false }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = 6.3;
    g.add(top);
    const box = (w: number, h: number, d: number, x: number, z: number, m: THREE.Material, r = 1.5) => {
      const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m);
      b.position.set(x, 6 + h / 2, z);
      b.castShadow = true;
      g.add(b);
      return b;
    };
    box(96, 7, 40, 120, -90, dark); // RAM
    box(74, 7, 28, -180, 60, dark); // PMIC
    box(130, 9, 14, 0, -150, plastic('#efe9da')); // display FPC connector
    box(50, 16, 16, 0, 150, steel, 4); // USB-C
    box(22, 6, 10, -120, 20, steel, 3); // crystal
    box(18, 10, 18, 220, 110, plastic('#f4f1e8')); // button
    for (let i = 0; i < 6; i++) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 12, 16), metal('#a9adb6', 0.4));
      cap.position.set(-10 + i * 16, 12, 110);
      cap.castShadow = true;
      g.add(cap);
    }
    anchor(g, L.pcb, bw / 2 - 4, 6, 40);
  }

  // ── processor (SoC lifted off its socket) ──
  {
    const g = part(L.cpu, 21, 2 * EX);
    const pkg = new THREE.Mesh(new RoundedBoxGeometry(CPU.s, 9, CPU.s, 2, 2), plastic('#1f1e24', { roughness: 0.35 }));
    pkg.position.set(CPU.x, 4.5, CPU.z);
    pkg.castShadow = true;
    g.add(pkg);
    const die = new THREE.Mesh(new RoundedBoxGeometry(38, 3, 38, 2, 1), metal('#b9b2a0', 0.2));
    die.position.set(CPU.x, 10, CPU.z);
    g.add(die);
    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(CPU.s - 6, 18),
      new THREE.MeshBasicMaterial({
        map: canvasTexture(CPU.s - 6, 18, (c) => {
          c.fillStyle = '#cfcbd6';
          c.font = '12px "RT Pixel", DotGothic16';
          c.fillText('RV32IM · U1', 4, 13);
        }, 4),
        transparent: true,
      }),
    );
    lbl.rotation.x = -Math.PI / 2;
    lbl.position.set(CPU.x, 9.2, CPU.z + 30);
    g.add(lbl);
    // BGA balls underneath
    const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(2.4, 8, 6), gold, 64);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 64; i++) {
      m.makeTranslation(CPU.x - 32 + (i % 8) * 9.2, -1, CPU.z - 32 + Math.floor(i / 8) * 9.2);
      balls.setMatrixAt(i, m);
    }
    g.add(balls);
    anchor(g, L.cpu, CPU.x + CPU.s / 2, 6, CPU.z + 10);
  }

  // ── firmware (SPI flash lifted off the board) ──
  {
    const g = part(L.fw, 21, 2 * EX);
    const chip = new THREE.Mesh(new RoundedBoxGeometry(FLASH.w, 6, FLASH.d, 2, 1), plastic('#1f1e24', { roughness: 0.35 }));
    chip.position.set(FLASH.x, 3, FLASH.z);
    chip.castShadow = true;
    g.add(chip);
    const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(3.5, 2, 8), steel, 12);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 12; i++) {
      const side = i < 6 ? -1 : 1;
      m.makeTranslation(FLASH.x - 20 + (i % 6) * 8, 1, FLASH.z + side * (FLASH.d / 2 + 3));
      legs.setMatrixAt(i, m);
    }
    g.add(legs);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(2.4, 12), new THREE.MeshBasicMaterial({ color: '#8a8794' }));
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(FLASH.x - 16, 6.2, FLASH.z - 8);
    g.add(dot);
    anchor(g, L.fw, FLASH.x + FLASH.w / 2, 4, FLASH.z);
  }

  // ── display & input ──
  {
    const g = part(L.io, 29, 3 * EX);
    // LCD module: steel back frame + glass
    const mod = new THREE.Mesh(new RoundedBoxGeometry(SCREEN.w, 10, SCREEN.h, 2, 3), steel);
    mod.position.set(0, 5, SCREEN.z + SCREEN.h / 2);
    mod.castShadow = true;
    g.add(mod);
    const lcd = canvasTexture(SCREEN.w - 16, SCREEN.h - 16, (c) => {
      const w = SCREEN.w - 16;
      const h = SCREEN.h - 16;
      c.fillStyle = '#b3bda2';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1b2019';
      c.fillRect(0, 0, w, 20);
      c.fillStyle = '#b3bda2';
      c.font = '14px "RT Pixel", DotGothic16';
      c.fillText('目録 MENU', 8, 15);
      c.fillStyle = '#1b2019';
      ['ABOUT', 'PROJECTS', 'TEAMS', 'SCHOOL', 'AWARDS', 'CONTACT'].forEach((t, i) => {
        const x = 10 + (i % 3) * ((w - 20) / 3);
        const y = 30 + Math.floor(i / 3) * 58;
        c.strokeStyle = '#1b2019';
        c.lineWidth = 2;
        c.strokeRect(x, y, (w - 20) / 3 - 8, 50);
        c.fillRect(x + 36, y + 9, 22, 18);
        c.font = '12px "RT Pixel", DotGothic16';
        c.fillText(t, x + 8, y + 44);
      });
    }, 3);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w - 16, SCREEN.h - 16), new THREE.MeshStandardMaterial({ map: lcd, roughness: 0.25, emissive: '#ffffff', emissiveMap: lcd, emissiveIntensity: 0.35 }));
    glass.rotation.x = -Math.PI / 2;
    glass.position.set(0, 10.3, SCREEN.z + SCREEN.h / 2);
    g.add(glass);
    // keyboard: membrane + caps
    const mem = new THREE.Mesh(new RoundedBoxGeometry(KEYS.w, 4, KEYS.h, 2, 2), plastic('#55535c', { roughness: 0.8 }));
    mem.position.set(KEYS.x + KEYS.w / 2, 2, KEYS.z + KEYS.h / 2);
    g.add(mem);
    const n = KEYS.cols * KEYS.rows;
    const caps = new THREE.InstancedMesh(new RoundedBoxGeometry(KEYS.kw, 12, KEYS.kd, 3, 5), plastic('#ffffff', { roughness: 0.45, bumpMap: null }), n);
    caps.castShadow = true;
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const cx = KEYS.x + (i % KEYS.cols) * (KEYS.kw + KEYS.gap) + KEYS.kw / 2;
      const cz = KEYS.z + Math.floor(i / KEYS.cols) * (KEYS.kd + KEYS.gap) + KEYS.kd / 2;
      m.makeTranslation(cx, 10, cz);
      caps.setMatrixAt(i, m);
      caps.setColorAt(i, col.set(i === 29 ? '#e2481c' : i >= 30 && i % 9 === 0 ? '#8d8a95' : '#2c2b32'));
    }
    g.add(caps);
    const legends = canvasTexture(KEYS.w, KEYS.h, (c) => {
      const rows = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL↵', 'ZXCVBNM,. '];
      c.fillStyle = '#e9e6df';
      c.font = '13px "RT Pixel", DotGothic16';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      rows.forEach((r, y) =>
        [...r].forEach((ch, x) => c.fillText(ch, x * (KEYS.kw + KEYS.gap) + KEYS.kw / 2, y * (KEYS.kd + KEYS.gap) + KEYS.kd / 2)),
      );
    }, 3);
    const leg = new THREE.Mesh(new THREE.PlaneGeometry(KEYS.w, KEYS.h), new THREE.MeshBasicMaterial({ map: legends, transparent: true, depthWrite: false }));
    leg.rotation.x = -Math.PI / 2;
    leg.position.set(KEYS.x + KEYS.w / 2, 16.2, KEYS.z + KEYS.h / 2);
    g.add(leg);
    anchor(g, L.io, KEYS.x + KEYS.w, 12, KEYS.z + 40);
  }

  // ── enclosure: top faceplate ──
  {
    const g = part(L.case, 42, 4 * EX);
    const face = roundedRectShape(-W / 2, -D / 2, W, D, 44);
    face.holes.push(roundedRectPath(SCREEN.x - 4, SCREEN.z - 4, SCREEN.w + 8, SCREEN.h + 8, 10));
    face.holes.push(roundedRectPath(KEYS.x - 4, KEYS.z - 4, KEYS.w + 8, KEYS.h + 8, 12));
    g.add(slab(face, 12, 0, 3, shell));
    const deco = canvasTexture(90, 150, (c) => {
      c.fillStyle = '#7d766a';
      c.font = '700 13px "Instrument Sans"';
      c.save();
      c.translate(30, 140);
      c.rotate(-Math.PI / 2);
      c.fillText('TABATA RT-129', 0, 0);
      c.restore();
      c.fillStyle = '#e2481c';
      c.beginPath();
      c.arc(60, 18, 5, 0, Math.PI * 2);
      c.fill();
    }, 3);
    const d1 = new THREE.Mesh(new THREE.PlaneGeometry(90, 150), new THREE.MeshBasicMaterial({ map: deco, transparent: true, depthWrite: false }));
    d1.rotation.x = -Math.PI / 2;
    d1.position.set(-222, 12.2, -92);
    g.add(d1);
    const grille = canvasTexture(80, 140, (c) => {
      c.fillStyle = '#b9b2a2';
      for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) {
        c.beginPath();
        c.arc(12 + x * 14, 10 + y * 15, 3.2, 0, Math.PI * 2);
        c.fill();
      }
    }, 3);
    const d2 = new THREE.Mesh(new THREE.PlaneGeometry(80, 140), new THREE.MeshBasicMaterial({ map: grille, transparent: true, depthWrite: false }));
    d2.rotation.x = -Math.PI / 2;
    d2.position.set(222, 12.2, -92);
    g.add(d2);
  }

  // ── software layers: glass plates floating over the screen ──
  {
    const os = glassPlate(SCREEN.w + 30, SCREEN.h + 20, '#5fae4a', (c, w, h) => {
      c.fillStyle = '#2e6b2a';
      c.font = '15px "RT Pixel", DotGothic16';
      ['GRUB loading.', "Booting 'Nue'", '[gdt] segments ok', '[idt] 48 vectors', '[pmm] 32512 frames', 'nue> _'].forEach((t, i) => c.fillText(t, 16, 28 + i * 22));
      c.strokeStyle = 'rgba(46,107,42,0.5)';
      c.strokeRect(w - 110, 18, 90, h - 36);
      c.fillText('kernel', w - 96, 40);
    });
    const g = part(L.os, 56, 5 * EX + 6, os.fade);
    os.g.position.set(0, 0, SCREEN.z + SCREEN.h / 2);
    g.add(os.g);
    anchor(g, L.os, (SCREEN.w + 30) / 2, 2, SCREEN.z + SCREEN.h / 2 + 20);

    const apps = glassPlate(SCREEN.w + 30, SCREEN.h + 20, '#e2481c', (c, w, h) => {
      // one icon per app listed on the Applications label (site.ts → stack), up to 4, centred
      const names = [...root.querySelectorAll('[data-xp-label]:first-child .xp-items a')]
        .map((a) => a.firstChild?.textContent?.trim() ?? '')
        .filter(Boolean)
        .slice(0, 4);
      const slot = (w - 44) / 4;
      const x0 = 22 + ((4 - names.length) * slot) / 2;
      names.forEach((t, i) => {
        const x = x0 + i * slot;
        c.fillStyle = 'rgba(226,72,28,0.85)';
        c.beginPath();
        c.roundRect(x + 8, 36, 52, 52, 12);
        c.fill();
        c.fillStyle = '#fff';
        c.font = '22px "RT Pixel", DotGothic16';
        c.fillText(t[0], x + 26, 70);
        c.fillStyle = '#a8350f';
        c.font = '14px "RT Pixel", DotGothic16';
        c.fillText(t, x + 8, 112);
      });
      c.fillStyle = 'rgba(168,53,15,0.7)';
      c.fillRect(22, h - 30, w - 44, 3);
    });
    const ga = part(L.apps, 70, 6 * EX + 10, apps.fade);
    apps.g.position.set(0, 0, SCREEN.z + SCREEN.h / 2);
    ga.add(apps.g);
    anchor(ga, L.apps, (SCREEN.w + 30) / 2, 2, SCREEN.z + SCREEN.h / 2 + 20);
  }

  // ── dashed assembly guides through the corners ──
  const guideMat = new THREE.LineDashedMaterial({ color: '#8f887a', dashSize: 6, gapSize: 6, transparent: true, opacity: 0 });
  const guideTop = 4 * EX + 12;
  const guides = new THREE.Group();
  for (const [x, z] of [[-W / 2 + 40, -D / 2 + 40], [W / 2 - 40, -D / 2 + 40], [-W / 2 + 40, D / 2 - 40], [W / 2 - 40, D / 2 - 40]]) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0, z), new THREE.Vector3(x, guideTop, z)]);
    const l = new THREE.Line(geo, guideMat);
    l.computeLineDistances();
    guides.add(l);
  }
  for (const [x, z] of [[SCREEN.x, SCREEN.z], [SCREEN.x + SCREEN.w, SCREEN.z], [SCREEN.x, SCREEN.z + SCREEN.h], [SCREEN.x + SCREEN.w, SCREEN.z + SCREEN.h]]) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 3 * EX, z), new THREE.Vector3(x, 6 * EX + 10, z)]);
    const l = new THREE.Line(geo, guideMat);
    l.computeLineDistances();
    guides.add(l);
  }
  model.add(guides);

  // ── labels + leader lines ──
  const labels = [...root.querySelectorAll<HTMLElement>('[data-xp-label]')];
  const svg = root.querySelector<SVGSVGElement>('[data-xp-lines]')!;
  const paths = labels.map(() => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '3.5');
    svg.append(p, dot);
    return { p, dot };
  });
  let active = -1;
  function setActive(i: number) {
    active = i;
    labels.forEach((l, k) => l.classList.toggle('on', k === i));
    paths.forEach(({ p, dot }, k) => {
      p.classList.toggle('on', k === i);
      dot.classList.toggle('on', k === i);
    });
  }
  labels.forEach((l, i) => {
    l.addEventListener('mouseenter', () => setActive(i));
    l.addEventListener('mouseleave', () => setActive(-1));
    l.addEventListener('focusin', () => setActive(i));
    l.addEventListener('focusout', () => setActive(-1));
  });
  stage.onPick = (action) => {
    const i = Number(action.split(':')[1]);
    setActive(active === i ? -1 : i);
  };

  // ── explode animation + per-frame line layout ──
  let k = 0;
  let target = 0;
  const lift = parts.map(() => 0);
  const v = new THREE.Vector3();
  stage.onFrame((_, dt) => {
    k += (target - k) * Math.min(1, dt * (reduce ? 60 : 2.2));
    if (Math.abs(target - k) < 0.001) k = target;
    const e = ease(k);
    parts.forEach((p, i) => {
      lift[i] += ((p.layer === active ? 14 : 0) - lift[i]) * Math.min(1, dt * 10);
      p.g.position.y = THREE.MathUtils.lerp(p.ya, p.ye, e) + lift[i] * e;
      p.fade?.forEach((m) => {
        const base = (m.userData.base ??= m.opacity);
        m.opacity = base * Math.max(0.15, e);
      });
    });
    guideMat.opacity = Math.max(0, e - 0.6) * 1.6;
    root.toggleAttribute('data-exploded', e > 0.85);

    if (svg.clientWidth === 0) return; // lines hidden (narrow layout)
    const rr = root.getBoundingClientRect();
    const cr = stage.renderer.domElement.getBoundingClientRect();
    labels.forEach((l, i) => {
      const a = anchors[i];
      if (!a) return;
      a.getWorldPosition(v).project(stage.camera);
      const ax = cr.left - rr.left + ((v.x + 1) / 2) * cr.width;
      const ay = cr.top - rr.top + ((1 - v.y) / 2) * cr.height;
      const lr = l.getBoundingClientRect();
      const lx = lr.left - rr.left - 10;
      const ly = lr.top - rr.top + 14;
      const elbow = Math.max(ax + 16, lx - 40);
      paths[i].p.setAttribute('d', `M${ax.toFixed(1)},${ay.toFixed(1)} L${elbow.toFixed(1)},${ly.toFixed(1)} L${lx.toFixed(1)},${ly.toFixed(1)}`);
      paths[i].dot.setAttribute('cx', ax.toFixed(1));
      paths[i].dot.setAttribute('cy', ay.toFixed(1));
    });
  });

  return {
    explode: (on = true) => (target = on ? 1 : 0),
    toggle: () => (target = target ? 0 : 1),
    exploded: () => target === 1,
    resetView: () => stage.resetView(),
  };
}
