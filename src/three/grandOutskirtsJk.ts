import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';
import { CAR_PAINTS, type ApartmentState, type OwnedCarEntry } from '../types/scene';
import { markDynamic } from './sceneOptimizer';

export interface OutskirtsJkRig {
  isNearLift: (pos: THREE.Vector3) => boolean;
  setLiftHeight: (y: number, doorsClosed: boolean) => void;
  setApartmentState: (state: ApartmentState) => void;
  setOwnedCars: (cars: OwnedCarEntry[], activeCarId: string | null) => void;
  getNearbyGarageCarBay: (pos: THREE.Vector3) => OwnedCarEntry | null;
  isNearBalconyTelescope: (pos: THREE.Vector3) => boolean;
  isNearCandleDinner: (pos: THREE.Vector3) => boolean;
  setCandleDinnerActive: (active: boolean) => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

function createPagorbyBannerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0b1324';
    ctx.fillRect(0, 0, 1024, 192);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 1008, 176);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЖК «КИЇВСЬКІ ПАГОРБИ»', 512, 74);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('10 ХМАРОЧОСІВ · SKY LOUNGE 15 ЕТ. · ПЕНТХАУСИ 30 ЕТ.', 512, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildOutskirtsJk(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
  colliders: BoxCollider[],
  shopZones: ShopZone[],
  benchSpots: BenchSpot[],
  mats: SharedArchitectureMats,
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    duskIntensity: number,
    distance?: number,
    decay?: number,
    dayIntensity?: number,
  ) => void,
): OutskirtsJkRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'OutskirtsKyivPagorbyJK';

  const {
    snowMat,
    darkIronMat,
    creamStoneMat,
    warmGlassMat,
    clearGlassMat,
    warmWoodMat,
    woodFloorMat,
    marbleFloorMat,
    goldMat,
    lampBulbMat,
    ornamentGoldMat,
    ornamentRedMat,
    ornamentCyanMat,
    treeGarlandMat,
    pineGreenMat,
    trunkMat,
  } = mats;

  const makeSignMat = (tex: THREE.Texture, emissiveIntensity = 0.85) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity,
        roughness: 0.42,
        metalness: 0.12,
      }),
    );

  const bannerTex = track(createPagorbyBannerTexture(textures.facadeBankGlass.anisotropy || 4));

  // Shared materials for the 10-tower skyline complex
  const towerBodyMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0x3b4d6b,
      roughness: 0.42,
      metalness: 0.45,
    }),
  );
  const towerFacadeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeBankGlass,
      color: 0x94b8db,
      emissive: 0xffd18a,
      emissiveMap: textures.facadeBankGlass,
      emissiveIntensity: 0.48,
      roughness: 0.25,
      metalness: 0.52,
    }),
  );
  const towerWarmFacadeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeBankGlass,
      color: 0xe2d5c1,
      emissive: 0xfde68a,
      emissiveMap: textures.facadeBankGlass,
      emissiveIntensity: 0.56,
      roughness: 0.3,
      metalness: 0.45,
    }),
  );
  const podiumMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.roofSlate,
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.2,
    }),
  );
  const courtyardGraniteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.03,
      color: 0xdbe4ef,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const cyanBeaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );
  const goldBeaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );

  // =========================================================================
  // 1. COURTYARD ESPLANADE, BOULEVARD ENTRANCE ARCH & CENTRAL LANDSCAPED PLAZA
  // =========================================================================
  // Split courtyard paving cleanly around the sunken B1 parking ramp (x: -167.4..-159.6, z: 452..486.2)
  const courtyardNorth = new THREE.Mesh(
    track(new THREE.BoxGeometry(176, 0.08, 87.8)),
    courtyardGraniteMat,
  );
  courtyardNorth.position.set(-131, 0.0, 530.1);
  courtyardNorth.receiveShadow = true;
  const courtyardEast = new THREE.Mesh(
    track(new THREE.BoxGeometry(116.6, 0.08, 34.2)),
    courtyardGraniteMat,
  );
  courtyardEast.position.set(-101.3, 0.0, 469.1);
  courtyardEast.receiveShadow = true;
  const courtyardWest = new THREE.Mesh(
    track(new THREE.BoxGeometry(51.6, 0.08, 34.2)),
    courtyardGraniteMat,
  );
  courtyardWest.position.set(-193.2, 0.0, 469.1);
  courtyardWest.receiveShadow = true;
  root.add(courtyardNorth, courtyardEast, courtyardWest);

  // Snow lawn beds flanking the central plaza (keep central plaza & west parking ramp x: -168..-112 clear)
  const plazaSnowBedL = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.14, 24)), snowMat);
  plazaSnowBedL.position.set(-186, 0.07, 468);
  const plazaSnowBedR = new THREE.Mesh(track(new THREE.BoxGeometry(34, 0.14, 24)), snowMat);
  plazaSnowBedR.position.set(-92, 0.07, 468);
  root.add(plazaSnowBedL, plazaSnowBedR);

  // Boulevard Gateway Arch facing south road (-138, z = 454.5)
  const gatePillarGeo = track(new THREE.BoxGeometry(1.4, 7.6, 1.4));
  const gatePillarL = new THREE.Mesh(gatePillarGeo, podiumMat);
  gatePillarL.position.set(-146.5, 3.8, 454.5);
  const gatePillarR = new THREE.Mesh(gatePillarGeo, podiumMat);
  gatePillarR.position.set(-129.5, 3.8, 454.5);
  const gateBeam = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 1.6, 1.8)), towerBodyMat);
  gateBeam.position.set(-138.0, 7.8, 454.5);
  const gateSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(14.5, 1.45, 0.18)),
    makeSignMat(bannerTex, 0.9),
  );
  gateSign.position.set(-138.0, 7.8, 453.5);
  const gateSignBack = gateSign.clone();
  gateSignBack.position.z = 455.5;
  gateSignBack.rotation.y = Math.PI;
  root.add(gatePillarL, gatePillarR, gateBeam, gateSign, gateSignBack);
  colliders.push(
    { minX: -147.3, maxX: -145.7, minZ: 453.7, maxZ: 455.3, minY: 0, maxY: 8 },
    { minX: -130.3, maxX: -128.7, minZ: 453.7, maxZ: 455.3, minY: 0, maxY: 8 },
  );
  registerLight(-138, 6.8, 454.5, 0xfde68a, 2.2, 26, 1.35, 1.5);

  // Central Courtyard Christmas Tree at (-138, 0, 477) (clear of perimeter stroller route)
  const treeGrp = new THREE.Group();
  treeGrp.position.set(-138, 0, 477);
  const treePot = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 2.4, 0.65, 16)), podiumMat);
  treePot.position.y = 0.32;
  const treeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.6, 1.8, 8)), trunkMat);
  treeTrunk.position.y = 1.2;
  const treeC1 = new THREE.Mesh(track(new THREE.ConeGeometry(3.2, 4.2, 12)), pineGreenMat);
  treeC1.position.y = 3.4;
  const treeC2 = new THREE.Mesh(track(new THREE.ConeGeometry(2.4, 3.6, 12)), pineGreenMat);
  treeC2.position.y = 5.6;
  const treeC3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.5, 2.8, 12)), pineGreenMat);
  treeC3.position.y = 7.6;
  const treeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55, 0)), ornamentGoldMat);
  treeStar.position.y = 9.3;
  treeGrp.add(treePot, treeTrunk, treeC1, treeC2, treeC3, treeStar);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tier = i % 3;
    const rad = tier === 0 ? 2.55 : tier === 1 ? 1.85 : 1.1;
    const y = tier === 0 ? 2.6 : tier === 1 ? 4.8 : 6.9;
    const orb = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 8, 8)),
      i % 3 === 0 ? ornamentGoldMat : i % 3 === 1 ? ornamentRedMat : ornamentCyanMat,
    );
    orb.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    treeGrp.add(orb);
  }
  const treeRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.25, 0.08, 8, 24)), treeGarlandMat);
  treeRing.rotation.x = Math.PI * 0.5;
  treeRing.position.y = 2.0;
  treeGrp.add(treeRing);
  root.add(treeGrp);
  colliders.push({ minX: -140.4, maxX: -135.6, minZ: 474.6, maxZ: 479.4, minY: 0, maxY: 10 });
  registerLight(-138, 6.2, 477, 0xfbbf24, 2.4, 28, 1.35, 1.6);

  // Courtyard Winter Benches + Warm Street Lamps
  const benchSeatGeo = track(new THREE.BoxGeometry(2.2, 0.14, 0.68));
  const benchBackGeo = track(new THREE.BoxGeometry(2.2, 0.52, 0.12));
  const benchLegGeo = track(new THREE.BoxGeometry(0.12, 0.45, 0.58));
  const addPlazaBench = (bx: number, bz: number, yaw: number) => {
    const bg = new THREE.Group();
    const seat = new THREE.Mesh(benchSeatGeo, warmWoodMat);
    seat.position.y = 0.46;
    const back = new THREE.Mesh(benchBackGeo, warmWoodMat);
    back.position.set(0, 0.78, -0.28);
    const legL = new THREE.Mesh(benchLegGeo, darkIronMat);
    legL.position.set(-0.9, 0.22, 0);
    const legR = legL.clone();
    legR.position.x = 0.9;
    bg.add(seat, back, legL, legR);
    bg.position.set(bx, 0, bz);
    bg.rotation.y = yaw;
    root.add(bg);
    benchSpots.push({ x: bx, y: 0, z: bz, yaw });
  };
  addPlazaBench(-146.5, 477, Math.PI * 0.5);
  addPlazaBench(-129.5, 477, -Math.PI * 0.5);
  addPlazaBench(-154.0, 463, 0);
  addPlazaBench(-122.0, 463, 0);

  const lampPostGeo = track(new THREE.CylinderGeometry(0.09, 0.13, 4.4, 8));
  const lampHeadGeo = track(new THREE.SphereGeometry(0.28, 10, 8));
  [
    [-156, 456],
    [-120, 456],
    [-156, 484],
    [-120, 484],
    [-196, 456],
    [-78, 456],
  ].forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(lampPostGeo, darkIronMat);
    pole.position.set(lx, 2.2, lz);
    const bulb = new THREE.Mesh(lampHeadGeo, lampBulbMat);
    bulb.position.set(lx, 4.5, lz);
    root.add(pole, bulb);
  });

  // Courtyard Coffee Kiosk («Кав'ярня Пагорби») nudged slightly east (-154.5) to leave wide clearance for B1 garage ramp
  const kioskGrp = new THREE.Group();
  kioskGrp.position.set(-154.5, 0, 461);
  const kBody = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 3.2, 3.8)), podiumMat);
  kBody.position.y = 1.6;
  const kRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.9, 0.36, 4.3)), goldMat);
  kRoof.position.y = 3.38;
  const kSnow = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, 0.16, 4.1)), snowMat);
  kSnow.position.y = 3.64;
  const kWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.35, 0.18)), warmGlassMat);
  kWin.position.set(0, 1.6, -1.92);
  const kNpc = createNpcPerson({ coatColor: 0x0f766e, hatColor: 0x0f172a, hairColor: 0x3b2f2f });
  kNpc.group.position.set(0, 0.1, -2.6);
  kNpc.group.rotation.y = Math.PI;
  disposables.push(kNpc);
  kioskGrp.add(kBody, kRoof, kSnow, kWin, kNpc.group);
  root.add(kioskGrp);
  colliders.push({ minX: -156.8, maxX: -152.2, minZ: 459.0, maxZ: 463.0, minY: 0, maxY: 4 });
  shopZones.push({
    x: -154.5,
    y: 0,
    z: 457.5,
    radius: 4.2,
    info: {
      shopId: 'outskirts_courtyard_cafe',
      title: 'Кав’ярня «Київські Пагорби»',
      cashierName: 'Бариста Аліна',
      items: [
        { id: 'pg_latte', name: 'Зимовий лате з карамеллю', price: 85, hpRestore: 26, kind: 'drink' },
        { id: 'pg_croissant', name: 'Мигдалевий круасан', price: 110, hpRestore: 34, kind: 'food' },
        { id: 'pg_bear', name: 'Плюшевий ведмедик для Насті', price: 360, hpRestore: 0, kind: 'gift', giftId: 'bear' },
      ],
    },
  });

  // =========================================================================
  // 2. TOWER 1 — HERO SKYSCRAPER (x: -151..-125, z: 490..514, 30F Balcony z: 484..490)
  //    Walkable levels:
  //      - 1F Grand Lobby (y = 0)
  //      - 15F Panoramic Sky Lounge (y = 45.0)
  //      - 30F Nikita's 2nd Luxury Apartment + Panoramic Balcony (y = 90.0)
  // =========================================================================
  const t1Grp = new THREE.Group();
  const t1Cx = -138.0;
  const t1Cz = 502.0;

  // --- 2A. 1F GRAND LOBBY (y: 0 .. 5.2) ---
  const t1LobbyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(25.6, 0.16, 23.6)), marbleFloorMat);
  t1LobbyFloor.position.set(t1Cx, 0.06, t1Cz);
  t1LobbyFloor.receiveShadow = true;

  const t1LobbyCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(26.0, 0.45, 24.0)), podiumMat);
  t1LobbyCeiling.position.set(t1Cx, 5.2, t1Cz);

  const wallL1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 5.2, 24.0)), podiumMat);
  wallL1.position.set(-150.65, 2.6, t1Cz);
  const wallR1 = wallL1.clone();
  wallR1.position.x = -125.35;
  const wallBack1 = new THREE.Mesh(track(new THREE.BoxGeometry(26.0, 5.2, 0.7)), podiumMat);
  wallBack1.position.set(t1Cx, 2.6, 513.65);

  // South entrance wall with wide open doorway (-141.5 .. -134.5)
  const frontL1 = new THREE.Mesh(track(new THREE.BoxGeometry(9.2, 5.2, 0.7)), podiumMat);
  frontL1.position.set(-146.4, 2.6, 490.35);
  const frontR1 = frontL1.clone();
  frontR1.position.x = -129.6;
  const portico1 = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 0.5, 3.2)), goldMat);
  portico1.position.set(t1Cx, 5.0, 488.8);
  const t1EntranceSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.0, 1.15, 0.16)),
    makeSignMat(bannerTex, 0.9),
  );
  t1EntranceSign.position.set(t1Cx, 5.8, 487.3);
  t1Grp.add(t1LobbyFloor, t1LobbyCeiling, wallL1, wallR1, wallBack1, frontL1, frontR1, portico1, t1EntranceSign);

  // Lobby colliders (y: 0..5.5)
  colliders.push(
    { minX: -151.1, maxX: -150.1, minZ: 489.8, maxZ: 514.2, minY: 0, maxY: 6.0 },
    { minX: -125.9, maxX: -124.9, minZ: 489.8, maxZ: 514.2, minY: 0, maxY: 6.0 },
    { minX: -151.1, maxX: -124.9, minZ: 513.1, maxZ: 514.2, minY: 0, maxY: 6.0 },
    { minX: -151.1, maxX: -141.8, minZ: 489.8, maxZ: 490.9, minY: 0, maxY: 6.0 },
    { minX: -134.2, maxX: -124.9, minZ: 489.8, maxZ: 490.9, minY: 0, maxY: 6.0 },
  );

  // Lobby Concierge Desk + ShopZone + Christmas Tree
  const t1ConciergeDesk = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.12, 1.3)), warmWoodMat);
  t1ConciergeDesk.position.set(-131.5, 0.56, 506.0);
  const t1ConciergeNpc = createNpcPerson({ coatColor: 0x0f172a, hatColor: -1, hairColor: 0xfde047 });
  t1ConciergeNpc.group.position.set(-131.5, 0.14, 507.6);
  t1ConciergeNpc.group.rotation.y = Math.PI;
  disposables.push(t1ConciergeNpc);
  const t1LobbySofa = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.68, 1.35)), darkIronMat);
  t1LobbySofa.position.set(-131.0, 0.34, 496.5);
  const t1LobbyChandelier = new THREE.Mesh(track(new THREE.CylinderGeometry(1.4, 1.0, 0.22, 16)), lampBulbMat);
  t1LobbyChandelier.position.set(t1Cx, 4.82, t1Cz);
  t1Grp.add(t1ConciergeDesk, t1ConciergeNpc.group, t1LobbySofa, t1LobbyChandelier);
  colliders.push(
    { minX: -133.7, maxX: -129.3, minZ: 505.2, maxZ: 506.8, minY: 0, maxY: 2.2 },
    { minX: -133.1, maxX: -128.9, minZ: 495.7, maxZ: 497.3, minY: 0, maxY: 1.8 },
  );
  registerLight(t1Cx, 4.4, t1Cz, 0xfef3c7, 2.4, 28, 1.3, 1.8);
  shopZones.push({
    x: -131.5,
    y: 0,
    z: 503.6,
    radius: 4.4,
    info: {
      shopId: 'outskirts_jk_concierge',
      title: 'Консьєрж-бар «Київські Пагорби»',
      cashierName: 'Консьєрж Дмитро',
      items: [
        { id: 'pg_espresso', name: 'Елітне еспресо Arabica', price: 95, hpRestore: 24, kind: 'drink' },
        { id: 'pg_tart', name: 'Фісташковий тарт', price: 145, hpRestore: 38, kind: 'food' },
        { id: 'pg_roses', name: 'Преміум букет троянд', price: 420, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  // --- 2B. TOWER 1 STRUCTURAL FACADE BANDS (Leaving 15F y:45..49.6 and 30F y:90..94.8 open!) ---
  const lowerShaft = new THREE.Mesh(track(new THREE.BoxGeometry(25.8, 39.4, 23.8)), towerFacadeMat);
  lowerShaft.position.set(t1Cx, 25.1, t1Cz);
  const midShaft = new THREE.Mesh(track(new THREE.BoxGeometry(25.8, 39.8, 23.8)), towerFacadeMat);
  midShaft.position.set(t1Cx, 69.9, t1Cz);
  t1Grp.add(lowerShaft, midShaft);

  // Corner gold architectural fins spanning full 95m height
  const t1FinGeo = track(new THREE.BoxGeometry(0.55, 95.0, 0.55));
  [
    [-150.9, 490.1],
    [-125.1, 490.1],
    [-150.9, 513.9],
    [-125.1, 513.9],
  ].forEach(([fx, fz]) => {
    const fin = new THREE.Mesh(t1FinGeo, goldMat);
    fin.position.set(fx, 47.5, fz);
    t1Grp.add(fin);
  });

  // --- 2C. 15F PANORAMIC SKY LOUNGE (y = 45.0 .. 49.6) ---
  const f15Floor = new THREE.Mesh(track(new THREE.BoxGeometry(25.6, 0.36, 23.6)), marbleFloorMat);
  f15Floor.position.set(t1Cx, 44.82, t1Cz);
  f15Floor.receiveShadow = true;
  const f15Ceiling = new THREE.Mesh(track(new THREE.BoxGeometry(26.0, 0.44, 24.0)), podiumMat);
  f15Ceiling.position.set(t1Cx, 49.8, t1Cz);

  const glassWallNS15 = track(new THREE.BoxGeometry(25.4, 4.6, 0.16));
  const glassWallEW15 = track(new THREE.BoxGeometry(0.16, 4.6, 23.4));
  const f15GlassS = new THREE.Mesh(glassWallNS15, clearGlassMat);
  f15GlassS.position.set(t1Cx, 47.3, 490.1);
  const f15GlassN = new THREE.Mesh(glassWallNS15, clearGlassMat);
  f15GlassN.position.set(t1Cx, 47.3, 513.9);
  const f15GlassW = new THREE.Mesh(glassWallEW15, clearGlassMat);
  f15GlassW.position.set(-150.8, 47.3, t1Cz);
  const f15GlassE = new THREE.Mesh(glassWallEW15, clearGlassMat);
  f15GlassE.position.set(-125.2, 47.3, t1Cz);
  t1Grp.add(f15Floor, f15Ceiling, f15GlassS, f15GlassN, f15GlassW, f15GlassE);

  // 15F Sky Lounge Bar + Velvet Lounge Booths + Chandelier + NPCs
  const f15Bar = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 1.08, 1.35)), warmWoodMat);
  f15Bar.position.set(-131.5, 45.54, 507.5);
  const f15BarTop = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 0.1, 1.55)), marbleFloorMat);
  f15BarTop.position.set(-131.5, 46.12, 507.5);
  const f15BarNpc = createNpcPerson({ coatColor: 0x312e81, hatColor: -1, hairColor: 0x111827 });
  f15BarNpc.group.position.set(-131.5, 45.0, 509.1);
  f15BarNpc.group.rotation.y = Math.PI;
  disposables.push(f15BarNpc);

  const f15LoungeSofa = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.65, 1.4)), darkIronMat);
  f15LoungeSofa.position.set(-134.0, 45.32, 495.0);
  const f15CoffeeTable = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 0.9, 0.55, 14)), goldMat);
  f15CoffeeTable.position.set(-134.0, 45.28, 497.4);
  const f15Chandelier = new THREE.Mesh(track(new THREE.CylinderGeometry(1.6, 1.1, 0.22, 16)), lampBulbMat);
  f15Chandelier.position.set(-135.5, 49.35, t1Cz);
  t1Grp.add(f15Bar, f15BarTop, f15BarNpc.group, f15LoungeSofa, f15CoffeeTable, f15Chandelier);
  registerLight(-135.5, 48.8, t1Cz, 0xfde68a, 2.6, 26, 1.3, 2.2);
  colliders.push(
    { minX: -134.3, maxX: -128.7, minZ: 506.7, maxZ: 508.3, minY: 44.0, maxY: 47.5 },
    { minX: -136.6, maxX: -131.4, minZ: 494.2, maxZ: 495.8, minY: 44.0, maxY: 47.0 },
    { minX: -135.2, maxX: -132.8, minZ: 496.2, maxZ: 498.6, minY: 44.0, maxY: 47.0 },
  );
  shopZones.push({
    x: -131.5,
    y: 45.0,
    z: 505.2,
    radius: 4.5,
    info: {
      shopId: 'outskirts_sky_lounge',
      title: 'Sky Lounge 15 эт. · «Київські Пагорби»',
      cashierName: 'Бармен Іван',
      items: [
        { id: 'sl_mulled', name: 'Фірмовий глінтвейн на 15 поверсі', price: 140, hpRestore: 32, kind: 'drink' },
        { id: 'sl_cheesecake', name: 'Чізкейк з маракуєю', price: 165, hpRestore: 42, kind: 'food' },
        { id: 'sl_scarf', name: 'Кашеміровий шарф у подарунок', price: 390, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
      ],
    },
  });

  // --- 2D. 30F NIKITA'S SECOND LUXURY APARTMENT + PANORAMIC BALCONY (y = 90.0 .. 94.8) ---
  // Interior slab (z: 490..514) + South Panoramic Balcony slab (z: 484..490)
  const f30Floor = new THREE.Mesh(track(new THREE.BoxGeometry(25.8, 0.38, 24.0)), woodFloorMat);
  f30Floor.position.set(t1Cx, 89.81, t1Cz);
  f30Floor.receiveShadow = true;

  const f30BalconyDeck = new THREE.Mesh(track(new THREE.BoxGeometry(25.8, 0.38, 6.2)), marbleFloorMat);
  f30BalconyDeck.position.set(t1Cx, 89.81, 487.0);
  f30BalconyDeck.receiveShadow = true;

  // Penthouse Ceiling Slab + Illuminated Architectural Roof Crown (y: 94.8 .. 108.0)
  const f30Ceiling = new THREE.Mesh(track(new THREE.BoxGeometry(26.4, 0.65, 24.4)), podiumMat);
  f30Ceiling.position.set(t1Cx, 95.12, t1Cz);
  const t1CrownFrame = new THREE.Mesh(track(new THREE.BoxGeometry(26.2, 3.6, 24.2)), towerBodyMat);
  t1CrownFrame.position.set(t1Cx, 97.2, t1Cz);
  const t1CrownGoldTrim = new THREE.Mesh(track(new THREE.BoxGeometry(26.6, 0.35, 24.6)), goldMat);
  t1CrownGoldTrim.position.set(t1Cx, 99.1, t1Cz);
  const t1RoofSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(15.0, 1.8, 0.22)),
    makeSignMat(bannerTex, 1.0),
  );
  t1RoofSign.position.set(t1Cx, 97.2, 489.8);
  const t1Spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.65, 11.0, 10)), goldMat);
  t1Spire.position.set(t1Cx, 104.5, t1Cz);
  const t1Beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 10, 8)), goldBeaconMat);
  t1Beacon.position.set(t1Cx, 110.2, t1Cz);
  t1Grp.add(
    f30Floor,
    f30BalconyDeck,
    f30Ceiling,
    t1CrownFrame,
    t1CrownGoldTrim,
    t1RoofSign,
    t1Spire,
    t1Beacon,
  );

  // 30F Panoramic Glass Perimeter Walls + Wide Open Balcony Doorway (x: -141.5 .. -134.5 at z = 490.0)
  const f30GlassN = new THREE.Mesh(track(new THREE.BoxGeometry(25.6, 4.8, 0.16)), clearGlassMat);
  f30GlassN.position.set(t1Cx, 92.4, 513.9);
  const f30GlassW = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 4.8, 23.8)), clearGlassMat);
  f30GlassW.position.set(-150.8, 92.4, t1Cz);
  const f30GlassE = f30GlassW.clone();
  f30GlassE.position.x = -125.2;
  const f30GlassSL = new THREE.Mesh(track(new THREE.BoxGeometry(9.3, 4.8, 0.16)), clearGlassMat);
  f30GlassSL.position.set(-146.15, 92.4, 490.0);
  const f30GlassSR = f30GlassSL.clone();
  f30GlassSR.position.x = -129.85;
  t1Grp.add(f30GlassN, f30GlassW, f30GlassE, f30GlassSL, f30GlassSR);

  // Gold Mullions along 30F Panoramic Glass
  const f30MullionGeo = track(new THREE.BoxGeometry(0.24, 4.85, 0.24));
  [-150.7, -146.1, -141.5, -134.5, -129.9, -125.3].forEach((mx) => {
    const mS = new THREE.Mesh(f30MullionGeo, goldMat);
    mS.position.set(mx, 92.4, 490.0);
    const mN = new THREE.Mesh(f30MullionGeo, goldMat);
    mN.position.set(mx, 92.4, 513.9);
    t1Grp.add(mS, mN);
  });

  // Colliders for 30F south partition wall (leaving doorway x: -141.5 .. -134.5 open!)
  colliders.push(
    { minX: -151.0, maxX: -141.6, minZ: 489.6, maxZ: 490.4, minY: 88.5, maxY: 94.8 },
    { minX: -134.4, maxX: -125.0, minZ: 489.6, maxZ: 490.4, minY: 88.5, maxY: 94.8 },
  );

  // 30F Panoramic Balcony Safety Glass Balustrades (z = 484.2) & Outdoor Terrace Lounge
  const balRailS = new THREE.Mesh(track(new THREE.BoxGeometry(25.6, 1.25, 0.22)), clearGlassMat);
  balRailS.position.set(t1Cx, 90.62, 484.15);
  const balTopRail = new THREE.Mesh(track(new THREE.BoxGeometry(25.8, 0.09, 0.26)), goldMat);
  balTopRail.position.set(t1Cx, 91.28, 484.15);
  const balRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.25, 6.0)), clearGlassMat);
  balRailW.position.set(-150.7, 90.62, 487.0);
  const balRailE = balRailW.clone();
  balRailE.position.x = -125.3;

  // Balcony lounge chairs, warm terrace brazier & Astronomical Telescope at (-138.0, 90.0, 485.0)
  const balLoungerL = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.55, 1.15)), warmWoodMat);
  balLoungerL.position.set(-144.8, 90.28, 486.4);
  const balLoungerR = balLoungerL.clone();
  balLoungerR.position.x = -131.2;
  const balBrazier = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.4, 0.65, 12)), darkIronMat);
  balBrazier.position.set(-131.2, 90.32, 488.2);
  const balFlame = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.28, 10, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.0 })),
  );
  balFlame.position.set(-131.2, 90.75, 488.2);

  // Astronomical Telescope on Brass Tripod overlooking all of Kyiv from 90m altitude
  const scopeGrp = new THREE.Group();
  scopeGrp.position.set(-138.0, 90.0, 485.2);
  const tripodMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.3 }));
  const legGeo = track(new THREE.CylinderGeometry(0.03, 0.04, 1.38, 8));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(legGeo, tripodMat);
    leg.position.set(Math.cos(a) * 0.28, 0.64, Math.sin(a) * 0.28);
    leg.rotation.z = Math.cos(a) * 0.26;
    leg.rotation.x = -Math.sin(a) * 0.26;
    scopeGrp.add(leg);
  }
  const scopeMount = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 12)), goldMat);
  scopeMount.position.y = 1.32;
  const scopeTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 1.25, 16)), goldMat);
  scopeTube.rotation.x = Math.PI * 0.46;
  scopeTube.rotation.z = -0.14;
  scopeTube.position.set(0, 1.48, -0.08);
  const scopeLens = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7, roughness: 0.1 })),
  );
  scopeLens.rotation.x = Math.PI * 0.46;
  scopeLens.rotation.z = -0.14;
  scopeLens.position.set(0.08, 1.41, -0.68);
  scopeGrp.add(scopeMount, scopeTube, scopeLens);

  // Small Balcony Bistro Table with Lantern
  const balBistroTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 14)), marbleFloorMat);
  balBistroTable.position.set(-144.8, 90.72, 488.2);
  const balBistroLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.22, 0.72, 10)), darkIronMat);
  balBistroLeg.position.set(-144.8, 90.36, 488.2);
  const balLantern = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 8)), goldBeaconMat);
  balLantern.position.set(-144.8, 90.88, 488.2);

  t1Grp.add(
    balRailS,
    balTopRail,
    balRailW,
    balRailE,
    balLoungerL,
    balLoungerR,
    balBrazier,
    balFlame,
    scopeGrp,
    balBistroTable,
    balBistroLeg,
    balLantern,
  );
  colliders.push(
    { minX: -146.3, maxX: -143.3, minZ: 485.7, maxZ: 487.1, minY: 88.5, maxY: 92.5 },
    { minX: -132.7, maxX: -129.7, minZ: 485.7, maxZ: 487.1, minY: 88.5, maxY: 92.5 },
    { minX: -138.6, maxX: -137.4, minZ: 484.6, maxZ: 485.8, minY: 88.5, maxY: 92.5 },
  );

  // --- 2E. FURNISHED 30F APARTMENT INTERIOR (Synced with ApartmentState: TV, Fireplace, Lights, Theme!) ---
  // Note: Teleport point outskirts_jk_apt is (-133.5, 90.0, 504.0) — keep that area completely unobstructed!
  const apt30SofaMat = track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 }));
  const apt30RugMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92 }));
  const apt30BedClothMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  const apt30PillowMat = track(new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.8 }));
  const apt30TvMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
  );
  const apt30FireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 2.0,
      roughness: 0.25,
    }),
  );
  const apt30CeilingLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 1.8,
      roughness: 0.3,
    }),
  );

  // 1) Living Room Area (x: -142..-130, z: 491.5..499.5)
  const apt30Rug = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.04, 5.8)), apt30SofaMat);
  apt30Rug.material = apt30RugMat;
  apt30Rug.position.set(-135.8, 90.02, 495.4);
  const apt30SofaSeat = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.56, 1.4)), apt30SofaMat);
  apt30SofaSeat.position.set(-135.6, 90.28, 497.4);
  const apt30SofaBack = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.96, 0.32)), apt30SofaMat);
  apt30SofaBack.position.set(-135.6, 90.56, 497.96);
  const apt30SofaChaise = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.56, 2.5)), apt30SofaMat);
  apt30SofaChaise.position.set(-133.85, 90.28, 496.4);
  const apt30CoffeeTable = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.42, 1.25)), warmWoodMat);
  apt30CoffeeTable.position.set(-135.8, 90.21, 494.6);

  // Romantic Candlelight Dinner Setup on the 30F table
  const dinnerGrp = new THREE.Group();
  dinnerGrp.position.set(-135.8, 90.43, 494.6);
  const runner = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 0.02, 0.56)),
    track(new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.7 })),
  );
  const plateMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.08 }));
  const gobletMat = track(new THREE.MeshStandardMaterial({ color: 0xfda4af, emissive: 0x9f1239, emissiveIntensity: 0.35, roughness: 0.15 }));
  const candleWaxMat = track(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6 }));
  const candleFlameMat = track(new THREE.MeshBasicMaterial({ color: 0xfb923c }));

  [-0.58, 0.58].forEach((px) => {
    const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14)), plateMat);
    plate.position.set(px, 0.02, 0.06);
    const goblet = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.03, 0.16, 10)), gobletMat);
    goblet.position.set(px + (px < 0 ? 0.2 : -0.2), 0.09, -0.14);
    dinnerGrp.add(plate, goblet);
  });
  const dinnerFlames: THREE.Mesh[] = [];
  [-0.16, 0, 0.16].forEach((cx, idx) => {
    const cStick = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.035, 0.14 + (idx === 1 ? 0.06 : 0), 8)), candleWaxMat);
    cStick.position.set(cx, 0.08, -0.05);
    const cFlame = new THREE.Mesh(track(new THREE.SphereGeometry(0.032, 6, 6)), candleFlameMat);
    cFlame.position.set(cx, 0.17 + (idx === 1 ? 0.06 : 0), -0.05);
    dinnerFlames.push(cFlame);
    dinnerGrp.add(cStick, cFlame);
  });
  dinnerGrp.add(runner);

  t1Grp.add(apt30Rug, apt30SofaSeat, apt30SofaBack, apt30SofaChaise, apt30CoffeeTable, dinnerGrp);
  colliders.push(
    { minX: -138.2, maxX: -133.0, minZ: 496.5, maxZ: 498.3, minY: 88.5, maxY: 92.5 },
    { minX: -137.1, maxX: -134.5, minZ: 493.8, maxZ: 495.4, minY: 88.5, maxY: 92.0 },
  );

  // 2) Media Wall, Wide Flat-Screen TV & Fireplace Hearth (x = -142.2, z = 495.4)
  const apt30MediaWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 4.4, 6.4)), creamStoneMat);
  apt30MediaWall.position.set(-142.2, 92.2, 495.4);
  const apt30TvScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.65, 3.0)), apt30TvMat);
  apt30TvScreen.position.set(-141.9, 92.4, 495.4);
  const apt30Hearth = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.68, 2.2)), apt30FireMat);
  apt30Hearth.position.set(-141.9, 90.5, 495.4);
  t1Grp.add(apt30MediaWall, apt30TvScreen, apt30Hearth);
  colliders.push({ minX: -142.6, maxX: -141.7, minZ: 492.1, maxZ: 498.7, minY: 88.5, maxY: 94.5 });

  // 3) Corner New Year Tree at (-128.0, 90.0, 492.6)
  const apt30TreeBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 0.7, 8)), trunkMat);
  apt30TreeBase.position.set(-128.0, 90.35, 492.6);
  const apt30TreeC1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 1.9, 10)), pineGreenMat);
  apt30TreeC1.position.set(-128.0, 91.3, 492.6);
  const apt30TreeC2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.8, 1.5, 10)), pineGreenMat);
  apt30TreeC2.position.set(-128.0, 92.4, 492.6);
  const apt30TreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), ornamentGoldMat);
  apt30TreeStar.position.set(-128.0, 93.3, 492.6);
  t1Grp.add(apt30TreeBase, apt30TreeC1, apt30TreeC2, apt30TreeStar);
  colliders.push({ minX: -129.0, maxX: -127.0, minZ: 491.6, maxZ: 493.6, minY: 88.5, maxY: 94.0 });

  // 4) Designer Kitchen & Marble Breakfast Island (x: -143..-135, z: 506..512.5)
  const apt30KitCounter = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.96, 1.25)), marbleFloorMat);
  apt30KitCounter.position.set(-138.8, 90.48, 511.8);
  const apt30KitCabs = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 1.15, 0.75)), warmWoodMat);
  apt30KitCabs.position.set(-138.0, 92.75, 512.1);
  const apt30Fridge = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 2.35, 1.1)), darkIronMat);
  apt30Fridge.position.set(-142.1, 91.18, 511.8);
  const apt30Island = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.98, 1.35)), marbleFloorMat);
  apt30Island.position.set(-138.8, 90.49, 507.6);
  const apt30Espresso = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 0.45)), darkIronMat);
  apt30Espresso.position.set(-139.9, 91.25, 507.6);
  [-140.0, -138.8, -137.6].forEach((sx) => {
    const stool = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.68, 10)), warmWoodMat);
    stool.position.set(sx, 90.34, 506.6);
    t1Grp.add(stool);
  });
  t1Grp.add(apt30KitCounter, apt30KitCabs, apt30Fridge, apt30Island, apt30Espresso);
  colliders.push(
    { minX: -142.9, maxX: -134.9, minZ: 511.0, maxZ: 512.8, minY: 88.5, maxY: 94.0 },
    { minX: -141.0, maxX: -136.6, minZ: 506.8, maxZ: 508.4, minY: 88.5, maxY: 93.0 },
  );

  // Interactive Kitchen Bar inside 30th-floor apartment
  shopZones.push({
    x: -138.8,
    y: 90.0,
    z: 505.8,
    radius: 3.5,
    info: {
      shopId: 'outskirts_apt_kitchen',
      title: 'Кухня 30 эт. · ЖК «Київські Пагорби»',
      cashierName: 'Домашний бар 90м',
      items: [
        { id: 'pg_apt_cappuccino', name: 'Домашний капучино с видом на Киев', price: 0, hpRestore: 28, kind: 'drink' },
        { id: 'pg_apt_breakfast', name: 'Пентхаус-завтрак: круассан и омлет', price: 0, hpRestore: 48, kind: 'food' },
        { id: 'pg_apt_mandarins', name: 'Новогодние мандарины и какао', price: 0, hpRestore: 22, kind: 'drink' },
      ],
    },
  });

  // 5) Master Bedroom Suite (x: -131.5 .. -126.2, z: 502.5 .. 512.5)
  const apt30Divider = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.3, 6.2)), warmWoodMat);
  apt30Divider.position.set(-131.6, 92.15, 508.8);
  const apt30BedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.45, 3.3)), warmWoodMat);
  apt30BedFrame.position.set(-128.4, 90.22, 509.2);
  const apt30Duvet = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 0.34, 2.7)), apt30BedClothMat);
  apt30Duvet.position.set(-128.4, 90.58, 508.9);
  const apt30Headboard = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 1.35, 0.28)), warmWoodMat);
  apt30Headboard.position.set(-128.4, 90.95, 510.85);
  [-129.05, -127.75].forEach((px) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.22, 0.52)), apt30PillowMat);
    pil.position.set(px, 90.82, 510.3);
    t1Grp.add(pil);
  });
  const apt30Wardrobe = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.9, 3.2)), warmWoodMat);
  apt30Wardrobe.position.set(-126.5, 91.45, 504.0);
  t1Grp.add(apt30Divider, apt30BedFrame, apt30Duvet, apt30Headboard, apt30Wardrobe);
  colliders.push(
    { minX: -131.9, maxX: -131.3, minZ: 505.6, maxZ: 512.0, minY: 88.5, maxY: 94.5 },
    { minX: -129.9, maxX: -126.9, minZ: 507.4, maxZ: 511.1, minY: 88.5, maxY: 93.0 },
    { minX: -127.2, maxX: -125.8, minZ: 502.3, maxZ: 505.7, minY: 88.5, maxY: 94.0 },
  );

  // 30F Apartment Ceiling Lights + PointLight
  const apt30Chandelier = new THREE.Mesh(track(new THREE.CylinderGeometry(1.05, 0.8, 0.16, 16)), apt30CeilingLampMat);
  apt30Chandelier.position.set(-135.8, 94.68, 495.4);
  const apt30BedroomLamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.6, 0.48, 0.14, 12)), apt30CeilingLampMat);
  apt30BedroomLamp.position.set(-128.4, 94.68, 508.5);
  t1Grp.add(apt30Chandelier, apt30BedroomLamp);
  registerLight(-135.5, 94.0, 500.0, 0xffe4b5, 2.8, 28, 1.25, 2.4);

  // --- 2F. PANORAMIC GLASS ELEVATOR SHAFT AT (-146.6, y, 502.0) ---
  // Serves B1 Parking (-6.0m) <-> 1F Lobby (0m) <-> 15F Sky Lounge (45.0m) <-> 30F Apartment (90.0m)
  const liftPillarGeo = track(new THREE.BoxGeometry(0.18, 101.2, 0.18));
  [
    [-147.85, 500.75],
    [-147.85, 503.25],
    [-145.35, 500.75],
    [-145.35, 503.25],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(liftPillarGeo, goldMat);
    post.position.set(px, 44.4, pz);
    t1Grp.add(post);
  });
  const liftBackPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 101.2, 2.4)), clearGlassMat);
  liftBackPanel.position.set(-147.85, 44.4, 502.0);
  const liftCabin = new THREE.Group();
  liftCabin.position.set(-146.6, 0, 502.0);
  const liftFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.16, 2.2)), goldMat);
  liftFloor.position.y = 0.08;
  const liftRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.16, 2.2)), lampBulbMat);
  liftRoof.position.y = 2.65;
  const liftDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.4, 1.9)), clearGlassMat);
  liftDoor.position.set(1.06, 1.32, 0);
  liftCabin.add(liftFloor, liftRoof, liftDoor);
  t1Grp.add(liftBackPanel, liftCabin);

  // --- 2G. B1 UNDERGROUND PARKING GARAGE (y = -6.0) + DRIVABLE ENTRY/EXIT RAMP ---
  // Garage floor spans x: -168.0 .. -114.0, z: 486.0 .. 522.0
  // Drivable ramp spans x: -167.0 .. -160.0 (cx = -163.5), z: 448.0 (y=0) -> 486.0 (y=-6.0)
  const b1FloorMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltSnow,
      color: 0x334155,
      roughness: 0.72,
      metalness: 0.16,
    }),
  );
  const b1WallMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82, metalness: 0.12 }),
  );
  const b1StripeMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
  );
  const b1LedStripMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.4 }),
  );

  const b1Floor = new THREE.Mesh(track(new THREE.BoxGeometry(54.0, 0.3, 36.0)), b1FloorMat);
  b1Floor.position.set(-141.0, -6.15, 504.0);
  b1Floor.receiveShadow = true;
  const b1Ceiling = new THREE.Mesh(track(new THREE.BoxGeometry(54.4, 0.4, 36.4)), b1WallMat);
  b1Ceiling.position.set(-141.0, -0.45, 504.0);

  // Perimeter concrete walls of B1
  const b1WallN = new THREE.Mesh(track(new THREE.BoxGeometry(54.4, 5.8, 0.6)), b1WallMat);
  b1WallN.position.set(-141.0, -3.1, 522.2);
  const b1WallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 5.8, 36.4)), b1WallMat);
  b1WallE.position.set(-113.8, -3.1, 504.0);
  const b1WallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 5.8, 36.4)), b1WallMat);
  b1WallW.position.set(-168.2, -3.1, 504.0);
  // South wall leaves ramp mouth x: -167.2..-159.8 open
  const b1WallS = new THREE.Mesh(track(new THREE.BoxGeometry(46.2, 5.8, 0.6)), b1WallMat);
  b1WallS.position.set(-136.9, -3.1, 485.8);

  // Sloped Ramp Surface (z: 448..486, x: -167.0..-160.0)
  const rampLen = Math.hypot(38.0, 6.0);
  const rampAngle = Math.atan2(6.0, 38.0);
  const b1Ramp = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 0.25, rampLen)), b1FloorMat);
  b1Ramp.position.set(-163.5, -3.12, 467.0);
  b1Ramp.rotation.x = rampAngle;
  b1Ramp.receiveShadow = true;

  // Ramp side safety curbs + glowing entrance arch at z = 448
  const curbGeo = track(new THREE.BoxGeometry(0.4, 0.75, rampLen));
  const curbL = new THREE.Mesh(curbGeo, b1WallMat);
  curbL.position.set(-167.15, -2.72, 467.0);
  curbL.rotation.x = rampAngle;
  const curbR = curbL.clone();
  curbR.position.x = -159.85;

  const rampArchL = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 3.6, 0.55)), podiumMat);
  rampArchL.position.set(-167.1, 1.8, 448.2);
  const rampArchR = rampArchL.clone();
  rampArchR.position.x = -159.9;
  const rampArchTop = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.85, 0.7)), b1WallMat);
  rampArchTop.position.set(-163.5, 3.8, 448.2);
  const rampBeacon = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 0.16, 0.8)), b1LedStripMat);
  rampBeacon.position.set(-163.5, 3.35, 448.2);

  // Overhead LED strips + concrete pillars inside B1
  [-155, -138, -122].forEach((lx) => {
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 0.12, 26)), b1LedStripMat);
    strip.position.set(lx, -0.72, 504.0);
    t1Grp.add(strip);
  });
  registerLight(-152, -1.5, 502, 0xe0f2fe, 2.4, 34, 1.3, 2.2);
  registerLight(-128, -1.5, 504, 0xfef3c7, 2.4, 34, 1.3, 2.2);

  t1Grp.add(
    b1Floor,
    b1Ceiling,
    b1WallN,
    b1WallE,
    b1WallW,
    b1WallS,
    b1Ramp,
    curbL,
    curbR,
    rampArchL,
    rampArchR,
    rampArchTop,
    rampBeacon,
  );

  // Structural B1 pillars (outside driving aisle and bay entries)
  const b1ColGeo = track(new THREE.BoxGeometry(1.1, 5.6, 1.1));
  [
    [-137.0, 491.5],
    [-137.0, 507.5],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(b1ColGeo, b1WallMat);
    col.position.set(cx, -3.2, cz);
    t1Grp.add(col);
    colliders.push({ minX: cx - 0.65, maxX: cx + 0.65, minZ: cz - 0.65, maxZ: cz + 0.65, minY: -7.5, maxY: -0.5 });
  });

  // 4 Personal Garage Showcase Bays in B1
  const BAY_COORDS: { x: number; z: number; yaw: number }[] = [
    { x: -124.0, z: 494.0, yaw: Math.PI * 0.5 },
    { x: -124.0, z: 502.0, yaw: Math.PI * 0.5 },
    { x: -124.0, z: 510.0, yaw: Math.PI * 0.5 },
    { x: -146.5, z: 515.5, yaw: 0 },
  ];

  interface GarageBaySlot {
    root: THREE.Group;
    chassis: THREE.Mesh;
    cabin: THREE.Mesh;
    roof: THREE.Mesh;
    spoiler: THREE.Mesh;
    suvRack: THREE.Mesh;
    neonBar: THREE.Mesh;
    roofTree: THREE.Mesh;
    activeFrame: THREE.Mesh;
    bodyMat: THREE.MeshPhysicalMaterial;
    glassMat: THREE.MeshStandardMaterial;
    rimMat: THREE.MeshStandardMaterial;
    neonMat: THREE.MeshBasicMaterial;
    activeFrameMat: THREE.MeshBasicMaterial;
    carEntry: OwnedCarEntry | null;
    worldX: number;
    worldZ: number;
  }

  const garageSlots: GarageBaySlot[] = [];
  BAY_COORDS.forEach((bc) => {
    // Painted parking bay outline
    const bayPad = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 0.03, 5.6)), b1StripeMat);
    bayPad.position.set(bc.x, -5.99, bc.z);
    bayPad.rotation.y = bc.yaw;
    const bayInner = new THREE.Mesh(track(new THREE.BoxGeometry(2.95, 0.035, 5.25)), b1FloorMat);
    bayInner.position.set(bc.x, -5.985, bc.z);
    bayInner.rotation.y = bc.yaw;
    t1Grp.add(bayPad, bayInner);

    const slotGrp = new THREE.Group();
    slotGrp.position.set(bc.x, -6.0, bc.z);
    slotGrp.rotation.y = bc.yaw;
    slotGrp.visible = false;

    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({ color: 0x1e3a5f, metalness: 0.72, roughness: 0.25, clearcoat: 0.9 }),
    );
    const trimMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 }));
    const glassMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, transparent: true, opacity: 0.78 }));
    const neonMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    const activeFrameMat = track(new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 }));

    const activeFrame = new THREE.Mesh(track(new THREE.BoxGeometry(3.45, 0.045, 5.8)), activeFrameMat);
    activeFrame.position.y = 0.025;
    activeFrame.visible = false;

    const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.56, 4.3)), bodyMat);
    chassis.position.set(0, 0.56, 0);
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.64, 0.54, 2.0)), glassMat);
    cabin.position.set(0, 1.1, 0.15);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.08, 1.8)), bodyMat);
    roof.position.set(0, 1.38, 0.18);
    const spoiler = new THREE.Mesh(track(new THREE.BoxGeometry(1.84, 0.08, 0.34)), trimMat);
    spoiler.position.set(0, 1.08, 2.0);
    const suvRack = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.12, 2.1)), trimMat);
    suvRack.position.set(0, 1.68, 0.25);
    const neonBar = new THREE.Mesh(track(new THREE.BoxGeometry(2.02, 0.06, 3.8)), neonMat);
    neonBar.position.set(0, 0.14, 0);
    const roofTree = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.68, 7)), pineGreenMat);
    roofTree.position.set(0, 1.72, 0.18);

    const wGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12));
    wGeo.rotateZ(Math.PI * 0.5);
    const rGeo = track(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10));
    rGeo.rotateZ(Math.PI * 0.5);
    [
      [-0.94, -1.32],
      [0.94, -1.32],
      [-0.94, 1.32],
      [0.94, 1.32],
    ].forEach(([wx, wz]) => {
      const tire = new THREE.Mesh(wGeo, trimMat);
      tire.position.set(wx, 0.34, wz);
      const rim = new THREE.Mesh(rGeo, rimMat);
      rim.position.set(wx, 0.34, wz);
      slotGrp.add(tire, rim);
    });

    slotGrp.add(activeFrame, chassis, cabin, roof, spoiler, suvRack, neonBar, roofTree);
    t1Grp.add(slotGrp);
    garageSlots.push({
      root: slotGrp,
      chassis,
      cabin,
      roof,
      spoiler,
      suvRack,
      neonBar,
      roofTree,
      activeFrame,
      bodyMat,
      glassMat,
      rimMat,
      neonMat,
      activeFrameMat,
      carEntry: null,
      worldX: bc.x,
      worldZ: bc.z,
    });
  });

  root.add(t1Grp);

  // =========================================================================
  // 3. NINE SURROUNDING SKYSCRAPERS (TOTAL = 10 SKYSCRAPERS IN ЖК «КИЇВСЬКІ ПАГОРБИ»)
  // =========================================================================
  const otherTowers: {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    warm: boolean;
    spire: boolean;
  }[] = [
    { x: -178, z: 504, w: 22, d: 20, h: 78, warm: false, spire: true },
    { x: -98, z: 504, w: 22, d: 20, h: 84, warm: true, spire: true },
    { x: -202, z: 474, w: 20, d: 20, h: 66, warm: true, spire: false },
    { x: -72, z: 474, w: 20, d: 20, h: 72, warm: false, spire: false },
    { x: -198, z: 544, w: 22, d: 22, h: 75, warm: false, spire: true },
    { x: -160, z: 548, w: 24, d: 22, h: 96, warm: true, spire: true },
    { x: -114, z: 548, w: 24, d: 22, h: 90, warm: false, spire: true },
    { x: -74, z: 544, w: 22, d: 22, h: 69, warm: true, spire: false },
    { x: -56, z: 508, w: 18, d: 22, h: 60, warm: false, spire: false },
  ];

  otherTowers.forEach((tw, idx) => {
    const grp = new THREE.Group();
    grp.position.set(tw.x, 0, tw.z);

    const podium = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w + 1.8, 5.4, tw.d + 1.8)), podiumMat);
    podium.position.y = 2.7;

    const shaft = new THREE.Mesh(
      track(new THREE.BoxGeometry(tw.w, tw.h - 5.4, tw.d)),
      tw.warm ? towerWarmFacadeMat : towerFacadeMat,
    );
    shaft.position.y = 5.4 + (tw.h - 5.4) * 0.5;

    const crown = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w + 0.8, 2.2, tw.d + 0.8)), towerBodyMat);
    crown.position.y = tw.h + 1.1;

    const roofBeacon = new THREE.Mesh(
      track(new THREE.BoxGeometry(tw.w + 1.0, 0.28, tw.d + 1.0)),
      idx % 2 === 0 ? cyanBeaconMat : goldMat,
    );
    roofBeacon.position.y = tw.h + 2.3;

    grp.add(podium, shaft, crown, roofBeacon);

    if (tw.spire) {
      const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.48, 8.0, 8)), goldMat);
      spire.position.y = tw.h + 6.3;
      const tip = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.35, 8, 8)),
        idx % 2 === 0 ? cyanBeaconMat : goldBeaconMat,
      );
      tip.position.y = tw.h + 10.4;
      grp.add(spire, tip);
    }

    root.add(grp);
    colliders.push({
      minX: tw.x - tw.w * 0.5 - 0.9,
      maxX: tw.x + tw.w * 0.5 + 0.9,
      minZ: tw.z - tw.d * 0.5 - 0.9,
      maxZ: tw.z + tw.d * 0.5 + 0.9,
      minY: 0,
      maxY: tw.h + 4,
    });
  });

  markDynamic(
    liftCabin,
    liftDoor,
    t1Beacon,
    balFlame,
    ...dinnerFlames,
    ...garageSlots.map((slot) => slot.root),
  );
  scene.add(root);

  const NEON_HEX: Record<string, number> = {
    none: 0x000000,
    cyan: 0x38bdf8,
    rose: 0xf43f5e,
    amber: 0xf59e0b,
    emerald: 0x10b981,
  };
  let candleDinnerActive = false;

  return {
    isNearLift: (pos: THREE.Vector3) => {
      if (Math.hypot(pos.x + 146.6, pos.z - 502.0) > 4.2) return false;
      return pos.y < -2.5 || (pos.y > -2.0 && pos.y < 3.5) || Math.abs(pos.y - 45.0) < 3.5 || pos.y >= 85.0;
    },
    setLiftHeight: (y: number, doorsClosed: boolean) => {
      liftCabin.position.y = y;
      liftDoor.position.z = doorsClosed ? 0 : 1.7;
      liftDoor.visible = doorsClosed;
    },
    setOwnedCars: (cars: OwnedCarEntry[], activeCarId: string | null) => {
      for (let i = 0; i < garageSlots.length; i++) {
        const slot = garageSlots[i];
        const car = cars[i] ?? null;
        slot.carEntry = car;
        if (!car) {
          slot.root.visible = false;
          continue;
        }
        slot.root.visible = true;
        const paintHex = CAR_PAINTS.find((p) => p.id === car.paintId)?.hex ?? 0x1e3a5f;
        slot.bodyMat.color.setHex(paintHex);
        slot.spoiler.visible = car.model === 'sport';
        slot.suvRack.visible = car.model === 'suv';
        slot.roofTree.visible = car.tuning.roofTree;
        slot.activeFrame.visible = car.id === activeCarId;

        if (car.model === 'sport') {
          slot.chassis.scale.set(1.04, 0.86, 1.04);
          slot.chassis.position.y = 0.5;
          slot.cabin.scale.set(0.95, 0.85, 0.88);
          slot.cabin.position.set(0, 0.96, 0.22);
          slot.roof.position.set(0, 1.2, 0.24);
          slot.roofTree.position.y = 1.54;
        } else if (car.model === 'suv') {
          slot.chassis.scale.set(1.06, 1.28, 1.02);
          slot.chassis.position.y = 0.68;
          slot.cabin.scale.set(1.05, 1.18, 1.24);
          slot.cabin.position.set(0, 1.32, 0.28);
          slot.roof.position.set(0, 1.62, 0.28);
          slot.roofTree.position.y = 1.98;
        } else {
          slot.chassis.scale.set(1, 1, 1);
          slot.chassis.position.y = 0.56;
          slot.cabin.scale.set(1, 1, 1);
          slot.cabin.position.set(0, 1.1, 0.15);
          slot.roof.position.set(0, 1.38, 0.18);
          slot.roofTree.position.y = 1.72;
        }

        if (car.tuning.neonColor === 'none') {
          slot.neonBar.visible = false;
        } else {
          slot.neonBar.visible = true;
          slot.neonMat.color.setHex(NEON_HEX[car.tuning.neonColor] ?? 0x38bdf8);
        }
        slot.glassMat.color.setHex(car.tuning.tintedWindows ? 0x020617 : 0x1e293b);
        slot.glassMat.opacity = car.tuning.tintedWindows ? 0.95 : 0.78;
        slot.rimMat.color.setHex(car.tuning.sportRims ? 0xfbbf24 : 0xcbd5e1);
      }
    },
    getNearbyGarageCarBay: (pos: THREE.Vector3) => {
      if (pos.y > -2.5) return null;
      let best: OwnedCarEntry | null = null;
      let bestDist = 4.6;
      for (let i = 0; i < garageSlots.length; i++) {
        const slot = garageSlots[i];
        if (!slot.carEntry) continue;
        const d = Math.hypot(pos.x - slot.worldX, pos.z - slot.worldZ);
        if (d < bestDist) {
          bestDist = d;
          best = slot.carEntry;
        }
      }
      return best;
    },
    isNearBalconyTelescope: (pos: THREE.Vector3) => {
      return pos.y >= 86.0 && Math.hypot(pos.x + 138.0, pos.z - 485.2) < 3.4;
    },
    isNearCandleDinner: (pos: THREE.Vector3) => {
      return pos.y >= 86.0 && Math.hypot(pos.x + 135.8, pos.z - 494.6) < 4.2;
    },
    setCandleDinnerActive: (active: boolean) => {
      candleDinnerActive = active;
    },
    setApartmentState: (state: ApartmentState) => {
      if (state.tvOn) {
        apt30TvMat.color.setHex(0x1e3a8a);
        apt30TvMat.emissive.setHex(state.decorTheme === 'neon' ? 0x06b6d4 : 0x3b82f6);
        apt30TvMat.emissiveIntensity = 1.15;
      } else {
        apt30TvMat.color.setHex(0x090d16);
        apt30TvMat.emissive.setHex(0x000000);
        apt30TvMat.emissiveIntensity = 0;
      }

      if (state.fireplaceOn) {
        apt30FireMat.color.setHex(0xf97316);
        apt30FireMat.emissive.setHex(0xea580c);
        apt30FireMat.emissiveIntensity = 2.1;
      } else {
        apt30FireMat.color.setHex(0x27272a);
        apt30FireMat.emissive.setHex(0x000000);
        apt30FireMat.emissiveIntensity = 0;
      }

      apt30CeilingLampMat.emissiveIntensity = state.lightsOn ? 1.8 : 0.05;
      apt30CeilingLampMat.emissive.setHex(state.decorTheme === 'neon' ? 0x38bdf8 : 0xfde68a);

      if (state.decorTheme === 'classic') {
        apt30SofaMat.color.setHex(0x0f766e);
        apt30RugMat.color.setHex(0xe2e8f0);
        apt30PillowMat.color.setHex(0xbe123c);
        apt30BedClothMat.color.setHex(0xf8fafc);
      } else if (state.decorTheme === 'golden') {
        apt30SofaMat.color.setHex(0x92400e);
        apt30RugMat.color.setHex(0xfef3c7);
        apt30PillowMat.color.setHex(0xd97706);
        apt30BedClothMat.color.setHex(0xfffbeb);
      } else {
        apt30SofaMat.color.setHex(0x312e81);
        apt30RugMat.color.setHex(0x1e293b);
        apt30PillowMat.color.setHex(0xec4899);
        apt30BedClothMat.color.setHex(0xcffafe);
      }
    },
    update: (_dt: number, timeSec: number, playerPos: THREE.Vector3) => {
      if (playerPos.z > 360) {
        const pulse = 0.85 + 0.22 * Math.sin(timeSec * 3.4);
        t1Beacon.scale.setScalar(pulse);
        if (playerPos.y > 82) {
          balFlame.scale.setScalar(0.9 + 0.18 * Math.sin(timeSec * 9.0));
          for (let i = 0; i < dinnerFlames.length; i++) {
            const sc = (candleDinnerActive ? 1.25 : 0.9) + Math.sin(timeSec * 12 + i * 2) * 0.18;
            dinnerFlames[i].scale.setScalar(sc);
          }
        }
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
