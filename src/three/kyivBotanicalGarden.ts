import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import type { ActiveShopInfo } from '../types/scene';
import type { KyivTextureLibrary } from './textures';

interface BotanicalOpts {
  grp: THREE.Group;
  colliders: BoxCollider[];
  shopZones: Array<{ x: number; y: number; z: number; radius: number; info: ActiveShopInfo }>;
  disposables: { dispose: () => void }[];
  textures: KyivTextureLibrary;
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance?: number,
    decay?: number,
    phase?: number,
  ) => void;
  mats: {
    snowMat: THREE.Material;
    graniteMat: THREE.Material;
    plazaMat: THREE.Material;
    darkIronMat: THREE.Material;
    goldMat: THREE.Material;
    warmWoodMat: THREE.Material;
    marbleFloorMat: THREE.Material;
    pineGreenMat: THREE.Material;
    trunkMat: THREE.Material;
    warmGlassMat: THREE.Material;
    lampBulbMat: THREE.Material;
  };
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  addLamp: (x: number, y: number, z: number, dist?: number) => void;
  addBench: (x: number, y: number, z: number, rotY?: number) => void;
  addGazebo: (x: number, y: number, z: number, r?: number) => void;
  makeSignMat: (title: string, sub: string, bg: string, fg: string, accent: string, emissive?: number) => THREE.Material;
}

export interface BotanicalHandle {
  flowerShopPos: { x: number; z: number };
  update: (dt: number, elapsedSec: number) => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function buildKyivBotanicalGarden(opts: BotanicalOpts): BotanicalHandle {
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
  } = opts;

  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  // Region: x: 16..204 (188m wide), z: -610..-404 (206m deep) => 38,728 m² (~5.36x original!)
  const minX = 16;
  const maxX = 204;
  const minZ = -610;
  const maxZ = -404;
  const cx = (minX + maxX) * 0.5; // 110
  const cz = (minZ + maxZ) * 0.5; // -507
  const w = maxX - minX; // 188
  const d = maxZ - minZ; // 206

  // Materials (varied roughness & metalness)
  const glassDomeMat = makeMat({
    color: 0xdff6ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const warmGlassDomeMat = makeMat({
    color: 0xfff1d6,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pinkGlassDomeMat = makeMat({
    color: 0xfce7f3,
    emissive: 0xec4899,
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 0.32,
    roughness: 0.12,
    metalness: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const tropicalGreenMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x86efac,
    roughness: 0.72,
  });
  const palmDarkMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x4ade80,
    roughness: 0.78,
  });
  const cactusMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x6ba87c,
    roughness: 0.85,
  });
  const desertSandMat = makeMat({
    map: textures.savannaSand,
    color: 0xf4dcba,
    roughness: 0.94,
  });
  const koiIceMat = makeMat({
    map: textures.koiIceWater,
    color: 0xdff5ff,
    emissive: 0x0369a1,
    emissiveIntensity: 0.18,
    roughness: 0.14,
    metalness: 0.24,
  });
  const toriiRedMat = makeMat({
    map: textures.woodTimber,
    color: 0xd93838,
    roughness: 0.48,
    metalness: 0.1,
  });
  const sakuraPinkMat = makeMat({
    color: 0xf9a8d4,
    emissive: 0xf472b6,
    emissiveIntensity: 0.14,
    roughness: 0.78,
  });
  const orchidMatA = makeMat({ color: 0xec4899, emissive: 0xbe185d, emissiveIntensity: 0.22, roughness: 0.65 });
  const orchidMatB = makeMat({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.2, roughness: 0.65 });
  const orchidMatC = makeMat({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.2, roughness: 0.6 });
  const whiteStuccoMat = makeMat({
    map: textures.stuccoWhite,
    color: 0xfaf8f5,
    roughness: 0.7,
  });
  const birchBarkMat = makeMat({
    map: textures.birchBark,
    color: 0xffffff,
    roughness: 0.88,
  });
  const zenGravelMat = makeMat({
    map: textures.zenGravel,
    color: 0xe6ecf2,
    roughness: 0.95,
  });
  const stoneLanternMat = makeMat({
    map: textures.rockStone,
    color: 0xd0d7e0,
    roughness: 0.84,
  });
  const glowAmberMat = makeMat({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 1.4 });
  const rockMat = makeMat({
    map: textures.rockStone,
    bumpMap: textures.concreteBump,
    bumpScale: 0.06,
    color: 0xa8b2be,
    roughness: 0.92,
  });
  const steelRibMat = makeMat({
    map: textures.steelTruss,
    color: 0x334155,
    roughness: 0.36,
    metalness: 0.75,
  });
  const copperRoofMat = makeMat({
    map: textures.copperPatina,
    color: 0xd9f2ec,
    roughness: 0.44,
    metalness: 0.52,
  });

  // Ground bed + perimeter bank extending smoothly down to river edge
  const botGround = new THREE.Mesh(track(new THREE.BoxGeometry(w + 2, 1.4, d + 2)), mats.snowMat);
  botGround.position.set(cx, -0.7, cz);
  botGround.receiveShadow = true;
  grp.add(botGround);

  // Subtle decorative wrought-iron & granite curb border (low perimeter fence on west/south/east edge)
  const fenceWallMat = mats.graniteMat;
  const fWest = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.1, d - 6)), fenceWallMat);
  fWest.position.set(minX + 0.8, 0.55, cz);
  const fEast = fWest.clone();
  fEast.position.x = maxX - 0.8;
  const fSouth = new THREE.Mesh(track(new THREE.BoxGeometry(w - 6, 1.1, 0.9)), fenceWallMat);
  fSouth.position.set(cx, 0.55, maxZ - d + 0.8);
  grp.add(fWest, fEast, fSouth);

  // Main Grand Promenade Alleys (staggered Y to prevent Z-fighting at intersections)
  const mainNS = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.14, 192)), mats.plazaMat);
  mainNS.position.set(104, 0.075, -504); // top 0.145
  const crossMid = new THREE.Mesh(track(new THREE.BoxGeometry(162, 0.12, 10)), mats.plazaMat);
  crossMid.position.set(106, 0.055, -482); // top 0.115
  const crossSouth = new THREE.Mesh(track(new THREE.BoxGeometry(148, 0.12, 9.5)), mats.plazaMat);
  crossSouth.position.set(108, 0.055, -552); // top 0.115
  const centralCircle = new THREE.Mesh(track(new THREE.CylinderGeometry(18, 18.4, 0.16, 28)), mats.marbleFloorMat);
  centralCircle.position.set(104, 0.095, -536); // top 0.175
  const northPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(44, 0.14, 24)), mats.plazaMat);
  northPlaza.position.set(104, 0.10, -424); // top 0.17 vs mainNS 0.145
  grp.add(mainNS, crossMid, crossSouth, centralCircle, northPlaza);

  // Grand North Entrance Arch & Sign facing «Видубичі» Metro
  const archL = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 7.6, 2.0)), mats.graniteMat);
  archL.position.set(95, 3.8, -412);
  const archR = archL.clone();
  archR.position.x = 113;
  const archTop = new THREE.Mesh(track(new THREE.BoxGeometry(22.0, 1.8, 2.4)), copperRoofMat);
  archTop.position.set(104, 8.1, -412);
  const botSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(14.0, 1.9, 0.35)),
    makeSignMat('БОТАНІЧНИЙ САД ІМ. ГРИШКО', '3 оранжереї · Японський сад · Оглядовий майданчик', '#064e3b', '#ecfdf5', '#34d399', 0.68),
  );
  botSign.position.set(104, 8.2, -410.6);
  grp.add(archL, archR, archTop, botSign);
  registerLight(104, 6.2, -412, 0xfef3c7, 3.2, 28, 1.2, 0.2);

  // Helper: Steel-ribbed dome conservatory (composite multi-part)
  const addConservatoryRibs = (rx: number, ry: number, rz: number, radius: number, baseH: number, ribs = 8) => {
    for (let i = 0; i < ribs; i++) {
      const ang = (i / ribs) * Math.PI;
      const arc = new THREE.Mesh(track(new THREE.TorusGeometry(radius, 0.16, 6, 20, Math.PI)), steelRibMat);
      arc.position.set(rx, ry + baseH, rz);
      arc.rotation.y = ang;
      grp.add(arc);
    }
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(radius, 0.2, 8, 28)), steelRibMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(rx, ry + baseH, rz);
    grp.add(ring);
  };

  // =========================================================================
  // 1. GRAND CENTRAL TROPICAL PALM CONSERVATORY (center 104, -468)
  // =========================================================================
  const pX = 104;
  const pZ = -468;
  const pR = 17.5;
  // Ring wall with wide walk-in north & south openings (built from 6 segments so players walk straight in!)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    // Leave openings facing north (PI/2) and south (-PI/2)
    if (i === 2 || i === 6) continue;
    const seg = new THREE.Mesh(track(new THREE.BoxGeometry(11.8, 3.8, 1.2)), mats.graniteMat);
    seg.position.set(pX + Math.cos(ang) * (pR - 0.6), 1.9, pZ + Math.sin(ang) * (pR - 0.6));
    seg.rotation.y = -ang + Math.PI * 0.5;
    grp.add(seg);
  }
  const ghFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(pR - 0.4, pR - 0.4, 0.26, 24)), mats.marbleFloorMat);
  ghFloor.position.set(pX, 0.14, pZ);
  const ghPool = new THREE.Mesh(track(new THREE.CylinderGeometry(5.2, 5.4, 0.18, 20)), koiIceMat);
  ghPool.position.set(pX, 0.26, pZ);
  const ghFootbridge = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 0.3, 2.4)), mats.warmWoodMat);
  ghFootbridge.position.set(pX, 0.65, pZ);
  const ghDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(pR, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    glassDomeMat,
  );
  ghDome.position.set(pX, 3.8, pZ);
  ghDome.renderOrder = 2;
  const ghLanternTop = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.6, 2.4, 12)), steelRibMat);
  ghLanternTop.position.set(pX, 3.8 + pR, pZ);
  grp.add(ghFloor, ghPool, ghFootbridge, ghDome, ghLanternTop);
  addConservatoryRibs(pX, 0, pZ, pR + 0.05, 3.8, 6);

  // Towering composite palm trees inside the Grand Conservatory
  const palmSpots: Array<[number, number, number]> = [
    [-9, -6, 1.3], [9, -6, 1.2], [-9, 7, 1.15], [9, 7, 1.35],
    [-4, -11, 1.4], [5, -11, 1.1], [0, 11, 1.0], [-11, 0, 1.25], [11, 0, 1.2],
  ];
  palmSpots.forEach(([dx, dz, sc], idx) => {
    const pg = new THREE.Group();
    const h = 6.2 * sc;
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24 * sc, 0.44 * sc, h, 7)), mats.trunkMat);
    trunk.position.y = h * 0.5;
    trunk.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.08;
    pg.add(trunk);
    for (let f = 0; f < 6; f++) {
      const fang = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(
        track(new THREE.ConeGeometry(0.85 * sc, 3.8 * sc, 5)),
        f % 2 === 0 ? tropicalGreenMat : palmDarkMat,
      );
      frond.position.set(Math.cos(fang) * 1.6 * sc, h - 0.1, Math.sin(fang) * 1.6 * sc);
      frond.rotation.z = -Math.PI * 0.36;
      frond.rotation.y = -fang;
      pg.add(frond);
    }
    pg.position.set(pX + dx, 0.25, pZ + dz);
    grp.add(pg);
  });
  registerLight(pX, 8.5, pZ, 0xfef3c7, 4.2, 44, 1.1, 0.3);

  // =========================================================================
  // 2. CACTUS & DESERT SUCCULENT DOME (west wing 54, -482)
  // =========================================================================
  const cX = 54;
  const cZ = -482;
  const cR = 12.2;
  const cFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(cR - 0.3, cR - 0.3, 0.26, 20)), desertSandMat);
  cFloor.position.set(cX, 0.14, cZ);
  const cBaseRing = new THREE.Mesh(track(new THREE.CylinderGeometry(cR, cR + 0.3, 2.2, 20, 1, true)), mats.graniteMat);
  cBaseRing.position.set(cX, 1.1, cZ);
  const cDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(cR, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    warmGlassDomeMat,
  );
  cDome.position.set(cX, 2.2, cZ);
  cDome.renderOrder = 2;
  const cSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.0, 1.3, 0.28)),
    makeSignMat('СУКУЛЕНТИ ТА КАКТУСИ', 'Пустельна оранжерея', '#78350f', '#fef3c7', '#fbbf24', 0.58),
  );
  cSign.position.set(cX + 10.5, 4.2, cZ);
  cSign.rotation.y = Math.PI * 0.5;
  grp.add(cFloor, cBaseRing, cDome, cSign);
  addConservatoryRibs(cX, 0, cZ, cR + 0.05, 2.2, 5);

  // Composite Saguaro cacti & desert rocks inside the west dome
  [[-5, -3, 1.2], [4, -4, 1.05], [-3, 5, 0.95], [5, 4, 1.3], [0, 0, 1.45]].forEach(([dx, dz, sc]) => {
    const cg = new THREE.Group();
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42 * sc, 0.48 * sc, 4.2 * sc, 8)), cactusMat);
    stem.position.y = 2.1 * sc;
    const armL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24 * sc, 0.26 * sc, 1.8 * sc, 7)), cactusMat);
    armL.position.set(-0.62 * sc, 2.5 * sc, 0);
    armL.rotation.z = 0.5;
    const armR = armL.clone();
    armR.position.set(0.62 * sc, 3.0 * sc, 0);
    armR.rotation.z = -0.5;
    const rock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.8 * sc, 0)), rockMat);
    rock.scale.set(1.3, 0.65, 1.0);
    rock.position.set(0.9 * sc, 0.35 * sc, 0.6 * sc);
    cg.add(stem, armL, armR, rock);
    cg.position.set(cX + dx, 0.26, cZ + dz);
    grp.add(cg);
  });
  registerLight(cX, 6.2, cZ, 0xfbbf24, 3.2, 32, 1.2, 1.1);

  // =========================================================================
  // 3. WINTER ORCHID & CAMELLIA GLASSHOUSE (east wing 154, -482)
  // =========================================================================
  const oX = 154;
  const oZ = -482;
  const oR = 12.2;
  const oFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(oR - 0.3, oR - 0.3, 0.26, 20)), mats.marbleFloorMat);
  oFloor.position.set(oX, 0.14, oZ);
  const oBaseRing = new THREE.Mesh(track(new THREE.CylinderGeometry(oR, oR + 0.3, 2.2, 20, 1, true)), whiteStuccoMat);
  oBaseRing.position.set(oX, 1.1, oZ);
  const oDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(oR, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    pinkGlassDomeMat,
  );
  oDome.position.set(oX, 2.2, oZ);
  oDome.renderOrder = 2;
  const oSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.0, 1.3, 0.28)),
    makeSignMat('ОРХІДЕЇ ТА КАМЕЛІЇ', 'Зимовий квітучий павільйон', '#831843', '#fce7f3', '#f472b6', 0.58),
  );
  oSign.position.set(oX - 10.5, 4.2, oZ);
  oSign.rotation.y = -Math.PI * 0.5;
  grp.add(oFloor, oBaseRing, oDome, oSign);
  addConservatoryRibs(oX, 0, oZ, oR + 0.05, 2.2, 5);

  const orchidMats = [orchidMatA, orchidMatB, orchidMatC];
  [[-5, -4], [5, -4], [-6, 3], [6, 3], [0, -6], [-2, 6], [3, 5]].forEach(([dx, dz], idx) => {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 0.72, 0.75, 10)), whiteStuccoMat);
    pot.position.set(oX + dx, 0.62, oZ + dz);
    const bush = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.15, 1)), tropicalGreenMat);
    bush.scale.set(1.2, 0.85, 1.2);
    bush.position.set(oX + dx, 1.5, oZ + dz);
    const bloom = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55)), orchidMats[idx % 3]);
    bloom.position.set(oX + dx, 2.25, oZ + dz);
    grp.add(pot, bush, bloom);
  });
  registerLight(oX, 6.2, oZ, 0xf9a8d4, 3.0, 32, 1.2, 1.9);

  // =========================================================================
  // 4. JAPANESE GARDEN («САД КАМІННЯ ТА САКУРИ», southwest 58, -558)
  // =========================================================================
  const jX = 58;
  const jZ = -558;
  const zenCircle = new THREE.Mesh(track(new THREE.CylinderGeometry(16, 16.4, 0.14, 28)), zenGravelMat);
  zenCircle.position.set(jX - 8, 0.07, jZ - 14);
  const koiPond = new THREE.Mesh(track(new THREE.CylinderGeometry(15.5, 15.5, 0.16, 26)), koiIceMat);
  koiPond.position.set(jX, 0.08, jZ);
  grp.add(zenCircle, koiPond);

  // Curved Red Arched Wooden Bridge across the Koi Pond
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const bx = jX - 16 + t * 32;
    const by = 0.25 + Math.sin(t * Math.PI) * 2.1;
    const plank = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.3, 3.4)), toriiRedMat);
    plank.position.set(bx, by, jZ);
    plank.rotation.z = Math.cos(t * Math.PI) * 0.2;
    const railL = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 0.9, 0.2)), toriiRedMat);
    railL.position.set(bx, by + 0.55, jZ + 1.55);
    const railR = railL.clone();
    railR.position.z = jZ - 1.55;
    grp.add(plank, railL, railR);
  }

  // Iconic Red Torii Gate at the Japanese Garden entrance
  const tX = 76;
  const tZ = -552;
  const toriiL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 7.6, 8)), toriiRedMat);
  toriiL.position.set(tX, 3.8, tZ - 3.6);
  const toriiR = toriiL.clone();
  toriiR.position.z = tZ + 3.6;
  const toriiTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.72, 10.6)), toriiRedMat);
  toriiTop.position.set(tX, 7.6, tZ);
  const toriiMid = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.48, 8.8)), toriiRedMat);
  toriiMid.position.set(tX, 6.2, tZ);
  const toriiCap = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.25, 11.2)), mats.darkIronMat);
  toriiCap.position.set(tX, 8.05, tZ);
  grp.add(toriiL, toriiR, toriiTop, toriiMid, toriiCap);

  // Japanese Stone Lanterns (Toro) + Zen Boulders + Winter Sakura Trees
  const addStoneLantern = (lx: number, lz: number) => {
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.6, 1.3, 6)), stoneLanternMat);
    base.position.set(lx, 0.65, lz);
    const core = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 0.55)), glowAmberMat);
    core.position.set(lx, 1.55, lz);
    const cap = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 0.55, 6)), stoneLanternMat);
    cap.position.set(lx, 2.05, lz);
    grp.add(base, core, cap);
  };
  addStoneLantern(70, -546);
  addStoneLantern(70, -558);
  addStoneLantern(44, -544);
  addStoneLantern(46, -572);

  [[38, -568, 1.8], [46, -582, 1.3], [64, -580, 1.5], [32, -556, 1.2]].forEach(([rx, rz, sc]) => {
    const boulder = new THREE.Mesh(track(new THREE.DodecahedronGeometry(sc, 0)), rockMat);
    boulder.scale.set(1.3, 0.72, 1.1);
    boulder.position.set(rx, sc * 0.35, rz);
    grp.add(boulder);
  });

  // Pink Winter Sakura Trees around the Japanese Garden
  [[42, -542], [52, -536], [68, -574], [36, -546], [56, -582], [74, -568]].forEach(([sx, sz], i) => {
    const sc = 0.95 + (i % 3) * 0.14;
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22 * sc, 0.34 * sc, 3.6 * sc, 7)), mats.trunkMat);
    trunk.position.set(sx, 1.8 * sc, sz);
    trunk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
    const crown1 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(2.1 * sc, 1)), sakuraPinkMat);
    crown1.scale.set(1.25, 0.72, 1.2);
    crown1.position.set(sx, 4.0 * sc, sz);
    const crown2 = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.4 * sc, 1)), sakuraPinkMat);
    crown2.position.set(sx + 1.1 * sc, 3.5 * sc, sz + 0.5 * sc);
    grp.add(trunk, crown1, crown2);
  });
  registerLight(58, 4.5, -558, 0xf472b6, 2.8, 34, 1.2, 0.7);

  // =========================================================================
  // 5. VYDUBYCHI MONASTERY SCENIC OVERLOOK & GOLDEN-DOMED CHAPEL (164, -558)
  // =========================================================================
  const mX = 164;
  const mZ = -558;
  const mMound = new THREE.Mesh(track(new THREE.CylinderGeometry(20, 25, 2.2, 20)), mats.snowMat);
  mMound.position.set(mX, 1.1, mZ);
  const mDeck = new THREE.Mesh(track(new THREE.CylinderGeometry(18, 18.5, 0.3, 20)), mats.marbleFloorMat);
  mDeck.position.set(mX, 2.25, mZ);
  const mBody = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 8.8, 11.5)), whiteStuccoMat);
  mBody.position.set(mX, 6.7, mZ);
  const mDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(2.8, 3.0, 3.8, 12)), whiteStuccoMat);
  mDrum.position.set(mX, 12.6, mZ);
  const mDome = new THREE.Mesh(track(new THREE.SphereGeometry(3.0, 14, 12)), mats.goldMat);
  mDome.position.set(mX, 15.2, mZ);
  const mCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 2.4, 0.24)), mats.goldMat);
  mCross.position.set(mX, 19.2, mZ);
  grp.add(mMound, mDeck, mBody, mDrum, mDome, mCross);
  [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]].forEach(([dx, dz]) => {
    const mini = new THREE.Mesh(track(new THREE.SphereGeometry(1.35, 10, 8)), mats.goldMat);
    mini.position.set(mX + dx, 12.0, mZ + dz);
    grp.add(mini);
  });
  colliders.push({ minX: mX - 6.0, maxX: mX + 6.0, minZ: mZ - 6.0, maxZ: mZ + 6.0 });
  const overlookSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.5, 1.3, 0.28)),
    makeSignMat('ВИДУБИЦЬКИЙ МОНАСТИР', 'Оглядовий майданчик на Дніпро', '#0f172a', '#fde68a', '#f59e0b', 0.56),
  );
  overlookSign.position.set(mX - 16, 4.2, mZ + 12);
  overlookSign.rotation.y = Math.PI * 0.5;
  grp.add(overlookSign);
  registerLight(mX, 14.5, mZ, 0xfef08a, 3.2, 36, 1.2, 1.4);

  // =========================================================================
  // 6. CENTRAL SCULPTURE PLAZA, PERGOLAS, GAZEBOS, SHOPS & VARIED TREES
  // =========================================================================
  // Rotating kinetic golden lotus sculpture in the center of the star plaza (104, -536)
  const lotusBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.8, 4.4, 1.1, 16)), mats.graniteMat);
  lotusBase.position.set(104, 0.65, -536);
  const lotusSculp = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.15)), mats.goldMat);
    petal.scale.set(0.7, 1.9, 0.45);
    petal.position.set(Math.cos(ang) * 1.4, 2.2, Math.sin(ang) * 1.4);
    petal.rotation.y = -ang;
    petal.rotation.z = 0.45;
    lotusSculp.add(petal);
  }
  const lotusCore = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 12, 10)), glowAmberMat);
  lotusCore.position.set(104 - 104, 2.7, 0);
  lotusSculp.add(lotusCore);
  lotusSculp.position.set(104, 0.8, -536);
  grp.add(lotusBase, lotusSculp);
  registerLight(104, 5.2, -536, 0xfde68a, 3.4, 34, 1.2, 0.5);

  // Illuminated Rose & Lilac Pergola Arches along the main south promenade
  [-502, -514, -568, -580].forEach((pz) => {
    const pL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.2, 0.45)), mats.warmWoodMat);
    pL.position.set(97.5, 2.1, pz);
    const pR = pL.clone();
    pR.position.x = 110.5;
    const pTop = new THREE.Mesh(track(new THREE.BoxGeometry(14.2, 0.35, 1.2)), mats.warmWoodMat);
    pTop.position.set(104, 4.2, pz);
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, 0.14, 0.25)), glowAmberMat);
    strip.position.set(104, 3.98, pz);
    grp.add(pL, pR, pTop, strip);
  });

  // 4 Scenic Gazebos in corners/terraces
  addGazebo(36, 0, -432, 3.4);
  addGazebo(182, 0, -432, 3.4);
  addGazebo(104, 0, -592, 4.0);
  addGazebo(128, 0, -562, 3.0);

  // Flower Shop (keeps original botanical_flowers shopZone & handle!)
  const flowerShopPos = { x: 104, z: -434 };
  const fStall = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 1.35, 2.5)), mats.warmWoodMat);
  fStall.position.set(flowerShopPos.x, 0.68, flowerShopPos.z);
  const fCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.32, 3.2)), tropicalGreenMat);
  fCanopy.position.set(flowerShopPos.x, 3.5, flowerShopPos.z);
  grp.add(fStall, fCanopy);
  shopZones.push({
    x: flowerShopPos.x,
    y: 0,
    z: flowerShopPos.z + 2.6,
    radius: 4.5,
    info: {
      shopId: 'botanical_flowers',
      title: 'Ботсад Гришко · Сервіс квітів',
      cashierName: 'Флорист Олена',
      items: [
        { id: 'fl_roses', name: 'Букет червоних троянд для Насті', price: 180, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'fl_tulips', name: 'Зимові тюльпани (Оранжерея)', price: 150, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'fl_orchid', name: 'Королівська орхідея (подарунок)', price: 290, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'fl_tea', name: 'Трав’яний чай з м’ятою', price: 65, hpRestore: 28, kind: 'drink' },
      ],
    },
  });

  // Tea & Mulled Wine Pavilion near Central Lotus Plaza
  const teaStall = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.3, 2.2)), mats.warmWoodMat);
  teaStall.position.set(126, 0.65, -514);
  const teaRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 2.0, 4)), toriiRedMat);
  teaRoof.position.set(126, 4.1, -514);
  teaRoof.rotation.y = Math.PI * 0.25;
  grp.add(teaStall, teaRoof);
  shopZones.push({
    x: 126,
    y: 0,
    z: -511.2,
    radius: 4.2,
    info: {
      shopId: 'botanical_tea',
      title: 'Чайний будиночок у Ботсаду',
      cashierName: 'Майстер Тарас',
      items: [
        { id: 'bot_matcha', name: 'Гарячий матча-лате', price: 78, hpRestore: 30, kind: 'drink' },
        { id: 'bot_mulled', name: 'Глінтвейн без алкоголю (кориця)', price: 85, hpRestore: 36, kind: 'drink' },
        { id: 'bot_honey', name: 'Медовик домашній', price: 90, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // Benches & Warm Lamp Posts across alleys
  [-422, -448, -496, -522, -554, -584].forEach((lz) => {
    addLamp(95.5, 0, lz, 26);
    addLamp(112.5, 0, lz, 26);
    addBench(93.5, 0, lz + 4, Math.PI * 0.5);
    addBench(114.5, 0, lz + 4, -Math.PI * 0.5);
  });
  [36, 74, 134, 174].forEach((lx) => {
    addLamp(lx, 0, -475, 24);
    addLamp(lx, 0, -546, 24);
  });

  // Large varied grove via InstancedMesh (72 pines + 28 silver birches for crisp FPS!)
  const pineCoords: Array<[number, number, number]> = [];
  const birchCoords: Array<[number, number, number]> = [];
  let seed = 108;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 120; i++) {
    const tx = minX + 6 + rand() * (w - 12);
    const tz = minZ + 6 + rand() * (d - 12);
    // Keep clear of main alleys, domes, Japanese garden, monastery mound, and plaza
    if (Math.abs(tx - 104) < 12) continue;
    if (Math.abs(tz + 482) < 9 || Math.abs(tz + 552) < 9) continue;
    if (Math.hypot(tx - pX, tz - pZ) < pR + 4.5) continue;
    if (Math.hypot(tx - cX, tz - cZ) < cR + 4.5) continue;
    if (Math.hypot(tx - oX, tz - oZ) < oR + 4.5) continue;
    if (Math.hypot(tx - jX, tz - jZ) < 22) continue;
    if (Math.hypot(tx - mX, tz - mZ) < 24) continue;
    if (Math.hypot(tx - 104, tz + 536) < 20) continue;
    if (tx > 84 && tx < 124 && tz > -438 && tz < -404) continue;
    const sc = 0.85 + rand() * 0.55;
    if (i % 3 === 0 && birchCoords.length < 28) birchCoords.push([tx, tz, sc]);
    else if (pineCoords.length < 72) pineCoords.push([tx, tz, sc]);
  }

  // Hero pines at entrance & corners
  addPine(86, 0, -418, 1.3);
  addPine(122, 0, -418, 1.3);
  addPine(28, 0, -416, 1.35);
  addPine(192, 0, -416, 1.35);

  if (pineCoords.length > 0) {
    const pTrunk = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(0.24, 0.36, 2.2, 6)), mats.trunkMat, pineCoords.length);
    const pCone1 = new THREE.InstancedMesh(track(new THREE.ConeGeometry(1.75, 3.2, 7)), mats.pineGreenMat, pineCoords.length);
    const pCone2 = new THREE.InstancedMesh(track(new THREE.ConeGeometry(1.25, 2.6, 7)), mats.snowMat, pineCoords.length);
    pineCoords.forEach(([tx, tz, sc], i) => {
      _dummy.position.set(tx, 1.1 * sc, tz);
      _dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      _dummy.scale.set(sc, sc, sc);
      _dummy.updateMatrix();
      pTrunk.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(tx, 2.9 * sc, tz);
      _dummy.updateMatrix();
      pCone1.setMatrixAt(i, _dummy.matrix);
      _color.setHSL(0.38 + rand() * 0.05, 0.45, 0.25 + rand() * 0.08);
      pCone1.setColorAt(i, _color);
      _dummy.position.set(tx, 4.4 * sc, tz);
      _dummy.updateMatrix();
      pCone2.setMatrixAt(i, _dummy.matrix);
    });
    pTrunk.computeBoundingSphere();
    pCone1.computeBoundingSphere();
    pCone2.computeBoundingSphere();
    if (pCone1.instanceColor) pCone1.instanceColor.needsUpdate = true;
    grp.add(pTrunk, pCone1, pCone2);
  }

  if (birchCoords.length > 0) {
    const bTrunk = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(0.18, 0.26, 5.2, 6)), birchBarkMat, birchCoords.length);
    const bCrown = new THREE.InstancedMesh(track(new THREE.DodecahedronGeometry(1.5, 0)), orchidMatC, birchCoords.length);
    birchCoords.forEach(([tx, tz, sc], i) => {
      _dummy.position.set(tx, 2.6 * sc, tz);
      _dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      _dummy.scale.set(sc, sc, sc);
      _dummy.updateMatrix();
      bTrunk.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(tx, 5.5 * sc, tz);
      _dummy.scale.set(sc * 1.1, sc * 0.9, sc * 1.1);
      _dummy.updateMatrix();
      bCrown.setMatrixAt(i, _dummy.matrix);
      _color.setHSL(0.1 + rand() * 0.06, 0.55, 0.62 + rand() * 0.14);
      bCrown.setColorAt(i, _color);
    });
    bTrunk.computeBoundingSphere();
    bCrown.computeBoundingSphere();
    if (bCrown.instanceColor) bCrown.instanceColor.needsUpdate = true;
    grp.add(bTrunk, bCrown);
  }

  return {
    flowerShopPos,
    update: (dt, elapsedSec) => {
      lotusSculp.rotation.y += dt * 0.35;
      lotusCore.scale.setScalar(0.95 + Math.sin(elapsedSec * 2.5) * 0.08);
    },
  };
}
