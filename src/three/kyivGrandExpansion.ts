import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { venetianBridgeHeightAt, type BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';
import type { ApartmentState } from '../types/scene';
import { markDynamic } from './sceneOptimizer';

export const ICE_RACE_CHECKPOINTS: [number, number][] = [
  [74, 150],
  [88, 194],
  [114, 178],
  [116, 128],
  [102, 86],
  [74, 112],
];

export interface KyivGrandExpansionRig {
  isNearJkLift: (pos: THREE.Vector3) => boolean;
  setJkLiftHeight: (y: number, doorsClosed: boolean) => void;
  isNearTuningGarage: (pos: THREE.Vector3) => boolean;
  isNearMailbox: (pos: THREE.Vector3) => boolean;
  isNearStadiumPenalty: (pos: THREE.Vector3) => boolean;
  shootPenaltyKick: () => { scored: boolean };
  isNearLavraBinocular: (pos: THREE.Vector3) => boolean;
  isNearMotherlandLift: (pos: THREE.Vector3) => boolean;
  setMotherlandLiftHeight: (y: number, doorsClosed: boolean) => void;
  isNearHydroparkMetroTrain: (pos: THREE.Vector3) => boolean;
  setHydroparkTrainOffset: (offsetX: number) => void;
  isNearDniproMetroTrain: (pos: THREE.Vector3) => boolean;
  setDniproTrainOffset: (offsetZ: number) => void;
  isNearKontraktovaMetroTrain: (pos: THREE.Vector3) => boolean;
  setKontraktovaTrainOffset: (offsetZ: number) => void;
  isNearPoshtovaMetroTrain: (pos: THREE.Vector3) => boolean;
  setPoshtovaTrainOffset: (offsetZ: number) => void;
  isNearMaidanMetroTrain: (pos: THREE.Vector3) => boolean;
  setMaidanTrainOffset: (offsetZ: number) => void;
  isNearKhreshchatykMetroTrain: (pos: THREE.Vector3) => boolean;
  setKhreshchatykTrainOffset: (offsetZ: number) => void;
  isNearArsenalnaMetroTrain: (pos: THREE.Vector3) => boolean;
  setArsenalnaTrainOffset: (offsetZ: number) => void;
  isNearOlimpiyskaMetroTrain: (pos: THREE.Vector3) => boolean;
  setOlimpiyskaTrainOffset: (offsetZ: number) => void;
  setBridgeMetroCar: (visible: boolean, worldX: number) => void;
  isNearHydroparkGym: (pos: THREE.Vector3) => boolean;
  isNearIceTrackStart: (pos: THREE.Vector3) => boolean;
  setIceRaceCheckpoint: (idx: number | null) => void;
  setApartmentState: (state: ApartmentState) => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

export function buildKyivGrandExpansion(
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
): KyivGrandExpansionRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivGrandExpansion';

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
    pineGreenMat,
    trunkMat,
  } = mats;

  const addParkBenchMesh = (
    parent: THREE.Group,
    bx: number,
    by: number,
    bz: number,
    yaw: number,
    registerSpot = true,
  ) => {
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);
    bg.rotation.y = yaw;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.1, 0.56)), warmWoodMat);
    seat.position.set(0, 0.48, 0);
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.48, 0.08)), warmWoodMat);
    back.position.set(0, 0.8, -0.24);
    back.rotation.x = -0.15;
    [-0.92, 0.92].forEach((lx) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.48, 0.52)), darkIronMat);
      leg.position.set(lx, 0.24, 0);
      bg.add(leg);
    });
    parent.add(bg);
    if (registerSpot) {
      benchSpots.push({ x: bx, y: by, z: bz, yaw });
    }
  };

  const addSnowyPine = (parent: THREE.Group, px: number, py: number, pz: number, scale = 1.0) => {
    const tr = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.15 * scale, 0.22 * scale, 1.7 * scale, 6)),
      trunkMat,
    );
    tr.position.set(px, py + 0.85 * scale, pz);
    const c1 = new THREE.Mesh(
      track(new THREE.ConeGeometry(1.35 * scale, 2.7 * scale, 8)),
      pineGreenMat,
    );
    c1.position.set(px, py + 2.4 * scale, pz);
    const c2 = new THREE.Mesh(
      track(new THREE.ConeGeometry(1.0 * scale, 2.2 * scale, 8)),
      pineGreenMat,
    );
    c2.position.set(px, py + 3.7 * scale, pz);
    const sn = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.95 * scale, 1.35 * scale, 8)),
      snowMat,
    );
    sn.position.set(px, py + 4.35 * scale, pz);
    parent.add(tr, c1, c2, sn);
  };

  const addLanternPost = (parent: THREE.Group, lx: number, ly: number, lz: number, lightDist = 20) => {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.14, 4.2, 8)), darkIronMat);
    pole.position.set(lx, ly + 2.1, lz);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.12, 0.12)), darkIronMat);
    arm.position.set(lx, ly + 4.18, lz);
    const globe = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 10, 8)), lampBulbMat);
    globe.position.set(lx, ly + 4.35, lz);
    parent.add(pole, arm, globe);
    registerLight(lx, ly + 4.3, lz, 0xffd27d, 2.0, lightDist, 1.4, 0.9);
  };

  const graniteMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.78, metalness: 0.1 }),
  );
  const brickMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeBrick, roughness: 0.82, metalness: 0.05 }),
  );
  const crimsonMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCrimson, roughness: 0.76, metalness: 0.06 }),
  );
  const crimsonSolidMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCrimson, color: 0xa12c33, roughness: 0.78, metalness: 0.05 }),
  );
  const eliteTowerMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeEliteTower,
      roughness: 0.42,
      metalness: 0.35,
    }),
  );
  const bronzeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4b3f35, roughness: 0.38, metalness: 0.75 }),
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xdbe4ee, roughness: 0.28, metalness: 0.84 }),
  );
  const turfSnowMat = track(
    new THREE.MeshStandardMaterial({ map: textures.winterParkTurf, color: 0x3b8c58, roughness: 0.88, metalness: 0.04 }),
  );
  const whiteLineMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }),
  );
  const blueMailMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.45, metalness: 0.25 }),
  );
  const yellowMailMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.45, metalness: 0.25 }),
  );
  const coneOrangeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.35,
      roughness: 0.45,
    }),
  );
  const neonPurpleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );
  const turquoiseMat = track(
    new THREE.MeshStandardMaterial({ map: textures.baroqueTurquoisePlaster, color: 0x168f86, roughness: 0.62, metalness: 0.08 }),
  );
  const metroBodyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.roofSlate, color: 0x64748b, roughness: 0.52, metalness: 0.38 }),
  );
  const metroTrainBlue = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0x2563eb, roughness: 0.35, metalness: 0.3 }),
  );

  const makeSignMat = (tex: THREE.Texture, emissiveIntensity = 0.72) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity,
        roughness: 0.35,
      }),
    );

  // Reusable local steam sprites for cafes & perepichka
  const steamSprites: { sprite: THREE.Sprite; baseY: number; phase: number }[] = [];
  const steamMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  const addSteamEmitter = (x: number, baseY: number, z: number, count = 3) => {
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Sprite(steamMat);
      sp.position.set(x + (i - 1) * 0.16, baseY, z);
      sp.scale.set(0.9, 0.9, 1);
      root.add(sp);
      steamSprites.push({ sprite: sp, baseY, phase: i / count });
    }
  };

  // =========================================================================
  // 1. ЭЛИТНЫЙ ЖК «ПОДІЛ SKY RESIDENCE» (x: -44..22, z: 326..406)
  // =========================================================================
  const jkGrp = new THREE.Group();
  // Base paved courtyard deck
  const jkCourtyard = new THREE.Mesh(track(new THREE.BoxGeometry(66, 0.14, 80)), graniteMat);
  jkCourtyard.position.set(-11, 0.05, 366);
  jkCourtyard.receiveShadow = true;
  jkGrp.add(jkCourtyard);

  // Entrance perimeter wall + arch at z = 326.5 (wide car/foot gate x: -14.8..-7.2)
  const jkWallL = new THREE.Mesh(track(new THREE.BoxGeometry(28, 3.2, 0.8)), graniteMat);
  jkWallL.position.set(-29, 1.6, 326.5);
  const jkWallR = new THREE.Mesh(track(new THREE.BoxGeometry(28, 3.2, 0.8)), graniteMat);
  jkWallR.position.set(7.5, 1.6, 326.5);
  const jkArchTop = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 1.6, 1.4)), creamStoneMat);
  jkArchTop.position.set(-11, 4.9, 326.5);
  const jkArchSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.8, 1.15, 0.18)),
    makeSignMat(textures.eliteJkSign, 0.8),
  );
  jkArchSign.position.set(-11, 4.9, 325.7);
  const jkArchSignBack = jkArchSign.clone();
  jkArchSignBack.position.z = 327.3;
  jkArchSignBack.rotation.y = Math.PI;
  const jkPillarL = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 4.6, 1.4)), graniteMat);
  jkPillarL.position.set(-15.5, 2.3, 326.5);
  const jkPillarR = jkPillarL.clone();
  jkPillarR.position.x = -6.5;
  jkGrp.add(jkWallL, jkWallR, jkArchTop, jkArchSign, jkArchSignBack, jkPillarL, jkPillarR);
  colliders.push({ minX: -43.5, maxX: -15.0, minZ: 325.8, maxZ: 327.2 });
  colliders.push({ minX: -7.0, maxX: 21.5, minZ: 325.8, maxZ: 327.2 });

  // Animated Gate Barrier Arm (шлагбаум)
  const barrierPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 1.25, 0.36)), coneOrangeMat);
  barrierPost.position.set(-14.6, 0.62, 327.6);
  const barrierPivot = new THREE.Group();
  barrierPivot.position.set(-14.6, 1.08, 327.6);
  const barrierArm = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.12, 0.12)), ornamentRedMat);
  barrierArm.position.set(3.4, 0, 0);
  barrierPivot.add(barrierArm);
  jkGrp.add(barrierPost, barrierPivot);

  // Security Booth + Guard NPC
  const guardBooth = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 2.6, 2.4)), darkIronMat);
  guardBooth.position.set(-4.2, 1.3, 328.6);
  const boothWin = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.1, 2.46)), warmGlassMat);
  boothWin.position.set(-4.2, 1.7, 328.6);
  jkGrp.add(guardBooth, boothWin);
  colliders.push({ minX: -5.5, maxX: -2.9, minZ: 327.3, maxZ: 329.9 });
  const jkGuardNpc = createNpcPerson({ coatColor: 0x0f172a, hatColor: 0x1e293b, hairColor: 0x334155 });
  jkGuardNpc.group.position.set(-6.0, 0.08, 328.5);
  jkGuardNpc.group.rotation.y = Math.PI * 0.85;
  disposables.push(jkGuardNpc);
  jkGrp.add(jkGuardNpc.group);

  // Courtyard Illuminated Fountain at (-11, 0, 350)
  const jkFountBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.8, 0.65, 24)), graniteMat);
  jkFountBase.position.set(-11, 0.32, 350);
  const jkFountWater = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.8, 2.8, 0.2, 24)),
    ornamentCyanMat,
  );
  jkFountWater.position.set(-11, 0.62, 350);
  const jkFountSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 2.8, 12)), ornamentGoldMat);
  jkFountSpire.position.set(-11, 2.0, 350);
  jkGrp.add(jkFountBase, jkFountWater, jkFountSpire);
  colliders.push({ minX: -14.5, maxX: -7.5, minZ: 346.5, maxZ: 353.5 });
  registerLight(-11, 3.4, 350, 0x38bdf8, 1.9, 26, 1.4);

  // Courtyard Winter Pines & Benches
  [
    [-22, 344],
    [-22, 356],
    [0, 344],
    [0, 356],
    [-34, 340],
    [12, 340],
  ].forEach(([px, pz]) => {
    const tr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 6)), trunkMat);
    tr.position.set(px, 0.9, pz);
    const cn = new THREE.Mesh(track(new THREE.ConeGeometry(1.3, 3.8, 8)), pineGreenMat);
    cn.position.set(px, 3.2, pz);
    const sn = new THREE.Mesh(track(new THREE.ConeGeometry(1.18, 1.6, 8)), snowMat);
    sn.position.set(px, 4.3, pz);
    jkGrp.add(tr, cn, sn);
  });
  benchSpots.push(
    { x: -17.5, y: 0.08, z: 350, yaw: Math.PI * 0.5 },
    { x: -4.5, y: 0.08, z: 350, yaw: -Math.PI * 0.5 },
  );

  // VIP Covered Supercar Parking Canopy (x: 10, z: 344) + 2 static luxury supercars
  const vipCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(11, 0.25, 10)), clearGlassMat);
  vipCanopy.position.set(11, 3.4, 344);
  jkGrp.add(vipCanopy);
  [6, 16].forEach((px) => {
    [339.5, 348.5].forEach((pz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 3.4, 8)), darkIronMat);
      col.position.set(px, 1.7, pz);
      jkGrp.add(col);
    });
  });
  [
    { x: 8.6, z: 344, col: 0xdc2626 },
    { x: 13.4, z: 344, col: 0xfbbf24 },
  ].forEach((sc) => {
    const carMat = track(new THREE.MeshStandardMaterial({ color: sc.col, roughness: 0.2, metalness: 0.78 }));
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.68, 4.4)), carMat);
    body.position.set(sc.x, 0.58, sc.z);
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 0.52, 2.2)), clearGlassMat);
    cabin.position.set(sc.x, 1.15, sc.z - 0.15);
    jkGrp.add(body, cabin);
    colliders.push({ minX: sc.x - 1.1, maxX: sc.x + 1.1, minZ: sc.z - 2.3, maxZ: sc.z + 2.3 });
  });

  // Side High-Rise Towers (West 24m, East 30m)
  const addJkSideTower = (cx: number, cz: number, w: number, d: number, h: number) => {
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), eliteTowerMat);
    body.position.set(cx, h / 2, cz);
    body.castShadow = true;
    const crown = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.5, 0.6, d + 0.5)), goldMat);
    crown.position.set(cx, h + 0.3, cz);
    const topLed = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.2, 0.28, d + 0.2)), lampBulbMat);
    topLed.position.set(cx, h - 0.35, cz);
    jkGrp.add(body, crown, topLed);
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };
  addJkSideTower(-32, 368, 14, 16, 24);
  addJkSideTower(14, 370, 12, 16, 30);

  // Central Walkable Flagship Tower: 1F Lobby (y=0) + Penultimate Apartment (y=18.0) + Penthouse Terrace (y=24.0)
  const jkLobbyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(22.2, 0.2, 20.2)), marbleFloorMat);
  jkLobbyFloor.position.set(-7, 0.1, 376);
  const jkLobbyCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(22.6, 0.4, 20.6)), creamStoneMat);
  jkLobbyCeiling.position.set(-7, 5.2, 376);
  // 1F walls with open grand entrance at z = 366, x: -11..-3
  const jkLWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 5.2, 20.6)), eliteTowerMat);
  jkLWall.position.set(-18.1, 2.6, 376);
  const jkRWall = jkLWall.clone();
  jkRWall.position.x = 4.1;
  const jkBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(22.6, 5.2, 0.6)), eliteTowerMat);
  jkBackWall.position.set(-7, 2.6, 386.1);
  const jkFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 5.2, 0.6)), eliteTowerMat);
  jkFrontL.position.set(-14.7, 2.6, 366.0);
  const jkFrontR = jkFrontL.clone();
  jkFrontR.position.x = 0.7;
  const jkPortico = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.45, 3.0)), goldMat);
  jkPortico.position.set(-7, 4.9, 364.6);
  jkGrp.add(jkLobbyFloor, jkLobbyCeiling, jkLWall, jkRWall, jkBackWall, jkFrontL, jkFrontR, jkPortico);

  colliders.push(
    { minX: -18.5, maxX: -17.6, minZ: 365.5, maxZ: 386.5, minY: 0, maxY: 27 },
    { minX: 3.6, maxX: 4.5, minZ: 365.5, maxZ: 386.5, minY: 0, maxY: 27 },
    { minX: -18.5, maxX: 4.5, minZ: 385.6, maxZ: 386.5, minY: 0, maxY: 27 },
    { minX: -18.5, maxX: -11.1, minZ: 365.5, maxZ: 366.4, minY: 0, maxY: 6.5 },
    { minX: -2.9, maxX: 4.5, minZ: 365.5, maxZ: 366.4, minY: 0, maxY: 6.5 },
  );

  // Lower Tower Shell (y: 5.2 .. 17.68) below Penultimate Apartment
  const jkLowerBody = new THREE.Mesh(track(new THREE.BoxGeometry(22.4, 12.48, 20.4)), eliteTowerMat);
  jkLowerBody.position.set(-7, 11.44, 376);
  jkLowerBody.castShadow = true;

  // Penultimate Floor Luxury Apartment Structural Slab (top y = 18.0) & Ceiling Slab (y = 22.6..23.6)
  const aptFloorSlab = new THREE.Mesh(track(new THREE.BoxGeometry(22.2, 0.34, 20.2)), woodFloorMat);
  aptFloorSlab.position.set(-7, 17.83, 376);
  aptFloorSlab.receiveShadow = true;
  const aptCeilingFacade = new THREE.Mesh(track(new THREE.BoxGeometry(22.6, 1.0, 20.6)), eliteTowerMat);
  aptCeilingFacade.position.set(-7, 23.1, 376);
  const jkPenthouseFloor = new THREE.Mesh(track(new THREE.BoxGeometry(22.8, 0.4, 20.8)), marbleFloorMat);
  jkPenthouseFloor.position.set(-7, 23.8, 376);
  jkPenthouseFloor.receiveShadow = true;
  jkGrp.add(jkLowerBody, aptFloorSlab, aptCeilingFacade, jkPenthouseFloor);

  // Penultimate Apartment Panoramic Glass Walls + Gold Corner Columns & Mullions (y: 18.0..22.6)
  const aptGlassMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xbfe0ff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
  );
  const aptGlassS = new THREE.Mesh(track(new THREE.BoxGeometry(22.2, 4.6, 0.16)), aptGlassMat);
  aptGlassS.position.set(-7, 20.3, 366.0);
  const aptGlassN = aptGlassS.clone();
  aptGlassN.position.z = 386.0;
  const aptGlassE = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 4.6, 20.0)), aptGlassMat);
  aptGlassE.position.set(4.0, 20.3, 376);
  const aptGlassW = aptGlassE.clone();
  aptGlassW.position.x = -18.0;
  jkGrp.add(aptGlassS, aptGlassN, aptGlassE, aptGlassW);

  // Architectural Gold/Iron Facade Mullions + Corner Pillars around Penultimate Apartment
  const mullionGeo = track(new THREE.BoxGeometry(0.26, 4.65, 0.26));
  for (let mx = -18.0; mx <= 4.0; mx += 4.4) {
    [366.0, 386.0].forEach((mz) => {
      const m = new THREE.Mesh(mullionGeo, goldMat);
      m.position.set(mx, 20.3, mz);
      jkGrp.add(m);
    });
  }
  for (let mz = 370.0; mz <= 382.0; mz += 4.0) {
    [-18.0, 4.0].forEach((mx) => {
      const m = new THREE.Mesh(mullionGeo, goldMat);
      m.position.set(mx, 20.3, mz);
      jkGrp.add(m);
    });
  }
  // Solid Apartment South Glass Collider + Elevator Backing Wall
  colliders.push(
    { minX: -18.5, maxX: 4.5, minZ: 365.5, maxZ: 366.4, minY: 16.5, maxY: 22.5 },
  );

  // Walkable Furnished Luxury Apartment Interior (y = 18.0)
  const aptSofaMat = track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 }));
  const aptRugMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92 }));
  const aptBedClothMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  const aptPillowMat = track(new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.8 }));
  const aptTvMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
  );
  const aptFireMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.9,
      roughness: 0.25,
    }),
  );

  // 1) Living Room Area Rug + Corner Velvet Sofa + Coffee Table
  const aptRug = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.04, 5.2)), aptRugMat);
  aptRug.position.set(-5.8, 18.02, 370.8);
  const aptSofaSeat = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.55, 1.35)), aptSofaMat);
  aptSofaSeat.position.set(-6.4, 18.28, 372.5);
  const aptSofaBack = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.95, 0.3)), aptSofaMat);
  aptSofaBack.position.set(-6.4, 18.55, 373.05);
  const aptSofaChaise = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.55, 2.3)), aptSofaMat);
  aptSofaChaise.position.set(-4.72, 18.28, 371.6);
  const aptCoffeeTable = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.42, 1.2)), warmWoodMat);
  aptCoffeeTable.position.set(-6.6, 18.21, 369.7);
  const aptCandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 8)), ornamentGoldMat);
  aptCandle.position.set(-6.6, 18.53, 369.7);
  jkGrp.add(aptRug, aptSofaSeat, aptSofaBack, aptSofaChaise, aptCoffeeTable, aptCandle);
  colliders.push(
    { minX: -9.0, maxX: -3.9, minZ: 371.7, maxZ: 373.4, minY: 16.5, maxY: 20.5 },
    { minX: -7.8, maxX: -5.4, minZ: 369.0, maxZ: 370.4, minY: 16.5, maxY: 20.5 },
  );

  // 2) Media Wall, Wide Flat-Screen TV & Glowing Fireplace Hearth
  const aptMediaWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.3, 6.2)), creamStoneMat);
  aptMediaWall.position.set(-11.2, 20.15, 370.8);
  const aptTvScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.55, 2.8)), aptTvMat);
  aptTvScreen.position.set(-10.9, 20.35, 370.8);
  const aptHearth = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.65, 2.0)), aptFireMat);
  aptHearth.position.set(-10.9, 18.5, 370.8);
  jkGrp.add(aptMediaWall, aptTvScreen, aptHearth);
  colliders.push({ minX: -11.6, maxX: -10.8, minZ: 367.6, maxZ: 374.0, minY: 16.5, maxY: 22.5 });

  // 3) Apartment Corner Christmas Tree at (2.2, 18.0, 368.0)
  const aptTreeBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 0.7, 8)), trunkMat);
  aptTreeBase.position.set(2.2, 18.35, 368.0);
  const aptTreeC1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 1.9, 10)), pineGreenMat);
  aptTreeC1.position.set(2.2, 19.3, 368.0);
  const aptTreeC2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.8, 1.5, 10)), pineGreenMat);
  aptTreeC2.position.set(2.2, 20.4, 368.0);
  const aptTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), ornamentGoldMat);
  aptTreeStar.position.set(2.2, 21.3, 368.0);
  jkGrp.add(aptTreeBase, aptTreeC1, aptTreeC2, aptTreeStar);
  colliders.push({ minX: 1.2, maxX: 3.2, minZ: 367.0, maxZ: 369.0, minY: 16.5, maxY: 22.0 });

  // 4) Designer Kitchen & Marble Breakfast Island (x: -11..-2.5, z: 379..385)
  const aptKitCounter = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.96, 1.25)), marbleFloorMat);
  aptKitCounter.position.set(-6.6, 18.48, 384.6);
  const aptKitCabs = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.15, 0.75)), warmWoodMat);
  aptKitCabs.position.set(-5.8, 20.75, 384.9);
  const aptFridge = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 2.35, 1.1)), metroBodyMat);
  aptFridge.position.set(-10.1, 19.18, 384.6);
  const aptIsland = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.98, 1.35)), marbleFloorMat);
  aptIsland.position.set(-6.5, 18.49, 380.4);
  const aptEspresso = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 0.45)), darkIronMat);
  aptEspresso.position.set(-7.6, 19.25, 380.4);
  [-7.8, -6.5, -5.2].forEach((sx) => {
    const stool = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.68, 10)), warmWoodMat);
    stool.position.set(sx, 18.34, 379.45);
    jkGrp.add(stool);
  });
  jkGrp.add(aptKitCounter, aptKitCabs, aptFridge, aptIsland, aptEspresso);
  colliders.push(
    { minX: -11.0, maxX: -2.4, minZ: 383.8, maxZ: 385.8, minY: 16.5, maxY: 22.0 },
    { minX: -8.7, maxX: -4.3, minZ: 379.6, maxZ: 381.2, minY: 16.5, maxY: 21.0 },
  );

  // Interactive Home Espresso & Breakfast Bar inside Nikita's Apartment
  shopZones.push({
    x: -6.5,
    y: 18.0,
    z: 378.8,
    radius: 3.4,
    info: {
      shopId: 'jk_apartment_kitchen',
      title: 'Кухня квартири Нікіти · Sky Residence',
      cashierName: 'Домашній бар',
      items: [
        { id: 'apt_cappuccino', name: 'Домашній капучино з кавомашини', price: 0, hpRestore: 25, kind: 'drink' },
        { id: 'apt_breakfast', name: 'Теплий сніданок: тости і яйця Бенедикт', price: 0, hpRestore: 45, kind: 'food' },
        { id: 'apt_mandarins', name: 'Святкові мандарини з холодильника', price: 0, hpRestore: 20, kind: 'food' },
      ],
    },
  });

  // 5) Bedroom Suite (x: -2..3.6, z: 376..385)
  const aptBedDivider = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.3, 6.2)), warmWoodMat);
  aptBedDivider.position.set(-2.0, 20.15, 382.5);
  const aptBedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.45, 3.3)), warmWoodMat);
  aptBedFrame.position.set(1.2, 18.22, 382.5);
  const aptDuvet = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 0.34, 2.7)), aptBedClothMat);
  aptDuvet.position.set(1.2, 18.58, 382.2);
  const aptHeadboard = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 1.35, 0.28)), warmWoodMat);
  aptHeadboard.position.set(1.2, 18.95, 384.15);
  [0.55, 1.85].forEach((px) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.22, 0.52)), aptPillowMat);
    pil.position.set(px, 18.82, 383.6);
    jkGrp.add(pil);
  });
  const aptWardrobe = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.9, 3.2)), warmWoodMat);
  aptWardrobe.position.set(3.25, 19.45, 377.4);
  jkGrp.add(aptBedDivider, aptBedFrame, aptDuvet, aptHeadboard, aptWardrobe);
  colliders.push(
    { minX: -2.3, maxX: -1.7, minZ: 379.3, maxZ: 385.8, minY: 16.5, maxY: 22.5 },
    { minX: -0.3, maxX: 2.7, minZ: 380.7, maxZ: 384.5, minY: 16.5, maxY: 21.0 },
    { minX: 2.6, maxX: 3.9, minZ: 375.7, maxZ: 379.1, minY: 16.5, maxY: 22.0 },
  );

  // Warm Apartment Ceiling Lights + Chandelier Fixtures
  const aptCeilingLampMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 1.8,
      roughness: 0.3,
    }),
  );
  const aptChandelier = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.72, 0.16, 16)), aptCeilingLampMat);
  aptChandelier.position.set(-6.2, 22.32, 371.5);
  const aptBedroomLamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.45, 0.14, 12)), aptCeilingLampMat);
  aptBedroomLamp.position.set(0.8, 22.32, 381.5);
  jkGrp.add(aptChandelier, aptBedroomLamp);
  registerLight(-6.2, 22.0, 371.5, 0xffe4b5, 2.8, 22, 1.3, 2.4);
  registerLight(0.8, 22.0, 381.5, 0xffd27d, 2.2, 18, 1.4, 1.8);

  // Penthouse Glass Balustrades (minY: 23.5, maxY: 26.5) + Pergola + Lounge
  const phRailS = new THREE.Mesh(track(new THREE.BoxGeometry(22.6, 1.25, 0.25)), clearGlassMat);
  phRailS.position.set(-7, 24.65, 365.8);
  const phRailN = phRailS.clone();
  phRailN.position.z = 386.2;
  const phRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 1.25, 20.4)), clearGlassMat);
  phRailW.position.set(-18.2, 24.65, 376);
  const phRailE = phRailW.clone();
  phRailE.position.x = 4.2;
  jkGrp.add(phRailS, phRailN, phRailW, phRailE);
  colliders.push(
    { minX: -18.5, maxX: 4.5, minZ: 365.3, maxZ: 366.2, minY: 23.4, maxY: 27.0 },
  );

  // Penthouse Pergola, Sky Lounge Sofas & Decorative Crown Spire
  const phPergola = new THREE.Mesh(track(new THREE.BoxGeometry(11, 0.28, 7)), darkIronMat);
  phPergola.position.set(-4, 27.2, 379);
  [-9.2, 1.2].forEach((px) => {
    [375.8, 382.2].forEach((pz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8)), goldMat);
      col.position.set(px, 25.6, pz);
      jkGrp.add(col);
    });
  });
  const phSofa = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.72, 1.2)), warmWoodMat);
  phSofa.position.set(-4, 24.36, 381.4);
  const phSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.0, 1.1, 0.18)),
    makeSignMat(textures.eliteJkSign, 0.9),
  );
  phSign.position.set(-4, 27.9, 375.4);
  jkGrp.add(phPergola, phSofa, phSign);
  registerLight(-4, 26.8, 379, 0xfde68a, 2.2, 26, 1.3);

  // Lobby Concierge Desk + ShopZone
  const conciergeDesk = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 1.1, 1.2)), warmWoodMat);
  conciergeDesk.position.set(-3, 0.55, 381);
  jkGrp.add(conciergeDesk);
  colliders.push({ minX: -5.0, maxX: -1.0, minZ: 380.2, maxZ: 381.8, minY: 0, maxY: 2 });
  const conciergeNpc = createNpcPerson({ coatColor: 0x0f172a, hatColor: -1, hairColor: 0xfde047 });
  conciergeNpc.group.position.set(-3, 0.12, 382.5);
  disposables.push(conciergeNpc);
  jkGrp.add(conciergeNpc.group);
  registerLight(-7, 4.4, 376, 0xfef3c7, 2.2, 24, 1.4);

  shopZones.push({
    x: -3,
    y: 0,
    z: 378.5,
    radius: 4.5,
    info: {
      shopId: 'jk_concierge',
      title: 'Консьєрж-бар «Sky Residence»',
      cashierName: 'Консьєрж Марк',
      items: [
        { id: 'jk_espresso', name: 'Елітне еспресо Arabica', price: 95, hpRestore: 22, kind: 'drink' },
        { id: 'jk_croissant', name: 'Трюфельний круасан', price: 145, hpRestore: 35, kind: 'food' },
        { id: 'jk_roses', name: 'Преміум букет для Насті', price: 420, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  // JK Panoramic Glass Lift Shaft at (-15, y, 376) — serves 1F Lobby (0m) <-> Apartment (18.0m) <-> Penthouse (24.0m)
  const liftPillarGeo = track(new THREE.BoxGeometry(0.16, 27.0, 0.16));
  [
    [-16.25, 374.75],
    [-16.25, 377.25],
    [-13.75, 374.75],
    [-13.75, 377.25],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(liftPillarGeo, goldMat);
    post.position.set(px, 13.5, pz);
    jkGrp.add(post);
  });
  const jkLiftBackPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 27.0, 2.4)), clearGlassMat);
  jkLiftBackPanel.position.set(-16.25, 13.5, 376);
  const jkLiftCabin = new THREE.Group();
  jkLiftCabin.position.set(-15, 18.0, 376);
  const jkLiftFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.16, 2.2)), goldMat);
  jkLiftFloor.position.y = 0.08;
  const jkLiftRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.16, 2.2)), lampBulbMat);
  jkLiftRoof.position.y = 2.6;
  const jkLiftDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.4, 1.9)), clearGlassMat);
  jkLiftDoor.position.set(1.06, 1.3, 0);
  jkLiftCabin.add(jkLiftFloor, jkLiftRoof, jkLiftDoor);
  jkGrp.add(jkLiftBackPanel, jkLiftCabin);

  root.add(jkGrp);

  // =========================================================================
  // 2. ТЮНІНГ-АТЕЛЬЄ «ПОДІЛ КАСТОМ» (x: 8..22, z: 294..316)
  // =========================================================================
  const tuningGrp = new THREE.Group();
  const tgBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 5.2, 20)), brickMat);
  tgBack.position.set(21.4, 2.6, 305);
  const tgNorth = new THREE.Mesh(track(new THREE.BoxGeometry(13.5, 5.2, 0.8)), brickMat);
  tgNorth.position.set(15.2, 2.6, 314.6);
  const tgSouth = tgNorth.clone();
  tgSouth.position.z = 295.4;
  const tgRoof = new THREE.Mesh(track(new THREE.BoxGeometry(14.5, 0.5, 20.6)), darkIronMat);
  tgRoof.position.set(15.0, 5.35, 305);
  const tgRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(14.2, 0.18, 20.2)), snowMat);
  tgRoofSnow.position.set(15.0, 5.7, 305);
  const tgSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.35, 9.6)),
    makeSignMat(textures.tuningGarageSign, 0.88),
  );
  tgSign.position.set(7.9, 5.1, 305);
  const tgFloor = new THREE.Mesh(track(new THREE.BoxGeometry(13.2, 0.1, 19)), marbleFloorMat);
  tgFloor.position.set(14.8, 0.05, 305);

  // Hydraulic Car Lift & Demo Show Car + Neon Tubes
  const liftBase = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.15, 2.4)), coneOrangeMat);
  liftBase.position.set(14.8, 0.72, 305);
  const liftColL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 2.8, 0.32)), darkIronMat);
  liftColL.position.set(14.8, 1.4, 303.2);
  const liftColR = liftColL.clone();
  liftColR.position.z = 306.8;
  const demoCarMat = track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.22, metalness: 0.8 }));
  const demoBody = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 0.68, 1.9)), demoCarMat);
  demoBody.position.set(14.8, 1.15, 305);
  const demoNeon = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.1, 2.0)), neonPurpleMat);
  demoNeon.position.set(14.8, 0.8, 305);

  // Tire stacks
  const tireGeo = track(new THREE.TorusGeometry(0.36, 0.14, 10, 18));
  for (let i = 0; i < 4; i++) {
    const tire = new THREE.Mesh(tireGeo, darkIronMat);
    tire.rotation.x = Math.PI * 0.5;
    tire.position.set(18.6, 0.18 + i * 0.28, 298.0);
    tuningGrp.add(tire);
  }
  const mechanicNpc = createNpcPerson({ coatColor: 0x1d4ed8, hatColor: 0x0f172a, hairColor: 0x111827 });
  mechanicNpc.group.position.set(12.2, 0.08, 301.2);
  mechanicNpc.group.rotation.y = Math.PI * 0.45;
  disposables.push(mechanicNpc);
  tuningGrp.add(
    tgBack,
    tgNorth,
    tgSouth,
    tgRoof,
    tgRoofSnow,
    tgSign,
    tgFloor,
    liftBase,
    liftColL,
    liftColR,
    demoBody,
    demoNeon,
    mechanicNpc.group,
  );
  colliders.push(
    { minX: 20.6, maxX: 22.2, minZ: 295, maxZ: 315 },
    { minX: 8.5, maxX: 21.8, minZ: 314.0, maxZ: 315.2 },
    { minX: 8.5, maxX: 21.8, minZ: 294.8, maxZ: 296.0 },
    { minX: 12.6, maxX: 17.0, minZ: 303.6, maxZ: 306.4 },
  );
  registerLight(13.5, 4.4, 305, 0xa855f7, 2.2, 22, 1.4);
  root.add(tuningGrp);

  // =========================================================================
  // 3. «КИЇВСЬКА ПЕРЕПІЧКА» & ГОЛОВПОШТАМТ MAILBOX
  // =========================================================================
  const perepichkaGrp = new THREE.Group();
  const pkBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 3.2, 4.4)), brickMat);
  pkBody.position.set(11.8, 1.6, -260);
  const pkRoof = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 0.35, 4.9)), darkIronMat);
  pkRoof.position.set(11.8, 3.35, -260);
  const pkRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(3.7, 0.16, 4.7)), snowMat);
  pkRoofSnow.position.set(11.8, 3.6, -260);
  const pkWindow = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.35, 2.4)), warmGlassMat);
  pkWindow.position.set(10.05, 1.55, -260);
  const pkSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.9, 4.0)),
    makeSignMat(textures.perepichkaSign, 0.9),
  );
  pkSign.position.set(9.95, 2.95, -260);
  perepichkaGrp.add(pkBody, pkRoof, pkRoofSnow, pkWindow, pkSign);
  colliders.push({ minX: 10.0, maxX: 13.6, minZ: -262.3, maxZ: -257.7 });
  addSteamEmitter(10.1, 2.0, -260, 3);
  registerLight(8.5, 3.0, -260, 0xfbbf24, 1.8, 18, 1.4);

  [
    [8.8, -260.0],
    [7.8, -260.6],
    [7.0, -259.6],
  ].forEach(([nx, nz], idx) => {
    const qNpc = createNpcPerson({
      coatColor: idx === 0 ? 0x991b1b : idx === 1 ? 0x1e3a8a : 0x065f46,
      hatColor: 0x1e293b,
      hairColor: 0x3b2f2f,
    });
    qNpc.group.position.set(nx, 0.08, nz);
    qNpc.group.rotation.y = -Math.PI * 0.5;
    disposables.push(qNpc);
    perepichkaGrp.add(qNpc.group);
  });
  shopZones.push({
    x: 8.6,
    y: 0,
    z: -260,
    radius: 4.5,
    info: {
      shopId: 'perepichka_kiosk',
      title: 'Легендарна «Київська перепічка»',
      cashierName: 'Продавчиня Ольга',
      items: [
        { id: 'pk_classic', name: 'Гаряча Київська перепічка', price: 45, hpRestore: 42, kind: 'food' },
        { id: 'pk_mulled', name: 'Карпатський глінтвейн', price: 75, hpRestore: 28, kind: 'drink' },
        { id: 'pk_cocoa', name: 'Гарячий шоколад з маршмеллоу', price: 65, hpRestore: 24, kind: 'drink' },
      ],
    },
  });
  root.add(perepichkaGrp);

  // Blue-Yellow Post Office Mailbox outside Glavposhtamt (11.2, 0, -177.5)
  const mailboxGrp = new THREE.Group();
  mailboxGrp.position.set(11.2, 0, -177.5);
  const mbPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.95, 10)), darkIronMat);
  mbPed.position.y = 0.48;
  const mbBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.72, 0.44)), blueMailMat);
  mbBox.position.y = 1.25;
  const mbTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.16, 0.48)), yellowMailMat);
  mbTrim.position.y = 1.56;
  mailboxGrp.add(mbPed, mbBox, mbTrim);
  root.add(mailboxGrp);

  // =========================================================================
  // 4. БЕССАРАБСЬКИЙ РИНОК (x: -28..-2, z: -288..-262) — FULL VAULTED ROOF + PLAZA TREES & BENCHES
  // =========================================================================
  const bessGrp = new THREE.Group();
  const besFloor = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.16, 26)), marbleFloorMat);
  besFloor.position.set(-15, 0.08, -275);

  const copperRoofMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2b6a58,
      roughness: 0.45,
      metalness: 0.32,
      side: THREE.DoubleSide,
    }),
  );
  const besSkylightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbe7ff,
      emissive: 0xffe4b5,
      emissiveIntensity: 0.34,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  );

  // Exterior perimeter cornice & Art Nouveau masonry walls
  const besWestWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 7.2, 26)), creamStoneMat);
  besWestWall.position.set(-27.5, 3.6, -275);
  const besSouthWall = new THREE.Mesh(track(new THREE.BoxGeometry(26, 7.2, 0.9)), creamStoneMat);
  besSouthWall.position.set(-15, 3.6, -287.5);
  // North entrance gap x: -18..-12 (z = -262.4) + Arch lintel above door
  const besNorthL = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 7.2, 0.9)), creamStoneMat);
  besNorthL.position.set(-22.8, 3.6, -262.4);
  const besNorthR = besNorthL.clone();
  besNorthR.position.x = -7.2;
  const besNorthLintel = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 2.2, 0.9)), creamStoneMat);
  besNorthLintel.position.set(-15, 6.1, -262.4);
  // East entrance gap z: -278..-272 (x = -2.4) + Arch lintel above door
  const besEastN = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 7.2, 9.6)), creamStoneMat);
  besEastN.position.set(-2.4, 3.6, -267.2);
  const besEastS = besEastN.clone();
  besEastS.position.z = -282.8;
  const besEastLintel = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.2, 6.8)), creamStoneMat);
  besEastLintel.position.set(-2.4, 6.1, -275);

  // Architectural Copper Cornice Ring at y = 7.3
  const besCornice = new THREE.Mesh(track(new THREE.BoxGeometry(27.2, 0.45, 27.2)), creamStoneMat);
  besCornice.position.set(-15, 7.25, -275);
  // Cut hollow cornice perimeter with 4 beams so skylight stays open inside!
  besCornice.visible = false;
  [
    [-15, 7.25, -262.2, 27.0, 0.48, 1.3],
    [-15, 7.25, -287.8, 27.0, 0.48, 1.3],
    [-27.8, 7.25, -275, 1.3, 0.48, 27.0],
    [-2.2, 7.25, -275, 1.3, 0.48, 27.0],
  ].forEach(([cx, cy, cz, cw, ch, cd]) => {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(cw, ch, cd)), creamStoneMat);
    beam.position.set(cx, cy, cz);
    bessGrp.add(beam);
  });

  // North & South Semi-Circular Arched Gable Pediments closing vault ends cleanly
  const besGableGeo = track(new THREE.CircleGeometry(12.6, 24, 0, Math.PI));
  const besGableN = new THREE.Mesh(besGableGeo, creamStoneMat);
  besGableN.position.set(-15, 7.2, -262.4);
  besGableN.scale.set(1, 0.56, 1);
  const besGableS = besGableN.clone();
  besGableS.position.z = -287.5;

  // True Upward Barrel-Vaulted Roof (TorusGeometry 0..PI always arches +Y in XY plane!)
  const ribGeo = track(new THREE.TorusGeometry(12.6, 0.24, 8, 24, Math.PI));
  [-287.0, -283.0, -279.0, -275.0, -271.0, -267.0, -263.0].forEach((rz) => {
    const rib = new THREE.Mesh(ribGeo, copperRoofMat);
    rib.position.set(-15, 7.2, rz);
    rib.scale.set(1, 0.56, 1);
    bessGrp.add(rib);
  });

  // Opaque Patinated-Copper Sloped Lower Roof Wings + Central DoubleSide Skylight Glass Panels
  const roofWingGeo = track(new THREE.BoxGeometry(7.0, 0.28, 26.2));
  const roofWingW = new THREE.Mesh(roofWingGeo, copperRoofMat);
  roofWingW.position.set(-24.7, 9.65, -275);
  roofWingW.rotation.z = 0.62;
  roofWingW.castShadow = true;
  const roofWingE = new THREE.Mesh(roofWingGeo, copperRoofMat);
  roofWingE.position.set(-5.3, 9.65, -275);
  roofWingE.rotation.z = -0.62;
  roofWingE.castShadow = true;

  // Snow drifts resting on lower eaves of Bessarabka
  const eaveSnowGeo = track(new THREE.BoxGeometry(3.8, 0.16, 26.0));
  const eaveSnowW = new THREE.Mesh(eaveSnowGeo, snowMat);
  eaveSnowW.position.set(-26.0, 8.8, -275);
  eaveSnowW.rotation.z = 0.62;
  const eaveSnowE = new THREE.Mesh(eaveSnowGeo, snowMat);
  eaveSnowE.position.set(-4.0, 8.8, -275);
  eaveSnowE.rotation.z = -0.62;

  // Central Pitched Glazed Skylight Roof Canopy (clearly visible from inside & outside!)
  const skylightSlopeGeo = track(new THREE.BoxGeometry(8.2, 0.14, 25.4));
  const skylightW = new THREE.Mesh(skylightSlopeGeo, besSkylightMat);
  skylightW.position.set(-18.6, 13.0, -275);
  skylightW.rotation.z = 0.34;
  const skylightE = new THREE.Mesh(skylightSlopeGeo, besSkylightMat);
  skylightE.position.set(-11.4, 13.0, -275);
  skylightE.rotation.z = -0.34;

  // Signature Central Clerestory Cupola Lantern + Spire on Bessarabka Ridge
  const lanternBase = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.4, 8.6)), copperRoofMat);
  lanternBase.position.set(-15, 14.5, -275);
  const lanternGlass = new THREE.Mesh(track(new THREE.BoxGeometry(4.3, 0.85, 7.6)), warmGlassMat);
  lanternGlass.position.set(-15, 14.6, -275);
  const lanternCap = new THREE.Mesh(track(new THREE.ConeGeometry(3.4, 2.2, 4)), copperRoofMat);
  lanternCap.rotation.y = Math.PI * 0.25;
  lanternCap.position.set(-15, 16.3, -275);
  const lanternSpire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.12, 2.0, 6)), goldMat);
  lanternSpire.position.set(-15, 18.1, -275);

  const besSignN = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.8, 1.3, 0.18)),
    makeSignMat(textures.bessarabkaSign, 0.8),
  );
  besSignN.position.set(-15, 6.2, -261.8);
  const besSignE = besSignN.clone();
  besSignE.position.set(-1.8, 6.2, -275);
  besSignE.rotation.y = Math.PI * 0.5;
  const besChandelier = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.18, 10, 24)), ornamentGoldMat);
  besChandelier.rotation.x = Math.PI * 0.5;
  besChandelier.position.set(-15, 6.2, -275);

  bessGrp.add(
    besFloor,
    besWestWall,
    besSouthWall,
    besNorthL,
    besNorthR,
    besNorthLintel,
    besEastN,
    besEastS,
    besEastLintel,
    besGableN,
    besGableS,
    roofWingW,
    roofWingE,
    eaveSnowW,
    eaveSnowE,
    skylightW,
    skylightE,
    lanternBase,
    lanternGlass,
    lanternCap,
    lanternSpire,
    besSignN,
    besSignE,
    besChandelier,
  );
  colliders.push(
    { minX: -28.0, maxX: -27.0, minZ: -288.0, maxZ: -262.0 },
    { minX: -28.0, maxX: -2.0, minZ: -288.0, maxZ: -287.0 },
    { minX: -28.0, maxX: -18.0, minZ: -262.9, maxZ: -261.9 },
    { minX: -12.0, maxX: -2.0, minZ: -262.9, maxZ: -261.9 },
    { minX: -2.9, maxX: -1.9, minZ: -272.0, maxZ: -262.0 },
    { minX: -2.9, maxX: -1.9, minZ: -288.0, maxZ: -278.0 },
  );

  // Surrounding Trees, Stone Planters, Benches & Warm Lanterns around Bessarabka Plaza
  [
    [-31.5, -257.5, 1.05],
    [-23.5, -257.2, 0.95],
    [-6.5, -257.2, 0.95],
    [1.5, -257.5, 1.05],
    [-32.2, -266.0, 1.0],
    [-32.2, -275.0, 1.1],
    [-29.2, -284.5, 0.95],
    [1.2, -290.5, 1.0],
    [2.0, -282.5, 0.92],
  ].forEach(([tx, tz, sc]) => addSnowyPine(bessGrp, tx, 0, tz, sc));

  addParkBenchMesh(bessGrp, -21.5, 0, -258.5, Math.PI);
  addParkBenchMesh(bessGrp, -8.5, 0, -258.5, Math.PI);
  addParkBenchMesh(bessGrp, -30.5, 0, -269.5, -Math.PI * 0.5);
  addParkBenchMesh(bessGrp, -30.5, 0, -280.5, -Math.PI * 0.5);

  addLanternPost(bessGrp, -25.0, 0, -259.2, 20);
  addLanternPost(bessGrp, -5.0, 0, -259.2, 20);
  addLanternPost(bessGrp, -0.2, 0, -268.5, 20);
  addLanternPost(bessGrp, -0.2, 0, -281.5, 20);

  // Expanded interior farmer stalls inside Bessarabka vaulted hall
  const stallMat = makeSignMat(textures.bessarabkaStallSign, 0.48);
  [
    [-21, -280],
    [-9, -280],
    [-21, -270],
    [-9, -270],
    [-15, -283.5],
  ].forEach(([sx, sz], idx) => {
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.25, 2.0)), stallMat);
    counter.position.set(sx, 0.62, sz);
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.25, 2.4)), brickMat);
    canopy.position.set(sx, 2.8, sz);
    const crateCol = idx % 3 === 0 ? 0xf59e0b : idx % 3 === 1 ? 0xef4444 : 0x22c55e;
    const crate = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 0.36, 0.9)),
      track(new THREE.MeshStandardMaterial({ color: crateCol, roughness: 0.72 })),
    );
    crate.position.set(sx - 1.0, 1.42, sz);
    const crate2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 0.36, 0.9)),
      track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 })),
    );
    crate2.position.set(sx + 1.0, 1.42, sz);
    bessGrp.add(counter, canopy, crate, crate2);
    colliders.push({ minX: sx - 2.2, maxX: sx + 2.2, minZ: sz - 1.1, maxZ: sz + 1.1 });
  });
  const besMerchant = createNpcPerson({ coatColor: 0x15803d, apronColor: 0xf8fafc, hatColor: 0x1f2937, hairColor: 0x92400e });
  besMerchant.group.position.set(-21, 0.12, -277.8);
  const besMerchant2 = createNpcPerson({ coatColor: 0xb91c1c, apronColor: 0xfef3c7, hatColor: 0x334155, hairColor: 0x78350f });
  besMerchant2.group.position.set(-9, 0.12, -277.8);
  disposables.push(besMerchant, besMerchant2);
  bessGrp.add(besMerchant.group, besMerchant2.group);
  registerLight(-15, 11.2, -275, 0xfef3c7, 2.8, 28, 1.3, 1.6);

  shopZones.push({
    x: -15,
    y: 0,
    z: -275,
    radius: 6.8,
    info: {
      shopId: 'bessarabka_market',
      title: 'Бессарабський ринок · Ряди',
      cashierName: 'Фермер Василь',
      items: [
        { id: 'bes_honey', name: 'Карпатський липовий мед', price: 110, hpRestore: 38, kind: 'food' },
        { id: 'bes_cheese', name: 'Закарпатська бринза та хліб', price: 95, hpRestore: 44, kind: 'food' },
        { id: 'bes_mandarin', name: 'Солодкий зимовий мандарин', price: 45, hpRestore: 22, kind: 'food' },
      ],
    },
  });
  root.add(bessGrp);

  // =========================================================================
  // 5. НСК «ОЛІМПІЙСЬКИЙ» (x: -36..18, z: -378..-324) + PENALTY KICK
  // =========================================================================
  const stGrp = new THREE.Group();
  const stCx = -9;
  const stCz = -351;
  const stPitch = new THREE.Mesh(track(new THREE.BoxGeometry(34, 0.12, 42)), turfSnowMat);
  stPitch.position.set(stCx, 0.06, stCz);
  const stHalfLine = new THREE.Mesh(track(new THREE.BoxGeometry(32, 0.04, 0.25)), whiteLineMat);
  stHalfLine.position.set(stCx, 0.13, stCz);
  const stCenterCircle = new THREE.Mesh(track(new THREE.RingGeometry(4.2, 4.45, 28)), whiteLineMat);
  stCenterCircle.rotation.x = -Math.PI * 0.5;
  stCenterCircle.position.set(stCx, 0.13, stCz);
  const stPenaltySpot = new THREE.Mesh(track(new THREE.CircleGeometry(0.32, 12)), whiteLineMat);
  stPenaltySpot.rotation.x = -Math.PI * 0.5;
  stPenaltySpot.position.set(stCx, 0.14, -347);
  stGrp.add(stPitch, stHalfLine, stCenterCircle, stPenaltySpot);

  // Oval perimeter bowl walls (leaving wide North Gate open at z = -324, x: -15..-3)
  const stWallW = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 11, 54)), graniteMat);
  stWallW.position.set(-34.8, 5.5, stCz);
  const stWallE = stWallW.clone();
  stWallE.position.x = 16.8;
  const stWallS = new THREE.Mesh(track(new THREE.BoxGeometry(54, 11, 2.2)), graniteMat);
  stWallS.position.set(stCx, 5.5, -377.0);
  const stWallNL = new THREE.Mesh(track(new THREE.BoxGeometry(20, 11, 2.2)), graniteMat);
  stWallNL.position.set(-25.5, 5.5, -325.0);
  const stWallNR = stWallNL.clone();
  stWallNR.position.x = 7.5;

  // Hovering white membrane roof ring + marquee sign
  const stRoofRing = new THREE.Mesh(track(new THREE.TorusGeometry(25.5, 2.4, 10, 36)), snowMat);
  stRoofRing.rotation.x = Math.PI * 0.5;
  stRoofRing.position.set(stCx, 13.5, stCz);
  const stSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.0, 1.8, 0.22)),
    makeSignMat(textures.olimpiyskiySign, 0.88),
  );
  stSign.position.set(stCx, 9.2, -323.8);
  stGrp.add(stWallW, stWallE, stWallS, stWallNL, stWallNR, stRoofRing, stSign);

  colliders.push(
    { minX: -36.2, maxX: -33.5, minZ: -378.5, maxZ: -324.0 },
    { minX: 15.5, maxX: 18.2, minZ: -378.5, maxZ: -324.0 },
    { minX: -36.2, maxX: 18.2, minZ: -378.5, maxZ: -375.5 },
    { minX: -36.2, maxX: -15.5, minZ: -326.2, maxZ: -323.8 },
    { minX: -2.5, maxX: 18.2, minZ: -326.2, maxZ: -323.8 },
  );

  // 4 Floodlight Towers
  [
    [-33, -326],
    [15, -326],
    [-33, -375],
    [15, -375],
  ].forEach(([fx, fz]) => {
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.7, 22, 8)), steelMat);
    mast.position.set(fx, 11, fz);
    const panel = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.8, 0.4)), lampBulbMat);
    panel.position.set(fx, 21.8, fz);
    panel.lookAt(stCx, 0, stCz);
    stGrp.add(mast, panel);
  });
  registerLight(stCx, 14, stCz, 0xe0f2fe, 2.8, 42, 1.2);

  // South Goal + Goalkeeper + Penalty Ball
  const goalPostL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 8)), whiteLineMat);
  goalPostL.position.set(stCx - 4.2, 1.3, -362);
  const goalPostR = goalPostL.clone();
  goalPostR.position.x = stCx + 4.2;
  const goalBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 8.6, 8)), whiteLineMat);
  goalBar.rotation.z = Math.PI * 0.5;
  goalBar.position.set(stCx, 2.6, -362);
  const goalNet = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 2.6, 1.8)), clearGlassMat);
  goalNet.position.set(stCx, 1.3, -362.9);

  const gkNpc = createNpcPerson({ coatColor: 0xfacc15, hatColor: 0x0f172a, hairColor: 0x111827 });
  gkNpc.group.position.set(stCx, 0.12, -361.4);
  disposables.push(gkNpc);
  const penaltyBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 14, 14)), whiteLineMat);
  penaltyBall.position.set(stCx, 0.36, -347);
  stGrp.add(goalPostL, goalPostR, goalBar, goalNet, gkNpc.group, penaltyBall);
  root.add(stGrp);

  let penaltyBallTimer = 0;
  const penaltyStart = new THREE.Vector3(stCx, 0.36, -347);
  const penaltyTarget = new THREE.Vector3(stCx, 1.2, -362);

  // =========================================================================
  // 6. ПАРК СЛАВИ, ЛАВРСЬКА ДЗВІНИЦЯ & «БАТЬКІВЩИНА-МАТИ» (y = 18.0)
  // =========================================================================
  const lavraGrp = new THREE.Group();
  // Lavra Belfry at (64, 18, -296)
  const belfryBase = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 7.5, 8.2)), creamStoneMat);
  belfryBase.position.set(64, 18 + 3.75, -296);
  const belfryTier2 = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.8, 7.5, 16)), creamStoneMat);
  belfryTier2.position.set(64, 18 + 11.2, -296);
  const belfryTier3 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 3.0, 6.0, 16)), turquoiseMat);
  belfryTier3.position.set(64, 18 + 17.8, -296);
  const belfryDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.7, 16, 12)), goldMat);
  belfryDome.scale.set(1, 1.35, 1);
  belfryDome.position.set(64, 18 + 22.0, -296);
  const belfryCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.8, 0.18)), goldMat);
  belfryCross.position.set(64, 18 + 26.2, -296);
  const lavraPlaque = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.0, 0.16)),
    makeSignMat(textures.lavraSign, 0.72),
  );
  lavraPlaque.position.set(64, 18 + 3.2, -291.8);
  lavraGrp.add(belfryBase, belfryTier2, belfryTier3, belfryDome, belfryCross, lavraPlaque);
  colliders.push({ minX: 59.8, maxX: 68.2, minZ: -300.2, maxZ: -291.8, minY: 16, maxY: 32 });
  registerLight(64, 18 + 14, -296, 0xfde047, 2.2, 34, 1.3);

  // Monument «Батьківщина-Мати» at (80, 18, -338) — Hollow Interior Museum Hall & Internal Ascent to Shield (48.8m)
  const mmHollowSteelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0xdbe4ee,
      roughness: 0.3,
      metalness: 0.82,
      side: THREE.DoubleSide,
    }),
  );
  const mmGoldTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    }),
  );
  // Museum Base Walls (x: 74.2..85.8, z: -343.8..-331.4, y: 18..28) with open South Portal (x: 78.2..81.8, z: -331.4)
  const mmMusFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(6.4, 6.8, 0.24, 16)), marbleFloorMat);
  mmMusFloor.position.set(80, 18.08, -338);
  mmMusFloor.receiveShadow = true;
  const mmMusBack = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 10.0, 0.7)), graniteMat);
  mmMusBack.position.set(80, 18 + 5.0, -343.6);
  const mmMusWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 10.0, 12.4)), graniteMat);
  mmMusWallW.position.set(74.4, 18 + 5.0, -337.6);
  const mmMusWallE = mmMusWallW.clone();
  mmMusWallE.position.x = 85.6;
  const mmMusFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 10.0, 0.7)), graniteMat);
  mmMusFrontL.position.set(76.2, 18 + 5.0, -331.6);
  const mmMusFrontR = mmMusFrontL.clone();
  mmMusFrontR.position.x = 83.8;
  const mmMusHeader = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 6.2, 0.75)), graniteMat);
  mmMusHeader.position.set(80.0, 18 + 6.9, -331.6);
  const mmMusCeil = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 6.0, 0.45, 16)), graniteMat);
  mmMusCeil.position.set(80, 18 + 10.0, -338);
  const mmPlaque = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.4, 0.95, 0.16)),
    makeSignMat(textures.motherlandSign, 0.8),
  );
  mmPlaque.position.set(80, 18 + 5.4, -331.15);
  const mmInsidePortalSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.2, 0.85, 0.16)),
    makeSignMat(textures.motherlandInsideSign, 0.9),
  );
  mmInsidePortalSign.position.set(80, 18 + 4.1, -331.15);
  // Museum exhibits + glowing central column & internal spiral staircase up to 48.8m!
  const mmExhibitPillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 1.1, 1.4, 12)), marbleFloorMat);
  mmExhibitPillar.position.set(76.4, 18 + 0.7, -336.4);
  const mmExhibitStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42, 0)), goldMat);
  mmExhibitStar.position.set(76.4, 18 + 1.85, -336.4);
  const mmInsideGuideBanner = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.6, 0.85, 0.14)),
    makeSignMat(textures.motherlandLiftSign, 0.88),
  );
  mmInsideGuideBanner.position.set(80.0, 18 + 3.2, -339.8);
  // Hollow stainless steel skirt, torso, head, arms, sword & shield
  const mmSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(1.9, 3.8, 12, 14, 1, true)), mmHollowSteelMat);
  mmSkirt.position.set(80, 18 + 16.0, -338);
  const mmTorso = new THREE.Mesh(track(new THREE.CylinderGeometry(1.65, 1.9, 7.5, 12, 1, true)), mmHollowSteelMat);
  mmTorso.position.set(80, 18 + 25.5, -338);
  const mmHead = new THREE.Mesh(track(new THREE.SphereGeometry(1.05, 12, 12)), steelMat);
  mmHead.position.set(80, 18 + 29.8, -338);
  const mmArmR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.5, 6.2, 8)), steelMat);
  mmArmR.position.set(78.2, 18 + 29.0, -337.2);
  mmArmR.rotation.z = 0.22;
  const mmSword = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 9.6, 0.72)), steelMat);
  mmSword.position.set(77.6, 18 + 35.8, -337.2);
  const mmArmL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.5, 5.5, 8)), steelMat);
  mmArmL.position.set(82.0, 18 + 28.2, -337.0);
  mmArmL.rotation.z = -0.35;
  const mmShield = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.3, 0.4, 16)), steelMat);
  mmShield.rotation.x = Math.PI * 0.5;
  mmShield.position.set(83.1, 18 + 30.2, -336.4);
  const mmTridentEmblem = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.8, 0.48)), goldMat);
  mmTridentEmblem.position.set(83.1, 18 + 30.2, -336.2);

  // Illuminated Interior Spiral Shaft & Steps climbing inside the statue (y: 18.2 -> 48.5)
  const mmInnerCoreTube = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.42, 30.6, 10)),
    steelMat,
  );
  mmInnerCoreTube.position.set(80.0, 33.4, -337.2);
  const mmInnerShaftGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.45, 1.45, 30.6, 14, 1, true)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, side: THREE.DoubleSide })),
  );
  mmInnerShaftGlass.position.set(80.0, 33.4, -337.2);
  for (let s = 0; s < 32; s++) {
    const sy = 18.4 + s * 0.94;
    const ang = s * 0.55;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.12, 0.38)), darkIronMat);
    step.position.set(80.0 + Math.cos(ang) * 0.92, sy, -337.2 + Math.sin(ang) * 0.92);
    step.rotation.y = -ang;
    lavraGrp.add(step);
    if (s % 4 === 0) {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(1.45, 0.05, 6, 18)), mmGoldTrimMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(80.0, sy, -337.2);
      lavraGrp.add(ring);
    }
  }
  // Animated Interior Ascent Capsule (climbs cleanly inside the hollow monument core)
  const mmLiftCabin = new THREE.Group();
  mmLiftCabin.position.set(80.0, 18.0, -336.8);
  const mmCabPad = new THREE.Mesh(track(new THREE.CylinderGeometry(1.18, 1.25, 0.14, 16)), marbleFloorMat);
  mmCabPad.position.set(0, 0.05, 0);
  const mmCabRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.2, 0.06, 8, 20)), mmGoldTrimMat);
  mmCabRing.rotation.x = Math.PI * 0.5;
  mmCabRing.position.set(0, 0.16, 0);
  const mmCabHalo = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.04, 6, 18)), lampBulbMat);
  mmCabHalo.rotation.x = Math.PI * 0.5;
  mmCabHalo.position.set(0, 2.2, 0);
  mmLiftCabin.add(mmCabPad, mmCabRing, mmCabHalo);

  lavraGrp.add(
    mmMusFloor,
    mmMusBack,
    mmMusWallW,
    mmMusWallE,
    mmMusFrontL,
    mmMusFrontR,
    mmMusHeader,
    mmMusCeil,
    mmPlaque,
    mmInsidePortalSign,
    mmExhibitPillar,
    mmExhibitStar,
    mmInsideGuideBanner,
    mmSkirt,
    mmTorso,
    mmHead,
    mmArmR,
    mmSword,
    mmArmL,
    mmShield,
    mmTridentEmblem,
    mmInnerCoreTube,
    mmInnerShaftGlass,
    mmLiftCabin,
  );
  // Museum exterior wall colliders leaving South entrance (x: 78.2..81.8) clear to walk right inside!
  colliders.push(
    { minX: 74.0, maxX: 86.0, minZ: -344.2, maxZ: -343.1, minY: 16, maxY: 36 },
    { minX: 73.9, maxX: 74.9, minZ: -343.8, maxZ: -331.2, minY: 16, maxY: 36 },
    { minX: 85.1, maxX: 86.1, minZ: -343.8, maxZ: -331.2, minY: 16, maxY: 36 },
    { minX: 74.2, maxX: 78.2, minZ: -332.1, maxZ: -331.1, minY: 16, maxY: 36 },
    { minX: 81.8, maxX: 85.8, minZ: -332.1, maxZ: -331.1, minY: 16, maxY: 36 },
  );
  registerLight(80, 18 + 4.8, -337.2, 0xfef3c7, 3.0, 26, 1.2, 2.2);
  registerLight(80, 18 + 22, -333, 0xfef3c7, 2.6, 38, 1.2);

  // Compact Walkable Shield Observation Skydeck (y = 48.8, x: 81.9..84.3, z: -336.4..-334.0) with Internal Hatch Portal
  const mmDeckSlab = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.24, 2.4)), marbleFloorMat);
  mmDeckSlab.position.set(83.1, 48.68, -335.2);
  mmDeckSlab.receiveShadow = true;
  const mmDeckBaseFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 0.22, 2.55)), steelMat);
  mmDeckBaseFrame.position.set(83.1, 48.52, -335.2);
  const mmDeckHatchRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.05, 8, 18)), mmGoldTrimMat);
  mmDeckHatchRing.rotation.x = Math.PI * 0.5;
  mmDeckHatchRing.position.set(82.55, 48.82, -335.5);
  const mmDeckHatchPad = new THREE.Mesh(track(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 14)), lampBulbMat);
  mmDeckHatchPad.position.set(82.55, 48.80, -335.5);
  const mmDeckRailN = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.92, 0.1)), clearGlassMat);
  mmDeckRailN.position.set(83.1, 49.26, -336.35);
  const mmDeckRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.92, 2.4)), clearGlassMat);
  mmDeckRailW.position.set(81.92, 49.26, -335.2);
  const mmDeckRailE = mmDeckRailW.clone();
  mmDeckRailE.position.x = 84.28;
  const mmDeckRailS = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.92, 0.1)), clearGlassMat);
  mmDeckRailS.position.set(83.1, 49.26, -334.05);
  const mmTopSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.9, 0.48, 0.12)),
    makeSignMat(textures.motherlandLiftSign, 0.85),
  );
  mmTopSign.position.set(83.1, 50.15, -334.02);
  const mmShieldBinoStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 1.15, 8)), goldMat);
  mmShieldBinoStand.position.set(83.8, 48.8 + 0.57, -334.5);
  const mmShieldBinoHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.42)), darkIronMat);
  mmShieldBinoHead.position.set(83.8, 48.8 + 1.2, -334.5);
  mmShieldBinoHead.rotation.y = -Math.PI * 0.25;
  lavraGrp.add(
    mmDeckSlab,
    mmDeckBaseFrame,
    mmDeckHatchRing,
    mmDeckHatchPad,
    mmDeckRailN,
    mmDeckRailW,
    mmDeckRailE,
    mmDeckRailS,
    mmTopSign,
    mmShieldBinoStand,
    mmShieldBinoHead,
  );
  // High-altitude Skydeck safety guard colliders (only active near y = 48.8)
  colliders.push(
    { minX: 81.75, maxX: 82.05, minZ: -336.45, maxZ: -333.95, minY: 46.0, maxY: 54.0 },
    { minX: 84.15, maxX: 84.45, minZ: -336.45, maxZ: -333.95, minY: 46.0, maxY: 54.0 },
    { minX: 81.8, maxX: 84.4, minZ: -336.5, maxZ: -336.15, minY: 46.0, maxY: 54.0 },
    { minX: 81.8, maxX: 84.4, minZ: -334.18, maxZ: -333.85, minY: 46.0, maxY: 54.0 },
  );
  registerLight(83.1, 50.2, -335.2, 0xfef3c7, 2.2, 24, 1.3, 1.4);

  // Park of Glory Viewpoint Binocular at (54, 18, -310)
  const binoStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.16, 1.25, 8)), goldMat);
  binoStand.position.set(54, 18 + 0.62, -310);
  const binoHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.22, 0.55)), darkIronMat);
  binoHead.position.set(54, 18 + 1.32, -310);
  binoHead.rotation.y = Math.PI * 0.4;
  lavraGrp.add(binoStand, binoHead);

  // Park of Glory Memorial Obelisk & Eternal Flame at (58, 18, -316)
  const obeliskBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.8, 3.3, 0.8, 8)), graniteMat);
  obeliskBase.position.set(58, 18 + 0.4, -316);
  const obeliskStar = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.3, 0.3, 10)), bronzeMat);
  obeliskStar.position.set(58, 18 + 0.95, -316);
  const eternalFlameMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316 }),
  );
  const eternalFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 1.15, 7)), eternalFlameMat);
  eternalFlame.position.set(58, 18 + 1.6, -316);
  const obeliskShaft = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 14.5, 1.6)), graniteMat);
  obeliskShaft.position.set(54.5, 18 + 7.25, -316);
  const obeliskTip = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 2.2, 4)), graniteMat);
  obeliskTip.rotation.y = Math.PI * 0.25;
  obeliskTip.position.set(54.5, 18 + 15.6, -316);
  lavraGrp.add(obeliskBase, obeliskStar, eternalFlame, obeliskShaft, obeliskTip);
  colliders.push({ minX: 53.2, maxX: 60.8, minZ: -319.0, maxZ: -313.0, minY: 16, maxY: 36 });
  registerLight(58, 18 + 2.4, -316, 0xfb923c, 2.4, 22, 1.3, 1.2);

  // Scenic Dnieper Bluff Balustrades along x = 91.2 (split around Arsenalna Bluff Gate z: -287..-281)
  const bluffRailS = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.95, 67.0)), darkIronMat);
  bluffRailS.position.set(91.2, 18 + 0.5, -320.5);
  const bluffRailN = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.95, 7.0)), darkIronMat);
  bluffRailN.position.set(91.2, 18 + 0.5, -277.5);
  lavraGrp.add(bluffRailS, bluffRailN);
  [-352, -342, -332, -322, -312, -302, -292, -287, -281, -274].forEach((bz) => {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.25, 0.45)), graniteMat);
    post.position.set(91.2, 18 + 0.62, bz);
    lavraGrp.add(post);
  });

  // Park Benches & Lanterns on Lavra & Motherland Summit
  addParkBenchMesh(lavraGrp, 56, 18, -302, Math.PI);
  addParkBenchMesh(lavraGrp, 56, 18, -323, 0);
  addParkBenchMesh(lavraGrp, 70, 18, -325, -Math.PI * 0.25);
  addParkBenchMesh(lavraGrp, 75, 18, -289, Math.PI * 0.5);
  addLanternPost(lavraGrp, 52, 18, -293, 24);
  addLanternPost(lavraGrp, 62, 18, -306, 24);
  addLanternPost(lavraGrp, 68, 18, -322, 24);
  addLanternPost(lavraGrp, 86, 18, -326, 24);

  // 26 Snowy Pines across Lavra Summit Park & Slopes
  [
    // Summit park framing
    [53, 18, -279, 1.05], [75, 18, -281, 1.1], [86, 18, -286, 1.0],
    [87, 18, -298, 1.15], [87, 18, -312, 1.05], [53, 18, -334, 1.1],
    [54, 18, -346, 1.15], [64, 18, -354, 1.2], [88, 18, -353, 1.1],
    [76, 18, -355, 1.05], [55, 18, -292, 0.95], [74, 18, -306, 1.0],
    // Pechersk hillsides & Dnieper slopes (organic snow slopes!)
    [45, 10.5, -298, 1.05], [43, 8.2, -312, 1.1], [46, 12.0, -326, 1.15],
    [44, 9.0, -342, 1.05], [47, 13.0, -356, 1.1], [42, 7.5, -273, 1.0],
    [98, 10.5, -288, 1.1], [100, 9.0, -304, 1.15], [97, 11.5, -320, 1.05],
    [99, 9.5, -338, 1.1], [96, 12.0, -352, 1.15], [60, 11.0, -365, 1.1],
    [74, 10.5, -366, 1.15], [86, 11.0, -364, 1.05],
  ].forEach(([px, py, pz, sc]) => addSnowyPine(lavraGrp, px, py, pz, sc));

  // =========================================================================
  // 6B. МАРІЇНСЬКИЙ ПАЛАЦ ТА ПАЛАЦОВИЙ ПАРК (x: 54..90, y: 18, z: -274..-246)
  // =========================================================================
  const marPlazaFloor = new THREE.Mesh(track(new THREE.BoxGeometry(38.0, 0.28, 30.0)), marbleFloorMat);
  marPlazaFloor.position.set(73.0, 17.88, -261.5);
  marPlazaFloor.receiveShadow = true;
  const marNorthRetain = new THREE.Mesh(track(new THREE.BoxGeometry(40.0, 3.6, 1.4)), graniteMat);
  marNorthRetain.position.set(72.0, 16.4, -246.4);
  const marNorthRail = new THREE.Mesh(track(new THREE.BoxGeometry(38.0, 0.95, 0.16)), darkIronMat);
  marNorthRail.position.set(72.0, 18.5, -246.7);
  // Baroque Palace Turquoise Wings + White Columns & Dome (center x = 76, z = -254)
  const marMainBody = new THREE.Mesh(track(new THREE.BoxGeometry(16.5, 7.2, 7.4)), turquoiseMat);
  marMainBody.position.set(76.0, 18 + 3.6, -253.5);
  marMainBody.castShadow = true;
  const marRoof = new THREE.Mesh(track(new THREE.BoxGeometry(17.2, 0.85, 8.0)), snowMat);
  marRoof.position.set(76.0, 18 + 7.6, -253.5);
  const marDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65)),
    turquoiseMat,
  );
  marDome.position.set(76.0, 18 + 8.0, -253.5);
  const marSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 2.2, 8)), goldMat);
  marSpire.position.set(76.0, 18 + 10.6, -253.5);
  const marWingW = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 5.2, 5.8)), turquoiseMat);
  marWingW.position.set(64.5, 18 + 2.6, -255.0);
  const marWingE = marWingW.clone();
  marWingE.position.x = 87.5;
  const marWingWRoof = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.55, 6.2)), snowMat);
  marWingWRoof.position.set(64.5, 18 + 5.45, -255.0);
  const marWingERoof = marWingWRoof.clone();
  marWingERoof.position.x = 87.5;
  const marSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.4, 1.15, 0.18)),
    makeSignMat(textures.mariinskyiSign, 0.86),
  );
  marSign.position.set(76.0, 18 + 6.0, -257.35);
  lavraGrp.add(
    marPlazaFloor,
    marNorthRetain,
    marNorthRail,
    marMainBody,
    marRoof,
    marDome,
    marSpire,
    marWingW,
    marWingE,
    marWingWRoof,
    marWingERoof,
    marSign,
  );
  [-6.0, -2.5, 2.5, 6.0].forEach((dx) => {
    const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 6.8, 10)), creamStoneMat);
    pil.position.set(76.0 + dx, 18 + 3.4, -257.3);
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.2, 0.12)), warmGlassMat);
    win.position.set(76.0 + dx, 18 + 3.4, -257.15);
    lavraGrp.add(pil, win);
  });
  colliders.push({ minX: 60.5, maxX: 91.5, minZ: -258.5, maxZ: -249.5, minY: 16, maxY: 34 });
  addLanternPost(lavraGrp, 67, 18, -264, 24);
  addLanternPost(lavraGrp, 85, 18, -264, 24);
  addParkBenchMesh(lavraGrp, 69, 18, -268, 0);
  addParkBenchMesh(lavraGrp, 83, 18, -268, 0);
  [
    [54, 18, -250, 1.0],
    [56, 18, -260, 1.05],
    [88, 18, -266, 1.05],
    [89, 18, -249, 1.0],
  ].forEach(([px, py, pz, sc]) => addSnowyPine(lavraGrp, px, py, pz, sc));
  registerLight(76, 18 + 5.5, -260, 0xfef08a, 2.6, 32, 1.3, 1.8);

  // Mariinskyi Park Pavilion Cafe at (87, 18, -271)
  const marCafeBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 2.8, 3.0)), warmWoodMat);
  marCafeBody.position.set(87.0, 18 + 1.4, -271.0);
  const marCafeRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.3, 3.4)), snowMat);
  marCafeRoof.position.set(87.0, 18 + 2.95, -271.0);
  const marCafeNpc = createNpcPerson({ coatColor: 0x0f766e, apronColor: 0xf8fafc, hatColor: 0xfbbf24, hairColor: 0x451a03 });
  marCafeNpc.group.position.set(85.2, 18.08, -271.0);
  marCafeNpc.group.rotation.y = Math.PI * 0.5;
  disposables.push(marCafeNpc);
  lavraGrp.add(marCafeBody, marCafeRoof, marCafeNpc.group);
  colliders.push({ minX: 85.0, maxX: 89.0, minZ: -272.6, maxZ: -269.4, minY: 16, maxY: 24 });
  shopZones.push({
    x: 84.0,
    y: 18,
    z: -271.0,
    radius: 4.5,
    info: {
      shopId: 'mariinskyi_buffet',
      title: 'Буфет у Маріїнському парку',
      cashierName: 'Бариста Олена',
      items: [
        { id: 'mar_kyiv_cake', name: 'Шматочок «Київського торту»', price: 95, hpRestore: 42, kind: 'food' },
        { id: 'mar_latte', name: 'Імбирно-медовий раф', price: 65, hpRestore: 30, kind: 'drink' },
      ],
    },
  });

  // =========================================================================
  // 6C. ELEVATED BLUFF METRO «АРСЕНАЛЬНА» (x: 89.5 -> 101.8, y: 18 -> 13.5, z: -292..-276)
  // =========================================================================
  const arsRedGlowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.4, roughness: 0.25 }),
  );
  const redStripeMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }));
  const arsCarBodyGeo = track(new THREE.BoxGeometry(5.6, 2.7, 2.35));
  const arsCarStripeGeo = track(new THREE.BoxGeometry(5.64, 0.24, 2.38));
  const arsDoorGeo = track(new THREE.BoxGeometry(0.95, 2.0, 2.42));

  // Park-level West Entrance Vestibule (89.5, 18, -284)
  const arsVestFloor = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.16, 6.4)), marbleFloorMat);
  arsVestFloor.position.set(88.6, 18.08, -284.0);
  const arsVestRoof = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 0.45, 6.8)), metroBodyMat);
  arsVestRoof.position.set(88.6, 22.1, -284.0);
  const arsVestSnow = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.16, 6.6)), snowMat);
  arsVestSnow.position.set(88.6, 22.4, -284.0);
  const arsWallS = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 4.0, 0.5)), brickMat);
  arsWallS.position.set(88.6, 20.0, -287.0);
  const arsWallN = arsWallS.clone();
  arsWallN.position.z = -281.0;
  const arsSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.0, 5.4)),
    makeSignMat(textures.arsenalnaMetroSign, 0.88),
  );
  arsSign.position.set(85.65, 22.1, -284.0);
  arsSign.rotation.y = -Math.PI * 0.5;
  const arsPylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 4.0, 0.38)), darkIronMat);
  arsPylon.position.set(85.4, 20.0, -288.0);
  const arsPylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.68, 0.12, 10, 22)), arsRedGlowMat);
  arsPylonRing.position.set(85.4, 22.5, -288.0);
  lavraGrp.add(arsVestFloor, arsVestRoof, arsVestSnow, arsWallS, arsWallN, arsSign, arsPylon, arsPylonRing);
  [-285.3, -282.7].forEach((tz) => {
    const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.98, 0.28)), darkIronMat);
    turn.position.set(89.8, 18.55, tz);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.12, 0.32)), arsRedGlowMat);
    bar.position.set(89.45, 19.08, tz);
    lavraGrp.add(turn, bar);
  });

  // Gentle East Stairs (x: 91.2..97.0, z: -285.8..-282.2, y: 18.0 -> 13.5)
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.3, 3.8)), graniteMat);
    step.position.set(91.2 + t * 5.8, 18.0 - t * 4.5 - 0.12, -284.0);
    lavraGrp.add(step);
  }
  [-285.95, -282.05].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(7.3, 0.12, 0.12)), darkIronMat);
    rail.position.set(94.1, 16.7, rz);
    rail.rotation.z = -Math.atan2(4.5, 5.8);
    lavraGrp.add(rail);
  });

  // Scenic East Bluff Viaduct Platform (x: 97.0..101.8, z: -292..-276, y = 13.5)
  const arsPlat = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.52, 16.2)), marbleFloorMat);
  arsPlat.position.set(99.4, 13.24, -284.0);
  const arsPierS = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 10.5, 2.2)), graniteMat);
  arsPierS.position.set(99.4, 8.0, -290.0);
  const arsPierN = arsPierS.clone();
  arsPierN.position.z = -278.0;
  const arsCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.3, 15.8)), clearGlassMat);
  arsCanopy.position.set(99.4, 17.6, -284.0);
  const arsPlatSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.95, 5.6)),
    makeSignMat(textures.arsenalnaMetroSign, 0.85),
  );
  arsPlatSign.position.set(97.1, 17.1, -284.0);
  arsPlatSign.rotation.y = Math.PI * 0.5;
  const arsRailW1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.0, 6.0)), darkIronMat);
  arsRailW1.position.set(97.15, 14.0, -289.0);
  const arsRailW2 = arsRailW1.clone();
  arsRailW2.position.z = -279.0;
  const arsRailS = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 1.0, 0.14)), darkIronMat);
  arsRailS.position.set(99.4, 14.0, -291.85);
  const arsRailN = arsRailS.clone();
  arsRailN.position.z = -276.15;
  const arsYellowLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 15.6)), yellowMailMat);
  arsYellowLine.position.set(101.4, 13.52, -284.0);
  lavraGrp.add(arsPlat, arsPierS, arsPierN, arsCanopy, arsPlatSign, arsRailW1, arsRailW2, arsRailS, arsRailN, arsYellowLine);
  [-291.0, -284.0, -277.0].forEach((pz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 4.0, 8)), steelMat);
    col.position.set(97.5, 15.5, pz);
    lavraGrp.add(col);
  });
  registerLight(99.4, 17.0, -284.0, 0xfecaca, 3.6, 20, 1.3, 2.2);

  // 3-Car Metro Train docked at Arsenalna East Track (104.2, 13.64, -284.0) aligned along Z
  const arsTrainGrp = new THREE.Group();
  arsTrainGrp.position.set(104.2, 13.64, -284.0);
  arsTrainGrp.rotation.y = Math.PI * 0.5;
  const arsTrainDoors: THREE.Mesh[] = [];
  [-5.9, 0, 5.9].forEach((ox) => {
    const b = new THREE.Mesh(arsCarBodyGeo, metroTrainBlue);
    b.position.set(ox, 1.4, 0);
    const st = new THREE.Mesh(arsCarStripeGeo, redStripeMat);
    st.position.set(ox, 0.9, 0);
    const d1 = new THREE.Mesh(arsDoorGeo, steelMat);
    d1.position.set(ox - 1.4, 1.15, 0);
    const d2 = new THREE.Mesh(arsDoorGeo, steelMat);
    d2.position.set(ox + 1.4, 1.15, 0);
    arsTrainGrp.add(b, st, d1, d2);
    arsTrainDoors.push(d1, d2);
  });
  lavraGrp.add(arsTrainGrp);
  colliders.push(
    { minX: 86.2, maxX: 91.2, minZ: -287.4, maxZ: -286.6, minY: 16.5, maxY: 23.0 },
    { minX: 86.2, maxX: 91.2, minZ: -281.4, maxZ: -280.6, minY: 16.5, maxY: 23.0 },
  );
  addParkBenchMesh(lavraGrp, 58, 18, -276, Math.PI * 0.5);
  addSnowyPine(lavraGrp, 56, 18, -273, 1.0);
  root.add(lavraGrp);

  // =========================================================================
  // 6D. ELEVATED WEST VIADUCT METRO «ОЛІМПІЙСЬКА» (x: -61.8..-51.0, y: 0 -> 4.5, z: -353..-337)
  // =========================================================================
  const olimpGrp = new THREE.Group();
  const olBlueGlowMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4, roughness: 0.25 }),
  );
  const olVestFloor = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.14, 6.4)), marbleFloorMat);
  olVestFloor.position.set(-51.4, 0.07, -345.0);
  const olVestWallS = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 4.0, 0.5)), graniteMat);
  olVestWallS.position.set(-51.4, 2.0, -348.0);
  const olVestWallN = olVestWallS.clone();
  olVestWallN.position.z = -342.0;
  const olVestRoof = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 0.45, 6.8)), metroBodyMat);
  olVestRoof.position.set(-51.4, 4.1, -345.0);
  const olVestSnow = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.16, 6.6)), snowMat);
  olVestSnow.position.set(-51.4, 4.42, -345.0);
  const olPylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 4.0, 0.38)), darkIronMat);
  olPylon.position.set(-48.2, 2.0, -341.0);
  const olPylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.68, 0.12, 10, 22)), olBlueGlowMat);
  olPylonRing.position.set(-48.2, 4.5, -341.0);
  const olSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.05, 5.8)),
    makeSignMat(textures.olimpiyskaMetroSign, 0.9),
  );
  olSign.position.set(-48.45, 4.1, -345.0);
  olSign.rotation.y = Math.PI * 0.5;
  olimpGrp.add(olVestFloor, olVestWallS, olVestWallN, olVestRoof, olVestSnow, olPylon, olPylonRing, olSign);
  [-346.3, -343.7].forEach((tz) => {
    const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.98, 0.28)), darkIronMat);
    turn.position.set(-52.4, 0.55, tz);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.12, 0.32)), olBlueGlowMat);
    bar.position.set(-52.05, 1.08, tz);
    olimpGrp.add(turn, bar);
  });
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.3, 3.8)), graniteMat);
    step.position.set(-53.2 - t * 4.8, t * 4.5 - 0.12, -345.0);
    olimpGrp.add(step);
  }
  [-346.9, -343.1].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.12, 0.12)), darkIronMat);
    rail.position.set(-55.6, 3.2, rz);
    rail.rotation.z = -Math.atan2(4.5, 4.8);
    olimpGrp.add(rail);
  });

  const olPlat = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.52, 16.2)), marbleFloorMat);
  olPlat.position.set(-59.8, 4.24, -345.0);
  const olPierS = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 5.2, 2.2)), graniteMat);
  olPierS.position.set(-59.8, 1.6, -351.0);
  const olPierN = olPierS.clone();
  olPierN.position.z = -339.0;
  const olCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.3, 15.8)), clearGlassMat);
  olCanopy.position.set(-59.8, 8.6, -345.0);
  const olPlatSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.95, 5.4)),
    makeSignMat(textures.olimpiyskaMetroSign, 0.85),
  );
  olPlatSign.position.set(-57.7, 8.1, -345.0);
  olPlatSign.rotation.y = -Math.PI * 0.5;
  const olRailE1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.0, 6.0)), darkIronMat);
  olRailE1.position.set(-57.75, 5.0, -350.0);
  const olRailE2 = olRailE1.clone();
  olRailE2.position.z = -340.0;
  const olRailS = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.0, 0.14)), darkIronMat);
  olRailS.position.set(-59.8, 5.0, -352.85);
  const olRailN = olRailS.clone();
  olRailN.position.z = -337.15;
  const olYellowLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 15.6)), yellowMailMat);
  olYellowLine.position.set(-61.5, 4.52, -345.0);
  olimpGrp.add(olPlat, olPierS, olPierN, olCanopy, olPlatSign, olRailE1, olRailE2, olRailS, olRailN, olYellowLine);
  [-352.0, -345.0, -338.0].forEach((pz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 4.0, 8)), steelMat);
    col.position.set(-58.1, 6.5, pz);
    olimpGrp.add(col);
  });
  registerLight(-59.8, 7.8, -345.0, 0xbae6fd, 4.5, 20, 1.4, 2.2);

  const olTrainGrp = new THREE.Group();
  olTrainGrp.position.set(-64.2, 4.64, -345.0);
  olTrainGrp.rotation.y = Math.PI * 0.5;
  const olTrainDoors: THREE.Mesh[] = [];
  [-5.9, 0, 5.9].forEach((ox) => {
    const b = new THREE.Mesh(arsCarBodyGeo, metroTrainBlue);
    b.position.set(ox, 1.4, 0);
    const st = new THREE.Mesh(arsCarStripeGeo, yellowMailMat);
    st.position.set(ox, 0.9, 0);
    const d1 = new THREE.Mesh(arsDoorGeo, steelMat);
    d1.position.set(ox - 1.4, 1.15, 0);
    const d2 = new THREE.Mesh(arsDoorGeo, steelMat);
    d2.position.set(ox + 1.4, 1.15, 0);
    olTrainGrp.add(b, st, d1, d2);
    olTrainDoors.push(d1, d2);
  });
  olimpGrp.add(olTrainGrp);
  colliders.push(
    { minX: -54.0, maxX: -48.8, minZ: -348.4, maxZ: -347.6, minY: -0.5, maxY: 4.5 },
    { minX: -54.0, maxX: -48.8, minZ: -342.4, maxZ: -341.6, minY: -0.5, maxY: 4.5 },
  );
  root.add(olimpGrp);

  // =========================================================================
  // 7. ЧЕРВОНИЙ КОРПУС КНУ ТА ПАРК ШЕВЧЕНКА (x: -268..-182, z: 42..98, y = 18)
  // =========================================================================
  const knuGrp = new THREE.Group();
  const knuBody = new THREE.Mesh(track(new THREE.BoxGeometry(16, 13.5, 42)), crimsonMat);
  knuBody.position.set(-254, 18 + 6.75, 68);
  knuBody.castShadow = true;
  const knuRoof = new THREE.Mesh(track(new THREE.BoxGeometry(16.6, 0.6, 42.6)), darkIronMat);
  knuRoof.position.set(-254, 18 + 13.8, 68);
  const knuPortico = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 0.9, 16.5)), creamStoneMat);
  knuPortico.position.set(-244.5, 18 + 11.2, 68);
  const knuPediment = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 8.8, 3.2, 3)), crimsonSolidMat);
  knuPediment.rotation.y = Math.PI * 0.5;
  knuPediment.scale.set(0.3, 1, 1);
  knuPediment.position.set(-244.5, 18 + 13.2, 68);
  const knuSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.35, 10.5)),
    makeSignMat(textures.knuSign, 0.78),
  );
  knuSign.position.set(-242.2, 18 + 11.2, 68);
  knuGrp.add(knuBody, knuRoof, knuPortico, knuPediment, knuSign);
  for (let i = 0; i < 8; i++) {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.42, 10.8, 10)), creamStoneMat);
    col.position.set(-243.0, 18 + 5.4, 61.0 + i * 2.0);
    knuGrp.add(col);
  }
  colliders.push({ minX: -262.5, maxX: -245.5, minZ: 46.5, maxZ: 89.5, minY: 16, maxY: 36 });

  // Monument to Taras Shevchenko at (-214, 18, 68)
  const shPed = new THREE.Mesh(track(new THREE.CylinderGeometry(2.2, 2.8, 3.8, 12)), graniteMat);
  shPed.position.set(-214, 18 + 1.9, 68);
  const shStatue = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.72, 3.4, 10)), bronzeMat);
  shStatue.position.set(-214, 18 + 5.4, 68);
  const shHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 10, 10)), bronzeMat);
  shHead.position.set(-214, 18 + 7.45, 68);
  knuGrp.add(shPed, shStatue, shHead);
  colliders.push({ minX: -216.8, maxX: -211.2, minZ: 65.2, maxZ: 70.8, minY: 16, maxY: 28 });
  registerLight(-214, 18 + 6.5, 68, 0xfef3c7, 2.4, 30, 1.3, 1.4);

  // Historic Kyiv Winter Fountain Basin in Shevchenko Park (-196, 18, 68)
  const shFountRim = new THREE.Mesh(track(new THREE.CylinderGeometry(3.5, 3.9, 0.7, 12)), graniteMat);
  shFountRim.position.set(-196, 18 + 0.35, 68);
  const shFountIce = new THREE.Mesh(track(new THREE.CylinderGeometry(3.0, 3.0, 0.2, 12)), ornamentCyanMat);
  shFountIce.position.set(-196, 18 + 0.65, 68);
  const shFountTier = new THREE.Mesh(track(new THREE.CylinderGeometry(0.5, 1.0, 1.8, 10)), bronzeMat);
  shFountTier.position.set(-196, 18 + 1.4, 68);
  knuGrp.add(shFountRim, shFountIce, shFountTier);
  colliders.push({ minX: -199.8, maxX: -192.2, minZ: 64.2, maxZ: 71.8, minY: 16, maxY: 24 });

  // Crimson-Brick Fence Columns & Railings along North/South Edges of Shevchenko Park
  [44.2, 95.8].forEach((fz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(52.0, 0.85, 0.14)), darkIronMat);
    rail.position.set(-210, 18 + 0.75, fz);
    knuGrp.add(rail);
    for (let fx = -234; fx <= -186; fx += 8) {
      const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 2.1, 0.62)), crimsonSolidMat);
      col.position.set(fx, 18 + 1.05, fz);
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.22, 0.76)), creamStoneMat);
      cap.position.set(fx, 18 + 2.15, fz);
      knuGrp.add(col, cap);
    }
  });

  // Park Street Lanterns, 6 Benches, & 18 Snowy Pines across Shevchenko Park & Slope
  addLanternPost(knuGrp, -234, 18, 60, 22);
  addLanternPost(knuGrp, -234, 18, 76, 22);
  addLanternPost(knuGrp, -206, 18, 56, 22);
  addLanternPost(knuGrp, -206, 18, 80, 22);
  addLanternPost(knuGrp, -188, 18, 62, 22);
  addLanternPost(knuGrp, -188, 18, 74, 22);

  addParkBenchMesh(knuGrp, -206, 18, 62, -Math.PI * 0.5);
  addParkBenchMesh(knuGrp, -206, 18, 74, -Math.PI * 0.5);
  addParkBenchMesh(knuGrp, -222, 18, 62, Math.PI * 0.5);
  addParkBenchMesh(knuGrp, -222, 18, 74, Math.PI * 0.5);
  addParkBenchMesh(knuGrp, -214, 18, 56, 0);
  addParkBenchMesh(knuGrp, -214, 18, 80, Math.PI);

  [
    [-230, 18, 52, 1.05], [-222, 18, 48, 0.95], [-204, 18, 49, 1.1], [-192, 18, 51, 1.0],
    [-230, 18, 82, 1.05], [-220, 18, 88, 1.0], [-192, 18, 84, 1.0],
    [-226, 18, 60, 0.9], [-226, 18, 76, 0.9], [-202, 18, 59, 0.92], [-202, 18, 77, 0.92],
    // Outer Shevchenko slope pines
    [-254, 11.5, 36, 1.1], [-234, 11.0, 35, 1.05], [-212, 11.0, 35, 1.1],
    [-254, 11.5, 104, 1.1], [-230, 11.0, 105, 1.05], [-204, 11.0, 105, 1.1],
  ].forEach(([px, py, pz, sc]) => addSnowyPine(knuGrp, px, py, pz, sc));

  const kioskMesh = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 2.8, 2.6)), warmWoodMat);
  kioskMesh.position.set(-228, 18 + 1.4, 86.5);
  const kioskRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.25, 3.0)), snowMat);
  kioskRoof.position.set(-228, 18 + 2.9, 86.5);
  knuGrp.add(kioskMesh, kioskRoof);
  colliders.push({ minX: -230.0, maxX: -226.0, minZ: 85.0, maxZ: 88.0, minY: 16, maxY: 24 });
  shopZones.push({
    x: -228,
    y: 18,
    z: 83.2,
    radius: 4.5,
    info: {
      shopId: 'shevchenko_books',
      title: 'Букініст у Парку Шевченка',
      cashierName: 'Букініст Роман',
      items: [
        { id: 'knu_kobzar', name: 'Збірка «Кобзар» (листівка)', price: 120, hpRestore: 0, kind: 'postcard' },
        { id: 'knu_tea', name: 'Липовий чай з чебрецем', price: 55, hpRestore: 30, kind: 'drink' },
      ],
    },
  });
  root.add(knuGrp);

  // =========================================================================
  // 8. ВЕНЕЦІАНСЬКИЙ МІСТ, МІСТ МЕТРО, МЕТРО «ГІДРОПАРК» & НАСИЧЕНИЙ ГІДРОПАРК
  // =========================================================================
  const hydroGrp = new THREE.Group();
  // Venetian Bridge stepped segments (x: 178..190, z: 145..176)
  const venSegCount = 16;
  const venSegLen = 31 / venSegCount;
  for (let i = 0; i < venSegCount; i++) {
    const z0 = 145 + i * venSegLen;
    const z1 = z0 + venSegLen;
    const zm = (z0 + z1) * 0.5;
    const y0 = venetianBridgeHeightAt(z0);
    const y1 = venetianBridgeHeightAt(z1);
    const ym = (y0 + y1) * 0.5;
    const slope = Math.atan2(y1 - y0, venSegLen);
    const deck = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.35, venSegLen + 0.16)), graniteMat);
    deck.position.set(184, ym - 0.16, zm);
    deck.rotation.x = -slope;
    hydroGrp.add(deck);
    [178.4, 189.6].forEach((rx) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.05, venSegLen + 0.12)), darkIronMat);
      rail.position.set(rx, ym + 0.52, zm);
      rail.rotation.x = -slope;
      hydroGrp.add(rail);
    });
  }
  registerLight(184, 5.2, 160.5, 0xfde047, 2.0, 26, 1.4);

  // Concrete Arched Pedestrian Walkway of МІСТ МЕТРО (x: 55.5..176.0, z: 231.5..235.4, top y = 4.5)
  // Running cleanly beside the unified car-free rail viaduct at z = 237.6!
  const metroBridgeDeck = new THREE.Mesh(track(new THREE.BoxGeometry(120.5, 0.72, 4.1)), graniteMat);
  metroBridgeDeck.position.set(115.75, 4.14, 233.45);
  metroBridgeDeck.receiveShadow = true;
  metroBridgeDeck.castShadow = true;
  const metroWalkway = new THREE.Mesh(track(new THREE.BoxGeometry(120.5, 0.08, 3.8)), marbleFloorMat);
  metroWalkway.position.set(115.75, 4.52, 233.4);
  metroWalkway.receiveShadow = true;
  hydroGrp.add(metroBridgeDeck, metroWalkway);

  // Guardrails & track barriers along Міст Метро Walkway
  const mbSouthRail = new THREE.Mesh(track(new THREE.BoxGeometry(97.5, 1.05, 0.16)), darkIronMat);
  mbSouthRail.position.set(104.25, 5.02, 231.52);
  const mbSouthRailEast = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 1.05, 0.16)), darkIronMat);
  mbSouthRailEast.position.set(174.5, 5.02, 231.52);
  const mbTrackGuardW = new THREE.Mesh(track(new THREE.BoxGeometry(97.5, 0.95, 0.14)), darkIronMat);
  mbTrackGuardW.position.set(104.25, 4.98, 235.3);
  hydroGrp.add(mbSouthRail, mbSouthRailEast, mbTrackGuardW);
  colliders.push(
    { minX: 55.5, maxX: 153.0, minZ: 231.1, maxZ: 231.7, minY: 3.2, maxY: 8.5 },
    { minX: 173.0, maxX: 176.2, minZ: 231.1, maxZ: 231.7, minY: 3.2, maxY: 8.5 },
    { minX: 55.5, maxX: 153.0, minZ: 235.1, maxZ: 235.6, minY: 3.2, maxY: 8.5 },
  );

  // Steel Arched Pedestrian Overpass Footbridge crossing over the curving rail track (x: 43.2..56.0, z: 231.5..235.2, crest y = 9.3)
  for (let s = 0; s < 18; s++) {
    const t0 = s / 18;
    const t1 = (s + 1) / 18;
    const tm = (t0 + t1) * 0.5;
    const xm = 43.2 + tm * 12.8;
    const ym = 4.5 + Math.sin(tm * Math.PI) * 4.8;
    const y0 = 4.5 + Math.sin(t0 * Math.PI) * 4.8;
    const y1 = 4.5 + Math.sin(t1 * Math.PI) * 4.8;
    const ang = Math.atan2(y1 - y0, 12.8 / 18);
    const segDeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.16, 3.7)), steelMat);
    segDeck.position.set(xm, ym - 0.08, 233.35);
    segDeck.rotation.z = ang;
    const railS = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.95, 0.1)), darkIronMat);
    railS.position.set(xm, ym + 0.48, 231.55);
    railS.rotation.z = ang;
    const railN = railS.clone();
    railN.position.z = 235.15;
    hydroGrp.add(segDeck, railS, railN);
  }

  // Concrete Piers & Arches under Міст Метро Walkway
  const pierXs = [65.0, 92.0, 119.0, 147.0, 175.0];
  pierXs.forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 7.6, 4.2)), graniteMat);
    pier.position.set(px, 0.2, 233.4);
    pier.castShadow = true;
    pier.receiveShadow = true;
    hydroGrp.add(pier);
  });
  for (let i = 0; i < pierXs.length - 1; i++) {
    const midX = (pierXs[i] + pierXs[i + 1]) * 0.5;
    const halfSpan = (pierXs[i + 1] - pierXs[i]) * 0.48;
    const arch = new THREE.Mesh(track(new THREE.TorusGeometry(halfSpan, 0.52, 8, 22, Math.PI)), creamStoneMat);
    arch.position.set(midX, -1.8, 232.0);
    arch.scale.set(1.0, 0.44, 1.0);
    hydroGrp.add(arch);
  }

  const mbSignW = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.1, 6.2)),
    makeSignMat(textures.metroBridgeSign, 0.86),
  );
  mbSignW.position.set(56.2, 6.5, 233.4);
  const mbSignE = mbSignW.clone();
  mbSignE.position.set(152.2, 6.5, 233.4);
  mbSignE.rotation.y = Math.PI;
  hydroGrp.add(mbSignW, mbSignE);
  [68, 92, 116, 140, 164].forEach((lx) => addLanternPost(hydroGrp, lx, 4.5, 231.9, 26));

  // Waterfront Entrance Vestibule & Stairs onto Station «Дніпро» (x: 35.0, z: 201..216.5 -> y: 0..4.5)
  const dnVestFloor = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.14, 4.2)), marbleFloorMat);
  dnVestFloor.position.set(35.0, 0.07, 203.4);
  const dnVestWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.0, 4.2)), graniteMat);
  dnVestWallW.position.set(32.9, 2.0, 203.4);
  const dnVestWallE = dnVestWallW.clone();
  dnVestWallE.position.x = 37.1;
  const dnVestRoof = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.45, 4.6)), metroBodyMat);
  dnVestRoof.position.set(35.0, 4.1, 203.4);
  const dnVestLamp = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.12, 1.2)), lampBulbMat);
  dnVestLamp.position.set(35.0, 3.82, 203.4);
  const dnVestSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.9, 0.16)),
    makeSignMat(textures.dniproMetroSign, 0.9),
  );
  dnVestSign.position.set(35.0, 4.1, 201.05);
  dnVestSign.rotation.y = Math.PI;
  const dnRedGlowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.4, roughness: 0.25 }),
  );
  const dnPylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 0.32)), darkIronMat);
  dnPylon.position.set(32.8, 1.9, 200.8);
  const dnPylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.58, 0.1, 10, 20)), dnRedGlowMat);
  dnPylonRing.position.set(32.8, 4.15, 200.8);
  hydroGrp.add(dnVestFloor, dnVestWallW, dnVestWallE, dnVestRoof, dnVestLamp, dnVestSign, dnPylon, dnPylonRing);
  [33.8, 36.2].forEach((tx) => {
    const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.95, 0.95)), darkIronMat);
    turn.position.set(tx, 0.55, 204.6);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.12, 0.34)), dnRedGlowMat);
    bar.position.set(tx, 1.08, 204.25);
    hydroGrp.add(turn, bar);
  });
  for (let s = 0; s < 18; s++) {
    const t = (s + 0.5) / 18;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.28, 0.68)), graniteMat);
    step.position.set(35.0, t * 4.5 - 0.12, 205.5 + t * 11.0);
    step.receiveShadow = true;
    hydroGrp.add(step);
  }
  [33.5, 36.5].forEach((rx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.12, 11.9)), darkIronMat);
    rail.position.set(rx, 2.25 + 0.95, 211.0);
    rail.rotation.x = -Math.atan2(4.5, 11.0);
    hydroGrp.add(rail);
  });

  // Elevated Open-Air Metro Station «Гідропарк» (x: 153..173, z: 222..235.2, platform y = 4.5)
  const hpVestFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 0.14, 4.8)), marbleFloorMat);
  hpVestFloor.position.set(163.0, 0.07, 208.8);
  const hpVestWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 4.2, 4.8)), graniteMat);
  hpVestWallW.position.set(158.0, 2.1, 208.8);
  const hpVestWallE = hpVestWallW.clone();
  hpVestWallE.position.x = 168.0;
  const hpVestRoof = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.48, 5.4)), metroBodyMat);
  hpVestRoof.position.set(163.0, 4.4, 208.8);
  const hpVestSnow = new THREE.Mesh(track(new THREE.BoxGeometry(11.2, 0.16, 5.2)), snowMat);
  hpVestSnow.position.set(163.0, 4.72, 208.8);
  const hpVestLamp = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.12, 1.2)), lampBulbMat);
  hpVestLamp.position.set(163.0, 4.1, 208.8);
  const hpVestSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 1.05, 0.18)),
    makeSignMat(textures.hydroparkMetroSign, 0.92),
  );
  hpVestSign.position.set(163.0, 4.4, 206.05);
  hpVestSign.rotation.y = Math.PI;
  const hpPylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 4.0, 0.4)), darkIronMat);
  hpPylon.position.set(157.0, 2.0, 205.8);
  const hpPylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.7, 0.12, 10, 22)), dnRedGlowMat);
  hpPylonRing.position.set(157.0, 4.5, 205.8);
  hydroGrp.add(hpVestFloor, hpVestWallW, hpVestWallE, hpVestRoof, hpVestSnow, hpVestLamp, hpVestSign, hpPylon, hpPylonRing);
  [160.2, 163.0, 165.8].forEach((tx) => {
    const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.98, 1.0)), darkIronMat);
    turn.position.set(tx, 0.56, 210.0);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.12, 0.38)), dnRedGlowMat);
    bar.position.set(tx, 1.1, 209.65);
    hydroGrp.add(turn, bar);
  });
  colliders.push(
    { minX: 157.5, maxX: 158.6, minZ: 206.2, maxZ: 211.2, minY: -0.5, maxY: 4.8 },
    { minX: 167.4, maxX: 168.5, minZ: 206.2, maxZ: 211.2, minY: -0.5, maxY: 4.8 },
  );

  const hmPlatform = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 0.52, 9.2)), marbleFloorMat);
  hmPlatform.position.set(163, 4.24, 226.6); // abuts metroBridgeDeck south edge without Z-fight
  hmPlatform.receiveShadow = true;
  const hmUnderBeamL = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 4.2, 12.2)), graniteMat);
  hmUnderBeamL.position.set(155.0, 2.1, 228.5);
  const hmUnderBeamR = hmUnderBeamL.clone();
  hmUnderBeamR.position.x = 171.0;
  const hmCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(19.2, 0.35, 12.6)), clearGlassMat);
  hmCanopy.position.set(163, 8.6, 228.5);
  const hmSignN = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.6, 1.25, 0.18)),
    makeSignMat(textures.hydroparkMetroSign, 0.88),
  );
  hmSignN.position.set(163, 8.1, 234.4);
  const hmSignS = hmSignN.clone();
  hmSignS.position.z = 222.4;
  hmSignS.rotation.y = Math.PI;
  hydroGrp.add(hmPlatform, hmUnderBeamL, hmUnderBeamR, hmCanopy, hmSignN, hmSignS);
  [156, 163, 170].forEach((cx) => {
    [224, 233].forEach((cz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 4.2, 8)), steelMat);
      col.position.set(cx, 6.5, cz);
      hydroGrp.add(col);
    });
  });
  const hmPlatRailW = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 1.0, 0.14)), darkIronMat);
  hmPlatRailW.position.set(156.0, 5.0, 222.15);
  const hmPlatRailE = hmPlatRailW.clone();
  hmPlatRailE.position.x = 170.0;
  const hmSideRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.0, 13.0)), darkIronMat);
  hmSideRailW.position.set(153.15, 5.0, 228.5);
  const hmSideRailE = hmSideRailW.clone();
  hmSideRailE.position.x = 172.85;
  hydroGrp.add(hmPlatRailW, hmPlatRailE, hmSideRailW, hmSideRailE);
  colliders.push(
    { minX: 153.0, maxX: 159.0, minZ: 221.9, maxZ: 222.4, minY: 3.2, maxY: 8.5 },
    { minX: 167.0, maxX: 173.0, minZ: 221.9, maxZ: 222.4, minY: 3.2, maxY: 8.5 },
  );
  registerLight(163, 8.0, 228.5, 0x38bdf8, 2.4, 30, 1.3, 1.4);

  for (let s = 0; s < 18; s++) {
    const t = (s + 0.5) / 18;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 0.28, 0.68)), graniteMat);
    step.position.set(163, t * 4.5 - 0.12, 211.0 + t * 11.2);
    step.receiveShadow = true;
    hydroGrp.add(step);
  }
  [159.05, 166.95].forEach((rx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 12.1)), darkIronMat);
    rail.position.set(rx, 2.25 + 0.95, 216.6);
    rail.rotation.x = -Math.atan2(4.5, 11.2);
    hydroGrp.add(rail);
  });

  // 3-Car Elevated Metro Train at Hydropark Viaduct (163.0, 4.64, 237.6)
  const hydroTrainGrp = new THREE.Group();
  hydroTrainGrp.position.set(163, 4.64, 237.6);
  const hydroTrainDoors: THREE.Mesh[] = [];
  const hCarBodyGeo = track(new THREE.BoxGeometry(5.8, 2.75, 2.35));
  const hCarStripeGeo = track(new THREE.BoxGeometry(5.84, 0.26, 2.38));
  const hDoorGeo = track(new THREE.BoxGeometry(0.95, 2.05, 2.42));
  [-6.1, 0, 6.1].forEach((ox) => {
    const body = new THREE.Mesh(hCarBodyGeo, metroTrainBlue);
    body.position.set(ox, 1.42, 0);
    const stripe = new THREE.Mesh(hCarStripeGeo, redStripeMat);
    stripe.position.set(ox, 0.86, 0);
    const d1 = new THREE.Mesh(hDoorGeo, steelMat);
    d1.position.set(ox - 1.5, 1.18, 0);
    const d2 = new THREE.Mesh(hDoorGeo, steelMat);
    d2.position.set(ox + 1.5, 1.18, 0);
    hydroTrainGrp.add(body, stripe, d1, d2);
    hydroTrainDoors.push(d1, d2);
  });
  hydroGrp.add(hydroTrainGrp);

  // Elevated Metro Station «Дніпро» (x: 35.5..44.4, z: 216.0..231.5, y = 4.5, beside track x = 47.0)
  const dnPlatform = new THREE.Mesh(track(new THREE.BoxGeometry(8.9, 0.52, 15.6)), marbleFloorMat);
  dnPlatform.position.set(39.95, 4.24, 223.8);
  dnPlatform.receiveShadow = true;
  const dnUnderPierS = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 6.2, 2.2)), graniteMat);
  dnUnderPierS.position.set(39.95, 1.1, 217.5);
  const dnUnderPierN = dnUnderPierS.clone();
  dnUnderPierN.position.z = 230.0;
  const dnCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.35, 15.2)), clearGlassMat);
  dnCanopy.position.set(39.95, 8.6, 223.8);
  const dnSignE = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.15, 7.2)),
    makeSignMat(textures.dniproMetroSign, 0.88),
  );
  dnSignE.position.set(44.2, 8.0, 223.8);
  dnSignE.rotation.y = Math.PI * 0.5;
  const dnRailS = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.0, 0.14)), darkIronMat);
  dnRailS.position.set(41.4, 5.0, 216.15);
  const dnRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.0, 15.4)), darkIronMat);
  dnRailW.position.set(35.65, 5.0, 223.8);
  const dnRailN = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 1.0, 0.14)), darkIronMat);
  dnRailN.position.set(39.4, 5.0, 231.35);
  const dnYellowLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 15.0)), yellowMailMat);
  dnYellowLine.position.set(44.0, 4.52, 223.8);
  hydroGrp.add(dnPlatform, dnUnderPierS, dnUnderPierN, dnCanopy, dnSignE, dnRailS, dnRailW, dnRailN, dnYellowLine);
  [36.5, 43.2].forEach((cx) => {
    [217.2, 223.8, 230.2].forEach((cz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.2, 8)), steelMat);
      col.position.set(cx, 6.5, cz);
      hydroGrp.add(col);
    });
  });
  registerLight(39.95, 8.0, 223.8, 0xfecaca, 2.4, 28, 1.3, 1.4);

  // 3-Car Train at Dnipro Viaduct Track (47.0, 4.64, 223.0) aligned along Z
  const dniproTrainGrp = new THREE.Group();
  dniproTrainGrp.position.set(47.0, 4.64, 223.0);
  dniproTrainGrp.rotation.y = Math.PI * 0.5;
  const dniproTrainDoors: THREE.Mesh[] = [];
  [-6.1, 0, 6.1].forEach((ox) => {
    const body = new THREE.Mesh(hCarBodyGeo, metroTrainBlue);
    body.position.set(ox, 1.42, 0);
    const stripe = new THREE.Mesh(hCarStripeGeo, redStripeMat);
    stripe.position.set(ox, 0.86, 0);
    const d1 = new THREE.Mesh(hDoorGeo, steelMat);
    d1.position.set(ox - 1.5, 1.18, 0);
    const d2 = new THREE.Mesh(hDoorGeo, steelMat);
    d2.position.set(ox + 1.5, 1.18, 0);
    dniproTrainGrp.add(body, stripe, d1, d2);
    dniproTrainDoors.push(d1, d2);
  });
  hydroGrp.add(dniproTrainGrp);

  // =========================================================================
  // 4 UNIFORM ELEVATED WATERFRONT STATIONS (East of Naberezhna Road, x: 33.4..44.4 -> track x: 47.0)
  // =========================================================================
  interface WaterfrontStationSpec {
    id: 'kontraktova' | 'poshtova' | 'maidan' | 'khreshchatyk';
    zPav: number;
    zStair0: number;
    zPlat0: number;
    zPlat1: number;
    signTex: THREE.Texture;
    glowColor: number;
    glowEmissive: number;
    stripeColor: number;
  }
  const waterfrontStationTrains: Record<string, { grp: THREE.Group; doors: THREE.Mesh[]; zCenter: number }> = {};
  const waterfrontSpecs: WaterfrontStationSpec[] = [
    {
      id: 'kontraktova',
      zPav: 164.0,
      zStair0: 168.0,
      zPlat0: 178.0,
      zPlat1: 194.0,
      signTex: textures.kontraktovaMetroSign,
      glowColor: 0x38bdf8,
      glowEmissive: 0x0284c7,
      stripeColor: 0xfacc15,
    },
    {
      id: 'poshtova',
      zPav: 12.5,
      zStair0: 16.0,
      zPlat0: 26.0,
      zPlat1: 42.0,
      signTex: textures.metroSign,
      glowColor: 0x38bdf8,
      glowEmissive: 0x0284c7,
      stripeColor: 0xfacc15,
    },
    {
      id: 'maidan',
      zPav: -178.0,
      zStair0: -174.0,
      zPlat0: -164.0,
      zPlat1: -148.0,
      signTex: textures.maidanMetroSign,
      glowColor: 0x38bdf8,
      glowEmissive: 0x0284c7,
      stripeColor: 0xfacc15,
    },
    {
      id: 'khreshchatyk',
      zPav: -226.0,
      zStair0: -222.0,
      zPlat0: -212.0,
      zPlat1: -196.0,
      signTex: textures.khreshchatykMetroSign,
      glowColor: 0xef4444,
      glowEmissive: 0xdc2626,
      stripeColor: 0xdc2626,
    },
  ];

  waterfrontSpecs.forEach((sp) => {
    const zMid = (sp.zPlat0 + sp.zPlat1) * 0.5;
    const glowMat = track(
      new THREE.MeshStandardMaterial({
        color: sp.glowColor,
        emissive: sp.glowEmissive,
        emissiveIntensity: 1.4,
        roughness: 0.25,
      }),
    );
    const stripeMat = sp.stripeColor === 0xdc2626 ? redStripeMat : yellowMailMat;

    // Ground Pavilion East of Naberezhna Road (open West toward sidewalk x = 33.4)
    const pavFloor = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.14, 7.4)), marbleFloorMat);
    pavFloor.position.set(36.2, 0.07, sp.zPav);
    const pavWallS = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 4.0, 0.48)), graniteMat);
    pavWallS.position.set(36.2, 2.0, sp.zPav - 3.4);
    const pavWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 4.0, 7.2)), graniteMat);
    pavWallE.position.set(38.8, 2.0, sp.zPav);
    const pavRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.45, 7.8)), metroBodyMat);
    pavRoof.position.set(36.2, 4.1, sp.zPav);
    const pavSnow = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 0.16, 7.6)), snowMat);
    pavSnow.position.set(36.2, 4.42, sp.zPav);
    const pavSign = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 1.0, 5.8)),
      makeSignMat(sp.signTex, 0.9),
    );
    pavSign.position.set(33.15, 4.1, sp.zPav);
    pavSign.rotation.y = -Math.PI * 0.5;
    const pylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 3.8, 0.36)), darkIronMat);
    pylon.position.set(33.1, 1.9, sp.zPav - 3.8);
    const pylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.64, 0.11, 10, 20)), glowMat);
    pylonRing.position.set(33.1, 4.25, sp.zPav - 3.8);
    hydroGrp.add(pavFloor, pavWallS, pavWallE, pavRoof, pavSnow, pavSign, pylon, pylonRing);
    [34.2, 36.0].forEach((tx) => {
      const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.95, 0.95)), darkIronMat);
      turn.position.set(tx, 0.55, sp.zStair0 - 0.8);
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.12, 0.36)), glowMat);
      bar.position.set(tx, 1.08, sp.zStair0 - 1.15);
      hydroGrp.add(turn, bar);
    });

    // Stairs Ascending North (x: 33.4..36.8, z: zStair0..zPlat0, y: 0 -> 4.5)
    for (let s = 0; s < 16; s++) {
      const t = (s + 0.5) / 16;
      const step = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.28, 0.66)), graniteMat);
      step.position.set(35.1, t * 4.5 - 0.12, sp.zStair0 + t * (sp.zPlat0 - sp.zStair0));
      hydroGrp.add(step);
    }
    [33.5, 36.7].forEach((rx) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.12, 11.2)), darkIronMat);
      rail.position.set(rx, 3.2, (sp.zStair0 + sp.zPlat0) * 0.5);
      rail.rotation.x = -Math.atan2(4.5, sp.zPlat0 - sp.zStair0);
      hydroGrp.add(rail);
    });

    // Elevated Platform (x: 35.5..44.4, z: zPlat0..zPlat1, y = 4.5)
    const plat = new THREE.Mesh(track(new THREE.BoxGeometry(8.9, 0.52, 16.0)), marbleFloorMat);
    plat.position.set(39.95, 4.24, zMid);
    plat.receiveShadow = true;
    const pierS = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 6.2, 2.2)), graniteMat);
    pierS.position.set(39.95, 1.1, sp.zPlat0 + 1.8);
    const pierN = pierS.clone();
    pierN.position.z = sp.zPlat1 - 1.8;
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.35, 15.6)), clearGlassMat);
    canopy.position.set(39.95, 8.6, zMid);
    const platSign = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 1.05, 6.4)),
      makeSignMat(sp.signTex, 0.88),
    );
    platSign.position.set(44.2, 8.0, zMid);
    platSign.rotation.y = Math.PI * 0.5;
    const railS = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.0, 0.14)), darkIronMat);
    railS.position.set(41.4, 5.0, sp.zPlat0 + 0.15);
    const railW = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.0, 15.8)), darkIronMat);
    railW.position.set(35.65, 5.0, zMid);
    const railN = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 1.0, 0.14)), darkIronMat);
    railN.position.set(39.95, 5.0, sp.zPlat1 - 0.15);
    const yellowLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 15.4)), yellowMailMat);
    yellowLine.position.set(44.0, 4.52, zMid);
    hydroGrp.add(plat, pierS, pierN, canopy, platSign, railS, railW, railN, yellowLine);
    [36.5, 43.2].forEach((cx) => {
      [sp.zPlat0 + 1.5, zMid, sp.zPlat1 - 1.5].forEach((cz) => {
        const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 4.2, 8)), steelMat);
        col.position.set(cx, 6.5, cz);
        hydroGrp.add(col);
      });
    });
    registerLight(39.95, 7.8, zMid, sp.glowColor, 2.4, 24, 1.3, 1.4);

    // 3-Car Train Docked on Unified Viaduct (x = 47.0, y = 4.64, z = zMid) aligned along Z
    const tGrp = new THREE.Group();
    tGrp.position.set(47.0, 4.64, zMid);
    tGrp.rotation.y = Math.PI * 0.5;
    const doors: THREE.Mesh[] = [];
    [-6.1, 0, 6.1].forEach((ox) => {
      const body = new THREE.Mesh(hCarBodyGeo, metroTrainBlue);
      body.position.set(ox, 1.42, 0);
      const stripe = new THREE.Mesh(hCarStripeGeo, stripeMat);
      stripe.position.set(ox, 0.86, 0);
      const d1 = new THREE.Mesh(hDoorGeo, steelMat);
      d1.position.set(ox - 1.5, 1.18, 0);
      const d2 = new THREE.Mesh(hDoorGeo, steelMat);
      d2.position.set(ox + 1.5, 1.18, 0);
      tGrp.add(body, stripe, d1, d2);
      doors.push(d1, d2);
    });
    hydroGrp.add(tGrp);
    waterfrontStationTrains[sp.id] = { grp: tGrp, doors, zCenter: zMid };
  });

  // Hydropark Cobblestone Park Alley Network (staggered Y to prevent Z-fighting)
  const hpMainAve = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.08, 74.0)), graniteMat);
  hpMainAve.position.set(182.0, 0.08, 213.0); // top 0.12, clear above hpBeachWalk (0.095)
  hpMainAve.receiveShadow = true;
  const hpCrossAlley = new THREE.Mesh(track(new THREE.BoxGeometry(68.0, 0.08, 4.4)), graniteMat);
  hpCrossAlley.position.set(182.0, 0.035, 195.0); // top 0.075
  hpCrossAlley.receiveShadow = true;
  const hpMetroWalk = new THREE.Mesh(track(new THREE.BoxGeometry(22.0, 0.08, 4.8)), graniteMat);
  hpMetroWalk.position.set(171.0, 0.035, 209.0);
  hpMetroWalk.receiveShadow = true;
  const hpBeachWalk = new THREE.Mesh(track(new THREE.BoxGeometry(36.0, 0.08, 4.0)), graniteMat);
  hpBeachWalk.position.set(198.0, 0.055, 206.0); // top 0.095 vs hpMetroWalk 0.075
  hpBeachWalk.receiveShadow = true;
  const hpCourtWalk = new THREE.Mesh(track(new THREE.BoxGeometry(22.0, 0.08, 3.6)), graniteMat);
  hpCourtWalk.position.set(191.0, 0.035, 232.0);
  hpCourtWalk.receiveShadow = true;
  hydroGrp.add(hpMainAve, hpCrossAlley, hpMetroWalk, hpBeachWalk, hpCourtWalk);

  // Central Festive Hydropark Plaza & Illuminated Christmas Tree (182, 0, 218)
  const hpPlazaDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(8.8, 9.0, 0.1, 24)), marbleFloorMat);
  hpPlazaDisc.position.set(182.0, 0.05, 218.0);
  hpPlazaDisc.receiveShadow = true;
  const hpTreeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.34, 1.4, 8)), trunkMat);
  hpTreeTrunk.position.set(182.0, 0.7, 218.0);
  const hpTreeC1 = new THREE.Mesh(track(new THREE.ConeGeometry(2.5, 3.4, 10)), pineGreenMat);
  hpTreeC1.position.set(182.0, 2.7, 218.0);
  const hpTreeC2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.85, 2.8, 10)), pineGreenMat);
  hpTreeC2.position.set(182.0, 4.8, 218.0);
  const hpTreeC3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 2.2, 10)), pineGreenMat);
  hpTreeC3.position.set(182.0, 6.5, 218.0);
  const hpTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42, 0)), ornamentGoldMat);
  hpTreeStar.position.set(182.0, 7.85, 218.0);
  hydroGrp.add(hpPlazaDisc, hpTreeTrunk, hpTreeC1, hpTreeC2, hpTreeC3, hpTreeStar);
  colliders.push({ minX: 180.0, maxX: 184.0, minZ: 216.0, maxZ: 220.0 });
  registerLight(182.0, 5.2, 218.0, 0xfbbf24, 2.2, 26, 1.3, 1.2);
  benchSpots.push(
    { x: 175.5, y: 0, z: 218.0, yaw: Math.PI * 0.5 },
    { x: 188.5, y: 0, z: 218.0, yaw: -Math.PI * 0.5 },
  );

  // Interactive Winter Café Pavilion «Гідропарк Бістро» at (172, 0, 189.5)
  const bistroBody = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 3.4, 5.2)), warmWoodMat);
  bistroBody.position.set(172.0, 1.7, 189.5);
  const bistroWindow = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 1.6, 5.3)), warmGlassMat);
  bistroWindow.position.set(172.0, 1.85, 189.5);
  const bistroRoof = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.45, 6.0)), snowMat);
  bistroRoof.position.set(172.0, 3.6, 189.5);
  const bistroSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.4, 0.95, 0.16)),
    makeSignMat(textures.hydroparkBistroSign, 0.85),
  );
  bistroSign.position.set(172.0, 3.15, 192.25);
  const bistroChimney = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 1.6, 0.6)), brickMat);
  bistroChimney.position.set(174.0, 4.3, 188.0);
  const bistroBrazier = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.45, 0.75, 10)), darkIronMat);
  bistroBrazier.position.set(167.2, 0.38, 192.4);
  const bistroFlame = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.36, 0.75, 7)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316 })),
  );
  bistroFlame.position.set(167.2, 0.95, 192.4);
  const bistroNpc = createNpcPerson({ coatColor: 0xb91c1c, apronColor: 0xf8fafc, hatColor: 0xfef3c7, hairColor: 0x451a03 });
  bistroNpc.group.position.set(172.0, 0.08, 192.8);
  disposables.push(bistroNpc);
  hydroGrp.add(bistroBody, bistroWindow, bistroRoof, bistroSign, bistroChimney, bistroBrazier, bistroFlame, bistroNpc.group);
  addSteamEmitter(174.0, 5.2, 188.0, 3);
  colliders.push({ minX: 168.4, maxX: 175.6, minZ: 186.8, maxZ: 192.2 });
  registerLight(172.0, 3.4, 193.0, 0xfdba74, 2.2, 22, 1.3, 1.3);
  shopZones.push({
    x: 172.0,
    y: 0,
    z: 194.2,
    radius: 4.6,
    info: {
      shopId: 'hydropark_bistro',
      title: 'Кафе «Гідропарк Бістро»',
      cashierName: 'Шеф Тарас',
      items: [
        { id: 'hb_mulled', name: 'Пряний зимовий глінтвейн', price: 75, hpRestore: 30, kind: 'drink' },
        { id: 'hb_bograch', name: 'Гарячий бограч у хлібі', price: 135, hpRestore: 55, kind: 'food' },
        { id: 'hb_burger', name: 'Дніпровський манґал-бургер', price: 120, hpRestore: 48, kind: 'food' },
      ],
    },
  });

  // Floodlit Winter Streetball / Volleyball Court at (206, 0, 232)
  const sbCourt = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.1, 10.0)), turfSnowMat);
  sbCourt.position.set(206.0, 0.05, 232.0);
  const sbMidLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.03, 9.4)), whiteLineMat);
  sbMidLine.position.set(206.0, 0.11, 232.0);
  const sbCenterCircle = new THREE.Mesh(track(new THREE.RingGeometry(1.4, 1.56, 20)), whiteLineMat);
  sbCenterCircle.rotation.x = -Math.PI * 0.5;
  sbCenterCircle.position.set(206.0, 0.11, 232.0);
  const sbBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 12, 12)), coneOrangeMat);
  sbBall.position.set(206.0, 0.32, 232.0);
  hydroGrp.add(sbCourt, sbMidLine, sbCenterCircle, sbBall);
  [199.4, 212.6].forEach((hx) => {
    const dir = hx < 206 ? 1 : -1;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 3.3, 8)), darkIronMat);
    pole.position.set(hx, 1.65, 232.0);
    const board = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.05, 1.6)), whiteLineMat);
    board.position.set(hx + dir * 0.35, 3.15, 232.0);
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.04, 6, 14)), coneOrangeMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.set(hx + dir * 0.72, 2.85, 232.0);
    hydroGrp.add(pole, board, rim);
  });
  const sbNpcA = createNpcPerson({ coatColor: 0x0284c7, hatColor: 0xfacc15, hairColor: 0x1e293b });
  sbNpcA.group.position.set(203.2, 0.1, 231.0);
  const sbNpcB = createNpcPerson({ coatColor: 0xbe123c, hatColor: 0x0f172a, hairColor: 0x78350f });
  sbNpcB.group.position.set(208.5, 0.1, 233.2);
  sbNpcB.group.rotation.y = Math.PI;
  disposables.push(sbNpcA, sbNpcB);
  hydroGrp.add(sbNpcA.group, sbNpcB.group);
  addLanternPost(hydroGrp, 206.0, 0, 226.2, 26);

  // Dnieper Waterfront Winter Gazebo («Альтанка», 215, 0, 192) & North Pier (182, 0, 248)
  const gazFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(3.6, 3.8, 0.24, 8)), graniteMat);
  gazFloor.position.set(215.0, 0.12, 192.0);
  const gazRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.1, 2.0, 8)), warmWoodMat);
  gazRoof.position.set(215.0, 4.1, 192.0);
  const gazSnowCap = new THREE.Mesh(track(new THREE.ConeGeometry(3.9, 1.4, 8)), snowMat);
  gazSnowCap.position.set(215.0, 4.45, 192.0);
  hydroGrp.add(gazFloor, gazRoof, gazSnowCap);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 3.1, 8)), warmWoodMat);
    col.position.set(215.0 + Math.cos(ang) * 3.1, 1.65, 192.0 + Math.sin(ang) * 3.1);
    hydroGrp.add(col);
  }
  registerLight(215.0, 3.2, 192.0, 0xfef08a, 1.9, 20, 1.4, 1.1);
  benchSpots.push({ x: 215.0, y: 0.2, z: 192.0, yaw: -Math.PI * 0.5 });

  // Hydropark Outdoor Scrap-Iron Gym («Качалка») at (196, 0, 206)
  const gymPad = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.12, 14)), graniteMat);
  gymPad.position.set(196, 0.06, 206);
  const gymBanner = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.2, 1.2, 0.18)),
    makeSignMat(textures.hydroparkSign, 0.78),
  );
  gymBanner.position.set(196, 3.6, 199.5);
  hydroGrp.add(gymPad, gymBanner);
  // Heavy Squat Racks, Barbells & Tractor Tires
  [192, 196, 200].forEach((rx) => {
    const frameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.2, 0.18)), darkIronMat);
    frameL.position.set(rx - 0.8, 1.1, 206);
    const frameR = frameL.clone();
    frameR.position.x = rx + 0.8;
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8)), steelMat);
    bar.rotation.z = Math.PI * 0.5;
    bar.position.set(rx, 1.55, 206);
    const plateL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 12)), darkIronMat);
    plateL.rotation.z = Math.PI * 0.5;
    plateL.position.set(rx - 1.05, 1.55, 206);
    const plateR = plateL.clone();
    plateR.position.x = rx + 1.05;
    hydroGrp.add(frameL, frameR, bar, plateL, plateR);
  });
  const bigTire = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.3, 10, 18)), darkIronMat);
  bigTire.rotation.x = Math.PI * 0.5;
  bigTire.position.set(202, 0.32, 209);
  const gymNpc = createNpcPerson({ coatColor: 0x334155, hatColor: 0x0f172a, hairColor: 0x1f2937 });
  gymNpc.group.position.set(194.2, 0.08, 204.2);
  disposables.push(gymNpc);
  hydroGrp.add(bigTire, gymNpc.group);
  benchSpots.push({ x: 189, y: 0, z: 202, yaw: Math.PI * 0.5 });

  // Hydropark Snowy Pines & Park Lanterns filling out the island landscape
  [
    [155, 184, 1.05], [164, 183, 1.15], [198, 182, 1.1], [212, 181, 1.0],
    [154, 204, 1.1], [156, 244, 1.15], [168, 248, 1.05], [192, 246, 1.1],
    [206, 247, 1.15], [218, 244, 1.05], [219, 218, 1.1], [218, 204, 1.0],
    [194, 190, 0.95], [174, 224, 1.0], [192, 224, 1.05], [204, 185, 1.08],
    [164, 198, 0.95], [214, 179, 0.92],
  ].forEach(([px, pz, sc]) => addSnowyPine(hydroGrp, px, 0, pz, sc));

  addLanternPost(hydroGrp, 178.5, 0, 186.0, 22);
  addLanternPost(hydroGrp, 185.5, 0, 202.0, 22);
  addLanternPost(hydroGrp, 178.5, 0, 212.0, 22);
  addLanternPost(hydroGrp, 185.5, 0, 228.0, 22);
  addLanternPost(hydroGrp, 178.5, 0, 246.0, 22);
  addLanternPost(hydroGrp, 155.0, 0, 195.0, 22);

  benchSpots.push(
    { x: 185.5, y: 0, z: 186.0, yaw: -Math.PI * 0.5 },
    { x: 178.5, y: 0, z: 242.0, yaw: Math.PI * 0.5 },
  );
  root.add(hydroGrp);

  // =========================================================================
  // 9. ЛЬОДОВИЙ ГОНОЧНИЙ ТРЕК НА ДНІПРІ (y = -2.14, x: 56..124, z: 75..210)
  // =========================================================================
  const iceTrackGrp = new THREE.Group();
  const trackGantryL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.8, 0.45)), darkIronMat);
  trackGantryL.position.set(67.5, -2.14 + 2.4, 112);
  const trackGantryR = trackGantryL.clone();
  trackGantryR.position.x = 80.5;
  const trackGantryTop = new THREE.Mesh(track(new THREE.BoxGeometry(13.6, 1.2, 0.4)), darkIronMat);
  trackGantryTop.position.set(74, -2.14 + 4.4, 112);
  const trackBanner = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.6, 1.25, 0.16)),
    makeSignMat(textures.iceTrackSign, 0.9),
  );
  trackBanner.position.set(74, -2.14 + 4.4, 111.75);
  const trackBannerBack = trackBanner.clone();
  trackBannerBack.position.z = 112.25;
  trackBannerBack.rotation.y = Math.PI;
  iceTrackGrp.add(trackGantryL, trackGantryR, trackGantryTop, trackBanner, trackBannerBack);
  registerLight(74, 2.2, 112, 0x38bdf8, 2.0, 28, 1.3);

  // Crisp Packed-Ice Racing Circuit Ribbon & Start/Finish Checkered Line at y = -2.10
  const iceLaneMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.32, metalness: 0.14 }),
  );
  const curbRedMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }));
  const curbWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
  const trackSegmentGeo = track(new THREE.BoxGeometry(8.8, 0.06, 9.6));
  const curbGeo = track(new THREE.BoxGeometry(0.55, 0.08, 6.2));
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const cx = 92 + Math.cos(a) * 21;
    const cz = 140 + Math.sin(a) * 55;
    const rotY = Math.atan2(-21 * Math.sin(a), 55 * Math.cos(a));
    const seg = new THREE.Mesh(trackSegmentGeo, iceLaneMat);
    seg.position.set(cx, -2.11, cz);
    seg.rotation.y = rotY;
    seg.receiveShadow = true;
    const cMat = i % 2 === 0 ? curbRedMat : curbWhiteMat;
    const outerCurb = new THREE.Mesh(curbGeo, cMat);
    outerCurb.position.set(92 + Math.cos(a) * 25.5, -2.1, 140 + Math.sin(a) * 60);
    outerCurb.rotation.y = rotY;
    const innerCurb = new THREE.Mesh(curbGeo, cMat);
    innerCurb.position.set(92 + Math.cos(a) * 16.5, -2.1, 140 + Math.sin(a) * 50);
    innerCurb.rotation.y = rotY;
    iceTrackGrp.add(seg, outerCurb, innerCurb);
  }
  const startFinishStrip = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 0.07, 1.8)), whiteLineMat);
  startFinishStrip.position.set(74, -2.095, 112);
  iceTrackGrp.add(startFinishStrip);

  // 40 InstancedMesh Racing Cones around the Ice Oval Circuit
  const conePositions: [number, number][] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const outer = i % 2 === 0;
    const rx = outer ? 26 : 16;
    const rz = outer ? 62 : 48;
    conePositions.push([92 + Math.cos(a) * rx, 140 + Math.sin(a) * rz]);
  }
  const coneGeo = track(new THREE.ConeGeometry(0.32, 0.85, 8));
  const instCones = new THREE.InstancedMesh(coneGeo, coneOrangeMat, conePositions.length);
  const dummy = new THREE.Object3D();
  conePositions.forEach(([cx, cz], i) => {
    dummy.position.set(cx, -2.14 + 0.42, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    instCones.setMatrixAt(i, dummy.matrix);
  });
  instCones.instanceMatrix.needsUpdate = true;
  iceTrackGrp.add(instCones);

  const iceCheckpointRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(3.8, 0.2, 10, 28)),
    ornamentGoldMat,
  );
  iceCheckpointRing.position.set(74, -2.14 + 3.8, 150);
  iceCheckpointRing.visible = false;
  iceTrackGrp.add(iceCheckpointRing);
  root.add(iceTrackGrp);

  // =========================================================================
  // 10. ЖИВІ ВУЛИЧНІ ДЕТАЛІ (Світлофори, гірлянди, дим/пар, бурульки)
  // =========================================================================
  // 4 Animated 3-phase Traffic Lights
  const trafficRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.2 }),
  );
  const trafficYellowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.2 }),
  );
  const trafficGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.8 }),
  );
  [
    [-7.5, 54],
    [-7.5, 124],
    [23.5, 88],
    [23.5, -152],
  ].forEach(([tx, tz]) => {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8)), darkIronMat);
    pole.position.set(tx, 2.2, tz);
    const housing = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 1.15, 0.36)), darkIronMat);
    housing.position.set(tx, 4.45, tz);
    const rLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), trafficRedMat);
    rLamp.position.set(tx, 4.82, tz - 0.19);
    const yLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), trafficYellowMat);
    yLamp.position.set(tx, 4.45, tz - 0.19);
    const gLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), trafficGreenMat);
    gLamp.position.set(tx, 4.08, tz - 0.19);
    root.add(pole, housing, rLamp, yLamp, gLamp);
  });

  // Overhead Glowing Festive Cable Garlands across Sahaidachnoho North (z = 260, 280, 300, 320)
  const garlBulbGeo = track(new THREE.SphereGeometry(0.12, 8, 8));
  [260, 280, 300, 320].forEach((gz) => {
    const wire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 24, 6)), darkIronMat);
    wire.rotation.z = Math.PI * 0.5;
    wire.position.set(-2, 6.2, gz);
    root.add(wire);
    for (let k = -10; k <= 10; k += 2.5) {
      const sag = Math.cos((k / 10) * Math.PI * 0.5) * 0.45;
      const bulb = new THREE.Mesh(
        garlBulbGeo,
        Math.abs(k) % 5 === 0 ? ornamentCyanMat : ornamentGoldMat,
      );
      bulb.position.set(-2 + k, 6.08 - sag, gz);
      root.add(bulb);
    }
  });

  // Podil Cafe & Bakery Chimney Steam Sprites
  addSteamEmitter(-14.5, 5.8, 29, 3);
  addSteamEmitter(14.0, 5.8, 65.5, 3);

  // InstancedMesh Roof Icicles (сосульки) lining Podil eaves
  const icicleCoords: [number, number, number][] = [];
  for (let iz = 24; iz <= 180; iz += 4.5) {
    icicleCoords.push([-9.6, 5.2, iz]);
    icicleCoords.push([6.2, 5.2, iz]);
  }
  const icicleGeo = track(new THREE.ConeGeometry(0.055, 0.42, 6));
  const icicleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.1,
      metalness: 0.25,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const instIcicles = new THREE.InstancedMesh(icicleGeo, icicleMat, icicleCoords.length);
  icicleCoords.forEach(([ix, iy, iz], i) => {
    dummy.position.set(ix, iy, iz);
    dummy.rotation.set(Math.PI, 0, 0);
    dummy.scale.set(1, 0.7 + ((i * 7) % 5) * 0.18, 1);
    dummy.updateMatrix();
    instIcicles.setMatrixAt(i, dummy.matrix);
  });
  instIcicles.instanceMatrix.needsUpdate = true;
  root.add(instIcicles);

  markDynamic(
    barrierPivot,
    jkLiftCabin,
    jkLiftDoor,
    gkNpc.group,
    penaltyBall,
    mmLiftCabin,
    arsTrainGrp,
    olTrainGrp,
    hydroTrainGrp,
    dniproTrainGrp,
    iceCheckpointRing,
    ...Object.values(waterfrontStationTrains).map((st) => st.grp),
  );
  scene.add(root);

  return {
    isNearJkLift: (pos: THREE.Vector3) => {
      if (Math.hypot(pos.x + 15, pos.z - 376) > 3.8) return false;
      return pos.y < 3.0 || Math.abs(pos.y - 18.0) < 2.8 || pos.y > 21.5;
    },
    setJkLiftHeight: (y: number, doorsClosed: boolean) => {
      jkLiftCabin.position.y = y;
      jkLiftDoor.position.z = doorsClosed ? 0 : 1.7;
      jkLiftDoor.visible = doorsClosed;
    },
    isNearTuningGarage: (pos: THREE.Vector3) =>
      pos.y < 3.0 && Math.hypot(pos.x - 8.5, pos.z - 305) < 6.4,
    isNearMailbox: (pos: THREE.Vector3) =>
      pos.y < 3.0 && Math.hypot(pos.x - 11.2, pos.z + 177.5) < 3.6,
    isNearStadiumPenalty: (pos: THREE.Vector3) =>
      pos.y < 3.0 && Math.hypot(pos.x - stCx, pos.z + 345) < 6.5,
    shootPenaltyKick: () => {
      const keeperOffset = Math.sin(performance.now() * 0.0024) * 3.1;
      const aimX = keeperOffset > 0 ? stCx - 2.6 : stCx + 2.6;
      const scored = Math.abs(aimX - (stCx + keeperOffset)) > 1.2;
      penaltyTarget.set(aimX, scored ? 1.5 : 0.9, -362.0);
      penaltyBallTimer = 0.85;
      return { scored };
    },
    isNearLavraBinocular: (pos: THREE.Vector3) =>
      pos.y > 15.0 && (Math.hypot(pos.x - 54, pos.z + 310) < 3.8 || (pos.y >= 42.0 && Math.hypot(pos.x - 83.8, pos.z + 334.5) < 2.2)),
    isNearMotherlandLift: (pos: THREE.Vector3) =>
      (Math.hypot(pos.x - 80.0, pos.z + 336.8) < 3.6 && Math.abs(pos.y - 18.0) < 2.8) ||
      (Math.hypot(pos.x - 82.55, pos.z + 335.5) < 2.2 && pos.y >= 42.0),
    setMotherlandLiftHeight: (y: number, _doorsClosed: boolean) => {
      mmLiftCabin.position.set(80.0, y, -336.8);
    },
    isNearHydroparkMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 153 &&
      pos.x <= 173 &&
      pos.z >= 222 &&
      pos.z <= 235.5,
    setHydroparkTrainOffset: (offsetX: number) => {
      hydroTrainGrp.position.x = 163 + offsetX;
    },
    isNearDniproMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 35.4 &&
      pos.x <= 44.6 &&
      pos.z >= 216.0 &&
      pos.z <= 232.0,
    setDniproTrainOffset: (offsetZ: number) => {
      dniproTrainGrp.position.z = 223.0 + offsetZ;
    },
    isNearKontraktovaMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 35.4 &&
      pos.x <= 44.6 &&
      pos.z >= 177.8 &&
      pos.z <= 194.2,
    setKontraktovaTrainOffset: (offsetZ: number) => {
      waterfrontStationTrains.kontraktova.grp.position.z = waterfrontStationTrains.kontraktova.zCenter + offsetZ;
    },
    isNearPoshtovaMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 35.4 &&
      pos.x <= 44.6 &&
      pos.z >= 25.8 &&
      pos.z <= 42.2,
    setPoshtovaTrainOffset: (offsetZ: number) => {
      waterfrontStationTrains.poshtova.grp.position.z = waterfrontStationTrains.poshtova.zCenter + offsetZ;
    },
    isNearMaidanMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 35.4 &&
      pos.x <= 44.6 &&
      pos.z >= -164.2 &&
      pos.z <= -147.8,
    setMaidanTrainOffset: (offsetZ: number) => {
      waterfrontStationTrains.maidan.grp.position.z = waterfrontStationTrains.maidan.zCenter + offsetZ;
    },
    isNearKhreshchatykMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= 35.4 &&
      pos.x <= 44.6 &&
      pos.z >= -212.2 &&
      pos.z <= -195.8,
    setKhreshchatykTrainOffset: (offsetZ: number) => {
      waterfrontStationTrains.khreshchatyk.grp.position.z = waterfrontStationTrains.khreshchatyk.zCenter + offsetZ;
    },
    isNearArsenalnaMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 11.5 &&
      pos.y <= 16.5 &&
      pos.x >= 96.8 &&
      pos.x <= 102.0 &&
      pos.z >= -292.2 &&
      pos.z <= -275.8,
    setArsenalnaTrainOffset: (offsetZ: number) => {
      arsTrainGrp.position.z = -284.0 + offsetZ;
    },
    isNearOlimpiyskaMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.8 &&
      pos.y <= 7.2 &&
      pos.x >= -62.0 &&
      pos.x <= -57.4 &&
      pos.z >= -353.2 &&
      pos.z <= -336.8,
    setOlimpiyskaTrainOffset: (offsetZ: number) => {
      olTrainGrp.position.z = -345.0 + offsetZ;
    },
    setBridgeMetroCar: (_visible: boolean, _worldX: number) => {},
    isNearHydroparkGym: (pos: THREE.Vector3) =>
      pos.y < 2.5 && Math.hypot(pos.x - 196, pos.z - 206) < 7.5,
    isNearIceTrackStart: (pos: THREE.Vector3) =>
      pos.y < -0.9 && Math.hypot(pos.x - 74, pos.z - 112) < 9.5,
    setIceRaceCheckpoint: (idx: number | null) => {
      if (idx === null || idx < 0 || idx >= ICE_RACE_CHECKPOINTS.length) {
        iceCheckpointRing.visible = false;
        return;
      }
      iceCheckpointRing.visible = true;
      const [cx, cz] = ICE_RACE_CHECKPOINTS[idx];
      iceCheckpointRing.position.set(cx, -2.14 + 3.8, cz);
    },
    update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => {
      // 1. Barrier arm lifts automatically when player/car is near Elite JK gate
      const nearGate = Math.hypot(playerPos.x + 11, playerPos.z - 327.5) < 11.5;
      const targetAngle = nearGate ? Math.PI * 0.44 : 0;
      barrierPivot.rotation.z = THREE.MathUtils.damp(barrierPivot.rotation.z, targetAngle, 6, dt);

      // 2. Traffic lights 12-second 3-phase cycle
      const phase = timeSec % 12;
      trafficRedMat.emissiveIntensity = phase < 5.0 ? 2.0 : 0.15;
      trafficYellowMat.emissiveIntensity =
        (phase >= 5.0 && phase < 6.5) || phase >= 11.0 ? 2.0 : 0.15;
      trafficGreenMat.emissiveIntensity = phase >= 6.5 && phase < 11.0 ? 2.0 : 0.15;

      // 3. Steam sprites gently drifting up
      for (let i = 0; i < steamSprites.length; i++) {
        const st = steamSprites[i];
        const c = (timeSec * 0.36 + st.phase) % 1;
        st.sprite.position.y = st.baseY + c * 2.2;
        const sc = 0.75 + c * 1.15;
        st.sprite.scale.set(sc, sc, 1);
      }

      // 4. Stadium Goalkeeper & Penalty Ball animation
      if (playerPos.z < -290) {
        gkNpc.group.position.x = stCx + Math.sin(timeSec * 2.4) * 3.1;
        if (penaltyBallTimer > 0) {
          penaltyBallTimer = Math.max(0, penaltyBallTimer - dt);
          const pt = 1 - penaltyBallTimer / 0.85;
          penaltyBall.position.lerpVectors(penaltyStart, penaltyTarget, pt);
          penaltyBall.position.y += Math.sin(pt * Math.PI) * 1.3;
          if (penaltyBallTimer === 0) {
            penaltyBall.position.copy(penaltyStart);
          }
        }
      }

      // 5. Elevated Metro Viaduct Train Doors
      const dOpen = 0.5 + 0.5 * Math.sin(timeSec * 0.55);
      if (playerPos.x > 130 && playerPos.z > 190) {
        for (let i = 0; i < hydroTrainDoors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.1;
          hydroTrainDoors[i].position.x = carBase + sign * 1.5 + sign * dOpen * 0.45;
        }
      }
      if (playerPos.x > 25 && playerPos.z > 200) {
        for (let i = 0; i < dniproTrainDoors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.1;
          dniproTrainDoors[i].position.x = carBase + sign * 1.5 + sign * dOpen * 0.45;
        }
      }
      if (playerPos.y > 10 && playerPos.z < -240) {
        for (let i = 0; i < arsTrainDoors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 5.9;
          arsTrainDoors[i].position.x = carBase + sign * 1.4 + sign * dOpen * 0.42;
        }
      }
      if (playerPos.z < -290) {
        for (let i = 0; i < olTrainDoors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 5.9;
          olTrainDoors[i].position.x = carBase + sign * 1.4 + sign * dOpen * 0.42;
        }
      }
      if (playerPos.x > 20 && playerPos.y > 1.5) {
        waterfrontSpecs.forEach((sp) => {
          const st = waterfrontStationTrains[sp.id];
          if (Math.abs(playerPos.z - st.zCenter) < 35) {
            for (let i = 0; i < st.doors.length; i++) {
              const sign = i % 2 === 0 ? -1 : 1;
              const carBase = (Math.floor(i / 2) - 1) * 6.1;
              st.doors[i].position.x = carBase + sign * 1.5 + sign * dOpen * 0.45;
            }
          }
        });
      }

      // 6. Ice Track Checkpoint pulse
      if (iceCheckpointRing.visible) {
        const s = 1 + Math.sin(timeSec * 5.2) * 0.08;
        iceCheckpointRing.scale.set(s, s, s);
      }
    },
    setApartmentState: (state: ApartmentState) => {
      // TV Screen
      if (state.tvOn) {
        aptTvMat.color.setHex(0x1e3a8a);
        aptTvMat.emissive.setHex(state.decorTheme === 'neon' ? 0x06b6d4 : 0x3b82f6);
        aptTvMat.emissiveIntensity = 1.15;
      } else {
        aptTvMat.color.setHex(0x090d16);
        aptTvMat.emissive.setHex(0x000000);
        aptTvMat.emissiveIntensity = 0;
      }
      // Fireplace Hearth
      if (state.fireplaceOn) {
        aptFireMat.color.setHex(0xf97316);
        aptFireMat.emissive.setHex(0xea580c);
        aptFireMat.emissiveIntensity = 2.1;
      } else {
        aptFireMat.color.setHex(0x27272a);
        aptFireMat.emissive.setHex(0x000000);
        aptFireMat.emissiveIntensity = 0;
      }
      // Apartment Interior Lights
      aptCeilingLampMat.emissiveIntensity = state.lightsOn ? 1.8 : 0.05;
      aptCeilingLampMat.emissive.setHex(state.decorTheme === 'neon' ? 0x38bdf8 : 0xfde68a);

      // Decor Themes ('classic' | 'golden' | 'neon')
      if (state.decorTheme === 'classic') {
        aptSofaMat.color.setHex(0x0f766e);
        aptRugMat.color.setHex(0xe2e8f0);
        aptPillowMat.color.setHex(0xbe123c);
        aptBedClothMat.color.setHex(0xf8fafc);
      } else if (state.decorTheme === 'golden') {
        aptSofaMat.color.setHex(0x92400e);
        aptRugMat.color.setHex(0xfef3c7);
        aptPillowMat.color.setHex(0xd97706);
        aptBedClothMat.color.setHex(0xfffbeb);
      } else {
        aptSofaMat.color.setHex(0x312e81);
        aptRugMat.color.setHex(0x1e293b);
        aptPillowMat.color.setHex(0xec4899);
        aptBedClothMat.color.setHex(0xcffafe);
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
