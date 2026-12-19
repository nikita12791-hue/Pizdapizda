import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { groundHeightAt, type BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';

export interface KyivAerialAndNewDistrictsRig {
  // Helicopter & Helipad
  isNearHeli: (pos: THREE.Vector3) => boolean;
  getHeliPosition: () => THREE.Vector3;
  getHeliYaw: () => number;
  getHeliSpeedKmh: () => number;
  setHeliPassengerVisible: (visible: boolean) => void;
  updateHeliFlight: (
    dt: number,
    flying: boolean,
    forwardInput: number,
    yawDeltaInput: number,
    ascendInput: number,
    blizzard?: boolean,
  ) => void;

  // 3 New Connected Metro Stations
  isNearVdngMetroTrain: (pos: THREE.Vector3) => boolean;
  setVdngTrainOffset: (offsetZ: number) => void;
  isNearVdngIceRink: (pos: THREE.Vector3) => boolean;
  isNearVokzalnaMetroTrain: (pos: THREE.Vector3) => boolean;
  setVokzalnaTrainOffset: (offsetZ: number) => void;
  isNearIntercityBoard: (pos: THREE.Vector3) => boolean;
  getIntercityTrainZ: () => number;
  isNearZooMetroTrain: (pos: THREE.Vector3) => boolean;
  setZooTrainOffset: (offsetZ: number) => void;

  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

export function buildKyivAerialAndNewDistricts(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
  colliders: BoxCollider[],
  shopZones: ShopZone[],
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
): KyivAerialAndNewDistrictsRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivAerialAndNewDistricts';

  const makeSignMat = (tex: THREE.CanvasTexture, emissiveIntensity = 0.85) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity,
        roughness: 0.45,
      }),
    );

  const plazaMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const roadMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltSnow,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.88,
      metalness: 0.05,
    }),
  );
  const snowMat = mats.snowMat;
  const darkIronMat = mats.darkIronMat;
  const creamMat = mats.creamStoneMat;
  const goldMat = mats.goldMat;
  const warmGlassMat = mats.warmGlassMat;
  const clearGlassMat = mats.clearGlassMat;
  const metroBlueMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0x2563eb, roughness: 0.34, metalness: 0.28 }),
  );
  const metroRedMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xb91c1c, roughness: 0.38, metalness: 0.26 }),
  );
  const metroSilverMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xe2e8f0, roughness: 0.28, metalness: 0.48 }),
  );
  const brickTerracottaMat = track(
    new THREE.MeshStandardMaterial({ map: textures.terracottaBrick, color: 0xc26d4a, roughness: 0.82 }),
  );
  const zooGreenMat = track(
    new THREE.MeshStandardMaterial({ map: textures.baroqueTurquoisePlaster, color: 0x10b981, roughness: 0.7 }),
  );
  const graniteMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.8, metalness: 0.08 }),
  );
  const facadeCreamMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCream, roughness: 0.72, metalness: 0.06 }),
  );
  const facadeBrickMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeBrick, roughness: 0.78, metalness: 0.05 }),
  );
  const parkTurfMat = track(
    new THREE.MeshStandardMaterial({ map: textures.winterParkTurf, roughness: 0.88, metalness: 0.02 }),
  );
  const ballastMat = track(
    new THREE.MeshStandardMaterial({ map: textures.ballastGravel, color: 0x94a3b8, roughness: 0.94, metalness: 0.04 }),
  );
  const woodSleeperMat = track(
    new THREE.MeshStandardMaterial({ map: textures.woodTimber, color: 0x7c5a44, roughness: 0.88 }),
  );
  const railSteelMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xcbd5e1, roughness: 0.26, metalness: 0.88 }),
  );
  const yellowSafetyMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));

  // =========================================================================
  // 1. HELIPAD & FLYABLE COMPOSITE 3D HELICOPTER «КИЇВ SKY» (x: 33.4..48, z: -86..-74)
  // =========================================================================
  const padGrp = new THREE.Group();
  const padBase = new THREE.Mesh(track(new THREE.BoxGeometry(14.8, 2.8, 12.4)), darkIronMat);
  padBase.position.set(40.7, -1.4, -80.0);
  padBase.receiveShadow = true;
  const padCircle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(5.2, 5.2, 0.14, 24)),
    roadMat,
  );
  padCircle.position.set(41.8, 0.07, -80.0);
  padCircle.receiveShadow = true;

  const yellowPaintMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, emissive: 0x713f12, emissiveIntensity: 0.4 }));
  const padRing = new THREE.Mesh(track(new THREE.RingGeometry(4.3, 4.7, 24)), yellowPaintMat);
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(41.8, 0.15, -80.0);
  const hBarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.04, 3.2)), yellowPaintMat);
  hBarL.position.set(40.8, 0.15, -80.0);
  const hBarR = hBarL.clone();
  hBarR.position.x = 42.8;
  const hCross = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.04, 0.45)), yellowPaintMat);
  hCross.position.set(41.8, 0.15, -80.0);

  const heliSignPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 3.0, 0.2)), darkIronMat);
  heliSignPost.position.set(34.6, 1.5, -74.8);
  const heliSignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.9, 0.16)), makeSignMat(textures.helipadSign, 0.95));
  heliSignBoard.position.set(34.6, 2.9, -74.8);
  heliSignBoard.rotation.y = Math.PI * 0.25;

  const beaconMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.8 }));
  const beaconGeo = track(new THREE.SphereGeometry(0.16, 8, 6));
  [
    [36.8, -84.6],
    [46.8, -84.6],
    [36.8, -75.4],
    [46.8, -75.4],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(beaconGeo, beaconMat);
    b.position.set(bx, 0.2, bz);
    padGrp.add(b);
  });

  padGrp.add(padBase, padCircle, padRing, hBarL, hBarR, hCross, heliSignPost, heliSignBoard);
  root.add(padGrp);
  registerLight(41.8, 4.5, -80.0, 0xfef08a, 1.6, 22, 1.4, 0.6);

  // Composite 3D Helicopter («Київ Sky»): Fuselage + Glass Cockpit + Skids + Tail Boom + Rotors
  const heliGroup = new THREE.Group();
  const heliBodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 0.9,
    }),
  );
  const heliStripeMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.4 }));
  const heliRotorMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 }));

  // Fuselage hull
  const hHull = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 1.35, 3.6)), heliBodyMat);
  hHull.position.set(0, 1.15, 0.1);
  hHull.castShadow = true;
  // Nose cockpit glass bubble
  const hCockpit = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 1.05, 1.45)), clearGlassMat);
  hCockpit.position.set(0, 1.12, -1.75);
  const hStripe = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.24, 3.7)), heliStripeMat);
  hStripe.position.set(0, 0.92, 0.1);
  // Tail boom + fin
  const hBoom = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.48, 3.4)), heliBodyMat);
  hBoom.position.set(0, 1.35, 3.3);
  const hFin = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.25, 0.8)), heliStripeMat);
  hFin.position.set(0, 1.85, 4.7);
  // Twin landing skids
  [-0.85, 0.85].forEach((sx) => {
    const skid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 8)), darkIronMat);
    skid.rotation.x = Math.PI * 0.5;
    skid.position.set(sx, 0.08, -0.1);
    const strutF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 6)), darkIronMat);
    strutF.position.set(sx * 0.85, 0.38, -0.8);
    const strutB = strutF.clone();
    strutB.position.z = 0.8;
    heliGroup.add(skid, strutF, strutB);
  });
  // Main Rotor Hub + 4 Blades
  const rotorPivot = new THREE.Group();
  rotorPivot.position.set(0, 2.08, 0.1);
  const rotorMast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.16, 0.35, 10)), heliRotorMat);
  const bladeGeo = track(new THREE.BoxGeometry(6.8, 0.04, 0.24));
  const bladeA = new THREE.Mesh(bladeGeo, heliRotorMat);
  bladeA.position.y = 0.16;
  const bladeB = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.04, 6.8)), heliRotorMat);
  bladeB.position.y = 0.16;
  rotorPivot.add(rotorMast, bladeA, bladeB);
  // Tail Rotor
  const tailRotorPivot = new THREE.Group();
  tailRotorPivot.position.set(0.22, 1.85, 4.75);
  const tBladeA = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.15, 0.12)), heliRotorMat);
  const tBladeB = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.12, 1.15)), heliRotorMat);
  tailRotorPivot.add(tBladeA, tBladeB);
  // Helicopter Nastya passenger inside cabin
  const heliNastya = createNpcPerson({
    coatColor: 0xf1e8dc,
    scarfColor: 0xbe123c,
    hatColor: -1,
    hairColor: 0x6b1426,
    seated: true,
    yaw: 0,
  });
  heliNastya.group.position.set(0.42, 0.65, -0.75);
  heliNastya.group.scale.setScalar(0.75);
  heliNastya.group.visible = false;
  disposables.push(heliNastya);

  // Belly Searchlight
  const heliSpotMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const heliSpot = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 6)), heliSpotMat);
  heliSpot.position.set(0, 0.48, -1.5);

  const heliPos = new THREE.Vector3(41.8, 0.14, -80.0);
  let heliYaw = -Math.PI * 0.5;
  let heliVelForward = 0;
  let heliVelVertical = 0;
  let heliRotorSpeed = 2.2;
  heliGroup.add(hHull, hCockpit, hStripe, hBoom, hFin, rotorPivot, tailRotorPivot, heliNastya.group, heliSpot);
  heliGroup.position.copy(heliPos);
  heliGroup.rotation.y = heliYaw;
  root.add(heliGroup);

  // =========================================================================
  // HELPER: Elevated Metro Station Platform + Stairs + Docked 3-Car Train
  // =========================================================================
  function buildNewMetroStation(opts: {
    trackX: number;
    zCenter: number;
    signTex: THREE.CanvasTexture;
    lineMat: THREE.Material;
    stationName: string;
    side?: 'east' | 'west';
  }): { trainGroup: THREE.Group; doors: THREE.Mesh[] } {
    const dir = opts.side === 'west' ? -1 : 1;
    const platX = opts.trackX + dir * 5.0;
    const stGrp = new THREE.Group();

    // Marble/cobble platform deck with granite substructure piers and yellow tactile safety border
    const platDeck = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.55, 16.5)), mats.marbleFloorMat);
    platDeck.position.set(platX, 4.22, opts.zCenter);
    platDeck.receiveShadow = true;
    const platSkirt = new THREE.Mesh(track(new THREE.BoxGeometry(5.72, 0.45, 16.6)), graniteMat);
    platSkirt.position.set(platX, 3.85, opts.zCenter);
    const safetyEdge = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.04, 16.4)), yellowSafetyMat);
    safetyEdge.position.set(platX - dir * 2.6, 4.51, opts.zCenter);

    [-6.6, 0, 6.6].forEach((dz) => {
      const pier = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 3.8, 1.1)), graniteMat);
      pier.position.set(platX, 1.9, opts.zCenter + dz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      stGrp.add(pier);
    });

    // Canopy roof with textured trim & frosted glass back windscreen panels
    const canopyRoof = new THREE.Mesh(track(new THREE.BoxGeometry(5.9, 0.28, 16.2)), opts.lineMat);
    canopyRoof.position.set(platX, 7.6, opts.zCenter);
    const canopyFascia = new THREE.Mesh(track(new THREE.BoxGeometry(6.05, 0.24, 16.35)), facadeCreamMat);
    canopyFascia.position.set(platX, 7.36, opts.zCenter);
    const canopySnow = new THREE.Mesh(track(new THREE.BoxGeometry(5.7, 0.14, 15.8)), snowMat);
    canopySnow.position.set(platX, 7.81, opts.zCenter);

    [-6.2, 0, 6.2].forEach((dz) => {
      [-2.3, 2.3].forEach((dx) => {
        const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 3.1, 10)), facadeCreamMat);
        col.position.set(platX + dx, 6.0, opts.zCenter + dz);
        stGrp.add(col);
      });
    });

    // Frosted glass windscreen bays on north & south flanks of the platform (leaving stairs clear at center)
    [-5.0, 5.0].forEach((dz) => {
      const windScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.65, 5.2)), clearGlassMat);
      windScreen.position.set(platX + dir * 2.65, 5.38, opts.zCenter + dz);
      const lowWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.9, 5.4)), graniteMat);
      lowWall.position.set(platX + dir * 2.65, 4.95, opts.zCenter + dz);
      const bench = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.45, 2.6)), mats.warmWoodMat);
      bench.position.set(platX + dir * 2.05, 4.72, opts.zCenter + dz);
      stGrp.add(windScreen, lowWall, bench);
    });

    // Double-sided station nameboard visible from both plaza and platform
    const signBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 1.25, 8.2)), makeSignMat(opts.signTex, 0.95));
    signBoard.position.set(platX + dir * 2.8, 7.05, opts.zCenter);
    const innerSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.0, 7.2)), makeSignMat(opts.signTex, 0.85));
    innerSign.position.set(platX - dir * 2.65, 6.95, opts.zCenter);
    stGrp.add(platDeck, platSkirt, safetyEdge, canopyRoof, canopyFascia, canopySnow, signBoard, innerSign);

    // Textured granite & stone staircase descending toward plaza/street (y: 4.5 -> 0)
    const stepCount = 14;
    for (let i = 0; i < stepCount; i++) {
      const t = (i + 0.5) / stepCount;
      const sx = platX + dir * (2.8 + t * 6.0);
      const sy = (1 - t) * 4.5;
      const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, sy, 3.8)), graniteMat);
      step.position.set(sx, sy * 0.5, opts.zCenter);
      step.receiveShadow = true;
      const tread = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.08, 3.84)), mats.marbleFloorMat);
      tread.position.set(sx, sy + 0.02, opts.zCenter);
      stGrp.add(step, tread);
    }

    // Side stair balustrades & warm handrail posts
    [-2.05, 2.05].forEach((dz) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.9, 0.22)), graniteMat);
      rail.position.set(platX + dir * 5.8, 2.45, opts.zCenter + dz);
      rail.rotation.z = dir * -0.64;
      stGrp.add(rail);
    });

    // Ground Vestibule Pavilion Arch & Metro Entrance Frame at stair bottom
    const archPillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 4.0, 0.65)), graniteMat);
    archPillarL.position.set(platX + dir * 9.2, 2.0, opts.zCenter - 2.2);
    const archPillarR = archPillarL.clone();
    archPillarR.position.z = opts.zCenter + 2.2;
    const archCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.35, 5.8)), opts.lineMat);
    archCanopy.position.set(platX + dir * 9.2, 4.05, opts.zCenter);
    const archTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 1.15, 5.4)), makeSignMat(opts.signTex, 0.95));
    archTop.position.set(platX + dir * 9.2, 4.65, opts.zCenter);
    const mGlowMat = track(
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4 }),
    );
    const mBeaconL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.8, 0.28)), mGlowMat);
    mBeaconL.position.set(platX + dir * 9.2, 4.4, opts.zCenter - 2.2);
    const mBeaconR = mBeaconL.clone();
    mBeaconR.position.z = opts.zCenter + 2.2;
    stGrp.add(archPillarL, archPillarR, archCanopy, archTop, mBeaconL, mBeaconR);

    // Docked 3-Car Metro Train
    const trainGroup = new THREE.Group();
    const doors: THREE.Mesh[] = [];
    for (let c = -1; c <= 1; c++) {
      const car = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 2.65, 5.7)), metroBlueMat);
      car.position.set(0, 1.5, c * 6.0);
      const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.2, 5.72)), goldMat);
      stripe.position.set(0, 1.25, c * 6.0);
      const win = new THREE.Mesh(track(new THREE.BoxGeometry(2.58, 0.85, 5.1)), warmGlassMat);
      win.position.set(0, 2.0, c * 6.0);
      const d1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.9, 1.1)), metroSilverMat);
      d1.position.set(dir * 1.28, 1.25, c * 6.0 - 1.4);
      const d2 = d1.clone();
      d2.position.z = c * 6.0 + 1.4;
      doors.push(d1, d2);
      trainGroup.add(car, stripe, win, d1, d2);
    }
    trainGroup.position.set(opts.trackX, 4.5, opts.zCenter);
    stGrp.add(trainGroup);
    registerLight(platX, 7.1, opts.zCenter, 0xffe4b5, 1.8, 22, 1.4, 0.8);

    root.add(stGrp);
    return { trainGroup, doors };
  }

  // =========================================================================
  // 2. DISTRICT A: ВДНГ «ЗИМОВА КРАЇНА» & МЕТРО «ВДНГ (ВИСТАВКОВИЙ ЦЕНТР)»
  // =========================================================================
  const vdngGrp = new THREE.Group();
  // Spacious Festive VDNG Winter Country Plaza (x: -224..-134, z: -390..-316) + East Avenue (-142..-40)
  const vdngGround = new THREE.Mesh(track(new THREE.BoxGeometry(90, 1.0, 74)), plazaMat);
  vdngGround.position.set(-179, -0.5, -353);
  vdngGround.receiveShadow = true;
  const vdngRoad = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.09, 14)), roadMat);
  vdngRoad.position.set(-86, 0.0, -345); // top y = 0.045, starts east of vdngGround (x=-132)
  vdngRoad.receiveShadow = true;

  // Grand Welcome Entrance Arch «ВДНГ · ЗИМОВА КРАЇНА» at x = -148, z = -345
  const vGateL = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 5.4, 1.1)), creamMat);
  vGateL.position.set(-148, 2.7, -350.5);
  const vGateR = vGateL.clone();
  vGateR.position.z = -339.5;
  const vGateBeam = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 1.2, 12.6)), goldMat);
  vGateBeam.position.set(-148, 5.9, -345);
  const vGateBanner = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 1.45, 10.6)), makeSignMat(textures.vdngSign, 0.95));
  vGateBanner.position.set(-148, 6.2, -345);
  vdngGrp.add(vdngGround, vdngRoad, vGateL, vGateR, vGateBeam, vGateBanner);
  colliders.push(
    { minX: -148.8, maxX: -147.2, minZ: -351.2, maxZ: -349.8, minY: 0, maxY: 6 },
    { minX: -148.8, maxX: -147.2, minZ: -340.2, maxZ: -338.8, minY: 0, maxY: 6 },
  );

  // Pavilion №1 Central Colonnade & Golden Spire (shifted west to x = -206, plenty of room from Metro!)
  const pavBase = new THREE.Mesh(track(new THREE.BoxGeometry(18, 9.0, 16)), creamMat);
  pavBase.position.set(-206, 4.5, -356);
  pavBase.castShadow = true;
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 8.5, 10)), creamMat);
    col.position.set(-196.6, 4.25, -356 + i * 2.2);
    vdngGrp.add(col);
  }
  const pavRoof = new THREE.Mesh(track(new THREE.BoxGeometry(19, 0.85, 17)), goldMat);
  pavRoof.position.set(-206, 9.3, -356);
  const pavRotunda = new THREE.Mesh(track(new THREE.CylinderGeometry(4.3, 4.7, 4.4, 16)), creamMat);
  pavRotunda.position.set(-206, 11.8, -356);
  const pavSpire = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 6.4, 12)), goldMat);
  pavSpire.position.set(-206, 16.8, -356);
  const vdngSignMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.9, 12.2)), makeSignMat(textures.vdngSign, 0.95));
  vdngSignMesh.position.set(-196.2, 10.1, -356);
  colliders.push({ minX: -215.5, maxX: -196.2, minZ: -364.5, maxZ: -347.5, minY: 0, maxY: 13 });
  vdngGrp.add(pavBase, pavRoof, pavRotunda, pavSpire, vdngSignMesh);

  // Grand Festive VDNG Christmas Tree at (-162, 0, -346) + Glowing Ornaments + Snowman + Brazier
  const vTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.54, 1.9, 8)), mats.trunkMat);
  vTrunk.position.set(-162, 0.95, -346);
  const vCone1 = new THREE.Mesh(track(new THREE.ConeGeometry(3.4, 4.8, 12)), mats.pineGreenMat);
  vCone1.position.set(-162, 3.9, -346);
  const vCone2 = new THREE.Mesh(track(new THREE.ConeGeometry(2.5, 4.0, 12)), mats.pineGreenMat);
  vCone2.position.set(-162, 6.6, -346);
  const vCone3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.55, 2.8, 12)), mats.pineGreenMat);
  vCone3.position.set(-162, 8.8, -346);
  const vStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.62, 0)), goldMat);
  vStar.position.set(-162, 10.6, -346);
  colliders.push({ minX: -164.4, maxX: -159.6, minZ: -348.4, maxZ: -343.6, minY: 0, maxY: 8 });
  vdngGrp.add(vTrunk, vCone1, vCone2, vCone3, vStar);

  // Festive ornaments circling the VDNG tree
  const ornGeo = track(new THREE.SphereGeometry(0.22, 8, 8));
  for (let o = 0; o < 12; o++) {
    const a = (o / 12) * Math.PI * 2;
    const tier = o % 3;
    const rad = tier === 0 ? 2.8 : tier === 1 ? 2.0 : 1.15;
    const oy = tier === 0 ? 2.8 : tier === 1 ? 5.5 : 7.9;
    const oMat = tier === 0 ? mats.ornamentRedMat : tier === 1 ? mats.ornamentGoldMat : mats.ornamentCyanMat;
    const orb = new THREE.Mesh(ornGeo, oMat);
    orb.position.set(-162 + Math.cos(a) * rad, oy, -346 + Math.sin(a) * rad);
    vdngGrp.add(orb);
  }

  // Cheerful Snowman near the Christmas Tree (-156.5, 0, -341.5)
  const smB1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.62, 12, 10)), snowMat);
  smB1.position.set(-156.5, 0.58, -341.5);
  const smB2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 12, 10)), snowMat);
  smB2.position.set(-156.5, 1.42, -341.5);
  const smB3 = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 12, 10)), snowMat);
  smB3.position.set(-156.5, 2.06, -341.5);
  const smHat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 10)), metroRedMat);
  smHat.position.set(-156.5, 2.48, -341.5);
  vdngGrp.add(smB1, smB2, smB3, smHat);

  // Glowing Fairy-Light Walkway Arches between Pavilion №1 & Christmas Tree
  const archGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
  );
  [-175, -183, -191].forEach((ax) => {
    const hoop = new THREE.Mesh(track(new THREE.TorusGeometry(3.4, 0.12, 8, 20, Math.PI)), archGlowMat);
    hoop.rotation.y = Math.PI * 0.5;
    hoop.position.set(ax, 0.8, -356);
    const pL = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.9, 0.25)), darkIronMat);
    pL.position.set(ax, 0.45, -359.4);
    const pR = pL.clone();
    pR.position.z = -352.6;
    vdngGrp.add(hoop, pL, pR);
  });

  // =========================================================================
  // GRAND SKATEABLE VDNG ICE RINK («КОВЗАНКА ВДНГ», x: -184..-164, z: -338..-322)
  // =========================================================================
  const vdngIceMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcffafe,
      emissive: 0x0891b2,
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
    }),
  );
  const vdngRinkDeck = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 0.12, 16.0)), vdngIceMat);
  vdngRinkDeck.position.set(-174, 0.04, -330);
  vdngRinkDeck.receiveShadow = true;
  vdngGrp.add(vdngRinkDeck);

  // Dasher boards with open south (-338) and east (-164) entry gaps
  const rinkRailN = new THREE.Mesh(track(new THREE.BoxGeometry(20.4, 0.85, 0.3)), mats.warmWoodMat);
  rinkRailN.position.set(-174, 0.42, -322.0);
  const rinkRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.85, 16.4)), mats.warmWoodMat);
  rinkRailW.position.set(-184.0, 0.42, -330);
  const rinkRailS1 = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.85, 0.3)), mats.warmWoodMat);
  rinkRailS1.position.set(-180.4, 0.42, -338.0);
  const rinkRailS2 = rinkRailS1.clone();
  rinkRailS2.position.x = -167.6;
  const rinkRailE1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.85, 5.2)), mats.warmWoodMat);
  rinkRailE1.position.set(-164.0, 0.42, -335.4);
  const rinkRailE2 = rinkRailE1.clone();
  rinkRailE2.position.z = -324.6;
  vdngGrp.add(rinkRailN, rinkRailW, rinkRailS1, rinkRailS2, rinkRailE1, rinkRailE2);

  // Corner Festive Lanterns around VDNG Ice Rink
  [
    [-184.2, -338.2],
    [-163.8, -338.2],
    [-184.2, -321.8],
    [-163.8, -321.8],
  ].forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 4.0, 8)), darkIronMat);
    pole.position.set(lx, 2.0, lz);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 10, 8)), mats.ornamentCyanMat);
    bulb.position.set(lx, 4.1, lz);
    vdngGrp.add(pole, bulb);
  });
  registerLight(-174, 6.0, -330, 0x67e8f9, 2.4, 30, 1.3, 1.2);

  // Skate Rental Chalet next to Rink (-187.5, 0, -330)
  const rentalBox = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 3.0, 5.4)), mats.warmWoodMat);
  rentalBox.position.set(-188.0, 1.5, -330);
  const rentalRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 1.6, 4)), snowMat);
  rentalRoof.rotation.y = Math.PI * 0.25;
  rentalRoof.position.set(-188.0, 3.8, -330);
  vdngGrp.add(rentalBox, rentalRoof);
  colliders.push({ minX: -190.2, maxX: -185.8, minZ: -333.0, maxZ: -327.0, minY: 0, maxY: 4.5 });

  // 3 Animated Ice Skaters gliding smoothly on the VDNG Rink
  const vdngSkaters = [
    createNpcPerson({ coatColor: 0x0284c7, scarfColor: 0xfef08a, hatColor: 0xf8fafc, hairColor: 0x7c2d12 }),
    createNpcPerson({ coatColor: 0xdb2777, scarfColor: 0xffffff, hatColor: 0xfde047, hairColor: 0x451a03 }),
    createNpcPerson({ coatColor: 0x059669, scarfColor: 0xf97316, hatColor: 0x0f172a, hairColor: 0x1c1917 }),
  ];
  vdngSkaters.forEach((sk) => {
    disposables.push(sk);
    vdngGrp.add(sk.group);
  });

  // =========================================================================
  // 4 COZY FESTIVE MARKET SHOPS («КРАМНИЧКИ ВДНГ») + SHOPKEEPERS + INTERACTIVE ZONES
  // =========================================================================
  const vdngShopSpecs = [
    {
      x: -156,
      z: -368,
      rotY: 0,
      roofMat: metroRedMat,
      coat: 0x991b1b,
      hat: 0xfacc15,
      shop: {
        shopId: 'vdng_winter_country',
        title: 'ВДНГ «Зимова країна» · Ярмарок',
        cashierName: 'Бариста Оленка',
        items: [
          { id: 'vdng_gluhwein', name: 'Імбирний глінтвейн з апельсином', price: 115, hpRestore: 28, kind: 'drink' as const },
          { id: 'vdng_strudel', name: 'Гарячий яблучний штрудель', price: 140, hpRestore: 42, kind: 'food' as const },
          { id: 'vdng_bear', name: 'Святковий ведмедик ВДНГ для Насті', price: 320, hpRestore: 0, kind: 'gift' as const, giftId: 'bear' as const },
        ],
      },
    },
    {
      x: -168,
      z: -368,
      rotY: 0,
      roofMat: zooGreenMat,
      coat: 0x065f46,
      hat: 0xfde047,
      shop: {
        shopId: 'vdng_gingerbread_house',
        title: 'Крамниця «Імбирні пряники та Какао»',
        cashierName: 'Пекар Тарас',
        items: [
          { id: 'vdng_cocoa', name: 'Гаряче какао з маршмелоу', price: 95, hpRestore: 26, kind: 'drink' as const },
          { id: 'vdng_ginger', name: 'Медовий різдвяний пряник', price: 85, hpRestore: 30, kind: 'food' as const },
          { id: 'vdng_cake', name: 'Порція «Київського торта»', price: 185, hpRestore: 55, kind: 'food' as const },
        ],
      },
    },
    {
      x: -180,
      z: -368,
      rotY: 0,
      roofMat: metroBlueMat,
      coat: 0x1e3a8a,
      hat: 0x38bdf8,
      shop: {
        shopId: 'vdng_souvenir_star',
        title: 'Сувенірна крамниця «Різдвяна зірка»',
        cashierName: 'Майстриня Соломія',
        items: [
          { id: 'vdng_scarf', name: 'Теплий кашеміровий шарф для Насті', price: 290, hpRestore: 0, kind: 'gift' as const, giftId: 'scarf' as const },
          { id: 'vdng_roses', name: 'Зимовий букет квітів для Насті', price: 360, hpRestore: 0, kind: 'gift' as const, giftId: 'roses' as const },
          { id: 'vdng_punch', name: 'Журавлиновий пунш з корицею', price: 105, hpRestore: 25, kind: 'drink' as const },
        ],
      },
    },
    {
      x: -162,
      z: -380,
      rotY: 0,
      roofMat: brickTerracottaMat,
      coat: 0x9a3412,
      hat: 0xfef3c7,
      shop: {
        shopId: 'vdng_waffle_chalet',
        title: 'Будиночок «Київські вафлі та Чай»',
        cashierName: 'Кондитер Дмитро',
        items: [
          { id: 'vdng_tea', name: 'Карпатський чай з липою та медом', price: 80, hpRestore: 24, kind: 'drink' as const },
          { id: 'vdng_waffle', name: 'Хрустка вафля з пломбіром і ягодами', price: 135, hpRestore: 40, kind: 'food' as const },
        ],
      },
    },
  ];

  vdngShopSpecs.forEach((sp) => {
    const chalet = new THREE.Group();
    chalet.position.set(sp.x, 0, sp.z);
    chalet.rotation.y = sp.rotY;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 3.3, 4.0)), mats.warmWoodMat);
    body.position.set(0, 1.65, 0);
    body.castShadow = true;
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.95, 0.85)), creamMat);
    counter.position.set(0, 0.5, 2.3);
    const awning = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.22, 1.4)), sp.roofMat);
    awning.position.set(0, 2.75, 2.45);
    awning.rotation.x = 0.26;
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(4.3, 1.75, 4)), sp.roofMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.set(0, 4.15, 0);
    const roofSnow = new THREE.Mesh(track(new THREE.ConeGeometry(4.38, 0.7, 4)), snowMat);
    roofSnow.rotation.y = Math.PI * 0.25;
    roofSnow.position.set(0, 4.72, 0);
    const lamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 6)), mats.lampBulbMat);
    lamp.position.set(0, 2.45, 2.55);
    const vendor = createNpcPerson({ coatColor: sp.coat, hatColor: sp.hat, hairColor: 0x451a03 });
    vendor.group.position.set(0, 0.08, 2.85);
    disposables.push(vendor);
    chalet.add(body, counter, awning, roof, roofSnow, lamp, vendor.group);
    vdngGrp.add(chalet);
    colliders.push({ minX: sp.x - 2.9, maxX: sp.x + 2.9, minZ: sp.z - 2.3, maxZ: sp.z + 2.5, minY: 0, maxY: 5 });

    shopZones.push({
      x: sp.x,
      y: 0,
      z: sp.z + 4.0,
      radius: 4.2,
      info: sp.shop,
    });
  });

  // Cozy Park Benches & 6 Animated Strolling Winter Visitors at VDNG
  [
    [-156, -354],
    [-168, -354],
    [-180, -354],
  ].forEach(([bx, bz]) => {
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.5, 0.65)), mats.warmWoodMat);
    bench.position.set(bx, 0.25, bz);
    vdngGrp.add(bench);
  });

  interface VdngWalker {
    npc: ReturnType<typeof createNpcPerson>;
    cx: number;
    cz: number;
    rx: number;
    rz: number;
    speed: number;
    phase: number;
  }
  const vdngWalkers: VdngWalker[] = [
    { npc: createNpcPerson({ coatColor: 0x1e40af, scarfColor: 0xfacc15, hatColor: 0xe2e8f0 }), cx: -158, cz: -350, rx: 6.5, rz: 4.5, speed: 0.42, phase: 0.0 },
    { npc: createNpcPerson({ coatColor: 0xbe123c, scarfColor: 0xffffff, hatColor: 0xfef3c7 }), cx: -168, cz: -358, rx: 8.0, rz: 3.5, speed: 0.36, phase: 1.7 },
    { npc: createNpcPerson({ coatColor: 0x0f766e, scarfColor: 0xf97316, hatColor: 0x1e293b }), cx: -182, cz: -352, rx: 5.5, rz: 5.0, speed: 0.45, phase: 3.1 },
    { npc: createNpcPerson({ coatColor: 0x6d28d9, scarfColor: 0x38bdf8, hatColor: 0xf8fafc }), cx: -150, cz: -346, rx: 4.0, rz: 6.5, speed: 0.38, phase: 4.4 },
    { npc: createNpcPerson({ coatColor: 0x334155, scarfColor: 0xef4444, hatColor: 0x94a3b8 }), cx: -172, cz: -374, rx: 10.0, rz: 2.5, speed: 0.34, phase: 2.3 },
    { npc: createNpcPerson({ coatColor: 0xb45309, scarfColor: 0xfde047, hatColor: 0x451a03 }), cx: -160, cz: -332, rx: 2.5, rz: 5.5, speed: 0.40, phase: 5.2 },
  ];
  vdngWalkers.forEach((w) => {
    disposables.push(w.npc);
    vdngGrp.add(w.npc.group);
  });

  // Perimeter Festive Snowy Pines along VDNG edges
  [
    [-194, -330],
    [-194, -376],
    [-144, -376],
    [-144, -322],
    [-218, -334],
    [-218, -376],
  ].forEach(([px, pz]) => {
    const tr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 1.8, 6)), mats.trunkMat);
    tr.position.set(px, 0.9, pz);
    const cn = new THREE.Mesh(track(new THREE.ConeGeometry(1.5, 4.2, 8)), mats.pineGreenMat);
    cn.position.set(px, 3.4, pz);
    const sn = new THREE.Mesh(track(new THREE.ConeGeometry(1.3, 1.6, 8)), snowMat);
    sn.position.set(px, 4.8, pz);
    vdngGrp.add(tr, cn, sn);
  });

  root.add(vdngGrp);
  registerLight(-162, 9.0, -346, 0xfde68a, 2.5, 38, 1.25, 1.2);
  registerLight(-168, 5.5, -364, 0xfed7aa, 2.0, 32, 1.3, 1.0);

  const vdngMetro = buildNewMetroStation({
    trackX: -124.0,
    zCenter: -326.0,
    signTex: textures.vdngMetroSign,
    lineMat: metroBlueMat,
    stationName: 'Виставковий центр (ВДНГ)',
    side: 'west',
  });

  // =========================================================================
  // 3. DISTRICT B: ЦЕНТРАЛЬНИЙ ЖД ВОКЗАЛ «КИЇВ-ПАСАЖИРСЬКИЙ» + МЕТРО «ВОКЗАЛЬНА»
  // =========================================================================
  const vokGrp = new THREE.Group();
  const vokGround = new THREE.Mesh(track(new THREE.BoxGeometry(88, 1.0, 82)), plazaMat);
  vokGround.position.set(-228, -0.5, -175);
  vokGround.receiveShadow = true;
  const vokRoad = new THREE.Mesh(track(new THREE.BoxGeometry(144, 0.09, 13)), roadMat);
  vokRoad.position.set(-112, 0.0, -175); // top y = 0.045, starts east of vokGround (x=-184)
  vokRoad.receiveShadow = true;

  // Textured Monumental Walkable Terminal Building (x: -252..-235.5, z: -196..-154)
  // Interior Floor + Vaulted Glass Skylight Roof + Clock Tower + East/West Open Portals
  const termFloor = new THREE.Mesh(track(new THREE.BoxGeometry(16.6, 0.16, 42.2)), mats.marbleFloorMat);
  termFloor.position.set(-243.75, 0.04, -175);
  termFloor.receiveShadow = true;

  // North & South Wing Halls (textured cream facade + granite plinth + warm windows)
  [-188.6, -161.4].forEach((wz) => {
    const wingWallE = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 10.5, 14.8)), facadeCreamMat);
    wingWallE.position.set(-235.8, 5.25, wz);
    wingWallE.castShadow = true;
    const wingWallW = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 10.5, 14.8)), facadeCreamMat);
    wingWallW.position.set(-251.7, 5.25, wz);
    wingWallW.castShadow = true;
    const plinthE = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 1.6, 15.0)), graniteMat);
    plinthE.position.set(-235.8, 0.8, wz);
    const plinthW = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 1.6, 15.0)), graniteMat);
    plinthW.position.set(-251.7, 0.8, wz);
    const winE = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 4.2, 8.6)), warmGlassMat);
    winE.position.set(-235.8, 5.4, wz);
    const winW = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 4.2, 8.6)), warmGlassMat);
    winW.position.set(-251.7, 5.4, wz);
    const endWall = new THREE.Mesh(track(new THREE.BoxGeometry(16.6, 10.5, 1.1)), facadeCreamMat);
    endWall.position.set(-243.75, 5.25, wz < -175 ? -195.8 : -154.2);
    const wingRoof = new THREE.Mesh(track(new THREE.BoxGeometry(17.2, 0.7, 15.4)), graniteMat);
    wingRoof.position.set(-243.75, 10.85, wz);
    const wingSnow = new THREE.Mesh(track(new THREE.BoxGeometry(17.0, 0.22, 15.2)), snowMat);
    wingSnow.position.set(-243.75, 11.3, wz);
    vokGrp.add(wingWallE, wingWallW, plinthE, plinthW, winE, winW, endWall, wingRoof, wingSnow);
  });

  // Central Atrium Header Over Open East City Entrance & West Platform Exit (z: -181.2..-168.8 open 5.6m tall!)
  [-235.8, -251.7].forEach((px) => {
    const headerWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 5.2, 13.0)), facadeCreamMat);
    headerWall.position.set(px, 8.2, -175);
    const archGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.28, 3.6, 10.4)), warmGlassMat);
    archGlass.position.set(px, 7.8, -175);
    // Classical entrance flanking columns
    [-5.8, -3.2, 3.2, 5.8].forEach((cz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 6.2, 10)), graniteMat);
      col.position.set(px + (px > -244 ? 0.85 : -0.85), 3.1, -175 + cz);
      vokGrp.add(col);
    });
    vokGrp.add(headerWall, archGlass);
  });

  // Vaulted Glass Skylight Arch Roof & Neoclassical Clock Tower
  const termArch = new THREE.Mesh(
    track(new THREE.CylinderGeometry(8.3, 8.3, 14.5, 16, 1, false, 0, Math.PI)),
    clearGlassMat,
  );
  termArch.rotation.z = Math.PI * 0.5;
  termArch.rotation.y = Math.PI * 0.5;
  termArch.position.set(-243.75, 10.5, -175);
  const clockTower = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 10.5, 5.2)), facadeCreamMat);
  clockTower.position.set(-243.75, 16.0, -175);
  const spireTop = new THREE.Mesh(track(new THREE.ConeGeometry(2.6, 4.5, 4)), zooGreenMat);
  spireTop.rotation.y = Math.PI * 0.25;
  spireTop.position.set(-243.75, 23.4, -175);
  const clockDial = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.45, 1.45, 0.3, 16)),
    makeSignMat(textures.vokzalSign, 0.92),
  );
  clockDial.rotation.z = Math.PI * 0.5;
  clockDial.position.set(-241.2, 18.2, -175);
  const vokSignBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 1.7, 13.4)),
    makeSignMat(textures.vokzalSign, 0.95),
  );
  vokSignBoard.position.set(-234.9, 6.6, -175);
  const vokSignWest = vokSignBoard.clone();
  vokSignWest.position.x = -252.6;
  vokGrp.add(termFloor, termArch, clockTower, spireTop, clockDial, vokSignBoard, vokSignWest);

  // Inside Terminal Concourse: Ticket Office Counter, Departure Board, Benches, Christmas Tree & Chandeliers
  const ticketBooth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 2.8, 6.2)), graniteMat);
  ticketBooth.position.set(-240.0, 1.4, -187.5);
  const ticketTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.85, 6.4)), makeSignMat(textures.vokzalSign, 0.9));
  ticketTop.position.set(-240.0, 3.2, -187.5);
  const boardPanel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.3, 2.1, 7.2)),
    makeSignMat(textures.vokzalSign, 0.95),
  );
  boardPanel.position.set(-243.8, 5.2, -162.5);
  const indoorTreeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 8)), mats.trunkMat);
  indoorTreeTrunk.position.set(-244.0, 0.6, -184.5);
  const indoorTreeCone = new THREE.Mesh(track(new THREE.ConeGeometry(1.9, 4.4, 10)), mats.pineGreenMat);
  indoorTreeCone.position.set(-244.0, 3.2, -184.5);
  const indoorStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.32, 0)), goldMat);
  indoorStar.position.set(-244.0, 5.6, -184.5);
  [-184.0, -178.0, -172.0, -166.0].forEach((bz) => {
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.52, 3.6)), mats.warmWoodMat);
    bench.position.set(-247.2, 0.26, bz);
    vokGrp.add(bench);
  });
  // Luggage trolley inside waiting hall
  const lugBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.18, 0.85)), darkIronMat);
  lugBase.position.set(-239.0, 0.18, -172.0);
  const lugBag = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.62, 0.72, 0.44)),
    track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })),
  );
  lugBag.position.set(-239.0, 0.62, -172.0);
  vokGrp.add(ticketBooth, ticketTop, boardPanel, indoorTreeTrunk, indoorTreeCone, indoorStar, lugBase, lugBag);
  registerLight(-243.8, 8.2, -175, 0xfde68a, 2.6, 32, 1.2, 1.4);

  // Hollow Terminal Wing Colliders (Central corridor z: -181.2..-168.8 is wide open from plaza through concourse to Platform #1!)
  colliders.push(
    { minX: -252.5, maxX: -235.0, minZ: -196.4, maxZ: -181.2, minY: 0, maxY: 14 },
    { minX: -252.5, maxX: -235.0, minZ: -168.8, maxZ: -153.6, minY: 0, maxY: 14 },
  );

  // Covered Train Platform #1 (x: -257.6..-252.0, z: -208..-142) + Glass Shed Canopy
  const trainPlatDeck = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.28, 66)), mats.marbleFloorMat);
  trainPlatDeck.position.set(-254.8, 0.14, -175);
  trainPlatDeck.receiveShadow = true;
  const platEdgeStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.04, 66)), yellowSafetyMat);
  platEdgeStripe.position.set(-257.4, 0.3, -175);
  const trainShedRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.22, 62)), clearGlassMat);
  trainShedRoof.position.set(-255.2, 4.9, -175);
  for (let pz = -200; pz <= -150; pz += 12.5) {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 4.7, 8)), darkIronMat);
    post.position.set(-254.6, 2.45, pz);
    const lantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), mats.lampBulbMat);
    lantern.position.set(-255.2, 4.5, pz);
    vokGrp.add(post, lantern);
  }
  vokGrp.add(trainPlatDeck, platEdgeStripe, trainShedRoof);

  // DOUBLE-TRACK RAILWAY CORRIDOR WITHIN VOKZAL DISTRICT (z: -222..-126) WITH SLEEPERS, RAILS, CATENARY & TUNNEL PORTALS
  const railCorridorLen = 96;
  const railCorridorMidZ = -174.0;
  const railBallastBed = new THREE.Mesh(
    track(new THREE.BoxGeometry(13.5, 0.22, railCorridorLen)),
    ballastMat,
  );
  railBallastBed.position.set(-262.8, 0.08, railCorridorMidZ);
  railBallastBed.receiveShadow = true;
  vokGrp.add(railBallastBed);

  // Instanced Wooden/Concrete Sleepers on Track 1 (-260.0) & Track 2 (-265.6)
  const railSleeperCount = 86;
  const railSleeperGeo = track(new THREE.BoxGeometry(2.6, 0.1, 0.32));
  const instRailSleepers = new THREE.InstancedMesh(railSleeperGeo, woodSleeperMat, railSleeperCount * 2);
  const rDummy = new THREE.Object3D();
  for (let i = 0; i < railSleeperCount; i++) {
    const rz = -221 + (i / (railSleeperCount - 1)) * 94;
    rDummy.position.set(-260.0, 0.22, rz);
    rDummy.updateMatrix();
    instRailSleepers.setMatrixAt(i * 2, rDummy.matrix);
    rDummy.position.set(-265.6, 0.22, rz);
    rDummy.updateMatrix();
    instRailSleepers.setMatrixAt(i * 2 + 1, rDummy.matrix);
  }
  instRailSleepers.instanceMatrix.needsUpdate = true;
  instRailSleepers.computeBoundingSphere();
  vokGrp.add(instRailSleepers);

  // 4 Continuous Steel Running Rails + Overhead Contact Wires
  const steelRailGeo = track(new THREE.BoxGeometry(0.12, 0.12, railCorridorLen));
  [-260.76, -259.24, -266.36, -264.84].forEach((rx) => {
    const rail = new THREE.Mesh(steelRailGeo, railSteelMat);
    rail.position.set(rx, 0.31, railCorridorMidZ);
    vokGrp.add(rail);
  });
  [-260.0, -265.6].forEach((cx) => {
    const contactWire = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.05, railCorridorLen)), darkIronMat);
    contactWire.position.set(cx, 5.5, railCorridorMidZ);
    vokGrp.add(contactWire);
  });

  // Overhead Electric Catenary Gantries & Railway Portal Tunnels at Both Ends (z = -222 & z = -126)
  for (let gz = -212; gz <= -136; gz += 25) {
    const gantryL = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 6.2, 0.26)), darkIronMat);
    gantryL.position.set(-269.0, 3.1, gz);
    const gantryR = gantryL.clone();
    gantryR.position.x = -257.4;
    const gantryTop = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.24, 0.24)), darkIronMat);
    gantryTop.position.set(-263.2, 6.0, gz);
    vokGrp.add(gantryL, gantryR, gantryTop);
  }
  [-222, -126].forEach((tz) => {
    const tunnelFrame = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 7.6, 8.0)), graniteMat);
    tunnelFrame.position.set(-262.8, 3.8, tz);
    const tunnelDark = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 5.8, 8.2)), darkIronMat);
    tunnelDark.position.set(-262.8, 2.9, tz);
    const tunnelArch = new THREE.Mesh(track(new THREE.BoxGeometry(15.6, 1.1, 8.4)), facadeBrickMat);
    tunnelArch.position.set(-262.8, 7.8, tz);
    vokGrp.add(tunnelFrame, tunnelDark, tunnelArch);
  });

  // Helper: Build Sleek Long Multi-Car Intercity+ Express Train (6 cars ~86m!)
  function buildIntercityExpressTrain(carCount: number): THREE.Group {
    const tGrp = new THREE.Group();
    const carLen = 13.6;
    const carPitch = 14.3;
    const halfOffset = ((carCount - 1) * carPitch) * 0.5;
    const icNoseMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 }));
    const icHeadlightMat = track(
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.0 }),
    );
    const icTailMat = track(
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.6 }),
    );

    for (let c = 0; c < carCount; c++) {
      const cz = c * carPitch - halfOffset;
      const carBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.05, 3.1, carLen)), metroSilverMat);
      carBody.position.set(0, 2.15, cz);
      carBody.castShadow = true;
      const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 0.34, carLen - 0.1)), darkIronMat);
      roof.position.set(0, 3.85, cz);
      const blueBand = new THREE.Mesh(track(new THREE.BoxGeometry(3.11, 0.42, carLen + 0.04)), metroBlueMat);
      blueBand.position.set(0, 1.25, cz);
      const goldBand = new THREE.Mesh(track(new THREE.BoxGeometry(3.12, 0.16, carLen + 0.04)), goldMat);
      goldBand.position.set(0, 1.56, cz);
      const winBand = new THREE.Mesh(track(new THREE.BoxGeometry(3.09, 0.95, carLen - 1.2)), warmGlassMat);
      winBand.position.set(0, 2.55, cz);
      const bogieF = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.52, 2.6)), darkIronMat);
      bogieF.position.set(0, 0.5, cz - 4.4);
      const bogieB = bogieF.clone();
      bogieB.position.z = cz + 4.4;
      tGrp.add(carBody, roof, blueBand, goldBand, winBand, bogieF, bogieB);

      // Sloped Aerodynamic Head & Tail Cabs with Pantographs
      if (c === 0 || c === carCount - 1) {
        const endSign = c === 0 ? -1 : 1;
        const nose = new THREE.Mesh(track(new THREE.BoxGeometry(2.92, 2.35, 3.2)), icNoseMat);
        nose.position.set(0, 1.75, cz + endSign * (carLen * 0.5 + 1.2));
        nose.rotation.x = endSign * 0.24;
        const cabGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.95, 1.6)), clearGlassMat);
        cabGlass.position.set(0, 2.55, cz + endSign * (carLen * 0.5 + 1.15));
        cabGlass.rotation.x = endSign * 0.28;
        const lampL = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.45, 0.24, 0.16)),
          c === carCount - 1 ? icHeadlightMat : icTailMat,
        );
        lampL.position.set(-0.95, 1.25, cz + endSign * (carLen * 0.5 + 2.75));
        const lampR = lampL.clone();
        lampR.position.x = 0.95;
        const panto = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.95, 1.2)), darkIronMat);
        panto.position.set(0, 4.45, cz);
        tGrp.add(nose, cabGlass, lampL, lampR, panto);
      }
    }
    return tGrp;
  }

  // Track 1: 4-Car Moving Intercity+ Express Train (strictly inside Vokzal corridor z: -214..-134)
  const icMovingTrain = buildIntercityExpressTrain(4);
  icMovingTrain.position.set(-260.0, 0.05, -175);
  vokGrp.add(icMovingTrain);

  // Track 2: Regional Express Train on adjacent Track 2 (3 cars parked inside Vokzal platform)
  const icParkedTrain = buildIntercityExpressTrain(3);
  icParkedTrain.position.set(-265.6, 0.05, -174);
  vokGrp.add(icParkedTrain);

  // Barrier keeping player safely on Platform #1 (-257.6..-252.0) rather than on live Vokzal tracks
  colliders.push({ minX: -270.0, maxX: -257.8, minZ: -224.0, maxZ: -124.0, minY: 0, maxY: 5.5 });

  // Strolling Railway Travelers & Plaza Lamps
  const vokWalkers = [
    { npc: createNpcPerson({ coatColor: 0x1e3a8a, scarfColor: 0xfacc15, hatColor: 0xe2e8f0 }), x: -244, z: -175, axis: 'x' as const, amp: 12.0, speed: 0.42, phase: 0.2 },
    { npc: createNpcPerson({ coatColor: 0x7c2d12, scarfColor: 0xffffff, hatColor: 0xfef3c7 }), x: -254.6, z: -175, axis: 'z' as const, amp: 18.0, speed: 0.35, phase: 1.5 },
    { npc: createNpcPerson({ coatColor: 0x0f766e, scarfColor: 0x38bdf8, hatColor: 0x1e293b }), x: -222, z: -175, axis: 'z' as const, amp: 11.0, speed: 0.4, phase: 3.0 },
  ];
  vokWalkers.forEach((vw) => {
    disposables.push(vw.npc);
    vokGrp.add(vw.npc.group);
  });

  // Station Travelers Café Booth + Interactive Concourse Ticket Bistro
  const vokCafeBox = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 3.2, 4.4)), facadeBrickMat);
  vokCafeBox.position.set(-224, 1.6, -156);
  const vokCafeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.5, 4)), metroRedMat);
  vokCafeRoof.rotation.y = Math.PI * 0.25;
  vokCafeRoof.position.set(-224, 3.9, -156);
  const vokVendor = createNpcPerson({ coatColor: 0x1e3a8a, hatColor: 0x38bdf8, hairColor: 0x1c1917 });
  vokVendor.group.position.set(-224, 0.1, -158.8);
  disposables.push(vokVendor);
  colliders.push({ minX: -226.6, maxX: -221.4, minZ: -158.4, maxZ: -153.6, minY: 0, maxY: 4.5 });

  shopZones.push({
    x: -224,
    y: 0,
    z: -160.2,
    radius: 4.4,
    info: {
      shopId: 'vokzal_express_bistro',
      title: 'Вокзальне бістро «Інтерсіті+»',
      cashierName: 'Провідниця Ірина',
      items: [
        { id: 'vok_tea', name: 'Фірмовий чай УЗ у підстаканнику', price: 85, hpRestore: 24, kind: 'drink' },
        { id: 'vok_pie', name: 'Гарячий пиріжок у дорогу', price: 110, hpRestore: 38, kind: 'food' },
        { id: 'vok_scarf', name: 'Теплий зимовий шарф для Насті', price: 290, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
      ],
    },
  });

  vokGrp.add(vokGround, vokRoad, vokCafeBox, vokCafeRoof, vokVendor.group);
  root.add(vokGrp);
  registerLight(-232, 9.0, -175, 0xbae6fd, 2.2, 34, 1.3, 1.1);

  const vokzalnaMetro = buildNewMetroStation({
    trackX: -172.0,
    zCenter: -204.0,
    signTex: textures.vokzalMetroSign,
    lineMat: metroRedMat,
    stationName: 'Вокзальна',
  });
  // Connecting pedestrian forecourt linking Vokzalna Metro stairs cleanly to the station plaza & vokRoad
  const vokMetroWalk = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.14, 22)), plazaMat);
  vokMetroWalk.position.set(-168, 0.06, -203);
  vokMetroWalk.receiveShadow = true;
  vokGrp.add(vokMetroWalk);

  // =========================================================================
  // 4. DISTRICT C: КИЇВСЬКИЙ ЗООПАРК («КИЇВЗОО») + МЕТРО «ПОЛІТЕХНІЧНА»
  // =========================================================================
  const zooGrp = new THREE.Group();
  const zooGround = new THREE.Mesh(track(new THREE.BoxGeometry(84, 1.0, 78)), parkTurfMat);
  zooGround.position.set(-224, -0.5, 242);
  zooGround.receiveShadow = true;
  // Crisp cobblestone promenade & paths radiating across the Zoo (staggered Y to prevent Z-fighting)
  const zooMainWalk = new THREE.Mesh(track(new THREE.BoxGeometry(46, 0.08, 9.5)), plazaMat);
  zooMainWalk.position.set(-216, 0.075, 240); // top 0.115
  zooMainWalk.receiveShadow = true;
  const zooCrossWalk = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.08, 60)), plazaMat);
  zooCrossWalk.position.set(-216, 0.05, 242); // top 0.09
  zooCrossWalk.receiveShadow = true;
  const zooRoad = new THREE.Mesh(track(new THREE.BoxGeometry(118, 0.09, 12)), roadMat);
  zooRoad.position.set(-123, 0.0, 244); // top y = 0.045, above podilPlazaMesh (0.0)
  zooRoad.receiveShadow = true;

  // Colorful Entrance Gate Arch & Ticket Pavilion
  const gateL = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 5.4, 1.5)), zooGreenMat);
  gateL.position.set(-206, 2.7, 232);
  const gateR = gateL.clone();
  gateR.position.z = 248;
  const gateBanner = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.75, 17.8)), makeSignMat(textures.zooSign, 0.95));
  gateBanner.position.set(-206, 5.8, 240);
  const zooArchTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.3, 18.2)), goldMat);
  zooArchTop.position.set(-206, 4.9, 240);

  // Decorative Zoo Lantern Posts & Snowy Pines
  [
    [-208, 233], [-208, 247], [-220, 233], [-220, 247], [-232, 233], [-232, 247],
  ].forEach(([lx, lz]) => {
    const lPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 8)), darkIronMat);
    lPost.position.set(lx, 1.8, lz);
    const lGlobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 8, 6)), mats.lampBulbMat);
    lGlobe.position.set(lx, 3.7, lz);
    zooGrp.add(lPost, lGlobe);
  });
  [
    [-254, 212], [-254, 272], [-204, 210], [-204, 274], [-234, 209], [-248, 256],
  ].forEach(([px, pz]) => {
    const tr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.24, 1.7, 6)), mats.trunkMat);
    tr.position.set(px, 0.85, pz);
    const cn = new THREE.Mesh(track(new THREE.ConeGeometry(1.4, 3.8, 8)), mats.pineGreenMat);
    cn.position.set(px, 3.2, pz);
    const sn = new THREE.Mesh(track(new THREE.ConeGeometry(1.2, 1.4, 8)), snowMat);
    sn.position.set(px, 4.4, pz);
    zooGrp.add(tr, cn, sn);
  });

  // Helper: Open Perimeter Zoo Enclosure (low curb + corner posts + rails or clear viewing glass)
  const iceBedMat = track(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.25, metalness: 0.15 }));
  const savannaSandMat = track(
    new THREE.MeshStandardMaterial({ map: textures.savannaSand, color: 0xead8be, roughness: 0.9 }),
  );
  const flamingoPondMat = track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.22, metalness: 0.18 }));
  const rockGreyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, color: 0x94a3b8, roughness: 0.88 }),
  );

  const addZooPerimeterFence = (cx: number, cz: number, w: number, d: number, style: 'glass' | 'iron' | 'wood') => {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const postMat = style === 'wood' ? mats.warmWoodMat : darkIronMat;
    const railMat = style === 'wood' ? mats.warmWoodMat : darkIronMat;
    // Low stone/wood curb
    const curbN = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.24, 0.22, 0.24)), graniteMat);
    curbN.position.set(cx, 0.11, cz + hd);
    const curbS = curbN.clone();
    curbS.position.z = cz - hd;
    const curbE = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.22, d)), graniteMat);
    curbE.position.set(cx + hw, 0.11, cz);
    const curbW = curbE.clone();
    curbW.position.x = cx - hw;
    zooGrp.add(curbN, curbS, curbE, curbW);

    // Corner & mid posts
    const postGeo = track(new THREE.BoxGeometry(0.18, 1.35, 0.18));
    [-hw, 0, hw].forEach((ox) => {
      [-hd, hd].forEach((oz) => {
        const p = new THREE.Mesh(postGeo, postMat);
        p.position.set(cx + ox, 0.68, cz + oz);
        zooGrp.add(p);
      });
    });
    [-hw, hw].forEach((ox) => {
      const p = new THREE.Mesh(postGeo, postMat);
      p.position.set(cx + ox, 0.68, cz);
      zooGrp.add(p);
    });

    if (style === 'glass') {
      const glassN = new THREE.Mesh(track(new THREE.BoxGeometry(w - 0.1, 1.05, 0.08)), clearGlassMat);
      glassN.position.set(cx, 0.75, cz + hd);
      const glassS = glassN.clone();
      glassS.position.z = cz - hd;
      const glassE = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.05, d - 0.1)), clearGlassMat);
      glassE.position.set(cx + hw, 0.75, cz);
      const glassW = glassE.clone();
      glassW.position.x = cx - hw;
      zooGrp.add(glassN, glassS, glassE, glassW);
    } else {
      [0.58, 1.08].forEach((ry) => {
        const rN = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.09, 0.09)), railMat);
        rN.position.set(cx, ry, cz + hd);
        const rS = rN.clone();
        rS.position.z = cz - hd;
        const rE = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.09, d)), railMat);
        rE.position.set(cx + hw, ry, cz);
        const rW = rE.clone();
        rW.position.x = cx - hw;
        zooGrp.add(rN, rS, rE, rW);
      });
    }
  };

  // 1) POLAR BEAR & 3 ANIMATED PENGUINS IN OPEN ARCTIC GLASS ENCLOSURE (-226, 224)
  addZooPerimeterFence(-226, 224, 14, 12, 'glass');
  const arcFloor = new THREE.Mesh(track(new THREE.BoxGeometry(13.6, 0.08, 11.6)), snowMat);
  arcFloor.position.set(-226, 0.025, 224); // top 0.065
  arcFloor.receiveShadow = true;
  const icePool = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.08, 6.4)), iceBedMat);
  icePool.position.set(-227, 0.075, 225);
  const iceCave = new THREE.Mesh(track(new THREE.DodecahedronGeometry(2.1, 0)), snowMat);
  iceCave.scale.set(1.2, 0.9, 1.0);
  iceCave.position.set(-222, 0.95, 220.5);
  zooGrp.add(arcFloor, icePool, iceCave);

  const bearMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
  const blackMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }));
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));

  const bearGrp = new THREE.Group();
  const bearBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.98, 2.25)), bearMat);
  bearBody.position.set(0, 0.95, 0);
  const bearHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 0.68, 0.9)), bearMat);
  bearHead.position.set(0, 1.3, -1.32);
  const bearNose = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.18, 0.24)), blackMat);
  bearNose.position.set(0, 1.22, -1.8);
  [-0.28, 0.28].forEach((ex) => {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 6, 6)), bearMat);
    ear.position.set(ex, 1.68, -1.15);
    bearGrp.add(ear);
  });
  [-0.46, 0.46].forEach((bx) => {
    [-0.72, 0.72].forEach((bz) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.18, 0.68, 8)), bearMat);
      leg.position.set(bx, 0.35, bz);
      bearGrp.add(leg);
    });
  });
  bearGrp.add(bearBody, bearHead, bearNose);
  bearGrp.position.set(-223.8, 0.08, 222.5);

  // 3 Animated Tuxedo Penguins on the Arctic Ice Pool
  const penguinGrps: THREE.Group[] = [];
  for (let p = 0; p < 3; p++) {
    const pg = new THREE.Group();
    const pBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 0.68, 8)), blackMat);
    pBody.position.y = 0.36;
    const pBelly = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.52, 0.18)), bearMat);
    pBelly.position.set(0, 0.34, 0.18);
    const pHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 8, 6)), blackMat);
    pHead.position.set(0, 0.78, 0);
    const pBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.18, 6)), orangeMat);
    pBeak.rotation.x = Math.PI * 0.5;
    pBeak.position.set(0, 0.76, 0.22);
    pg.add(pBody, pBelly, pHead, pBeak);
    pg.position.set(-228 + p * 1.4, 0.1, 225.5 - (p % 2) * 1.6);
    penguinGrps.push(pg);
    zooGrp.add(pg);
  }
  colliders.push({ minX: -233.5, maxX: -218.5, minZ: 217.5, maxZ: 230.5, minY: 0, maxY: 3 });

  // 2) PAIR OF GIRAFFES, SAVANNA HOUSE & OPEN PADDOCK (-230, 260)
  const girHouse = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 5.0, 9.0)), mats.warmWoodMat);
  girHouse.position.set(-234.5, 2.5, 262);
  const girGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 3.6, 7.0)), warmGlassMat);
  girGlass.position.set(-229.2, 2.4, 262);
  const girSandYard = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.08, 11.4)), savannaSandMat);
  girSandYard.position.set(-223.8, 0.025, 260); // top 0.065
  addZooPerimeterFence(-223.8, 260, 10.6, 11.8, 'wood');
  const girMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 }));
  const girSpotMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }));
  function buildGiraffe(scale: number): THREE.Group {
    const gg = new THREE.Group();
    const gBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.0, 2.0)), girMat);
    gBody.position.set(0, 1.8, 0);
    const gSpot1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.14, 0.42, 0.52)), girSpotMat);
    gSpot1.position.set(0, 1.85, 0.25);
    const gNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.34, 2.9, 8)), girMat);
    gNeck.rotation.x = 0.16;
    gNeck.position.set(0, 3.4, -0.9);
    const gHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.42, 0.78)), girMat);
    gHead.position.set(0, 4.85, -1.25);
    [-0.12, 0.12].forEach((hx) => {
      const horn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 6)), girSpotMat);
      horn.position.set(hx, 5.18, -1.05);
      gg.add(horn);
    });
    [-0.36, 0.36].forEach((gx) => {
      [-0.65, 0.65].forEach((gz) => {
        const gLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.12, 1.7, 8)), girMat);
        gLeg.position.set(gx, 0.85, gz);
        gg.add(gLeg);
      });
    });
    gg.add(gBody, gSpot1, gNeck, gHead);
    gg.scale.setScalar(scale);
    return gg;
  }
  const girGrp = buildGiraffe(1.0);
  girGrp.position.set(-224.2, 0.08, 258);
  const girGrp2 = buildGiraffe(0.76);
  girGrp2.position.set(-221.4, 0.08, 261.8);
  girGrp2.rotation.y = 0.6;
  colliders.push({ minX: -240.0, maxX: -218.2, minZ: 253.8, maxZ: 267.0, minY: 0, maxY: 6 });

  // 3) AFRICAN ELEPHANT IN OPEN STEEL-RAILED PADDOCK & SHELTER (-244, 240)
  const eleYard = new THREE.Mesh(track(new THREE.BoxGeometry(13.6, 0.08, 13.6)), savannaSandMat);
  eleYard.position.set(-244, 0.025, 240); // top 0.065
  eleYard.receiveShadow = true;
  addZooPerimeterFence(-244, 240, 14, 14, 'iron');
  const eleShelterRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.22, 5.6)), mats.warmWoodMat);
  eleShelterRoof.position.set(-248.2, 3.6, 240);
  const eleTrough = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.52, 2.2)), graniteMat);
  eleTrough.position.set(-239.2, 0.28, 243.5);
  [-249.8, -246.5].forEach((px) => {
    [-242.2, -237.8].forEach((pz) => {
      const p = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 6)), mats.trunkMat);
      p.position.set(px, 1.8, -pz);
      zooGrp.add(p);
    });
  });
  zooGrp.add(eleShelterRoof, eleTrough);

  const eleMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 }));
  const tuskMat = track(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.35 }));
  const eleGrp = new THREE.Group();
  const eleBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 1.75, 3.0)), eleMat);
  eleBody.position.set(0, 1.85, 0);
  const eleHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.95, 10, 8)), eleMat);
  eleHead.position.set(0, 2.15, -1.6);
  const eleTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.12, 1.65, 8)), eleMat);
  eleTrunk.position.set(0, 1.4, -2.55);
  eleTrunk.rotation.x = 0.38;
  [-0.95, 0.95].forEach((ex) => {
    const ear = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.25, 1.05)), eleMat);
    ear.position.set(ex, 2.25, -1.35);
    ear.rotation.y = ex > 0 ? -0.45 : 0.45;
    eleGrp.add(ear);
  });
  [-0.4, 0.4].forEach((tx) => {
    const tusk = new THREE.Mesh(track(new THREE.ConeGeometry(0.08, 0.85, 6)), tuskMat);
    tusk.rotation.x = -Math.PI * 0.65;
    tusk.position.set(tx, 1.65, -2.45);
    eleGrp.add(tusk);
  });
  [-0.65, 0.65].forEach((lx) => {
    [-0.95, 0.95].forEach((lz) => {
      const eLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.28, 1.15, 8)), eleMat);
      eLeg.position.set(lx, 0.58, lz);
      eleGrp.add(eLeg);
    });
  });
  eleGrp.add(eleBody, eleHead, eleTrunk);
  eleGrp.position.set(-243.5, 0.08, 239.5);
  eleGrp.rotation.y = -Math.PI * 0.5;
  colliders.push({ minX: -251.5, maxX: -236.5, minZ: 232.5, maxZ: 247.5, minY: 0, maxY: 4 });

  // 4) GOLDEN-MANED LION & LIONESS IN GLASS-WALLED PREDATOR SAVANNA YARD (-213, 264)
  const lionYard = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 0.08, 9.6)), savannaSandMat);
  lionYard.position.set(-213, 0.025, 264); // top 0.065
  lionYard.receiveShadow = true;
  addZooPerimeterFence(-213, 264, 11, 10, 'glass');
  const lionRockA = new THREE.Mesh(track(new THREE.DodecahedronGeometry(1.4, 0)), rockGreyMat);
  lionRockA.scale.set(1.5, 0.7, 1.2);
  lionRockA.position.set(-211, 0.55, 266.2);
  zooGrp.add(lionYard, lionRockA);

  const lionFurMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 }));
  const lionManeMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 }));
  const buildLion = (withMane: boolean): THREE.Group => {
    const lg = new THREE.Group();
    const lBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.7, 1.6)), lionFurMat);
    lBody.position.set(0, 0.85, 0);
    if (withMane) {
      const lMane = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 10, 8)), lionManeMat);
      lMane.position.set(0, 1.08, -0.82);
      lg.add(lMane);
    }
    const lHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.46, 0.6)), lionFurMat);
    lHead.position.set(0, 1.05, -1.16);
    [-0.26, 0.26].forEach((lx) => {
      [-0.52, 0.52].forEach((lz) => {
        const lLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.1, 0.58, 6)), lionFurMat);
        lLeg.position.set(lx, 0.29, lz);
        lg.add(lLeg);
      });
    });
    lg.add(lBody, lHead);
    return lg;
  };
  const lionGrp = buildLion(true);
  lionGrp.position.set(-214, 0.08, 263.0);
  const lionessGrp = buildLion(false);
  lionessGrp.position.set(-211.2, 0.08, 265.2);
  lionessGrp.scale.setScalar(0.88);
  lionessGrp.rotation.y = -0.7;
  zooGrp.add(lionessGrp);
  colliders.push({ minX: -218.8, maxX: -207.2, minZ: 258.5, maxZ: 269.5, minY: 0, maxY: 3 });

  // 5) PAIR OF ANTLERED REINDEER IN OPEN WOOD-FENCED SNOWY PADDOCK (-244, 218)
  const deerMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 }));
  const deerYard = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.08, 9.6)), snowMat);
  deerYard.position.set(-244, 0.04, 218);
  addZooPerimeterFence(-244, 218, 12, 10, 'wood');
  const deerTrough = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.48, 0.9)), mats.warmWoodMat);
  deerTrough.position.set(-240.5, 0.24, 219.5);
  zooGrp.add(deerYard, deerTrough);
  const deerGrps: THREE.Group[] = [];
  for (let d = 0; d < 2; d++) {
    const dg = new THREE.Group();
    const dBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.6, 1.35)), deerMat);
    dBody.position.set(0, 0.9, 0);
    const dNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.75, 6)), deerMat);
    dNeck.position.set(0, 1.35, -0.58);
    dNeck.rotation.x = 0.25;
    const dHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.28, 0.48)), deerMat);
    dHead.position.set(0, 1.72, -0.78);
    [-0.14, 0.14].forEach((ax) => {
      const ant = new THREE.Mesh(track(new THREE.ConeGeometry(0.05, 0.48, 5)), tuskMat);
      ant.position.set(ax, 2.02, -0.72);
      ant.rotation.z = ax > 0 ? -0.35 : 0.35;
      dg.add(ant);
    });
    [-0.22, 0.22].forEach((dx) => {
      [-0.45, 0.45].forEach((dz) => {
        const dLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.06, 0.65, 6)), deerMat);
        dLeg.position.set(dx, 0.32, dz);
        dg.add(dLeg);
      });
    });
    dg.add(dBody, dNeck, dHead);
    dg.position.set(-245.5 + d * 2.8, 0.08, 217 + d * 2.0);
    dg.rotation.y = d * 1.1;
    deerGrps.push(dg);
    zooGrp.add(dg);
  }
  colliders.push({ minX: -250.5, maxX: -237.5, minZ: 212.5, maxZ: 223.5, minY: 0, maxY: 3 });

  // 6) PINK FLAMINGOS IN OPEN WARM POND ENCLOSURE (-224, 211)
  const flamPond = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.4, 0.08, 16)), flamingoPondMat);
  flamPond.position.set(-224, 0.05, 211);
  addZooPerimeterFence(-224, 211, 8.0, 6.4, 'wood');
  zooGrp.add(flamPond);
  colliders.push({ minX: -228.2, maxX: -219.8, minZ: 207.6, maxZ: 214.4, minY: 0, maxY: 3 });

  const flamMat = track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }));
  const flamGrps: THREE.Group[] = [];
  for (let f = 0; f < 3; f++) {
    const fg = new THREE.Group();
    const fLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 5)), orangeMat);
    fLeg.position.y = 0.31;
    const fBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), flamMat);
    fBody.position.set(0, 0.66, 0);
    const fNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.06, 0.48, 6)), flamMat);
    fNeck.position.set(0, 0.96, -0.1);
    const fHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 6, 6)), flamMat);
    fHead.position.set(0, 1.2, -0.14);
    fg.add(fLeg, fBody, fNeck, fHead);
    fg.position.set(-225.2 + f * 1.15, 0.08, 211.0 + (f % 2) * 0.7);
    flamGrps.push(fg);
    zooGrp.add(fg);
  }

  // Zoo Strolling Visitors
  const zooWalkers = [
    { npc: createNpcPerson({ coatColor: 0x0f766e, scarfColor: 0xfde047, hatColor: 0xf8fafc }), cx: -214, cz: 240, rx: 4.5, rz: 9.0, speed: 0.38, phase: 0.4 },
    { npc: createNpcPerson({ coatColor: 0xbe123c, scarfColor: 0xffffff, hatColor: 0x1e293b }), cx: -229, cz: 240, rx: 6.0, rz: 3.0, speed: 0.34, phase: 2.1 },
    { npc: createNpcPerson({ coatColor: 0x4338ca, scarfColor: 0x38bdf8, hatColor: 0xfef3c7 }), cx: -216, cz: 252, rx: 3.0, rz: 4.5, speed: 0.4, phase: 4.0 },
  ];
  zooWalkers.forEach((zw) => {
    disposables.push(zw.npc);
    zooGrp.add(zw.npc.group);
  });

  // Zoo Warm Cocoa Café
  const zooCafeBox = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 3.2, 4.2)), zooGreenMat);
  zooCafeBox.position.set(-212, 1.6, 218);
  const zooCafeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.0, 1.5, 4)), brickTerracottaMat);
  zooCafeRoof.rotation.y = Math.PI * 0.25;
  zooCafeRoof.position.set(-212, 3.9, 218);
  const zooVendor = createNpcPerson({ coatColor: 0x065f46, hatColor: 0xfde047, hairColor: 0x292524 });
  zooVendor.group.position.set(-212, 0.1, 221.0);
  disposables.push(zooVendor);
  colliders.push({ minX: -214.8, maxX: -209.2, minZ: 215.5, maxZ: 220.5, minY: 0, maxY: 4.5 });

  shopZones.push({
    x: -212,
    y: 0,
    z: 222.5,
    radius: 4.4,
    info: {
      shopId: 'kyiv_zoo_cafe',
      title: 'Кафе «КиївЗоо · Зимовий сад»',
      cashierName: 'Бариста Богдан',
      items: [
        { id: 'zoo_cocoa', name: 'Какао з маршмелоу «Жираф»', price: 95, hpRestore: 26, kind: 'drink' },
        { id: 'zoo_waffle', name: 'Бельгійська вафля з карамеллю', price: 130, hpRestore: 40, kind: 'food' },
        { id: 'zoo_roses', name: 'Зимовий букет квітів для Насті', price: 360, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  zooGrp.add(
    zooGround,
    zooMainWalk,
    zooCrossWalk,
    zooRoad,
    gateL,
    gateR,
    gateBanner,
    zooArchTop,
    bearGrp,
    girHouse,
    girGlass,
    girGrp,
    girGrp2,
    eleYard,
    eleGrp,
    lionGrp,
    zooCafeBox,
    zooCafeRoof,
    zooVendor.group,
  );
  root.add(zooGrp);
  registerLight(-214, 7.5, 240, 0xa7f3d0, 2.0, 32, 1.3, 1.0);
  registerLight(-230, 5.5, 245, 0xfef08a, 1.8, 30, 1.3, 0.9);

  const zooMetro = buildNewMetroStation({
    trackX: -196.0,
    zCenter: 240.0,
    signTex: textures.zooMetroSign,
    lineMat: metroRedMat,
    stationName: 'Політехнічна (Зоопарк)',
  });

  scene.add(root);

  return {
    isNearHeli: (pos: THREE.Vector3) =>
      Math.hypot(pos.x - heliPos.x, pos.z - heliPos.z) < 6.8 && Math.abs(pos.y - heliPos.y) < 3.5,
    getHeliPosition: () => heliPos,
    getHeliYaw: () => heliYaw,
    getHeliSpeedKmh: () => Math.round(Math.hypot(heliVelForward, heliVelVertical) * 3.6),
    setHeliPassengerVisible: (visible: boolean) => {
      heliNastya.group.visible = visible;
    },
    updateHeliFlight: (dt, flying, forwardInput, yawDeltaInput, ascendInput, blizzard = false) => {
      if (flying) {
        heliRotorSpeed = THREE.MathUtils.damp(heliRotorSpeed, 22.0, 4.5, dt);
        heliYaw += yawDeltaInput * 1.9 * dt;
        const targetFwd = forwardInput * 28.0;
        const targetVert = ascendInput * 14.0;
        heliVelForward = THREE.MathUtils.damp(heliVelForward, targetFwd, 3.2, dt);
        heliVelVertical = THREE.MathUtils.damp(heliVelVertical, targetVert, 4.0, dt);

        const fx = -Math.sin(heliYaw);
        const fz = -Math.cos(heliYaw);
        const windDrift = blizzard ? Math.sin(performance.now() * 0.002) * 2.5 : 0;
        heliPos.x = THREE.MathUtils.clamp(heliPos.x + (fx * heliVelForward + windDrift) * dt, -310, 270);
        heliPos.z = THREE.MathUtils.clamp(heliPos.z + fz * heliVelForward * dt, -430, 575);

        const minFloor = Math.max(0.14, groundHeightAt(heliPos.x, heliPos.z, heliPos.y) + 0.14);
        heliPos.y = THREE.MathUtils.clamp(heliPos.y + heliVelVertical * dt, minFloor, 145);

        // Tilt pitch & bank realistically during flight
        const targetPitch = -heliVelForward * 0.011;
        const targetRoll = yawDeltaInput * 0.22;
        heliGroup.rotation.order = 'YXZ';
        heliGroup.rotation.y = heliYaw;
        heliGroup.rotation.x = THREE.MathUtils.damp(heliGroup.rotation.x, targetPitch, 5, dt);
        heliGroup.rotation.z = THREE.MathUtils.damp(heliGroup.rotation.z, targetRoll, 5, dt);
      } else {
        heliRotorSpeed = THREE.MathUtils.damp(heliRotorSpeed, 0.8, 1.8, dt);
        heliVelForward = 0;
        heliVelVertical = 0;
        heliGroup.rotation.x = THREE.MathUtils.damp(heliGroup.rotation.x, 0, 5, dt);
        heliGroup.rotation.z = THREE.MathUtils.damp(heliGroup.rotation.z, 0, 5, dt);
      }
      heliGroup.position.copy(heliPos);
      rotorPivot.rotation.y += heliRotorSpeed * dt;
      tailRotorPivot.rotation.x += heliRotorSpeed * 1.4 * dt;
    },
    isNearVdngMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.6 && pos.y <= 7.2 && pos.x >= -134.0 && pos.x <= -125.0 && pos.z >= -334.5 && pos.z <= -317.5,
    setVdngTrainOffset: (offsetZ: number) => {
      vdngMetro.trainGroup.position.z = -326.0 + offsetZ;
    },
    isNearVdngIceRink: (pos: THREE.Vector3) =>
      pos.y < 1.5 && pos.x >= -184.0 && pos.x <= -164.0 && pos.z >= -338.0 && pos.z <= -322.0,
    isNearVokzalnaMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.6 && pos.y <= 7.2 && pos.x >= -170.0 && pos.x <= -162.0 && pos.z >= -212.5 && pos.z <= -195.5,
    setVokzalnaTrainOffset: (offsetZ: number) => {
      vokzalnaMetro.trainGroup.position.z = -204.0 + offsetZ;
    },
    isNearIntercityBoard: (pos: THREE.Vector3) =>
      pos.y < 2.2 && pos.x >= -259.0 && pos.x <= -248.0 && pos.z >= -192.0 && pos.z <= -158.0,
    getIntercityTrainZ: () => icMovingTrain.position.z,
    isNearZooMetroTrain: (pos: THREE.Vector3) =>
      pos.y >= 2.6 && pos.y <= 7.2 && pos.x >= -194.0 && pos.x <= -186.0 && pos.z >= 231.5 && pos.z <= 248.5,
    setZooTrainOffset: (offsetZ: number) => {
      zooMetro.trainGroup.position.z = 240.0 + offsetZ;
    },
    update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => {
      const dOpen = 0.5 + 0.5 * Math.sin(timeSec * 0.55);
      if (playerPos.z < -280) {
        for (let i = 0; i < vdngMetro.doors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.0;
          vdngMetro.doors[i].position.z = carBase + sign * 1.4 + sign * dOpen * 0.42;
        }
        // Animate 3 ice skaters smoothly gliding oval laps on VDNG Rink (-174, -330)
        for (let s = 0; s < vdngSkaters.length; s++) {
          const ang = timeSec * (0.48 + s * 0.08) + s * ((Math.PI * 2) / 3);
          const rx = 7.2 - s * 1.1;
          const rz = 5.4 - s * 0.8;
          const sx = -174 + Math.cos(ang) * rx;
          const sz = -330 + Math.sin(ang) * rz;
          const dx = -Math.sin(ang) * rx;
          const dz = Math.cos(ang) * rz;
          vdngSkaters[s].group.position.set(sx, 0.1, sz);
          vdngSkaters[s].group.rotation.y = Math.atan2(dx, dz);
          vdngSkaters[s].animateWalk(dt, 2.2);
        }
        // Animate 6 strolling winter visitors around VDNG plaza & shops
        for (let w = 0; w < vdngWalkers.length; w++) {
          const wk = vdngWalkers[w];
          const a = timeSec * wk.speed + wk.phase;
          const wx = wk.cx + Math.cos(a) * wk.rx;
          const wz = wk.cz + Math.sin(a) * wk.rz;
          const dx = -Math.sin(a) * wk.rx * wk.speed;
          const dz = Math.cos(a) * wk.rz * wk.speed;
          wk.npc.group.position.set(wx, 0.08, wz);
          wk.npc.group.rotation.y = Math.atan2(dx, dz);
          wk.npc.animateWalk(dt, Math.hypot(dx, dz) * 0.7);
        }
        vStar.rotation.y += dt * 0.9;
      }
      // Moving Intercity+ Express Train oscillating inside Vokzal station corridor (-196..-154)
      const cycle = (timeSec % 26) / 26;
      let icZ: number;
      if (cycle < 0.35) {
        const s = cycle / 0.35;
        const easeOut = 1 - Math.pow(1 - s, 2.2);
        icZ = THREE.MathUtils.lerp(-196, -175, easeOut);
      } else if (cycle < 0.6) {
        icZ = -175;
      } else {
        const s = (cycle - 0.6) / 0.4;
        const easeIn = Math.pow(s, 2.0);
        icZ = THREE.MathUtils.lerp(-175, -154, easeIn);
      }
      icMovingTrain.position.z = icZ;

      if (playerPos.x < -150 && playerPos.z > -220 && playerPos.z < -130) {
        for (let i = 0; i < vokzalnaMetro.doors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.0;
          vokzalnaMetro.doors[i].position.z = carBase + sign * 1.4 + sign * dOpen * 0.42;
        }
        for (let w = 0; w < vokWalkers.length; w++) {
          const vw = vokWalkers[w];
          const phase = timeSec * vw.speed + vw.phase;
          const off = Math.sin(phase) * vw.amp;
          const vel = Math.cos(phase) * vw.amp * vw.speed;
          if (vw.axis === 'x') {
            vw.npc.group.position.set(vw.x + off, 0.14, vw.z);
            vw.npc.group.rotation.y = vel >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          } else {
            vw.npc.group.position.set(vw.x, 0.3, vw.z + off);
            vw.npc.group.rotation.y = vel >= 0 ? 0 : Math.PI;
          }
          vw.npc.animateWalk(dt, Math.abs(vel) * 0.7);
        }
      }
      if (playerPos.x < -150 && playerPos.z > 190) {
        for (let i = 0; i < zooMetro.doors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.0;
          zooMetro.doors[i].position.z = carBase + sign * 1.4 + sign * dOpen * 0.42;
        }
        // Animate Zoo Visitors
        for (let z = 0; z < zooWalkers.length; z++) {
          const zw = zooWalkers[z];
          const a = timeSec * zw.speed + zw.phase;
          const zx = zw.cx + Math.cos(a) * zw.rx;
          const zz = zw.cz + Math.sin(a) * zw.rz;
          const dx = -Math.sin(a) * zw.rx * zw.speed;
          const dz = Math.cos(a) * zw.rz * zw.speed;
          zw.npc.group.position.set(zx, 0.08, zz);
          zw.npc.group.rotation.y = Math.atan2(dx, dz);
          zw.npc.animateWalk(dt, Math.hypot(dx, dz) * 0.75);
        }
        // Animate Penguins waddling, Giraffes nodding, Elephant swaying, Lion pacing, Deer & Flamingos
        for (let p = 0; p < penguinGrps.length; p++) {
          const pg = penguinGrps[p];
          const pa = timeSec * 0.8 + p * 2.1;
          pg.position.x = -227 + Math.cos(pa) * 2.4;
          pg.position.z = 225.0 + Math.sin(pa) * 1.8;
          pg.rotation.y = Math.atan2(-Math.sin(pa) * 2.4, Math.cos(pa) * 1.8);
          pg.rotation.z = Math.sin(timeSec * 6.0 + p) * 0.14;
        }
        girGrp.rotation.y = Math.sin(timeSec * 0.45) * 0.32;
        girGrp2.rotation.y = 0.6 + Math.cos(timeSec * 0.5) * 0.25;
        eleGrp.rotation.y = -Math.PI * 0.5 + Math.sin(timeSec * 0.5) * 0.22;
        lionGrp.position.x = -213.5 + Math.sin(timeSec * 0.6) * 2.2;
        lionGrp.rotation.y = Math.cos(timeSec * 0.6) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        for (let d = 0; d < deerGrps.length; d++) {
          deerGrps[d].rotation.y = d * 1.1 + Math.sin(timeSec * 0.7 + d) * 0.3;
        }
        for (let f = 0; f < flamGrps.length; f++) {
          flamGrps[f].rotation.y = Math.sin(timeSec * 0.9 + f * 1.4) * 0.4;
        }
      }
      // Gentle polar bear idle sway
      bearGrp.rotation.y = Math.sin(timeSec * 0.6) * 0.25;
      void dt;
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
