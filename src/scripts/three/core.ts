// ─────────────────────────────────────────────────────────────
//  Shared three.js stage: renderer, lights, soft shadows,
//  CAD-style orbit (drag to rotate, nothing follows the mouse),
//  idle hover, key picking, and a CSS3D layer for live screens.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

export type Pickable = THREE.Object3D & { userData: { action?: string; press?: () => void } };

export interface StageOpts {
  camPos: [number, number, number];
  target: [number, number, number];
  fov?: number;
  /** world-space width that must stay visible (for responsive framing) */
  fitWidth: number;
  fitHeight: number;
  groundY?: number;
  hover?: boolean;
  shadowSize?: number;
  /** how far the canvas extends past the container on each side (fraction of its size),
   *  so the model and its shadow are never clipped when rotated */
  bleed?: [number, number];
  /** scroll-wheel zoom (default on) — off for stages mid-page */
  zoom?: boolean;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  /** the object that bobs in place */
  float: THREE.Group;
  addPickable(o: THREE.Object3D): void;
  clearPickables(): void;
  onPick: (action: string, obj: THREE.Object3D) => void;
  onFrame(fn: (t: number, dt: number) => void): () => void;
  resetView(): void;
  dispose(): void;
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createStage(container: HTMLElement, o: StageOpts): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const [bx, by] = o.bleed ?? [0.45, 0.35];
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.domElement.className = 'gl';

  // live HTML screens sit *behind* the canvas; screen meshes punch a
  // depth-tested transparent hole (see screenHole), so the device body
  // properly hides them from every angle
  const css = new CSS3DRenderer();
  css.domElement.className = 'css3d';
  css.domElement.style.pointerEvents = 'none';
  container.appendChild(css.domElement);
  container.appendChild(renderer.domElement);
  // the oversized layers never take input: the container does
  for (const layer of [css.domElement, renderer.domElement]) Object.assign(layer.style, { position: 'absolute', pointerEvents: 'none' });
  container.style.touchAction = 'none';
  container.style.cursor = 'grab';

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.32;

  const camera = new THREE.PerspectiveCamera(o.fov ?? 28, 1, 0.1, 200);
  const home = new THREE.Vector3(...o.camPos);
  const target = new THREE.Vector3(...o.target);
  camera.position.copy(home);

  // lights: warm key light with soft shadow, cool fill, ambient bounce
  const hemi = new THREE.HemisphereLight('#fff7ec', '#8f887b', 0.45);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#fff3e2', 2.1);
  key.position.set(-5, 12, 7);
  key.castShadow = true;
  const ss = o.shadowSize ?? 9;
  Object.assign(key.shadow.camera, { left: -ss, right: ss, top: ss, bottom: -ss, near: 1, far: 40 });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 14;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.45);
  fill.position.set(7, 5, -4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#ffffff', 0.6);
  rim.position.set(0, 4, -10);
  scene.add(rim);

  // invisible ground that only catches shadow
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = o.groundY ?? -0.9;
  ground.receiveShadow = true;
  scene.add(ground);

  const float = new THREE.Group();
  scene.add(float);

  // CAD-style orbit: only moves while dragging, eases to rest
  const controls = new OrbitControls(camera, container);
  controls.target.copy(target);
  // scroll-wheel zoom (within limits set in resize), no panning
  controls.enableZoom = o.zoom !== false;
  controls.zoomSpeed = 0.6;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.7;
  controls.maxPolarAngle = Math.PI / 2 - 0.04; // stay above the desk
  controls.update();
  // any orbit or zoom counts as the visitor taking over the camera
  controls.addEventListener('start', () => (dragged = true));

  // ── sizing ──
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    const cw = Math.round(w * (1 + 2 * bx));
    const ch = Math.round(h * (1 + 2 * by));
    renderer.setSize(cw, ch, false);
    css.setSize(cw, ch);
    for (const layer of [css.domElement, renderer.domElement])
      Object.assign(layer.style, { left: `${-Math.round(w * bx)}px`, top: `${-Math.round(h * by)}px`, width: `${cw}px`, height: `${ch}px` });
    camera.aspect = cw / ch;
    // keep the model framed within the container (not the oversized canvas)
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distH = (o.fitHeight * (1 + 2 * by)) / 2 / Math.tan(vFov / 2);
    const distW = (o.fitWidth * (1 + 2 * bx)) / 2 / (Math.tan(vFov / 2) * camera.aspect);
    const dist = Math.max(distH, distW);
    const dir = home.clone().sub(target).normalize();
    const newHome = target.clone().add(dir.multiplyScalar(dist));
    const moved = camera.position.distanceTo(home) > 1e-3;
    home.copy(newHome);
    controls.minDistance = dist * 0.55;
    controls.maxDistance = dist * 1.6;
    if (!moved || !dragged) camera.position.copy(home);
    camera.updateProjectionMatrix();
  }
  let dragged = false;
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // ── picking: click (not drag) on anything with userData.action ──
  const pickables: THREE.Object3D[] = [];
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down: { x: number; y: number } | null = null;
  const stage: Stage = {
    scene,
    camera,
    renderer,
    controls,
    float,
    addPickable: (obj) => pickables.push(obj),
    clearPickables: () => (pickables.length = 0),
    onPick: () => {},
    onFrame,
    resetView,
    dispose,
  };
  const el = container;
  el.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
  el.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 5) {
      dragged = true;
      return;
    }
    const hit = pickAt(e.clientX, e.clientY);
    if (hit?.userData.action === '__screen') {
      // OrbitControls captures the pointer, so the native click lands on the
      // container: forward it to the live HTML screen under the cursor
      const under = document.elementsFromPoint(e.clientX, e.clientY).find((n) => css.domElement.contains(n) && n !== css.domElement);
      under?.closest<HTMLElement>('[data-scr], [data-action], button, a')?.click();
    } else if (hit) {
      hit.userData.press?.();
      stage.onPick(hit.userData.action!, hit);
    }
  });
  el.addEventListener('pointermove', (e) => {
    if (down) return;
    const h = pickAt(e.clientX, e.clientY);
    el.style.cursor = h && h.userData.action !== '__screen' ? 'pointer' : 'grab';
  });
  el.addEventListener('dblclick', () => resetView());

  function pickAt(x: number, y: number): THREE.Object3D | null {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, true);
    for (const h of hits) {
      let obj: THREE.Object3D | null = h.object;
      while (obj && !obj.userData.action) obj = obj.parent;
      if (obj) return obj;
    }
    return null;
  }

  // ── animation loop (paused when offscreen) ──
  const frameFns = new Set<(t: number, dt: number) => void>();
  function onFrame(fn: (t: number, dt: number) => void) {
    frameFns.add(fn);
    return () => frameFns.delete(fn);
  }
  let resetAnim: { from: THREE.Vector3; t: number } | null = null;
  function resetView() {
    dragged = false;
    resetAnim = { from: camera.position.clone(), t: 0 };
  }

  let last = performance.now();
  let elapsed = 0;
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(container);
  let raf = 0;
  const hover = o.hover !== false && !reduceMotion;
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    const t = elapsed;
    if (hover) {
      float.position.y = Math.sin(t * 1.1) * 0.07;
      float.rotation.z = Math.sin(t * 0.6) * 0.008;
      float.rotation.x = Math.sin(t * 0.8 + 1) * 0.006;
    }
    if (resetAnim) {
      resetAnim.t = Math.min(1, resetAnim.t + dt * 1.6);
      const k = 1 - Math.pow(1 - resetAnim.t, 3);
      camera.position.lerpVectors(resetAnim.from, home, k);
      if (resetAnim.t >= 1) resetAnim = null;
    }
    frameFns.forEach((f) => f(t, dt));
    controls.update();
    renderer.render(scene, camera);
    css.render(scene, camera);
  }
  resize();
  tick();

  function dispose() {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((mat) => {
        Object.values(mat).forEach((v) => (v as THREE.Texture)?.isTexture && (v as THREE.Texture).dispose());
        mat.dispose();
      });
    });
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    css.domElement.remove();
  }

  return stage;
}

/** an invisible plane that makes the canvas transparent where a CSS3D screen should show */
export function screenHole(w: number, h: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending }));
  m.userData.action = '__screen';
  return m;
}
