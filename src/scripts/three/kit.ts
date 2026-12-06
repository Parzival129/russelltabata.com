// Small toolkit for building the device models: canvas textures,
// rounded slabs, keycaps with printed legends, materials.
// All device geometry is authored in "ref px" (the 2D artwork's
// coordinate space, y = down the page) and the model group is
// scaled by 0.01, so the 3D model and 2D SVG share one layout.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const PX = 0.01;

// ── canvas textures ─────────────────────────────────────────
export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, scale = 2, srgb = true) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * scale);
  cv.height = Math.round(h * scale);
  const c = cv.getContext('2d')!;
  c.scale(scale, scale);
  draw(c);
  const tex = new THREE.CanvasTexture(cv);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** fine speckle grain for plastic / paper (grayscale, used as bump + roughness) */
let _grain: THREE.Texture | null = null;
export function grain() {
  if (_grain) return _grain;
  _grain = canvasTexture(
    256,
    256,
    (c) => {
      const img = c.getImageData(0, 0, 256, 256);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 118 + Math.random() * 30;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
    },
    1,
    false,
  );
  _grain.wrapS = _grain.wrapT = THREE.RepeatWrapping;
  _grain.repeat.set(6, 6);
  return _grain;
}

export function plastic(color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.5,
    bumpMap: grain(),
    bumpScale: 0.35,
    ...opts,
  });
}
export function metal(color: string, roughness = 0.35) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness });
}

// ── geometry ────────────────────────────────────────────────
export function roundedRectShape(x: number, y: number, w: number, h: number, r: number, shape = new THREE.Shape()) {
  // NB: shape y is negated so after rotateX(-90°) it lands on +Z (down the page)
  const Y = (v: number) => -v;
  shape.moveTo(x + r, Y(y));
  shape.lineTo(x + w - r, Y(y));
  shape.quadraticCurveTo(x + w, Y(y), x + w, Y(y + r));
  shape.lineTo(x + w, Y(y + h - r));
  shape.quadraticCurveTo(x + w, Y(y + h), x + w - r, Y(y + h));
  shape.lineTo(x + r, Y(y + h));
  shape.quadraticCurveTo(x, Y(y + h), x, Y(y + h - r));
  shape.lineTo(x, Y(y + r));
  shape.quadraticCurveTo(x, Y(y), x + r, Y(y));
  return shape;
}
export function roundedRectPath(x: number, y: number, w: number, h: number, r: number) {
  const p = new THREE.Path();
  roundedRectShape(x, y, w, h, r, p as unknown as THREE.Shape);
  return p;
}

/** extrude a 2D shape (authored in ref px, y-down) upward from `base` by `depth` */
export function slab(shape: THREE.Shape, depth: number, base = 0, bevel = 4, mat: THREE.Material | THREE.Material[]) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 4,
    curveSegments: 16,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, base + bevel, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** flat decal plane lying on a surface at height y, covering a ref-px rect */
export function decal(tex: THREE.Texture, x: number, z: number, w: number, h: number, y: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, ...opts }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x + w / 2, y, z + h / 2);
  m.receiveShadow = true;
  return m;
}

// ── keycaps ─────────────────────────────────────────────────
export interface KeyStyle {
  color: string;
  text?: string;
  font?: string;
  stroke?: string;
  rim?: string;
  roughness?: number;
  clearcoat?: number;
}
const legendCache = new Map<string, THREE.Texture>();

export function legend(text: string, w: number, h: number, s: KeyStyle, draw?: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const k = `${text}|${w}|${h}|${s.text}|${s.font}|${s.stroke}|${s.rim}|${draw ? draw.toString().length : 0}`;
  if (!draw && legendCache.has(k)) return legendCache.get(k)!;
  const tex = canvasTexture(
    w,
    h,
    (c) => {
      if (s.rim) {
        c.strokeStyle = s.rim;
        c.lineWidth = 2;
        const r = Math.min(h, w) * 0.42;
        c.beginPath();
        c.roundRect(2, 2, w - 4, h - 4, r);
        c.stroke();
      }
      if (draw) draw(c, w, h);
      if (text) {
        c.font = s.font ?? `700 ${Math.round(h * 0.5)}px "Instrument Sans", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const lines = text.split('\n');
        const lh = parseFloat(c.font.match(/(\d+)px/)?.[1] ?? '12') * 1.05;
        lines.forEach((l, i) => {
          const y = h / 2 + (i - (lines.length - 1) / 2) * lh + 1;
          if (s.stroke) {
            c.lineWidth = 3.5;
            c.strokeStyle = s.stroke;
            c.lineJoin = 'round';
            c.strokeText(l, w / 2, y);
          }
          c.fillStyle = s.text ?? '#fff';
          c.fillText(l, w / 2, y);
        });
      }
    },
    4,
  );
  if (!draw) legendCache.set(k, tex);
  return tex;
}

const matCache = new Map<string, THREE.Material>();
function keyMat(s: KeyStyle) {
  const k = `${s.color}|${s.roughness}|${s.clearcoat}`;
  if (!matCache.has(k)) matCache.set(k, plastic(s.color, { roughness: s.roughness ?? 0.42, clearcoat: s.clearcoat ?? 0.35, bumpScale: 0.15 }));
  return matCache.get(k)!;
}

/**
 * A pressable keycap centred at (x, z) on a surface at `base`.
 * Returns a group whose userData.action/press are wired for picking.
 */
export function keycap(
  x: number,
  z: number,
  w: number,
  d: number,
  base: number,
  label: string,
  action: string,
  s: KeyStyle,
  opts: { height?: number; radius?: number; draw?: (c: CanvasRenderingContext2D, w: number, h: number) => void } = {},
) {
  const height = opts.height ?? 10;
  const radius = Math.min(opts.radius ?? Math.min(d, w) * 0.45, w / 2 - 0.5, d / 2 - 0.5, height / 2 - 0.2);
  const g = new THREE.Group();
  const cap = new THREE.Mesh(new RoundedBoxGeometry(w, height, d, 4, radius), keyMat(s));
  cap.castShadow = true;
  cap.receiveShadow = true;
  cap.position.y = height / 2;
  g.add(cap);
  if (label || opts.draw || s.rim) {
    const top = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 1, d - 1),
      new THREE.MeshStandardMaterial({ map: legend(label, w, d, s, opts.draw), transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    top.rotation.x = -Math.PI / 2;
    top.position.y = height + 0.15;
    g.add(top);
  }
  g.position.set(x, base, z);
  g.userData.action = action;
  let t: number | undefined;
  g.userData.press = () => {
    g.position.y = base - height * 0.45;
    clearTimeout(t);
    t = window.setTimeout(() => (g.position.y = base), 130);
  };
  return g;
}
