import * as THREE from 'three';
import type { ShopItem } from '../types/scene';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';

export interface MegaPlaces3Params {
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
  makeSignMat: (
    title: string,
    subtitle: string,
    bg: string,
    fg: string,
    accent: string,
    scale?: number,
  ) => THREE.MeshStandardMaterial;
}

export interface MegaPlaces3Handle {
  update: (elapsedSec: number) => void;
}

export function buildKyivMegaPlaces3(params: MegaPlaces3Params): MegaPlaces3Handle {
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
    makeSignMat,
  } = params;

  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const whiteStucco = makeMat({ map: textures.stuccoWhite, color: 0xf4f1ea, roughness: 0.78 });
  const thatchMat = makeMat({ map: textures.woodTimber, color: 0xc29b61, roughness: 0.94 });
  const greenCupolaMat = makeMat({ map: textures.copperPatina, color: 0x2f855a, roughness: 0.48, metalness: 0.25 });
  const concreteMat = makeMat({ map: textures.concretePanel, bumpMap: textures.concreteBump, bumpScale: 0.06, color: 0xd1d5db, roughness: 0.85 });
  const darkGalleryMat = makeMat({ map: textures.steelTruss, color: 0x111827, roughness: 0.35, metalness: 0.72 });
  const plazaOffsetMat = makeMat({ map: textures.cobblestoneSnow, bumpMap: textures.cobbleBump, bumpScale: 0.04, color: 0xd6d3d1, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const iceLakeMat = makeMat({ map: textures.koiIceWater, color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.22, roughness: 0.14, metalness: 0.28 });
  const neonPink = makeMat({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 2.0, roughness: 0.2 });
  const neonCyan = makeMat({ color: 0x7dd3fc, emissive: 0x06b6d4, emissiveIntensity: 2.0, roughness: 0.2 });
  const neonGold = makeMat({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.9, roughness: 0.22 });
  const neonViolet = makeMat({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 2.0, roughness: 0.2 });
  const smokeMat = makeMat({ color: 0xe2e8f0, transparent: true, opacity: 0.45, depthWrite: false });

  const windmillBlades: THREE.Group[] = [];
  const holoSculptures: THREE.Object3D[] = [];
  const cabinSmoke: Array<{ m: THREE.Mesh; bx: number; bz: number; by: number; phase: number }> = [];
  const animatedFlames: Array<{ m: THREE.Mesh; baseScaleY: number; phase: number }> = [];
  const holoSkaters: Array<{ g: THREE.Group; cx: number; cz: number; rx: number; rz: number; speed: number; phase: number }> = [];

  // =========================================================================
  // 1. ПИРОГІВ — OPEN-AIR MUSEUM (center: -238, -665, y=0.14)
  //    3 spinning wooden windmills, wooden church, 4 cottages & varenyky fair!
  // =========================================================================
  const pgX = -238;
  const pgZ = -665;
  const pgGround = new THREE.Mesh(track(new THREE.BoxGeometry(118, 0.8, 108)), mats.snowMat);
  pgGround.position.set(pgX, -0.32, pgZ);
  pgGround.receiveShadow = true;
  const pgPath = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.16, 10)), plazaOffsetMat);
  pgPath.position.set(pgX + 10, 0.08, pgZ + 12);
  // Connector walkway east toward Ocean Plaza boulevard (-126, -655)
  const pgLink = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.16, 8.5)), plazaOffsetMat);
  pgLink.position.set(-158, 0.08, -655);
  grp.add(pgGround, pgPath, pgLink);

  // 3 Iconic Spinning Wooden Windmills!
  [[-32, -24, 1.1], [-10, -34, 1.25], [16, -28, 1.0]].forEach(([ox, oz, sc], idx) => {
    const mx = pgX + ox;
    const mz = pgZ + oz;
    const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(1.4 * sc, 2.7 * sc, 9.5 * sc, 8)), mats.warmWoodMat);
    tower.position.set(mx, 4.75 * sc, mz);
    tower.castShadow = true;
    const cap = new THREE.Mesh(track(new THREE.ConeGeometry(2.1 * sc, 2.4 * sc, 8)), thatchMat);
    cap.position.set(mx, 10.6 * sc, mz);
    const bladeGrp = new THREE.Group();
    bladeGrp.position.set(mx, 7.6 * sc, mz + 1.8 * sc);
    for (let b = 0; b < 4; b++) {
      const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.32 * sc, 5.4 * sc, 0.14 * sc)), mats.warmWoodMat);
      arm.position.y = 2.7 * sc;
      const sail = new THREE.Mesh(track(new THREE.BoxGeometry(1.1 * sc, 3.8 * sc, 0.06 * sc)), whiteStucco);
      sail.position.set(0.55 * sc, 3.2 * sc, 0.06 * sc);
      const bPivot = new THREE.Group();
      bPivot.rotation.z = b * Math.PI * 0.5 + idx * 0.4;
      bPivot.add(arm, sail);
      bladeGrp.add(bPivot);
    }
    grp.add(tower, cap, bladeGrp);
    windmillBlades.push(bladeGrp);
    colliders.push({ minX: mx - 2.4, maxX: mx + 2.4, minZ: mz - 2.4, maxZ: mz + 2.4 });
  });

  // Traditional Wooden Church with Golden Dome
  const chX = pgX + 34;
  const chZ = pgZ - 14;
  const chBody = new THREE.Mesh(track(new THREE.BoxGeometry(10, 7.2, 12)), mats.warmWoodMat);
  chBody.position.set(chX, 3.6, chZ);
  const chTier = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 4.6, 3.8, 8)), mats.warmWoodMat);
  chTier.position.set(chX, 9.0, chZ);
  const chDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.6, 12, 10)), mats.goldMat);
  chDome.position.set(chX, 11.8, chZ);
  const chCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 2.2, 0.2)), mats.goldMat);
  chCross.position.set(chX, 15.0, chZ);
  grp.add(chBody, chTier, chDome, chCross);
  colliders.push({ minX: chX - 5.2, maxX: chX + 5.2, minZ: chZ - 6.2, maxZ: chZ + 6.2 });

  // 4 Painted Ukrainian Хати (thatched-roof winter cottages)
  [[-36, 14, 0], [-12, 26, Math.PI], [12, 28, Math.PI], [34, 22, -Math.PI * 0.5]].forEach(([ox, oz, ry]) => {
    const cg = new THREE.Group();
    cg.position.set(pgX + ox, 0.08, pgZ + oz);
    cg.rotation.y = ry;
    const walls = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 3.6, 6.2)), whiteStucco);
    walls.position.y = 1.8;
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.3, 6.35)), mats.warmGlassMat);
    win.position.y = 1.9;
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(6.6, 3.2, 4)), thatchMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.scale.set(1.18, 1, 0.9);
    roof.position.y = 5.1;
    const chimney = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 2.0, 0.75)), whiteStucco);
    chimney.position.set(1.8, 5.2, -0.8);
    cg.add(walls, win, roof, chimney);
    grp.add(cg);
    const sm = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 7, 6)), smokeMat);
    grp.add(sm);
    cabinSmoke.push({ m: sm, bx: pgX + ox + 1.8, bz: pgZ + oz - 0.8, by: 6.4, phase: ox * 0.1 });
  });

  // Pirogovo Sign & Varenyky Fair Stall Shop!
  const pgSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.6, 1.6, 0.32)),
    makeSignMat('МУЗЕЙ «ПИРОГІВ»', 'Вітряки · Хати · Ярмарок вареників', '#451a03', '#fef3c7', '#f59e0b', 0.65),
  );
  pgSign.position.set(pgX + 26, 4.4, pgZ + 12);
  grp.add(pgSign);
  const pgStall = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 3.2, 4.2)), mats.warmWoodMat);
  pgStall.position.set(pgX + 2, 1.6, pgZ + 2);
  grp.add(pgStall);
  shopZones.push({
    x: pgX + 2,
    y: 0.14,
    z: pgZ + 7.2,
    radius: 5.5,
    info: {
      shopId: 'pirogovo_fair',
      title: 'Ярмарок у Пирогові · Варенична',
      cashierName: 'Господиня Ганна',
      items: [
        { id: 'pg_varen', name: 'Вареники з вишнею та сметаною', price: 110, hpRestore: 48, kind: 'food' },
        { id: 'pg_uzvar', name: 'Гарячий узвар із сухофруктів', price: 60, hpRestore: 32, kind: 'drink' },
        { id: 'pg_borsch', name: 'Український борщ у хлібі', price: 140, hpRestore: 58, kind: 'food' },
      ],
    },
  });
  for (let i = -3; i <= 3; i++) {
    addPine(pgX + i * 16, 0.08, pgZ - 46, 1.25 + (Math.abs(i) % 2) * 0.25);
    if (i % 2 === 0) addLamp(pgX + i * 14, 0.08, pgZ + 16, 26);
  }
  addBench(pgX - 4, 0.12, pgZ + 16, 0);
  addBench(pgX + 12, 0.12, pgZ + 16, 0);
  registerLight(pgX + 2, 5.2, pgZ + 12, 0xfde68a, 3.4, 40, 1.15, 0.2);

  // =========================================================================
  // 2. БАБИН ЯР & КИРИЛІВСЬКА ЦЕРКВА (center: -302, 368, y=0.14) — UPGRADED!
  //    Memorial stele colonnade, Eternal Flame basin, mirror slab & authentic
  //    5-dome Ukrainian Baroque Kirillivska Church with bell-gate archway!
  // =========================================================================
  const byX = -302;
  const byZ = 368;
  const byGround = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.6, 86)), mats.snowMat);
  byGround.position.set(byX, -0.22, byZ);
  byGround.receiveShadow = true;
  // Wide dark-granite ceremonial avenue + east cross-walk to Kirillivska Church & tram link
  const byAlley = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 0.16, 76)), plazaOffsetMat);
  byAlley.position.set(byX - 18, 0.08, byZ);
  const byCrossPath = new THREE.Mesh(track(new THREE.BoxGeometry(48, 0.15, 7.5)), plazaOffsetMat);
  byCrossPath.position.set(byX + 4, 0.075, byZ + 18);
  const byEastTrail = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.14, 6.2)), plazaOffsetMat);
  byEastTrail.position.set(byX + 35, 0.07, byZ);
  grp.add(byGround, byAlley, byCrossPath, byEastTrail);

  // Colonnade of 8 carved granite memorial steles with subtle warm uplight trim
  [-24, -12, 0, 12].forEach((oz, idx) => {
    [-6.8, 6.8].forEach((ox) => {
      const stele = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 3.6 + (idx % 2) * 0.6, 1.8)), mats.darkIronMat);
      stele.position.set(byX - 18 + ox, 1.8 + (idx % 2) * 0.3, byZ + oz);
      stele.castShadow = true;
      const band = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.16, 1.86)), mats.goldMat);
      band.position.set(byX - 18 + ox, 3.0 + (idx % 2) * 0.6, byZ + oz);
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.25, 2.0)), mats.graniteMat);
      cap.position.set(byX - 18 + ox, 0.18, byZ + oz);
      grp.add(stele, band, cap);
    });
  });

  // Grand Memorial Plaza, Stepped Platform, Bronze Sculpted Arc & Eternal Flame Star Basin
  const memPad = new THREE.Mesh(track(new THREE.CylinderGeometry(11.2, 12.2, 0.48, 24)), mats.graniteMat);
  memPad.position.set(byX - 18, 0.24, byZ - 16);
  const memBase = new THREE.Mesh(track(new THREE.CylinderGeometry(7.2, 8.2, 0.85, 20)), mats.darkIronMat);
  memBase.position.set(byX - 18, 0.65, byZ - 16);
  const memObelisk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 1.65, 17.5, 6)), mats.darkIronMat);
  memObelisk.position.set(byX - 18, 9.6, byZ - 16);
  memObelisk.castShadow = true;
  const memGoldSpire = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.85)), mats.goldMat);
  memGoldSpire.position.set(byX - 18, 18.8, byZ - 16);
  // Twin intersecting memorial bronze arches
  const memArc1 = new THREE.Mesh(track(new THREE.TorusGeometry(5.8, 0.36, 10, 32, Math.PI)), mats.goldMat);
  memArc1.position.set(byX - 18, 1.0, byZ - 16);
  const memArc2 = new THREE.Mesh(track(new THREE.TorusGeometry(4.4, 0.26, 8, 28, Math.PI)), mats.graniteMat);
  memArc2.position.set(byX - 18, 1.0, byZ - 16);
  memArc2.rotation.y = Math.PI * 0.5;
  // Mirror glass reflective slab («Дзеркальна» memorial installation)
  const mirrorMat = makeMat({ color: 0xbae6fd, emissive: 0x0369a1, emissiveIntensity: 0.25, metalness: 0.9, roughness: 0.08 });
  const mirrorWall = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 4.4, 0.28)), mirrorMat);
  mirrorWall.position.set(byX - 18, 2.5, byZ - 24.5);
  const mirrorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 4.8, 0.2)), mats.darkIronMat);
  mirrorFrame.position.set(byX - 18, 2.5, byZ - 24.7);
  // Recessed Eternal Flame Basin
  const flameRim = new THREE.Mesh(track(new THREE.TorusGeometry(1.45, 0.22, 8, 10)), mats.goldMat);
  flameRim.rotation.x = Math.PI * 0.5;
  flameRim.position.set(byX - 18, 0.9, byZ - 9.2);
  const memFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.68, 1.9, 8)), neonGold);
  memFlame.position.set(byX - 18, 1.85, byZ - 9.2);
  grp.add(memPad, memBase, memObelisk, memGoldSpire, memArc1, memArc2, mirrorWall, mirrorFrame, flameRim, memFlame);
  animatedFlames.push({ m: memFlame, baseScaleY: 1.0, phase: 0.2 });
  registerLight(byX - 18, 3.2, byZ - 9.2, 0xfbbf24, 3.8, 34, 1.15, 0.5);
  registerLight(byX - 18, 9.0, byZ - 16, 0x93c5fd, 2.6, 30, 1.2, 0.8);

  // Authentic 5-Dome Ukrainian Baroque Kirillivska Church (XII c. masonry + emerald baroque cupolas!)
  const kcX = byX + 20;
  const kcZ = byZ + 4;
  // Stepped stone plinth & entrance stairs
  const kcPlinth = new THREE.Mesh(track(new THREE.BoxGeometry(20.6, 0.9, 25.0)), mats.graniteMat);
  kcPlinth.position.set(kcX, 0.45, kcZ);
  const kcSteps = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.55, 2.8)), mats.graniteMat);
  kcSteps.position.set(kcX, 0.28, kcZ + 13.6);
  // Cross-in-square plastered whitewashed nave
  const kcBody = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 12.2, 22.0)), whiteStucco);
  kcBody.position.set(kcX, 7.0, kcZ);
  kcBody.castShadow = true;
  // Eastern apse projection (semi-cylindrical sanctuary)
  const kcApse = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 4.6, 9.6, 16)), whiteStucco);
  kcApse.position.set(kcX, 5.7, kcZ - 11.4);
  const kcApseRoof = new THREE.Mesh(track(new THREE.SphereGeometry(4.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5)), greenCupolaMat);
  kcApseRoof.position.set(kcX, 10.5, kcZ - 11.4);
  // Decorative vertical pilasters along walls
  [-8.6, -4.2, 4.2, 8.6].forEach((px) => {
    const pilF = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 12.4, 0.7)), whiteStucco);
    pilF.position.set(kcX + px, 7.1, kcZ + 11.15);
    const pilB = pilF.clone();
    pilB.position.z = kcZ - 11.15;
    grp.add(pilF, pilB);
  });
  // Arched glowing stained-glass windows across facade & sides
  [-5.8, 0, 5.8].forEach((wx) => {
    const winF = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 4.2, 0.36)), mats.warmGlassMat);
    winF.position.set(kcX + wx, 8.2, kcZ + 11.1);
    grp.add(winF);
  });
  [-6.2, 0, 6.2].forEach((wz) => {
    [-9.15, 9.15].forEach((sx) => {
      const winS = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 4.4, 1.6)), mats.warmGlassMat);
      winS.position.set(kcX + sx, 8.0, kcZ + wz);
      grp.add(winS);
    });
  });
  // Emerald sloped roof deck + ornate curved Ukrainian Baroque frontons (gable crowns with gold trim)
  const kcRoofDeck = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 0.9, 23.2)), greenCupolaMat);
  kcRoofDeck.position.set(kcX, 13.4, kcZ);
  [11.0, -11.0].forEach((gz) => {
    const gable = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 8.8, 4.6, 12)), whiteStucco);
    gable.scale.set(1.0, 1.0, 0.22);
    gable.position.set(kcX, 15.6, kcZ + gz);
    const gableTrim = new THREE.Mesh(track(new THREE.TorusGeometry(4.4, 0.22, 8, 20, Math.PI)), mats.goldMat);
    gableTrim.position.set(kcX, 14.0, kcZ + gz + (gz > 0 ? 0.95 : -0.95));
    grp.add(gable, gableTrim);
  });
  // Helper for pear-shaped Ukrainian Baroque emerald cupola with golden lantern & Orthodox cross
  const buildBaroqueDome = (dx: number, dz: number, baseY: number, scale: number) => {
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(3.1 * scale, 3.4 * scale, 5.4 * scale, 14)), whiteStucco);
    drum.position.set(kcX + dx, baseY + 2.7 * scale, kcZ + dz);
    // Drum windows ring
    for (let wi = 0; wi < 4; wi++) {
      const ang = (wi / 4) * Math.PI * 2;
      const dw = new THREE.Mesh(track(new THREE.BoxGeometry(0.65 * scale, 2.2 * scale, 0.3)), mats.warmGlassMat);
      dw.position.set(
        kcX + dx + Math.cos(ang) * 3.15 * scale,
        baseY + 2.7 * scale,
        kcZ + dz + Math.sin(ang) * 3.15 * scale,
      );
      dw.rotation.y = -ang + Math.PI * 0.5;
      grp.add(dw);
    }
    const cupola = new THREE.Mesh(track(new THREE.SphereGeometry(3.6 * scale, 18, 14)), greenCupolaMat);
    cupola.scale.set(1.0, 1.28, 1.0);
    cupola.position.set(kcX + dx, baseY + 6.9 * scale, kcZ + dz);
    const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9 * scale, 1.3 * scale, 1.8 * scale, 10)), mats.goldMat);
    collar.position.set(kcX + dx, baseY + 11.4 * scale, kcZ + dz);
    const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.75 * scale, 10, 8)), mats.goldMat);
    orb.position.set(kcX + dx, baseY + 12.6 * scale, kcZ + dz);
    const crossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.22 * scale, 3.2 * scale, 0.22 * scale)), mats.goldMat);
    crossV.position.set(kcX + dx, baseY + 14.5 * scale, kcZ + dz);
    const crossH = new THREE.Mesh(track(new THREE.BoxGeometry(1.5 * scale, 0.22 * scale, 0.22 * scale)), mats.goldMat);
    crossH.position.set(kcX + dx, baseY + 15.1 * scale, kcZ + dz);
    grp.add(drum, cupola, collar, orb, crossV, crossH);
  };
  // Central grand dome + 4 corner domes (signature 5-dome silhouette!)
  buildBaroqueDome(0, 0, 13.7, 1.15);
  [[-6.2, -7.2], [6.2, -7.2], [-6.2, 7.2], [6.2, 7.2]].forEach(([dx, dz]) => buildBaroqueDome(dx, dz, 13.6, 0.56));

  // Recessed grand oak portal doorway with white arched columns
  const kcDoor = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 5.4, 0.48)), mats.warmWoodMat);
  kcDoor.position.set(kcX, 3.55, kcZ + 11.15);
  const kcPortalArch = new THREE.Mesh(track(new THREE.TorusGeometry(2.35, 0.34, 8, 20, Math.PI)), mats.goldMat);
  kcPortalArch.position.set(kcX, 5.8, kcZ + 11.45);
  [-2.5, 2.5].forEach((cx) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 5.6, 10)), whiteStucco);
    col.position.set(kcX + cx, 3.5, kcZ + 11.65);
    grp.add(col);
  });
  // Historic whitewashed bell-gate archway south of the church
  const gatePillarW = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 6.2, 2.4)), whiteStucco);
  gatePillarW.position.set(kcX - 4.2, 3.1, kcZ + 22.0);
  const gatePillarE = gatePillarW.clone();
  gatePillarE.position.x = kcX + 4.2;
  const gateTop = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 1.8, 2.8)), greenCupolaMat);
  gateTop.position.set(kcX, 6.8, kcZ + 22.0);
  const gateCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 2.0, 0.2)), mats.goldMat);
  gateCross.position.set(kcX, 8.7, kcZ + 22.0);
  const bySign = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 1.5, 0.3)),
    makeSignMat('БАБИН ЯР · КИРИЛІВСЬКА ЦЕРКВА', 'Меморіал · Храм XII ст. (5 бань)', '#0f172a', '#fef3c7', '#34d399', 0.65),
  );
  bySign.position.set(byX - 2, 4.2, byZ + 33);
  grp.add(kcPlinth, kcSteps, kcBody, kcApse, kcApseRoof, kcRoofDeck, kcDoor, kcPortalArch, gatePillarW, gatePillarE, gateTop, gateCross, bySign);
  registerLight(kcX, 9.5, kcZ + 15.5, 0xfef3c7, 4.2, 42, 1.15, 0.1);
  registerLight(kcX, 20.5, kcZ, 0x6ee7b7, 2.6, 36, 1.2, 0.4);
  colliders.push(
    { minX: kcX - 9.4, maxX: kcX + 9.4, minZ: kcZ - 11.4, maxZ: kcZ + 11.4 },
    { minX: byX - 21.5, maxX: byX - 14.5, minZ: byZ - 19.5, maxZ: byZ - 12.5 },
  );
  [-28, -10, 8, 26].forEach((oz) => {
    addLamp(byX - 11.5, 0.08, byZ + oz, 28);
    addLamp(byX - 24.5, 0.08, byZ + oz, 28);
    addPine(byX - 36, 0.08, byZ + oz, 1.25 + (Math.abs(oz) % 2) * 0.25);
    addPine(byX + 38, 0.08, byZ + oz, 1.3);
  });
  addBench(byX - 10.5, 0.1, byZ + 2, -Math.PI * 0.5);
  addBench(byX - 25.5, 0.1, byZ + 2, Math.PI * 0.5);
  addBench(kcX - 11.5, 0.1, kcZ + 16, 0);
  addBench(kcX + 11.5, 0.1, kcZ + 16, 0);

  // =========================================================================
  // 3. ГОЛОСІЇВСЬКИЙ ЛІС / ПАРК (center: 48, -695) — SUPER PACKED!
  //    2 frozen lakes, arched bridges, skating clearing + ice sculptures,
  //    sled/tubing hill, wooden watchtower, neon photo frame, campfire lounge,
  //    upgraded Колиба cabin with veranda & firewood, animated skaters!
  // =========================================================================
  const glX = 48;
  const glZ = -695;
  const glGround = new THREE.Mesh(track(new THREE.BoxGeometry(152, 0.6, 138)), mats.snowMat);
  glGround.position.set(glX, -0.22, glZ);
  glGround.receiveShadow = true;
  // Wide snowy trail connecting west straight to Ocean Plaza Boulevard (-53, -640)
  const glLink = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.16, 10)), plazaOffsetMat);
  glLink.position.set(-18, 0.08, -660);
  // Two frozen glistening lakes + wooden arched footbridge with railings!
  const lake1 = new THREE.Mesh(track(new THREE.CylinderGeometry(19, 20, 0.18, 24)), iceLakeMat);
  lake1.scale.set(1.28, 1, 0.88);
  lake1.position.set(glX - 20, 0.09, glZ + 12);
  const lake2 = new THREE.Mesh(track(new THREE.CylinderGeometry(15, 16, 0.18, 20)), iceLakeMat);
  lake2.position.set(glX + 28, 0.09, glZ - 14);
  const lakeBridge = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.28, 4.4)), mats.warmWoodMat);
  lakeBridge.position.set(glX + 4, 0.42, glZ - 2);
  lakeBridge.rotation.y = -0.45;
  [-1.95, 1.95].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.14, 0.14)), neonGold);
    rail.position.set(glX + 4 + Math.sin(0.45) * rz, 1.25, glZ - 2 + Math.cos(0.45) * rz);
    rail.rotation.y = -0.45;
    grp.add(rail);
  });
  // Winding illuminated wooden eco-boardwalk south of lake1 toward Колиба
  const ecoDeck = new THREE.Mesh(track(new THREE.BoxGeometry(44, 0.18, 4.0)), mats.warmWoodMat);
  ecoDeck.position.set(glX - 10, 0.14, glZ + 33);
  grp.add(glGround, glLink, lake1, lake2, lakeBridge, ecoDeck);

  // Festive Ice Sculpture Garden on Lake 1 + overhead string light posts!
  const iceHeartArch = new THREE.Mesh(track(new THREE.TorusGeometry(2.8, 0.24, 10, 26, Math.PI)), neonCyan);
  iceHeartArch.position.set(glX - 20, 0.2, glZ + 12);
  const iceCrystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.4)), neonPink);
  iceCrystal.position.set(glX - 30, 1.6, glZ + 10);
  const iceCrystal2 = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.1)), neonCyan);
  iceCrystal2.position.set(glX - 10, 1.3, glZ + 15);
  grp.add(iceHeartArch, iceCrystal, iceCrystal2);
  holoSculptures.push(iceCrystal, iceCrystal2);
  registerLight(glX - 20, 3.2, glZ + 12, 0x38bdf8, 3.4, 34, 1.15, 0.2);

  // Two Animated Forest Ice-Skaters gliding on Lake 1!
  [0xef4444, 0x38bdf8].forEach((col, i) => {
    const sg = new THREE.Group();
    const coat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 1.25, 8)), makeMat({ color: col, roughness: 0.6 }));
    coat.position.y = 0.85;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 6)), whiteStucco);
    head.position.y = 1.62;
    const scarf = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.14, 0.45)), neonGold);
    scarf.position.y = 1.42;
    sg.add(coat, head, scarf);
    grp.add(sg);
    holoSkaters.push({
      g: sg,
      cx: glX - 20,
      cz: glZ + 12,
      rx: 10.5 - i * 3.0,
      rz: 7.2 - i * 1.8,
      speed: 0.45 + i * 0.16,
      phase: i * Math.PI,
    });
  });

  // Snowy Tubing / Sled Hill with colorful slalom flags & finish arch! (glX - 40, glZ - 32)
  const hillX = glX - 40;
  const hillZ = glZ - 30;
  const sledRamp = new THREE.Mesh(track(new THREE.BoxGeometry(16, 4.4, 28)), mats.snowMat);
  sledRamp.position.set(hillX, 1.5, hillZ - 2);
  sledRamp.rotation.x = 0.22;
  sledRamp.receiveShadow = true;
  const sledArch = new THREE.Mesh(track(new THREE.TorusGeometry(6.8, 0.28, 8, 24, Math.PI)), neonPink);
  sledArch.position.set(hillX, 0.2, hillZ + 11.5);
  const sledSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.6, 1.1, 0.22)),
    makeSignMat('ТЮБІНГ-ГІРКА', 'Санки & Сноутюби · Голосіїв', '#4a044e', '#fef3c7', '#f472b6', 0.65),
  );
  sledSign.position.set(hillX, 7.6, hillZ + 11.5);
  grp.add(sledRamp, sledArch, sledSign);
  [-8, -2, 4].forEach((fz, fi) => {
    const flagCol = fi % 2 === 0 ? neonPink : neonCyan;
    [-6.2, 6.2].forEach((fx) => {
      const fp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 5)), mats.darkIronMat);
      fp.position.set(hillX + fx, 1.2 + (4 - fz) * 0.18, hillZ + fz);
      const fl = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.5, 0.06)), flagCol);
      fl.position.set(hillX + fx + (fx < 0 ? 0.45 : -0.45), 2.1 + (4 - fz) * 0.18, hillZ + fz);
      grp.add(fp, fl);
    });
  });

  // Wooden Forest Observation Watchtower overlooking both lakes & pines! (glX + 46, glZ + 18)
  const twX = glX + 44;
  const twZ = glZ + 18;
  [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 12.2, 6)), mats.warmWoodMat);
    post.position.set(twX + px, 6.1, twZ + pz);
    grp.add(post);
  });
  const twDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 0.36, 6.2)), mats.warmWoodMat);
  twDeck.position.set(twX, 8.8, twZ);
  const twRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.2, 3.0, 4)), thatchMat);
  twRoof.rotation.y = Math.PI * 0.25;
  twRoof.position.set(twX, 13.6, twZ);
  const twGlow = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 8, 6)), neonGold);
  twGlow.position.set(twX, 10.6, twZ);
  grp.add(twDeck, twRoof, twGlow);
  registerLight(twX, 10.6, twZ, 0xfde68a, 3.2, 32, 1.2, 0.4);
  colliders.push({ minX: twX - 2.6, maxX: twX + 2.6, minZ: twZ - 2.6, maxZ: twZ + 2.6 });

  // Neon «♥ ГОЛОСІЇВ ♥» Photo Zone Arch + Twin Swing Frame! (glX + 24, glZ + 38)
  const phArch = new THREE.Mesh(track(new THREE.TorusGeometry(4.0, 0.22, 8, 24, Math.PI)), neonCyan);
  phArch.position.set(glX - 24, 0.2, glZ + 38);
  const phSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 1.15, 0.24)),
    makeSignMat('♥ ГОЛОСІЇВ ЛІС ♥', 'Фотозона · Казка зими', '#064e3b', '#ecfdf5', '#34d399', 0.65),
  );
  phSign.position.set(glX - 24, 4.9, glZ + 38);
  grp.add(phArch, phSign);
  // Rustic Wooden Swing Pergola
  const swX = glX + 30;
  const swZ = glZ + 34;
  [-2.6, 2.6].forEach((ox) => {
    const sp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 4.2, 6)), mats.warmWoodMat);
    sp.position.set(swX + ox, 2.1, swZ);
    grp.add(sp);
  });
  const swBeam = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.24, 0.24)), mats.warmWoodMat);
  swBeam.position.set(swX, 4.1, swZ);
  const swSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.14, 0.68)), neonGold);
  swSeat.position.set(swX, 0.95, swZ);
  grp.add(swBeam, swSeat);

  // Cozy Campfire Lounge Circle with log benches & crackling animated flame! (glX - 8, glZ + 44)
  const cfX = glX - 8;
  const cfZ = glZ + 44;
  const cfRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.35, 0.25, 8, 14)), mats.graniteMat);
  cfRing.rotation.x = Math.PI * 0.5;
  cfRing.position.set(cfX, 0.16, cfZ);
  const cfFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.75, 1.65, 8)), neonGold);
  cfFlame.position.set(cfX, 0.9, cfZ);
  grp.add(cfRing, cfFlame);
  animatedFlames.push({ m: cfFlame, baseScaleY: 1.0, phase: 1.5 });
  registerLight(cfX, 1.8, cfZ, 0xfb923c, 3.6, 24, 1.2, 0.3);
  [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5].forEach((a) => {
    addBench(cfX + Math.cos(a) * 3.8, 0.1, cfZ + Math.sin(a) * 3.8, -a + Math.PI * 0.5);
  });

  // Dense winter evergreen pine forest encircling the entire park!
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const r = 46 + (i % 3) * 9;
    const px = glX + Math.cos(a) * r * 1.15;
    const pz = glZ + Math.sin(a) * r * 0.95;
    addPine(px, 0.08, pz, 1.3 + (i % 4) * 0.28);
  }

  // Upgraded Wooden Forest Колиба (Cabin Café) with veranda, stacked firewood & warm chimney smoke!
  const klX = glX + 8;
  const klZ = glZ + 38;
  const klVeranda = new THREE.Mesh(track(new THREE.BoxGeometry(14.5, 0.35, 12.2)), mats.warmWoodMat);
  klVeranda.position.set(klX, 0.18, klZ - 1.2);
  const klBody = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 4.8, 8.6)), mats.warmWoodMat);
  klBody.position.set(klX, 2.55, klZ);
  const klWin = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 2.1, 8.8)), mats.warmGlassMat);
  klWin.position.set(klX, 2.45, klZ);
  const klRoof = new THREE.Mesh(track(new THREE.ConeGeometry(9.6, 3.8, 4)), thatchMat);
  klRoof.rotation.y = Math.PI * 0.25;
  klRoof.scale.set(1.2, 1, 0.95);
  klRoof.position.set(klX, 6.6, klZ);
  const klChimney = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 2.4, 0.95)), mats.graniteMat);
  klChimney.position.set(klX + 2.4, 6.8, klZ);
  // Stacked firewood pile beside cabin
  for (let r = 0; r < 3; r++) {
    const log = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 7)), thatchMat);
    log.rotation.z = Math.PI * 0.5;
    log.position.set(klX + 6.8, 0.55 + r * 0.42, klZ + 1.2);
    grp.add(log);
  }
  const glSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.6, 1.55, 0.3)),
    makeSignMat('ГОЛОСІЇВСЬКИЙ ЛІС', 'Озера · Тюбінг · Колиба · Вежа', '#064e3b', '#ecfdf5', '#34d399', 0.65),
  );
  glSign.position.set(klX, 5.1, klZ - 4.8);
  grp.add(klVeranda, klBody, klWin, klRoof, klChimney, glSign);
  const klSmoke = new THREE.Mesh(track(new THREE.SphereGeometry(0.6, 7, 6)), smokeMat);
  grp.add(klSmoke);
  cabinSmoke.push({ m: klSmoke, bx: klX + 2.4, bz: klZ, by: 7.9, phase: 2.1 });
  registerLight(klX, 3.8, klZ - 6, 0xfdba74, 3.8, 38, 1.15, 0.3);
  addLamp(glX - 24, 0.08, glZ + 32, 26);
  addLamp(glX + 24, 0.08, glZ + 22, 26);
  addLamp(glX + 4, 0.08, glZ + 12, 26);
  addBench(glX - 8, 0.1, glZ + 30, 0);
  shopZones.push({
    x: klX,
    y: 0.1,
    z: klZ - 6.8,
    radius: 5.5,
    info: {
      shopId: 'holosiiv_kolyba',
      title: 'Голосіївська Колиба у лісі',
      cashierName: 'Лісник Остап',
      items: [
        { id: 'hl_banosh', name: 'Карпатський банош з бринзою', price: 145, hpRestore: 56, kind: 'food' },
        { id: 'hl_tea', name: 'Хвойний чай з медом та імбиром', price: 65, hpRestore: 38, kind: 'drink' },
        { id: 'hl_mulled', name: 'Лісовий глінтвейн з ягодами', price: 95, hpRestore: 42, kind: 'drink' },
        { id: 'hl_varen', name: 'Домашні вареники з грибами', price: 120, hpRestore: 50, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 4. ПІНЧУК АРТ ЦЕНТР (center: 10, -278, east of Bessarabsky Market — open neon gallery!)
  // =========================================================================
  const paX = 10;
  const paZ = -278;
  const paFloor = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.24, 16)), mats.marbleFloorMat);
  paFloor.position.set(paX, 0.12, paZ);
  paFloor.receiveShadow = true;
  // Hollow modern gallery shell with wide open south/east entrance
  const paBack = new THREE.Mesh(track(new THREE.BoxGeometry(16, 9.2, 0.7)), darkGalleryMat);
  paBack.position.set(paX, 4.6, paZ - 7.65);
  const paSideW = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 9.2, 16)), darkGalleryMat);
  paSideW.position.set(paX - 7.65, 4.6, paZ);
  const paSideE = paSideW.clone();
  paSideE.position.x = paX + 7.65;
  const paFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 9.2, 0.7)), darkGalleryMat);
  paFrontW.position.set(paX - 5.5, 4.6, paZ + 7.65);
  const paFrontE = paFrontW.clone();
  paFrontE.position.x = paX + 5.5;
  const paRoof = new THREE.Mesh(track(new THREE.BoxGeometry(16.6, 0.8, 16.6)), darkGalleryMat);
  paRoof.position.set(paX, 9.4, paZ);
  const paTrim = new THREE.Mesh(track(new THREE.BoxGeometry(16.8, 0.28, 16.8)), neonPink);
  paTrim.position.set(paX, 9.0, paZ);
  const paSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.6, 1.35, 0.28)),
    makeSignMat('PinchukArtCentre', 'Сучасне мистецтво · Неонові зали', '#09090b', '#fdf4ff', '#ec4899', 0.65),
  );
  paSign.position.set(paX, 7.6, paZ + 8.2);
  grp.add(paFloor, paBack, paSideW, paSideE, paFrontW, paFrontE, paRoof, paTrim, paSign);

  // Interactive Neon Rainbow Portal Arches + Rotating Holographic Sculpture inside!
  [neonPink, neonCyan, neonViolet, neonGold].forEach((nm, ni) => {
    const arc = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.14, 8, 24, Math.PI)), nm);
    arc.position.set(paX, 0.24, paZ - 5.0 + ni * 2.2);
    grp.add(arc);
  });
  const holo = new THREE.Mesh(track(new THREE.TorusKnotGeometry(1.15, 0.22, 48, 8)), neonCyan);
  holo.position.set(paX, 3.6, paZ - 1.0);
  const holoOuter = new THREE.Mesh(track(new THREE.OctahedronGeometry(2.1, 0)), makeMat({ color: 0xf472b6, wireframe: true, emissive: 0xec4899, emissiveIntensity: 1.5 }));
  holoOuter.position.set(paX, 3.6, paZ - 1.0);
  grp.add(holo, holoOuter);
  holoSculptures.push(holo, holoOuter);
  registerLight(paX, 4.2, paZ, 0xec4899, 3.6, 26, 1.1, 0.1);
  registerLight(paX, 4.2, paZ - 2, 0x06b6d4, 2.8, 22, 1.1, 0.6);
  colliders.push(
    { minX: paX - 8.1, maxX: paX - 7.1, minZ: paZ - 8.1, maxZ: paZ + 8.1 },
    { minX: paX + 7.1, maxX: paX + 8.1, minZ: paZ - 8.1, maxZ: paZ + 8.1 },
    { minX: paX - 8.1, maxX: paX + 8.1, minZ: paZ - 8.1, maxZ: paZ - 7.1 },
  );

  // =========================================================================
  // 5. ЖИТНІЙ РИНОК НА ПОДІЛІ (center: -92, 220, open car-free plaza west of x=-70 road!)
  // =========================================================================
  const zhX = -92;
  const zhZ = 220;
  const zhFloor = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.28, 20)), mats.marbleFloorMat);
  zhFloor.position.set(zhX, 0.14, zhZ);
  zhFloor.receiveShadow = true;
  // Open-front brutalist concrete market hall with glass east entrance toward Kontraktova & x=-70 road
  const zhBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 8.2, 20)), concreteMat);
  zhBack.position.set(zhX - 11.6, 4.1, zhZ);
  const zhSideN = new THREE.Mesh(track(new THREE.BoxGeometry(24, 8.2, 0.9)), concreteMat);
  zhSideN.position.set(zhX, 4.1, zhZ + 9.6);
  const zhSideS = zhSideN.clone();
  zhSideS.position.z = zhZ - 9.6;
  // Iconic sweeping concave "hanging wave" roof of Zhytniy Market!
  const waveShape = new THREE.Shape();
  waveShape.moveTo(-12.5, 8.2);
  waveShape.quadraticCurveTo(0, 6.2, 12.5, 10.2);
  waveShape.lineTo(12.5, 11.4);
  waveShape.quadraticCurveTo(0, 7.4, -12.5, 9.4);
  waveShape.closePath();
  const zhRoof = new THREE.Mesh(track(new THREE.ExtrudeGeometry(waveShape, { depth: 21.6, bevelEnabled: false })), concreteMat);
  zhRoof.position.set(zhX, 0, zhZ - 10.8);
  const zhSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 1.6, 10.8)),
    makeSignMat('ЖИТНІЙ РИНОК', 'Поділ · Свіжі продукти & Випічка', '#7c2d12', '#fef3c7', '#fb923c', 0.65),
  );
  zhSign.position.set(zhX + 12.3, 8.2, zhZ);
  grp.add(zhFloor, zhBack, zhSideN, zhSideS, zhRoof, zhSign);

  // Bustling interior market stalls (Honey, Cheese, Pastries, Flowers)
  [
    [-6.5, -5.2, 0xfacc15, 'МЕД & ГОРІХИ'],
    [-6.5, 5.2, 0xfb923c, 'СИРИ'],
    [2.5, -5.2, 0xf472b6, 'КВІТИ'],
    [2.5, 5.2, 0x22c55e, 'ФЕРМЕРСЬКЕ'],
  ].forEach(([ox, oz, col, label]) => {
    const cnt = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.25, 2.0)), mats.warmWoodMat);
    cnt.position.set(zhX + (ox as number), 0.72, zhZ + (oz as number));
    const ban = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.2, 1.0, 0.22)),
      makeSignMat(label as string, 'Свіже сьогодні', '#1c1917', '#fef3c7', `#${(col as number).toString(16).padStart(6, '0')}`, 0.7),
    );
    ban.position.set(zhX + (ox as number), 3.3, zhZ + (oz as number));
    grp.add(cnt, ban);
  });
  registerLight(zhX + 2, 6.2, zhZ, 0xfde68a, 3.6, 30, 1.1, 0.2);
  colliders.push(
    { minX: zhX - 12.1, maxX: zhX - 11.1, minZ: zhZ - 10.1, maxZ: zhZ + 10.1 },
    { minX: zhX - 12.1, maxX: zhX + 12.1, minZ: zhZ + 9.1, maxZ: zhZ + 10.1 },
    { minX: zhX - 12.1, maxX: zhX + 12.1, minZ: zhZ - 10.1, maxZ: zhZ - 9.1 },
  );
  shopZones.push({
    x: zhX + 4,
    y: 0.2,
    z: zhZ,
    radius: 7.5,
    info: {
      shopId: 'zhytniy_market',
      title: 'Житній ринок · Поділ',
      cashierName: 'Продавчиня Оля',
      items: [
        { id: 'zh_honey', name: 'Баночка липового меду (подарунок)', price: 120, hpRestore: 42, kind: 'food' },
        { id: 'zh_pie', name: 'Гарячий пиріжок з маком та яблуком', price: 55, hpRestore: 35, kind: 'food' },
        { id: 'zh_tea', name: 'Чай з чебрецем', price: 45, hpRestore: 28, kind: 'drink' },
      ],
    },
  });

  return {
    update: (elapsedSec) => {
      // Spin Pirogovo wooden windmills!
      for (let i = 0; i < windmillBlades.length; i++) {
        windmillBlades[i].rotation.z = elapsedSec * (0.45 + i * 0.08);
      }
      // Rotate PinchukArtCentre holographic sculptures
      for (let i = 0; i < holoSculptures.length; i++) {
        holoSculptures[i].rotation.y = elapsedSec * (i === 0 ? 0.9 : -0.65);
        holoSculptures[i].rotation.x = Math.sin(elapsedSec * 0.7) * 0.35;
      }
      // Chimney smoke rising from Pirogovo cottages & Holosiiv forest cabin
      for (let i = 0; i < cabinSmoke.length; i++) {
        const s = cabinSmoke[i];
        const rise = (elapsedSec * 1.4 + s.phase) % 4.5;
        s.m.position.set(s.bx + Math.sin(elapsedSec + s.phase) * 0.5, s.by + rise, s.bz);
        s.m.scale.setScalar(0.75 + rise * 0.25);
      }
      // Flickering Babi Yar Eternal Flame & Holosiiv Campfire
      for (let i = 0; i < animatedFlames.length; i++) {
        const fl = animatedFlames[i];
        fl.m.scale.set(
          0.92 + Math.sin(elapsedSec * 8.5 + fl.phase) * 0.12,
          fl.baseScaleY * (0.9 + Math.sin(elapsedSec * 12.0 + fl.phase) * 0.18),
          0.92 + Math.cos(elapsedSec * 9.0 + fl.phase) * 0.12,
        );
      }
      // Gliding ice-skaters on Holosiiv Lake 1
      for (let i = 0; i < holoSkaters.length; i++) {
        const sk = holoSkaters[i];
        const a = elapsedSec * sk.speed + sk.phase;
        sk.g.position.set(sk.cx + Math.cos(a) * sk.rx, 0.14, sk.cz + Math.sin(a) * sk.rz);
        sk.g.rotation.y = Math.atan2(-Math.sin(a) * sk.rx, Math.cos(a) * sk.rz);
      }
    },
  };
}
