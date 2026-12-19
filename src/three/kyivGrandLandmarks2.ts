import * as THREE from 'three';
import type { ShopItem } from '../types/scene';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import { buildKyivCityProps } from './kyivCityProps';
import { createCliffTerrainTextures } from './cliffTexture';

export interface GrandLandmarks2Params {
  grp: THREE.Group;
  colliders: BoxCollider[];
  shopZones: {
    x: number;
    y: number;
    z: number;
    radius: number;
    info: { shopId: string; title: string; cashierName: string; items: ShopItem[] };
  }[];
  disposables: { dispose: () => void }[];
  textures: KyivTextureLibrary;
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance: number,
    decay?: number,
    phase?: number,
  ) => void;
  mats: {
    snowMat: THREE.Material;
    plazaMat: THREE.Material;
    graniteMat: THREE.Material;
    darkIronMat: THREE.Material;
    brickMat: THREE.Material;
    warmWoodMat: THREE.Material;
    goldMat: THREE.Material;
    marbleFloorMat: THREE.Material;
    warmGlassMat: THREE.Material;
    lampBulbMat: THREE.Material;
  };
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  addLamp: (x: number, y: number, z: number, dist?: number) => void;
  addBench: (x: number, y: number, z: number, rotY?: number) => void;
  addGazebo: (x: number, y: number, z: number, radius?: number) => void;
  makeSignMat: (
    title: string,
    subtitle: string,
    bg: string,
    fg: string,
    accent: string,
    scale?: number,
  ) => THREE.MeshStandardMaterial;
}

export interface GrandLandmarks2Handle {
  update: (dt: number, elapsedSec: number) => void;
  isNearProtasivLift: (x: number, y: number, z: number) => 'bottom' | 'top' | null;
  getProtasivRidePose: (t: number) => { x: number; y: number; z: number; yaw: number };
}

export function waveBridgeHeightAt(x: number): number {
  const t = THREE.MathUtils.clamp((x - 128.0) / 46.0, 0, 1);
  return Math.sin(t * Math.PI) * 3.4;
}

export function protasivHillHeightAt(x: number, z: number): number {
  if (x < -354.0 || x > -274.0 || z < -548.0 || z > -468.0) return 0;
  if (z <= -526.0) return 22.0;
  const t = THREE.MathUtils.clamp((-468.0 - z) / 58.0, 0, 1);
  return t * 22.0;
}

export function buildKyivGrandLandmarks2(params: GrandLandmarks2Params): GrandLandmarks2Handle {
  const {
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addBench,
    addGazebo,
    makeSignMat,
  } = params;

  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const makeRoseWindowTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0c1222';
    ctx.fillRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 118);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.28, '#f97316');
    grad.addColorStop(0.55, '#e11d48');
    grad.addColorStop(0.8, '#2563eb');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 116, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 116, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#fde047';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a + 0.13) * 95, cy + Math.sin(a + 0.13) * 95, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const makeClockTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fefce8';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = i % 3 === 0 ? 7 : 3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
      ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
      ctx.stroke();
    }
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128, 56);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(176, 146);
    ctx.stroke();
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  // Shared textured PBR materials
  const whiteStuccoMat = makeMat({ map: textures.stuccoWhite, color: 0xf4f1ea, roughness: 0.78 });
  const creamOperaMat = makeMat({ map: textures.stuccoWhite, color: 0xf5e8cf, roughness: 0.72 });
  const ochreBrickMat = makeMat({ map: textures.terracottaBrick, color: 0xd99b62, roughness: 0.84 });
  const redBrickMat = makeMat({ map: textures.terracottaBrick, color: 0xb6543d, roughness: 0.88 });
  const gothicStoneMat = makeMat({ map: textures.concretePanel, bumpMap: textures.concreteBump, bumpScale: 0.08, color: 0x9b8f82, roughness: 0.86 });
  const copperMat = makeMat({ map: textures.copperPatina, color: 0x4d9a86, roughness: 0.45, metalness: 0.38 });
  const steelMat = makeMat({ map: textures.steelTruss, color: 0xcbd5e1, roughness: 0.36, metalness: 0.75 });
  const darkSteelMat = makeMat({ map: textures.steelTruss, color: 0x334155, roughness: 0.45, metalness: 0.72 });
  const redLacquerMat = makeMat({ map: textures.darkWoodPlank, color: 0xc81e1e, roughness: 0.38 });
  const velvetRedMat = makeMat({ map: textures.carpetVelvet, color: 0x8f1d2c, roughness: 0.92 });
  const darkSlateMat = makeMat({ map: textures.roofSlate, color: 0x334155, roughness: 0.74 });
  const asphaltMat = makeMat({ map: textures.asphaltClean, bumpMap: textures.asphaltBump, bumpScale: 0.04, color: 0x3a4250, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const plazaOffsetMat = makeMat({ map: textures.cobblestoneSnow, bumpMap: textures.cobbleBump, bumpScale: 0.04, color: 0xd6d3d1, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const neonCyanMat = makeMat({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 2.1, roughness: 0.18 });
  const neonGoldMat = makeMat({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.9, roughness: 0.22 });
  const neonWarmMat = makeMat({ color: 0xffedd5, emissive: 0xfb923c, emissiveIntensity: 1.8, roughness: 0.22 });
  const waveGlassMat = makeMat({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.32,
    transparent: true,
    opacity: 0.68,
    roughness: 0.08,
    metalness: 0.45,
  });
  const aquaGlassMat = makeMat({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sakuraMat = makeMat({ map: textures.tropicalLeaf, color: 0xf9a8d4, roughness: 0.8 });
  const zenGravelMat = makeMat({ map: textures.zenGravel, color: 0xe5e0d5, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const rockMat = makeMat({ map: textures.rockStone, color: 0x78716c, roughness: 0.92 });
  const frozenStreamMat = makeMat({ map: textures.koiIceWater, color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.2, roughness: 0.16, metalness: 0.25 });
  const roseWindowMat = makeMat({ map: makeRoseWindowTex(), emissive: 0xfbbf24, emissiveMap: makeRoseWindowTex(), emissiveIntensity: 1.15, roughness: 0.25 });
  const clockFaceMat = makeMat({ map: makeClockTex(), emissive: 0xfef3c7, emissiveIntensity: 0.35, roughness: 0.4 });
  const woodOffsetMat = makeMat({ map: textures.woodTimber, color: 0xa47148, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const snowSlopeMat = makeMat({ map: textures.snowGround, color: 0xf4f9ff, roughness: 0.65, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

  const makeNpc = (coatHex: number, hatHex = 0x1e293b): THREE.Group => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.32, 0.95, 8)), makeMat({ color: coatHex, roughness: 0.85 }));
    body.position.y = 0.72;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 8, 8)), makeMat({ color: 0xf5d0b5, roughness: 0.75 }));
    head.position.y = 1.4;
    const hat = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55)), makeMat({ color: hatHex, roughness: 0.85 }));
    hat.position.y = 1.45;
    g.add(body, head, hat);
    return g;
  };

  // Animated collections
  const islandNpcs: Array<{ g: THREE.Group; cx: number; cz: number; r: number; speed: number; phase: number }> = [];
  const fireGlows: THREE.Mesh[] = [];
  const protasivChairs: Array<{ g: THREE.Group; t0: number }> = [];
  const aquariumFish: Array<{ g: THREE.Group; cx: number; cy: number; cz: number; rx: number; rz: number; speed: number; phase: number }> = [];
  const aquaBubbles: Array<{ m: THREE.Mesh; baseY: number; speed: number; phase: number }> = [];
  const sakuraPetals: Array<{ m: THREE.Mesh; bx: number; bz: number; speed: number; phase: number }> = [];
  const operaSingers: Array<{ g: THREE.Group; baseY: number; armL: THREE.Mesh; armR: THREE.Mesh; phase: number }> = [];
  const jellyfishList: Array<{ g: THREE.Group; baseY: number; phase: number }> = [];
  const cathedralCandles: THREE.Mesh[] = [];
  const lowerSkiers: Array<{ g: THREE.Group; laneX: number; speed: number; phase: number; isTube: boolean }> = [];
  const magicBeltSlats: THREE.Mesh[] = [];
  let organGlowMat: THREE.MeshStandardMaterial | null = null;
  let chandelierGroup: THREE.Group | null = null;

  // =========================================================================
  // 1. ОБОЛОНСЬКИЙ ОСТРІВ ТА МІСТ-ХВИЛЯ (Bridge x:128..174 z:486, Island 204,486)
  // =========================================================================
  const obIslX = 204;
  const obIslZ = 486;

  // Futuristic sinusoidal Wave Bridge deck spanning Park Natalka boardwalk (128,486) -> Obolon Island (174,486)
  const wbSegs = 24;
  const wbSpan = 46;
  const wbWidth = 5.4;
  for (let i = 0; i < wbSegs; i++) {
    const t0 = i / wbSegs;
    const t1 = (i + 1) / wbSegs;
    const x0 = 128 + t0 * wbSpan;
    const x1 = 128 + t1 * wbSpan;
    const y0 = waveBridgeHeightAt(x0);
    const y1 = waveBridgeHeightAt(x1);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    const len = Math.hypot(x1 - x0, y1 - y0) + 0.08;
    const pitch = Math.atan2(y1 - y0, x1 - x0);
    const plank = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.36, wbWidth)), woodOffsetMat);
    plank.position.set(mx, my - 0.14, obIslZ);
    plank.rotation.z = pitch;
    plank.receiveShadow = true;
    grp.add(plank);
    // Glowing cyan side deck strips
    [-wbWidth * 0.5 + 0.15, wbWidth * 0.5 - 0.15].forEach((oz) => {
      const curb = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.18, 0.22)), whiteStuccoMat);
      curb.position.set(mx, my + 0.12, obIslZ + oz);
      curb.rotation.z = pitch;
      const led = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.09, 0.12)), neonCyanMat);
      led.position.set(mx, my + 0.88, obIslZ + oz);
      led.rotation.z = pitch;
      grp.add(curb, led);
    });
  }

  // Sweeping multi-crest steel wave arches over the deck!
  const createWaveArch = (zSide: number, phaseShift: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = 128 + t * wbSpan;
      const baseY = waveBridgeHeightAt(x);
      const wave = Math.abs(Math.sin(t * Math.PI * 2.5 + phaseShift)) * 6.4;
      pts.push(new THREE.Vector3(x, baseY + 0.9 + wave, obIslZ + zSide));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const archMesh = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 64, 0.26, 8, false)), whiteStuccoMat);
    archMesh.castShadow = true;
    grp.add(archMesh);
    // Neon ribbon echoing the wave crest
    const ledPts = pts.map((p) => new THREE.Vector3(p.x, p.y - 0.22, p.z + (zSide > 0 ? -0.18 : 0.18)));
    const ledCurve = new THREE.CatmullRomCurve3(ledPts);
    const ledTube = new THREE.Mesh(track(new THREE.TubeGeometry(ledCurve, 56, 0.075, 6, false)), neonCyanMat);
    grp.add(ledTube);
    // Hanger cables every 2.5 m
    for (let i = 1; i < 18; i++) {
      const t = i / 18;
      const pTop = curve.getPointAt(t);
      const dY = waveBridgeHeightAt(pTop.x);
      const h = pTop.y - dY - 0.1;
      if (h > 0.6) {
        const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.032, h, 5)), steelMat);
        rod.position.set(pTop.x, dY + 0.1 + h * 0.5, obIslZ + zSide);
        grp.add(rod);
      }
    }
  };
  createWaveArch(-2.65, 0);
  createWaveArch(2.65, 0.45);
  // Concrete river piers supporting the Wave Bridge
  [140, 162].forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.45, 5.2, 10)), mats.graniteMat);
    pier.position.set(px, waveBridgeHeightAt(px) - 2.6, obIslZ);
    grp.add(pier);
  });
  const wbSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 1.5, 6.2)),
    makeSignMat('МІСТ-ХВИЛЯ', 'Оболонський острів →', '#0f172a', '#e0f2fe', '#38bdf8', 0.68),
  );
  wbSign.position.set(129.0, 4.4, obIslZ);
  grp.add(wbSign);
  registerLight(151, 7.2, obIslZ, 0x7dd3fc, 3.0, 32, 1.2, 0.2);

  // Obolon Island (rounded landscaped winter park, x:174..234, z:448..524, y=0)
  const islCore = new THREE.Mesh(track(new THREE.CylinderGeometry(33, 36, 1.4, 24)), mats.snowMat);
  islCore.scale.set(0.96, 1, 1.18);
  islCore.position.set(obIslX, -0.7, obIslZ);
  islCore.receiveShadow = true;
  const islRim = new THREE.Mesh(track(new THREE.CylinderGeometry(33.4, 34.8, 0.42, 24)), rockMat);
  islRim.scale.set(0.96, 1, 1.18);
  islRim.position.set(obIslX, -0.25, obIslZ);
  const islPlaza = new THREE.Mesh(track(new THREE.CylinderGeometry(14, 14.5, 0.14, 24)), plazaOffsetMat);
  islPlaza.position.set(obIslX, 0.07, obIslZ);
  islPlaza.receiveShadow = true;
  const islWalk = new THREE.Mesh(track(new THREE.BoxGeometry(30, 0.14, 5.4)), plazaOffsetMat);
  islWalk.position.set(189, 0.07, obIslZ);
  const islPier = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.35, 5.8)), woodOffsetMat);
  islPier.position.set(204, 0.16, 444);
  grp.add(islCore, islRim, islPlaza, islWalk, islPier);

  // Central white rotunda gazebo + campfire lounge + benches + pines + strolling NPCs
  addGazebo(obIslX, 0.14, obIslZ, 4.6);
  const campRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.22, 8, 14)), rockMat);
  campRing.rotation.x = Math.PI * 0.5;
  campRing.position.set(obIslX - 10, 0.18, obIslZ + 12);
  const campGlow = new THREE.Mesh(track(new THREE.ConeGeometry(0.65, 1.35, 7)), neonWarmMat);
  campGlow.position.set(obIslX - 10, 0.72, obIslZ + 12);
  grp.add(campRing, campGlow);
  fireGlows.push(campGlow);
  registerLight(obIslX - 10, 1.4, obIslZ + 12, 0xfb923c, 2.8, 18, 1.4, 0.4);
  addBench(obIslX - 6.5, 0.08, obIslZ + 12, Math.PI * 0.5);
  addBench(obIslX - 13.5, 0.08, obIslZ + 12, -Math.PI * 0.5);
  addBench(obIslX + 9.5, 0.08, obIslZ - 7, -Math.PI * 0.25);
  addLamp(176, 0.05, obIslZ - 3.6, 22);
  addLamp(176, 0.05, obIslZ + 3.6, 22);
  addLamp(obIslX, 0.05, 452, 24);
  [
    [186, 466, 1.25], [192, 460, 1.1], [218, 462, 1.3], [224, 474, 1.15],
    [224, 502, 1.35], [214, 514, 1.2], [186, 510, 1.25], [196, 516, 1.1],
  ].forEach(([px, pz, s]) => addPine(px, 0, pz, s));
  [0xe11d48, 0x0284c7, 0x059669, 0xd97706].forEach((c, i) => {
    const npc = makeNpc(c, 0xfef3c7);
    grp.add(npc);
    islandNpcs.push({ g: npc, cx: obIslX, cz: obIslZ, r: 9.5 + (i % 2) * 2.8, speed: 0.22 + i * 0.04, phase: i * 1.57 });
  });
  shopZones.push({
    x: obIslX + 12,
    y: 0.08,
    z: obIslZ + 4,
    radius: 4.8,
    info: {
      shopId: 'obolon_island_bar',
      title: 'Оболонський острів · Зимовий Бар «Хвиля»',
      cashierName: 'Бармен Данило',
      items: [
        { id: 'oi_punch', name: 'Гарячий ягідний пунш', price: 85, hpRestore: 34, kind: 'drink' },
        { id: 'oi_waffle', name: 'Бельгійська вафля з нутелою', price: 95, hpRestore: 42, kind: 'food' },
      ],
    },
  });
  const islBar = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 2.9, 3.8)), mats.warmWoodMat);
  islBar.position.set(obIslX + 14.5, 1.45, obIslZ + 4);
  const islBarRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 1.6, 4)), darkSlateMat);
  islBarRoof.rotation.y = Math.PI * 0.25;
  islBarRoof.position.set(obIslX + 14.5, 3.65, obIslZ + 4);
  grp.add(islBar, islBarRoof);

  // =========================================================================
  // 2. ПАРК «КІОТО» — поруч з Арт-заводом Платформа (center: 481, 169, y=0.22)
  // =========================================================================
  const kyX = 481;
  const kyZ = 169;
  const kyY = 0.22;
  const kyGround = new THREE.Mesh(track(new THREE.BoxGeometry(86, 0.8, 86)), mats.snowMat);
  kyGround.position.set(kyX, kyY - 0.4, kyZ);
  kyGround.receiveShadow = true;
  // Direct paved alley linking Park Kyoto north straight into Art-Zavod Platforma (z: 212..224)
  const kyArtLink = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.14, 18)), plazaOffsetMat);
  kyArtLink.position.set(kyX, kyY + 0.02, 217);
  // Zen gravel garden rectangle
  const kyZen = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.12, 20)), zenGravelMat);
  kyZen.position.set(kyX - 20, kyY + 0.03, kyZ + 12);
  // Winding frozen turquoise stream running east-west across Kyoto Park
  const kyStream = new THREE.Mesh(track(new THREE.BoxGeometry(72, 0.14, 7.6)), frozenStreamMat);
  kyStream.position.set(kyX, kyY + 0.01, kyZ - 2);
  grp.add(kyGround, kyArtLink, kyZen, kyStream);

  // Vermilion Torii Gate at North entrance facing Art-Zavod!
  const addTorii = (tx: number, tz: number, rotY = 0, scale = 1) => {
    const t = new THREE.Group();
    t.position.set(tx, kyY, tz);
    t.rotation.y = rotY;
    t.scale.setScalar(scale);
    [-2.4, 2.4].forEach((ox) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 6.2, 10)), redLacquerMat);
      col.position.set(ox, 3.1, 0);
      col.castShadow = true;
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.46, 0.65, 10)), darkSteelMat);
      base.position.set(ox, 0.32, 0);
      t.add(col, base);
    });
    const kasagi = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.55, 0.85)), redLacquerMat);
    kasagi.position.y = 6.2;
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.25, 1.0)), darkSlateMat);
    cap.position.y = 6.56;
    const nuki = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.38, 0.42)), redLacquerMat);
    nuki.position.y = 4.9;
    const plaque = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 1.15, 0.2)), darkSlateMat);
    plaque.position.set(0, 5.55, 0);
    t.add(kasagi, cap, nuki, plaque);
    grp.add(t);
  };
  addTorii(kyX, kyZ + 38, 0, 1.15);
  addTorii(kyX, kyZ + 22, 0, 0.92);
  const kySign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.0, 1.5, 0.28)),
    makeSignMat('ПАРК «КІОТО»', 'Пагода · Сад каменів · Чайна', '#450a0a', '#fef2f2', '#facc15', 0.68),
  );
  kySign.position.set(kyX, kyY + 8.3, kyZ + 38);
  grp.add(kySign);

  // Arched Red Drum Bridge over the frozen stream
  for (let i = 0; i < 14; i++) {
    const t0 = i / 14;
    const t1 = (i + 1) / 14;
    const z0 = kyZ - 7.5 + t0 * 11.0;
    const z1 = kyZ - 7.5 + t1 * 11.0;
    const y0 = kyY + 0.1 + Math.sin(t0 * Math.PI) * 1.9;
    const y1 = kyY + 0.1 + Math.sin(t1 * Math.PI) * 1.9;
    const seg = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.24, Math.hypot(z1 - z0, y1 - y0) + 0.08)), redLacquerMat);
    seg.position.set(kyX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    seg.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
    grp.add(seg);
    [-1.85, 1.85].forEach((ox) => {
      const rl = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.85, 0.9)), redLacquerMat);
      rl.position.set(kyX + ox, (y0 + y1) * 0.5 + 0.48, (z0 + z1) * 0.5);
      grp.add(rl);
    });
  }

  // Iconic 3-Tier Japanese Pagoda (center: kyX, kyZ - 24)
  const pag = new THREE.Group();
  pag.position.set(kyX, kyY, kyZ - 24);
  const pagBase = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 1.4, 11.5)), rockMat);
  pagBase.position.y = 0.7;
  pag.add(pagBase);
  for (let tier = 0; tier < 3; tier++) {
    const w = 7.6 - tier * 1.7;
    const y0 = 1.4 + tier * 4.4;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(w, 3.2, w)), redLacquerMat);
    body.position.y = y0 + 1.6;
    body.castShadow = true;
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.08, 1.35, w * 0.55)), mats.warmGlassMat);
    win.position.y = y0 + 1.75;
    const win2 = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.55, 1.35, w + 0.08)), mats.warmGlassMat);
    win2.position.y = y0 + 1.75;
    const eave = new THREE.Mesh(track(new THREE.ConeGeometry(w * 0.96, 1.7, 4)), darkSlateMat);
    eave.rotation.y = Math.PI * 0.25;
    eave.position.y = y0 + 3.85;
    const trim = new THREE.Mesh(track(new THREE.BoxGeometry(w + 2.4, 0.22, w + 2.4)), mats.goldMat);
    trim.position.y = y0 + 3.1;
    pag.add(body, win, win2, eave, trim);
  }
  const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.26, 4.4, 8)), mats.goldMat);
  spire.position.y = 16.5;
  pag.add(spire);
  grp.add(pag);
  colliders.push({ minX: kyX - 4.2, maxX: kyX + 4.2, minZ: kyZ - 28.2, maxZ: kyZ - 19.8 });
  registerLight(kyX, kyY + 9.5, kyZ - 24, 0xfde68a, 3.4, 34, 1.2, 0.5);

  // Zen rocks, stone toro lanterns, winter sakura trees & Tea House shop
  [[-26, 14, 1.2], [-18, 9, 0.9], [-14, 16, 1.4], [-22, 18, 0.8]].forEach(([rx, rz, s]) => {
    const rock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(s, 0)), rockMat);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.position.set(kyX + rx, kyY + 0.4 * s, kyZ + rz);
    grp.add(rock);
  });
  [[-8, 12], [8, 12], [-8, -14], [8, -14], [-18, -16], [18, -16]].forEach(([lx, lz]) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.28, 1.5, 6)), rockMat);
    post.position.set(kyX + lx, kyY + 0.75, kyZ + lz);
    const box = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.48, 0.55)), neonWarmMat);
    box.position.set(kyX + lx, kyY + 1.72, kyZ + lz);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(0.68, 0.45, 6)), rockMat);
    roof.position.set(kyX + lx, kyY + 2.15, kyZ + lz);
    grp.add(post, box, roof);
  });
  const sakuraPaleMat = makeMat({ map: textures.tropicalLeaf, color: 0xfce7f3, emissive: 0xf9a8d4, emissiveIntensity: 0.14, roughness: 0.78 });
  const sakuraDeepMat = makeMat({ map: textures.tropicalLeaf, color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.16, roughness: 0.76 });
  const addSakura = (sx: number, sz: number, scale = 1.0, pale = false) => {
    const tr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18 * scale, 0.31 * scale, 3.8 * scale, 7)), mats.warmWoodMat);
    tr.position.set(sx, kyY + 1.9 * scale, sz);
    const matUse = pale ? sakuraPaleMat : sakuraMat;
    const c1 = new THREE.Mesh(track(new THREE.IcosahedronGeometry(2.1 * scale, 1)), matUse);
    c1.scale.set(1.25, 0.68, 1.25);
    c1.position.set(sx, kyY + 4.25 * scale, sz);
    const c2 = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.45 * scale, 1)), pale ? sakuraMat : sakuraDeepMat);
    c2.scale.set(1.15, 0.72, 1.15);
    c2.position.set(sx + 1.15 * scale, kyY + 3.65 * scale, sz + 0.55 * scale);
    const c3 = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.3 * scale, 1)), sakuraPaleMat);
    c3.scale.set(1.1, 0.72, 1.1);
    c3.position.set(sx - 1.0 * scale, kyY + 3.9 * scale, sz - 0.5 * scale);
    grp.add(tr, c1, c2, c3);
  };
  // Lush Kyoto Sakura Alley (30 blooming trees framing Torii gates, stream, pagoda & zen garden!)
  const sakuraCoords: Array<[number, number, number, boolean]> = [
    // Entry Torii avenue
    [kyX - 7, kyZ + 35, 1.1, false], [kyX + 7, kyZ + 35, 1.05, true],
    [kyX - 8, kyZ + 28, 1.0, true], [kyX + 8, kyZ + 28, 1.15, false],
    [kyX - 7, kyZ + 18, 0.95, false], [kyX + 7, kyZ + 18, 1.0, true],
    // Along both banks of the frozen stream
    [kyX - 32, kyZ - 8, 1.15, false], [kyX - 24, kyZ - 9, 1.0, true], [kyX - 15, kyZ - 8, 1.1, false],
    [kyX + 12, kyZ - 8, 1.05, true], [kyX + 21, kyZ - 9, 1.15, false], [kyX + 30, kyZ - 8, 1.0, true],
    [kyX - 30, kyZ + 4, 1.0, true], [kyX - 16, kyZ + 4, 1.12, false],
    [kyX + 12, kyZ + 4, 1.0, false], [kyX + 24, kyZ + 4, 1.1, true], [kyX + 34, kyZ + 4, 1.05, false],
    // Encircling the 3-Tier Pagoda
    [kyX - 15, kyZ - 20, 1.2, false], [kyX + 15, kyZ - 20, 1.2, true],
    [kyX - 14, kyZ - 32, 1.1, true], [kyX + 14, kyZ - 32, 1.1, false],
    [kyX - 26, kyZ - 28, 1.25, false], [kyX + 26, kyZ - 28, 1.2, true],
    [kyX - 32, kyZ - 18, 1.05, true], [kyX + 32, kyZ - 18, 1.1, false],
    // Framing Zen Garden & Tea House
    [kyX - 34, kyZ + 14, 1.15, false], [kyX - 30, kyZ + 28, 1.05, true],
    [kyX - 16, kyZ + 30, 1.0, false], [kyX + 18, kyZ + 28, 1.15, true], [kyX + 32, kyZ + 22, 1.1, false],
  ];
  sakuraCoords.forEach(([sx, sz, sc, pale]) => addSakura(sx, sz, sc, pale));

  // Falling pink sakura petals drifting gently across Kyoto Park!
  const petalGeo = track(new THREE.PlaneGeometry(0.28, 0.18));
  for (let i = 0; i < 48; i++) {
    const pm = new THREE.Mesh(
      petalGeo,
      makeMat({ color: i % 2 === 0 ? 0xf9a8d4 : 0xfce7f3, emissive: 0xf472b6, emissiveIntensity: 0.3, side: THREE.DoubleSide }),
    );
    const bx = kyX - 34 + ((i * 17) % 68);
    const bz = kyZ - 32 + ((i * 23) % 64);
    pm.position.set(bx, kyY + 2.5 + (i % 5), bz);
    grp.add(pm);
    sakuraPetals.push({ m: pm, bx, bz, speed: 0.65 + (i % 4) * 0.22, phase: i * 0.57 });
  }
  const teaHouse = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 3.4, 5.4)), mats.warmWoodMat);
  teaHouse.position.set(kyX + 24, kyY + 1.7, kyZ + 14);
  const teaRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.6, 2.0, 4)), darkSlateMat);
  teaRoof.rotation.y = Math.PI * 0.25;
  teaRoof.position.set(kyX + 24, kyY + 4.3, kyZ + 14);
  grp.add(teaHouse, teaRoof);
  shopZones.push({
    x: kyX + 20,
    y: kyY,
    z: kyZ + 14,
    radius: 4.8,
    info: {
      shopId: 'kyoto_tea',
      title: 'Парк «Кіото» · Чайний будиночок',
      cashierName: 'Майстер Юкі',
      items: [
        { id: 'ky_matcha', name: 'Гарячий матча-лате', price: 90, hpRestore: 38, kind: 'drink' },
        { id: 'ky_mochi', name: 'Десерт мочі з сакурою', price: 75, hpRestore: 32, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 3. НАЦІОНАЛЬНА ОПЕРА УКРАЇНИ (center: -120, -244, east entrance -> Teatralna!)
  // =========================================================================
  const opX = -120;
  const opZ = -244;
  // Grounded stone plaza connecting Opera east directly to Metro Teatralna (-62, -242)
  const opPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(82, 0.22, 38)), plazaOffsetMat);
  opPlaza.position.set(-104, 0.06, opZ);
  opPlaza.receiveShadow = true;
  grp.add(opPlaza);

  const opFloor = new THREE.Mesh(track(new THREE.BoxGeometry(42, 0.26, 28)), mats.marbleFloorMat);
  opFloor.position.set(opX, 0.14, opZ);
  opFloor.receiveShadow = true;
  const opCarpet = new THREE.Mesh(track(new THREE.BoxGeometry(36, 0.06, 6.2)), velvetRedMat);
  opCarpet.position.set(opX, 0.29, opZ);
  grp.add(opFloor, opCarpet);

  // Exterior shell walls with WIDE open east portico entrance (x = -99, z: -249..-239)
  const opH = 14.2;
  const opBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, opH, 28)), creamOperaMat);
  opBack.position.set(opX - 20.4, opH * 0.5, opZ);
  const opNorth = new THREE.Mesh(track(new THREE.BoxGeometry(42, opH, 1.2)), creamOperaMat);
  opNorth.position.set(opX, opH * 0.5, opZ - 13.4);
  const opSouth = new THREE.Mesh(track(new THREE.BoxGeometry(42, opH, 1.2)), creamOperaMat);
  opSouth.position.set(opX, opH * 0.5, opZ + 13.4);
  // East front facade split for open central foyer entrance!
  const opFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, opH, 8.6)), creamOperaMat);
  opFrontN.position.set(opX + 20.4, opH * 0.5, opZ - 9.7);
  const opFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, opH, 8.6)), creamOperaMat);
  opFrontS.position.set(opX + 20.4, opH * 0.5, opZ + 9.7);
  const opFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 7.6, 11.2)), creamOperaMat);
  opFrontTop.position.set(opX + 20.4, 10.4, opZ);
  const opRoof = new THREE.Mesh(track(new THREE.BoxGeometry(43.2, 1.0, 29.2)), copperMat);
  opRoof.position.set(opX, opH + 0.5, opZ);
  // Iconic rounded copper Opera dome + lantern!
  const opDome = new THREE.Mesh(track(new THREE.SphereGeometry(9.6, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)), copperMat);
  opDome.scale.set(1.25, 0.72, 1.0);
  opDome.position.set(opX - 2, opH + 0.8, opZ);
  const opPedShape = new THREE.Shape();
  opPedShape.moveTo(-10.8, 0);
  opPedShape.lineTo(10.8, 0);
  opPedShape.lineTo(0, 3.6);
  opPedShape.closePath();
  const opPedGeo = track(new THREE.ExtrudeGeometry(opPedShape, { depth: 1.4, bevelEnabled: false }));
  opPedGeo.rotateY(Math.PI * 0.5);
  const opPediment = new THREE.Mesh(opPedGeo, creamOperaMat);
  opPediment.position.set(opX + 20.0, opH + 0.9, opZ);
  const opLyre = new THREE.Mesh(track(new THREE.TorusGeometry(1.0, 0.2, 8, 16)), mats.goldMat);
  opLyre.rotation.y = Math.PI * 0.5;
  opLyre.position.set(opX + 21.6, opH + 2.25, opZ);
  grp.add(opBack, opNorth, opSouth, opFrontN, opFrontS, opFrontTop, opRoof, opDome, opPediment, opLyre);

  // Neoclassical facade columns on east portico
  [-10, -6.5, -3.5, 3.5, 6.5, 10].forEach((cz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.52, 9.6, 10)), whiteStuccoMat);
    col.position.set(opX + 22.0, 4.8, opZ + cz);
    grp.add(col);
  });
  const opSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.3, 1.6, 11.2)),
    makeSignMat('НАЦІОНАЛЬНА ОПЕРА', 'Фойє · Глядацький зал · Вхід', '#1e1b4b', '#fef3c7', '#facc15', 0.65),
  );
  opSign.position.set(opX + 22.2, 9.2, opZ);
  grp.add(opSign);

  // OPERA INTERIOR: Live Opera Stage Performance, Painted Backdrop, Orchestra Pit, Balconies & Chandelier!
  const makeOperaBackdropTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#1e1b4b');
    grad.addColorStop(1, '#4c1d95');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    // Crescent moon & golden stars
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(380, 66, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141736';
    ctx.beginPath();
    ctx.arc(390, 60, 22, 0, Math.PI * 2);
    ctx.fill();
    for (let s = 0; s < 44; s++) {
      ctx.fillStyle = s % 3 === 0 ? '#fde047' : '#e0f2fe';
      ctx.fillRect((s * 73) % 512, (s * 41) % 150, 3, 3);
    }
    // Painted Golden Kyiv Domes silhouette horizon
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 186, 512, 70);
    [80, 150, 240, 315, 410].forEach((bx, bi) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx - 24, 148 - (bi % 2) * 18, 48, 46 + (bi % 2) * 18);
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(bx, 146 - (bi % 2) * 18, 18, Math.PI, 0);
      ctx.fill();
    });
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
  const stageDeck = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 1.1, 19.4)), mats.warmWoodMat);
  stageDeck.position.set(opX - 15.0, 0.55, opZ);
  const stageBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 10.2, 18.6)),
    makeMat({ map: makeOperaBackdropTex(), emissive: 0x312e81, emissiveIntensity: 0.45, roughness: 0.8 }),
  );
  stageBack.position.set(opX - 19.4, 6.0, opZ);
  // Gilded proscenium arch frame around the stage
  [-8.8, 8.8].forEach((cz) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 10.8, 1.1)), mats.goldMat);
    pil.position.set(opX - 10.9, 5.4, opZ + cz);
    const curtain = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 10.6, 4.4)), velvetRedMat);
    curtain.position.set(opX - 11.4, 6.2, opZ + (cz < 0 ? cz + 1.8 : cz - 1.8));
    grp.add(pil, curtain);
  });
  const valance = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 2.2, 19.2)), velvetRedMat);
  valance.position.set(opX - 11.2, 10.6, opZ);
  const proArch = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.9, 18.8)), mats.goldMat);
  proArch.position.set(opX - 10.8, 9.6, opZ);
  grp.add(stageDeck, stageBack, valance, proArch);

  // 3 Animated Opera Singers performing live on stage! (Soprano, Tenor, Baritone)
  const singerSpecs: Array<[number, number, number, number, number]> = [
    [opX - 14.8, opZ, 0xe11d48, 0xfde047, 0.0], // Ruby Soprano Center
    [opX - 15.6, opZ - 3.2, 0x0f172a, 0xfacc15, 1.7], // Tenor in tuxedo Left
    [opX - 15.6, opZ + 3.2, 0x1e3a8a, 0xfef3c7, 3.3], // Baritone Right
  ];
  singerSpecs.forEach(([sx, sz, coatCol, trimCol, ph]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 1.1, sz);
    sg.rotation.y = Math.PI * 0.5;
    const gown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, ph === 0 ? 0.62 : 0.34, 1.25, 10)), makeMat({ color: coatCol, roughness: 0.65 }));
    gown.position.y = 0.65;
    const sash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.34, 0.22, 10)), makeMat({ color: trimCol, roughness: 0.4, metalness: 0.5 }));
    sash.position.y = 1.05;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 10, 8)), makeMat({ color: 0xf5d0b5, roughness: 0.7 }));
    head.position.y = 1.5;
    const hair = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6)), makeMat({ color: ph === 0 ? 0x451a03 : 0x1e293b }));
    hair.position.y = 1.56;
    const armL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.62, 0.14)), makeMat({ color: coatCol }));
    armL.position.set(-0.36, 1.12, 0.12);
    const armR = armL.clone();
    armR.position.x = 0.36;
    sg.add(gown, sash, head, hair, armL, armR);
    grp.add(sg);
    operaSingers.push({ g: sg, baseY: 1.1, armL, armR, phase: ph });
  });

  // Orchestra Pit in front of the stage (5 musicians, golden instruments & music stands!)
  const pitBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.45, 13.0)), darkSteelMat);
  pitBox.position.set(opX - 9.8, 0.22, opZ);
  grp.add(pitBox);
  for (let m = 0; m < 5; m++) {
    const mz = opZ - 4.8 + m * 2.4;
    const mus = makeNpc(0x111827, 0x0f172a);
    mus.scale.setScalar(0.84);
    mus.position.set(opX - 10.1, 0.1, mz);
    const stand = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.9, 0.32)), darkSteelMat);
    stand.position.set(opX - 9.1, 0.55, mz);
    const instr = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.55, 0.12)), mats.goldMat);
    instr.position.set(opX - 9.65, 1.0, mz + 0.15);
    grp.add(mus, stand, instr);
  }

  // Dramatic Warm Translucent Stage Spotlight Cones illuminating the singers!
  const spotMat = makeMat({
    color: 0xfef3c7,
    emissive: 0xfde047,
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-3.2, 0, 3.2].forEach((sz) => {
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(2.3, 10.5, 12, 1, true)), spotMat);
    cone.position.set(opX - 13.8, 6.2, opZ + sz);
    cone.rotation.z = -0.22;
    grp.add(cone);
  });

  // Foyer Ticket & Program Counter beside the east entrance
  const foyerDesk = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.1, 5.2)), mats.warmWoodMat);
  foyerDesk.position.set(opX + 14.2, 0.6, opZ - 6.5);
  const foyerGold = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.16, 5.3)), mats.goldMat);
  foyerGold.position.set(opX + 14.2, 1.2, opZ - 6.5);
  grp.add(foyerDesk, foyerGold);

  // Golden side loge balconies with classical columns
  [-11.2, 11.2].forEach((bz) => {
    const bal = new THREE.Mesh(track(new THREE.BoxGeometry(20, 0.55, 2.8)), whiteStuccoMat);
    bal.position.set(opX - 2, 5.6, opZ + bz);
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(20, 1.0, 0.25)), mats.goldMat);
    rail.position.set(opX - 2, 6.35, opZ + (bz < 0 ? bz + 1.35 : bz - 1.35));
    grp.add(bal, rail);
    for (let cx = -10; cx <= 6; cx += 8) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 5.4, 8)), whiteStuccoMat);
      col.position.set(opX + cx, 2.8, opZ + bz * 0.92);
      grp.add(col);
    }
  });
  // Auditorium red velvet seat rows
  for (let row = 0; row < 4; row++) {
    const rx = opX - 7.5 + row * 3.1;
    [-6.2, 6.2].forEach((sz) => {
      const bench = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.78, 6.0)), velvetRedMat);
      bench.position.set(rx, 0.62, opZ + sz);
      grp.add(bench);
    });
  }
  // Sparkling Crystal Chandelier suspended in center of auditorium
  chandelierGroup = new THREE.Group();
  chandelierGroup.position.set(opX - 1.0, 11.2, opZ);
  const chCore = new THREE.Mesh(track(new THREE.CylinderGeometry(1.2, 0.5, 2.4, 12)), neonGoldMat);
  const chRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.14, 8, 24)), mats.goldMat);
  chRing.rotation.x = Math.PI * 0.5;
  chandelierGroup.add(chCore, chRing);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const drop = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 6)), neonGoldMat);
    drop.position.set(Math.cos(a) * 2.6, -0.35, Math.sin(a) * 2.6);
    chandelierGroup.add(drop);
  }
  grp.add(chandelierGroup);
  registerLight(opX - 1.0, 9.5, opZ, 0xfde68a, 3.8, 32, 1.1, 0);
  registerLight(opX - 14.5, 6.0, opZ, 0xfef08a, 3.4, 24, 1.1, 0.5);
  registerLight(opX + 24, 5.0, opZ, 0xffedd5, 2.8, 28, 1.2, 0.3);
  colliders.push(
    { minX: opX - 21, maxX: opX - 19.6, minZ: opZ - 14, maxZ: opZ + 14 },
    { minX: opX - 21, maxX: opX + 21, minZ: opZ - 14, maxZ: opZ - 12.6 },
    { minX: opX - 21, maxX: opX + 21, minZ: opZ + 12.6, maxZ: opZ + 14 },
  );
  shopZones.push({
    x: opX + 12,
    y: 0.28,
    z: opZ + 8,
    radius: 4.5,
    info: {
      shopId: 'opera_buffet',
      title: 'Буфет Національної опери',
      cashierName: 'Сомельє Олена',
      items: [
        { id: 'op_champ', name: 'Ігристе «Київський вечір»', price: 140, hpRestore: 30, kind: 'drink' },
        { id: 'op_tiramisu', name: 'Тістечко Тірамісу', price: 110, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 4. КОСТЕЛ СВЯТОГО МИКОЛАЯ (center: -86, -454, completely clear of metro viaduct!)
  // =========================================================================
  const snX = -86;
  const snZ = -454;
  const snPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(38, 0.22, 46)), plazaOffsetMat);
  snPlaza.position.set(snX, 0.06, snZ);
  snPlaza.receiveShadow = true;
  grp.add(snPlaza);

  // Hollow walkable Gothic Nave walls (West, East, South apse back, split North portal front leaving 5.6m doorway!)
  const snNaveFloor = new THREE.Mesh(track(new THREE.BoxGeometry(15.6, 0.24, 29.6)), mats.marbleFloorMat);
  snNaveFloor.position.set(snX, 0.14, snZ - 2);
  snNaveFloor.receiveShadow = true;
  const snRunner = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.06, 26.8)), velvetRedMat);
  snRunner.position.set(snX, 0.29, snZ - 1.5);
  const snWallW = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 17, 30)), gothicStoneMat);
  snWallW.position.set(snX - 7.45, 8.5, snZ - 2);
  snWallW.castShadow = true;
  const snWallE = snWallW.clone();
  snWallE.position.x = snX + 7.45;
  const snWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(16, 17, 1.1)), gothicStoneMat);
  snWallBack.position.set(snX, 8.5, snZ - 16.45);
  const snFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 17, 1.1)), gothicStoneMat);
  snFrontW.position.set(snX - 5.4, 8.5, snZ + 12.6);
  const snFrontE = snFrontW.clone();
  snFrontE.position.x = snX + 5.4;
  const snFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 10.6, 1.1)), gothicStoneMat);
  snFrontTop.position.set(snX, 11.7, snZ + 12.6);
  const snRoof = new THREE.Mesh(track(new THREE.ConeGeometry(12.2, 7.5, 4)), darkSlateMat);
  snRoof.scale.set(0.92, 1, 1.85);
  snRoof.rotation.y = Math.PI * 0.25;
  snRoof.position.set(snX, 20.4, snZ - 2);
  grp.add(snNaveFloor, snRunner, snWallW, snWallE, snWallBack, snFrontW, snFrontE, snFrontTop, snRoof);

  // Stained-glass lancet windows lining BOTH nave walls (visible from inside & outside!)
  [-11, -5, 1, 7].forEach((dz) => {
    [-8.6, 8.6].forEach((dx) => {
      const but = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 11.5, 1.5)), gothicStoneMat);
      but.position.set(snX + dx, 5.75, snZ + dz);
      const pin = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 3.8, 4)), darkSlateMat);
      pin.position.set(snX + dx, 13.4, snZ + dz);
      grp.add(but, pin);
    });
    [-6.82, 6.82].forEach((ix) => {
      const stained = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.18, 6.8, 2.1)),
        makeMat({ color: dz % 2 === 0 ? 0x60a5fa : 0xfbbf24, emissive: dz % 2 === 0 ? 0x2563eb : 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.2 }),
      );
      stained.position.set(snX + ix, 8.8, snZ + dz);
      grp.add(stained);
    });
  });

  // Interior Working Organ Hall: Golden Pipe Organ, High Altar, Pews, Chandeliers & Flickering Candles!
  const altarBase = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.45, 5.2)), mats.graniteMat);
  altarBase.position.set(snX, 0.36, snZ - 12.6);
  const altarTable = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.1, 1.6)), whiteStuccoMat);
  altarTable.position.set(snX, 1.1, snZ - 12.4);
  const altarCloth = new THREE.Mesh(track(new THREE.BoxGeometry(4.3, 0.28, 1.7)), mats.goldMat);
  altarCloth.position.set(snX, 1.62, snZ - 12.4);
  const altarCrossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.6, 0.22)), mats.goldMat);
  altarCrossV.position.set(snX, 3.1, snZ - 12.8);
  const altarCrossH = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.22, 0.22)), mats.goldMat);
  altarCrossH.position.set(snX, 3.5, snZ - 12.8);
  grp.add(altarBase, altarTable, altarCloth, altarCrossV, altarCrossH);

  // Towering Golden Pipe Organ at the Apse Back Wall!
  organGlowMat = makeMat({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.22 });
  const organCase = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 3.2, 1.4)), mats.warmWoodMat);
  organCase.position.set(snX, 5.6, snZ - 15.0);
  grp.add(organCase);
  for (let p = -6; p <= 6; p++) {
    const h = 7.4 - Math.abs(p) * 0.52;
    const pipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, h, 8)), organGlowMat);
    pipe.position.set(snX + p * 0.78, 7.2 + h * 0.5 - 1.2, snZ - 14.55);
    grp.add(pipe);
  }
  // Rows of wooden church pews framing the crimson central aisle
  for (let row = 0; row < 5; row++) {
    const rz = snZ + 6.5 - row * 3.1;
    [-4.2, 4.2].forEach((px) => {
      const pew = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.78, 0.7)), mats.warmWoodMat);
      pew.position.set(snX + px, 0.6, rz);
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.65, 0.14)), mats.warmWoodMat);
      back.position.set(snX + px, 1.12, rz + 0.28);
      grp.add(pew, back);
    });
  }
  // Flickering votive candle stands near the altar & inside portal
  [[-4.2, -9.2], [4.2, -9.2], [-3.8, 9.8], [3.8, 9.8]].forEach(([cx, cz]) => {
    const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.65, 1.0, 8)), darkSteelMat);
    stand.position.set(snX + cx, 0.65, snZ + cz);
    const flame = new THREE.Mesh(track(new THREE.ConeGeometry(0.28, 0.55, 7)), neonGoldMat);
    flame.position.set(snX + cx, 1.4, snZ + cz);
    grp.add(stand, flame);
    cathedralCandles.push(flame);
  });
  // Suspended Gothic chandeliers inside nave
  [-6, 2].forEach((cz) => {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.7, 0.1, 8, 18)), mats.goldMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(snX, 9.8, snZ + cz);
    grp.add(ring);
    registerLight(snX, 9.2, snZ + cz, 0xfde68a, 3.0, 26, 1.1, cz * 0.2);
  });

  // Twin soaring neo-Gothic spires (total height ~38m!) facing north toward Olimpiyska
  [-6.8, 6.8].forEach((dx) => {
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 24, 5.6)), gothicStoneMat);
    tower.position.set(snX + dx, 12.0, snZ + 12.5);
    tower.castShadow = true;
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(2.7, 14.5, 8)), darkSlateMat);
    spire.position.set(snX + dx, 31.2, snZ + 12.5);
    const crossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.2, 0.18)), mats.goldMat);
    crossV.position.set(snX + dx, 39.2, snZ + 12.5);
    const crossH = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.18, 0.18)), mats.goldMat);
    crossH.position.set(snX + dx, 39.5, snZ + 12.5);
    // Pointed glowing lancet window on tower
    const lancet = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 6.4, 0.3)), neonWarmMat);
    lancet.position.set(snX + dx, 15.5, snZ + 15.4);
    grp.add(tower, spire, crossV, crossH, lancet);
  });
  // Illuminated Stained-Glass Rose Window centered on front gable!
  const rose = new THREE.Mesh(track(new THREE.CircleGeometry(3.4, 28)), roseWindowMat);
  rose.position.set(snX, 13.5, snZ + 13.25);
  const gable = new THREE.Mesh(track(new THREE.ConeGeometry(5.8, 8.2, 4)), gothicStoneMat);
  gable.scale.set(1.15, 1, 0.35);
  gable.rotation.y = Math.PI * 0.25;
  gable.position.set(snX, 20.5, snZ + 12.2);
  // Open Gothic Portal Frame (NO solid blocking slab!)
  [-3.0, 3.0].forEach((ox) => {
    const jamb = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 6.6, 1.4)), darkSteelMat);
    jamb.position.set(snX + ox, 3.3, snZ + 13.2);
    grp.add(jamb);
  });
  const portalArch = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.8, 1.5)), darkSteelMat);
  portalArch.position.set(snX, 6.6, snZ + 13.2);
  const snSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.8, 1.4, 0.28)),
    makeSignMat('КОСТЕЛ СВ. МИКОЛАЯ', 'Вхід відкритий · Органний концерт', '#1e1b4b', '#fef3c7', '#fbbf24', 0.65),
  );
  snSign.position.set(snX, 2.2, snZ + 20.5);
  grp.add(rose, gable, portalArch, snSign);
  registerLight(snX, 18.0, snZ + 20.0, 0xfde68a, 4.2, 48, 1.1, 0.2);
  registerLight(snX, 28.0, snZ + 18.0, 0x93c5fd, 2.8, 42, 1.2, 0.7);
  // U-shaped interior colliders leaving the north portal (snX-2.8 .. snX+2.8) WIDE OPEN!
  colliders.push(
    { minX: snX - 8.2, maxX: snX - 6.8, minZ: snZ - 17, maxZ: snZ + 13.5 },
    { minX: snX + 6.8, maxX: snX + 8.2, minZ: snZ - 17, maxZ: snZ + 13.5 },
    { minX: snX - 8.2, maxX: snX + 8.2, minZ: snZ - 17.2, maxZ: snZ - 15.8 },
    { minX: snX - 8.2, maxX: snX - 2.8, minZ: snZ + 12.0, maxZ: snZ + 13.4 },
    { minX: snX + 2.8, maxX: snX + 8.2, minZ: snZ + 12.0, maxZ: snZ + 13.4 },
  );
  shopZones.push({
    x: snX,
    y: 0.24,
    z: snZ - 8.5,
    radius: 6.5,
    info: {
      shopId: 'st_nicholas_organ',
      title: 'Костел Св. Миколая · Органний зал',
      cashierName: 'Хранителька Марія',
      items: [
        { id: 'sn_candle', name: 'Воскова свічка (запалити біля вівтаря)', price: 35, hpRestore: 24, kind: 'gift', giftId: 'roses' },
        { id: 'sn_ticket', name: 'Квиток на вечірній органний концерт', price: 180, hpRestore: 45, kind: 'food' },
        { id: 'sn_tea', name: 'Монастирський трав’яний чай', price: 65, hpRestore: 38, kind: 'drink' },
      ],
    },
  });

  // =========================================================================
  // 5. КИЇВСЬКА ПОЛІТЕХНІКА — КПІ (center: -328, 62, y=18.0)
  // =========================================================================
  const kpiX = -328;
  const kpiZ = 62;
  const kpiY = 18.0;
  // Sculpted organic rocky/snowy hillside mounds beneath KPI & Arsenal (zero square box cake!)
  const hillCliffTex = createCliffTerrainTextures(7, 7);
  disposables.push(hillCliffTex);
  const sculptedHillMat = track(
    new THREE.MeshStandardMaterial({
      map: hillCliffTex.map,
      bumpMap: hillCliffTex.bumpMap,
      bumpScale: 0.055,
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const buildRoundedPlateauPad = (w: number, d: number, r: number, depth: number, mat: THREE.Material) => {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const cr = Math.min(r, hw - 1, hd - 1);
    const s = new THREE.Shape();
    s.moveTo(-hw + cr, -hd);
    s.lineTo(hw - cr, -hd);
    s.quadraticCurveTo(hw, -hd, hw, -hd + cr);
    s.lineTo(hw, hd - cr);
    s.quadraticCurveTo(hw, hd, hw - cr, hd);
    s.lineTo(-hw + cr, hd);
    s.quadraticCurveTo(-hw, hd, -hw, hd - cr);
    s.lineTo(-hw, -hd + cr);
    s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
    const geo = track(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }));
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  };

  const buildSculptedPlateauMound = (
    cx: number,
    cz: number,
    topW: number,
    topD: number,
    skirtX: number,
    skirtZ: number,
    topY: number,
    cornerR = 12,
    segX = 44,
    segZ = 44,
  ) => {
    const hw = topW * 0.5;
    const hd = topD * 0.5;
    const heightAt = (wx: number, wz: number): number => {
      const lx = wx - cx;
      const lz = wz - cz;
      // Rounded-rectangle distance from flat plateau rim
      const qx = Math.max(0, Math.abs(lx) - (hw - cornerR));
      const qz = Math.max(0, Math.abs(lz) - (hd - cornerR));
      const over = Math.hypot(qx, qz) - cornerR;
      const avgSkirt = (skirtX + skirtZ) * 0.5;
      const d = over <= 0 ? 0 : Math.min(1, over / avgSkirt);
      // Anisotropic stretch when skirting sharply near metro viaducts
      const nx = lx / Math.max(1, hw + skirtX);
      const nz = lz / Math.max(1, hd + skirtZ);
      const dBox = Math.max(
        0,
        Math.hypot(
          Math.max(0, Math.abs(lx) - hw) / skirtX,
          Math.max(0, Math.abs(lz) - hd) / skirtZ,
        ),
      );
      const effD = over <= 0 ? 0 : Math.min(1, Math.max(d * 0.55 + dBox * 0.45, Math.min(1, Math.hypot(nx, nz) > 1 ? 1 : dBox)));
      const t = 1 - THREE.MathUtils.smoothstep(effD, 0, 1);
      let h = -0.38 + (topY + 0.38) * t;
      if (effD > 0.04 && effD < 0.96) {
        h += Math.sin(wx * 0.16 + wz * 0.13) * 0.65 * t * (1 - t) * 4;
      }
      return Math.max(-0.38, h);
    };

    const geo = track(new THREE.PlaneGeometry(topW + skirtX * 2, topD + skirtZ * 2, segX, segZ));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      pos.setY(i, heightAt(cx + lx, cz + lz));
    }
    geo.computeVertexNormals();
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const ny = norm.getY(i);
      const hy = pos.getY(i);
      const slope = THREE.MathUtils.clamp((0.92 - ny) / 0.34, 0, 1);
      const slopeShade = Math.max(slope * 0.72, (1 - THREE.MathUtils.clamp(hy / 2.8, 0, 1)) * 0.35);
      col.setRGB(
        THREE.MathUtils.lerp(1.0, 0.84, slopeShade),
        THREE.MathUtils.lerp(1.0, 0.90, slopeShade),
        THREE.MathUtils.lerp(1.0, 0.97, slopeShade),
      );
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mesh = new THREE.Mesh(geo, sculptedHillMat);
    mesh.position.set(cx, 0, cz);
    mesh.receiveShadow = true;
    return { mesh, heightAt };
  };

  // KPI Hilltop Mound (shifted west: plateau x:-362..-302, east foot ends at x=-292 -> 14m CLEAR of metro viaduct at x=-278!)
  const kpiMound = buildSculptedPlateauMound(-332, kpiZ, 60, 80, 10, 12, kpiY, 12, 44, 44);
  const kpiTopTerrace = buildRoundedPlateauPad(59, 78, 12, 0.18, mats.snowMat);
  kpiTopTerrace.position.set(-332, kpiY - 0.12, kpiZ);
  // Open Elevated Pedestrian Skybridge linking KPI east (x=-304) to Shevchenko Park/KNU (x=-264) HIGH ABOVE metro tracks (underside y=17.48)!
  const kpiLinkDeck = new THREE.Mesh(track(new THREE.BoxGeometry(40, 0.52, 11.4)), plazaOffsetMat);
  kpiLinkDeck.position.set(-284, kpiY - 0.26, 68);
  kpiLinkDeck.receiveShadow = true;
  const kpiRailN = new THREE.Mesh(track(new THREE.BoxGeometry(40, 1.05, 0.22)), aquaGlassMat);
  kpiRailN.position.set(-284, kpiY + 0.52, 62.4);
  const kpiRailS = kpiRailN.clone();
  kpiRailS.position.z = 73.6;
  // Support piers strictly OUTSIDE the metro track corridor (x=-300 and x=-265)
  [-300, -265].forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, kpiY - 0.5, 9.6)), mats.graniteMat);
    pier.position.set(px, (kpiY - 0.5) * 0.5, 68);
    grp.add(pier);
  });
  const kpiWalk = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.14, 52)), plazaOffsetMat);
  kpiWalk.position.set(kpiX, kpiY + 0.08, kpiZ + 16);
  grp.add(kpiMound.mesh, kpiTopTerrace, kpiLinkDeck, kpiRailN, kpiRailS, kpiWalk);
  [[-366, 30], [-368, 60], [-365, 92], [-346, 108], [-318, 108], [-297, 100], [-348, 16], [-314, 16], [-296, 36], [-296, 86]].forEach(([tx, tz]) => {
    addPine(tx, kpiMound.heightAt(tx, tz) - 0.15, tz, 1.05);
  });

  // Historic KPI Main Corpus (wide brick-and-ochre palace with 4 signature corner turrets!)
  const kpiBody = new THREE.Mesh(track(new THREE.BoxGeometry(48, 13.5, 22)), ochreBrickMat);
  kpiBody.position.set(kpiX, kpiY + 6.75, kpiZ - 18);
  kpiBody.castShadow = true;
  const kpiRoof = new THREE.Mesh(track(new THREE.BoxGeometry(49.2, 1.4, 23.2)), copperMat);
  kpiRoof.position.set(kpiX, kpiY + 14.1, kpiZ - 18);
  const kpiCenter = new THREE.Mesh(track(new THREE.BoxGeometry(14, 16.5, 24.4)), ochreBrickMat);
  kpiCenter.position.set(kpiX, kpiY + 8.25, kpiZ - 18);
  const kpiClock = new THREE.Mesh(track(new THREE.CircleGeometry(2.1, 20)), clockFaceMat);
  kpiClock.position.set(kpiX, kpiY + 13.5, kpiZ - 5.7);
  // Central turret dome
  const kpiDome = new THREE.Mesh(track(new THREE.ConeGeometry(4.8, 6.2, 8)), copperMat);
  kpiDome.position.set(kpiX, kpiY + 19.6, kpiZ - 18);
  grp.add(kpiBody, kpiRoof, kpiCenter, kpiClock, kpiDome);
  // Four signature KPI corner turrets with pointed copper spires
  [[-24, -11], [24, -11], [-24, 11], [24, 11]].forEach(([dx, dz]) => {
    const tur = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 3.0, 17.5, 10)), redBrickMat);
    tur.position.set(kpiX + dx, kpiY + 8.75, kpiZ - 18 + dz);
    const sp = new THREE.Mesh(track(new THREE.ConeGeometry(3.2, 7.6, 10)), copperMat);
    sp.position.set(kpiX + dx, kpiY + 21.2, kpiZ - 18 + dz);
    grp.add(tur, sp);
  });
  // Arched glowing window bands across KPI facade
  for (let wx = -18; wx <= 18; wx += 6) {
    if (Math.abs(wx) < 3) continue;
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 5.2, 0.3)), mats.warmGlassMat);
    win.position.set(kpiX + wx, kpiY + 7.2, kpiZ - 6.8);
    grp.add(win);
  }
  const kpiSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.0, 1.5, 0.28)),
    makeSignMat('КПІ ім. ІГОРЯ СІКОРСЬКОГО', 'Головний корпус · Парк КПІ', '#0f172a', '#fde68a', '#38bdf8', 0.65),
  );
  kpiSign.position.set(kpiX, kpiY + 3.4, kpiZ - 4.0);
  grp.add(kpiSign);
  colliders.push({ minX: kpiX - 26, maxX: kpiX + 26, minZ: kpiZ - 31, maxZ: kpiZ - 6 });
  [
    [kpiX - 24, kpiZ + 12, 1.3], [kpiX - 18, kpiZ + 28, 1.2], [kpiX + 22, kpiZ + 14, 1.35],
    [kpiX + 18, kpiZ + 32, 1.15], [kpiX - 28, kpiZ + 30, 1.25], [kpiX + 28, kpiZ + 26, 1.2],
  ].forEach(([px, pz, s]) => addPine(px, kpiY, pz, s));
  addBench(kpiX - 8, kpiY + 0.08, kpiZ + 18, Math.PI * 0.5);
  addBench(kpiX + 8, kpiY + 0.08, kpiZ + 18, -Math.PI * 0.5);
  addLamp(kpiX - 6, kpiY + 0.05, kpiZ + 8, 28);
  addLamp(kpiX + 6, kpiY + 0.05, kpiZ + 8, 28);
  registerLight(kpiX, kpiY + 12, kpiZ - 2, 0xfef3c7, 3.6, 42, 1.2, 0.1);

  // KPI PARK FUN EXTRAS: Sikorsky Rocket/Jet Monument, Glowing Fountain, Chess Tables, Neon «КПІ», Gazebo & Coffee Truck!
  // 1) Sikorsky Aviation Rocket / Jet Monument on granite pedestal (kpiX - 16, kpiZ + 14)
  const monX = kpiX - 15;
  const monZ = kpiZ + 15;
  const monBase = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.4, 5.6)), mats.graniteMat);
  monBase.position.set(monX, kpiY + 0.7, monZ);
  const monPillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.95, 5.2, 10)), steelMat);
  monPillar.position.set(monX, kpiY + 3.9, monZ);
  monPillar.rotation.z = -0.35;
  const jetGroup = new THREE.Group();
  jetGroup.position.set(monX + 0.9, kpiY + 6.9, monZ);
  jetGroup.rotation.z = 0.52;
  const fuselage = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.62, 6.2, 12)), whiteStuccoMat);
  fuselage.rotation.z = Math.PI * 0.5;
  const noseCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 1.9, 12)), redLacquerMat);
  noseCone.rotation.z = -Math.PI * 0.5;
  noseCone.position.x = 4.0;
  const wings = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.14, 5.4)), neonCyanMat);
  wings.position.x = -0.2;
  const tailFin = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.7, 0.14)), redLacquerMat);
  tailFin.position.set(-2.5, 0.85, 0);
  const jetFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.38, 1.8, 10)), neonGoldMat);
  jetFlame.rotation.z = Math.PI * 0.5;
  jetFlame.position.x = -3.9;
  jetGroup.add(fuselage, noseCone, wings, tailFin, jetFlame);
  grp.add(monBase, monPillar, jetGroup);
  colliders.push({ minX: monX - 2.9, maxX: monX + 2.9, minZ: monZ - 2.9, maxZ: monZ + 2.9 });

  // 2) Glowing Winter Fountain Pavilion (center of south plaza: kpiX, kpiZ + 18)
  const fntRim = new THREE.Mesh(track(new THREE.TorusGeometry(3.5, 0.35, 10, 24)), mats.graniteMat);
  fntRim.rotation.x = Math.PI * 0.5;
  fntRim.position.set(kpiX, kpiY + 0.35, kpiZ + 18);
  const fntIce = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.4, 0.24, 24)), neonCyanMat);
  fntIce.position.set(kpiX, kpiY + 0.2, kpiZ + 18);
  const fntSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.65, 3.4, 8)), neonCyanMat);
  fntSpire.position.set(kpiX, kpiY + 2.0, kpiZ + 18);
  const fntRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.6, 0.11, 8, 24)), neonGoldMat);
  fntRing.rotation.x = Math.PI * 0.5;
  fntRing.position.set(kpiX, kpiY + 1.6, kpiZ + 18);
  grp.add(fntRim, fntIce, fntSpire, fntRing);
  registerLight(kpiX, kpiY + 2.4, kpiZ + 18, 0x38bdf8, 2.8, 22, 1.3, 0.3);

  // 3) Glowing Neon «КПІ» Photo Sign Arch (kpiX, kpiZ + 33)
  const signArch = new THREE.Mesh(track(new THREE.TorusGeometry(4.2, 0.18, 8, 24, Math.PI)), neonCyanMat);
  signArch.position.set(kpiX, kpiY + 0.2, kpiZ + 33);
  const neonKpi = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.4, 0.26)),
    makeSignMat('★ Я ♥ КПІ ★', 'Фотозона · Сікорський', '#0f172a', '#38bdf8', '#fde047', 0.72),
  );
  neonKpi.position.set(kpiX, kpiY + 5.0, kpiZ + 33);
  grp.add(signArch, neonKpi);

  // 4) Two Illuminated Pergola Arches + Student Library Gazebo (kpiX + 16, kpiZ + 22)
  [kpiZ + 6, kpiZ + 26].forEach((pz) => {
    const perg = new THREE.Mesh(track(new THREE.TorusGeometry(4.6, 0.15, 6, 20, Math.PI)), neonGoldMat);
    perg.position.set(kpiX, kpiY + 0.15, pz);
    grp.add(perg);
  });
  addGazebo(kpiX + 16, kpiY + 0.08, kpiZ + 22, 3.8);
  addLamp(kpiX + 16, kpiY + 0.08, kpiZ + 22, 20);

  // 5) Two Outdoor Stone Chess Tables with Benches (kpiX + 14, kpiZ + 10..15)
  [kpiZ + 8, kpiZ + 13].forEach((cz) => {
    const tbl = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.85, 1.5)), mats.graniteMat);
    tbl.position.set(kpiX + 15, kpiY + 0.42, cz);
    const boardTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.1, 0.06, 1.1)),
      makeMat({ color: 0x0f172a, roughness: 0.45 }),
    );
    boardTop.position.set(kpiX + 15, kpiY + 0.88, cz);
    grp.add(tbl, boardTop);
    addBench(kpiX + 13.4, kpiY + 0.06, cz, Math.PI * 0.5);
    addBench(kpiX + 16.6, kpiY + 0.06, cz, -Math.PI * 0.5);
  });

  // 6) Student Coffee Truck Shop («KPI Coffee») (kpiX - 15, kpiZ + 27)
  const trX = kpiX - 15;
  const trZ = kpiZ + 28;
  const trBody = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 2.8, 2.8)), makeMat({ color: 0x0284c7, roughness: 0.42 }));
  trBody.position.set(trX, kpiY + 1.85, trZ);
  const trStripe = new THREE.Mesh(track(new THREE.BoxGeometry(5.7, 0.42, 2.88)), neonGoldMat);
  trStripe.position.set(trX, kpiY + 1.1, trZ);
  const trWin = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.1, 0.16)), mats.warmGlassMat);
  trWin.position.set(trX, kpiY + 2.1, trZ + 1.44);
  const trSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.72, 0.18)),
    makeSignMat('KPI COFFEE BUS', 'Кава студентам · 24/7', '#0f172a', '#fde68a', '#38bdf8', 0.62),
  );
  trSign.position.set(trX, kpiY + 3.6, trZ + 1.2);
  grp.add(trBody, trStripe, trWin, trSign);
  [-1.9, 1.9].forEach((wx) => {
    const wh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 3.05, 10)), darkSteelMat);
    wh.rotation.x = Math.PI * 0.5;
    wh.position.set(trX + wx, kpiY + 0.45, trZ);
    grp.add(wh);
  });
  colliders.push({ minX: trX - 3.0, maxX: trX + 3.0, minZ: trZ - 1.6, maxZ: trZ + 1.6 });
  shopZones.push({
    x: trX,
    y: kpiY,
    z: trZ + 3.4,
    radius: 4.5,
    info: {
      shopId: 'kpi_coffee_bus',
      title: 'KPI Coffee Bus · Парк Політехніки',
      cashierName: 'Бариста Богдан',
      items: [
        { id: 'kpi_latte', name: 'Подвійний латте «Сесія»', price: 65, hpRestore: 30, kind: 'drink' },
        { id: 'kpi_shawarma', name: 'Фірмова студентська шаурма', price: 110, hpRestore: 55, kind: 'food' },
        { id: 'kpi_donut', name: 'Пончик з білим шоколадом', price: 45, hpRestore: 22, kind: 'food' },
      ],
    },
  });
  // Extra pines framing KPI Park
  [[kpiX - 32, kpiZ + 4, 1.2], [kpiX + 32, kpiZ + 6, 1.3], [kpiX - 6, kpiZ + 36, 1.15], [kpiX + 8, kpiZ + 36, 1.2]].forEach(
    ([px, pz, s]) => addPine(px, kpiY, pz, s),
  );

  // =========================================================================
  // 6. KYIV FOOD MARKET & ЗАВОД «АРСЕНАЛ» (center: 148, -269, y=18.0)
  // =========================================================================
  const arX = 148;
  const arZ = -269;
  const arY = 18.0;
  // Sculpted Pechersk hillside mound beneath Arsenal & Kyiv Food Market (organic rounded crest, west skirt clear of metro!)
  const arMound = buildSculptedPlateauMound(arX + 1, arZ - 1, 56, 54, 12, 13, arY, 11, 40, 40);
  const arTopTerrace = buildRoundedPlateauPad(54, 52, 11, 0.18, plazaOffsetMat);
  arTopTerrace.position.set(arX + 1, arY - 0.12, arZ - 1);
  // Sleek ELEVATED pedestrian skybridge deck ABOVE metro tracks (underside y=17.6, zero wall blocking tracks!)
  const arLinkDeck = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.45, 9.6)), plazaOffsetMat);
  arLinkDeck.position.set(109, arY - 0.22, -284);
  arLinkDeck.receiveShadow = true;
  const arLinkRailN = new THREE.Mesh(track(new THREE.BoxGeometry(26, 1.05, 0.22)), aquaGlassMat);
  arLinkRailN.position.set(109, arY + 0.52, -288.7);
  const arLinkRailS = arLinkRailN.clone();
  arLinkRailS.position.z = -279.3;
  // Bridge support piers placed strictly OUTSIDE the metro track (x=96.5 and x=119.5!)
  [96.5, 119.5].forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 17.6, 8.6)), mats.graniteMat);
    pier.position.set(px, 8.8, -284);
    grp.add(pier);
  });
  grp.add(arMound.mesh, arTopTerrace, arLinkDeck, arLinkRailN, arLinkRailS);
  [[116, -252], [116, -270], [181, -250], [181, -284], [136, -236], [162, -236], [138, -302], [164, -302]].forEach(([tx, tz]) => {
    addPine(tx, arMound.heightAt(tx, tz) - 0.15, tz, 1.0);
  });

  // Historic Arsenal brick courtyard buildings + signature brick clock tower
  const arHall1 = new THREE.Mesh(track(new THREE.BoxGeometry(28, 10.5, 13)), redBrickMat);
  arHall1.position.set(arX - 8, arY + 5.25, arZ - 18);
  const arHall2 = new THREE.Mesh(track(new THREE.BoxGeometry(12, 9.2, 30)), redBrickMat);
  arHall2.position.set(arX + 20, arY + 4.6, arZ - 4);
  const arTower = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 18.5, 7.2)), redBrickMat);
  arTower.position.set(arX - 24, arY + 9.25, arZ - 18);
  const arTowerRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.6, 4.2, 4)), darkSlateMat);
  arTowerRoof.rotation.y = Math.PI * 0.25;
  arTowerRoof.position.set(arX - 24, arY + 20.6, arZ - 18);
  const arClock = new THREE.Mesh(track(new THREE.CircleGeometry(1.7, 16)), clockFaceMat);
  arClock.position.set(arX - 24, arY + 14.2, arZ - 14.3);
  grp.add(arHall1, arHall2, arTower, arTowerRoof, arClock);

  // Kyiv Food Market — HOLLOW WALKABLE BRICK HALL with Wide Open North Doorway & Interior Stalls!
  const kfmX = arX - 4;
  const kfmZ = arZ + 14;
  const kfmFloor = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.22, 15)), mats.marbleFloorMat);
  kfmFloor.position.set(kfmX, arY + 0.1, kfmZ);
  kfmFloor.receiveShadow = true;
  // Back wall (south), side walls (west/east), split front wall (north facing courtyard!) leaving 8m doorway!
  const kfmBack = new THREE.Mesh(track(new THREE.BoxGeometry(24, 7.4, 0.9)), redBrickMat);
  kfmBack.position.set(kfmX, arY + 3.7, kfmZ + 7.1);
  const kfmSideW = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 7.4, 15)), redBrickMat);
  kfmSideW.position.set(kfmX - 11.6, arY + 3.7, kfmZ);
  const kfmSideE = kfmSideW.clone();
  kfmSideE.position.x = kfmX + 11.6;
  const kfmFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 7.4, 0.9)), redBrickMat);
  kfmFrontW.position.set(kfmX - 8.0, arY + 3.7, kfmZ - 7.1);
  const kfmFrontE = kfmFrontW.clone();
  kfmFrontE.position.x = kfmX + 8.0;
  const kfmFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 2.7, 0.9)), redBrickMat);
  kfmFrontTop.position.set(kfmX, arY + 6.05, kfmZ - 7.1);
  // Warm glass display windows framing the open doorway
  [-8.0, 8.0].forEach((ox) => {
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 3.6, 1.05)), mats.warmGlassMat);
    win.position.set(kfmX + ox, arY + 3.4, kfmZ - 7.1);
    grp.add(win);
  });
  const kfmRoof = new THREE.Mesh(track(new THREE.BoxGeometry(25.2, 0.85, 16.2)), darkSteelMat);
  kfmRoof.position.set(kfmX, arY + 7.75, kfmZ);
  const kfmSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.6, 1.5, 0.3)),
    makeSignMat('KYIV FOOD MARKET', 'Завод «Арсенал» · Вхід відкритий!', '#451a03', '#fef3c7', '#fb923c', 0.65),
  );
  kfmSign.position.set(kfmX, arY + 8.95, kfmZ - 7.7);
  // Interior Food Market Stalls along the south wall + warm dining tables!
  [
    [-7.2, 0xf97316, 'БУРГЕРИ'],
    [0, 0xef4444, 'РАМЕН'],
    [7.2, 0x22c55e, 'ГЛІНТВЕЙН'],
  ].forEach(([sx, col, label]) => {
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 1.3, 2.0)), mats.warmWoodMat);
    counter.position.set(kfmX + (sx as number), arY + 0.72, kfmZ + 5.2);
    const menu = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.2, 1.15, 0.22)),
      makeSignMat(label as string, 'Меню · Свіже', '#1c1917', '#fef3c7', `#${(col as number).toString(16).padStart(6, '0')}`, 0.7),
    );
    menu.position.set(kfmX + (sx as number), arY + 3.6, kfmZ + 6.4);
    grp.add(counter, menu);
  });
  // Dining tables inside the hall
  [-6.0, 6.0].forEach((tx) => {
    const tbl = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.16, 1.6)), mats.warmWoodMat);
    tbl.position.set(kfmX + tx, arY + 0.9, kfmZ - 1.2);
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.85, 6)), darkSteelMat);
    leg.position.set(kfmX + tx, arY + 0.45, kfmZ - 1.2);
    grp.add(tbl, leg);
  });
  grp.add(kfmFloor, kfmBack, kfmSideW, kfmSideE, kfmFrontW, kfmFrontE, kfmFrontTop, kfmRoof, kfmSign);
  registerLight(kfmX, arY + 5.5, kfmZ, 0xfdba74, 3.6, 26, 1.15, 0.1);
  // Courtyard winter fair fir tree + string lights + dining benches
  addPine(arX - 2, arY + 0.05, arZ - 2, 2.0);
  const arStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42)), neonGoldMat);
  arStar.position.set(arX - 2, arY + 10.6, arZ - 2);
  grp.add(arStar);
  addBench(arX - 10, arY + 0.08, arZ - 2, Math.PI * 0.5);
  addBench(arX + 6, arY + 0.08, arZ - 2, -Math.PI * 0.5);
  addLamp(arX - 16, arY + 0.05, arZ + 2, 28);
  addLamp(arX + 10, arY + 0.05, arZ + 2, 28);
  registerLight(arX - 4, arY + 6.5, arZ - 2, 0xfb923c, 3.8, 36, 1.2, 0.4);
  colliders.push(
    { minX: arX - 22, maxX: arX + 6, minZ: arZ - 25, maxZ: arZ - 11.5 },
    { minX: arX + 14, maxX: arX + 26, minZ: arZ - 19, maxZ: arZ + 11 },
    // Hollow Food Market walls leaving wide north doorway (kfmX - 4 .. kfmX + 4) open!
    { minX: kfmX - 12.1, maxX: kfmX + 12.1, minZ: kfmZ + 6.6, maxZ: kfmZ + 7.6 },
    { minX: kfmX - 12.1, maxX: kfmX - 11.1, minZ: kfmZ - 7.6, maxZ: kfmZ + 7.6 },
    { minX: kfmX + 11.1, maxX: kfmX + 12.1, minZ: kfmZ - 7.6, maxZ: kfmZ + 7.6 },
    { minX: kfmX - 12.1, maxX: kfmX - 4.0, minZ: kfmZ - 7.6, maxZ: kfmZ - 6.6 },
    { minX: kfmX + 4.0, maxX: kfmX + 12.1, minZ: kfmZ - 7.6, maxZ: kfmZ - 6.6 },
  );
  shopZones.push({
    x: kfmX,
    y: arY + 0.14,
    z: kfmZ + 2.0,
    radius: 7.5,
    info: {
      shopId: 'kyiv_food_market',
      title: 'Kyiv Food Market · Арсенал',
      cashierName: 'Шеф Тарас',
      items: [
        { id: 'kfm_burger', name: 'Бріош-бургер з трюфелем', price: 165, hpRestore: 55, kind: 'food' },
        { id: 'kfm_mulled', name: 'Пряний глінтвейн Арсенал', price: 95, hpRestore: 36, kind: 'drink' },
        { id: 'kfm_ramen', name: 'Зимовий рамен з куркою', price: 145, hpRestore: 50, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 7. ПРОТАСІВ ЯР — 22m Ski Mountain, Floodlit Slopes, Animated Chairlift & Chalet!
  // =========================================================================
  const prX = -314;
  const prZ0 = -468; // base y=0
  const prZTop = -526; // top y=22
  const prH = 22.0;
  const prBasePad = new THREE.Mesh(track(new THREE.BoxGeometry(88, 0.4, 96)), mats.snowMat);
  prBasePad.position.set(prX, -0.2, -504);
  prBasePad.receiveShadow = true;
  grp.add(prBasePad);

  // Wedge-shaped ski mountain (extruded along X for 78m width!)
  const prShape = new THREE.Shape();
  prShape.moveTo(0, 0);
  prShape.lineTo(58, prH);
  prShape.lineTo(80, prH);
  prShape.lineTo(80, 0);
  prShape.closePath();
  const prGeo = track(new THREE.ExtrudeGeometry(prShape, { depth: 78, bevelEnabled: false }));
  const prHill = new THREE.Mesh(prGeo, snowSlopeMat);
  prHill.rotation.y = Math.PI * 0.5;
  prHill.position.set(prX - 39, 0, prZ0);
  prHill.receiveShadow = true;
  grp.add(prHill);

  // Slalom gates along BOTH floodlit runs!
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.8) / 7;
    const gz = prZ0 + t * (prZTop - prZ0);
    const gy = t * prH;
    // Left run (slalom red/blue)
    [-334 + (i % 2) * 4, -314 - (i % 2) * 4].forEach((gx, ri) => {
      const pole = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 5)),
        ri === 0 ? redLacquerMat : neonCyanMat,
      );
      pole.position.set(gx, gy + 1.1, gz);
      const flag = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.8, 0.45, 0.06)),
        ri === 0 ? redLacquerMat : neonCyanMat,
      );
      flag.position.set(gx + 0.4, gy + 1.9, gz);
      grp.add(pole, flag);
    });
    // Tall ski-resort floodlight masts
    [-346, -298].forEach((mx) => {
      const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 9.5, 6)), darkSteelMat);
      mast.position.set(mx, gy + 4.75, gz);
      const lamp = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.5, 0.5)), neonGoldMat);
      lamp.position.set(mx, gy + 9.5, gz);
      grp.add(mast, lamp);
    });
  }
  registerLight(-322, 18.0, -496, 0xfef3c7, 4.0, 58, 1.1, 0.2);

  // Working Animated Chairlift on East Edge (x = -286)
  const liftX = -286;
  const botLift = new THREE.Vector3(liftX, 4.4, prZ0 + 2);
  const topLift = new THREE.Vector3(liftX, prH + 4.4, prZTop - 2);
  const cableLen = botLift.distanceTo(topLift);
  const cableDir = topLift.clone().sub(botLift).normalize();
  const cableUpY = (z: number) => {
    const t = THREE.MathUtils.clamp((z - botLift.z) / (topLift.z - botLift.z), 0, 1);
    return botLift.y + t * (topLift.y - botLift.y);
  };
  // Bottom & Top lift stations + concrete pads + bullwheels
  [
    { x: liftX, y: 0, z: botLift.z, cy: botLift.y },
    { x: liftX, y: prH, z: topLift.z, cy: topLift.y },
  ].forEach((st) => {
    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 0.28, 6.2)), mats.graniteMat);
    pad.position.set(st.x, st.y + 0.14, st.z);
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, st.cy - st.y, 0.65)), steelMat);
    tower.position.set(st.x, (st.y + st.cy) * 0.5, st.z);
    const wheel = new THREE.Mesh(track(new THREE.TorusGeometry(1.4, 0.14, 8, 20)), darkSteelMat);
    wheel.rotation.x = Math.PI * 0.5;
    wheel.position.set(st.x, st.cy, st.z);
    grp.add(pad, tower, wheel);
  });
  // Intermediate slope towers anchored cleanly into mountain
  [-486, -508].forEach((tz) => {
    const hy = protasivHillHeightAt(liftX, tz);
    const cy = cableUpY(tz);
    const h = cy - hy + 0.8;
    const tw = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, h, 0.55)), steelMat);
    tw.position.set(liftX, hy - 0.8 + h * 0.5, tz);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.28, 0.32)), neonGoldMat);
    bar.position.set(liftX, cy - 0.22, tz);
    grp.add(tw, bar);
  });
  // Twin haul cables
  [-1.35, 1.35].forEach((ox) => {
    const mid = botLift.clone().add(topLift).multiplyScalar(0.5);
    const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, cableLen, 6)), darkSteelMat);
    cable.position.set(mid.x + ox, mid.y, mid.z);
    cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cableDir);
    grp.add(cable);
  });
  // 10 animated chairlift seats riding continuously up & down!
  for (let i = 0; i < 10; i++) {
    const cg = new THREE.Group();
    const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 5)), darkSteelMat);
    arm.position.y = -0.92;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.14, 0.65)), redLacquerMat);
    seat.position.y = -1.85;
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.65, 0.12)), redLacquerMat);
    back.position.set(0, -1.5, -0.28);
    cg.add(arm, seat, back);
    grp.add(cg);
    protasivChairs.push({ g: cg, t0: i / 10 });
  }

  // WORKING LOWER SLOPE: groomed runoff zone, safety netting, start/finish arches,
  // animated moving Magic Carpet lift, live skiers & snow tubers, and Base Rental Lodge!
  const lowerPad = new THREE.Mesh(track(new THREE.BoxGeometry(82, 0.25, 38)), snowSlopeMat);
  lowerPad.position.set(prX, 0.02, -451);
  lowerPad.receiveShadow = true;
  grp.add(lowerPad);
  // Orange safety netting along lower slope sides
  [-349, -296].forEach((nx) => {
    const net = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 1.15, 28)),
      makeMat({ color: 0xf97316, transparent: true, opacity: 0.72, roughness: 0.7 }),
    );
    net.position.set(nx, 0.65, -455);
    grp.add(net);
  });
  // Finish line inflatable-style arch at bottom of lower slope
  [-338, -310].forEach((ax) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 8)), redLacquerMat);
    post.position.set(ax, 2.3, -448);
    grp.add(post);
  });
  const archTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(29, 1.15, 0.35)),
    makeSignMat('ФІНІШ · НИЖНІЙ СКЛОН', 'Тюбінг · Лижна школа · Magic Carpet', '#0f172a', '#fde68a', '#38bdf8', 0.65),
  );
  archTop.position.set(-324, 4.9, -448);
  grp.add(archTop);

  // Working Magic Carpet conveyor belt ascending lower slope (x = -302, z: -466 -> -488)
  const mcLen = Math.hypot(22.0, 8.3);
  const mcPitch = Math.atan2(8.3, 22.0);
  const mcBed = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.3, mcLen)), darkSteelMat);
  mcBed.position.set(-302, 4.15, -477);
  mcBed.rotation.x = mcPitch;
  grp.add(mcBed);
  for (let s = 0; s < 10; s++) {
    const slat = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.14, 0.55)), neonCyanMat);
    grp.add(slat);
    magicBeltSlats.push(slat);
  }

  // Animated Skiers & Snow Tubers continuously riding down the lower slope!
  [
    { laneX: -326, speed: 0.24, phase: 0.0, isTube: false },
    { laneX: -316, speed: 0.21, phase: 0.52, isTube: false },
    { laneX: -338, speed: 0.28, phase: 0.2, isTube: true },
    { laneX: -343, speed: 0.26, phase: 0.72, isTube: true },
  ].forEach((cfg, idx) => {
    const g = new THREE.Group();
    if (cfg.isTube) {
      const tube = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.68, 0.26, 8, 16)),
        makeMat({ color: idx % 2 === 0 ? 0xef4444 : 0x38bdf8, roughness: 0.4 }),
      );
      tube.rotation.x = Math.PI * 0.5;
      tube.position.y = 0.26;
      const rider = makeNpc(idx % 2 === 0 ? 0xfacc15 : 0xe879f9, 0x0f172a);
      rider.scale.setScalar(0.76);
      rider.position.y = 0.22;
      g.add(tube, rider);
    } else {
      const skier = makeNpc(idx % 2 === 0 ? 0x0ea5e9 : 0xf97316, 0xfef3c7);
      const skiL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.06, 2.0)), neonCyanMat);
      skiL.position.set(-0.22, 0.04, 0);
      const skiR = skiL.clone();
      skiR.position.x = 0.22;
      g.add(skier, skiL, skiR);
    }
    grp.add(g);
    lowerSkiers.push({ g, ...cfg });
  });

  // Base Ski Rental & Lift Pass Lodge right beside the lower slope!
  const lodge = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 4.4, 7.6)), mats.warmWoodMat);
  lodge.position.set(-296, 2.2, -445);
  const lodgeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(9.0, 3.2, 4)), darkSlateMat);
  lodgeRoof.scale.set(1.1, 1, 0.85);
  lodgeRoof.rotation.y = Math.PI * 0.25;
  lodgeRoof.position.set(-296, 6.0, -445);
  const lodgeWin = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 2.0, 7.8)), mats.warmGlassMat);
  lodgeWin.position.set(-296, 2.1, -445);
  grp.add(lodge, lodgeRoof, lodgeWin);
  shopZones.push({
    x: -296,
    y: 0.08,
    z: -451,
    radius: 6.0,
    info: {
      shopId: 'protasiv_rental',
      title: 'Протасів Яр · Прокат & Нижній склон',
      cashierName: 'Тренер Віктор',
      items: [
        { id: 'pr_pass', name: 'Скі-пас на нижній склон + тюбінг', price: 160, hpRestore: 40, kind: 'food' },
        { id: 'pr_tea_base', name: 'Гарячий чай з обліпихою', price: 75, hpRestore: 38, kind: 'drink' },
      ],
    },
  });

  // Alpine Summit Chalet Café (y = 22)
  const chalet = new THREE.Mesh(track(new THREE.BoxGeometry(14, 5.2, 9.5)), mats.warmWoodMat);
  chalet.position.set(prX - 6, prH + 2.6, -538);
  const chRoof = new THREE.Mesh(track(new THREE.ConeGeometry(11.4, 4.2, 4)), darkSlateMat);
  chRoof.scale.set(1.15, 1, 0.86);
  chRoof.rotation.y = Math.PI * 0.25;
  chRoof.position.set(prX - 6, prH + 7.2, -538);
  const chWin = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 2.2, 9.7)), mats.warmGlassMat);
  chWin.position.set(prX - 6, prH + 2.6, -538);
  const prSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.0, 1.6, 0.3)),
    makeSignMat('ПРОТАСІВ ЯР', 'Нижній і верхній склони · Тюбінг', '#0f172a', '#e0f2fe', '#38bdf8', 0.66),
  );
  prSign.position.set(prX - 4, 4.2, -440);
  grp.add(chalet, chRoof, chWin, prSign);
  shopZones.push({
    x: prX - 6,
    y: prH,
    z: -531,
    radius: 5.0,
    info: {
      shopId: 'protasiv_chalet',
      title: 'Протасів Яр · Альпійське Шале',
      cashierName: 'Інструктор Андрій',
      items: [
        { id: 'pr_cocoa', name: 'Гірський гарячий шоколад', price: 85, hpRestore: 38, kind: 'drink' },
        { id: 'pr_bog', name: 'Гарячий бограч у хлібі', price: 145, hpRestore: 56, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 8. ТРЦ «OCEAN PLAZA» — Moved FAR south (-82, -700) clear of metro loop!
  //    Walk-through Aquarium Tunnel, Sharks, Jellyfish Column, 2F Balcony & Fountain Plaza!
  // =========================================================================
  const ocX = -82;
  const ocZ = -700;
  // Wide snow foundation tucked below feoGround (top y = -0.05) + staggered Ocean Boulevard
  const ocSnowPad = new THREE.Mesh(track(new THREE.BoxGeometry(156, 0.6, 200)), mats.snowMat);
  ocSnowPad.position.set(-72, -0.35, -650);
  ocSnowPad.receiveShadow = true;
  const blvdEast = new THREE.Mesh(track(new THREE.BoxGeometry(46, 0.16, 14)), asphaltMat);
  blvdEast.position.set(-40, 0.06, -544); // top 0.14
  const blvdSouth = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.16, 128)), asphaltMat);
  blvdSouth.position.set(-60, 0.04, -604); // top 0.12
  const blvdWalkW = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.18, 128)), plazaOffsetMat);
  blvdWalkW.position.set(-69.2, 0.07, -604);
  const blvdWalkE = blvdWalkW.clone();
  blvdWalkE.position.x = -50.8;
  grp.add(ocSnowPad, blvdEast, blvdSouth, blvdWalkW, blvdWalkE);
  for (let bz = -558; bz <= -654; bz += 24) {
    // noop safeguard
    void bz;
  }
  for (let bz = -654; bz <= -558; bz += 24) {
    addLamp(-70.0, 0.08, bz, 26);
    addLamp(-50.0, 0.08, bz, 26);
    addPine(-76.5, 0.02, bz + 8, 1.2);
  }
  const blvdSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.5, 1.6, 0.3)),
    makeSignMat('OCEAN PLAZA ↓', 'Бульвар · Акваріум-тунель · 120 м', '#082f49', '#e0f2fe', '#38bdf8', 0.65),
  );
  blvdSign.position.set(-42, 4.0, -548);
  grp.add(blvdSign);

  // Outdoor Winter Plaza north of Ocean Plaza entrance (z: -670..-640)
  const ocPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.22, 102)), plazaOffsetMat);
  ocPlaza.position.set(ocX, 0.06, ocZ + 12);
  ocPlaza.receiveShadow = true;
  const ocFloor = new THREE.Mesh(track(new THREE.BoxGeometry(74, 0.26, 58)), mats.marbleFloorMat);
  ocFloor.position.set(ocX, 0.14, ocZ);
  ocFloor.receiveShadow = true;
  grp.add(ocPlaza, ocFloor);

  // Glowing Cyan Wave Fountain + Giant Festive Tree in Outdoor Plaza!
  const fnX = ocX;
  const fnZ = -655;
  const fnRim = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 6.0, 0.7, 20)), mats.graniteMat);
  fnRim.position.set(fnX, 0.42, fnZ);
  const fnWater = new THREE.Mesh(track(new THREE.CylinderGeometry(5.1, 5.1, 0.2, 20)), neonCyanMat);
  fnWater.position.set(fnX, 0.74, fnZ);
  const fnSculpt = new THREE.Mesh(track(new THREE.TorusKnotGeometry(1.4, 0.28, 48, 8)), steelMat);
  fnSculpt.position.set(fnX, 2.7, fnZ);
  grp.add(fnRim, fnWater, fnSculpt);
  registerLight(fnX, 3.0, fnZ, 0x38bdf8, 3.8, 32, 1.1, 0.3);
  addPine(ocX - 24, 0.14, -654, 2.3);
  const ocStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55)), neonCyanMat);
  ocStar.position.set(ocX - 24, 12.2, -654);
  grp.add(ocStar);
  addBench(ocX - 10, 0.16, -655, Math.PI * 0.5);
  addBench(ocX + 10, 0.16, -655, -Math.PI * 0.5);
  addLamp(ocX - 18, 0.14, -646, 26);
  addLamp(ocX + 18, 0.14, -646, 26);

  // Exterior Mall Shell (74 x 58 x 14.2m) with WIDE OPEN North Entrance facing the plaza!
  const ocH = 14.2;
  const ocBack = new THREE.Mesh(track(new THREE.BoxGeometry(74, ocH, 1.4)), whiteStuccoMat);
  ocBack.position.set(ocX, ocH * 0.5, ocZ - 28.3);
  const ocWest = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, ocH, 58)), waveGlassMat);
  ocWest.position.set(ocX - 36.3, ocH * 0.5, ocZ);
  const ocEast = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, ocH, 58)), waveGlassMat);
  ocEast.position.set(ocX + 36.3, ocH * 0.5, ocZ);
  const ocFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(25, ocH, 1.4)), waveGlassMat);
  ocFrontW.position.set(ocX - 24.5, ocH * 0.5, ocZ + 28.3);
  const ocFrontE = ocFrontW.clone();
  ocFrontE.position.x = ocX + 24.5;
  const ocFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(24.5, 5.4, 1.4)), waveGlassMat);
  ocFrontTop.position.set(ocX, 11.5, ocZ + 28.3);
  const ocRoof = new THREE.Mesh(track(new THREE.BoxGeometry(75.8, 0.9, 59.8)), darkSteelMat);
  ocRoof.position.set(ocX, ocH + 0.45, ocZ);
  const ocLedTop = new THREE.Mesh(track(new THREE.BoxGeometry(76.2, 0.48, 60.2)), neonCyanMat);
  ocLedTop.position.set(ocX, ocH + 0.1, ocZ);
  const ocSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(20.0, 2.5, 0.38)),
    makeSignMat('OCEAN PLAZA', 'Тунель-Акваріум · Акули · Медузи · 2 поверх', '#082f49', '#e0f2fe', '#38bdf8', 0.68),
  );
  ocSign.position.set(ocX, 10.6, ocZ + 29.4);
  grp.add(ocBack, ocWest, ocEast, ocFrontW, ocFrontE, ocFrontTop, ocRoof, ocLedTop, ocSign);

  // WALK-THROUGH ARCHED GLASS AQUARIUM TUNNEL (walk straight along X: ocX-10 .. ocX+10, z: ocZ)!
  const aqW = 20;
  const aqH = 8.4;
  const aqD = 12.0;
  const aqSand = new THREE.Mesh(track(new THREE.BoxGeometry(aqW, 0.32, aqD)), makeMat({ color: 0xe6d5a8, roughness: 0.95 }));
  aqSand.position.set(ocX, 0.36, ocZ);
  const aqWaterGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(aqW, aqH, aqD)),
    makeMat({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.85, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  aqWaterGlow.position.set(ocX, 4.4, ocZ);
  // Side glass walls (north & south of tunnel, walkable arch inside!)
  [-3.2, 3.2].forEach((oz) => {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(aqW, aqH, 0.25)), aquaGlassMat);
    wall.position.set(ocX, 4.4, ocZ + oz);
    wall.renderOrder = 3;
    grp.add(wall);
  });
  // Overhead curved glowing arch ribs framing the walk-through underwater tunnel
  for (let rx = -8; rx <= 8; rx += 4) {
    const rib = new THREE.Mesh(track(new THREE.TorusGeometry(3.2, 0.14, 8, 20, Math.PI)), steelMat);
    rib.position.set(ocX + rx, 0.3, ocZ);
    rib.rotation.y = Math.PI * 0.5;
    grp.add(rib);
  }
  const tunnelGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.15, 3.15, aqW, 20, 1, true, 0, Math.PI)),
    aquaGlassMat,
  );
  tunnelGlass.rotation.z = Math.PI * 0.5;
  tunnelGlass.position.set(ocX, 0.3, ocZ);
  tunnelGlass.renderOrder = 4;
  // Colorful coral formations outside both sides of the tunnel
  [[-7.5, -4.4, 0xf43f5e], [-3.2, 4.6, 0xfb923c], [2.4, -4.6, 0xa855f7], [6.8, 4.5, 0x10b981]].forEach(([cx, cz, col]) => {
    const coral = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.1, 0)), makeMat({ color: col as number, roughness: 0.7 }));
    coral.scale.set(1.15, 1.8, 0.9);
    coral.position.set(ocX + (cx as number), 1.4, ocZ + (cz as number));
    grp.add(coral);
  });
  grp.add(aqSand, aqWaterGlow, tunnelGlass);
  registerLight(ocX, 5.8, ocZ, 0x38bdf8, 5.2, 46, 0.95, 0);

  // 22 Swimming Tropical Fish, 2 Gliding Stingrays & 2 Sleek Sharks orbiting OVER the tunnel!
  const fishColors = [0xfacc15, 0xf97316, 0xf43f5e, 0x38bdf8, 0xe879f9, 0x4ade80];
  for (let i = 0; i < 22; i++) {
    const fg = new THREE.Group();
    const fBody = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.28, 8, 6)),
      makeMat({ color: fishColors[i % fishColors.length], emissive: fishColors[i % fishColors.length], emissiveIntensity: 0.4, roughness: 0.3 }),
    );
    fBody.scale.set(1.6, 0.85, 0.45);
    const fTail = new THREE.Mesh(track(new THREE.ConeGeometry(0.22, 0.42, 4)), makeMat({ color: fishColors[(i + 2) % fishColors.length], roughness: 0.35 }));
    fTail.rotation.z = Math.PI * 0.5;
    fTail.position.x = -0.52;
    fg.add(fBody, fTail);
    grp.add(fg);
    aquariumFish.push({
      g: fg,
      cx: ocX,
      cy: 4.2 + (i % 5) * 0.85,
      cz: ocZ,
      rx: 4.2 + (i % 4) * 1.4,
      rz: 2.8 + (i % 3) * 0.9,
      speed: 0.48 + (i % 4) * 0.14,
      phase: i * 0.72,
    });
  }
  for (let s = 0; s < 2; s++) {
    const shark = new THREE.Group();
    const sMat = makeMat({ color: 0x64748b, roughness: 0.4, metalness: 0.15 });
    const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.24, 3.2, 8)), sMat);
    body.rotation.z = Math.PI * 0.5;
    const fin = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 0.95, 4)), sMat);
    fin.position.set(0.2, 0.65, 0);
    fin.rotation.z = -0.35;
    const tail = new THREE.Mesh(track(new THREE.ConeGeometry(0.48, 0.9, 4)), sMat);
    tail.rotation.z = Math.PI * 0.5;
    tail.position.x = -1.7;
    shark.add(body, fin, tail);
    grp.add(shark);
    aquariumFish.push({ g: shark, cx: ocX, cy: 6.4 + s * 1.1, cz: ocZ, rx: 7.4, rz: 4.2, speed: 0.42 + s * 0.12, phase: s * Math.PI });
  }
  for (let r = 0; r < 2; r++) {
    const ray = new THREE.Group();
    const wing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 10)), makeMat({ color: 0x334155, roughness: 0.5 }));
    wing.scale.set(1.3, 1, 0.9);
    const tail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.06, 1.4, 5)), darkSteelMat);
    tail.rotation.z = Math.PI * 0.5;
    tail.position.x = -1.3;
    ray.add(wing, tail);
    grp.add(ray);
    aquariumFish.push({ g: ray, cx: ocX, cy: 5.4 + r * 1.4, cz: ocZ, rx: 6.6, rz: 3.6, speed: 0.34 + r * 0.08, phase: 0.8 + r * Math.PI });
  }
  // Rising Aquarium Bubbles
  for (let b = 0; b < 24; b++) {
    const bm = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.12, 6, 6)),
      makeMat({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.85, transparent: true, opacity: 0.72 }),
    );
    bm.position.set(ocX - 8 + (b % 8) * 2.2, 2.0, ocZ - 4.4 + (b % 2 === 0 ? 0 : 8.8));
    grp.add(bm);
    aquaBubbles.push({ m: bm, baseY: 1.0, speed: 1.0 + (b % 5) * 0.28, phase: b * 0.55 });
  }

  // Glowing Cylindrical Jellyfish Column near the entrance!
  const jfX = ocX + 18;
  const jfZ = ocZ + 12;
  const jfGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.2, 2.2, 8.2, 18)),
    makeMat({ color: 0x818cf8, emissive: 0x4338ca, emissiveIntensity: 0.55, transparent: true, opacity: 0.34, depthWrite: false }),
  );
  jfGlass.position.set(jfX, 4.4, jfZ);
  const jfBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.45, 2.6, 0.8, 18)), darkSteelMat);
  jfBase.position.set(jfX, 0.5, jfZ);
  const jfCap = new THREE.Mesh(track(new THREE.CylinderGeometry(2.45, 2.45, 0.5, 18)), neonCyanMat);
  jfCap.position.set(jfX, 8.7, jfZ);
  grp.add(jfGlass, jfBase, jfCap);
  for (let j = 0; j < 6; j++) {
    const jg = new THREE.Group();
    const bell = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.45, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      makeMat({ color: j % 2 === 0 ? 0xf472b6 : 0x38bdf8, emissive: j % 2 === 0 ? 0xec4899 : 0x0ea5e9, emissiveIntensity: 1.3 }),
    );
    const t1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.02, 0.9, 5)), neonCyanMat);
    t1.position.set(-0.15, -0.45, 0);
    const t2 = t1.clone();
    t2.position.x = 0.15;
    jg.add(bell, t1, t2);
    jg.position.set(jfX + Math.cos(j * 1.1) * 0.95, 2.4 + j * 0.85, jfZ + Math.sin(j * 1.1) * 0.95);
    grp.add(jg);
    jellyfishList.push({ g: jg, baseY: 2.2 + j * 0.75, phase: j * 1.2 });
  }
  colliders.push({ minX: jfX - 2.5, maxX: jfX + 2.5, minZ: jfZ - 2.5, maxZ: jfZ + 2.5 });

  // Walkable 2nd-Floor Balcony Mezzanine + Escalator Ramp overlooking the Aquarium!
  const balY = 5.4;
  const ocBalcony = new THREE.Mesh(track(new THREE.BoxGeometry(72, 0.45, 13)), mats.marbleFloorMat);
  ocBalcony.position.set(ocX, balY - 0.22, ocZ - 21.5);
  const ocBalRail = new THREE.Mesh(track(new THREE.BoxGeometry(72, 1.0, 0.18)), aquaGlassMat);
  ocBalRail.position.set(ocX, balY + 0.5, ocZ - 15.1);
  // Escalator ramp east side ascending z: -698 -> -715, x: ocX+24..ocX+30
  const escLen = Math.hypot(17.0, balY - 0.2);
  const escMesh = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.45, escLen)), steelMat);
  escMesh.position.set(ocX + 27.0, balY * 0.5, -706.5);
  escMesh.rotation.x = Math.atan2(balY - 0.2, 17.0);
  const escLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.2, escLen)), neonCyanMat);
  escLed.position.set(ocX + 24.1, balY * 0.5 + 0.6, -706.5);
  escLed.rotation.x = escMesh.rotation.x;
  grp.add(ocBalcony, ocBalRail, escMesh, escLed);

  // Illuminated Boutiques, Neon Arcade & Coffee Lounge inside Ocean Plaza!
  [[-26, 16, 0x0ea5e9], [-26, -18, 0xec4899], [26, 18, 0xf59e0b], [0, -22, 0xa855f7]].forEach(([bx, bz, c]) => {
    const booth = new THREE.Mesh(track(new THREE.BoxGeometry(11, 4.2, 5.2)), mats.warmGlassMat);
    booth.position.set(ocX + (bx as number), (bz as number) === -22 ? balY + 2.1 : 2.25, ocZ + (bz as number));
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(11.2, 0.35, 5.4)), makeMat({ color: c as number, emissive: c as number, emissiveIntensity: 1.5 }));
    strip.position.set(ocX + (bx as number), (bz as number) === -22 ? balY + 4.35 : 4.45, ocZ + (bz as number));
    grp.add(booth, strip);
  });
  shopZones.push({
    x: ocX - 18,
    y: 0.26,
    z: ocZ + 12,
    radius: 6.0,
    info: {
      shopId: 'ocean_plaza_food',
      title: 'Ocean Plaza · Фудкорт біля Акваріуму',
      cashierName: 'Адміністратор Софія',
      items: [
        { id: 'oc_poke', name: 'Поке-боул з лососем', price: 185, hpRestore: 58, kind: 'food' },
        { id: 'oc_bubble', name: 'Бабл-ті «Блакитний океан»', price: 95, hpRestore: 36, kind: 'drink' },
        { id: 'oc_plush', name: 'Плюшева акула (сувенір Насті)', price: 240, hpRestore: 0, kind: 'gift', giftId: 'bear' },
      ],
    },
  });

  // Interior walls colliders (leaving wide North entrance open!)
  colliders.push(
    { minX: ocX - 37.2, maxX: ocX + 37.2, minZ: ocZ - 29.2, maxZ: ocZ - 27.5 },
    { minX: ocX - 37.2, maxX: ocX - 35.5, minZ: ocZ - 29.0, maxZ: ocZ + 29.0 },
    { minX: ocX + 35.5, maxX: ocX + 37.2, minZ: ocZ - 29.0, maxZ: ocZ + 29.0 },
    { minX: ocX - 37.2, maxX: ocX - 12.0, minZ: ocZ + 27.5, maxZ: ocZ + 29.2 },
    { minX: ocX + 12.0, maxX: ocX + 37.2, minZ: ocZ + 27.5, maxZ: ocZ + 29.2 },
  );

  // City-wide working traffic lights, streetlights, granite planters, winter greenery & benches!
  const cityProps = buildKyivCityProps({
    grp,
    disposables,
    textures,
    mats: {
      graniteMat: mats.graniteMat,
      darkIronMat: mats.darkIronMat,
      warmWoodMat: mats.warmWoodMat,
      lampBulbMat: mats.lampBulbMat,
      snowMat: mats.snowMat,
    },
    registerLight,
    addPine,
    addLamp,
    addBench,
  });

  return {
    update: (_dt, elapsedSec) => {
      cityProps.update(elapsedSec);
      // St. Nicholas flickering votive candles & warm pulsing golden organ glow!
      for (let i = 0; i < cathedralCandles.length; i++) {
        const c = cathedralCandles[i];
        c.scale.set(0.9 + Math.sin(elapsedSec * 9 + i) * 0.12, 0.88 + Math.cos(elapsedSec * 13 + i * 1.4) * 0.18, 1);
      }
      if (organGlowMat) {
        organGlowMat.emissiveIntensity = 0.72 + Math.sin(elapsedSec * 2.2) * 0.28;
      }
      // Protasiv Yar lower slope Magic Carpet moving slats!
      for (let i = 0; i < magicBeltSlats.length; i++) {
        const t = ((elapsedSec * 0.22 + i / magicBeltSlats.length) % 1 + 1) % 1;
        magicBeltSlats[i].position.set(-302, 0.15 + t * 8.3, -466 - t * 22.0);
        magicBeltSlats[i].rotation.x = mcPitch;
      }
      // Protasiv Yar lower slope live skiers & snow tubers carving down!
      for (let i = 0; i < lowerSkiers.length; i++) {
        const sk = lowerSkiers[i];
        const t = ((elapsedSec * sk.speed + sk.phase) % 1 + 1) % 1;
        const z = -492 + t * 48.0; // descends from z=-492 down to runoff z=-444!
        const y = protasivHillHeightAt(sk.laneX, z);
        const weave = sk.isTube ? 0 : Math.sin(t * Math.PI * 5 + sk.phase) * 2.4;
        sk.g.position.set(sk.laneX + weave, y + 0.04, z);
        sk.g.rotation.y = sk.isTube ? 0 : Math.cos(t * Math.PI * 5 + sk.phase) * 0.35;
      }
      // Obolon Island strolling NPCs
      for (let i = 0; i < islandNpcs.length; i++) {
        const n = islandNpcs[i];
        const a = elapsedSec * n.speed + n.phase;
        n.g.position.set(n.cx + Math.cos(a) * n.r, 0.14 + Math.abs(Math.sin(elapsedSec * 5.0 + n.phase)) * 0.03, n.cz + Math.sin(a) * n.r);
        n.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      }
      // Campfire gentle flicker
      for (let i = 0; i < fireGlows.length; i++) {
        const f = fireGlows[i];
        f.scale.set(0.92 + Math.sin(elapsedSec * 8 + i) * 0.08, 0.9 + Math.sin(elapsedSec * 12 + i) * 0.14, 1);
      }
      // Kyoto Park drifting sakura petals!
      for (let i = 0; i < sakuraPetals.length; i++) {
        const p = sakuraPetals[i];
        const fall = (elapsedSec * p.speed + p.phase) % 5.8;
        p.m.position.set(
          p.bx + Math.sin(elapsedSec * 1.1 + p.phase) * 1.6,
          kyY + 6.0 - fall,
          p.bz + Math.cos(elapsedSec * 0.9 + p.phase) * 1.4,
        );
        p.m.rotation.set(elapsedSec * 1.6 + p.phase, elapsedSec * 1.2, elapsedSec * 0.8);
      }
      // National Opera live singers gesturing & swaying smoothly!
      for (let i = 0; i < operaSingers.length; i++) {
        const s = operaSingers[i];
        s.g.position.y = s.baseY + Math.abs(Math.sin(elapsedSec * 2.4 + s.phase)) * 0.06;
        s.armL.rotation.z = 0.55 + Math.sin(elapsedSec * 2.6 + s.phase) * 0.42;
        s.armR.rotation.z = -0.55 - Math.cos(elapsedSec * 2.2 + s.phase) * 0.38;
      }
      // Opera chandelier slow rotation shimmer
      if (chandelierGroup) {
        chandelierGroup.rotation.y = elapsedSec * 0.12;
      }
      // Protasiv Yar looping chairlift chairs!
      for (let i = 0; i < protasivChairs.length; i++) {
        const ch = protasivChairs[i];
        const u = (elapsedSec * 0.055 + ch.t0) % 1;
        if (u < 0.5) {
          const t = u * 2;
          ch.g.position.lerpVectors(botLift, topLift, t);
          ch.g.position.x -= 1.35;
          ch.g.rotation.y = 0;
        } else {
          const t = (u - 0.5) * 2;
          ch.g.position.lerpVectors(topLift, botLift, t);
          ch.g.position.x += 1.35;
          ch.g.rotation.y = Math.PI;
        }
        ch.g.rotation.z = Math.sin(elapsedSec * 1.6 + i) * 0.03;
      }
      // Ocean Plaza aquarium swimming fish, sharks & stingrays!
      for (let i = 0; i < aquariumFish.length; i++) {
        const f = aquariumFish[i];
        const a = elapsedSec * f.speed + f.phase;
        const nx = f.cx + Math.cos(a) * f.rx;
        const nz = f.cz + Math.sin(a) * f.rz;
        const ny = f.cy + Math.sin(elapsedSec * 1.3 + f.phase) * 0.25;
        const dx = -Math.sin(a) * f.rx;
        const dz = Math.cos(a) * f.rz;
        f.g.position.set(nx, ny, nz);
        f.g.rotation.y = Math.atan2(-dz, dx);
      }
      // Bobbing neon jellyfish inside column
      for (let i = 0; i < jellyfishList.length; i++) {
        const j = jellyfishList[i];
        j.g.position.y = j.baseY + Math.sin(elapsedSec * 1.8 + j.phase) * 0.55;
      }
      // Rising bubbles
      for (let i = 0; i < aquaBubbles.length; i++) {
        const b = aquaBubbles[i];
        b.m.position.y = b.baseY + ((elapsedSec * b.speed + b.phase) % 7.4);
      }
    },
    isNearProtasivLift: (x: number, y: number, z: number): 'bottom' | 'top' | null => {
      if (Math.hypot(x - botLift.x, z - botLift.z) < 7.0 && y < 6.0) return 'bottom';
      if (Math.hypot(x - topLift.x, z - topLift.z) < 7.0 && Math.abs(y - prH) < 6.5) return 'top';
      return null;
    },
    getProtasivRidePose: (t: number) => {
      const clamped = THREE.MathUtils.clamp(t, 0, 1);
      const px = THREE.MathUtils.lerp(botLift.x - 1.35, topLift.x - 1.35, clamped);
      const py = THREE.MathUtils.lerp(botLift.y - 1.4, topLift.y - 1.4, clamped);
      const pz = THREE.MathUtils.lerp(botLift.z, topLift.z, clamped);
      return { x: px, y: py, z: pz, yaw: 0 };
    },
  };
}
