import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';

export interface InteractiveExtrasRig {
  // Buses & Tram
  getNearBusIndex: (pos: THREE.Vector3) => number | null;
  getBusSeatPos: (idx: number, outPlayer: THREE.Vector3, outNastya: THREE.Vector3) => number;
  getBusRouteLabel: (idx: number) => string;
  isNearTram: (pos: THREE.Vector3) => boolean;
  getTramSeatPos: (outPlayer: THREE.Vector3, outNastya: THREE.Vector3) => number;
  // Cruise Ship
  isNearShipWheel: (pos: THREE.Vector3) => boolean;
  startShipCruise: () => void;
  isSailingShip: () => boolean;
  getShipVoyageSecLeft: () => number;
  getShipWorldCenter: (out: THREE.Vector3) => void;
  getShipDeckSeatPos: (outNikita: THREE.Vector3, outNastya: THREE.Vector3) => number;
  // Snowmobile
  isNearSnowmobile: (pos: THREE.Vector3) => boolean;
  getSnowmobileState: () => { x: number; y: number; z: number; yaw: number; speed: number };
  updateSnowmobile: (dt: number, forward: number, strafe: number, riding: boolean) => void;
  // Fireworks & Snowman & Benches
  isNearFireworks: (pos: THREE.Vector3) => boolean;
  launchFireworkAtNearest: (pos: THREE.Vector3) => boolean;
  getNearestSnowmanSpot: (pos: THREE.Vector3) => number | null;
  getSnowmanStage: (idx: number) => number;
  advanceSnowman: (idx: number) => number;
  getNearestBench: (pos: THREE.Vector3) => BenchSpot | null;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

export function buildInteractiveExtras(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
  mats: SharedArchitectureMats,
  benchSpots: BenchSpot[],
  shipVesselGroup: THREE.Group,
): InteractiveExtrasRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivInteractiveExtras';

  const {
    snowMat,
    darkIronMat,
    clearGlassMat,
    warmGlassMat,
    warmWoodMat,
    ornamentRedMat,
    ornamentGoldMat,
    ornamentCyanMat,
    lampBulbMat,
  } = mats;

  // =========================================================================
  // 1. TWO RIDEABLE KYIV CITY BUSES ("№ 62: МАЙДАН ⇄ КОНТРАКТОВА")
  // =========================================================================
  const busBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.38 }));
  const busYellowMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.25 }));
  const busSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.busSign,
      emissiveMap: textures.busSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );

  // Waypoints along Naberezhna loop (x = 29.6 Northbound -> top turnaround -> x = 25.5 Southbound -> bottom turnaround)
  const busLoop: [number, number][] = [
    [29.6, -240],
    [29.6, 286],
    [25.5, 286],
    [25.5, -240],
  ];
  const busSegLens = busLoop.map((pt, i) => {
    const n = busLoop[(i + 1) % busLoop.length];
    return Math.hypot(n[0] - pt[0], n[1] - pt[1]);
  });
  const stopZPoints = [-158.0, 18.5, 74.0, 214.0];

  interface CityBusObj {
    group: THREE.Group;
    wheels: THREE.Mesh[];
    segIdx: number;
    segDist: number;
    x: number;
    z: number;
    heading: number;
    pauseTimer: number;
    lastStopZ: number | null;
    label: string;
  }
  const buses: CityBusObj[] = [];
  const bWheelGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 12));
  bWheelGeo.rotateZ(Math.PI / 2);

  const createCityBus = (startSeg: number, startDist: number, label: string): CityBusObj => {
    const grp = new THREE.Group();
    const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 1.05, 8.8)), busBlueMat);
    chassis.position.set(0, 0.85, 0);
    chassis.castShadow = true;
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.38, 0.28, 8.84)), busYellowMat);
    stripe.position.set(0, 1.25, 0);
    const cabinGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.26, 1.15, 8.5)), clearGlassMat);
    cabinGlass.position.set(0, 1.95, 0);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 0.18, 8.75)), snowMat);
    roof.position.set(0, 2.6, 0);
    const banner = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.36, 0.08)), busSignMat);
    banner.position.set(0, 2.4, -4.38);
    // Warm interior light panel & 2 sitting passengers
    const intCeil = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.06, 6.2)), warmGlassMat);
    intCeil.position.set(0, 2.42, 0);
    const p1 = createNpcPerson({ coatColor: 0x334155, hatColor: 0xf59e0b, seated: true, yaw: Math.PI });
    p1.group.position.set(-0.62, 0.65, -1.2);
    const p2 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xbe123c, seated: true, yaw: Math.PI });
    p2.group.position.set(0.62, 0.65, 1.5);
    disposables.push(p1, p2);

    const wheels: THREE.Mesh[] = [];
    [
      [-1.12, -2.7],
      [1.12, -2.7],
      [-1.12, 2.6],
      [1.12, 2.6],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(bWheelGeo, darkIronMat);
      w.position.set(wx, 0.42, wz);
      grp.add(w);
      wheels.push(w);
    });
    grp.add(chassis, stripe, cabinGlass, roof, banner, intCeil, p1.group, p2.group);
    root.add(grp);

    const [ax, az] = busLoop[startSeg];
    const [bx, bz] = busLoop[(startSeg + 1) % busLoop.length];
    const len = busSegLens[startSeg];
    const x = ax + ((bx - ax) / len) * startDist;
    const z = az + ((bz - az) / len) * startDist;
    const heading = Math.atan2(-(bx - ax), -(bz - az));
    grp.position.set(x, 0, z);
    grp.rotation.y = heading;

    return {
      group: grp,
      wheels,
      segIdx: startSeg,
      segDist: startDist,
      x,
      z,
      heading,
      pauseTimer: 0,
      lastStopZ: null,
      label,
    };
  };

  buses.push(createCityBus(0, 120, 'Автобус № 62 · Набережна (Пн)'));
  buses.push(createCityBus(2, 140, 'Автобус № 62 · Майдан (Пд)'));

  // =========================================================================
  // 2. KYIV TRAM № 14 · BOGIES, ARTICULATED PANTOGRAPH, CATENARY & 5 STOPS
  // =========================================================================
  const tramRedMat = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.28 }));
  const tramCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.38, metalness: 0.14 }));
  const tramSteelMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.65 }));
  const tramSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.tramSign,
      emissiveMap: textures.tramSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.96,
      roughness: 0.25,
    }),
  );
  const tramStopSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.tramStopSign,
      emissiveMap: textures.tramStopSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.28,
    }),
  );

  // Overhead Catenary Contact Wire (y = 4.65), Messenger Wire (y = 5.15) & 11 Cast-Iron Cantilever Poles
  const catContactWire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 270, 6)), darkIronMat);
  catContactWire.rotation.x = Math.PI * 0.5;
  catContactWire.position.set(-2.0, 4.65, 159.0);
  const catMessengerWire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 270, 6)), darkIronMat);
  catMessengerWire.rotation.x = Math.PI * 0.5;
  catMessengerWire.position.set(-2.0, 5.18, 159.0);
  root.add(catContactWire, catMessengerWire);

  const catPoleGeo = track(new THREE.CylinderGeometry(0.09, 0.13, 5.4, 8));
  const catArmGeo = track(new THREE.BoxGeometry(5.1, 0.09, 0.09));
  const catDiagGeo = track(new THREE.BoxGeometry(2.2, 0.06, 0.06));
  const catDropGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 0.54, 5));
  for (let pz = 24; pz <= 294; pz += 27) {
    const pole = new THREE.Mesh(catPoleGeo, darkIronMat);
    pole.position.set(-6.85, 2.7, pz);
    const arm = new THREE.Mesh(catArmGeo, darkIronMat);
    arm.position.set(-4.3, 5.2, pz);
    const brace = new THREE.Mesh(catDiagGeo, darkIronMat);
    brace.position.set(-5.8, 4.45, pz);
    brace.rotation.z = 0.65;
    const dropper = new THREE.Mesh(catDropGeo, darkIronMat);
    dropper.position.set(-2.0, 4.92, pz);
    root.add(pole, arm, brace, dropper);
  }

  // 5 Covered 3D Tram Shelters along Sahaidachnoho (x = -7.6)
  const tramStopsZ = [34.0, 112.0, 160.0, 204.0, 272.0];
  tramStopsZ.forEach((sz) => {
    const stGrp = new THREE.Group();
    stGrp.position.set(-7.6, 0, sz);
    const stPad = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.12, 5.6)), tramSteelMat);
    stPad.position.set(0, 0.06, 0);
    const stBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.4, 5.0)), clearGlassMat);
    stBack.position.set(-0.92, 1.32, 0);
    const stRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.18, 5.6)), tramRedMat);
    stRoof.position.set(-0.1, 2.6, 0);
    const stSnow = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.12, 5.65)), snowMat);
    stSnow.position.set(-0.1, 2.74, 0);
    [-2.4, 2.4].forEach((px) => {
      const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 2.55, 0.14)), darkIronMat);
      p.position.set(-0.9, 1.3, px);
      stGrp.add(p);
    });
    const stBench = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.12, 3.2)), warmWoodMat);
    stBench.position.set(-0.45, 0.52, 0);
    const stPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 8)), darkIronMat);
    stPost.position.set(0.65, 1.55, -2.55);
    const stSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.82, 1.6)), tramStopSignMat);
    stSign.position.set(0.65, 2.75, -2.55);
    stSign.rotation.y = Math.PI * 0.5;
    stGrp.add(stPad, stBack, stRoof, stSnow, stBench, stPost, stSign);
    root.add(stGrp);
  });

  // Multi-Part Tatra-Style Kyiv Tram № 14
  const tramGrp = new THREE.Group();
  const tramWheels: THREE.Mesh[] = [];
  const tWheelGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14));
  tWheelGeo.rotateZ(Math.PI * 0.5);

  // 2 Undercarriage Bogies + 8 Rotating Flanged Wheels
  [-2.6, 2.6].forEach((bz) => {
    const bogieFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.28, 2.15)), tramSteelMat);
    bogieFrame.position.set(0, 0.34, bz);
    tramGrp.add(bogieFrame);
    [-0.78, 0.78].forEach((wx) => {
      [-0.68, 0.68].forEach((wz) => {
        const wheel = new THREE.Mesh(tWheelGeo, darkIronMat);
        wheel.position.set(wx, 0.32, bz + wz);
        tramGrp.add(wheel);
        tramWheels.push(wheel);
      });
    });
  });

  // Lower Cherry-Red Skirt + Cream Mid-Apron + Golden Stripe
  const tramFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 0.18, 9.6)), tramSteelMat);
  tramFloor.position.set(0, 0.58, 0);
  const tramSkirt = new THREE.Mesh(track(new THREE.BoxGeometry(2.32, 0.72, 9.5)), tramRedMat);
  tramSkirt.position.set(0, 0.98, 0);
  tramSkirt.castShadow = true;
  const tramCreamBand = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.32, 9.54)), tramCreamMat);
  tramCreamBand.position.set(0, 1.38, 0);
  const tramGoldStripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.37, 0.08, 9.56)), ornamentGoldMat);
  tramGoldStripe.position.set(0, 1.24, 0);

  // Lit Walk-In Cabin Interior (Benches, Brass Handrails, Glowing Ceiling)
  const tramCabLight = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.06, 7.6)), warmGlassMat);
  tramCabLight.position.set(0, 2.66, 0);
  const tSeatL = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.42, 6.2)), warmWoodMat);
  tSeatL.position.set(-0.82, 0.85, -0.2);
  const tSeatR = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.42, 6.2)), warmWoodMat);
  tSeatR.position.set(0.82, 0.85, -0.2);
  [-2.2, 0.0, 2.2].forEach((hz) => {
    const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 6)), ornamentGoldMat);
    rail.position.set(0, 1.65, hz);
    tramGrp.add(rail);
  });

  // Side Glass Windows + Cream Window Pillars + Sloped Front/Rear Windshields
  const tramGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.24, 1.12, 9.0)), clearGlassMat);
  tramGlass.position.set(0, 2.08, 0);
  for (let pz = -4.2; pz <= 4.2; pz += 1.4) {
    [-1.14, 1.14].forEach((px) => {
      const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.18, 0.16)), tramCreamMat);
      pillar.position.set(px, 2.08, pz);
      tramGrp.add(pillar);
    });
  }
  const tramNoseF = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.82, 0.55)), tramRedMat);
  tramNoseF.position.set(0, 0.98, 4.92);
  const tramNoseB = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.82, 0.55)), tramRedMat);
  tramNoseB.position.set(0, 0.98, -4.92);
  // Headlights & Taillights
  [-0.72, 0.72].forEach((hx) => {
    const headL = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 8, 8)), lampBulbMat);
    headL.position.set(hx, 0.98, 5.2);
    const tailL = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), ornamentRedMat);
    tailL.position.set(hx, 0.98, -5.2);
    tramGrp.add(headL, tailL);
  });

  // Cream Rounded Roof + Resistor Banks + Diamond Pantograph reaching wire at y = 4.65
  const tramRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.24, 9.4)), tramCreamMat);
  tramRoof.position.set(0, 2.76, 0);
  const tramRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.12, 9.1)), snowMat);
  tramRoofSnow.position.set(0, 2.92, 0);
  const tramResistor = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.24, 1.8)), tramSteelMat);
  tramResistor.position.set(0, 3.04, -1.6);

  // Articulated Diamond Pantograph (y = 3.05 -> 4.65 contact shoe)
  const pantoPivot = new THREE.Group();
  pantoPivot.position.set(0, 3.0, 1.1);
  const pLowF = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.95, 0.05)), darkIronMat);
  pLowF.position.set(0, 0.36, 0.32);
  pLowF.rotation.x = 0.68;
  const pLowB = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.95, 0.05)), darkIronMat);
  pLowB.position.set(0, 0.36, -0.32);
  pLowB.rotation.x = -0.68;
  const pUpF = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.95, 0.04)), darkIronMat);
  pUpF.position.set(0, 1.18, 0.32);
  pUpF.rotation.x = -0.68;
  const pUpB = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.95, 0.04)), darkIronMat);
  pUpB.position.set(0, 1.18, -0.32);
  pUpB.rotation.x = 0.68;
  const pCollector = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 0.06, 0.18)), ornamentGoldMat);
  pCollector.position.set(0, 1.62, 0);
  pantoPivot.add(pLowF, pLowB, pUpF, pUpB, pCollector);

  const tramBanF = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 0.38, 0.08)), tramSignMat);
  tramBanF.position.set(0, 2.52, 4.72);
  const tramBanB = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 0.38, 0.08)), tramSignMat);
  tramBanB.position.set(0, 2.52, -4.72);
  tramBanB.rotation.y = Math.PI;
  // Festive Christmas garlands along tram roof eaves
  [-1.18, 1.18].forEach((gx) => {
    for (let b = -4.0; b <= 4.0; b += 0.8) {
      const bulb = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.075, 6, 6)),
        Math.abs(Math.round(b)) % 2 === 0 ? ornamentGoldMat : ornamentCyanMat,
      );
      bulb.position.set(gx, 2.7, b);
      tramGrp.add(bulb);
    }
  });
  const tDriver = createNpcPerson({ coatColor: 0x0f172a, apronColor: 0xfacc15, hatColor: 0xbe123c, seated: true, yaw: 0 });
  tDriver.group.position.set(0, 0.72, 3.8);
  const tRider1 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xf59e0b, seated: true, yaw: -Math.PI * 0.5 });
  tRider1.group.position.set(-0.62, 0.65, -0.6);
  const tRider2 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0x38bdf8, seated: true, yaw: Math.PI * 0.5 });
  tRider2.group.position.set(0.62, 0.65, 1.2);
  disposables.push(tDriver, tRider1, tRider2);
  tramGrp.add(
    tramFloor,
    tramSkirt,
    tramCreamBand,
    tramGoldStripe,
    tramCabLight,
    tSeatL,
    tSeatR,
    tramGlass,
    tramNoseF,
    tramNoseB,
    tramRoof,
    tramRoofSnow,
    tramResistor,
    pantoPivot,
    tramBanF,
    tramBanB,
    tDriver.group,
    tRider1.group,
    tRider2.group,
  );

  let tramZ = 42.0;
  let tramDir: 1 | -1 = 1;
  let tramPause = 0;
  let tramLastStop: number | null = null;
  tramGrp.position.set(-2.0, 0, tramZ);
  root.add(tramGrp);

  // =========================================================================
  // 3. CRUISE SHIP "КАШТАН" SAILING LOOP CONTROLLER
  //    Original docked origin of shipGroup child meshes is (58, -0.5, -18)
  // =========================================================================
  const CRUISE_DURATION = 16.0;
  let shipVoyageTimer = 0;
  let shipSailing = false;
  // Closed south Dnieper river cruise curve strictly South of Pedestrian Bridge (world z <= -12, x: 58..110)
  const shipCruiseCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(6, 0, -40),
      new THREE.Vector3(32, 0, -102),
      new THREE.Vector3(52, 0, -70),
      new THREE.Vector3(36, 0, -14),
      new THREE.Vector3(10, 0, 4),
    ],
    true,
    'catmullrom',
    0.45,
  );
  const _shipTan = new THREE.Vector3();
  const evaluateShipOffset = (t: number, outPos: THREE.Vector3): number => {
    const u = ((t % 1) + 1) % 1;
    shipCruiseCurve.getPointAt(u, outPos);
    shipCruiseCurve.getTangentAt(u, _shipTan);
    return Math.atan2(-_shipTan.x, -_shipTan.z);
  };
  const _shipOffset = new THREE.Vector3();
  const _shipWorld = new THREE.Vector3(58.0, -0.5, -18.0);

  // =========================================================================
  // 4. RIDEABLE SNOWMOBILE ("СНІГОХІД") ON FROZEN DNIEPER ICE
  // =========================================================================
  const smGrp = new THREE.Group();
  const smRedMat = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.45 }));
  const smTrack = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.36, 1.55)), darkIronMat);
  smTrack.position.set(0, 0.2, 0.42);
  const smHood = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.42, 1.3)), smRedMat);
  smHood.position.set(0, 0.56, -0.45);
  smHood.castShadow = true;
  const smSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.24, 0.95)), darkIronMat);
  smSeat.position.set(0, 0.66, 0.42);
  const smScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.42, 0.08)), clearGlassMat);
  smScreen.position.set(0, 0.94, -0.78);
  smScreen.rotation.x = -0.42;
  const smBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 0.07, 0.08)), darkIronMat);
  smBar.position.set(0, 0.92, -0.42);
  const smLamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.14, 0.1)), lampBulbMat);
  smLamp.position.set(0, 0.62, -1.12);
  [-0.44, 0.44].forEach((sx) => {
    const ski = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.08, 1.35)), ornamentGoldMat);
    ski.position.set(sx, 0.06, -0.82);
    smGrp.add(ski);
  });
  smGrp.add(smTrack, smHood, smSeat, smScreen, smBar, smLamp);

  const smState = {
    x: 49.5,
    y: -2.14,
    z: -33.0,
    yaw: -Math.PI * 0.5,
    speed: 0,
  };
  smGrp.position.set(smState.x, smState.y, smState.z);
  smGrp.rotation.y = smState.yaw;
  root.add(smGrp);

  // =========================================================================
  // 5. FIREWORKS LAUNCH CRATES & ZERO-GC PARTICLE SYSTEM
  // =========================================================================
  const fireworkCrates: [number, number, number][] = [
    [32.5, 0, -6.5],     // Dnieper Embankment Poshtova
    [152.5, 0, 22.0],    // Trukhaniv Island
    [-22.0, 0, -196.0],  // Maidan Nezalezhnosti
  ];
  fireworkCrates.forEach(([fx, fy, fz]) => {
    const crate = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.55, 0.85)), warmWoodMat);
    crate.position.set(fx, fy + 0.28, fz);
    crate.castShadow = true;
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.14, 0.88)), ornamentRedMat);
    stripe.position.set(fx, fy + 0.36, fz);
    // 4 Red/Gold firework rocket tubes protruding upward
    [-0.18, 0.18].forEach((ox) => {
      [-0.18, 0.18].forEach((oz) => {
        const tube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 6)), ornamentGoldMat);
        tube.position.set(fx + ox, fy + 0.65, fz + oz);
        root.add(tube);
      });
    });
    root.add(crate, stripe);
  });

  const MAX_FW_SHELLS = 8;
  const PARTICLES_PER_BURST = 28;
  const TOTAL_FW_SPARKS = MAX_FW_SHELLS * PARTICLES_PER_BURST;
  const fwColors = [0xfde047, 0x38bdf8, 0xfb7185, 0x4ade80, 0xc084fc, 0xf97316];

  const sparkGeo = track(new THREE.OctahedronGeometry(0.22, 0));
  const sparkMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, TOTAL_FW_SPARKS);
  sparkInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sparkInst.frustumCulled = false;
  root.add(sparkInst);

  interface FireworkShell {
    active: boolean;
    phase: 'ascend' | 'burst';
    x: number;
    y: number;
    z: number;
    vy: number;
    age: number;
    colorHex: number;
    sparksPos: THREE.Vector3[];
    sparksVel: THREE.Vector3[];
  }
  const shells: FireworkShell[] = [];
  for (let i = 0; i < MAX_FW_SHELLS; i++) {
    const sparksPos: THREE.Vector3[] = [];
    const sparksVel: THREE.Vector3[] = [];
    for (let k = 0; k < PARTICLES_PER_BURST; k++) {
      sparksPos.push(new THREE.Vector3());
      sparksVel.push(new THREE.Vector3());
    }
    shells.push({
      active: false,
      phase: 'ascend',
      x: 0,
      y: 0,
      z: 0,
      vy: 22,
      age: 0,
      colorHex: 0xfde047,
      sparksPos,
      sparksVel,
    });
  }
  let fwCursor = 0;
  const fwColorObj = new THREE.Color();
  const fwDummy = new THREE.Object3D();

  const spawnFireworkRocket = (wx: number, wy: number, wz: number, colorIdx: number) => {
    const sh = shells[fwCursor % MAX_FW_SHELLS];
    fwCursor++;
    sh.active = true;
    sh.phase = 'ascend';
    sh.x = wx;
    sh.y = wy + 0.8;
    sh.z = wz;
    sh.vy = 20 + (fwCursor % 3) * 2.5;
    sh.age = 0;
    sh.colorHex = fwColors[colorIdx % fwColors.length];
  };

  // =========================================================================
  // 6. INTERACTIVE BUILD-A-SNOWMAN STATIONS ("ЗЛІПИТИ СНІГОВИКА")
  // =========================================================================
  const snowmanConfigs: [number, number][] = [
    [16.5, 36.2],  // Skver Sahaidachnoho
    [170.0, -4.0], // Trukhaniv Island
  ];
  interface SnowmanObj {
    x: number;
    z: number;
    stage: number; // 0..4
    baseBall: THREE.Mesh;
    midBall: THREE.Mesh;
    headGrp: THREE.Group;
    decorGrp: THREE.Group;
  }
  const snowmen: SnowmanObj[] = [];
  snowmanConfigs.forEach(([sx, sz]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    // Snow ring patch on ground
    const patch = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.25, 0.08, 16)), snowMat);
    patch.position.set(0, 0.04, 0);
    const baseBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.62, 12, 10)), snowMat);
    baseBall.position.set(0, 0.56, 0);
    baseBall.visible = false;
    const midBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 12, 10)), snowMat);
    midBall.position.set(0, 1.38, 0);
    midBall.visible = false;

    const headGrp = new THREE.Group();
    headGrp.position.set(0, 2.02, 0);
    const headBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.31, 12, 10)), snowMat);
    const noseMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 }));
    const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.28, 6)), noseMat);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(0, 0, 0.36);
    const eyeGeo = track(new THREE.SphereGeometry(0.035, 6, 6));
    const eyeL = new THREE.Mesh(eyeGeo, darkIronMat);
    eyeL.position.set(-0.1, 0.08, 0.28);
    const eyeR = new THREE.Mesh(eyeGeo, darkIronMat);
    eyeR.position.set(0.1, 0.08, 0.28);
    headGrp.add(headBall, nose, eyeL, eyeR);
    headGrp.visible = false;

    const decorGrp = new THREE.Group();
    const bucket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.19, 0.34, 10)), darkIronMat);
    bucket.position.set(0, 2.42, 0);
    const scarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.075, 6, 14)), ornamentRedMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.set(0, 1.76, 0);
    const armL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 5)), warmWoodMat);
    armL.position.set(-0.58, 1.48, 0);
    armL.rotation.z = 0.85;
    const armR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 5)), warmWoodMat);
    armR.position.set(0.58, 1.48, 0);
    armR.rotation.z = -0.85;
    decorGrp.add(bucket, scarf, armL, armR);
    decorGrp.visible = false;

    sg.add(patch, baseBall, midBall, headGrp, decorGrp);
    root.add(sg);
    snowmen.push({ x: sx, z: sz, stage: 0, baseBall, midBall, headGrp, decorGrp });
  });

  scene.add(root);

  const _tmpVec = new THREE.Vector3();

  return {
    getNearBusIndex: (pos: THREE.Vector3) => {
      if (pos.y > 2.2 || pos.y < -1.0) return null;
      for (let i = 0; i < buses.length; i++) {
        if (Math.hypot(pos.x - buses[i].x, pos.z - buses[i].z) < 6.2) return i;
      }
      return null;
    },
    getBusSeatPos: (idx: number, outPlayer: THREE.Vector3, outNastya: THREE.Vector3) => {
      const b = buses[idx % buses.length];
      const sin = Math.sin(b.heading);
      const cos = Math.cos(b.heading);
      // Forward is (-sin, -cos); Right is (cos, -sin)
      outPlayer.set(b.x + cos * 0.55 - sin * 1.4, 0.65, b.z - sin * 0.55 - cos * 1.4);
      outNastya.set(b.x - cos * 0.55 - sin * 1.4, 0.65, b.z + sin * 0.55 - cos * 1.4);
      return b.heading;
    },
    getBusRouteLabel: (idx: number) => buses[idx % buses.length].label,
    isNearTram: (pos: THREE.Vector3) => {
      return pos.y < 2.2 && pos.y > -1.0 && Math.hypot(pos.x + 2.0, pos.z - tramZ) < 6.2;
    },
    getTramSeatPos: (outPlayer: THREE.Vector3, outNastya: THREE.Vector3) => {
      outPlayer.set(-2.0 + 0.5, 0.65, tramZ + 0.8);
      outNastya.set(-2.0 - 0.5, 0.65, tramZ + 0.8);
      return tramDir > 0 ? Math.PI : 0;
    },
    isNearShipWheel: (pos: THREE.Vector3) => {
      // Check in world space around wheelhouse deck
      shipVesselGroup.getWorldPosition(_tmpVec);
      const wx = _tmpVec.x - 1.5;
      const wz = _tmpVec.z - 1.5;
      return pos.y > -1.2 && pos.y < 4.5 && Math.hypot(pos.x - wx, pos.z - wz) < 5.6;
    },
    startShipCruise: () => {
      if (!shipSailing) {
        shipSailing = true;
        shipVoyageTimer = 0;
      }
    },
    isSailingShip: () => shipSailing,
    getShipVoyageSecLeft: () => Math.max(0, Math.ceil(CRUISE_DURATION - shipVoyageTimer)),
    getShipWorldCenter: (out: THREE.Vector3) => {
      out.copy(_shipWorld);
    },
    getShipDeckSeatPos: (outNikita: THREE.Vector3, outNastya: THREE.Vector3) => {
      const h = shipVesselGroup.rotation.y;
      const sin = Math.sin(h);
      const cos = Math.cos(h);
      // Stand near bow deck / wheelhouse at local offset (-2.5, 0, -2.5) relative to ship origin (58, -0.5, -18)
      outNikita.set(_shipWorld.x - cos * 3.4 - sin * 2.2, -0.5, _shipWorld.z + sin * 3.4 - cos * 2.2);
      outNastya.set(_shipWorld.x - cos * 3.4 + sin * 0.8, -0.5, _shipWorld.z + sin * 3.4 + cos * 0.8);
      return h;
    },
    isNearSnowmobile: (pos: THREE.Vector3) => {
      return Math.hypot(pos.x - smState.x, pos.z - smState.z) < 3.6 && Math.abs(pos.y - smState.y) < 1.8;
    },
    getSnowmobileState: () => smState,
    updateSnowmobile: (dt: number, forward: number, strafe: number, riding: boolean) => {
      if (riding) {
        const accel = forward > 0 ? 18.0 : forward < 0 ? -10.0 : 0;
        if (accel !== 0) {
          smState.speed += accel * dt;
        } else {
          smState.speed = THREE.MathUtils.damp(smState.speed, 0, 3.2, dt);
        }
        smState.speed = THREE.MathUtils.clamp(smState.speed, -6.0, 14.5);
        if (Math.abs(smState.speed) > 0.35) {
          const turnDir = smState.speed >= 0 ? -1 : 1;
          smState.yaw += strafe * turnDir * 2.1 * dt;
        }
        const fx = -Math.sin(smState.yaw);
        const fz = -Math.cos(smState.yaw);
        smState.x = THREE.MathUtils.clamp(smState.x + fx * smState.speed * dt, 37.2, 145.6);
        smState.z = THREE.MathUtils.clamp(smState.z + fz * smState.speed * dt, -238.0, 245.0);
      } else {
        smState.speed = THREE.MathUtils.damp(smState.speed, 0, 4.0, dt);
      }
      smGrp.position.set(smState.x, smState.y, smState.z);
      smGrp.rotation.y = smState.yaw;
    },
    isNearFireworks: (pos: THREE.Vector3) => {
      if (pos.y > 2.2) return false;
      for (let i = 0; i < fireworkCrates.length; i++) {
        const [fx, , fz] = fireworkCrates[i];
        if (Math.hypot(pos.x - fx, pos.z - fz) < 4.0) return true;
      }
      return false;
    },
    launchFireworkAtNearest: (pos: THREE.Vector3) => {
      for (let i = 0; i < fireworkCrates.length; i++) {
        const [fx, fy, fz] = fireworkCrates[i];
        if (Math.hypot(pos.x - fx, pos.z - fz) < 4.5) {
          spawnFireworkRocket(fx, fy, fz, Math.floor(Math.random() * fwColors.length));
          spawnFireworkRocket(fx + 0.5, fy, fz - 0.3, Math.floor(Math.random() * fwColors.length));
          return true;
        }
      }
      return false;
    },
    getNearestSnowmanSpot: (pos: THREE.Vector3) => {
      if (pos.y > 2.0) return null;
      for (let i = 0; i < snowmen.length; i++) {
        if (Math.hypot(pos.x - snowmen[i].x, pos.z - snowmen[i].z) < 3.6) return i;
      }
      return null;
    },
    getSnowmanStage: (idx: number) => snowmen[idx % snowmen.length].stage,
    advanceSnowman: (idx: number) => {
      const sm = snowmen[idx % snowmen.length];
      sm.stage = sm.stage >= 4 ? 1 : sm.stage + 1;
      sm.baseBall.visible = sm.stage >= 1;
      sm.midBall.visible = sm.stage >= 2;
      sm.headGrp.visible = sm.stage >= 3;
      sm.decorGrp.visible = sm.stage >= 4;
      return sm.stage;
    },
    getNearestBench: (pos: THREE.Vector3) => {
      let best: BenchSpot | null = null;
      let bestDist = 2.6;
      for (let i = 0; i < benchSpots.length; i++) {
        const b = benchSpots[i];
        if (Math.abs(pos.y - b.y) > 1.8) continue;
        const d = Math.hypot(pos.x - b.x, pos.z - b.z);
        if (d < bestDist) {
          bestDist = d;
          best = b;
        }
      }
      return best;
    },
    update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => {
      // 1) Update City Buses
      for (let i = 0; i < buses.length; i++) {
        const b = buses[i];
        if (b.pauseTimer > 0) {
          b.pauseTimer -= dt;
        } else {
          const speed = 7.4;
          b.segDist += speed * dt;
          while (b.segDist >= busSegLens[b.segIdx]) {
            b.segDist -= busSegLens[b.segIdx];
            b.segIdx = (b.segIdx + 1) % busLoop.length;
            b.lastStopZ = null;
          }
          const [ax, az] = busLoop[b.segIdx];
          const [bx, bz] = busLoop[(b.segIdx + 1) % busLoop.length];
          const len = busSegLens[b.segIdx];
          b.x = ax + ((bx - ax) / len) * b.segDist;
          b.z = az + ((bz - az) / len) * b.segDist;
          b.heading = Math.atan2(-(bx - ax), -(bz - az));
          // Check bus stops pause
          for (let s = 0; s < stopZPoints.length; s++) {
            const sz = stopZPoints[s];
            if (b.lastStopZ !== sz && Math.abs(b.z - sz) < 0.75) {
              b.lastStopZ = sz;
              b.pauseTimer = 3.2;
              break;
            }
          }
        }
        b.group.position.set(b.x, 0, b.z);
        b.group.rotation.y = b.heading;
        const bDistSq = (b.x - playerPos.x) ** 2 + (b.z - playerPos.z) ** 2;
        b.group.visible = bDistSq < 150 * 150;
        if (b.group.visible && b.pauseTimer <= 0) {
          const spin = (7.4 / 0.42) * dt;
          for (let w = 0; w < b.wheels.length; w++) {
            b.wheels[w].rotation.x -= spin;
          }
        }
      }

      // 2) Update Holiday Tram & Spin All 8 Bogie Wheels
      if (tramPause > 0) {
        tramPause -= dt;
      } else {
        tramZ += tramDir * 5.8 * dt;
        const spin = (5.8 / 0.32) * dt;
        for (let w = 0; w < tramWheels.length; w++) {
          tramWheels[w].rotation.x += spin;
        }
        if (tramZ >= 282) {
          tramZ = 282;
          tramDir = -1;
          tramPause = 2.6;
          tramLastStop = null;
        } else if (tramZ <= 28) {
          tramZ = 28;
          tramDir = 1;
          tramPause = 2.6;
          tramLastStop = null;
        } else {
          for (let s = 0; s < tramStopsZ.length; s++) {
            const sz = tramStopsZ[s];
            if (tramLastStop !== sz && Math.abs(tramZ - sz) < 0.55) {
              tramLastStop = sz;
              tramPause = 3.0;
              break;
            }
          }
        }
      }
      tramGrp.position.set(-2.0, 0, tramZ);
      tramGrp.rotation.y = tramDir > 0 ? Math.PI : 0;

      // 3) Cruise Ship "Каштан" Sailing Animation (around pivot at (58, -0.5, -18))
      if (shipSailing) {
        shipVoyageTimer += dt;
        if (shipVoyageTimer >= CRUISE_DURATION) {
          shipSailing = false;
          shipVoyageTimer = 0;
          shipVesselGroup.position.set(0, 0, 0);
          shipVesselGroup.rotation.y = 0;
          _shipWorld.set(58.0, -0.5, -18.0);
        } else {
          const t = shipVoyageTimer / CRUISE_DURATION;
          const h = evaluateShipOffset(t, _shipOffset);
          shipVesselGroup.position.copy(_shipOffset);
          shipVesselGroup.rotation.y = h;
          _shipWorld.set(58.0 + _shipOffset.x, -0.5, -18.0 + _shipOffset.z);
        }
      } else {
        shipVesselGroup.position.y = Math.sin(timeSec * 1.4) * 0.04;
      }

      // 4) Fireworks Particle Update
      let anyActiveFw = false;
      for (let i = 0; i < MAX_FW_SHELLS; i++) {
        const sh = shells[i];
        const baseIdx = i * PARTICLES_PER_BURST;
        if (!sh.active) {
          for (let k = 0; k < PARTICLES_PER_BURST; k++) {
            fwDummy.position.set(0, -100, 0);
            fwDummy.scale.setScalar(0.001);
            fwDummy.updateMatrix();
            sparkInst.setMatrixAt(baseIdx + k, fwDummy.matrix);
          }
          continue;
        }
        anyActiveFw = true;
        sh.age += dt;
        if (sh.phase === 'ascend') {
          sh.y += sh.vy * dt;
          sh.vy -= 9.5 * dt;
          for (let k = 0; k < PARTICLES_PER_BURST; k++) {
            fwDummy.position.set(sh.x, sh.y - k * 0.05, sh.z);
            fwDummy.scale.setScalar(k === 0 ? 1.2 : 0.25);
            fwDummy.updateMatrix();
            sparkInst.setMatrixAt(baseIdx + k, fwDummy.matrix);
            fwColorObj.setHex(sh.colorHex);
            sparkInst.setColorAt(baseIdx + k, fwColorObj);
          }
          if (sh.vy <= 2.2 || sh.age >= 1.2) {
            sh.phase = 'burst';
            sh.age = 0;
            for (let k = 0; k < PARTICLES_PER_BURST; k++) {
              sh.sparksPos[k].set(sh.x, sh.y, sh.z);
              const phi = Math.acos(1 - (2 * (k + 0.5)) / PARTICLES_PER_BURST);
              const theta = Math.PI * (1 + Math.sqrt(5)) * k;
              const spd = 8.5 + (k % 4) * 2.2;
              sh.sparksVel[k].set(
                Math.sin(phi) * Math.cos(theta) * spd,
                Math.cos(phi) * spd + 2.0,
                Math.sin(phi) * Math.sin(theta) * spd,
              );
            }
          }
        } else {
          const fade = Math.max(0, 1 - sh.age / 1.8);
          for (let k = 0; k < PARTICLES_PER_BURST; k++) {
            sh.sparksVel[k].y -= 6.5 * dt;
            sh.sparksVel[k].multiplyScalar(1 - 0.85 * dt);
            sh.sparksPos[k].addScaledVector(sh.sparksVel[k], dt);
            fwDummy.position.copy(sh.sparksPos[k]);
            fwDummy.scale.setScalar(Math.max(0.01, fade * 1.15));
            fwDummy.updateMatrix();
            sparkInst.setMatrixAt(baseIdx + k, fwDummy.matrix);
            fwColorObj.setHex(k % 3 === 0 ? 0xffffff : sh.colorHex);
            sparkInst.setColorAt(baseIdx + k, fwColorObj);
          }
          if (sh.age >= 1.8) {
            sh.active = false;
          }
        }
      }
      if (anyActiveFw) {
        sparkInst.instanceMatrix.needsUpdate = true;
        if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
