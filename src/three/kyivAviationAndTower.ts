import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';
import type { PlaneFlightStage } from '../types/scene';

export type AirportId = 'iev' | 'kbp';

export interface PlanePoseSnapshot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  stage: PlaneFlightStage;
  gearDown: boolean;
}

export interface KyivAviationAndTowerRig {
  getNearAirportGate: (pos: THREE.Vector3) => AirportId | null;
  getPlaneWorldPos: (out: THREE.Vector3) => THREE.Vector3;
  getAmbientStage: () => PlaneFlightStage;
  getFlightPoseAt: (dir: 'iev_to_kbp' | 'kbp_to_iev', progress: number, outPos: THREE.Vector3) => {
    yaw: number;
    pitch: number;
    roll: number;
    gearDown: boolean;
    stage: PlaneFlightStage;
  };
  setPlayerFlightState: (
    active: boolean,
    dir: 'iev_to_kbp' | 'kbp_to_iev',
    progress: number,
    cabinView: boolean,
  ) => void;
  isNearTvLift: (pos: THREE.Vector3) => boolean;
  setTvLiftHeight: (y: number, moving: boolean) => void;
  isNearZhulianyMetroTrain: (pos: THREE.Vector3) => boolean;
  setZhulianyTrainOffset: (offset: number) => void;
  isNearBoryspilMetroTrain: (pos: THREE.Vector3) => boolean;
  setBoryspilTrainOffset: (offset: number) => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

function createBoardTexture(title: string, line1: string, line2: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#090f1d';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 56);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px monospace';
  ctx.fillText(line1, 256, 128);
  ctx.fillStyle = '#86efac';
  ctx.font = '600 24px monospace';
  ctx.fillText(line2, 256, 186);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMetroSignTexture(stationTitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0c1c36';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('M', 28, 82);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stationTitle, 96, 76);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildKyivAviationAndTower(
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
): KyivAviationAndTowerRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivAviationAndTVTower';

  const {
    snowMat,
    darkIronMat,
    clearGlassMat,
    warmWoodMat,
    marbleFloorMat,
    goldMat,
    lampBulbMat,
  } = mats;

  const asphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltSnow,
      color: 0x334155,
      roughness: 0.78,
      metalness: 0.14,
    }),
  );
  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.concretePanel,
      bumpMap: textures.concreteBump,
      bumpScale: 0.04,
      color: 0x8a97a8,
      roughness: 0.82,
      metalness: 0.14,
    }),
  );
  const brushedTitaniumMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0xdbe4ef,
      roughness: 0.36,
      metalness: 0.45,
    }),
  );
  const darkGraniteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.graniteWall,
      color: 0x475569,
      roughness: 0.74,
      metalness: 0.15,
    }),
  );
  const curtainGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.15,
      roughness: 0.08,
      transparent: true,
      opacity: 0.34,
    }),
  );
  const redSteelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.steelTruss,
      color: 0xef3030,
      roughness: 0.45,
      metalness: 0.45,
    }),
  );
  const whiteSteelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.steelTruss,
      color: 0xf6f9fc,
      roughness: 0.42,
      metalness: 0.35,
    }),
  );
  const beaconRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xef4444,
      emissiveIntensity: 3.0,
      roughness: 0.2,
    }),
  );
  const cyanLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
  );
  const runwayStripMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const runwayEdgeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.8 }),
  );

  // =========================================================================
  // 1. ВЕЛИКА КИЇВСЬКА ТЕЛЕВЕЖА (Enterable Glass Vestibule + Express Lift 0m<->50m<->92m)
  // =========================================================================
  const tvCx = -175;
  const tvCz = 355;
  const tvGrp = new THREE.Group();
  tvGrp.position.set(tvCx, 0, tvCz);

  const tvPlaza = new THREE.Mesh(track(new THREE.CylinderGeometry(18, 19, 0.2, 24)), marbleFloorMat);
  tvPlaza.position.y = 0.06;
  tvPlaza.receiveShadow = true;
  tvGrp.add(tvPlaza);

  // Enterable Ground Glass Vestibule (radius = 5.4m, open East & South doorways!)
  const vestFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(5.5, 5.6, 0.14, 24)), marbleFloorMat);
  vestFloor.position.y = 0.15;
  vestFloor.receiveShadow = true;
  const vestCeiling = new THREE.Mesh(track(new THREE.CylinderGeometry(5.7, 5.7, 0.42, 24)), darkGraniteMat);
  vestCeiling.position.y = 4.95;
  const vestGlow = new THREE.Mesh(track(new THREE.TorusGeometry(5.72, 0.16, 8, 24)), cyanLedMat);
  vestGlow.rotation.x = Math.PI * 0.5;
  vestGlow.position.y = 4.95;
  tvGrp.add(vestFloor, vestCeiling, vestGlow);

  // Curved vestibule wall panels & colliders leaving wide East (+X) and South (+Z) entry portals
  const vestSegCount = 12;
  const vestRadius = 5.3;
  for (let i = 0; i < vestSegCount; i++) {
    const a0 = (i / vestSegCount) * Math.PI * 2;
    const aMid = a0 + Math.PI / vestSegCount;
    const nx = Math.cos(aMid);
    const nz = Math.sin(aMid);
    // Leave wide doorway on East (nx > 0.72) and South (nz > 0.72)
    if (nx > 0.72 || nz > 0.72) continue;
    const wx = nx * vestRadius;
    const wz = nz * vestRadius;
    const wallPan = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 4.4, 0.28)), curtainGlassMat);
    wallPan.position.set(wx, 2.4, wz);
    wallPan.rotation.y = Math.atan2(wx, wz);
    tvGrp.add(wallPan);
    colliders.push({
      minX: tvCx + wx - 1.15,
      maxX: tvCx + wx + 1.15,
      minZ: tvCz + wz - 1.15,
      maxZ: tvCz + wz + 1.15,
      minY: 0,
      maxY: 6.0,
    });
  }

  // Vestibule welcome sign & interior lift kiosk board
  const tvSignTex = track(createBoardTexture('КИЇВСЬКА ТЕЛЕВЕЖА', 'ЛІФТ НА ОГЛЯДОВІ МАЙДАНЧИКИ', '1 ПОВ. -> 50 М -> 92 М (НАТИСНІТЬ E)', '#38bdf8'));
  const tvSignMat = track(
    new THREE.MeshStandardMaterial({
      map: tvSignTex,
      emissiveMap: tvSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
    }),
  );
  const tvSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.4, 4.2)), tvSignMat);
  tvSign.position.set(5.45, 4.25, 0);
  tvGrp.add(tvSign);

  // Hollow 4-column Glass Elevator Shaft (0m .. 96m) so the lift cab moves visibly inside!
  const shaftFrameGeo = track(new THREE.BoxGeometry(0.32, 96, 0.32));
  [
    [-1.45, -1.45],
    [1.45, -1.45],
    [-1.45, 1.45],
    [1.45, 1.45],
  ].forEach(([sx, sz]) => {
    const col = new THREE.Mesh(shaftFrameGeo, whiteSteelMat);
    col.position.set(sx, 48.0, sz);
    tvGrp.add(col);
  });
  // Transparent lattice-core glass sheath (y = 5.2 .. 91.5) above ground vestibule
  const upperShaftGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.78, 2.05, 86, 12, 1, true)),
    curtainGlassMat,
  );
  upperShaftGlass.position.y = 48.2;
  tvGrp.add(upperShaftGlass);

  // Animated Interior Glass Lift Cab (0m <-> 50m <-> 92m)
  const tvLiftCab = new THREE.Group();
  const tvLiftFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.12, 2.3)), marbleFloorMat);
  tvLiftFloor.position.y = 0.06;
  const tvLiftRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.12, 2.3)), darkIronMat);
  tvLiftRoof.position.y = 2.65;
  const tvLiftGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.24, 2.5, 2.24)),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    }),
  );
  tvLiftGlass.position.y = 1.35;
  const tvLiftLight = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.08, 1.4)), lampBulbMat);
  tvLiftLight.position.y = 2.56;
  tvLiftCab.add(tvLiftFloor, tvLiftRoof, tvLiftGlass, tvLiftLight);
  tvGrp.add(tvLiftCab);

  // 4 inclined lattice steel support legs meeting core at y = 48m
  const legCorners: [number, number][] = [
    [-8.5, -8.5],
    [8.5, -8.5],
    [-8.5, 8.5],
    [8.5, 8.5],
  ];
  const legMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.35 }));
  const legLen = Math.hypot(Math.hypot(6.8, 6.8), 48);
  const legMeshGeo = track(new THREE.CylinderGeometry(0.32, 0.62, legLen, 8));
  legCorners.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legMeshGeo, legMat);
    leg.position.set(lx * 0.56, 24.0, lz * 0.56);
    leg.lookAt(tvCx + lx * 0.18, 48.0, tvCz + lz * 0.18);
    leg.rotateX(Math.PI * 0.5);
    tvGrp.add(leg);
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 1.4, 1.8)), concreteMat);
    foot.position.set(lx, 0.7, lz);
    tvGrp.add(foot);
    colliders.push({
      minX: tvCx + lx - 1.1,
      maxX: tvCx + lx + 1.1,
      minZ: tvCz + lz - 1.1,
      maxZ: tvCz + lz + 1.1,
      minY: 0,
      maxY: 6.0,
    });
  });

  // Walkable Glazed Observation Pod 1 (50m deck, radius 6.6m) & Pod 2 (92m skydeck, radius 5.0m)
  const buildObservationPod = (deckY: number, radius: number, height: number) => {
    const podGrp = new THREE.Group();
    podGrp.position.y = deckY;
    const floor = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius * 0.84, 0.45, 20)), marbleFloorMat);
    floor.position.y = -0.22;
    floor.receiveShadow = true;
    const glassWall = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius - 0.1, radius - 0.1, height - 0.6, 20, 1, true)),
      curtainGlassMat,
    );
    glassWall.position.y = (height - 0.6) * 0.5;
    const roof = new THREE.Mesh(track(new THREE.CylinderGeometry(radius + 0.15, radius + 0.15, 0.45, 20)), darkGraniteMat);
    roof.position.y = height - 0.35;
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(radius + 0.08, 0.2, 8, 24)), cyanLedMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 0.0;
    const ceilingRing = new THREE.Mesh(track(new THREE.TorusGeometry(radius - 0.8, 0.14, 8, 24)), lampBulbMat);
    ceilingRing.rotation.x = Math.PI * 0.5;
    ceilingRing.position.y = height - 0.62;
    podGrp.add(floor, glassWall, roof, ring, ceilingRing);
    tvGrp.add(podGrp);
  };
  buildObservationPod(50.0, 6.7, 4.2);
  buildObservationPod(92.0, 5.0, 3.8);

  // Iconic alternating red/white upper antenna spire (y = 95.5m .. 149m)
  for (let s = 0; s < 6; s++) {
    const segH = 9.0;
    const rBot = 1.45 - s * 0.2;
    const rTop = 1.45 - (s + 1) * 0.2;
    const seg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(Math.max(0.18, rTop), Math.max(0.24, rBot), segH, 8)),
      s % 2 === 0 ? redSteelMat : whiteSteelMat,
    );
    seg.position.y = 95.5 + s * segH + segH * 0.5;
    tvGrp.add(seg);
  }

  // Pulsing Red Aviation Warning Beacon at top (y = 150.2m) + side obstacle light
  const tvBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 12, 10)), beaconRedMat);
  tvBeacon.position.y = 150.2;
  const tvMidBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 10, 8)), beaconRedMat);
  tvMidBeacon.position.y = 122.0;
  tvGrp.add(tvBeacon, tvMidBeacon);

  registerLight(tvCx, 3.8, tvCz, 0xfef3c7, 2.8, 20, 1.2, 1.8);
  registerLight(tvCx, 52.5, tvCz, 0xe0f2fe, 2.4, 18, 1.2, 1.6);
  registerLight(tvCx, 94.2, tvCz, 0xe0f2fe, 2.4, 16, 1.2, 1.6);
  root.add(tvGrp);

  // =========================================================================
  // HELPER: BUILD MODERN GLASS & TITANIUM AIRPORT TERMINAL, RUNWAY & ATC
  // =========================================================================
  const buildAirportFacility = (opts: {
    id: AirportId;
    termX: number;
    termZ: number;
    doorSide: 'east' | 'west';
    runwayX: number;
    runwayZStart: number;
    runwayZEnd: number;
    atcX: number;
    atcZ: number;
    title: string;
    line1: string;
    line2: string;
    shopTitle: string;
    cashierName: string;
  }) => {
    const grp = new THREE.Group();
    const tw = 26;
    const td = 40;
    const cx = opts.termX;
    const cz = opts.termZ;

    // Runway Asphalt Slab (top at y = 0.05) + Apron Concrete Slab (top at y = 0.025)
    const rwLen = opts.runwayZEnd - opts.runwayZStart;
    const rwCenterZ = (opts.runwayZStart + opts.runwayZEnd) * 0.5;
    const runwayMesh = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.08, rwLen)), asphaltMat);
    runwayMesh.position.set(opts.runwayX, 0.01, rwCenterZ);
    runwayMesh.receiveShadow = true;
    grp.add(runwayMesh);

    const dashCount = Math.floor(rwLen / 16);
    for (let i = 0; i < dashCount; i++) {
      const dz = opts.runwayZStart + 10 + i * 16;
      const dash = new THREE.Mesh(track(new THREE.PlaneGeometry(1.1, 8.5)), runwayStripMat);
      dash.rotation.x = -Math.PI * 0.5;
      dash.position.set(opts.runwayX, 0.065, dz);
      grp.add(dash);

      const eL = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 6, 6)), runwayEdgeMat);
      eL.position.set(opts.runwayX - 11.2, 0.22, dz);
      const eR = eL.clone();
      eR.position.x = opts.runwayX + 11.2;
      grp.add(eL, eR);
    }

    const apronMinX = Math.min(cx, opts.runwayX) - 4;
    const apronMaxX = Math.max(cx, opts.runwayX) + 4;
    const apronW = apronMaxX - apronMinX;
    const apron = new THREE.Mesh(track(new THREE.BoxGeometry(apronW, 0.05, 84)), concreteMat);
    apron.position.set((apronMinX + apronMaxX) * 0.5, 0.0, cz);
    apron.receiveShadow = true;
    grp.add(apron);

    // Terminal Floor (top y = 0.12) + Steel/Titanium Roof Canopy (no z-fighting!)
    const tFloor = new THREE.Mesh(track(new THREE.BoxGeometry(tw, 0.14, td)), marbleFloorMat);
    tFloor.position.set(cx, 0.05, cz);
    tFloor.receiveShadow = true;
    const tRoof = new THREE.Mesh(track(new THREE.BoxGeometry(tw + 2.4, 0.52, td + 2.4)), brushedTitaniumMat);
    tRoof.position.set(cx, 6.85, cz);
    const tRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(tw + 1.8, 0.16, td + 1.8)), snowMat);
    tRoofSnow.position.set(cx, 7.22, cz);
    const tLedTrim = new THREE.Mesh(track(new THREE.BoxGeometry(tw + 2.55, 0.18, td + 2.55)), cyanLedMat);
    tLedTrim.position.set(cx, 6.55, cz);
    grp.add(tFloor, tRoof, tRoofSnow, tLedTrim);

    // Modern Granite Plinth + Brushed Titanium & Tinted Glass End Walls (NOT house stone!)
    [-1, 1].forEach((zSign) => {
      const wz = cz + zSign * (td * 0.5 - 0.3);
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(tw, 1.35, 0.56)), darkGraniteMat);
      plinth.position.set(cx, 0.72, wz);
      const glassFacade = new THREE.Mesh(track(new THREE.BoxGeometry(tw - 1.2, 4.4, 0.32)), curtainGlassMat);
      glassFacade.position.set(cx, 3.6, wz);
      const topFascia = new THREE.Mesh(track(new THREE.BoxGeometry(tw, 0.9, 0.58)), brushedTitaniumMat);
      topFascia.position.set(cx, 6.25, wz);
      grp.add(plinth, glassFacade, topFascia);
    });
    colliders.push(
      { minX: cx - tw * 0.5, maxX: cx + tw * 0.5, minZ: cz + td * 0.5 - 0.85, maxZ: cz + td * 0.5 + 0.45, minY: 0, maxY: 7 },
      { minX: cx - tw * 0.5, maxX: cx + tw * 0.5, minZ: cz - td * 0.5 - 0.45, maxZ: cz - td * 0.5 + 0.85, minY: 0, maxY: 7 },
    );

    // East & West Curtain Glass Walls with Open 12m Doorways (z: cz - 6 .. cz + 6)
    const sideSegLen = (td - 12) * 0.5;
    [-1, 1].forEach((sideSign) => {
      const wx = cx + sideSign * (tw * 0.5 - 0.3);
      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.0, 12.0)), curtainGlassMat);
      topBar.position.set(wx, 5.65, cz);
      const doorMullL = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 6.6, 0.38)), brushedTitaniumMat);
      doorMullL.position.set(wx, 3.3, cz - 6.0);
      const doorMullR = doorMullL.clone();
      doorMullR.position.z = cz + 6.0;

      const plinthN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 1.15, sideSegLen)), darkGraniteMat);
      plinthN.position.set(wx, 0.62, cz + 6 + sideSegLen * 0.5);
      const plinthS = plinthN.clone();
      plinthS.position.z = cz - 6 - sideSegLen * 0.5;

      const panN = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 5.4, sideSegLen)), curtainGlassMat);
      panN.position.set(wx, 3.9, cz + 6 + sideSegLen * 0.5);
      const panS = panN.clone();
      panS.position.z = cz - 6 - sideSegLen * 0.5;
      grp.add(topBar, doorMullL, doorMullR, plinthN, plinthS, panN, panS);
      colliders.push(
        { minX: wx - 0.45, maxX: wx + 0.45, minZ: cz + 6.1, maxZ: cz + td * 0.5, minY: 0, maxY: 7 },
        { minX: wx - 0.45, maxX: wx + 0.45, minZ: cz - td * 0.5, maxZ: cz - 6.1, minY: 0, maxY: 7 },
      );
    });

    // Steel structural interior columns
    [-10, 10].forEach((dz) => {
      [-6, 6].forEach((dx) => {
        const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 6.6, 10)), brushedTitaniumMat);
        col.position.set(cx + dx, 3.3, cz + dz);
        grp.add(col);
      });
    });

    // Illuminated Departure Board inside Terminal Hall
    const boardTex = track(createBoardTexture(opts.title, opts.line1, opts.line2, '#38bdf8'));
    const boardMat = track(
      new THREE.MeshStandardMaterial({
        map: boardTex,
        emissiveMap: boardTex,
        emissive: 0xffffff,
        emissiveIntensity: 1.0,
      }),
    );
    const boardMesh = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 3.2, 0.28)), boardMat);
    boardMesh.position.set(cx, 3.9, cz + td * 0.5 - 1.2);
    const boardBack = boardMesh.clone();
    boardBack.position.z = cz - td * 0.5 + 1.2;
    boardBack.rotation.y = Math.PI;
    grp.add(boardMesh, boardBack);

    // Waiting Lounge Rows of Seats + Colliders
    const seatGeo = track(new THREE.BoxGeometry(0.7, 0.14, 4.8));
    const seatBackGeo = track(new THREE.BoxGeometry(0.14, 0.65, 4.8));
    [cx - 4.5, cx + 3.5].forEach((bx) => {
      [cz - 11.5, cz + 11.5].forEach((bz) => {
        const sMesh = new THREE.Mesh(seatGeo, warmWoodMat);
        sMesh.position.set(bx, 0.52, bz);
        const bMesh = new THREE.Mesh(seatBackGeo, darkIronMat);
        bMesh.position.set(bx - 0.3, 0.86, bz);
        grp.add(sMesh, bMesh);
        benchSpots.push({ x: bx + 0.2, y: 0, z: bz, yaw: Math.PI * 0.5 });
        colliders.push({
          minX: bx - 0.45,
          maxX: bx + 0.45,
          minZ: bz - 2.45,
          maxZ: bz + 2.45,
          minY: 0,
          maxY: 1.5,
        });
      });
    });

    // Waiting Passenger NPCs & Gate Agent
    const p1 = createNpcPerson({ coatColor: 0x334155, hatColor: 0xfacc15, seated: true, yaw: Math.PI * 0.5 });
    p1.group.position.set(cx - 4.3, 0.12, cz - 11.0);
    const p2 = createNpcPerson({ coatColor: 0x9f1239, hatColor: -1, seated: true, yaw: Math.PI * 0.5 });
    p2.group.position.set(cx + 3.7, 0.12, cz + 11.2);
    const gateAgent = createNpcPerson({
      coatColor: 0x1e3a8a,
      hatColor: -1,
      yaw: opts.doorSide === 'east' ? -Math.PI * 0.5 : Math.PI * 0.5,
    });
    const gateDeskX = opts.doorSide === 'east' ? cx - 8.5 : cx + 8.5;
    gateAgent.group.position.set(gateDeskX, 0.12, cz - 3.6);
    disposables.push(p1, p2, gateAgent);
    grp.add(p1.group, p2.group, gateAgent.group);

    // Gate Check-in Desk + Glowing Boarding Portal Arch
    const gateDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.08, 4.2)), darkIronMat);
    gateDesk.position.set(gateDeskX, 0.58, cz - 3.6);
    const gatePillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 3.6, 0.36)), cyanLedMat);
    gatePillarL.position.set(gateDeskX, 1.85, cz - 1.1);
    const gatePillarR = gatePillarL.clone();
    gatePillarR.position.z = cz + 2.8;
    const gateHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.48, 4.3)), brushedTitaniumMat);
    gateHeader.position.set(gateDeskX, 3.7, cz + 0.85);
    grp.add(gateDesk, gatePillarL, gatePillarR, gateHeader);
    colliders.push({
      minX: gateDeskX - 0.85,
      maxX: gateDeskX + 0.85,
      minZ: cz - 5.8,
      maxZ: cz - 1.4,
      minY: 0,
      maxY: 2.2,
    });

    // Terminal Shop/Cafe Counter
    const cafeX = opts.doorSide === 'east' ? cx + 7.5 : cx - 7.5;
    const cafeZ = cz + 11.5;
    const cafeCounter = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 1.08, 1.4)), warmWoodMat);
    cafeCounter.position.set(cafeX, 0.58, cafeZ);
    const cafeBarista = createNpcPerson({ coatColor: 0x0f766e, hatColor: -1, yaw: Math.PI });
    cafeBarista.group.position.set(cafeX, 0.12, cafeZ + 1.3);
    disposables.push(cafeBarista);
    grp.add(cafeCounter, cafeBarista.group);
    colliders.push({
      minX: cafeX - 2.0,
      maxX: cafeX + 2.0,
      minZ: cafeZ - 0.8,
      maxZ: cafeZ + 0.8,
      minY: 0,
      maxY: 2.2,
    });
    shopZones.push({
      x: cafeX,
      y: 0,
      z: cafeZ - 2.2,
      radius: 4.5,
      info: {
        shopId: `airport_${opts.id}_cafe`,
        title: opts.shopTitle,
        cashierName: opts.cashierName,
        items: [
          { id: `${opts.id}_coffee`, name: 'Авіа-капучіно перед вильотом', price: 95, hpRestore: 28, kind: 'drink' },
          { id: `${opts.id}_sandwich`, name: 'Круасан з лососем (Бізнес-лаунж)', price: 145, hpRestore: 42, kind: 'food' },
          { id: `${opts.id}_roses`, name: 'Троянди з Duty Free для Насті', price: 390, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        ],
      },
    });

    // Chandelier & Warm Terminal Lighting
    const hallBulb = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.16, 18)), lampBulbMat);
    hallBulb.position.set(cx, 6.42, cz);
    grp.add(hallBulb);
    registerLight(cx, 5.8, cz, 0xfef3c7, 2.8, 34, 1.3, 1.8);
    registerLight(gateDeskX, 4.5, cz, 0x38bdf8, 2.2, 24, 1.3, 1.4);

    // Exterior Airport Roof Nameplate
    const extSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.2, 16)), boardMat);
    extSign.position.set(opts.doorSide === 'east' ? cx + tw * 0.5 + 0.5 : cx - tw * 0.5 - 0.5, 8.3, cz);
    extSign.rotation.y = opts.doorSide === 'east' ? -Math.PI * 0.5 : Math.PI * 0.5;
    grp.add(extSign);

    // Air Traffic Control Tower (ATC)
    const atcGrp = new THREE.Group();
    atcGrp.position.set(opts.atcX, 0, opts.atcZ);
    const atcShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(2.0, 2.6, 18.0, 10)), brushedTitaniumMat);
    atcShaft.position.y = 9.0;
    const atcCab = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 3.1, 3.4, 12)), clearGlassMat);
    atcCab.position.y = 19.6;
    const atcRoof = new THREE.Mesh(track(new THREE.CylinderGeometry(4.5, 4.5, 0.45, 12)), darkIronMat);
    atcRoof.position.y = 21.5;
    const atcRadar = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.7, 0.35)), goldMat);
    atcRadar.position.y = 22.4;
    const atcStrobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.35, 8, 8)), beaconRedMat);
    atcStrobe.position.y = 23.2;
    atcGrp.add(atcShaft, atcCab, atcRoof, atcRadar, atcStrobe);
    grp.add(atcGrp);
    colliders.push({
      minX: opts.atcX - 2.8,
      maxX: opts.atcX + 2.8,
      minZ: opts.atcZ - 2.8,
      maxZ: opts.atcZ + 2.8,
      minY: 0,
      maxY: 22,
    });

    root.add(grp);
    return { radar: atcRadar, gateX: gateDeskX, gateZ: cz };
  };

  // Zhuliany Airport (IEV) — West Bank South-West (trimmed north of Protasiv Yar z <= -430!)
  const ievTower = buildAirportFacility({
    id: 'iev',
    termX: -283,
    termZ: -270,
    doorSide: 'east',
    runwayX: -358,
    runwayZStart: -330,
    runwayZEnd: -135,
    atcX: -315,
    atcZ: -302,
    title: 'АЕРОПОРТ «КИЇВ» (ЖУЛЯНИ · IEV)',
    line1: 'РЕЙС PS-101 -> БОРИСПІЛЬ (KBP)',
    line2: 'ВИХІД A1 · ПОСАДКА ВІДКРИТА',
    shopTitle: 'Sky Lounge · Аеропорт Жуляни (IEV)',
    cashierName: 'Адмін. Оксана',
  });

  // Boryspil Airfield (KBP) — East Bank (runway ends at z=200, 38m south of metro viaduct at z=238!)
  const kbpTower = buildAirportFacility({
    id: 'kbp',
    termX: 290,
    termZ: 186,
    doorSide: 'west',
    runwayX: 365,
    runwayZStart: 5,
    runwayZEnd: 200,
    atcX: 320,
    atcZ: 148,
    title: 'АЕРОДРОМ «БОРИСПІЛЬ» (KBP)',
    line1: 'РЕЙС PS-102 -> ЖУЛЯНИ (IEV)',
    line2: 'ВИХІД B1 · ПОСАДКА ВІДКРИТА',
    shopTitle: 'Terminal D Bistro · Бориспіль (KBP)',
    cashierName: 'Касир Артем',
  });

  // Boryspil East Causeway Bridge (x: 222..276, z: 179..193) spanning strait cleanly!
  const kbpBridgeGrp = new THREE.Group();
  const kbpDeck = new THREE.Mesh(track(new THREE.BoxGeometry(56, 0.5, 14)), darkGraniteMat);
  kbpDeck.position.set(249, -0.25, 186);
  kbpDeck.receiveShadow = true;
  const kbpSidewalkN = new THREE.Mesh(track(new THREE.BoxGeometry(56, 0.14, 1.8)), marbleFloorMat);
  kbpSidewalkN.position.set(249, 0.05, 192.1);
  const kbpSidewalkS = kbpSidewalkN.clone();
  kbpSidewalkS.position.z = 179.9;
  const kbpRailN = new THREE.Mesh(track(new THREE.BoxGeometry(56, 0.9, 0.25)), darkIronMat);
  kbpRailN.position.set(249, 0.52, 192.9);
  const kbpRailS = kbpRailN.clone();
  kbpRailS.position.z = 179.1;
  kbpBridgeGrp.add(kbpDeck, kbpSidewalkN, kbpSidewalkS, kbpRailN, kbpRailS);
  [230, 244, 258, 270].forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 6.0, 12.2)), darkGraniteMat);
    pier.position.set(px, -3.2, 186);
    kbpBridgeGrp.add(pier);
    const poleN = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 8)), darkIronMat);
    poleN.position.set(px, 2.1, 192.5);
    const bulbN = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 8, 6)), lampBulbMat);
    bulbN.position.set(px, 4.25, 192.5);
    kbpBridgeGrp.add(poleN, bulbN);
  });
  root.add(kbpBridgeGrp);

  // Boryspil Metro Promenade (paved walkway connecting Metro station 262,224 -> Terminal west door 274,186)
  const kbpPromenade = new THREE.Mesh(track(new THREE.BoxGeometry(20, 0.08, 42)), marbleFloorMat);
  kbpPromenade.position.set(266, 0.01, 206);
  kbpPromenade.receiveShadow = true;
  root.add(kbpPromenade);

  // Open-Bay Walkable Boryspil Maintenance Hangar (x = 324, z = 82, open West bay!)
  const hangarGrp = new THREE.Group();
  hangarGrp.position.set(324, 0, 82);
  const hangarFloor = new THREE.Mesh(track(new THREE.BoxGeometry(22, 0.1, 24)), concreteMat);
  hangarFloor.position.y = 0.04;
  hangarFloor.receiveShadow = true;
  const hangarArch = new THREE.Mesh(
    track(new THREE.CylinderGeometry(11.5, 11.5, 22, 18, 1, true, 0, Math.PI)),
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0xcbd5e1,
      roughness: 0.42,
      metalness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  hangarArch.rotation.z = Math.PI * 0.5;
  hangarArch.rotation.y = Math.PI * 0.5;
  const hangarBackWall = new THREE.Mesh(track(new THREE.CircleGeometry(11.4, 18, 0, Math.PI)), darkGraniteMat);
  hangarBackWall.rotation.y = -Math.PI * 0.5;
  hangarBackWall.position.x = 11.0;
  const hangarLightStrip = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.18, 1.4)), lampBulbMat);
  hangarLightStrip.position.y = 10.2;
  hangarGrp.add(hangarFloor, hangarArch, hangarBackWall, hangarLightStrip);
  root.add(hangarGrp);
  // 3 U-shaped colliders leaving West bay open so players can walk right inside!
  colliders.push(
    { minX: 313, maxX: 335.6, minZ: 69.8, maxZ: 71.4, minY: 0, maxY: 12 }, // South wall
    { minX: 313, maxX: 335.6, minZ: 92.6, maxZ: 94.2, minY: 0, maxY: 12 }, // North wall
    { minX: 334.2, maxX: 335.8, minZ: 70.2, maxZ: 93.8, minY: 0, maxY: 12 }, // East back wall
  );
  registerLight(324, 9.0, 82, 0xfef3c7, 2.2, 28, 1.3, 1.6);

  // =========================================================================
  // 1B. WORKING AIRPORT METRO STATIONS (ZHULIANY IEV & BORYSPIL KBP)
  // =========================================================================
  const metroBlueMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0x2563eb,
      roughness: 0.35,
      metalness: 0.28,
    }),
  );

  const buildAirportMetroStation = (opts: {
    stationTitle: string;
    orientation: 'ns_west' | 'ew_south'; // ns_west = track runs N-S, platform on -X; ew_south = track runs E-W, platform on -Z
    trackX: number;
    trackZ: number;
  }) => {
    const grp = new THREE.Group();
    const isNs = opts.orientation === 'ns_west';

    // Platform at y = 4.5
    const platCx = isNs ? opts.trackX - 4.9 : opts.trackX;
    const platCz = isNs ? opts.trackZ : opts.trackZ - 4.9;
    const platW = isNs ? 5.8 : 18.0;
    const platD = isNs ? 18.0 : 5.8;

    const platDeck = new THREE.Mesh(track(new THREE.BoxGeometry(platW, 0.45, platD)), marbleFloorMat);
    platDeck.position.set(platCx, 4.3, platCz);
    platDeck.receiveShadow = true;

    const edgeStrip = new THREE.Mesh(
      track(new THREE.BoxGeometry(isNs ? 0.26 : platW - 0.4, 0.06, isNs ? platD - 0.4 : 0.26)),
      goldMat,
    );
    edgeStrip.position.set(isNs ? platCx + platW * 0.5 - 0.24 : platCx, 4.55, isNs ? platCz : platCz + platD * 0.5 - 0.24);

    // Roof canopy + Illuminated Metro Sign
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 0.6, 0.3, platD + 0.4)), concreteMat);
    canopy.position.set(platCx, 7.65, platCz);
    const canopyLed = new THREE.Mesh(track(new THREE.BoxGeometry(platW + 0.7, 0.16, platD + 0.5)), cyanLedMat);
    canopyLed.position.set(platCx, 7.42, platCz);

    const signTex = track(createMetroSignTexture(opts.stationTitle));
    const signMat = track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.95,
      }),
    );
    const signBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(isNs ? 0.22 : 6.4, 1.35, isNs ? 6.4 : 0.22)),
      signMat,
    );
    signBoard.position.set(
      isNs ? platCx - platW * 0.5 - 0.2 : platCx,
      7.9,
      isNs ? platCz : platCz - platD * 0.5 - 0.2,
    );
    grp.add(platDeck, edgeStrip, canopy, canopyLed, signBoard);

    // Support pillars beneath platform
    for (let s = -1; s <= 1; s += 2) {
      const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 4.4, 0.9)), darkGraniteMat);
      p.position.set(isNs ? platCx : platCx + s * 6.2, 2.2, isNs ? platCz + s * 6.2 : platCz);
      grp.add(p);
    }

    // 12-Step Staircase down to ground level (y = 4.5 -> 0)
    const stairSteps = 14;
    for (let i = 0; i < stairSteps; i++) {
      const t = (i + 0.5) / stairSteps;
      const sy = 4.5 * (1 - t);
      const step = new THREE.Mesh(
        track(new THREE.BoxGeometry(isNs ? 0.55 : 4.4, 0.36, isNs ? 4.4 : 0.55)),
        darkGraniteMat,
      );
      if (isNs) {
        step.position.set(platCx - platW * 0.5 - t * 6.2, sy - 0.12, platCz);
      } else {
        step.position.set(platCx, sy - 0.12, platCz - platD * 0.5 - t * 6.2);
      }
      grp.add(step);
    }

    // Docked 3-Car Animated Metro Train at station
    const trainGrp = new THREE.Group();
    const doorMeshes: THREE.Mesh[] = [];
    const carLen = 5.4;
    for (let c = -1; c <= 1; c++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 2.55, carLen)), metroBlueMat);
      body.position.y = 1.48;
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.2, carLen)), goldMat);
      stripe.position.y = 1.2;
      const glass = new THREE.Mesh(track(new THREE.BoxGeometry(2.48, 0.88, carLen - 0.6)), curtainGlassMat);
      glass.position.y = 1.98;
      const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.16, carLen - 0.2)), whiteSteelMat);
      roof.position.y = 2.82;
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.9, 1.35)), cyanLedMat);
      door.position.set(-1.24, 1.22, 0);
      doorMeshes.push(door);
      car.add(body, stripe, glass, roof, door);
      car.position.z = c * (carLen + 0.35);
      trainGrp.add(car);
    }
    if (isNs) {
      trainGrp.position.set(opts.trackX, 4.58, opts.trackZ);
    } else {
      // Rotate -PI/2 so car's local -X doors point to -Z (south platform!)
      trainGrp.rotation.y = -Math.PI * 0.5;
      trainGrp.position.set(opts.trackX, 4.58, opts.trackZ);
    }
    grp.add(trainGrp);

    registerLight(platCx, 7.1, platCz, 0xfef3c7, 2.2, 22, 1.3, 1.4);
    root.add(grp);

    return {
      trainGrp,
      doorMeshes,
      isNs,
      baseX: opts.trackX,
      baseZ: opts.trackZ,
    };
  };

  const zhulianyMetro = buildAirportMetroStation({
    stationTitle: 'АЕРОПОРТ ЖУЛЯНИ',
    orientation: 'ns_west',
    trackX: -254.0,
    trackZ: -238.0,
  });

  const boryspilMetro = buildAirportMetroStation({
    stationTitle: 'АЕРОПОРТ БОРИСПІЛЬ',
    orientation: 'ew_south',
    trackX: 262.0,
    trackZ: 237.6,
  });

  // =========================================================================
  // 2. COMPOSITE 3D PASSENGER JETS + CLEAR INTERIOR CABIN + CIRCULAR ROUTE
  // =========================================================================
  interface JetModel {
    group: THREE.Group;
    exteriorShell: THREE.Group;
    gearGrp: THREE.Group;
    fans: THREE.Mesh[];
    strobeMat: THREE.MeshBasicMaterial;
  }

  const createJetModel = (accentHex: number): JetModel => {
    const g = new THREE.Group();
    const exteriorShell = new THREE.Group();

    const fuselageMat = track(
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.25, clearcoat: 0.85 }),
    );
    const wingMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.48, roughness: 0.32 }),
    );
    const tailMat = track(
      new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.25 }),
    );
    const cockpitGlassMat = track(
      new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.1 }),
    );
    const strobeMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

    // Fuselage (-Z is forward nose!) — inside exteriorShell so hidden cleanly when camera is in cabin!
    const body = new THREE.Mesh(track(new THREE.CylinderGeometry(1.55, 1.55, 16.5, 16)), fuselageMat);
    body.rotation.x = Math.PI * 0.5;
    body.position.y = 2.6;
    exteriorShell.add(body);

    [-1.56, 1.56].forEach((wx) => {
      const winStrip = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.06, 0.36, 12.2)),
        track(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
      );
      winStrip.position.set(wx, 2.95, -0.6);
      exteriorShell.add(winStrip);
    });

    const nose = new THREE.Mesh(track(new THREE.ConeGeometry(1.55, 3.6, 16)), fuselageMat);
    nose.rotation.x = -Math.PI * 0.5;
    nose.position.set(0, 2.55, -10.0);
    const cockpit = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.72, 1.5)), cockpitGlassMat);
    cockpit.position.set(0, 3.35, -8.5);
    const tailCone = new THREE.Mesh(track(new THREE.ConeGeometry(1.55, 4.2, 16)), tailMat);
    tailCone.rotation.x = Math.PI * 0.5;
    tailCone.position.set(0, 2.75, 10.3);

    // Swept Main Wings
    const wingGeo = track(new THREE.BoxGeometry(10.8, 0.26, 3.2));
    const wingL = new THREE.Mesh(wingGeo, wingMat);
    wingL.position.set(-5.6, 2.15, 0.2);
    wingL.rotation.y = 0.26;
    wingL.rotation.z = 0.05;
    const wingR = new THREE.Mesh(wingGeo, wingMat);
    wingR.position.set(5.6, 2.15, 0.2);
    wingR.rotation.y = -0.26;
    wingR.rotation.z = -0.05;

    // Vertical & Horizontal Tail Stabilizers
    const vStab = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 4.2, 3.0)), tailMat);
    vStab.position.set(0, 5.1, 9.6);
    vStab.rotation.x = -0.35;
    const hStab = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.2, 1.9)), tailMat);
    hStab.position.set(0, 3.2, 9.8);

    // Twin Underwing Jet Turbines with Spinning Fans
    const fans: THREE.Mesh[] = [];
    [-3.6, 3.6].forEach((ex) => {
      const nacelle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.68, 0.62, 2.8, 12)), wingMat);
      nacelle.rotation.x = Math.PI * 0.5;
      nacelle.position.set(ex, 1.48, -0.5);
      const fan = new THREE.Mesh(track(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 10)), darkIronMat);
      fan.rotation.x = Math.PI * 0.5;
      fan.position.set(ex, 1.48, -1.9);
      fans.push(fan);
      g.add(nacelle, fan);
    });

    // Navigation Wingtip Strobes
    const stL = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 8, 8)), beaconRedMat);
    stL.position.set(-10.6, 2.4, 1.4);
    const stR = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 8, 8)), strobeMat);
    stR.position.set(10.6, 2.4, 1.4);

    // Retractable Landing Gear
    const gearGrp = new THREE.Group();
    const strutMat = darkIronMat;
    [
      [0, -7.2],
      [-2.1, 0.8],
      [2.1, 0.8],
    ].forEach(([gx, gz]) => {
      const strut = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 8)), strutMat);
      strut.position.set(gx, 0.85, gz);
      const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12)), strutMat);
      tire.rotation.z = Math.PI * 0.5;
      tire.position.set(gx, 0.42, gz);
      gearGrp.add(strut, tire);
    });

    g.add(exteriorShell, nose, cockpit, tailCone, wingL, wingR, vStab, hStab, stL, stR, gearGrp);
    return { group: g, exteriorShell, gearGrp, fans, strobeMat };
  };

  // Passenger Hero Jet + Second Sky Ambient Jet
  const heroJet = createJetModel(0x0284c7);
  const skyJet = createJetModel(0xf59e0b);
  root.add(heroJet.group, skyJet.group);

  // Full Bright Hollow Passenger Cabin Interior (visible when exteriorShell is hidden in cabinView)
  const cabinProp = new THREE.Group();
  const cabWallBrightMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, side: THREE.DoubleSide }),
  );
  const cabCarpetMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.88 }),
  );
  const cabAisleMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 }),
  );
  const cabSeatTealMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 }),
  );
  const cabWindowGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.14,
      roughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  // Floor, Center Carpet Aisle & Arched Ceiling
  const cabFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.08, 12.6)), cabCarpetMat);
  cabFloor.position.set(0, 1.78, -0.6);
  const cabAisle = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.02, 12.2)), cabAisleMat);
  cabAisle.position.set(0, 1.83, -0.6);
  const cabCeiling = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.52, 1.52, 12.6, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.7)),
    cabWallBrightMat,
  );
  cabCeiling.rotation.x = Math.PI * 0.5;
  cabCeiling.position.set(0, 2.6, -0.6);
  const cabLedStripL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.05, 12.0)), lampBulbMat);
  cabLedStripL.position.set(-0.62, 3.68, -0.6);
  const cabLedStripR = cabLedStripL.clone();
  cabLedStripR.position.x = 0.62;
  const cabBulkheadF = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 2.1, 0.14)), cabWallBrightMat);
  cabBulkheadF.position.set(0, 2.8, -6.8);
  const cabBulkheadB = cabBulkheadF.clone();
  cabBulkheadB.position.z = 5.6;

  // Overhead Luggage Bins
  const binGeo = track(new THREE.BoxGeometry(0.62, 0.36, 11.6));
  const binL = new THREE.Mesh(binGeo, cabWallBrightMat);
  binL.position.set(-1.02, 3.48, -0.6);
  const binR = new THREE.Mesh(binGeo, cabWallBrightMat);
  binR.position.set(1.02, 3.48, -0.6);
  cabinProp.add(cabFloor, cabAisle, cabCeiling, cabLedStripL, cabLedStripR, cabBulkheadF, cabBulkheadB, binL, binR);

  // Left & Right Sidewalls with Clear Framed Windows (3 wide windows per side looking over wings & city!)
  [-1.46, 1.46].forEach((wx) => {
    const sill = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.72, 12.4)), cabWallBrightMat);
    sill.position.set(wx, 2.16, -0.6);
    const header = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.42, 12.4)), cabWallBrightMat);
    header.position.set(wx, 3.42, -0.6);
    const glassPane = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.76, 10.6)), cabWindowGlassMat);
    glassPane.position.set(wx, 2.86, -0.6);
    cabinProp.add(sill, header, glassPane);

    // Structural vertical piers between windows (-5.8, -3.1, -0.3, +2.5, +5.1)
    [-5.8, -3.1, -0.3, 2.5, 5.1].forEach((pz) => {
      const pier = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.92, 0.45)), cabWallBrightMat);
      pier.position.set(wx, 2.86, pz);
      cabinProp.add(pier);
    });
  });

  // 4 Rows of Passenger Seats (Left & Right window+aisle pairs)
  const seatCushionGeo = track(new THREE.BoxGeometry(0.56, 0.18, 0.56));
  const seatBackCabGeo = track(new THREE.BoxGeometry(0.54, 0.88, 0.14));
  [-4.4, -1.7, 0.9, 3.5].forEach((sz) => {
    [-0.95, 0.95].forEach((sx) => {
      const cushion = new THREE.Mesh(seatCushionGeo, cabSeatTealMat);
      cushion.position.set(sx, 2.18, sz);
      const back = new THREE.Mesh(seatBackCabGeo, cabSeatTealMat);
      back.position.set(sx, 2.65, sz + 0.24);
      const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.18, 0.12)), whiteSteelMat);
      head.position.set(sx, 3.12, sz + 0.22);
      cabinProp.add(cushion, back, head);
    });
  });

  // Cabin ceiling emissive strip keeps seats crisp without adding a permanent global PointLight
  cabinProp.visible = false;
  heroJet.group.add(cabinProp);

  // Build Closed Circular Catmull-Rom Flight Spline around Kyiv linking IEV & KBP
  // Takeoff from IEV curves west away from Protasiv Yar; landing/takeoff at KBP clears metro viaduct z=238 cleanly!
  const leg1Waypoints: THREE.Vector3[] = [
    new THREE.Vector3(-358, 0.0, -230),
    new THREE.Vector3(-358, 0.0, -305),
    new THREE.Vector3(-378, 28.0, -372),
    new THREE.Vector3(-432, 72.0, -300),
    new THREE.Vector3(-395, 118.0, -60),
    new THREE.Vector3(-230, 148.0, 250),
    new THREE.Vector3(-155, 162.0, 415),
    new THREE.Vector3(35, 155.0, 380),
    new THREE.Vector3(210, 132.0, 110),
    new THREE.Vector3(245, 78.0, -180),
    new THREE.Vector3(365, 32.0, -85),
    new THREE.Vector3(365, 0.0, 30),
    new THREE.Vector3(365, 0.0, 128),
  ];

  const leg2Waypoints: THREE.Vector3[] = [
    new THREE.Vector3(365, 0.0, 128),
    new THREE.Vector3(365, 0.0, 182),
    new THREE.Vector3(352, 28.0, 238),
    new THREE.Vector3(282, 76.0, 316),
    new THREE.Vector3(160, 138.0, 468),
    new THREE.Vector3(-120, 156.0, 435),
    new THREE.Vector3(-240, 138.0, 150),
    new THREE.Vector3(-245, 86.0, -85),
    new THREE.Vector3(-358, 36.0, -30),
    new THREE.Vector3(-358, 0.0, -150),
    new THREE.Vector3(-358, 0.0, -230),
  ];

  const curveLeg1 = new THREE.CatmullRomCurve3(leg1Waypoints, false, 'catmullrom', 0.35);
  const curveLeg2 = new THREE.CatmullRomCurve3(leg2Waypoints, false, 'catmullrom', 0.35);

  const _tanVec = new THREE.Vector3();
  const _nextTan = new THREE.Vector3();

  const evalFlightCurve = (
    curve: THREE.CatmullRomCurve3,
    t: number,
    outPos: THREE.Vector3,
    isStartIev: boolean,
  ): {
    yaw: number;
    pitch: number;
    roll: number;
    gearDown: boolean;
    stage: PlaneFlightStage;
  } => {
    const ct = THREE.MathUtils.clamp(t, 0, 1);
    curve.getPointAt(ct, outPos);
    curve.getTangentAt(ct, _tanVec);
    curve.getTangentAt(Math.min(1, ct + 0.025), _nextTan);

    const horiz = Math.max(0.001, Math.hypot(_tanVec.x, _tanVec.z));
    const yaw = Math.atan2(-_tanVec.x, -_tanVec.z);
    const pitch = Math.atan2(_tanVec.y, horiz);

    const yawNow = yaw;
    const yawNext = Math.atan2(-_nextTan.x, -_nextTan.z);
    let dYaw = yawNext - yawNow;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const roll = THREE.MathUtils.clamp(-dYaw * 2.4, -0.42, 0.42);

    const gearDown = outPos.y < 36.0;
    let stage: PlaneFlightStage = 'cruise_kyiv';
    if (ct < 0.14) stage = 'takeoff';
    else if (ct > 0.84) stage = 'landing';
    if (ct === 0) stage = isStartIev ? 'parked_iev' : 'parked_kbp';
    if (ct === 1) stage = isStartIev ? 'parked_kbp' : 'parked_iev';

    return { yaw, pitch, roll, gearDown, stage };
  };

  scene.add(root);

  let ambientTime = 0;
  let playerFlightActive = false;
  let playerFlightDir: 'iev_to_kbp' | 'kbp_to_iev' = 'iev_to_kbp';
  let playerFlightProgress = 0;
  let playerCabinView = true;
  let currentAmbientStage: PlaneFlightStage = 'parked_iev';

  const _tmpPos = new THREE.Vector3();

  return {
    getNearAirportGate: (pos: THREE.Vector3) => {
      if (pos.y < 3.5 && Math.hypot(pos.x - ievTower.gateX, pos.z - ievTower.gateZ) < 6.0) {
        return 'iev';
      }
      if (pos.y < 3.5 && Math.hypot(pos.x - kbpTower.gateX, pos.z - kbpTower.gateZ) < 6.0) {
        return 'kbp';
      }
      return null;
    },
    getPlaneWorldPos: (out: THREE.Vector3) => out.copy(heroJet.group.position),
    getAmbientStage: () => currentAmbientStage,
    getFlightPoseAt: (dir, progress, outPos) => {
      const curve = dir === 'iev_to_kbp' ? curveLeg1 : curveLeg2;
      return evalFlightCurve(curve, progress, outPos, dir === 'iev_to_kbp');
    },
    setPlayerFlightState: (active, dir, progress, cabinView) => {
      playerFlightActive = active;
      playerFlightDir = dir;
      playerFlightProgress = progress;
      playerCabinView = cabinView;
      const inCab = active && cabinView;
      cabinProp.visible = inCab;
      heroJet.exteriorShell.visible = !inCab;
    },
    isNearTvLift: (pos: THREE.Vector3) => {
      if (Math.hypot(pos.x - tvCx, pos.z - tvCz) > 4.2) return false;
      return pos.y < 3.5 || Math.abs(pos.y - 50.0) < 3.0 || Math.abs(pos.y - 92.0) < 3.0;
    },
    setTvLiftHeight: (y: number, _moving: boolean) => {
      tvLiftCab.position.y = y;
    },
    isNearZhulianyMetroTrain: (pos: THREE.Vector3) => {
      return (
        pos.y >= 2.2 &&
        pos.x >= -262.2 &&
        pos.x <= -255.0 &&
        pos.z >= -247.5 &&
        pos.z <= -228.5
      );
    },
    setZhulianyTrainOffset: (offset: number) => {
      zhulianyMetro.trainGrp.position.z = zhulianyMetro.baseZ + offset;
    },
    isNearBoryspilMetroTrain: (pos: THREE.Vector3) => {
      return (
        pos.y >= 2.2 &&
        pos.x >= 252.5 &&
        pos.x <= 271.5 &&
        pos.z >= 229.0 &&
        pos.z <= 236.0
      );
    },
    setBoryspilTrainOffset: (offset: number) => {
      boryspilMetro.trainGrp.position.x = boryspilMetro.baseX + offset;
    },
    update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => {
      ambientTime += dt;
      ievTower.radar.rotation.y += dt * 1.4;
      kbpTower.radar.rotation.y -= dt * 1.4;

      const tvPulse = 0.75 + 0.45 * Math.sin(timeSec * 4.2);
      tvBeacon.scale.setScalar(tvPulse);
      tvMidBeacon.scale.setScalar(0.85 + 0.25 * Math.sin(timeSec * 4.2 + 1.0));

      // Animate docked station metro doors when player approaches
      const zhulianyNear =
        playerPos.y >= 2.2 && Math.hypot(playerPos.x + 258.5, playerPos.z + 238.0) < 9.5;
      const boryspilNear =
        playerPos.y >= 2.2 && Math.hypot(playerPos.x - 262.0, playerPos.z - 232.6) < 9.5;
      const zSlide = zhulianyNear ? 0.62 : 0;
      const bSlide = boryspilNear ? 0.62 : 0;
      for (let i = 0; i < zhulianyMetro.doorMeshes.length; i++) {
        zhulianyMetro.doorMeshes[i].position.z = THREE.MathUtils.damp(
          zhulianyMetro.doorMeshes[i].position.z,
          zSlide,
          8,
          dt,
        );
      }
      for (let i = 0; i < boryspilMetro.doorMeshes.length; i++) {
        boryspilMetro.doorMeshes[i].position.z = THREE.MathUtils.damp(
          boryspilMetro.doorMeshes[i].position.z,
          bSlide,
          8,
          dt,
        );
      }

      // Update Hero Jet
      let heroRes: ReturnType<typeof evalFlightCurve>;
      if (playerFlightActive) {
        heroRes = evalFlightCurve(
          playerFlightDir === 'iev_to_kbp' ? curveLeg1 : curveLeg2,
          playerFlightProgress,
          _tmpPos,
          playerFlightDir === 'iev_to_kbp',
        );
      } else {
        const cyc = ambientTime % 56;
        if (cyc < 5) {
          heroRes = evalFlightCurve(curveLeg1, 0, _tmpPos, true);
          heroRes.stage = 'parked_iev';
        } else if (cyc < 28) {
          heroRes = evalFlightCurve(curveLeg1, (cyc - 5) / 23, _tmpPos, true);
        } else if (cyc < 33) {
          heroRes = evalFlightCurve(curveLeg2, 0, _tmpPos, false);
          heroRes.stage = 'parked_kbp';
        } else {
          heroRes = evalFlightCurve(curveLeg2, (cyc - 33) / 23, _tmpPos, false);
        }
      }
      currentAmbientStage = heroRes.stage;
      heroJet.group.position.copy(_tmpPos);
      heroJet.group.rotation.set(heroRes.pitch, heroRes.yaw, heroRes.roll, 'YXZ');
      heroJet.gearGrp.visible = heroRes.gearDown;
      const showFans = heroRes.stage !== 'parked_iev' && heroRes.stage !== 'parked_kbp';
      for (let i = 0; i < heroJet.fans.length; i++) {
        heroJet.fans[i].rotation.z += dt * (showFans ? 22 : 4);
      }
      heroJet.strobeMat.color.setHex(Math.sin(timeSec * 12) > 0.4 ? 0xffffff : 0x38bdf8);
      const inCab = playerFlightActive && playerCabinView;
      cabinProp.visible = inCab;
      heroJet.exteriorShell.visible = !inCab;

      // Update Second Ambient Sky Jet
      const cyc2 = (ambientTime + 28) % 56;
      let skyRes: ReturnType<typeof evalFlightCurve>;
      if (cyc2 < 5) {
        skyRes = evalFlightCurve(curveLeg1, 0, _tmpPos, true);
      } else if (cyc2 < 28) {
        skyRes = evalFlightCurve(curveLeg1, (cyc2 - 5) / 23, _tmpPos, true);
      } else if (cyc2 < 33) {
        skyRes = evalFlightCurve(curveLeg2, 0, _tmpPos, false);
      } else {
        skyRes = evalFlightCurve(curveLeg2, (cyc2 - 33) / 23, _tmpPos, false);
      }
      skyJet.group.position.copy(_tmpPos);
      skyJet.group.rotation.set(skyRes.pitch, skyRes.yaw, skyRes.roll, 'YXZ');
      skyJet.gearGrp.visible = skyRes.gearDown;
      for (let i = 0; i < skyJet.fans.length; i++) {
        skyJet.fans[i].rotation.z += dt * 18;
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
