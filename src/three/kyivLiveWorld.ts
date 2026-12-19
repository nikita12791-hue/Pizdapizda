import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';

export interface LiveWorldParams {
  grp: THREE.Group;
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
    graniteMat: THREE.Material;
    darkIronMat: THREE.Material;
    warmWoodMat: THREE.Material;
    snowMat: THREE.Material;
  };
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  makeSignMat: (
    title: string,
    subtitle: string,
    bg: string,
    fg: string,
    accent: string,
    scale?: number,
  ) => THREE.MeshStandardMaterial;
}

export interface LiveWorldHandle {
  update: (dt: number, elapsedSec: number, isNightOrDusk: boolean) => void;
  triggerFireworks: () => void;
  getTramPose: () => { x: number; y: number; z: number; yaw: number };
  isNearTramStop: (x: number, z: number) => boolean;
  isNearMovingTram: (x: number, z: number) => boolean;
  callTramToward: (x: number, z: number) => void;
  getDriftGateHit: (x: number, z: number, nextGateIndex: number) => boolean;
  driftGateCount: number;
  isFireworksActive: () => boolean;
}

interface FireworkParticle {
  m: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  mat: THREE.MeshStandardMaterial;
}

interface TrafficCar {
  g: THREE.Group;
  axis: 'z' | 'x';
  fixed: number;
  pos: number;
  min: number;
  max: number;
  dir: 1 | -1;
  speed: number;
  stopCoord: number;
  phaseOffset: number;
}

export function buildKyivLiveWorld(params: LiveWorldParams): LiveWorldHandle {
  const { grp, disposables, textures, registerLight, mats, addPine, makeSignMat } = params;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  // Shared materials
  const tramRedMat = makeMat({ color: 0xb91c1c, roughness: 0.36, metalness: 0.25 });
  const tramCreamMat = makeMat({ color: 0xfef3c7, roughness: 0.42 });
  const railMat = makeMat({ color: 0x64748b, roughness: 0.35, metalness: 0.8 });
  const headlightMat = makeMat({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 2.2 });
  const taillightMat = makeMat({ color: 0xfca5a5, emissive: 0xef4444, emissiveIntensity: 2.0 });
  const glassMat = makeMat({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.12 });
  const steamMat = makeMat({ color: 0xe2e8f0, transparent: true, opacity: 0.38, depthWrite: false });
  const ringMat = makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.9, transparent: true, opacity: 0.85 });
  const garlandColors = [0xfacc15, 0xef4444, 0x38bdf8, 0x22c55e, 0xf472b6];

  // =========================================================================
  // 1. WORKING RIDEABLE TRAM: ПОДОЛ -> ПУЩА-ВОДИЦЯ (x = -234, z: 292..428)
  //    Relocated completely clear (40+ m west) of the metro viaduct & stations!
  // =========================================================================
  const tramX = -234;
  const tramZMin = 292;
  const tramZMax = 428;
  const tramLen = tramZMax - tramZMin;
  // Crushed gravel rail bed + wooden sleepers + twin steel rails + overhead catenary poles & forest pines!
  const railBed = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.08, tramLen + 12)), mats.graniteMat);
  railBed.position.set(tramX, 0.04, (tramZMin + tramZMax) * 0.5);
  grp.add(railBed);
  [-0.78, 0.78].forEach((ox) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.16, tramLen + 12)), railMat);
    rail.position.set(tramX + ox, 0.12, (tramZMin + tramZMax) * 0.5);
    grp.add(rail);
  });
  for (let z = tramZMin - 4; z <= tramZMax + 4; z += 4) {
    const sleeper = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.06, 0.36)), mats.warmWoodMat);
    sleeper.position.set(tramX, 0.08, z);
    grp.add(sleeper);
  }
  for (let z = tramZMin; z <= tramZMax; z += 17) {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.15, 6.4, 6)), mats.darkIronMat);
    pole.position.set(tramX - 3.0, 3.2, z);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.12, 0.12)), mats.darkIronMat);
    arm.position.set(tramX - 1.4, 5.9, z);
    grp.add(pole, arm);
    // Pushcha-Vodytsia snowy pine avenue beside the tram rails!
    addPine(tramX - 6.8, 0.0, z + 4, 1.3 + ((z / 17) % 2) * 0.3);
    addPine(tramX + 7.2, 0.0, z - 4, 1.25 + ((z / 17) % 2) * 0.25);
  }
  // Scenic pedestrian link from tram corridor west toward Babi Yar & Kirillivska Church (z = 368)
  const babiTramLink = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 0.12, 6.2)), mats.graniteMat);
  babiTramLink.position.set(tramX - 11.0, 0.06, 368);
  grp.add(babiTramLink);
  const catWire = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.05, tramLen + 8)), railMat);
  catWire.position.set(tramX, 5.85, (tramZMin + tramZMax) * 0.5);
  grp.add(catWire);

  // Two illuminated Tram Stops: Podil / Zoo North & Pushcha-Vodytsia Forest Stop
  [
    { z: tramZMin + 6, title: 'ЗУПИНКА «ПОДІЛ → ПУЩА»' },
    { z: tramZMax - 6, title: 'ПУЩА-ВОДИЦЯ · ЛІС' },
  ].forEach((st) => {
    const plat = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.38, 12)), mats.graniteMat);
    plat.position.set(tramX + 3.6, 0.19, st.z);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.25, 9.6)), tramRedMat);
    roof.position.set(tramX + 3.6, 3.2, st.z);
    const sign = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 1.0, 7.6)),
      makeSignMat(st.title, 'Трамвай №12 · Клавіша E', '#7f1d1d', '#fef3c7', '#facc15', 0.65),
    );
    sign.position.set(tramX + 5.2, 2.5, st.z);
    grp.add(plat, roof, sign);
  });

  // Classic Red-and-Cream Kyiv Tatra Tram Car!
  const tramGrp = new THREE.Group();
  const tramBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 1.15, 10.6)), tramRedMat);
  tramBase.position.y = 1.05;
  const tramTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.48, 1.25, 10.5)), tramCreamMat);
  tramTop.position.y = 2.25;
  const tramWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.54, 0.95, 9.0)), glassMat);
  tramWin.position.y = 2.28;
  const tramHeadF = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.32, 0.18)), headlightMat);
  tramHeadF.position.set(0, 1.1, 5.35);
  const tramHeadB = tramHeadF.clone();
  tramHeadB.position.z = -5.35;
  const panto = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 2.4, 1.2)), mats.darkIronMat);
  panto.position.y = 4.05;
  tramGrp.add(tramBase, tramTop, tramWin, tramHeadF, tramHeadB, panto);
  tramGrp.position.set(tramX, 0.12, tramZMin + 20);
  grp.add(tramGrp);
  let tramCurZ = tramZMin + 20;
  let tramDir = 1;
  let tramWaitTimer = 0;

  // =========================================================================
  // 2. LIVE ROAD TRAFFIC (stops cleanly at RED traffic lights, rolls on GREEN!)
  // =========================================================================
  const trafficCars: TrafficCar[] = [];
  const carColors = [0xef4444, 0x3b82f6, 0xeab308, 0xf8fafc, 0x10b981, 0x8b5cf6, 0xf97316, 0x334155];
  const makeTrafficCar = (hex: number): THREE.Group => {
    const cg = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.85, 4.3)), makeMat({ color: hex, roughness: 0.35, metalness: 0.45 }));
    body.position.y = 0.72;
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.72, 2.2)), makeMat({ color: hex, roughness: 0.35, metalness: 0.45 }));
    cabin.position.set(0, 1.4, -0.15);
    const wind = new THREE.Mesh(track(new THREE.BoxGeometry(1.82, 0.56, 1.8)), glassMat);
    wind.position.set(0, 1.38, -0.1);
    const hlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.2, 0.14)), headlightMat);
    hlL.position.set(-0.65, 0.78, 2.18);
    const hlR = hlL.clone();
    hlR.position.x = 0.65;
    const tlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.2, 0.14)), taillightMat);
    tlL.position.set(-0.65, 0.78, -2.18);
    const tlR = tlL.clone();
    tlR.position.x = 0.65;
    cg.add(body, cabin, wind, hlL, hlR, tlL, tlR);
    return cg;
  };
  const carSpecs: Array<Omit<TrafficCar, 'g'>> = [
    // Khreshchatyk lanes (z: -320..300) synced to Maidan light phase=0.0
    { axis: 'z', fixed: 23.6, pos: -260, min: -330, max: 300, dir: 1, speed: 12.5, stopCoord: -158, phaseOffset: 0.0 },
    { axis: 'z', fixed: 30.8, pos: 120, min: -330, max: 300, dir: -1, speed: 13.0, stopCoord: -140, phaseOffset: 0.5 },
    { axis: 'z', fixed: 23.6, pos: -40, min: -330, max: 300, dir: 1, speed: 11.5, stopCoord: 148, phaseOffset: 0.15 },
    { axis: 'z', fixed: 30.8, pos: 260, min: -330, max: 300, dir: -1, speed: 12.0, stopCoord: 170, phaseOffset: 0.65 },
    // Ocean Plaza Boulevard lanes (z: -660..-548)
    { axis: 'z', fixed: -62.5, pos: -570, min: -660, max: -548, dir: -1, speed: 11.0, stopCoord: -636, phaseOffset: 0.5 },
    { axis: 'z', fixed: -57.5, pos: -640, min: -660, max: -548, dir: 1, speed: 11.0, stopCoord: -566, phaseOffset: 0.0 },
    // Cross-city avenue near Kontraktova / Teatralna
    { axis: 'x', fixed: 68, pos: -120, min: -200, max: 18, dir: 1, speed: 11.2, stopCoord: 0, phaseOffset: 0.25 },
    { axis: 'x', fixed: 72, pos: -10, min: -200, max: 18, dir: -1, speed: 11.2, stopCoord: -20, phaseOffset: 0.75 },
  ];
  carSpecs.forEach((spec, idx) => {
    const g = makeTrafficCar(carColors[idx % carColors.length]);
    grp.add(g);
    trafficCars.push({ g, ...spec });
  });

  // =========================================================================
  // 3. KYIV SEA RIVER CRUISE SHIP / ICEBREAKER (sailing z: 680..750)
  // =========================================================================
  const shipGrp = new THREE.Group();
  const hull = new THREE.Mesh(track(new THREE.BoxGeometry(28, 3.2, 8.6)), makeMat({ color: 0x0f172a, roughness: 0.45 }));
  hull.position.y = 1.2;
  const bow = new THREE.Mesh(track(new THREE.ConeGeometry(4.6, 8.5, 4)), makeMat({ color: 0x1d4ed8, roughness: 0.4 }));
  bow.rotation.z = -Math.PI * 0.5;
  bow.rotation.x = Math.PI * 0.25;
  bow.position.set(17.8, 1.3, 0);
  const deck1 = new THREE.Mesh(track(new THREE.BoxGeometry(22, 2.8, 7.6)), makeMat({ color: 0xf8fafc, roughness: 0.4 }));
  deck1.position.set(-1.0, 4.1, 0);
  const deck2 = new THREE.Mesh(track(new THREE.BoxGeometry(14, 2.4, 6.2)), makeMat({ color: 0xf8fafc, roughness: 0.4 }));
  deck2.position.set(-0.5, 6.6, 0);
  const winBand1 = new THREE.Mesh(track(new THREE.BoxGeometry(20, 1.0, 7.8)), headlightMat);
  winBand1.position.set(-1.0, 4.2, 0);
  const winBand2 = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.9, 6.4)), headlightMat);
  winBand2.position.set(-0.5, 6.7, 0);
  const funnel = new THREE.Mesh(track(new THREE.CylinderGeometry(1.0, 1.2, 3.4, 10)), tramRedMat);
  funnel.position.set(-4.5, 9.2, 0);
  shipGrp.add(hull, bow, deck1, deck2, winBand1, winBand2, funnel);
  shipGrp.position.set(60, -0.35, 725);
  grp.add(shipGrp);
  registerLight(60, 8.0, 725, 0xfef08a, 3.0, 48, 1.2, 0.4);
  const shipSteam: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const sm = new THREE.Mesh(track(new THREE.SphereGeometry(0.9, 8, 6)), steamMat);
    grp.add(sm);
    shipSteam.push(sm);
  }

  // =========================================================================
  // 4. FIREWORKS & SKY LASER SHOW OVER MAIDAN & DNIEPER!
  // =========================================================================
  const laserGroup = new THREE.Group();
  const laserColors = [0x38bdf8, 0xfacc15, 0xec4899, 0x4ade80];
  const laserBeams: THREE.Mesh[] = [];
  [[-12, -186], [2, -182], [62, -12], [86, -24]].forEach(([lx, lz], idx) => {
    const beam = new THREE.Mesh(
      track(new THREE.ConeGeometry(4.5, 160, 12, 1, true)),
      makeMat({
        color: laserColors[idx],
        emissive: laserColors[idx],
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beam.position.set(lx, 75, lz);
    laserGroup.add(beam);
    laserBeams.push(beam);
  });
  grp.add(laserGroup);

  const fwParticles: FireworkParticle[] = [];
  const fwGeo = track(new THREE.SphereGeometry(0.45, 6, 6));
  const fwCenters: Array<[number, number, number]> = [
    [-8, 68, -184],
    [82, 74, -20],
    [-4, 62, 18],
  ];
  let manualFireworksTimer = 0;
  let burstCooldown = 0;

  const spawnBurst = (cx: number, cy: number, cz: number, colorHex: number) => {
    for (let i = 0; i < 18; i++) {
      const mat = makeMat({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 2.8,
        transparent: true,
        opacity: 1.0,
      });
      const m = new THREE.Mesh(fwGeo, mat);
      m.position.set(cx, cy, cz);
      grp.add(m);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = 12 + Math.random() * 14;
      fwParticles.push({
        m,
        vel: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd + 5, Math.sin(phi) * Math.sin(theta) * spd),
        life: 0,
        maxLife: 1.6 + Math.random() * 0.7,
        mat,
      });
    }
  };

  // =========================================================================
  // 5. ICE DRIFT / SNOWMOBILE RING CHALLENGE (on frozen Ice Track x:56..96, z:80..150)
  // =========================================================================
  const driftGates: Array<[number, number]> = [
    [74, 86], [88, 102], [90, 126], [76, 146], [62, 126], [60, 102],
  ];
  const gateMeshes: THREE.Mesh[] = [];
  driftGates.forEach(([gx, gz]) => {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.2, 0.22, 8, 22)), ringMat);
    ring.position.set(gx, 0.6, gz);
    grp.add(ring);
    gateMeshes.push(ring);
  });

  // =========================================================================
  // 6. FESTIVE CHRISTMAS GARLANDS, SNOWDRIFTS & MANHOLE STEAM!
  // =========================================================================
  const addGarland = (x1: number, x2: number, y: number, z: number) => {
    const span = x2 - x1;
    const wire = new THREE.Mesh(track(new THREE.BoxGeometry(span, 0.06, 0.06)), mats.darkIronMat);
    wire.position.set((x1 + x2) * 0.5, y, z);
    grp.add(wire);
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const bulb = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.18, 6, 6)),
        makeMat({ color: garlandColors[i % garlandColors.length], emissive: garlandColors[i % garlandColors.length], emissiveIntensity: 2.0 }),
      );
      bulb.position.set(x1 + t * span, y - 0.18 - Math.sin(t * Math.PI) * 0.65, z);
      grp.add(bulb);
    }
  };
  [-12, 18, 48, 86, 124, 168, -142, -182, -222, -264].forEach((gz) => {
    addGarland(18, 36, 7.6, gz);
  });

  // Snowdrifts & Manhole steam plumes along streets
  const manholeSteams: Array<{ m: THREE.Mesh; bx: number; bz: number; phase: number }> = [];
  [[20, -168], [34, 8], [16, 148], [-58, -590]].forEach(([mx, mz], idx) => {
    const cover = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 10)), mats.darkIronMat);
    cover.position.set(mx, 0.06, mz);
    grp.add(cover);
    const st = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 7, 6)), steamMat);
    grp.add(st);
    manholeSteams.push({ m: st, bx: mx, bz: mz, phase: idx * 1.1 });
  });
  [[11, -138], [12, 92], [-44, 192], [38, 476], [-72, -648]].forEach(([sx, sz], i) => {
    const drift = new THREE.Mesh(track(new THREE.SphereGeometry(1.5 + (i % 2) * 0.6, 10, 6)), mats.snowMat);
    drift.scale.set(1.7, 0.42, 1.0);
    drift.position.set(sx, 0.05, sz);
    grp.add(drift);
  });
  void textures;

  return {
    triggerFireworks: () => {
      manualFireworksTimer = 18.0;
      const c = garlandColors[Math.floor(Math.random() * garlandColors.length)];
      spawnBurst(fwCenters[0][0], fwCenters[0][1], fwCenters[0][2], c);
      spawnBurst(fwCenters[1][0], fwCenters[1][1], fwCenters[1][2], 0xfacc15);
    },
    isFireworksActive: () => manualFireworksTimer > 0,
    getTramPose: () => ({ x: tramX, y: 2.35, z: tramCurZ, yaw: tramDir > 0 ? Math.PI : 0 }),
    isNearTramStop: (x, z) =>
      Math.hypot(x - tramX, z - (tramZMin + 6)) < 8.5 ||
      Math.hypot(x - tramX, z - (tramZMax - 6)) < 8.5,
    isNearMovingTram: (x, z) => Math.hypot(x - tramX, z - tramCurZ) < 9.5,
    callTramToward: (_x, z) => {
      const targetZ = Math.max(tramZMin + 8, Math.min(tramZMax - 8, z));
      if (Math.abs(targetZ - tramCurZ) > 3.0) {
        tramDir = targetZ > tramCurZ ? 1 : -1;
        tramWaitTimer = 0;
      } else {
        tramWaitTimer = Math.max(tramWaitTimer, 5.0);
      }
    },
    driftGateCount: driftGates.length,
    getDriftGateHit: (x, z, nextGateIndex) => {
      const [gx, gz] = driftGates[nextGateIndex % driftGates.length];
      return Math.hypot(x - gx, z - gz) < 4.5;
    },
    update: (dt, elapsedSec, isNightOrDusk) => {
      // 1. Working Tram rolling smoothly back & forth with brief boarding dwell at each stop!
      if (tramWaitTimer > 0) {
        tramWaitTimer = Math.max(0, tramWaitTimer - dt);
      } else {
        tramCurZ += tramDir * 9.5 * dt;
        if (tramCurZ >= tramZMax - 8) {
          tramCurZ = tramZMax - 8;
          tramDir = -1;
          tramWaitTimer = 4.5;
        } else if (tramCurZ <= tramZMin + 8) {
          tramCurZ = tramZMin + 8;
          tramDir = 1;
          tramWaitTimer = 4.5;
        }
      }
      tramGrp.position.z = tramCurZ;
      tramGrp.rotation.y = tramDir > 0 ? 0 : Math.PI;

      // 2. Live Traffic Cars obeying the 12s red/yellow/green signal cycle!
      const cycle = 12.0;
      for (let i = 0; i < trafficCars.length; i++) {
        const c = trafficCars[i];
        const t = ((elapsedSec + c.phaseOffset * cycle) % cycle + cycle) % cycle;
        const isRed = t >= 6.5 && t < 11.5;
        const distToStop = (c.stopCoord - c.pos) * c.dir;
        const shouldStop = isRed && distToStop > 0 && distToStop < 11.0;
        if (!shouldStop) {
          c.pos += c.dir * c.speed * dt;
          if (c.dir > 0 && c.pos > c.max) c.pos = c.min;
          if (c.dir < 0 && c.pos < c.min) c.pos = c.max;
        }
        if (c.axis === 'z') {
          c.g.position.set(c.fixed, 0.08, c.pos);
          c.g.rotation.y = c.dir > 0 ? 0 : Math.PI;
        } else {
          c.g.position.set(c.pos, 0.08, c.fixed);
          c.g.rotation.y = c.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
      }

      // 3. Kyiv Sea Cruise Ship sailing smoothly east-west!
      const shipX = 55 + Math.sin(elapsedSec * 0.06) * 85;
      const shipDir = Math.cos(elapsedSec * 0.06) >= 0 ? 0 : Math.PI;
      shipGrp.position.x = shipX;
      shipGrp.rotation.y = shipDir;
      for (let i = 0; i < shipSteam.length; i++) {
        const r = (elapsedSec * 1.6 + i * 1.1) % 4.4;
        shipSteam[i].position.set(shipX - (shipDir === 0 ? 4.5 : -4.5) - r * 1.2, 11.0 + r * 1.5, 725);
        shipSteam[i].scale.setScalar(0.8 + r * 0.35);
      }

      // 4. Fireworks & Sky Lasers (automatic at night/dusk or on manual trigger!)
      if (manualFireworksTimer > 0) manualFireworksTimer = Math.max(0, manualFireworksTimer - dt);
      const showActive = isNightOrDusk || manualFireworksTimer > 0;
      laserGroup.visible = showActive;
      if (showActive) {
        for (let i = 0; i < laserBeams.length; i++) {
          laserBeams[i].rotation.z = Math.sin(elapsedSec * 0.8 + i * 1.3) * 0.42;
          laserBeams[i].rotation.x = Math.cos(elapsedSec * 0.65 + i) * 0.25;
        }
        burstCooldown -= dt;
        if (burstCooldown <= 0 && fwParticles.length < 72) {
          const fc = fwCenters[Math.floor(Math.random() * fwCenters.length)];
          spawnBurst(fc[0] + (Math.random() - 0.5) * 18, fc[1] + Math.random() * 14, fc[2] + (Math.random() - 0.5) * 14, garlandColors[Math.floor(Math.random() * garlandColors.length)]);
          burstCooldown = manualFireworksTimer > 0 ? 0.65 : 2.1;
        }
      }
      for (let i = fwParticles.length - 1; i >= 0; i--) {
        const p = fwParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          grp.remove(p.m);
          p.mat.dispose();
          fwParticles.splice(i, 1);
          continue;
        }
        p.vel.y -= 11.0 * dt;
        p.m.position.addScaledVector(p.vel, dt);
        p.mat.opacity = 1 - p.life / p.maxLife;
      }

      // 5. Ice Drift Ring gentle pulse
      for (let i = 0; i < gateMeshes.length; i++) {
        gateMeshes[i].rotation.y = elapsedSec * 0.6 + i * 0.5;
        gateMeshes[i].position.y = 0.65 + Math.sin(elapsedSec * 2.2 + i) * 0.14;
      }

      // 6. Manhole steam plumes
      for (let i = 0; i < manholeSteams.length; i++) {
        const s = manholeSteams[i];
        const rise = (elapsedSec * 1.5 + s.phase) % 3.2;
        s.m.position.set(s.bx + Math.sin(elapsedSec + s.phase) * 0.35, 0.2 + rise, s.bz);
        s.m.scale.setScalar(0.6 + rise * 0.32);
      }
    },
  };
}
