import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from '../vendor/CSS2DRenderer.js';
import { createStation, DIM } from './station.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') === '1';
const UI_OFF = params.get('ui') === '0' || SHOT;
const VIEW = params.get('view') || 'hero';
const NIGHT = params.get('night') === '1';
const QUALITY = params.get('q') || (SHOT ? 'high' : 'auto');
const ORTHO_H = parseFloat(params.get('oh') || '2.55');

if (SHOT) document.body.classList.add('shot');
if (UI_OFF) document.body.classList.add('ui-off');

/* ---------------- 渲染器 ---------------- */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, alpha: false, powerPreference: 'high-performance',
  preserveDrawingBuffer: SHOT,
});
const NARROW = window.innerWidth <= 860;
renderer.setPixelRatio(SHOT ? 1 : Math.min(NARROW ? 1.75 : 2, window.devicePixelRatio || 1));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdfe6e2, 18, 55);

const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(4.65, 2.75, 5.95);

const controls = new OrbitControls(camera, canvas);
controls.target.set(-0.2, 1.02, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2.4;
controls.maxDistance = window.innerWidth <= 860 ? 18 : 13;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minPolarAngle = 0.25;
controls.enablePan = false;
controls.autoRotate = false;
controls.update();

/* ---------------- 环境贴图 ---------------- */
function makeEnvTexture(night = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (night) {
    grad.addColorStop(0, '#050d12');
    grad.addColorStop(0.42, '#0a1c22');
    grad.addColorStop(0.52, '#17332f');
    grad.addColorStop(1, '#07100d');
  } else {
    grad.addColorStop(0, '#9cb8cc');
    grad.addColorStop(0.4, '#cfdde4');
    grad.addColorStop(0.5, '#f2eddf');
    grad.addColorStop(0.62, '#c7c8ba');
    grad.addColorStop(1, '#6c7468');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);
  if (!night) {
    const sun = g.createRadialGradient(780, 150, 2, 780, 150, 130);
    sun.addColorStop(0, 'rgba(255,250,230,0.95)');
    sun.addColorStop(0.15, 'rgba(255,240,205,0.5)');
    sun.addColorStop(1, 'rgba(255,240,205,0)');
    g.fillStyle = sun;
    g.fillRect(600, 0, 360, 320);
  }
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let envTexture = makeEnvTexture(NIGHT);
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
let envRT = pmrem.fromEquirectangular(envTexture);
scene.environment = envRT.texture;
scene.background = envTexture;

/* ---------------- 灯光 ---------------- */
const hemi = new THREE.HemisphereLight(0xdcecff, 0xa89a80, 0.42);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff2dc, 2.8);
sun.position.set(6.2, 7.2, 3.6);
sun.castShadow = true;
const shadowSize = QUALITY === 'high' ? 4096 : (NARROW ? 1024 : 2048);
sun.shadow.mapSize.set(shadowSize, shadowSize);
sun.shadow.camera.left = -6;
sun.shadow.camera.right = 6;
sun.shadow.camera.top = 6;
sun.shadow.camera.bottom = -4;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 22;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 1.5;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xbfe0e6, 0.34);
fill.position.set(-4.5, 2.8, -3.5);
scene.add(fill);

const rim = new THREE.DirectionalLight(0x9fd8ff, 0.8);
rim.position.set(-5.5, 4.2, -6.5);
scene.add(rim);

const ambient = new THREE.AmbientLight(0xffffff, 0.08);
scene.add(ambient);

const glowA = new THREE.PointLight(0xd9f26b, 0, 4, 2);
glowA.position.set(-1.0, 1.75, 0.9);
scene.add(glowA);
const glowB = new THREE.PointLight(0x9fd8ff, 0, 4, 2);
glowB.position.set(1.3, 1.55, 0.9);
scene.add(glowB);

/* ---------------- 模型 ---------------- */
const station = createStation();
scene.add(station.group);
if (params.get('debug') === '1') window.__DBG = { THREE, camera, controls, station };

/* ---------------- 标注 ---------------- */
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.className = 'label-layer';
document.getElementById('scene-wrap').appendChild(labelRenderer.domElement);

const labelData = [
  { n: '01', t: '光伏雨棚', p: [0, 2.95, 0.0] },
  { n: '02', t: '瓶罐 V01', p: [-2.7, 2.05, 0.1] },
  { n: '03', t: '纸箱 P01', p: [-1.35, 1.95, 0.1] },
  { n: '04', t: '书物 B01', p: [0, 1.85, 0.1] },
  { n: '05', t: '电子 E01', p: [1.35, 1.75, 0.1] },
  { n: '06', t: '终端 S01', p: [2.7, 1.65, 0.1] },
  { n: '07', t: '干连接骨架', p: [1.55, 0.5, 0.45] },
  { n: '08', t: '可抽换内胆', p: [-2.7, 0.55, 0.8] },
];
const labels = [];
labelData.forEach((d) => {
  const el = document.createElement('div');
  el.className = 'tag3d';
  el.dataset.n = d.n;
  el.innerHTML = `<i>${d.n}</i><span>${d.t}</span>`;
  const obj = new CSS2DObject(el);
  obj.position.set(...d.p);
  obj.visible = false;
  station.group.add(obj);
  labels.push(obj);
});

/* ---------------- 视图 ---------------- */
const VIEWS = {
  hero: { pos: [4.65, 2.75, 5.95], target: [-0.2, 1.02, 0], fov: 31 },
  render: { pos: [4.05, 2.85, 6.15], target: [0, 1.02, 0], fov: 29 },
  back: { pos: [-4.2, 2.35, -5.2], target: [0, 1.05, 0], fov: 32 },
  left: { pos: [-6.2, 2.1, 0.9], target: [0, 1.05, 0], fov: 30 },
  right: { pos: [6.2, 2.1, 0.9], target: [0, 1.05, 0], fov: 30 },
  explode: { pos: [8.2, 4.5, 9.6], target: [0, 1.1, 0], fov: 36 },
  night: { pos: [4.2, 2.1, 5.6], target: [0, 1.05, 0], fov: 31 },
  'detail-inlet': { pos: [-0.28, 1.72, 1.22], target: [-1.2, 1.4, 0.42], fov: 30 },
  'detail-back': { pos: [0.05, 1.38, -1.55], target: [-0.6, 1.05, -0.45], fov: 32 },
  'detail-screen': { pos: [2.12, 1.55, 1.16], target: [1.2, 1.36, 0.42], fov: 30 },
  'detail-joint': { pos: [1.02, 1.95, 1.22], target: [0.32, 1.5, 0.4], fov: 30 },
  'detail-roof': { pos: [3.0, 3.6, 2.4], target: [0, 2.1, 0], fov: 34 },
};

const ORTHO = ['front', 'side', 'top'];

/* 竖屏手机：相机后撤并抬高注视点，保证整站完整入镜、产品落在文字卡片下方 */
function fitForScreen(pos, target) {
  if (window.innerWidth > 860) return [pos, target];
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  const k = Math.min(2.4, Math.max(1.4, 0.92 / Math.max(aspect, 0.3)));
  const t = new THREE.Vector3(...target);
  const p = new THREE.Vector3(...pos).sub(t).multiplyScalar(k).add(t);
  p.y += 0.12;
  return [p.toArray(), [t.x, t.y + 0.42, t.z]];
}

let orthoCam = null;
function setupOrtho(view) {
  const aspect = window.innerWidth / window.innerHeight;
  const h = ORTHO_H;
  const w = h * aspect;
  orthoCam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 100);
  if (view === 'front') {
    orthoCam.position.set(0, 1.15, 12);
    orthoCam.up.set(0, 1, 0);
    orthoCam.lookAt(0, 1.15, 0);
  } else if (view === 'side') {
    orthoCam.position.set(12, 1.15, 0);
    orthoCam.up.set(0, 1, 0);
    orthoCam.lookAt(0, 1.15, 0);
  } else {
    orthoCam.position.set(0, 12, 0);
    orthoCam.up.set(0, 0, -1);
    orthoCam.lookAt(0, 0, 0.0);
  }
  orthoCam.updateProjectionMatrix();
}

/* 截图 / 正交模式使用静态相机 */
let activeCamera = camera;
const isOrtho = ORTHO.includes(VIEW);
if (isOrtho) {
  setupOrtho(VIEW);
  activeCamera = orthoCam;
  scene.background = new THREE.Color(0xffffff);
  scene.fog = null;
  station.context.visible = false;
  station.shadow.visible = false;
  station.pv.visible = VIEW === 'top';
  hemi.intensity = 1.35;
  sun.intensity = 1.35;
  sun.position.set(4, 8, 8);
  fill.intensity = 0.7;
  ambient.intensity = 0.55;
  renderer.toneMappingExposure = 1.0;
} else if (VIEWS[VIEW]) {
  const v = VIEWS[VIEW];
  const [vp, vt] = fitForScreen(v.pos, v.target);
  camera.position.set(...vp);
  camera.fov = v.fov || 32;
  camera.updateProjectionMatrix();
  controls.target.set(...vt);
  controls.update();
}

if (VIEW === 'explode') {
  station.explodeItems.forEach((o) => {
    o.position.copy(o.userData.base).add(o.userData.exp);
  });
  station.context.children.forEach((o) => {
    if (o !== station.ground && o !== station.shadow) o.visible = false;
  });
  labels.forEach((l) => (l.visible = true));
}
if (VIEW.startsWith('detail')) {
  station.context.visible = false;
  station.shadow.visible = false;
  scene.background = new THREE.Color(0xe8e6dd);
  scene.fog = null;
}

/* ---------------- 夜景 ---------------- */
let nightOn = NIGHT || VIEW === 'night';
function applyNight(on) {
  nightOn = on;
  document.body.classList.toggle('night', on);
  glowA.intensity = on ? 6 : 0;
  glowB.intensity = on ? 5 : 0;
  sun.intensity = on ? 0.22 : (isOrtho ? 1.35 : 2.8);
  sun.color.set(on ? 0x87a8c8 : 0xfff2dc);
  hemi.intensity = on ? 0.22 : (isOrtho ? 1.35 : 0.42);
  fill.intensity = on ? 0.12 : (isOrtho ? 0.7 : 0.34);
  ambient.intensity = on ? 0.05 : (isOrtho ? 0.55 : 0.08);
  renderer.toneMappingExposure = on ? 1.25 : 0.96;
  station.materials.led.emissiveIntensity = on ? 4.2 : 1.6;
  station.materials.screen.emissiveIntensity = on ? 2.4 : 0.65;
  station.materials.sign.emissiveIntensity = on ? 0.8 : 0.12;
  if (station.materials.led) station.materials.led.color.set(on ? 0xe8ffa0 : 0xd9f26b);

  if (!isOrtho && !VIEW.startsWith('detail')) {
    envRT.dispose?.();
    envTexture = makeEnvTexture(on);
    envRT = pmrem.fromEquirectangular(envTexture);
    scene.environment = envRT.texture;
    scene.background = envTexture;
    scene.fog.color.set(on ? 0x081310 : 0xdfe6e2);
    scene.fog.near = on ? 8 : 18;
    scene.fog.far = on ? 34 : 55;
  }
  const btn = document.getElementById('nightBtn');
  if (btn) btn.classList.toggle('on', on);
}
if (nightOn) applyNight(true);

/* ---------------- 交互：模块信息 ---------------- */
const INFO = {
  V01: {
    name: '瓶罐回收模块', id: 'V01',
    desc: '圆形投口 + 压缩翻板，2 × 80 L 可抽换内胆，透明观察窗让满溢状态可见。',
    specs: [['单仓容积', '160 L'], ['投口高度', '1400 mm'], ['清运方式', '前开门抽换']],
  },
  P01: {
    name: '纸箱循环模块', id: 'P01',
    desc: '正面压扁投入，背面共享取箱。内部捆扎台与防潮衬板，让快递纸箱二次使用。',
    specs: [['有效容积', '300 L'], ['投口尺寸', '500×130'], ['双面', '投 / 取分离']],
  },
  B01: {
    name: '书物漂流模块', id: 'B01',
    desc: '四层开放格架，前后贯通。教材、小说、文具取一放一，形成微型共享书架。',
    specs: [['层数', '4 层'], ['净宽', '520 mm'], ['维护', '开放整理']],
  },
  E01: {
    name: '电子小件模块', id: 'E01',
    desc: '独立防火电池格与锁闭抽屉，收充电宝、耳机、数据线等小件电子废弃物。',
    specs: [['防火', '陶瓷纤维'], ['开启', '管理员'], ['清运', '独立台账']],
  },
  S01: {
    name: '智能终端模块', id: 'S01',
    desc: '21.5″ 竖屏、刷卡 / 扫码、称重与积分。电子纸低功耗常显，断网可离线记账。',
    specs: [['识别', 'NFC + QR'], ['联网', '4G / Wi-Fi'], ['供电', '300 W 光伏']],
  },
};

const infoCard = document.getElementById('infoCard');
const infoId = document.getElementById('infoId');
const infoName = document.getElementById('infoName');
const infoDesc = document.getElementById('infoDesc');
const infoSpecs = document.getElementById('infoSpecs');

let activeModule = null;

/* 操作三维时收起左侧文字面板，结束操作后恢复 */
let immersiveTimer = null;
const heroCopy = document.querySelector('.hero-copy');

/* 部分设备在三维持续渲染时会延迟 CSS 过渡甚至不启动过渡，
   导致面板卡在可见状态；这里直接写内联样式，保证各端即时收起/恢复。 */
function setHeroCopyHidden(hide) {
  if (!heroCopy) return;
  heroCopy.style.transition = 'none';
  heroCopy.style.opacity = hide ? '0' : '1';
  heroCopy.style.transform = hide ? 'translateY(10px)' : 'none';
  heroCopy.style.visibility = hide ? 'hidden' : 'visible';
  heroCopy.setAttribute('aria-hidden', hide ? 'true' : 'false');
}

function setImmersive(on) {
  clearTimeout(immersiveTimer);
  document.body.classList.toggle('immersive', on);
  setHeroCopyHidden(on);
}

function showInfo(id) {
  const d = INFO[id];
  if (!d) return;
  activeModule = id;
  infoId.textContent = d.id;
  infoName.textContent = d.name;
  infoDesc.textContent = d.desc;
  infoSpecs.innerHTML = d.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  infoCard.classList.add('show');
  document.body.classList.add('stage-focus');
  setImmersive(true);
  document.querySelectorAll('.rail-item').forEach((b) => b.classList.toggle('active', b.dataset.module === id));
}
function hideInfo() {
  activeModule = null;
  infoCard.classList.remove('show');
  document.body.classList.remove('stage-focus');
  setImmersive(false);
  document.querySelectorAll('.rail-item').forEach((b) => b.classList.remove('active'));
}
document.getElementById('infoClose')?.addEventListener('click', () => {
  hideInfo();
  flyTo(VIEWS.hero.pos, VIEWS.hero.target);
});

/* 相机飞行 */
let camAnim = null;
function flyTo(pos, target, dur = 900) {
  [pos, target] = fitForScreen(pos, target);
  camAnim = {
    p0: camera.position.clone(), p1: new THREE.Vector3(...pos),
    t0: controls.target.clone(), t1: new THREE.Vector3(...target),
    start: performance.now(), dur,
  };
}
function focusModule(id) {
  const p = station.focusPoints[id];
  if (!p) return;
  document.querySelectorAll('.rail-item').forEach((x) => {
    x.classList.toggle('active', x.dataset.module === id);
  });
  const target = [p.x, 1.18, 0.05];
  let pos = [p.x + 1.55, 1.85, 2.55];
  if (window.innerWidth <= 860) {
    const t = new THREE.Vector3(p.x, 1.18, 0.05);
    pos = new THREE.Vector3(...pos).sub(t).multiplyScalar(1.7).add(t).toArray();
  }
  flyTo(pos, target, 950);
  showInfo(id);
}

/* 射线拾取 */
const ray = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down = null;
  if (moved > 6 || isOrtho) return;
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObject(station.group, true);
  for (const h of hits) {
    let o = h.object;
    while (o && o !== station.group) {
      if (o.userData.moduleId) { focusModule(o.userData.moduleId); return; }
      o = o.parent;
    }
  }
});

/* 拖拽 / 滚轮缩放时收起左侧文字面板 */
let pressPt = null;
canvas.addEventListener('pointerdown', (e) => {
  pressPt = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', (e) => {
  if (!pressPt) return;
  if (Math.hypot(e.clientX - pressPt.x, e.clientY - pressPt.y) > 8) setImmersive(true);
});
window.addEventListener('pointerup', () => {
  if (!pressPt) return;
  pressPt = null;
  clearTimeout(immersiveTimer);
  if (!activeModule) {
    immersiveTimer = setTimeout(() => setImmersive(false), 320);
  }
});
canvas.addEventListener('wheel', () => {
  setImmersive(true);
  clearTimeout(immersiveTimer);
  immersiveTimer = setTimeout(() => {
    if (!activeModule) setImmersive(false);
  }, 800);
}, { passive: true });

/* 底部索引 & 卡片 */
document.querySelectorAll('.rail-item').forEach((b) => {
  b.addEventListener('click', () => {
    focusModule(b.dataset.module);
    if (!b.closest('.stage-rail') && window.scrollY > 10) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
});
document.querySelectorAll('.module-card[data-module]').forEach((c) => {
  c.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => focusModule(c.dataset.module), 380);
  });
});

/* 视图按钮 */
let exploded = VIEW === 'explode';
document.querySelectorAll('.view-switch button').forEach((b) => {
  b.addEventListener('click', () => {
    const v = b.dataset.view;
    document.querySelectorAll('.view-switch button').forEach((x) => {
      x.classList.toggle('active', x.dataset.view === v);
    });
    document.body.classList.toggle('stage-focus', v !== 'hero');
    if (v === 'explode') {
      exploded = true;
      labels.forEach((l) => (l.visible = true));
      let ep = VIEWS.explode.pos;
      if (window.innerWidth <= 860) {
        const t = new THREE.Vector3(...VIEWS.explode.target);
        ep = new THREE.Vector3(...ep).sub(t).multiplyScalar(1.55).add(t).toArray();
      }
      flyTo(ep, VIEWS.explode.target, 900);
    } else if (v === 'front') {
      exploded = false;
      labels.forEach((l) => (l.visible = false));
      flyTo([0, 1.12, 8.4], [0, 1.12, 0], 900);
    } else if (v === 'night') {
      exploded = false;
      labels.forEach((l) => (l.visible = false));
      applyNight(!nightOn);
      flyTo(VIEWS.hero.pos, VIEWS.hero.target, 900);
    } else {
      exploded = false;
      labels.forEach((l) => (l.visible = false));
      flyTo(VIEWS.hero.pos, VIEWS.hero.target, 900);
      setImmersive(false);
    }
  });
});

/* 夜景按钮 */
document.getElementById('nightBtn')?.addEventListener('click', () => applyNight(!nightOn));

/* 顶栏、菜单、滚动显现 */
const topbar = document.getElementById('topbar');
const onScroll = () => topbar?.classList.toggle('solid', window.scrollY > 60);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* 离开首屏 / 三维舞台后收起模块卡片 */
const stageSection = document.getElementById('stage');
function stageOnScreen() {
  return !!stageSection && getComputedStyle(stageSection).display !== 'none';
}
window.addEventListener('scroll', () => {
  if (!stageSection || !infoCard.classList.contains('show')) return;
  /* 桌面 / 平板没有独立舞台，滚动时不收起卡片 */
  if (!stageOnScreen()) return;
  if (window.scrollY > stageSection.offsetTop + stageSection.offsetHeight - 160) hideInfo();
}, { passive: true });

const menu = document.getElementById('mobileMenu');
document.getElementById('menuBtn')?.addEventListener('click', () => menu?.classList.toggle('open'));
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));

/* ---------------- 渲染循环 ---------------- */
const clock = new THREE.Clock();
let explodeT = exploded ? 1 : 0;
let firstFrame = true;

/* 滚出首屏 + 三维舞台后暂停渲染，降低手机负担 */
let renderLimit = 0;
function measureRenderLimit() {
  const hero = document.querySelector('.hero');
  const stageEl = document.getElementById('stage');
  renderLimit = (hero ? hero.offsetHeight : 0) + (stageEl ? stageEl.offsetHeight : 0) + 80;
}
measureRenderLimit();
window.addEventListener('resize', measureRenderLimit);
window.addEventListener('load', measureRenderLimit);

function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // 爆炸过渡
  const targetT = exploded ? 1 : 0;
  if (Math.abs(explodeT - targetT) > 0.001) {
    explodeT += Math.sign(targetT - explodeT) * Math.min(Math.abs(targetT - explodeT), dt * 1.6);
    station.explodeItems.forEach((o) => {
      o.position.copy(o.userData.base).addScaledVector(o.userData.exp, easeInOut(explodeT));
    });
  }

  // 相机动画
  if (camAnim) {
    const k = Math.min(1, (performance.now() - camAnim.start) / camAnim.dur);
    const e = easeInOut(k);
    camera.position.lerpVectors(camAnim.p0, camAnim.p1, e);
    controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
    if (k >= 1) camAnim = null;
  }

  controls.enabled = !camAnim && !isOrtho;
  controls.update();

  // 夜景呼吸灯
  if (nightOn) {
    const t = clock.elapsedTime;
    station.materials.led.emissiveIntensity = 3.6 + Math.sin(t * 1.4) * 0.5;
  }

  if (SHOT || window.scrollY <= renderLimit) {
    renderer.render(scene, activeCamera);
    labelRenderer.render(scene, activeCamera);
  }
  if (firstFrame) {
    firstFrame = false;
    document.getElementById('sceneLoader')?.classList.add('done');
    window.__READY__ = true;
  }
}
animate();

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  labelRenderer.setSize(w, h);
  if (isOrtho) {
    setupOrtho(VIEW);
  }
}
window.addEventListener('resize', resize);

/* 供截图脚本等待 */
window.__READY__ = false;
setTimeout(() => { window.__READY__ = true; }, 12000);

if (SHOT) {
  // 截图时暂停自动动画，保持稳定构图
  controls.enableDamping = false;
  document.documentElement.style.setProperty('--shot', '1');
}
