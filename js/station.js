import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

/* =========================================================
   循归 LOOPBACK · 校园循环资源模块化分类收纳站
   参数化模型：1 单位 = 1 米，整站 3.0 × 0.9 × 2.2 m
   ========================================================= */

export const DIM = {
  W: 3.0,
  D: 0.9,
  H: 2.2,
  bay: 0.6,
  zFront: 0.45,
  zBack: -0.45,
  moduleTop: 1.9,
  moduleBottom: 0.1,
};

function rnd(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------- 程序化材质纹理 ---------------- */

function woodTexture() {
  const c = canvas(1024, 1024);
  const g = c.getContext('2d');
  const rand = rnd(20261213);
  const grad = g.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, '#a89074');
  grad.addColorStop(0.45, '#987f63');
  grad.addColorStop(1, '#b39a7c');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) {
    const x = rand() * 1024;
    const w = 1 + rand() * 5;
    g.beginPath();
    g.strokeStyle = `rgba(${90 + rand() * 40},${62 + rand() * 30},${36 + rand() * 20},${0.05 + rand() * 0.12})`;
    g.lineWidth = w;
    let xx = x;
    g.moveTo(xx, -20);
    for (let y = 0; y <= 1044; y += 24) {
      xx += Math.sin((y + i * 37) / 90) * 1.8 + (rand() - 0.5) * 0.8;
      g.lineTo(xx, y);
    }
    g.stroke();
  }
  // 细微木纤维
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(70,48,28,${rand() * 0.05})`;
    g.fillRect(rand() * 1024, rand() * 1024, 1 + rand() * 2, 1);
  }
  return c;
}

function pavementTexture() {
  const c = canvas(1024, 1024);
  const g = c.getContext('2d');
  const rand = rnd(77);
  g.fillStyle = '#a9a79f';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 24000; i++) {
    const v = 140 + rand() * 60;
    g.fillStyle = `rgba(${v},${v},${v - 4},${0.12 + rand() * 0.2})`;
    g.fillRect(rand() * 1024, rand() * 1024, 1 + rand() * 3, 1 + rand() * 3);
  }
  g.strokeStyle = 'rgba(92,94,90,0.45)';
  g.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 256) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 1024);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(1024, i);
    g.stroke();
  }
  return c;
}

function solarTexture() {
  const c = canvas(1024, 640);
  const g = c.getContext('2d');
  g.fillStyle = '#0b1c2b';
  g.fillRect(0, 0, 1024, 640);
  const cols = 8;
  const rows = 5;
  const pad = 8;
  const cw = (1024 - pad * (cols + 1)) / cols;
  const ch = (640 - pad * (rows + 1)) / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = pad + x * (cw + pad);
      const py = pad + y * (ch + pad);
      const lg = g.createLinearGradient(px, py, px + cw, py + ch);
      lg.addColorStop(0, '#15354d');
      lg.addColorStop(0.5, '#0d2438');
      lg.addColorStop(1, '#1b4560');
      g.fillStyle = lg;
      g.fillRect(px, py, cw, ch);
      g.strokeStyle = 'rgba(150,190,220,0.22)';
      g.lineWidth = 2;
      g.strokeRect(px + 1, py + 1, cw - 2, ch - 2);
      for (let k = 1; k < 4; k++) {
        g.beginPath();
        g.moveTo(px + (cw / 4) * k, py);
        g.lineTo(px + (cw / 4) * k, py + ch);
        g.strokeStyle = 'rgba(140,180,210,0.12)';
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }
  return c;
}

function screenTexture() {
  const c = canvas(640, 1080);
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1080);
  bg.addColorStop(0, '#0b2b24');
  bg.addColorStop(1, '#061713');
  g.fillStyle = bg;
  g.fillRect(0, 0, 640, 1080);

  g.fillStyle = '#d9f26b';
  g.font = '600 40px "Microsoft YaHei", sans-serif';
  g.fillText('循归', 52, 96);
  g.fillStyle = 'rgba(230,245,238,0.55)';
  g.font = '400 18px "Microsoft YaHei", sans-serif';
  g.fillText('L O O P B A C K   S T A T I O N', 154, 94);

  g.strokeStyle = 'rgba(217,242,107,0.28)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(52, 132);
  g.lineTo(588, 132);
  g.stroke();

  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.font = '300 54px "Microsoft YaHei", sans-serif';
  g.fillText('请刷卡 / 扫码', 52, 238);
  g.fillStyle = 'rgba(180,215,200,0.62)';
  g.font = '400 24px "Microsoft YaHei", sans-serif';
  g.fillText('投递可回收物 · 累积绿色积分', 52, 286);

  // 二维码占位
  const qx = 52;
  const qy = 340;
  const qs = 196;
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.fillRect(qx - 10, qy - 10, qs + 20, qs + 20);
  g.fillStyle = '#0b2b24';
  const rand = rnd(9);
  const n = 15;
  const cell = qs / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (rand() > 0.52) g.fillRect(qx + x * cell, qy + y * cell, cell - 1.5, cell - 1.5);
    }
  }
  [[0, 0], [n - 5, 0], [0, n - 5]].forEach(([bx, by]) => {
    g.fillStyle = '#0b2b24';
    g.fillRect(qx + bx * cell, qy + by * cell, cell * 5, cell * 5);
    g.fillStyle = '#fff';
    g.fillRect(qx + bx * cell + cell, qy + by * cell + cell, cell * 3, cell * 3);
    g.fillStyle = '#0b2b24';
    g.fillRect(qx + bx * cell + cell * 2, qy + by * cell + cell * 2, cell, cell);
  });

  // 状态卡
  const card = (x, y, w, h, label, value, color) => {
    g.fillStyle = 'rgba(255,255,255,0.055)';
    g.beginPath();
    g.roundRect(x, y, w, h, 16);
    g.fill();
    g.fillStyle = 'rgba(210,232,222,0.6)';
    g.font = '400 20px "Microsoft YaHei", sans-serif';
    g.fillText(label, x + 24, y + 40);
    g.fillStyle = color;
    g.font = '600 38px "Microsoft YaHei", sans-serif';
    g.fillText(value, x + 24, y + 88);
  };
  card(320, 340, 268, 112, '今日投递', '128.6 kg', '#d9f26b');
  card(320, 468, 268, 112, '本站积分', '2,480', '#8ae0c2');
  card(52, 576, 536, 96, '当前状态', 'V01 瓶罐仓 62%  ·  正常运行', '#e9f5ef');

  // 底部流程
  g.fillStyle = 'rgba(210,232,222,0.5)';
  g.font = '400 19px "Microsoft YaHei", sans-serif';
  g.fillText('① 刷卡识别   ② 选择品类   ③ 称重投递   ④ 积分到账', 52, 748);

  g.strokeStyle = 'rgba(217,242,107,0.5)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(52, 980);
  g.lineTo(588, 980);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.font = '400 18px "Microsoft YaHei", sans-serif';
  g.fillText('湘潭理工学院 · 校园循环资源计划', 52, 1024);
  return c;
}

function signTexture() {
  const c = canvas(2048, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#103029';
  g.fillRect(0, 0, 2048, 256);
  g.fillStyle = '#d9f26b';
  g.fillRect(0, 236, 2048, 8);
  g.fillStyle = '#f2f7f3';
  g.font = '700 92px "Microsoft YaHei", sans-serif';
  g.fillText('循归', 92, 148);
  g.fillStyle = 'rgba(217,242,107,0.95)';
  g.font = '500 40px "Microsoft YaHei", sans-serif';
  g.fillText('L O O P B A C K', 300, 132);
  g.fillStyle = 'rgba(242,247,243,0.78)';
  g.font = '400 34px "Microsoft YaHei", sans-serif';
  g.fillText('校园循环资源站 · 投递即资源', 300, 190);
  g.strokeStyle = 'rgba(217,242,107,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(92, 196);
  g.lineTo(268, 196);
  g.stroke();
  return c;
}

function iconTexture(kind, color = '#eaf6ef') {
  const c = canvas(256, 256);
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 10;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (kind === 'bottle') {
    g.beginPath();
    g.roundRect(96, 96, 64, 116, 20);
    g.stroke();
    g.beginPath();
    g.moveTo(112, 96);
    g.lineTo(112, 64);
    g.lineTo(144, 64);
    g.lineTo(144, 96);
    g.stroke();
    g.beginPath();
    g.moveTo(108, 46);
    g.lineTo(148, 46);
    g.stroke();
    g.beginPath();
    g.moveTo(112, 132);
    g.lineTo(144, 132);
    g.moveTo(112, 164);
    g.lineTo(144, 164);
    g.stroke();
  } else if (kind === 'box') {
    g.beginPath();
    g.moveTo(58, 88);
    g.lineTo(128, 52);
    g.lineTo(198, 88);
    g.lineTo(198, 168);
    g.lineTo(128, 204);
    g.lineTo(58, 168);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(58, 88);
    g.lineTo(128, 124);
    g.lineTo(198, 88);
    g.moveTo(128, 124);
    g.lineTo(128, 204);
    g.stroke();
  } else if (kind === 'book') {
    g.beginPath();
    g.moveTo(52, 76);
    g.quadraticCurveTo(90, 62, 126, 86);
    g.lineTo(126, 196);
    g.quadraticCurveTo(90, 172, 52, 186);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(204, 76);
    g.quadraticCurveTo(166, 62, 130, 86);
    g.lineTo(130, 196);
    g.quadraticCurveTo(166, 172, 204, 186);
    g.closePath();
    g.stroke();
  } else if (kind === 'battery') {
    g.beginPath();
    g.roundRect(68, 84, 120, 112, 14);
    g.stroke();
    g.beginPath();
    g.moveTo(104, 56);
    g.lineTo(152, 56);
    g.lineTo(152, 84);
    g.moveTo(104, 56);
    g.lineTo(104, 84);
    g.stroke();
    g.beginPath();
    g.moveTo(136, 104);
    g.lineTo(112, 148);
    g.lineTo(128, 148);
    g.lineTo(120, 178);
    g.lineTo(148, 132);
    g.lineTo(130, 132);
    g.closePath();
    g.fill();
  } else if (kind === 'card') {
    g.beginPath();
    g.roundRect(44, 82, 168, 108, 16);
    g.stroke();
    g.beginPath();
    g.moveTo(44, 116);
    g.lineTo(212, 116);
    g.stroke();
    g.beginPath();
    g.roundRect(70, 138, 44, 30, 6);
    g.stroke();
  } else if (kind === 'leaf') {
    g.beginPath();
    g.moveTo(70, 186);
    g.bezierCurveTo(64, 96, 118, 58, 190, 62);
    g.bezierCurveTo(194, 136, 148, 188, 70, 186);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(78, 180);
    g.lineTo(176, 82);
    g.stroke();
  }
  return c;
}

/* ---------------- 材质 ---------------- */

export function makeMaterials() {
  const wood = tex(woodTexture(), { repeat: [1, 1] });
  wood.wrapS = wood.wrapT = THREE.ClampToEdgeWrapping;
  const pave = tex(pavementTexture(), { repeat: [40, 40] });
  const solar = tex(solarTexture());
  const screen = tex(screenTexture());
  const sign = tex(signTexture());

  const mats = {
    frame: new THREE.MeshStandardMaterial({ color: 0x2b3330, roughness: 0.48, metalness: 0.72 }),
    frameLight: new THREE.MeshStandardMaterial({ color: 0x8b9691, roughness: 0.4, metalness: 0.8 }),
    wpc: new THREE.MeshStandardMaterial({ map: wood, color: 0xffffff, roughness: 0.72, metalness: 0.02 }),
    wpcDark: new THREE.MeshStandardMaterial({ map: wood, color: 0x8d765a, roughness: 0.78, metalness: 0.02 }),
    accent: new THREE.MeshStandardMaterial({ color: 0x2a5a4c, roughness: 0.45, metalness: 0.22 }),
    accentLight: new THREE.MeshStandardMaterial({ color: 0x5fa88f, roughness: 0.48, metalness: 0.16 }),
    lime: new THREE.MeshStandardMaterial({ color: 0xd9f26b, roughness: 0.5, metalness: 0.05 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xb9c2bd, roughness: 0.28, metalness: 0.9 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x101715, roughness: 0.62, metalness: 0.25 }),
    black: new THREE.MeshStandardMaterial({ color: 0x050807, roughness: 0.45, metalness: 0.1 }),
    bin: new THREE.MeshStandardMaterial({ color: 0x1f4a3e, roughness: 0.82, metalness: 0.02 }),
    binLight: new THREE.MeshStandardMaterial({ color: 0x3c7a67, roughness: 0.8, metalness: 0.02 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xbfe6d8, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.22,
      transmission: 0.35, thickness: 0.01, side: THREE.DoubleSide,
    }),
    screen: new THREE.MeshStandardMaterial({
      map: screen, emissiveMap: screen, emissive: 0xffffff, emissiveIntensity: 0.65,
      roughness: 0.18, metalness: 0.05,
    }),
    sign: new THREE.MeshStandardMaterial({ map: sign, emissiveMap: sign, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.5 }),
    solar: new THREE.MeshStandardMaterial({ map: solar, color: 0x5f7484, roughness: 0.55, metalness: 0.05 }),
    led: new THREE.MeshStandardMaterial({ color: 0xd9f26b, emissive: 0xd9f26b, emissiveIntensity: 1.6, roughness: 0.4 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xd97b3f, roughness: 0.5, metalness: 0.1 }),
    concrete: new THREE.MeshStandardMaterial({ map: pave, color: 0x9a9a92, roughness: 0.94, metalness: 0.0 }),
    pad: new THREE.MeshStandardMaterial({ color: 0x8a8b83, roughness: 0.92, metalness: 0 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.95 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4d7a52, roughness: 0.9 }),
    leaf2: new THREE.MeshStandardMaterial({ color: 0x6d9663, roughness: 0.9 }),
    cardboard: new THREE.MeshStandardMaterial({ color: 0xa97c4d, roughness: 0.92 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xe8e2d3, roughness: 0.95 }),
  };
  return { mats, screenTexture: screen };
}

/* ---------------- 几何辅助 ---------------- */

function addBox(parent, mats, o) {
  const geo = o.rounded
    ? new RoundedBoxGeometry(o.w, o.h, o.d, 2, o.radius ?? 0.008)
    : new THREE.BoxGeometry(o.w, o.h, o.d);
  const m = new THREE.Mesh(geo, o.mat);
  m.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.receive !== false;
  m.name = o.name || '';
  parent.add(m);
  return m;
}

function addPanel(parent, mats, { x, y, w, h, z, mat, thickness = 0.018, rounded = false }) {
  return addBox(parent, mats, {
    w, h, d: thickness, x, y, z, mat,
    rounded, radius: 0.006,
  });
}

function openingFrame(parent, mats, { x, y, w, h, z, mat, thickness = 0.018 }) {
  // 用四条边框住一个开口（避免 CSG）
  const t = 0.02;
  const totalW = w;
  const totalH = h;
  const stripW = (totalW - t) / 2;
  addPanel(parent, mats, { x: x - (totalW + t) / 4, y, w: stripW, h: totalH, z, mat, thickness });
  addPanel(parent, mats, { x: x + (totalW + t) / 4, y, w: stripW, h: totalH, z, mat, thickness });
  return { stripW };
}

function addIcon(parent, mats, kind, x, y, z, size = 0.1, color = '#eaf6ef', rotation = 0) {
  const t = tex(iconTexture(kind, color));
  const mat = new THREE.MeshStandardMaterial({
    map: t, transparent: true, roughness: 0.6, metalness: 0.05,
    emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.06,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.position.set(x, y, z);
  m.rotation.z = rotation;
  parent.add(m);
  return m;
}

function labelPlate(parent, mats, text, x, y, z, w = 0.3, h = 0.06, color = '#eaf6ef', bg = '#103029', size = 34) {
  const c = canvas(512, Math.round((512 * h) / w));
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(0, 0, c.width, c.height, 18);
  g.fill();
  g.fillStyle = color;
  g.font = `500 ${size}px "Microsoft YaHei", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = tex(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, metalness: 0.05 })
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/* ---------------- 部件构建 ---------------- */

export function createStation() {
  const { mats } = makeMaterials();
  const group = new THREE.Group();
  group.name = 'LOOPBACK_STATION';
  const modules = [];
  const focusPoints = {};
  const explodeItems = [];

  const bayCenters = [-1.2, -0.6, 0, 0.6, 1.2];
  const zF = DIM.zFront;
  const zB = DIM.zBack;

  const reg = (obj, vec) => {
    obj.userData.base = obj.position.clone();
    obj.userData.exp = new THREE.Vector3(...vec);
    explodeItems.push(obj);
    return obj;
  };

  /* ---- 基础与骨架 ---- */
  const baseG = new THREE.Group();
  group.add(baseG);
  addBox(baseG, mats, { w: 3.04, h: 0.08, d: 0.94, x: 0, y: 0.04, z: 0, mat: mats.dark, rounded: true, radius: 0.012, name: 'BASE' });
  addBox(baseG, mats, { w: 2.98, h: 0.016, d: 0.88, x: 0, y: 0.084, z: 0, mat: mats.alu, name: 'BASE_TOP' });
  // 可调地脚
  [[-1.35, 0.35], [1.35, 0.35], [-1.35, -0.35], [1.35, -0.35]].forEach(([x, z]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.06, 20), mats.alu);
    foot.position.set(x, -0.01, z);
    baseG.add(foot);
  });
  reg(baseG, [0, -0.4, 0]);

  const frameG = new THREE.Group();
  group.add(frameG);
  const postX = [-1.48, -0.88, -0.28, 0.28, 0.88, 1.48];
  postX.forEach((x) => {
    [zF - 0.012, zB + 0.012].forEach((z) => {
      addBox(frameG, mats, { w: 0.04, h: 1.8, d: 0.04, x, y: 1.0, z, mat: mats.frame, rounded: true, radius: 0.005, name: 'POST' });
    });
  });
  [0.1, 1.9].forEach((y) => {
    [zF - 0.012, zB + 0.012].forEach((z) => {
      addBox(frameG, mats, { w: 2.98, h: 0.04, d: 0.04, x: 0, y, z, mat: mats.frame, name: 'RAIL' });
    });
  });
  // 侧封板
  [-1.49, 1.49].forEach((x) => {
    addPanel(frameG, mats, { x, y: 1.0, w: 0.018, h: 1.8, z: 0, mat: mats.accent, thickness: 0.9 });
  });
  // 侧面木色嵌入板
  addPanel(frameG, mats, { x: 1.505, y: 0.62, w: 0.008, h: 0.86, z: -0.16, mat: mats.wpc, thickness: 0.34 });
  addPanel(frameG, mats, { x: -1.505, y: 0.62, w: 0.008, h: 0.86, z: -0.16, mat: mats.wpc, thickness: 0.34 });
  for (let i = 0; i < 6; i++) {
    [1.511, -1.511].forEach((x) => {
      addBox(frameG, mats, { w: 0.004, h: 0.018, d: 0.34, x, y: 0.26 + i * 0.145, z: -0.16, mat: mats.frame, cast: false });
    });
  }
  // 侧面品牌与竖向压筋
  const sideC = canvas(1024, 128);
  const sideG = sideC.getContext('2d');
  sideG.clearRect(0, 0, 1024, 128);
  sideG.fillStyle = 'rgba(217,242,107,0.92)';
  sideG.font = '500 46px "Segoe UI", Arial, sans-serif';
  sideG.letterSpacing = '10px';
  sideG.fillText('L O O P B A C K', 8, 82);
  sideG.fillStyle = 'rgba(242,247,243,0.55)';
  sideG.font = '400 24px "Microsoft YaHei", sans-serif';
  sideG.fillText('循归 · 校园循环资源站', 8, 116);
  const sideT = tex(sideC);
  const sideM = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.1075),
    new THREE.MeshStandardMaterial({ map: sideT, transparent: true, roughness: 0.6 })
  );
  sideM.rotation.y = Math.PI / 2;
  sideM.position.set(1.505, 1.48, 0.02);
  frameG.add(sideM);
  [-0.3, 0.28].forEach((z) => {
    addBox(frameG, mats, { w: 0.012, h: 1.7, d: 0.012, x: 1.505, y: 1.0, z, mat: mats.frame, cast: false });
  });
  // 顶部横梁
  addBox(frameG, mats, { w: 3.0, h: 0.06, d: 0.9, x: 0, y: 1.94, z: 0, mat: mats.frame, name: 'TOP_BEAM' });

  /* ---- 顶部雨棚 / 光伏 / 灯带 ---- */
  const roofG = new THREE.Group();
  group.add(roofG);
  addBox(roofG, mats, { w: 3.2, h: 0.07, d: 1.1, x: 0, y: 2.12, z: 0, mat: mats.accent, rounded: true, radius: 0.02, name: 'CANOPY' });
  addBox(roofG, mats, { w: 3.12, h: 0.008, d: 1.04, x: 0, y: 2.082, z: 0, mat: mats.dark, cast: false, name: 'CANOPY_SOFFIT' });
  addBox(roofG, mats, { w: 3.2, h: 0.18, d: 0.03, x: 0, y: 2.015, z: 0.545, mat: mats.accent, rounded: true, radius: 0.008, name: 'FASCIA_F' });
  addBox(roofG, mats, { w: 3.2, h: 0.18, d: 0.03, x: 0, y: 2.015, z: -0.545, mat: mats.accent, rounded: true, radius: 0.008, name: 'FASCIA_B' });
  addBox(roofG, mats, { w: 3.2, h: 0.014, d: 0.038, x: 0, y: 1.922, z: 0.546, mat: mats.alu, cast: false, name: 'TRIM_F' });
  // 顶棚下弦框
  [0.42, -0.42].forEach((z) => {
    addBox(roofG, mats, { w: 3.06, h: 0.04, d: 0.04, x: 0, y: 2.07, z, mat: mats.frame, name: 'ROOF_RAIL' });
  });
  [-1.44, -0.72, 0, 0.72, 1.44].forEach((x) => {
    addBox(roofG, mats, { w: 0.04, h: 0.04, d: 0.86, x, y: 2.07, z: 0, mat: mats.frame, name: 'ROOF_RIP' });
  });
  // 排水沟
  addBox(roofG, mats, { w: 3.2, h: 0.04, d: 0.05, x: 0, y: 2.08, z: -0.53, mat: mats.dark, name: 'GUTTER' });
  addBox(roofG, mats, { w: 0.04, h: 1.98, d: 0.04, x: 1.44, y: 1.0, z: -0.44, mat: mats.frame, name: 'DOWNSPOUT' });
  // 灯带
  addBox(roofG, mats, { w: 2.96, h: 0.012, d: 0.012, x: 0, y: 1.985, z: 0.556, mat: mats.led, name: 'LED_STRIP', cast: false });
  // 标识牌
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.1875), mats.sign);
  sign.position.set(-0.08, 2.02, 0.562);
  roofG.add(sign);
  // 光伏组件
  const pvG = new THREE.Group();
  roofG.add(pvG);
  pvG.position.set(0, 2.18, 0);
  pvG.rotation.x = -0.08;
  addBox(pvG, mats, { w: 1.86, h: 0.008, d: 0.96, x: 0, y: -0.006, z: 0, mat: mats.dark, cast: false, name: 'PV_BACK' });
  const pv = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.9), mats.solar);
  pv.rotation.x = -Math.PI / 2;
  pv.position.set(0, 0.004, 0);
  pv.receiveShadow = true;
  pvG.add(pv);
  // 铝合金边框
  addBox(pvG, mats, { w: 1.86, h: 0.014, d: 0.024, x: 0, y: 0.006, z: 0.462, mat: mats.alu, name: 'PV_EDGE' });
  addBox(pvG, mats, { w: 1.86, h: 0.014, d: 0.024, x: 0, y: 0.006, z: -0.462, mat: mats.alu, name: 'PV_EDGE' });
  addBox(pvG, mats, { w: 0.024, h: 0.014, d: 0.948, x: 0.918, y: 0.006, z: 0, mat: mats.alu, name: 'PV_EDGE' });
  addBox(pvG, mats, { w: 0.024, h: 0.014, d: 0.948, x: -0.918, y: 0.006, z: 0, mat: mats.alu, name: 'PV_EDGE' });
  // 支架
  [[-0.72, -0.34], [0.72, -0.34], [-0.72, 0.34], [0.72, 0.34]].forEach(([x, z]) => {
    addBox(pvG, mats, { w: 0.03, h: 0.06, d: 0.03, x, y: -0.03, z, mat: mats.frame, cast: false });
  });
  reg(roofG, [0, 0.8, 0]);

  /* ---- 五个功能模块 ---- */
  const moduleDefs = [
    { id: 'V01', name: '瓶罐回收', color: 0xd9f26b, x: bayCenters[0] },
    { id: 'P01', name: '纸箱循环', color: 0xd9a45b, x: bayCenters[1] },
    { id: 'B01', name: '书物漂流', color: 0x8ae0c2, x: bayCenters[2] },
    { id: 'E01', name: '电子小件', color: 0xd97b3f, x: bayCenters[3] },
    { id: 'S01', name: '智能终端', color: 0x7fb6ff, x: bayCenters[4] },
  ];

  moduleDefs.forEach((def) => {
    const mg = new THREE.Group();
    mg.userData.moduleId = def.id;
    group.add(mg);
    focusPoints[def.id] = new THREE.Vector3(def.x, 1.15, zF);
    const front = new THREE.Group();
    const rear = new THREE.Group();
    mg.add(front, rear);
    modules.push({ ...def, group: mg, front, rear });
    const mi = bayCenters.indexOf(def.x);
    reg(mg, [[-1.5, -0.75, 0, 0.75, 1.5][mi], 0, 0]);
    // 模块自成箱体：左右侧板 + 顶底板，便于独立拆装
    addPanel(mg, mats, { x: def.x - 0.288, y: 1.0, w: 0.02, h: 1.78, z: 0, mat: mats.accent, thickness: 0.86 });
    addPanel(mg, mats, { x: def.x + 0.288, y: 1.0, w: 0.02, h: 1.78, z: 0, mat: mats.accent, thickness: 0.86 });
    addBox(mg, mats, { w: 0.556, h: 0.02, d: 0.86, x: def.x, y: 0.11, z: 0, mat: mats.frame, cast: false });
    addBox(mg, mats, { w: 0.556, h: 0.02, d: 0.86, x: def.x, y: 1.89, z: 0, mat: mats.frame, cast: false });

    // 每个模块的前后包板（留出开口）
    const pw = 0.56;
    const ph = 1.78;
    const py = 1.0;

    // 每个模块的连续基板，保证立面没有结构性缝隙
    if (def.id !== 'B01') {
      addPanel(front, mats, { x: def.x, y: py, w: pw, h: ph, z: zF - 0.012, mat: mats.accent });
    } else {
      // 开放书架：深色内衬背板 + 顶部/底部封板
      addPanel(front, mats, { x: def.x, y: py, w: pw, h: ph, z: zB + 0.07, mat: mats.wpcDark });
      addPanel(front, mats, { x: def.x, y: 1.86, w: pw, h: 0.08, z: zF - 0.03, mat: mats.wpcDark });
      addPanel(front, mats, { x: def.x, y: 0.14, w: pw, h: 0.08, z: zF - 0.03, mat: mats.wpcDark });
    }

    if (def.id === 'V01') {
      // 上部门板（投口与屏）
      addPanel(front, mats, { x: def.x, y: 1.53, w: pw, h: 0.7, z: zF + 0.012, mat: mats.accent });
      // 投口
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.05, 40), mats.alu);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(def.x, 1.4, zF + 0.04);
      collar.castShadow = true;
      front.add(collar);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.055, 40), mats.black);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(def.x, 1.4, zF + 0.042);
      front.add(hole);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 12, 48), mats.lime);
      ring.position.set(def.x, 1.4, zF + 0.069);
      front.add(ring);
      // 投口翻板
      addBox(front, mats, { w: 0.12, h: 0.04, d: 0.012, x: def.x, y: 1.4, z: zF + 0.072, mat: mats.dark, rounded: true, radius: 0.004, rx: -0.25 });
      addIcon(front, mats, 'bottle', def.x, 1.58, zF + 0.032, 0.09, '#d9f26b');
      labelPlate(front, mats, '瓶 · 罐', def.x, 1.685, zF + 0.032, 0.2, 0.045, '#eaf6ef', '#2f6f5e', 44);

      // 观察窗：浅凸出的样品腔，避免穿透基板
      addBox(front, mats, { w: 0.28, h: 0.22, d: 0.07, x: def.x, y: 1.02, z: zF + 0.035, mat: mats.dark, rounded: true, radius: 0.008 });
      for (let i = 0; i < 4; i++) {
        const b = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.022, 0.11, 14),
          new THREE.MeshStandardMaterial({ color: i % 2 ? 0x9fd6c4 : 0xd9e9df, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.7 })
        );
        b.position.set(def.x - 0.075 + (i % 2) * 0.1, 1.0 + Math.floor(i / 2) * 0.02, zF + 0.055);
        b.rotation.z = (i % 2 ? 1 : -1) * 0.12;
        front.add(b);
      }
      const win = addBox(front, mats, { w: 0.26, h: 0.2, d: 0.006, x: def.x, y: 1.02, z: zF + 0.072, mat: mats.glass, cast: false });
      win.renderOrder = 2;

      // 下部检修门
      addPanel(front, mats, { x: def.x, y: 0.5, w: pw, h: 0.66, z: zF + 0.012, mat: mats.accent });
      const door = addBox(front, mats, { w: 0.5, h: 0.6, d: 0.024, x: def.x, y: 0.5, z: zF + 0.024, mat: mats.accent, rounded: true, radius: 0.006, name: 'DOOR_V01' });
      addBox(front, mats, { w: 0.5, h: 0.012, d: 0.026, x: def.x, y: 0.78, z: zF + 0.025, mat: mats.wpc, cast: false });
      addBox(front, mats, { w: 0.16, h: 0.018, d: 0.02, x: def.x, y: 0.72, z: zF + 0.045, mat: mats.alu, name: 'HANDLE' });
      labelPlate(front, mats, '满溢即清运', def.x, 0.33, zF + 0.04, 0.26, 0.04, '#eaf6ef', '#2f6f5e', 36);
      // 中段横向分缝
      addBox(front, mats, { w: 0.5, h: 0.012, d: 0.012, x: def.x, y: 0.84, z: zF + 0.02, mat: mats.dark, cast: false });
      addBox(front, mats, { w: 0.12, h: 0.03, d: 0.01, x: def.x + 0.17, y: 0.88, z: zF + 0.025, mat: mats.lime, cast: false });
      // 满溢刻度条
      addBox(front, mats, { w: 0.018, h: 0.44, d: 0.01, x: def.x + 0.225, y: 0.47, z: zF + 0.038, mat: mats.dark, cast: false });
      addBox(front, mats, { w: 0.010, h: 0.28, d: 0.012, x: def.x + 0.225, y: 0.39, z: zF + 0.045, mat: mats.lime, cast: false });
      // 内胆
      for (let i = 0; i < 2; i++) {
        const bin = addBox(mg, mats, {
          w: 0.24, h: 0.62, d: 0.5, x: def.x - 0.125 + i * 0.25, y: 0.44, z: 0.08,
          mat: mats.bin, rounded: true, radius: 0.012, name: 'BIN_V01',
        });
        reg(bin, [i ? 0.35 : -0.35, 0, 0.55]);
      }
      // 状态灯
      addBox(front, mats, { w: 0.05, h: 0.018, d: 0.01, x: def.x + 0.21, y: 1.76, z: zF + 0.013, mat: mats.led, cast: false });
      // 背面检修门
      addPanel(rear, mats, { x: def.x, y: 1.0, w: pw, h: 1.78, z: zB, mat: mats.wpc });
      addBox(rear, mats, { w: 0.44, h: 0.006, d: 0.004, x: def.x, y: 1.45, z: zB - 0.012, mat: mats.dark, cast: false });
      for (let i = 0; i < 6; i++) {
        addBox(rear, mats, { w: 0.44, h: 0.008, d: 0.008, x: def.x, y: 1.18 + i * 0.035, z: zB - 0.012, mat: mats.frame, cast: false });
      }
    }

    if (def.id === 'P01') {
      addPanel(front, mats, { x: def.x, y: 1.56, w: pw, h: 0.64, z: zF + 0.012, mat: mats.wpc });
      // 投递口
      const slotW = 0.44;
      const slotH = 0.13;
      addBox(front, mats, { w: slotW + 0.05, h: slotH + 0.05, d: 0.03, x: def.x, y: 1.3, z: zF + 0.012, mat: mats.alu, rounded: true, radius: 0.01 });
      addBox(front, mats, { w: slotW, h: slotH, d: 0.02, x: def.x, y: 1.3, z: zF + 0.03, mat: mats.black, cast: false });
      addBox(front, mats, { w: slotW, h: 0.02, d: 0.05, x: def.x, y: 1.365, z: zF + 0.045, mat: mats.dark, rounded: true, radius: 0.006, rx: -0.3 });
      addIcon(front, mats, 'box', def.x - 0.11, 1.55, zF + 0.012, 0.09, '#f2e6d2');
      labelPlate(front, mats, '纸箱 · 压扁后投入', def.x + 0.07, 1.55, zF + 0.012, 0.34, 0.045, '#eaf6ef', '#2f6f5e', 34);
      addPanel(front, mats, { x: def.x, y: 0.62, w: pw, h: 0.96, z: zF + 0.012, mat: mats.accent });
      labelPlate(front, mats, 'PAPER  /  CARTON', def.x, 0.9, zF + 0.012, 0.3, 0.04, '#d9f26b', '#1c3b33', 30);
      labelPlate(front, mats, 'PAPER', def.x, 0.56, zF + 0.014, 0.24, 0.07, 'rgba(234,246,239,0.55)', '#2a5a4c', 64);
      addIcon(front, mats, 'box', def.x, 0.36, zF + 0.016, 0.09, 'rgba(234,246,239,0.45)');
      addBox(front, mats, { w: 0.3, h: 0.012, d: 0.004, x: def.x, y: 0.82, z: zF + 0.012, mat: mats.lime, cast: false });

      // 背面共享取箱口
      addPanel(rear, mats, { x: def.x, y: 1.55, w: pw, h: 0.7, z: zB, mat: mats.wpc });
      addPanel(rear, mats, { x: def.x, y: 0.5, w: pw, h: 0.8, z: zB, mat: mats.wpc });
      addBox(rear, mats, { w: 0.48, h: 0.4, d: 0.03, x: def.x, y: 1.08, z: zB - 0.015, mat: mats.alu, rounded: true, radius: 0.01 });
      addBox(rear, mats, { w: 0.42, h: 0.34, d: 0.02, x: def.x, y: 1.08, z: zB - 0.03, mat: mats.black, cast: false });
      // 内部纸箱
      for (let i = 0; i < 3; i++) {
        const cb = addBox(mg, mats, {
          w: 0.3, h: 0.12, d: 0.26, x: def.x + (i % 2 ? 0.02 : -0.02), y: 0.38 + i * 0.13, z: -0.12,
          mat: mats.cardboard, rounded: true, radius: 0.004, name: 'CARTON',
        });
        cb.rotation.y = (i - 1) * 0.08;
        addBox(mg, mats, { w: 0.302, h: 0.012, d: 0.06, x: cb.position.x, y: cb.position.y + 0.062, z: -0.12, mat: mats.paper, cast: false });
      }
      labelPlate(rear, mats, '共享取箱 · 免费自取', def.x, 1.33, zB - 0.05, 0.36, 0.05, '#103029', '#d9f26b', 34);
      addIcon(rear, mats, 'leaf', def.x + 0.16, 1.24, zB - 0.05, 0.06, '#103029');
      // 背面小挂钩
      addBox(rear, mats, { w: 0.03, h: 0.03, d: 0.06, x: def.x - 0.22, y: 1.55, z: zB - 0.05, mat: mats.alu });
    }

    if (def.id === 'B01') {
      // 开放式格架：两侧板 + 层板 + 背板留空
      addPanel(front, mats, { x: def.x - 0.29, y: 1.0, w: 0.04, h: 1.78, z: zF - 0.05, mat: mats.wpcDark });
      addPanel(front, mats, { x: def.x + 0.29, y: 1.0, w: 0.04, h: 1.78, z: zF - 0.05, mat: mats.wpcDark });
      addPanel(front, mats, { x: def.x, y: 1.86, w: pw, h: 0.06, z: zF - 0.05, mat: mats.wpcDark });
      addPanel(front, mats, { x: def.x, y: 0.14, w: pw, h: 0.08, z: zF - 0.05, mat: mats.wpcDark });
      [0.52, 0.9, 1.28, 1.66].forEach((y) => {
        addPanel(front, mats, { x: def.x, y, w: 0.52, h: 0.025, z: zF - 0.05, mat: mats.wpc });
        addBox(front, mats, { w: 0.5, h: 0.012, d: 0.02, x: def.x, y: y - 0.018, z: zF - 0.005, mat: mats.alu, cast: false });
      });
      // 书与文具
      const colors = [0x4a6b63, 0x8a6a4f, 0x6b5a4a, 0x3f5a6b, 0x7a5a62, 0x6b7a5a, 0x8a7a5f];
      const rand = rnd(31);
      [0.56, 0.94, 1.32, 1.7].forEach((y, si) => {
        let bx = def.x - 0.24;
        const n = 13 + (si % 2);
        for (let i = 0; i < n; i++) {
          const w = 0.016 + rand() * 0.012;
          const h = 0.14 + rand() * 0.09;
          if (bx + w > def.x + 0.24) break;
          const b = addBox(mg, mats, {
            w, h, d: 0.16 + rand() * 0.04, x: bx + w / 2, y: y + h / 2, z: zF - 0.12,
            mat: new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.85 }),
            rounded: true, radius: 0.002, name: 'BOOK',
          });
          b.rotation.z = (rand() - 0.5) * 0.02;
          bx += w + 0.004;
        }
      });
      // 小盆栽
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 20), mats.orange);
      pot.position.set(def.x + 0.17, 0.98, zF - 0.2);
      group.add(pot);
      const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), mats.leaf2);
      leaves.position.set(def.x + 0.17, 1.05, zF - 0.2);
      group.add(leaves);
      // 背面同样开放，增加侧向可视
      addPanel(rear, mats, { x: def.x - 0.29, y: 1.0, w: 0.04, h: 1.78, z: zB + 0.05, mat: mats.wpcDark });
      addPanel(rear, mats, { x: def.x + 0.29, y: 1.0, w: 0.04, h: 1.78, z: zB + 0.05, mat: mats.wpcDark });
      addPanel(rear, mats, { x: def.x, y: 1.86, w: pw, h: 0.06, z: zB + 0.05, mat: mats.wpcDark });
    }

    if (def.id === 'E01') {
      addPanel(front, mats, { x: def.x, y: 1.6, w: pw, h: 0.56, z: zF + 0.012, mat: mats.wpc });
      addPanel(front, mats, { x: def.x, y: 0.55, w: pw, h: 0.82, z: zF + 0.012, mat: mats.accent });
      // 锁抽屉
      addBox(front, mats, { w: 0.48, h: 0.27, d: 0.03, x: def.x, y: 0.92, z: zF + 0.025, mat: mats.alu, rounded: true, radius: 0.008 });
      addBox(front, mats, { w: 0.42, h: 0.2, d: 0.02, x: def.x, y: 0.92, z: zF + 0.045, mat: mats.wpcDark, rounded: true, radius: 0.006 });
      addBox(front, mats, { w: 0.1, h: 0.014, d: 0.02, x: def.x, y: 0.92, z: zF + 0.06, mat: mats.alu });
      addBox(front, mats, { w: 0.018, h: 0.018, d: 0.01, x: def.x + 0.17, y: 0.99, z: zF + 0.058, mat: mats.lime, cast: false });
      // 电池投口
      addBox(front, mats, { w: 0.2, h: 0.12, d: 0.03, x: def.x, y: 1.42, z: zF + 0.02, mat: mats.orange, rounded: true, radius: 0.008 });
      addBox(front, mats, { w: 0.13, h: 0.05, d: 0.02, x: def.x, y: 1.42, z: zF + 0.04, mat: mats.black, cast: false });
      addIcon(front, mats, 'battery', def.x, 1.56, zF + 0.012, 0.08, '#f4e3d2');
      labelPlate(front, mats, '电池 · 小家电', def.x, 1.3, zF + 0.012, 0.26, 0.04, '#f4e3d2', '#5a3320', 34);
      // 散热百叶
      for (let i = 0; i < 5; i++) {
        addBox(front, mats, { w: 0.3, h: 0.008, d: 0.008, x: def.x, y: 1.72 + i * 0.02, z: zF + 0.012, mat: mats.dark, cast: false });
      }
      labelPlate(front, mats, 'E-WASTE  ·  防雨防火', def.x, 0.62, zF + 0.012, 0.34, 0.04, '#d9f26b', '#1c3b33', 30);
      // 背部门
      addPanel(rear, mats, { x: def.x, y: 1.0, w: pw, h: 1.78, z: zB, mat: mats.accent });
      addBox(rear, mats, { w: 0.46, h: 0.7, d: 0.02, x: def.x, y: 0.85, z: zB - 0.02, mat: mats.wpcDark, rounded: true, radius: 0.006 });
      for (let i = 0; i < 8; i++) {
        addBox(rear, mats, { w: 0.36, h: 0.006, d: 0.006, x: def.x, y: 0.62 + i * 0.03, z: zB - 0.032, mat: mats.dark, cast: false });
      }
    }

    if (def.id === 'S01') {
      addPanel(front, mats, { x: def.x, y: 1.62, w: pw, h: 0.5, z: zF + 0.012, mat: mats.accent });
      addPanel(front, mats, { x: def.x, y: 0.5, w: pw, h: 0.72, z: zF + 0.012, mat: mats.accent });
      // 竖屏
      addBox(front, mats, { w: 0.37, h: 0.62, d: 0.035, x: def.x, y: 1.38, z: zF + 0.03, mat: mats.black, rounded: true, radius: 0.008 });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.335, 0.575), mats.screen);
      scr.position.set(def.x, 1.38, zF + 0.049);
      front.add(scr);
      // 刷卡区
      addBox(front, mats, { w: 0.14, h: 0.1, d: 0.02, x: def.x, y: 1.0, z: zF + 0.02, mat: mats.alu, rounded: true, radius: 0.006 });
      addBox(front, mats, { w: 0.1, h: 0.06, d: 0.008, x: def.x, y: 1.0, z: zF + 0.034, mat: mats.dark, cast: false });
      addIcon(front, mats, 'card', def.x, 1.0, zF + 0.04, 0.055, '#d9f26b');
      // 取纸口 / 小票
      addBox(front, mats, { w: 0.18, h: 0.012, d: 0.02, x: def.x, y: 0.94, z: zF + 0.03, mat: mats.dark, cast: false });
      // 服务门
      addBox(front, mats, { w: 0.5, h: 0.6, d: 0.024, x: def.x, y: 0.46, z: zF + 0.025, mat: mats.accent, rounded: true, radius: 0.006 });
      addBox(front, mats, { w: 0.12, h: 0.016, d: 0.02, x: def.x - 0.14, y: 0.56, z: zF + 0.05, mat: mats.alu });
      for (let i = 0; i < 6; i++) {
        addBox(front, mats, { w: 0.3, h: 0.007, d: 0.008, x: def.x, y: 0.24 + i * 0.035, z: zF + 0.014, mat: mats.dark, cast: false });
      }
      labelPlate(front, mats, 'SERVICE', def.x, 0.19, zF + 0.016, 0.2, 0.028, 'rgba(234,246,239,0.45)', '#2a5a4c', 34);
      // 顶部状态条
      addBox(front, mats, { w: 0.42, h: 0.03, d: 0.01, x: def.x, y: 1.78, z: zF + 0.014, mat: mats.led, cast: false });
      labelPlate(front, mats, 'SMART HUB', def.x, 1.72, zF + 0.012, 0.24, 0.035, '#d9f26b', '#123029', 34);
      // 背面服务门
      addPanel(rear, mats, { x: def.x, y: 1.0, w: pw, h: 1.78, z: zB, mat: mats.wpc });
      addBox(rear, mats, { w: 0.46, h: 1.2, d: 0.02, x: def.x, y: 1.05, z: zB - 0.02, mat: mats.accent, rounded: true, radius: 0.006 });
      for (let i = 0; i < 9; i++) {
        addBox(rear, mats, { w: 0.32, h: 0.006, d: 0.006, x: def.x, y: 0.7 + i * 0.04, z: zB - 0.032, mat: mats.dark, cast: false });
      }
    }

    // 前后面板轻微爆炸

    // 模块之间的深色阴影缝，而不是外凸门框
    [-0.292, 0.292].forEach((dx) => {
      addBox(frameG, mats, {
        w: 0.008, h: 1.76, d: 0.016, x: def.x + dx, y: 1.0, z: zF + 0.01,
        mat: mats.black, cast: false, name: 'SHADOW_GAP',
      });
    });
  });

  /* ---- 统一立面：竖向分缝 + 横向结构带 + 顶部压条 ---- */
  [-0.9, -0.3, 0.3, 0.9].forEach((x) => {
    addBox(group, mats, { w: 0.016, h: 1.78, d: 0.014, x, y: 1.0, z: zF + 0.004, mat: mats.frame, cast: false, name: 'REVEAL' });
  });
  [[-0.9, 1.18], [0.6, 0.58]].forEach(([cx, w]) => {
    [0.855, 1.175].forEach((y) => {
      addBox(group, mats, { w, h: 0.012, d: 0.012, x: cx, y, z: zF + 0.006, mat: mats.frame, cast: false, name: 'BAND' });
    });
  });
  addBox(group, mats, { w: 2.98, h: 0.035, d: 0.02, x: 0, y: 1.885, z: zF + 0.006, mat: mats.alu, cast: false, name: 'TOP_TRIM' });

  /* ---- 场景陈设（不计入整站） ---- */
  const context = new THREE.Group();
  context.name = 'CONTEXT';
  group.add(context);

  // 地面
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mats.concrete);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  context.add(ground);
  // 树
  const tree = (x, z, s = 1) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 1.5 * s, 12), mats.bark);
    trunk.position.y = 0.75 * s;
    trunk.castShadow = true;
    t.add(trunk);
    [[0, 1.75, 0, 0.55], [-0.32, 1.55, 0.12, 0.38], [0.3, 1.62, -0.1, 0.42]].forEach(([dx, dy, dz, r]) => {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), Math.random() > 0.5 ? mats.leaf : mats.leaf2);
      f.position.set(dx * s, dy * s, dz * s);
      f.castShadow = true;
      t.add(f);
    });
    t.position.set(x, 0, z);
    context.add(t);
  };

  // 座凳
  const bench = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    addBox(bench, mats, { w: 0.09, h: 0.03, d: 0.46, x: -0.32 + i * 0.16, y: 0.45, z: 0, mat: mats.wpc, rounded: true, radius: 0.006 });
  }
  [[-0.36, 0.17], [0.36, 0.17], [-0.36, -0.17], [0.36, -0.17]].forEach(([x, z]) => {
    addBox(bench, mats, { w: 0.03, h: 0.44, d: 0.03, x, y: 0.22, z, mat: mats.frame });
  });
  bench.position.set(-3.5, 0, 1.9);
  bench.rotation.y = 0.35;
  context.add(bench);

  // 花箱
  const planter = new THREE.Group();
  addBox(planter, mats, { w: 0.9, h: 0.42, d: 0.4, x: 0, y: 0.21, z: 0, mat: mats.pad, rounded: true, radius: 0.02 });
  for (let i = 0; i < 12; i++) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.34 + Math.random() * 0.2, 5), i % 2 ? mats.leaf : mats.leaf2);
    blade.position.set(-0.34 + i * 0.06, 0.58, (Math.random() - 0.5) * 0.2);
    blade.rotation.z = (Math.random() - 0.5) * 0.35;
    blade.castShadow = true;
    planter.add(blade);
  }
  planter.position.set(3.55, 0, 0.9);
  context.add(planter);

  // 快递箱堆（叙事道具）
  const cb1 = addBox(context, mats, { w: 0.42, h: 0.34, d: 0.32, x: -2.05, y: 0.17, z: 0.55, mat: mats.cardboard, rounded: true, radius: 0.005 });
  cb1.rotation.y = 0.25;
  addBox(context, mats, { w: 0.43, h: 0.012, d: 0.05, x: -2.05, y: 0.34, z: 0.55, mat: mats.paper, cast: false, ry: 0.25 });
  const cb2 = addBox(context, mats, { w: 0.3, h: 0.24, d: 0.26, x: -2.0, y: 0.46, z: 0.53, mat: mats.cardboard, rounded: true, radius: 0.004 });
  cb2.rotation.y = -0.12;

  // 接触阴影贴片
  const sc = canvas(512, 512);
  const sg = sc.getContext('2d');
  const rg = sg.createRadialGradient(256, 256, 20, 256, 256, 250);
  rg.addColorStop(0, 'rgba(0,0,0,0.55)');
  rg.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = rg;
  sg.fillRect(0, 0, 512, 512);
  const shadowTex = tex(sc);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  context.add(shadow);

  return {
    group,
    modules,
    focusPoints,
    explodeItems,
    context,
    ground,
    shadow,
    pv: pvG,
    materials: mats,
    dims: DIM,
  };
}
