import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';

export interface KyivExtensionsRig {
  isNearHotelLift: (pos: THREE.Vector3) => boolean;
  isNearMaidanStage: (pos: THREE.Vector3) => boolean;
  setConcertActive: (active: boolean) => void;
  isNearFountainToggle: (pos: THREE.Vector3) => boolean;
  cycleFountainMode: () => string;
  getFountainModeLabel: () => string;
  isNearCarousel: (pos: THREE.Vector3) => boolean;
  getCarouselRiderSpot: (timeSec: number, out: THREE.Vector3) => number;
  isNearPhotoBooth: (pos: THREE.Vector3) => boolean;
  triggerPhotoFlash: () => void;
  isNearDartBooth: (pos: THREE.Vector3) => boolean;
  throwDart: () => boolean;
  isNearZipline: (pos: THREE.Vector3) => boolean;
  setZiplineProgress: (active: boolean, t: number) => void;
  isNearSophiaBell: (pos: THREE.Vector3) => boolean;
  ringSophiaBell: () => void;
  isNearSkiJump: (pos: THREE.Vector3) => boolean;
  isNearHuskyPaddock: (pos: THREE.Vector3) => boolean;
  triggerHuskyPet: () => void;
  isNearSled: (pos: THREE.Vector3) => boolean;
  getSledRiderSpot: (t: number, out: THREE.Vector3) => number;
  isNearAirboat: (pos: THREE.Vector3) => boolean;
  getAirboatPosition: () => THREE.Vector3;
  setAirboatTransform: (x: number, z: number, yaw: number, speed: number, dt: number) => void;
  isNearDeerFeeder: (pos: THREE.Vector3) => boolean;
  triggerDeerFeed: () => void;
  isNearHockeyPuck: (pos: THREE.Vector3) => boolean;
  shootHockeyPuck: (playerPos: THREE.Vector3, yaw: number) => void;
  consumeGoalScored: () => boolean;
  isNearMazeChest: (pos: THREE.Vector3) => boolean;
  openMazeChest: () => void;
  isNearUniversytetMetroTrain: (pos: THREE.Vector3) => boolean;
  setUniversytetTrainOffset: (offsetX: number) => void;
  getNearGlobusActivity: (pos: THREE.Vector3) => 'arcade' | 'bowling' | 'cinema' | null;
  triggerBowlingRoll: () => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

const FOUNTAIN_MODES: { label: string; color: number; emissive: number }[] = [
  { label: 'Аквамарин', color: 0x38bdf8, emissive: 0x0284c7 },
  { label: 'Золото Києва', color: 0xfde047, emissive: 0xd97706 },
  { label: 'Північне сяйво', color: 0x34d399, emissive: 0x059669 },
  { label: 'Рожевий захід', color: 0xf472b6, emissive: 0xdb2777 },
];

export function buildKyivExtensions(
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
  ) => unknown,
): KyivExtensionsRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivExtensions';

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
    ornamentGoldMat,
    ornamentRedMat,
    ornamentCyanMat,
    pineGreenMat,
    trunkMat,
    lampBulbMat,
  } = mats;

  const graniteMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.82, metalness: 0.08 }),
  );
  const cobbleMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const snowHillMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.snowGround,
      color: 0xf8fbff,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const blueTrimMat = track(
    new THREE.MeshStandardMaterial({ map: textures.baroqueBluePlaster, color: 0x60a5fa, roughness: 0.5 }),
  );
  const brickMat = track(new THREE.MeshStandardMaterial({ map: textures.facadeBrick, roughness: 0.85 }));
  const emeraldDomeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.baroqueTurquoisePlaster,
      color: 0x059669,
      roughness: 0.32,
      metalness: 0.45,
    }),
  );
  const bronzeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0x5c705e,
      roughness: 0.42,
      metalness: 0.68,
    }),
  );

  const makeTiledMat = (tex: THREE.CanvasTexture, repX: number, repY: number, roughness = 0.6) => {
    const cloned = track(tex.clone());
    cloned.needsUpdate = true;
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.RepeatWrapping;
    cloned.repeat.set(repX, repY);
    cloned.colorSpace = THREE.SRGBColorSpace;
    return track(new THREE.MeshStandardMaterial({ map: cloned, roughness, metalness: 0.08 }));
  };

  const mallFloorMat = makeTiledMat(textures.mallFloorTile, 7, 9, 0.25);
  const mallWallMat = makeTiledMat(textures.mallWallPanel, 8, 2, 0.55);
  const hotelCarpetMat = makeTiledMat(textures.hotelCarpet, 4, 3, 0.88);
  const hotelWoodMat = makeTiledMat(textures.hotelWallWood, 4, 2, 0.62);
  const sophiaWallMat = makeTiledMat(textures.sophiaFacade, 4, 2, 0.78);
  const sophiaBellMat = makeTiledMat(textures.sophiaBellFacade, 1, 1, 0.72);
  const parkTurfMat = makeTiledMat(textures.winterParkTurf, 2, 2, 0.88);

  const makeSignMat = (tex: THREE.CanvasTexture) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.3,
      }),
    );

  const mallStoreAMat = makeSignMat(textures.mallStorefrontA);
  const mallStoreBMat = makeSignMat(textures.mallStorefrontB);
  const mallFoodWallMat = makeSignMat(textures.mallFoodSign);

  // =========================================================================
  // 1. TRUKHANIV ISLAND: ICE HOCKEY RINK + WOODEN SHORE RAMP (x: 122..148)
  // =========================================================================
  const shoreRampGroup = new THREE.Group();
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.16, 4.8)), warmWoodMat);
    step.position.set(148.0 - t * 10.0, -2.14 * t, 17.5);
    step.receiveShadow = true;
    shoreRampGroup.add(step);
  }
  [15.05, 19.95].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 0.12, 0.12)), darkIronMat);
    rail.position.set(143.0, -0.35, rz);
    rail.rotation.z = 0.21;
    shoreRampGroup.add(rail);
  });
  root.add(shoreRampGroup);

  const hockeyGrp = new THREE.Group();
  hockeyGrp.position.set(130, -2.14, 26);
  const hockeyIce = new THREE.Mesh(
    track(new THREE.BoxGeometry(16, 0.08, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbe7ff, roughness: 0.12, metalness: 0.25 })),
  );
  hockeyIce.position.set(0, 0.04, 0);
  hockeyIce.receiveShadow = true;
  const centerCircle = new THREE.Mesh(track(new THREE.RingGeometry(1.9, 2.15, 24)), ornamentRedMat);
  centerCircle.rotation.x = -Math.PI * 0.5;
  centerCircle.position.set(0, 0.09, 0);
  hockeyGrp.add(hockeyIce, centerCircle);

  // Dasher boards (leave East gate open at x = +8, z: -7..-3 -> world z: 19..23!)
  const boardMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
  const boardN = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 0.95, 0.25)), boardMat);
  boardN.position.set(0, 0.48, 8.0);
  const boardS = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 0.95, 0.25)), boardMat);
  boardS.position.set(0, 0.48, -8.0);
  const boardW = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.95, 16.4)), boardMat);
  boardW.position.set(-8.0, 0.48, 0);
  const boardE = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.95, 10.6)), boardMat);
  boardE.position.set(8.0, 0.48, 2.7);
  hockeyGrp.add(boardN, boardS, boardW, boardE);
  colliders.push({ minX: 121.8, maxX: 138.2, minZ: 33.8, maxZ: 34.3, minY: -3, maxY: 0 });
  colliders.push({ minX: 121.8, maxX: 138.2, minZ: 17.7, maxZ: 18.2, minY: -3, maxY: 0 });
  colliders.push({ minX: 121.7, maxX: 122.2, minZ: 17.7, maxZ: 34.3, minY: -3, maxY: 0 });
  colliders.push({ minX: 137.8, maxX: 138.3, minZ: 23.4, maxZ: 34.3, minY: -3, maxY: 0 });

  const hockeySignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.0, 4.6)), makeSignMat(textures.hockeySign));
  hockeySignBoard.position.set(8.1, 2.3, -5.3);
  const hkArchL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6)), darkIronMat);
  hkArchL.position.set(8.1, 1.3, -7.7);
  const hkArchR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6)), darkIronMat);
  hkArchR.position.set(8.1, 1.3, -2.9);
  hockeyGrp.add(hockeySignBoard, hkArchL, hkArchR);

  // Two hockey goals (North z = +6.5 -> 32.5, South z = -6.5 -> 19.5)
  const buildGoal = (gz: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.08, gz);
    const postL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6)), ornamentRedMat);
    postL.position.set(-1.35, 0.65, 0);
    const postR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6)), ornamentRedMat);
    postR.position.set(1.35, 0.65, 0);
    const crossBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 6)), ornamentRedMat);
    crossBar.rotation.z = Math.PI * 0.5;
    crossBar.position.set(0, 1.3, 0);
    const netBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.25, 0.9)), clearGlassMat);
    netBox.position.set(0, 0.62, gz > 0 ? 0.45 : -0.45);
    g.add(postL, postR, crossBar, netBox);
    hockeyGrp.add(g);
  };
  buildGoal(6.5);
  buildGoal(-6.5);

  const puckMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12)), darkIronMat);
  const puckPos = new THREE.Vector3(130, -2.04, 26);
  const puckVel = new THREE.Vector3(0, 0, 0);
  puckMesh.position.set(0, 0.1, 0);
  hockeyGrp.add(puckMesh);
  registerLight(130, 1.5, 26, 0x7dd3fc, 5.2, 24, 1.4, 1.2);
  root.add(hockeyGrp);

  // =========================================================================
  // 2. TRUKHANIV RIDEABLE AIRBOAT («Аероглісер», docked at x=132, y=-2.14, z=70)
  // =========================================================================
  const airboatGrp = new THREE.Group();
  const airboatPos = new THREE.Vector3(132, -2.14, 70);
  airboatGrp.position.copy(airboatPos);
  const pontoonMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 }));
  const hullMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0xf97316,
      roughness: 0.35,
      metalness: 0.35,
    }),
  );
  const pontoonRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.5, 0.36, 8, 18)), pontoonMat);
  pontoonRing.rotation.x = Math.PI * 0.5;
  pontoonRing.scale.set(0.82, 1.42, 1);
  pontoonRing.position.set(0, 0.36, 0);
  const abDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.22, 3.6)), hullMat);
  abDeck.position.set(0, 0.45, 0);
  const abSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.45, 0.7)), snowMat);
  abSeat.position.set(0, 0.78, -0.3);
  const fanCage = new THREE.Mesh(track(new THREE.TorusGeometry(0.78, 0.05, 6, 16)), darkIronMat);
  fanCage.position.set(0, 1.35, 1.45);
  const fanPivot = new THREE.Group();
  fanPivot.position.set(0, 1.35, 1.42);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.65, 0.04)), goldMat);
    blade.rotation.z = (b * Math.PI) / 2;
    fanPivot.add(blade);
  }
  const abHeadlight = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 8, 8)), warmGlassMat);
  abHeadlight.position.set(0, 0.72, -1.82);
  airboatGrp.add(pontoonRing, abDeck, abSeat, fanCage, fanPivot, abHeadlight);
  root.add(airboatGrp);

  // =========================================================================
  // 3. ZIPLINE FROM LOOKOUT TOWER MAST (153, 6.85, 85.75) -> LANDING GANTRY (153, 2.75, 14)
  // =========================================================================
  const zipPointA = new THREE.Vector3(153, 6.85, 85.75);
  const zipPointB = new THREE.Vector3(153, 2.75, 14.0);
  const zipDelta = zipPointB.clone().sub(zipPointA);
  const zipLength = zipDelta.length();
  const zipMid = zipPointA.clone().add(zipPointB).multiplyScalar(0.5);

  const zipCable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, zipLength, 8)), darkIronMat);
  zipCable.position.copy(zipMid);
  zipCable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), zipDelta.clone().normalize());

  // Upper Lookout Tower Anchor Mast (x=153, z=85.75, rising cleanly from tower deck y=5.4 to y=7.1)
  const zipTopMast = new THREE.Group();
  zipTopMast.position.set(153, 5.4, 85.75);
  [-0.95, 0.95].forEach((ox) => {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.85, 0.18)), darkIronMat);
    post.position.set(ox, 0.85, 0);
    zipTopMast.add(post);
  });
  const zipTopBeam = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.2, 0.24)), ornamentGoldMat);
  zipTopBeam.position.set(0, 1.5, 0);
  const zipTopPulley = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 12)), goldMat);
  zipTopPulley.rotation.z = Math.PI * 0.5;
  zipTopPulley.position.set(0, 1.45, 0);
  zipTopMast.add(zipTopBeam, zipTopPulley);

  // Lower Landing A-Frame Gantry & Wooden Platform at (153, 0, 14.0)
  const zipLandingGrp = new THREE.Group();
  zipLandingGrp.position.set(153, 0, 14.0);
  const zipLandingDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.22, 4.2)), woodFloorMat);
  zipLandingDeck.position.set(0, 0.11, 0);
  zipLandingDeck.receiveShadow = true;
  // Exit steps going gently south (z: -2.1 -> -3.3) to snow ground
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.09, 0.42)), warmWoodMat);
    step.position.set(0, 0.14 - s * 0.05, -2.25 - s * 0.38);
    zipLandingGrp.add(step);
  }
  [-1.55, 1.55].forEach((ox) => {
    const legA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 3.05, 8)), darkIronMat);
    legA.position.set(ox, 1.45, 0.42);
    legA.rotation.x = 0.25;
    const legB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 3.05, 8)), darkIronMat);
    legB.position.set(ox, 1.45, -0.42);
    legB.rotation.x = -0.25;
    zipLandingGrp.add(legA, legB);
  });
  const zipCrossBeam = new THREE.Mesh(track(new THREE.BoxGeometry(3.5, 0.22, 0.26)), ornamentGoldMat);
  zipCrossBeam.position.set(0, 2.75, 0);
  const zipStopPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.45, 0.35)), ornamentRedMat);
  zipStopPad.position.set(0, 2.75, -0.1);
  zipLandingGrp.add(zipLandingDeck, zipCrossBeam, zipStopPad);
  colliders.push({ minX: 151.1, maxX: 151.8, minZ: 13.3, maxZ: 14.7, maxY: 3.5 });
  colliders.push({ minX: 154.2, maxX: 154.9, minZ: 13.3, maxZ: 14.7, maxY: 3.5 });

  const zipTrolley = new THREE.Group();
  const trolleyCar = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.26, 0.62)), ornamentGoldMat);
  const zipStrap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6)), darkIronMat);
  zipStrap.position.set(0, -0.32, 0);
  const zipHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 6)), darkIronMat);
  zipHandle.rotation.z = Math.PI * 0.5;
  zipHandle.position.set(0, -0.58, 0);
  zipTrolley.add(trolleyCar, zipStrap, zipHandle);
  zipTrolley.position.copy(zipPointA);
  root.add(zipCable, zipTopMast, zipLandingGrp, zipTrolley);
  registerLight(153, 3.2, 14.0, 0xfbbf24, 4.8, 16, 1.5, 1.2);

  // =========================================================================
  // 4. HUSKY PARK, DOG SLED & MANGAL BBQ GAZEBO (x: 166..198, z: 24..44)
  // =========================================================================
  const huskyPark = new THREE.Group();
  // Perimeter log fence leaving wide West gate open at x = 166, z: 31..37
  const fPostGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 1.15, 6));
  const addFenceRail = (fx: number, fz: number, w: number, d: number) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.12, d)), warmWoodMat);
    rail.position.set(fx, 0.78, fz);
    huskyPark.add(rail);
  };
  addFenceRail(181, 24, 30, 0.14); // South fence
  addFenceRail(181, 44, 30, 0.14); // North fence
  addFenceRail(196, 34, 0.14, 20); // East fence
  addFenceRail(166, 27.5, 0.14, 7); // West South half
  addFenceRail(166, 40.5, 0.14, 7); // West North half
  colliders.push({ minX: 165.8, maxX: 196.2, minZ: 23.8, maxZ: 24.3, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 196.2, minZ: 43.7, maxZ: 44.2, maxY: 2.2 });
  colliders.push({ minX: 195.8, maxX: 196.3, minZ: 23.8, maxZ: 44.2, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 166.3, minZ: 23.8, maxZ: 31.0, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 166.3, minZ: 37.0, maxZ: 44.2, maxY: 2.2 });

  const huskyArchL = new THREE.Mesh(fPostGeo, warmWoodMat);
  huskyArchL.scale.y = 2.8;
  huskyArchL.position.set(166, 1.6, 31.0);
  const huskyArchR = new THREE.Mesh(fPostGeo, warmWoodMat);
  huskyArchR.scale.y = 2.8;
  huskyArchR.position.set(166, 1.6, 37.0);
  const huskySign = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.05, 5.4)), makeSignMat(textures.huskySign));
  huskySign.position.set(166, 3.15, 34.0);
  huskyPark.add(huskyArchL, huskyArchR, huskySign);

  // Build 3 animated huskies inside the park
  const huskyGreyMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 }));
  const huskyWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  const huskyBlueEyeMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  interface HuskyAnim { grp: THREE.Group; tail: THREE.Mesh; head: THREE.Group; basePos: THREE.Vector3; phase: number; }
  const huskies: HuskyAnim[] = [];
  const makeHuskyMesh = (hx: number, hz: number, yaw: number, phase: number, addToAnim = true) => {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, hz);
    hg.rotation.y = yaw;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.38, 0.76)), huskyGreyMat);
    body.position.set(0, 0.44, 0);
    const belly = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.14, 0.68)), huskyWhiteMat);
    belly.position.set(0, 0.28, 0);
    const head = new THREE.Group();
    head.position.set(0, 0.66, -0.4);
    const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.28, 0.32)), huskyGreyMat);
    const snout = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.15, 0.2)), huskyWhiteMat);
    snout.position.set(0, -0.05, -0.2);
    const earL = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.15, 4)), huskyGreyMat);
    earL.position.set(-0.09, 0.2, 0.04);
    const earR = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.15, 4)), huskyGreyMat);
    earR.position.set(0.09, 0.2, 0.04);
    const eyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 6, 6)), huskyBlueEyeMat);
    eyeL.position.set(-0.07, 0.03, -0.16);
    const eyeR = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 6, 6)), huskyBlueEyeMat);
    eyeR.position.set(0.07, 0.03, -0.16);
    head.add(skull, snout, earL, earR, eyeL, eyeR);
    const legGeoH = track(new THREE.CylinderGeometry(0.05, 0.04, 0.28, 6));
    [[-0.12, -0.25], [0.12, -0.25], [-0.12, 0.25], [0.12, 0.25]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeoH, huskyWhiteMat);
      leg.position.set(lx, 0.14, lz);
      hg.add(leg);
    });
    const tail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.36, 6)), huskyWhiteMat);
    tail.position.set(0, 0.62, 0.44);
    tail.rotation.x = -0.65;
    hg.add(body, belly, head, tail);
    if (addToAnim) {
      huskies.push({ grp: hg, tail, head, basePos: new THREE.Vector3(hx, 0, hz), phase });
    }
    return hg;
  };
  huskyPark.add(makeHuskyMesh(173, 30, -0.8, 0.0));
  huskyPark.add(makeHuskyMesh(175, 38, -2.1, 1.4));
  huskyPark.add(makeHuskyMesh(179, 32, 0.5, 2.7));

  // Rideable Dog Sled + 2 Lead Huskies circling the track (center 180, 34, rx 8.5, rz 6.2)
  const sledGrp = new THREE.Group();
  const sledRunnerL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.08, 2.2)), darkIronMat);
  sledRunnerL.position.set(-0.45, 0.04, 0);
  const sledRunnerR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.08, 2.2)), darkIronMat);
  sledRunnerR.position.set(0.45, 0.04, 0);
  const sledSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.14, 1.4)), warmWoodMat);
  sledSeat.position.set(0, 0.28, 0.1);
  const sledBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.72, 0.1)), warmWoodMat);
  sledBack.position.set(0, 0.62, 0.75);
  const harnessL = makeHuskyMesh(-0.45, -1.9, 0, 0, false);
  const harnessR = makeHuskyMesh(0.45, -1.9, 0, 0, false);
  sledGrp.add(sledRunnerL, sledRunnerR, sledSeat, sledBack, harnessL, harnessR);
  huskyPark.add(sledGrp);

  // Mangal BBQ Gazebo inside East edge of clearing (x = 192, z = 35, open West!)
  const mangalGrp = new THREE.Group();
  mangalGrp.position.set(192, 0, 35);
  const mDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.12, 5.2)), woodFloorMat);
  mDeck.position.set(0, 0.06, 0);
  [[-2.0, -2.3], [2.0, -2.3], [-2.0, 2.3], [2.0, 2.3]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 3.0, 0.22)), warmWoodMat);
    p.position.set(px, 1.5, pz);
    mangalGrp.add(p);
  });
  const mRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.4, 4)), brickMat);
  mRoof.rotation.y = Math.PI * 0.25;
  mRoof.position.set(0, 3.7, 0);
  const mSnowRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.85, 0.5, 4)), snowMat);
  mSnowRoof.rotation.y = Math.PI * 0.25;
  mSnowRoof.position.set(0, 4.15, 0);
  const mGrill = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.9, 1.8)), darkIronMat);
  mGrill.position.set(1.2, 0.55, 0);
  const mEmber = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.75, 0.12, 1.6)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316 })),
  );
  mEmber.position.set(1.2, 1.02, 0);
  const mSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.88, 3.6)), makeSignMat(textures.mangalSign));
  mSign.position.set(-2.1, 2.75, 0);
  const mVendor = createNpcPerson({ coatColor: 0x7c2d12, apronColor: 0xfef3c7, hatColor: 0x0f172a, yaw: Math.PI * 0.5 });
  mVendor.group.position.set(0.3, 0.08, 1.3);
  disposables.push(mVendor);
  mangalGrp.add(mDeck, mRoof, mSnowRoof, mGrill, mEmber, mSign, mVendor.group);
  huskyPark.add(mangalGrp);
  registerLight(191.5, 2.4, 35, 0xff9d47, 5.8, 18, 1.4, 1.4);
  shopZones.push({
    x: 190.5,
    y: 0,
    z: 35.0,
    radius: 3.4,
    info: {
      shopId: 'trukhaniv_mangal',
      title: 'Мангальна альтанка · Труханів',
      cashierName: 'Шеф Тарас',
      items: [
        { id: 'mangal_shashlik', name: 'Гарячий шашлик з мангалу', price: 140, hpRestore: 55, kind: 'food' },
        { id: 'mangal_potato', name: 'Картопля з вогню з зеленню', price: 75, hpRestore: 30, kind: 'food' },
        { id: 'mangal_glint', name: 'Пряний глінтвейн з апельсином', price: 85, hpRestore: 35, kind: 'drink' },
      ],
    },
  });
  root.add(huskyPark);

  // =========================================================================
  // 5. DEER & SQUIRREL GLADE WITH FEEDER (x: 174..188, z: 82..90)
  // =========================================================================
  const deerGlade = new THREE.Group();
  const deerMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
  const antlerMat = track(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 }));
  const hayMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.9 }));
  const feederBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.85, 0.9)), warmWoodMat);
  feederBase.position.set(181, 0.42, 86);
  const feederHay = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.35, 0.75)), hayMat);
  feederHay.position.set(181, 0.92, 86);
  const feederRoof = new THREE.Mesh(track(new THREE.ConeGeometry(1.3, 0.7, 4)), snowMat);
  feederRoof.rotation.y = Math.PI * 0.25;
  feederRoof.position.set(181, 2.0, 86);
  deerGlade.add(feederBase, feederHay, feederRoof);
  colliders.push({ minX: 180.1, maxX: 181.9, minZ: 85.4, maxZ: 86.6, maxY: 2.5 });

  const deerHeads: THREE.Group[] = [];
  [
    [178.5, 86.0, -Math.PI * 0.5],
    [183.5, 86.0, Math.PI * 0.5],
  ].forEach(([dx, dz, yaw]) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);
    dg.rotation.y = yaw;
    const dBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.52, 1.15)), deerMat);
    dBody.position.set(0, 0.88, 0);
    const dHead = new THREE.Group();
    dHead.position.set(0, 1.25, -0.58);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 0.45, 7)), deerMat);
    neck.rotation.x = 0.45;
    const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.24, 0.4)), deerMat);
    skull.position.set(0, 0.25, -0.15);
    const antL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 5)), antlerMat);
    antL.position.set(-0.1, 0.5, -0.05);
    antL.rotation.z = 0.35;
    const antR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 5)), antlerMat);
    antR.position.set(0.1, 0.5, -0.05);
    antR.rotation.z = -0.35;
    dHead.add(neck, skull, antL, antR);
    [[-0.16, -0.4], [0.16, -0.4], [-0.16, 0.4], [0.16, 0.4]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.04, 0.65, 6)), deerMat);
      l.position.set(lx, 0.32, lz);
      dg.add(l);
    });
    dg.add(dBody, dHead);
    deerHeads.push(dHead);
    deerGlade.add(dg);
  });
  // Two winter squirrels on stumps
  const sqMat = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 }));
  [[176.5, 83.2], [185.0, 88.5]].forEach(([sx, sz]) => {
    const stump = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.6, 8)), trunkMat);
    stump.position.set(sx, 0.3, sz);
    const sqBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 8)), sqMat);
    sqBody.position.set(sx, 0.72, sz);
    const sqTail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.1, 0.34, 6)), sqMat);
    sqTail.position.set(sx, 0.84, sz + 0.16);
    sqTail.rotation.x = 0.5;
    deerGlade.add(stump, sqBody, sqTail);
  });
  root.add(deerGlade);

  // =========================================================================
  // 6. WALKABLE SNOW MAZE + TREASURE CHEST (x: 168..194, z: -22..-4)
  // =========================================================================
  const mazeGrp = new THREE.Group();
  const addMazeWall = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(w, 2.0, d)), snowMat);
    wall.position.set((minX + maxX) * 0.5, 1.0, (minZ + maxZ) * 0.5);
    wall.castShadow = true;
    wall.receiveShadow = true;
    mazeGrp.add(wall);
    colliders.push({ minX, maxX, minZ, maxZ, maxY: 2.5 });
  };
  // Outer walls (West entry open at z: -15..-11!)
  addMazeWall(168, 194, -22.5, -21.5); // South
  addMazeWall(168, 194, -4.5, -3.5);   // North
  addMazeWall(193, 194, -22.5, -3.5);  // East
  addMazeWall(168, 169, -22.5, -15.0); // West South wing
  addMazeWall(168, 169, -11.0, -3.5);  // West North wing
  // Inner maze baffles (all corridors >= 3.2m wide!)
  addMazeWall(173.5, 174.5, -18.0, -8.0);
  addMazeWall(179.0, 180.0, -21.5, -12.0);
  addMazeWall(184.5, 185.5, -14.0, -4.5);
  addMazeWall(188.5, 189.5, -18.5, -10.5);

  const chestGrp = new THREE.Group();
  chestGrp.position.set(190.8, 0, -13.0);
  const chestBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.65, 0.8)), warmWoodMat);
  chestBase.position.set(0, 0.32, 0);
  const chestTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.14, 0.86)), goldMat);
  chestTrim.position.set(0, 0.58, 0);
  const chestLid = new THREE.Group();
  chestLid.position.set(0.55, 0.65, 0);
  const lidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.25, 0.8)), goldMat);
  lidMesh.position.set(-0.55, 0.12, 0);
  chestLid.add(lidMesh);
  chestGrp.add(chestBase, chestTrim, chestLid);
  mazeGrp.add(chestGrp);
  registerLight(190.8, 1.8, -13.0, 0xfde047, 5.5, 16, 1.4, 1.4);
  root.add(mazeGrp);

  // =========================================================================
  // 7. SCULPTED SNOWY SKI JUMP MOUNTAIN HILL (x: 184..216, z: 84..108, top y = 7.5)
  // =========================================================================
  const skiHillGeo = track(new THREE.PlaneGeometry(34, 24, 26, 20));
  skiHillGeo.rotateX(-Math.PI / 2);
  const skPos = skiHillGeo.attributes.position;
  for (let i = 0; i < skPos.count; i++) {
    const wx = skPos.getX(i) + 200; // 183..217
    const wz = skPos.getZ(i) + 96;  // 84..108
    const nFade = wz > 102 ? 1 - THREE.MathUtils.smoothstep(wz, 102, 107.5) : 1;
    const sFade = wz < 92.5 ? THREE.MathUtils.smoothstep(wz, 84.5, 92.5) : 1;
    const eFade = wx > 206.8 ? 1 - THREE.MathUtils.smoothstep(wx, 206.8, 213.4) : 1;
    const wRamp = THREE.MathUtils.smoothstep(wx, 185.0, 202.0);
    let h = 7.42 * wRamp * nFade * sFade * eFade;
    if (wx >= 185 && wx <= 207.5 && wz >= 93.2 && wz <= 102.2) {
      if (wx >= 202) h = 7.36;
      else if (wz >= 99) h = THREE.MathUtils.clamp((wx - 192) / 10, 0, 1) * 7.36;
      else {
        const tS = THREE.MathUtils.clamp((wx - 185) / 17, 0, 1);
        h = tS * tS * (3 - 2 * tS) * 7.36;
      }
    }
    if (wx >= 213.5) h = 0;
    skPos.setY(i, Math.max(0, h));
  }
  skiHillGeo.computeVertexNormals();
  const skiHillMesh = new THREE.Mesh(skiHillGeo, snowHillMat);
  skiHillMesh.position.set(200, 0, 96);
  skiHillMesh.receiveShadow = true;
  root.add(skiHillMesh);
  colliders.push({ minX: 207.2, maxX: 213.2, minZ: 86.0, maxZ: 106.0, maxY: 7.5 });

  // Wooden stair steps up south side (x: 192..202, z = 100.6) & Ski Jump Arch
  for (let s = 0; s < 18; s++) {
    const t = (s + 0.5) / 18;
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.2, 2.8)), warmWoodMat);
    st.position.set(192 + t * 10, t * 7.4, 100.6);
    root.add(st);
  }
  const skiArchGrp = new THREE.Group();
  skiArchGrp.position.set(203.2, 7.5, 96.0);
  const skPL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6)), ornamentCyanMat);
  skPL.position.set(0, 1.6, -2.1);
  const skPR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6)), ornamentCyanMat);
  skPR.position.set(0, 1.6, 2.1);
  const skSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.0, 4.6)), makeSignMat(textures.skiJumpSign));
  skSign.position.set(0, 3.05, 0);
  skiArchGrp.add(skPL, skPR, skSign);
  root.add(skiArchGrp);
  // Slalom gates along west chute
  [198, 193, 188].forEach((gx, i) => {
    const gy = ((gx - 185) / 17) ** 2 * (3 - 2 * ((gx - 185) / 17)) * 7.5;
    [-2.1, 2.1].forEach((dz) => {
      const pole = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6)),
        i % 2 === 0 ? ornamentRedMat : ornamentCyanMat,
      );
      pole.position.set(gx, gy + 0.9, 96 + dz);
      root.add(pole);
    });
  });

  // =========================================================================
  // 8. ROPE CANOPY WALK («Мотузковий парк», x: 173..201, z: 121.8..126.2, y = 2.8)
  // =========================================================================
  const ropePark = new THREE.Group();
  const rpWestRamp = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.16, 3.6)), warmWoodMat);
  rpWestRamp.position.set(176.0, 1.4, 124.0);
  rpWestRamp.rotation.z = 0.44;
  const rpEastRamp = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.16, 3.6)), warmWoodMat);
  rpEastRamp.position.set(198.0, 1.4, 124.0);
  rpEastRamp.rotation.z = -0.44;
  const rpBridge = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.18, 3.4)), woodFloorMat);
  rpBridge.position.set(187.0, 2.74, 124.0);
  [179, 187, 195].forEach((tx) => {
    [-1.75, 1.75].forEach((tz) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8)), trunkMat);
      post.position.set(tx, 2.1, 124 + tz);
      ropePark.add(post);
    });
  });
  [-1.65, 1.65].forEach((tz) => {
    const ropeRail = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.08, 0.08)), ornamentGoldMat);
    ropeRail.position.set(187, 3.65, 124 + tz);
    ropePark.add(ropeRail);
  });
  ropePark.add(rpWestRamp, rpEastRamp, rpBridge);
  root.add(ropePark);

  // =========================================================================
  // 9. MAIDAN: GLAVPOSHTAMT («Головпоштамт», x: 15.8, z: -180.5, open West)
  // =========================================================================
  const postGrp = new THREE.Group();
  postGrp.position.set(15.8, 0, -180.5);
  const pFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.14, 11.6)), marbleFloorMat);
  pFloor.position.set(0, 0.07, 0);
  const pBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 6.2, 11.8)), creamStoneMat);
  pBack.position.set(4.9, 3.1, 0);
  const pN = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 6.2, 0.5)), creamStoneMat);
  pN.position.set(0, 3.1, 5.7);
  const pS = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 6.2, 0.5)), creamStoneMat);
  pS.position.set(0, 3.1, -5.7);
  const pFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 6.2, 3.4)), creamStoneMat);
  pFrontN.position.set(-4.9, 3.1, 4.1);
  const pFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 6.2, 3.4)), creamStoneMat);
  pFrontS.position.set(-4.9, 3.1, -4.1);
  const pHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 2.2, 5.2)), creamStoneMat);
  pHeader.position.set(-4.9, 5.1, 0);
  const pRoof = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 0.65, 12.6)), snowMat);
  pRoof.position.set(0, 6.45, 0);
  const pSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 6.2)), makeSignMat(textures.glavposhtamtSign));
  pSign.position.set(-5.3, 4.65, 0);
  const pClock = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 16)), warmGlassMat);
  pClock.rotation.z = Math.PI * 0.5;
  pClock.position.set(-5.3, 5.9, 0);
  const pCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.1, 5.2)), warmWoodMat);
  pCounter.position.set(2.4, 0.6, 0);
  const pClerk = createNpcPerson({ coatColor: 0x1e3a8a, apronColor: 0xfacc15, hatColor: 0x0f172a, yaw: Math.PI * 0.5 });
  pClerk.group.position.set(3.5, 0.08, 0);
  disposables.push(pClerk);
  postGrp.add(pFloor, pBack, pN, pS, pFrontN, pFrontS, pHeader, pRoof, pSign, pClock, pCounter, pClerk.group);
  root.add(postGrp);
  registerLight(15.2, 3.8, -180.5, 0xffe4b5, 6.0, 20, 1.4, 3.0);
  colliders.push({ minX: 20.4, maxX: 21.1, minZ: -186.5, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 21.1, minZ: -175.1, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 21.1, minZ: -186.5, maxZ: -185.9, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 11.2, minZ: -186.5, maxZ: -183.0, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 11.2, minZ: -178.0, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 17.4, maxX: 19.0, minZ: -183.2, maxZ: -177.8, maxY: 2.5 });
  shopZones.push({
    x: 16.4,
    y: 0,
    z: -180.5,
    radius: 3.6,
    info: {
      shopId: 'glavposhtamt',
      title: 'Головпоштамт · Листівки та Пошта',
      cashierName: 'Операторка Соломія',
      items: [
        { id: 'postcard_maidan', name: 'Листівка Насті з Майдану', price: 90, hpRestore: 0, kind: 'postcard' },
        { id: 'post_chocolate', name: 'Гарячий шоколад поштарів', price: 65, hpRestore: 28, kind: 'drink' },
        { id: 'post_gingerbread', name: 'Медовий київський пряник', price: 55, hpRestore: 22, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 10. SCULPTED INSTYTUTSKA HILL + HOTEL «УКРАЇНА» 3-FLOOR INTERIOR & PANORAMIC BALCONY
  //     1F (y=4.2): Lobby & Lift | 2F (y=8.4): Panorama Cafe & VIP Suite | 3F (y=12.6): Sky Lounge & Balcony
  // =========================================================================
  const hotelHillGeo = track(new THREE.PlaneGeometry(34, 18, 22, 14));
  hotelHillGeo.rotateX(-Math.PI / 2);
  const hhPos = hotelHillGeo.attributes.position;
  for (let i = 0; i < hhPos.count; i++) {
    const wx = hhPos.getX(i) - 8;    // -25..+9
    const wz = hhPos.getZ(i) - 234;  // -243..-225
    const xFade = 1 - THREE.MathUtils.smoothstep(Math.abs(wx + 8), 8.5, 16.5);
    const nFade = wz > -233 ? 1 - THREE.MathUtils.smoothstep(wz, -233, -226.5) : 1;
    const sFade = wz < -239 ? 1 - THREE.MathUtils.smoothstep(-239 - wz, 0, 3.8) : 1;
    let h = 4.15 * xFade * nFade * sFade;
    if (wx >= -12.5 && wx <= -3.5 && wz >= -232.8 && wz <= -227.0) {
      h = THREE.MathUtils.clamp((-227.0 - wz) / 5.8, 0, 1) * 4.08;
    } else if (wx >= -17 && wx <= 1 && wz >= -241 && wz <= -232.8) {
      h = 4.08;
    }
    hhPos.setY(i, Math.max(0, h));
  }
  hotelHillGeo.computeVertexNormals();
  const hotelHillMesh = new THREE.Mesh(hotelHillGeo, snowHillMat);
  hotelHillMesh.position.set(-8, 0, -234);
  hotelHillMesh.receiveShadow = true;
  root.add(hotelHillMesh);

  // Granite retaining podium + front steps up to Hotel Terrace (y = 4.2)
  const hRetainer = new THREE.Mesh(track(new THREE.BoxGeometry(18.4, 4.18, 9.4)), graniteMat);
  hRetainer.position.set(-8, 2.09, -237.2);
  const hTerraceFloor = new THREE.Mesh(track(new THREE.BoxGeometry(18.6, 0.16, 9.6)), marbleFloorMat);
  hTerraceFloor.position.set(-8, 4.18, -237.2);
  root.add(hRetainer, hTerraceFloor);
  for (let s = 0; s < 12; s++) {
    const t = (s + 0.5) / 12;
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.36, 0.52)), graniteMat);
    st.position.set(-8, t * 4.15 - 0.12, -227.0 - t * 5.8);
    root.add(st);
  }

  // Hotel group origin (-8, 4.2, -237.2): x in [-9..+9], z in [-4.5..+4.5]
  const hotelGrp = new THREE.Group();
  hotelGrp.position.set(-8, 4.2, -237.2);

  // Outer perimeter shell walls across 3 interior floors (height 12.8m)
  const hWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 13.0, 9.2)), creamStoneMat);
  hWallW.position.set(-8.9, 6.5, 0);
  const hWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 13.0, 9.2)), creamStoneMat);
  hWallE.position.set(8.9, 6.5, 0);
  const hBack = new THREE.Mesh(track(new THREE.BoxGeometry(18.4, 13.2, 0.7)), creamStoneMat);
  hBack.position.set(0, 6.6, -4.4);
  // Front facade pillars flanking wide central entrance (local x: -3.5..+3.5 -> world -11.5..-4.5)
  const hFrontW = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 12.8, 0.55)), creamStoneMat);
  hFrontW.position.set(-6.3, 6.4, 4.35);
  const hFrontE = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 12.8, 0.55)), creamStoneMat);
  hFrontE.position.set(6.3, 6.4, 4.35);
  // 2F Front Glass Bay Window (above 1F doorway y: 4.2..8.4)
  const hFront2FGlass = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 3.8, 0.2)), clearGlassMat);
  hFront2FGlass.position.set(0, 6.2, 4.35);
  const hFront1FHeader = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 0.55, 0.55)), creamStoneMat);
  hFront1FHeader.position.set(0, 4.05, 4.35);
  const hFront3FHeader = new THREE.Mesh(track(new THREE.BoxGeometry(7.4, 0.7, 0.55)), creamStoneMat);
  hFront3FHeader.position.set(0, 12.35, 4.35);
  // Upper crown & spire (height 13m -> 22m)
  const hTowerTop = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 5.2, 7.6)), creamStoneMat);
  hTowerTop.position.set(0, 15.6, -0.4);
  const hCrown = new THREE.Mesh(track(new THREE.ConeGeometry(1.75, 4.6, 4)), goldMat);
  hCrown.rotation.y = Math.PI * 0.25;
  hCrown.position.set(0, 20.5, -0.4);
  const hotelSign = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.15, 0.22)), makeSignMat(textures.hotelUkraineSign));
  hotelSign.position.set(0, 13.5, 4.65);

  // ---- 1F: HOTEL GRAND LOBBY (local y = 0, world y = 4.2) ----
  const h1FFloor = new THREE.Mesh(track(new THREE.BoxGeometry(17.8, 0.12, 8.6)), marbleFloorMat);
  h1FFloor.position.set(0, 0.04, 0);
  const h1FDesk = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.05, 1.0)), hotelWoodMat);
  h1FDesk.position.set(2.2, 0.55, -2.5);
  const h1FReceptionist = createNpcPerson({ coatColor: 0x1e293b, apronColor: 0xfacc15, hatColor: -1, yaw: 0 });
  h1FReceptionist.group.position.set(2.2, 0.08, -3.35);
  const h1FLobbyTree = new THREE.Mesh(track(new THREE.ConeGeometry(0.75, 2.5, 8)), pineGreenMat);
  h1FLobbyTree.position.set(-3.2, 1.4, -2.4);
  const h1FTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.22, 0)), ornamentGoldMat);
  h1FTreeStar.position.set(-3.2, 2.75, -2.4);
  const h1FSofa = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.72, 0.95)), hotelCarpetMat);
  h1FSofa.position.set(-2.2, 0.42, 1.6);
  const hLiftPad = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 16)), ornamentCyanMat);
  hLiftPad.position.set(0, 0.08, 1.0);
  const hLiftFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 12.6, 0.25)), clearGlassMat);
  hLiftFrame.position.set(0, 6.3, -0.35);
  disposables.push(h1FReceptionist);

  // West Interior Carpeted Staircase 1F -> 2F (world x: -16.0..-12.8 -> local -8.0..-4.8; z: -234.2 -> -240.2 -> local +3.0 -> -3.0)
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.26, 0.46)), hotelCarpetMat);
    step.position.set(-6.4, t * 4.2, 3.0 - t * 6.0);
    hotelGrp.add(step);
  }
  const hStair1Rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.85, 7.2)), darkIronMat);
  hStair1Rail.position.set(-5.0, 2.55, 0);
  hStair1Rail.rotation.x = 0.61;

  // ---- 2F: RESTAURANT & VIP SUITE (local y = 4.2, world y = 8.4) ----
  // Floor slab leaves West stair cutout open (local x: -8.2..-4.7, z: -3.2..+3.2)
  const h2FCenter = new THREE.Mesh(track(new THREE.BoxGeometry(13.2, 0.22, 8.6)), hotelCarpetMat);
  h2FCenter.position.set(1.9, 4.1, 0);
  const h2FWestLanding = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.22, 1.3)), hotelCarpetMat);
  h2FWestLanding.position.set(-6.5, 4.1, -3.7);
  // 2F Restaurant Bar & Tables (East-Center)
  const h2FBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.05, 4.0)), hotelWoodMat);
  h2FBar.position.set(3.2, 4.75, -1.2);
  const h2FChef = createNpcPerson({ coatColor: 0xf8fafc, apronColor: 0x0f172a, hatColor: -1, yaw: -Math.PI * 0.5 });
  h2FChef.group.position.set(3.9, 4.25, -1.2);
  const h2FGuest = createNpcPerson({ coatColor: 0x9f1239, hatColor: -1, seated: true, yaw: Math.PI });
  h2FGuest.group.position.set(1.0, 4.25, 1.6);
  disposables.push(h2FChef, h2FGuest);
  const h2FTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.65, 0.78, 12)), warmWoodMat);
  h2FTable.position.set(1.0, 4.62, 1.0);
  // 2F VIP Hotel Suite (Center-West zone, bed + nightstand + lamp)
  const h2FBed = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.6, 2.4)), snowMat);
  h2FBed.position.set(-2.2, 4.52, -2.5);
  const h2FHeadboard = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 1.3, 0.2)), hotelWoodMat);
  h2FHeadboard.position.set(-2.2, 4.9, -3.75);
  const h2FLiftPad = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 16)), ornamentCyanMat);
  hLiftPad.receiveShadow = true;
  h2FLiftPad.position.set(0, 4.26, 1.0);

  // East Interior Staircase 2F -> 3F (world x: -3.2..0.0 -> local +4.8..+8.0; z: -240.2 -> -234.2 -> local -3.0 -> +3.0)
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.26, 0.46)), hotelCarpetMat);
    step.position.set(6.4, 4.2 + t * 4.2, -3.0 + t * 6.0);
    hotelGrp.add(step);
  }
  const hStair2Rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.85, 7.2)), darkIronMat);
  hStair2Rail.position.set(5.0, 6.75, 0);
  hStair2Rail.rotation.x = -0.61;

  // ---- 3F: SKY LOUNGE & PANORAMIC BALCONY OVERLOOKING MAIDAN (local y = 8.4, world y = 12.6) ----
  // Floor slab leaves East stair cutout open (local x: +4.7..+8.2, z: -3.2..+3.2)
  const h3FWestCenter = new THREE.Mesh(track(new THREE.BoxGeometry(13.2, 0.22, 8.6)), hotelWoodMat);
  h3FWestCenter.position.set(-1.9, 8.3, 0);
  const h3FEastLanding = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.22, 1.3)), hotelWoodMat);
  h3FEastLanding.position.set(6.5, 8.3, 3.7);
  const h3FCeil = new THREE.Mesh(track(new THREE.BoxGeometry(18.2, 0.35, 9.2)), creamStoneMat);
  h3FCeil.position.set(0, 12.85, 0);
  const h3FLiftPad = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 16)), ornamentCyanMat);
  h3FLiftPad.position.set(0, 8.46, 1.0);
  const h3FSofa = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.72, 1.0)), hotelCarpetMat);
  h3FSofa.position.set(-3.2, 8.8, -2.5);
  const h3FCoffeeTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.45, 0.85)), warmWoodMat);
  h3FCoffeeTable.position.set(-3.2, 8.65, -1.2);
  // 16m Panoramic Balcony (world x: -15.8..-0.2 -> local -7.8..+7.8, world z: -233..-228.5 -> local +4.2..+8.7)
  const hBalconyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(15.8, 0.28, 4.8)), marbleFloorMat);
  hBalconyFloor.position.set(0, 8.28, 6.45);
  const hBalcRailFront = new THREE.Mesh(track(new THREE.BoxGeometry(15.8, 0.95, 0.14)), darkIronMat);
  hBalcRailFront.position.set(0, 8.9, 8.75);
  const hBalcRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.95, 4.8)), darkIronMat);
  hBalcRailW.position.set(-7.8, 8.9, 6.45);
  const hBalcRailE = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.95, 4.8)), darkIronMat);
  hBalcRailE.position.set(7.8, 8.9, 6.45);
  const hBalcScope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 8)), goldMat);
  hBalcScope.rotation.x = Math.PI * 0.45;
  hBalcScope.position.set(0, 9.45, 8.35);
  const hBalcScopePost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 8)), darkIronMat);
  hBalcScopePost.position.set(0, 8.95, 8.35);

  hotelGrp.add(
    hWallW, hWallE, hBack, hFrontW, hFrontE, hFront2FGlass, hFront1FHeader, hFront3FHeader,
    hTowerTop, hCrown, hotelSign,
    h1FFloor, h1FDesk, h1FReceptionist.group, h1FLobbyTree, h1FTreeStar, h1FSofa, hLiftPad, hLiftFrame, hStair1Rail,
    h2FCenter, h2FWestLanding, h2FBar, h2FChef.group, h2FGuest.group, h2FTable, h2FBed, h2FHeadboard, h2FLiftPad, hStair2Rail,
    h3FWestCenter, h3FEastLanding, h3FCeil, h3FLiftPad, h3FSofa, h3FCoffeeTable,
    hBalconyFloor, hBalcRailFront, hBalcRailW, hBalcRailE, hBalcScope, hBalcScopePost,
  );
  root.add(hotelGrp);
  registerLight(-8, 7.2, -236.5, 0xfde68a, 6.0, 22, 1.4, 3.8);
  registerLight(-8, 11.4, -236.5, 0xffe4b5, 6.0, 22, 1.4, 3.8);
  registerLight(-8, 15.6, -234.0, 0xfde047, 6.0, 24, 1.4, 3.2);

  // Exterior + Floor-Aware Colliders for Hotel Ukraine 3-floor interior
  colliders.push({ minX: -17.3, maxX: -16.4, minZ: -242.0, maxZ: -232.6, minY: 3.5, maxY: 22 });
  colliders.push({ minX: 0.4, maxX: 1.3, minZ: -242.0, maxZ: -232.6, minY: 3.5, maxY: 22 });
  colliders.push({ minX: -17.3, maxX: 1.3, minZ: -242.2, maxZ: -241.0, minY: 3.5, maxY: 22 });
  // Front wall piers (leaving central doorway x: -11.5..-4.5 open on 1F and 3F; closed with glass on 2F!)
  colliders.push({ minX: -17.2, maxX: -11.5, minZ: -233.2, maxZ: -232.5, minY: 3.5, maxY: 22 });
  colliders.push({ minX: -4.5, maxX: 1.2, minZ: -233.2, maxZ: -232.5, minY: 3.5, maxY: 22 });
  colliders.push({ minX: -11.6, maxX: -4.4, minZ: -233.2, maxZ: -232.5, minY: 7.4, maxY: 11.8 }); // 2F bay glass
  // Interior 1F reception desk
  colliders.push({ minX: -8.0, maxX: -3.6, minZ: -240.3, maxZ: -239.0, minY: 3.8, maxY: 6.5 });
  // Interior 2F bar counter & bed
  colliders.push({ minX: -5.4, maxX: -4.1, minZ: -240.5, maxZ: -236.2, minY: 7.8, maxY: 10.5 });
  colliders.push({ minX: -11.4, maxX: -9.0, minZ: -241.0, maxZ: -238.4, minY: 7.8, maxY: 10.5 });
  // Balcony outer railings on 3F
  colliders.push({ minX: -16.1, maxX: 0.1, minZ: -228.7, maxZ: -228.2, minY: 11.8, maxY: 15 });

  shopZones.push({
    x: -4.8,
    y: 8.4,
    z: -238.4,
    radius: 3.6,
    info: {
      shopId: 'hotel_ukraine_2f',
      title: 'Готель «Україна» · Панорамний ресторан (2 пов.)',
      cashierName: 'Шеф-сомельє Олег',
      items: [
        { id: 'hotel_borsh', name: 'Фірмовий борщ з пампушками', price: 145, hpRestore: 55, kind: 'food' },
        { id: 'hotel_kyiv_cutlet', name: 'Котлета по-київськи з пюре', price: 195, hpRestore: 70, kind: 'food' },
        { id: 'hotel_espresso', name: 'Подвійне еспресо «Хрещатик»', price: 70, hpRestore: 30, kind: 'drink' },
      ],
    },
  });

  // =========================================================================
  // 11. ENLARGED TEXTURED UNDERGROUND MALL «ГЛОБУС» (x: -32..+4, z: -229..-182, y = -5.8)
  //     Central Maidan Entrance (-8, z: -191.5..-202.5) + North Entrance (-23, z: -172..-183)
  // =========================================================================
  const globusGrp = new THREE.Group();

  const buildGlobusEntrance = (gx: number, gzStart: number, label: string) => {
    const gzEnd = gzStart - 11.0;
    const zMid = (gzStart + gzEnd) * 0.5;
    const wallL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.2, 11.2)), graniteMat);
    wallL.position.set(gx - 2.6, 1.4, zMid);
    const wallR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.2, 11.2)), graniteMat);
    wallR.position.set(gx + 2.6, 1.4, zMid);
    const archGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.75, 2.75, 11.2, 16, 1, false, 0, Math.PI)),
      clearGlassMat,
    );
    archGlass.rotation.z = Math.PI * 0.5;
    archGlass.rotation.y = Math.PI * 0.5;
    archGlass.position.set(gx, 2.9, zMid);
    const sign = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.95, 0.22)), makeSignMat(textures.globusSign));
    sign.position.set(gx, 3.6, gzStart - 0.1);
    globusGrp.add(wallL, wallR, archGlass, sign);
    colliders.push({ minX: gx - 2.95, maxX: gx - 2.35, minZ: gzEnd - 0.3, maxZ: gzStart + 0.3, minY: -5.8, maxY: 5.0 });
    colliders.push({ minX: gx + 2.35, maxX: gx + 2.95, minZ: gzEnd - 0.3, maxZ: gzStart + 0.3, minY: -5.8, maxY: 5.0 });

    // Granite step-by-step descending stairs with handrails
    for (let s = 0; s < 18; s++) {
      const t = (s + 0.5) / 18;
      const st = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.32, 0.64)), graniteMat);
      st.position.set(gx, -t * 5.8 - 0.08, gzStart - 0.7 - t * 10.1);
      globusGrp.add(st);
    }
    [-2.2, 2.2].forEach((rx) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.85, 11.6)), goldMat);
      rail.position.set(gx + rx, -2.55, zMid - 0.3);
      rail.rotation.x = 0.51;
      globusGrp.add(rail);
    });
    registerLight(gx, 2.4, gzStart - 1.5, 0xfff3d6, 5.4, 18, 1.4, 3.2);
    void label;
  };

  // Portal 1: Central Maidan Entrance right next to the Monument (x = -8.0, z: -191.5 -> -202.5)
  buildGlobusEntrance(-8.0, -191.8, 'Central');
  // Portal 2: North Dome Entrance (x = -23.0, z: -172.0 -> -183.0)
  buildGlobusEntrance(-23.0, -172.2, 'North');

  // Huge 36m x 47m Underground Atrium Hall (x: -32.2..+4.2 -> cx -14.0, w 36.4; z: -229.2..-181.5 -> cz -205.35, d 47.7)
  const gMallFloor = new THREE.Mesh(track(new THREE.BoxGeometry(36.8, 0.22, 48.0)), mallFloorMat);
  gMallFloor.position.set(-14.0, -5.91, -205.35);
  gMallFloor.receiveShadow = true;
  const gMallCeil = new THREE.Mesh(track(new THREE.BoxGeometry(36.8, 0.28, 48.0)), mallWallMat);
  gMallCeil.position.set(-14.0, -1.35, -205.35);
  // Warm Atrium Skylight Oculus Wells inside ceiling
  [[-21.0, -216.0], [-5.0, -216.0], [-14.0, -196.0]].forEach(([ox, oz]) => {
    const oculus = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.4, 0.25, 18)), warmGlassMat);
    oculus.position.set(ox, -1.52, oz);
    globusGrp.add(oculus);
  });

  const gWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 48.0)), mallWallMat);
  gWallW.position.set(-32.2, -3.6, -205.35);
  const gWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 48.0)), mallWallMat);
  gWallE.position.set(4.2, -3.6, -205.35);
  const gWallS = new THREE.Mesh(track(new THREE.BoxGeometry(36.8, 4.6, 0.45)), mallWallMat);
  gWallS.position.set(-14.0, -3.6, -229.2);
  // North wall broken around North Stairs (x: -25.4..-20.6)
  const gWallNW = new THREE.Mesh(track(new THREE.BoxGeometry(7.0, 4.6, 0.45)), mallWallMat);
  gWallNW.position.set(-28.7, -3.6, -181.5);
  const gWallNC = new THREE.Mesh(track(new THREE.BoxGeometry(25.2, 4.6, 0.45)), mallWallMat);
  gWallNC.position.set(-8.0, -3.6, -181.5);

  // Illuminated Textured Boutique Vitrines lining West & East Galleries + Foodcourt Backlight Wall
  [-222.0, -212.0, -202.0, -190.0].forEach((vz, idx) => {
    const vitW = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.4, 7.2)), idx % 2 === 0 ? mallStoreAMat : mallStoreBMat);
    vitW.position.set(-31.85, -3.9, vz);
    globusGrp.add(vitW);
  });
  [-222.0, -212.0, -202.0].forEach((vz, idx) => {
    const vitE = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.4, 7.2)), idx % 2 === 0 ? mallFoodWallMat : mallStoreBMat);
    vitE.position.set(3.85, -3.9, vz);
    globusGrp.add(vitE);
  });
  const gSouvenirWall = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 3.4, 0.2)), mallStoreAMat);
  gSouvenirWall.position.set(-14.0, -3.9, -228.8);

  // Atrium Structural Columns
  [[-21.0, -220.0], [-7.0, -220.0], [-21.0, -208.0], [-21.0, -190.0], [-1.0, -190.0]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.48, 4.5, 10)), marbleFloorMat);
    col.position.set(px, -3.6, pz);
    globusGrp.add(col);
  });

  // Central Indoor Festive Christmas Tree & Atrium Bench Lounge at (-14.0, -5.8, -214.0)
  const gTreeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 8)), trunkMat);
  gTreeTrunk.position.set(-14.0, -5.35, -214.0);
  const gTree1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.65, 2.2, 10)), pineGreenMat);
  gTree1.position.set(-14.0, -4.1, -214.0);
  const gTree2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 1.8, 10)), pineGreenMat);
  gTree2.position.set(-14.0, -3.0, -214.0);
  const gTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.32, 0)), ornamentGoldMat);
  gTreeStar.position.set(-14.0, -1.95, -214.0);
  const gBench1 = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.46, 0.72)), warmWoodMat);
  gBench1.position.set(-14.0, -5.56, -210.5);
  benchSpots.push({ x: -14.0, y: -5.8, z: -210.5, yaw: 0 });

  // 3 Branded Service Counters + Staff NPCs + Strolling Mall Shoppers
  const gBoutiqueCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.05, 5.2)), hotelWoodMat);
  gBoutiqueCounter.position.set(-29.5, -5.25, -196.0);
  const gFoodCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.05, 5.2)), brickMat);
  gFoodCounter.position.set(1.6, -5.25, -212.0);
  const gSouvenirCounter = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 1.05, 1.3)), warmWoodMat);
  gSouvenirCounter.position.set(-14.0, -5.25, -226.4);

  const gClerkB = createNpcPerson({ coatColor: 0xbe185d, hatColor: 0xfef3c7, yaw: -Math.PI * 0.5 });
  gClerkB.group.position.set(-30.5, -5.78, -196.0);
  const gClerkF = createNpcPerson({ coatColor: 0x0f766e, apronColor: 0xfacc15, yaw: Math.PI * 0.5 });
  gClerkF.group.position.set(2.55, -5.78, -212.0);
  const gClerkS = createNpcPerson({ coatColor: 0x1d4ed8, apronColor: 0xfef3c7, yaw: Math.PI });
  gClerkS.group.position.set(-14.0, -5.78, -227.3);

  interface MallStroller { npc: ReturnType<typeof createNpcPerson>; baseX: number; baseZ: number; spanZ: number; speed: number; phase: number; }
  const mallStrollers: MallStroller[] = [
    { npc: createNpcPerson({ coatColor: 0x334155, hatColor: 0xf59e0b }), baseX: -17.5, baseZ: -206.0, spanZ: 10.0, speed: 0.48, phase: 0.0 },
    { npc: createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0x38bdf8 }), baseX: -3.5, baseZ: -214.0, spanZ: 9.0, speed: 0.42, phase: 1.9 },
    { npc: createNpcPerson({ coatColor: 0x4c1d95, hatColor: 0xfef3c7 }), baseX: -25.0, baseZ: -215.0, spanZ: 8.5, speed: 0.45, phase: 3.3 },
  ];
  mallStrollers.forEach((ms) => {
    ms.npc.group.position.set(ms.baseX, -5.78, ms.baseZ);
    globusGrp.add(ms.npc.group);
    disposables.push(ms.npc);
  });
  disposables.push(gClerkB, gClerkF, gClerkS);

  globusGrp.add(
    gMallFloor, gMallCeil, gWallW, gWallE, gWallS, gWallNW, gWallNC, gSouvenirWall,
    gTreeTrunk, gTree1, gTree2, gTreeStar, gBench1,
    gBoutiqueCounter, gFoodCounter, gSouvenirCounter,
    gClerkB.group, gClerkF.group, gClerkS.group,
  );

  // Underground Globus Entertainment Zone: Arcade Cabinets, Bowling Lane & Mini Cinema Hall
  const arcadeScreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 }),
  );
  const arcadePinkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.4 }),
  );
  [-28.8, -26.4, -24.0].forEach((ax, idx) => {
    const cab = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.0, 1.0)), darkIronMat);
    cab.position.set(ax, -4.8, -219.5);
    const scr = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.72, 0.12)), idx % 2 === 0 ? arcadeScreenMat : arcadePinkMat);
    scr.position.set(ax, -4.45, -218.96);
    globusGrp.add(cab, scr);
  });

  // Bowling Lane along East-South side (x: -4.0..+2.8, z: -224.0)
  const bLane = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.08, 10.5)), warmWoodMat);
  bLane.position.set(-2.6, -5.76, -221.0);
  const bBall = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.24, 12, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.18, metalness: 0.25 })),
  );
  bBall.position.set(-2.6, -5.48, -216.6);
  const bPins: THREE.Mesh[] = [];
  const pinMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }));
  [[0, 0], [-0.32, -0.4], [0.32, -0.4], [-0.6, -0.8], [0, -0.8], [0.6, -0.8]].forEach(([dx, dz]) => {
    const pin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 8)), pinMat);
    pin.position.set(-2.6 + dx, -5.45, -224.8 + dz);
    bPins.push(pin);
    globusGrp.add(pin);
  });
  globusGrp.add(bLane, bBall);

  // Underground Globus Mini Cinema Hall (x: -28.0..-20.0, z: -206.0)
  const cineScreen = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 2.8, 5.8)),
    track(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x60a5fa, emissiveIntensity: 0.95 })),
  );
  cineScreen.position.set(-31.5, -3.7, -206.5);
  [-28.8, -27.2].forEach((sx) => {
    const row = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.52, 4.4)), brickMat);
    row.position.set(sx, -5.54, -206.5);
    globusGrp.add(row);
  });
  globusGrp.add(cineScreen);
  let bowlingRollTimer = 0;

  root.add(globusGrp);

  // Globus Atrium Lighting
  registerLight(-21.0, -2.1, -196.0, 0xfff3d6, 7.0, 26, 1.2, 5.5);
  registerLight(-4.0, -2.1, -214.0, 0xffeed0, 7.0, 26, 1.2, 5.5);
  registerLight(-16.0, -2.1, -222.0, 0xbae6fd, 6.4, 24, 1.2, 4.8);

  // Counter colliders inside Globus (strictly under ceiling y < -1.5!)
  colliders.push({ minX: -30.3, maxX: -28.7, minZ: -198.7, maxZ: -193.3, minY: -6.2, maxY: -3.2 });
  colliders.push({ minX: 0.8, maxX: 2.4, minZ: -214.7, maxZ: -209.3, minY: -6.2, maxY: -3.2 });
  colliders.push({ minX: -16.7, maxX: -11.3, minZ: -227.1, maxZ: -225.7, minY: -6.2, maxY: -3.2 });
  colliders.push({ minX: -15.4, maxX: -12.6, minZ: -215.4, maxZ: -212.6, minY: -6.2, maxY: -1.8 });

  shopZones.push({
    x: -27.8,
    y: -5.8,
    z: -196.0,
    radius: 3.8,
    info: {
      shopId: 'globus_boutique',
      title: 'ТЦ «Глобус» · Зимовий Бутік',
      cashierName: 'Стиліст Аліна',
      items: [
        { id: 'outfit_n_parka', name: 'Смарагдова парка для Микити', price: 280, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'emerald_parka' },
        { id: 'outfit_n_tux', name: 'Святковий темно-бордовий костюм', price: 360, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'festive_crimson' },
        { id: 'outfit_na_gold', name: 'Золотиста шубка для Насті', price: 320, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'champagne_coat' },
        { id: 'outfit_na_ruby', name: 'Рубінове пальто для Насті', price: 340, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'ruby_velvet' },
        { id: 'outfit_glasses', name: 'Стильні зимові окуляри (для обох)', price: 140, hpRestore: 0, kind: 'outfit', outfitTarget: 'both', outfitId: 'sunglasses' },
      ],
    },
  });
  shopZones.push({
    x: -0.2,
    y: -5.8,
    z: -212.0,
    radius: 3.8,
    info: {
      shopId: 'globus_food',
      title: 'ТЦ «Глобус» · Зимовий Фудкорт',
      cashierName: 'Бариста Марк',
      items: [
        { id: 'gf_cake', name: 'Шматочок «Київського торта»', price: 110, hpRestore: 45, kind: 'food' },
        { id: 'gf_burger', name: 'Бріош-бургер з сиром', price: 135, hpRestore: 52, kind: 'food' },
        { id: 'gf_matcha', name: 'Теплий матча-лате', price: 80, hpRestore: 32, kind: 'drink' },
      ],
    },
  });
  shopZones.push({
    x: -14.0,
    y: -5.8,
    z: -224.2,
    radius: 3.8,
    info: {
      shopId: 'globus_souvenirs',
      title: 'ТЦ «Глобус» · Подарунки та Книгарня',
      cashierName: 'Консультант Іван',
      items: [
        { id: 'gs_scarf', name: 'Синьо-жовтий в’язаний плед', price: 160, hpRestore: 20, kind: 'gift' },
        { id: 'gs_cocoa', name: 'Подарунковий какао-набір', price: 95, hpRestore: 35, kind: 'drink' },
        { id: 'gs_cookie', name: 'Набір імбирних пряників «Київ»', price: 110, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 12. MAIDAN CONCERT STAGE LIVE, FOUNTAINS, CAROUSEL, PHOTO & DART BOOTHS
  // =========================================================================
  const stageGrp = new THREE.Group();
  stageGrp.position.set(-33.5, 0, -194.5);
  const stageDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 0.95, 11.5)), darkIronMat);
  stageDeck.position.set(0, 0.48, 0);
  const stageRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.45, 12.0)), blueTrimMat);
  stageRoof.position.set(0, 5.4, 0);
  [-5.6, 5.6].forEach((sz) => {
    const pF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8)), darkIronMat);
    pF.position.set(2.9, 3.2, sz);
    const pB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8)), darkIronMat);
    pB.position.set(-2.9, 3.2, sz);
    stageGrp.add(pF, pB);
  });
  const stageSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.15, 7.6)), makeSignMat(textures.concertStageSign));
  stageSign.position.set(3.4, 4.95, 0);
  const bandSinger = createNpcPerson({ coatColor: 0xbe123c, hatColor: 0xfde047, yaw: -Math.PI * 0.5 });
  bandSinger.group.position.set(1.2, 0.96, 0);
  const bandGuitar = createNpcPerson({ coatColor: 0x1d4ed8, hatColor: 0x0f172a, yaw: -Math.PI * 0.5 });
  bandGuitar.group.position.set(-0.2, 0.96, -2.5);
  const bandSynth = createNpcPerson({ coatColor: 0x047857, hatColor: 0xfef3c7, yaw: -Math.PI * 0.5 });
  bandSynth.group.position.set(-0.2, 0.96, 2.5);
  disposables.push(bandSinger, bandGuitar, bandSynth);
  const stageBeamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const stageBeams: THREE.Mesh[] = [];
  [-3.2, 0, 3.2].forEach((bz) => {
    const beam = new THREE.Mesh(track(new THREE.ConeGeometry(1.6, 5.2, 12, 1, true)), stageBeamMat);
    beam.position.set(3.2, 3.4, bz);
    beam.rotation.z = -0.5;
    beam.visible = false;
    stageGrp.add(beam);
    stageBeams.push(beam);
  });
  stageGrp.add(stageDeck, stageRoof, stageSign, bandSinger.group, bandGuitar.group, bandSynth.group);
  root.add(stageGrp);
  colliders.push({ minX: -36.9, maxX: -30.1, minZ: -200.4, maxZ: -188.6, maxY: 6.5 });
  registerLight(-28.5, 4.5, -194.5, 0xf472b6, 6.2, 24, 1.4, 2.0);

  // Color-changing Ice Fountains flanking Independence Monument at (-16.5, -210) and (0.5, -210)
  let fountainModeIdx = 0;
  const fountainWaterMat = track(
    new THREE.MeshStandardMaterial({
      color: FOUNTAIN_MODES[0].color,
      emissive: FOUNTAIN_MODES[0].emissive,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.3,
    }),
  );
  const fountainJets: THREE.Mesh[] = [];
  [[-16.5, -210], [0.5, -210]].forEach(([fx, fz]) => {
    const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.9, 0.65, 20)), graniteMat);
    basin.position.set(fx, 0.32, fz);
    const pool = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 18)), fountainWaterMat);
    pool.position.set(fx, 0.62, fz);
    const jet = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 2.8, 12)), fountainWaterMat);
    jet.position.set(fx, 2.0, fz);
    fountainJets.push(jet);
    root.add(basin, pool, jet);
    colliders.push({ minX: fx - 2.8, maxX: fx + 2.8, minZ: fz - 2.8, maxZ: fz + 2.8, maxY: 3.5 });
  });

  // Rideable 8-Horse Festive Carousel at (-31.5, 0, -228)
  const carouselGrp = new THREE.Group();
  carouselGrp.position.set(-31.5, 0, -228);
  const carBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.8, 4.0, 0.32, 24)), warmWoodMat);
  carBase.position.set(0, 0.16, 0);
  const carCenterPillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.5, 4.0, 12)), goldMat);
  carCenterPillar.position.set(0, 2.1, 0);
  const carRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 1.8, 16)), ornamentRedMat);
  carRoof.position.set(0, 4.8, 0);
  const carTrim = new THREE.Mesh(track(new THREE.TorusGeometry(4.0, 0.16, 8, 24)), ornamentGoldMat);
  carTrim.rotation.x = Math.PI * 0.5;
  carTrim.position.set(0, 3.9, 0);
  carouselGrp.add(carBase, carCenterPillar, carRoof, carTrim);
  const carouselPiv = new THREE.Group();
  const horseBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
  const horses: THREE.Group[] = [];
  for (let h = 0; h < 8; h++) {
    const ang = (h / 8) * Math.PI * 2;
    const hGrp = new THREE.Group();
    hGrp.position.set(Math.cos(ang) * 2.7, 1.25, Math.sin(ang) * 2.7);
    hGrp.rotation.y = -ang;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6)), goldMat);
    pole.position.set(0, 0.6, 0);
    const hBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.38, 0.92)), horseBodyMat);
    const hNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.44, 0.26)), h % 2 === 0 ? ornamentGoldMat : ornamentRedMat);
    hNeck.position.set(0, 0.28, -0.36);
    hGrp.add(pole, hBody, hNeck);
    horses.push(hGrp);
    carouselPiv.add(hGrp);
  }
  carouselGrp.add(carouselPiv);
  root.add(carouselGrp);
  registerLight(-31.5, 4.2, -228, 0xffcb77, 5.8, 22, 1.4, 1.8);

  // Glowing Ice Sculptures (-16, 0, -170)
  const iceSculptGrp = new THREE.Group();
  iceSculptGrp.position.set(-16, 0, -170);
  const icePlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.7, 0.55, 12)), graniteMat);
  icePlinth.position.set(0, 0.27, 0);
  const tridentMid = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.3, 0.22)), ornamentCyanMat);
  tridentMid.position.set(0, 1.7, 0);
  const tridentL = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.7, 0.2)), clearGlassMat);
  tridentL.position.set(-0.6, 1.45, 0);
  const tridentR = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.7, 0.2)), clearGlassMat);
  tridentR.position.set(0.6, 1.45, 0);
  iceSculptGrp.add(icePlinth, tridentMid, tridentL, tridentR);
  root.add(iceSculptGrp);
  colliders.push({ minX: -17.6, maxX: -14.4, minZ: -171.6, maxZ: -168.4, maxY: 3.5 });

  // Retro Photo Booth ((1.5, 0, -179), open West) & Balloon-Dart Booth ((1.5, 0, -193), facing West)
  const photoGrp = new THREE.Group();
  photoGrp.position.set(1.5, 0, -179);
  const phBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 2.8, 2.2)), ornamentRedMat);
  phBack.position.set(1.0, 1.4, 0);
  const phN = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.8, 0.3)), ornamentRedMat);
  phN.position.set(0, 1.4, 1.0);
  const phS = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.8, 0.3)), ornamentRedMat);
  phS.position.set(0, 1.4, -1.0);
  const phRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.3, 2.4)), snowMat);
  phRoof.position.set(0, 2.9, 0);
  const phSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.65, 2.4)), makeSignMat(textures.photoBoothSign));
  phSign.position.set(-1.12, 2.55, 0);
  const phFlashMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  const phFlash = new THREE.Mesh(track(new THREE.SphereGeometry(0.35, 8, 8)), phFlashMat);
  phFlash.position.set(0.4, 1.85, 0);
  photoGrp.add(phBack, phN, phS, phRoof, phSign, phFlash);
  root.add(photoGrp);

  const dartGrp = new THREE.Group();
  dartGrp.position.set(1.5, 0, -193);
  const dCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.0, 3.8)), warmWoodMat);
  dCounter.position.set(0, 0.5, 0);
  const dBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 2.4, 3.6)), darkIronMat);
  dBoard.position.set(1.1, 1.6, 0);
  const balloons: { mesh: THREE.Mesh; respawn: number }[] = [];
  for (let b = 0; b < 6; b++) {
    const bl = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.22, 8, 8)),
      b % 3 === 0 ? ornamentRedMat : b % 3 === 1 ? ornamentGoldMat : ornamentCyanMat,
    );
    bl.position.set(0.88, 1.2 + (b % 2) * 0.65, -1.1 + Math.floor(b / 2) * 1.1);
    balloons.push({ mesh: bl, respawn: 0 });
    dartGrp.add(bl);
  }
  dartGrp.add(dCounter, dBoard);
  root.add(dartGrp);
  colliders.push({ minX: 0.7, maxX: 2.8, minZ: -195.0, maxZ: -191.0, maxY: 3.5 });

  // =========================================================================
  // 13. EXPANDED UPPER KYIV (x: -100..-192, z: 26..110, y = 18.0):
  //     ST. SOPHIA 13-DOME CATHEDRAL + 4-TIER BELL TOWER + BOHDAN KHMELNYTSKY MONUMENT + GOLDEN GATE
  // =========================================================================
  const upperKyivHillGeo = track(new THREE.PlaneGeometry(108, 128, 42, 46));
  upperKyivHillGeo.rotateX(-Math.PI / 2);
  const ukPos = upperKyivHillGeo.attributes.position;
  for (let i = 0; i < ukPos.count; i++) {
    const wx = ukPos.getX(i) - 138; // -192..-84
    const wz = ukPos.getZ(i) + 90;  // 26..154
    const nFade = wz > 136.5 ? 1 - THREE.MathUtils.smoothstep(wz, 136.5, 154.0) : 1;
    const sFade = wz < 43.5 ? THREE.MathUtils.smoothstep(wz, 27.0, 43.5) : 1;
    const eFade = wx > -87.5 ? 1 - THREE.MathUtils.smoothstep(wx, -87.5, -84.0) : 1;
    const nwCut = wx < -137.0 && wz > 97.5 ? 1 - THREE.MathUtils.smoothstep(wz, 97.5, 114.0) : 1;
    const outerFade = nFade * sFade * eFade * nwCut;
    let h = 17.85 * outerFade - 0.48 * (1 - outerFade);
    if (wx >= -192 && wx <= -107 && wz >= 42.5 && wz <= 97.5) {
      h = 17.85;
    } else if (wx >= -192 && wx <= -85 && wz >= 53.5 && wz <= 80.5) {
      h = 17.85;
    } else if (wx >= -137 && wx <= -87.5 && wz >= 78.0 && wz <= 136.5) {
      h = 17.85;
    } else if (h > 0.4) {
      h += Math.sin(wx * 0.17 + wz * 0.21) * 0.45 * Math.min(1, h / 12);
    }
    ukPos.setY(i, Math.max(-0.48, h));
  }
  upperKyivHillGeo.computeVertexNormals();
  const upperKyivHillMesh = new THREE.Mesh(upperKyivHillGeo, snowHillMat);
  upperKyivHillMesh.position.set(-138, 0, 90);
  upperKyivHillMesh.receiveShadow = true;
  root.add(upperKyivHillMesh);

  // Expanded Sophia Square Cobblestone Plaza (x: -164..-108, z: 42..92) + Volodymyrska Promenade + Golden Gate Gardens (staggered Y!)
  const sophiaPlazaFloor = new THREE.Mesh(track(new THREE.BoxGeometry(56.5, 0.28, 50.2)), cobbleMat);
  sophiaPlazaFloor.position.set(-136.0, 17.88, 67.0); // top 18.02
  sophiaPlazaFloor.receiveShadow = true;
  const volodymyrProm = new THREE.Mesh(track(new THREE.BoxGeometry(22.0, 0.28, 26.2)), cobbleMat);
  volodymyrProm.position.set(-174.0, 17.86, 67.0); // top 18.00
  volodymyrProm.receiveShadow = true;
  const goldenGardenS = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 0.26, 13.0)), parkTurfMat);
  goldenGardenS.position.set(-173.5, 17.92, 48.8); // top 18.05
  goldenGardenS.receiveShadow = true;
  const goldenGardenN = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 0.26, 17.5)), parkTurfMat);
  goldenGardenN.position.set(-173.5, 17.92, 88.6); // top 18.05
  goldenGardenN.receiveShadow = true;
  const goldenRetainingS = new THREE.Mesh(track(new THREE.BoxGeometry(74.0, 2.8, 1.4)), graniteMat);
  goldenRetainingS.position.set(-145.0, 16.75, 42.4);
  const goldenRetainingN = new THREE.Mesh(track(new THREE.BoxGeometry(58.0, 2.8, 1.4)), graniteMat);
  goldenRetainingN.position.set(-153.0, 16.75, 97.4);
  const toAndrProm = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 0.28, 26.2)), cobbleMat);
  toAndrProm.position.set(-104.5, 17.86, 67.0); // top 18.00
  root.add(
    sophiaPlazaFloor,
    volodymyrProm,
    goldenGardenS,
    goldenGardenN,
    goldenRetainingS,
    goldenRetainingN,
    toAndrProm,
  );

  // St. Sophia's 13-Dome Cathedral along South Plaza (center -138, 18.0, 50.5)
  const sofiaCathedral = new THREE.Group();
  sofiaCathedral.position.set(-138.0, 18.0, 50.5);
  const sofMain = new THREE.Mesh(track(new THREE.BoxGeometry(20.0, 7.6, 12.2)), sophiaWallMat);
  sofMain.position.set(0, 3.8, 0);
  const sofPediment = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 2.8, 4)), sophiaWallMat);
  sofPediment.rotation.y = Math.PI * 0.25;
  sofPediment.scale.set(1.6, 1, 0.35);
  sofPediment.position.set(0, 8.5, 5.9);
  const sofPortico = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 4.6, 1.4)), creamStoneMat);
  sofPortico.position.set(0, 2.3, 6.2);
  sofiaCathedral.add(sofMain, sofPediment, sofPortico);
  // 13 Ukrainian Baroque Domes (1 central gold + 4 gold inner + 8 emerald outer!)
  const domeCoords: { dx: number; dz: number; r: number; h: number; gold: boolean }[] = [
    { dx: 0, dz: 0, r: 2.55, h: 3.4, gold: true },
    { dx: -3.8, dz: -2.6, r: 1.45, h: 2.5, gold: true },
    { dx: 3.8, dz: -2.6, r: 1.45, h: 2.5, gold: true },
    { dx: -3.8, dz: 2.6, r: 1.45, h: 2.5, gold: true },
    { dx: 3.8, dz: 2.6, r: 1.45, h: 2.5, gold: true },
    { dx: -7.4, dz: -3.8, r: 1.05, h: 2.0, gold: false },
    { dx: 7.4, dz: -3.8, r: 1.05, h: 2.0, gold: false },
    { dx: -7.4, dz: 3.8, r: 1.05, h: 2.0, gold: false },
    { dx: 7.4, dz: 3.8, r: 1.05, h: 2.0, gold: false },
    { dx: -7.4, dz: 0, r: 1.0, h: 2.0, gold: false },
    { dx: 7.4, dz: 0, r: 1.0, h: 2.0, gold: false },
    { dx: 0, dz: -4.4, r: 1.1, h: 2.1, gold: false },
    { dx: 0, dz: 4.4, r: 1.1, h: 2.1, gold: false },
  ];
  domeCoords.forEach(({ dx, dz, r, h, gold }) => {
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(r * 0.8, r * 0.86, h, 12)), creamStoneMat);
    drum.position.set(dx, 7.6 + h * 0.5, dz);
    const dome = new THREE.Mesh(
      track(new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68)),
      gold ? goldMat : emeraldDomeMat,
    );
    dome.position.set(dx, 7.6 + h + r * 0.3, dz);
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.3, 0.12)), goldMat);
    cross.position.set(dx, 7.6 + h + r * 1.35, dz);
    sofiaCathedral.add(drum, dome, cross);
  });
  const sSign = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 1.15, 0.22)), makeSignMat(textures.sofiaSign));
  sSign.position.set(0, 5.1, 7.0);
  sofiaCathedral.add(sSign);
  root.add(sofiaCathedral);
  colliders.push({ minX: -148.4, maxX: -127.6, minZ: 44.0, maxZ: 57.6, minY: 16.5, maxY: 36 });

  // 4-Tier Baroque Sophia Bell Tower at East edge (-114.5, 18.0, 77.5) + Swinging Bronze Bell!
  const sophiaBellTower = new THREE.Group();
  sophiaBellTower.position.set(-114.5, 18.0, 77.5);
  const sbTier1 = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 6.2, 6.8)), sophiaBellMat);
  sbTier1.position.set(0, 3.1, 0);
  const sbTier2 = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 5.2, 5.6)), sophiaBellMat);
  sbTier2.position.set(0, 8.8, 0);
  const sbTier3Arch = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 4.4, 4.4)), creamStoneMat);
  sbTier3Arch.position.set(0, 13.6, 0);
  const sbTier4 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.0, 2.3, 3.2, 12)), sophiaBellMat);
  sbTier4.position.set(0, 17.4, 0);
  const sbCupola = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.7)),
    goldMat,
  );
  sbCupola.position.set(0, 19.6, 0);
  const sbSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.45, 3.0, 8)), goldMat);
  sbSpire.position.set(0, 22.8, 0);

  // Swinging Bronze Bell visible inside Front Archway (facing Sophia Square West-North)
  const sophiaBellPivot = new THREE.Group();
  sophiaBellPivot.position.set(-2.5, 3.8, 0);
  const sophiaBellMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.58, 0.85, 12)), goldMat);
  sophiaBellMesh.position.set(0, -0.5, 0);
  const sophiaBellStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.6, 0.2)), darkIronMat);
  sophiaBellStand.position.set(-2.8, 1.3, 0);
  sophiaBellPivot.add(sophiaBellMesh);
  sophiaBellTower.add(sbTier1, sbTier2, sbTier3Arch, sbTier4, sbCupola, sbSpire, sophiaBellStand, sophiaBellPivot);
  root.add(sophiaBellTower);
  colliders.push({ minX: -118.2, maxX: -110.8, minZ: 73.8, maxZ: 81.2, minY: 16.5, maxY: 42 });

  // Central Bohdan Khmelnytsky Equestrian Monument (-136.0, 18.0, 70.0)
  const bohdanMon = new THREE.Group();
  bohdanMon.position.set(-136.0, 18.0, 70.0);
  const bmSteps = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 4.9, 0.65, 20)), graniteMat);
  bmSteps.position.set(0, 0.32, 0);
  const bmPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 3.4, 3.6)), graniteMat);
  bmPedestal.position.set(0, 2.35, 0);
  const bmPlaque = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.75, 0.14)), goldMat);
  bmPlaque.position.set(0, 2.5, 1.84);
  const bmHorse = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 1.15, 2.6)), bronzeMat);
  bmHorse.position.set(0, 4.75, 0);
  bmHorse.rotation.x = -0.18;
  const bmHorseNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 1.2, 8)), bronzeMat);
  bmHorseNeck.position.set(0, 5.55, 1.05);
  bmHorseNeck.rotation.x = 0.55;
  const bmHetman = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.38, 1.35, 8)), bronzeMat);
  bmHetman.position.set(0, 5.85, -0.1);
  const bmHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.25, 10, 10)), bronzeMat);
  bmHead.position.set(0, 6.72, -0.1);
  const bmBulava = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 6)), goldMat);
  bmBulava.position.set(0.42, 6.45, 0.45);
  bmBulava.rotation.set(0.65, 0, -0.45);
  bohdanMon.add(bmSteps, bmPedestal, bmPlaque, bmHorse, bmHorseNeck, bmHetman, bmHead, bmBulava);
  root.add(bohdanMon);
  colliders.push({ minX: -138.2, maxX: -133.8, minZ: 67.5, maxZ: 72.5, minY: 16.5, maxY: 28 });

  // Sophia Square Festive Pine Tree + Upper Kyiv Perimeter Townhouses (z = 88.5, x = -152..-126)
  const sfTree = new THREE.Group();
  sfTree.position.set(-152.0, 18.0, 74.0);
  const sft1 = new THREE.Mesh(track(new THREE.ConeGeometry(2.4, 3.8, 10)), pineGreenMat);
  sft1.position.set(0, 2.5, 0);
  const sft2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.75, 3.2, 10)), pineGreenMat);
  sft2.position.set(0, 4.6, 0);
  const sft3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 2.4, 10)), pineGreenMat);
  sft3.position.set(0, 6.5, 0);
  const sftStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42, 0)), ornamentGoldMat);
  sftStar.position.set(0, 7.9, 0);
  sfTree.add(sft1, sft2, sft3, sftStar);
  root.add(sfTree);
  colliders.push({ minX: -154.0, maxX: -150.0, minZ: 72.0, maxZ: 76.0, minY: 16.5, maxY: 27 });

  [[-154.0, 88.5, 11.0, 9.0, 0x991b1b], [-141.0, 88.5, 11.0, 10.5, 0x1e3a8a], [-128.0, 88.5, 10.5, 8.5, 0x0f766e]].forEach(([hx, hz, hw, hh]) => {
    const hMesh = new THREE.Mesh(track(new THREE.BoxGeometry(hw, hh, 6.4)), creamStoneMat);
    hMesh.position.set(hx, 18.0 + hh * 0.5, hz);
    const hRoof = new THREE.Mesh(track(new THREE.BoxGeometry(hw + 0.4, 0.9, 6.8)), brickMat);
    hRoof.position.set(hx, 18.0 + hh + 0.45, hz);
    root.add(hMesh, hRoof);
    colliders.push({ minX: hx - hw * 0.5, maxX: hx + hw * 0.5, minZ: hz - 3.3, maxZ: hz + 3.3, minY: 16.5, maxY: 18 + hh + 2 });
  });

  registerLight(-136, 23, 66, 0xffe4b5, 6.2, 34, 1.3, 2.2);
  registerLight(-116, 22, 76, 0xfde68a, 5.8, 26, 1.3, 2.0);
  registerLight(-150, 22, 74, 0xfca5a5, 5.5, 24, 1.3, 1.6);
  benchSpots.push({ x: -130, y: 18.0, z: 79.5, yaw: Math.PI });
  benchSpots.push({ x: -146, y: 18.0, z: 62.5, yaw: 0 });

  // Golden Gate («Золоті Ворота», x = -172, y = 18.0, z = 68, open 7m center archway z: 64.5..71.5!)
  const gateGrp = new THREE.Group();
  gateGrp.position.set(-172, 18.0, 68.0);
  const gatePierS = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 7.2, 5.2)), brickMat);
  gatePierS.position.set(0, 3.6, -6.1);
  const gatePierN = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 7.2, 5.2)), brickMat);
  gatePierN.position.set(0, 3.6, 6.1);
  const gateArchSpan = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 2.8, 17.4)), brickMat);
  gateArchSpan.position.set(0, 8.4, 0);
  const gateChapel = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 4.2, 6.2)), creamStoneMat);
  gateChapel.position.set(0, 11.8, 0);
  const gateDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65)), goldMat);
  gateDome.position.set(0, 14.3, 0);
  const gateSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.15, 6.4)), makeSignMat(textures.goldenGateSign));
  gateSign.position.set(3.4, 6.8, 0);
  gateGrp.add(gatePierS, gatePierN, gateArchSpan, gateChapel, gateDome, gateSign);
  root.add(gateGrp);
  colliders.push({ minX: -175.3, maxX: -168.7, minZ: 58.8, maxZ: 64.5, minY: 16.5, maxY: 32 });
  colliders.push({ minX: -175.3, maxX: -168.7, minZ: 71.5, maxZ: 77.2, minY: 16.5, maxY: 32 });
  registerLight(-168, 22, 68, 0xfbbf24, 5.8, 26, 1.3, 1.5);

  // =========================================================================
  // 14. LANDSCAPE ALLEY («ПЕЙЗАЖНА АЛЕЯ», x: -136..-88, y = 18.0, z: 92..136)
  // =========================================================================
  const peizazhnaGrp = new THREE.Group();
  const peizFloor = new THREE.Mesh(track(new THREE.BoxGeometry(49.0, 0.28, 45.0)), cobbleMat);
  peizFloor.position.set(-112.0, 17.86, 114.0); // top 18.00
  peizFloor.receiveShadow = true;
  const peizLawn = new THREE.Mesh(track(new THREE.BoxGeometry(36.0, 0.26, 30.0)), parkTurfMat);
  peizLawn.position.set(-112.0, 17.92, 116.0); // top 18.05, clear of peizFloor
  peizLawn.receiveShadow = true;
  const peizConnector = new THREE.Mesh(track(new THREE.BoxGeometry(24.0, 0.28, 14.0)), cobbleMat);
  peizConnector.position.set(-112.0, 17.84, 86.0); // top 17.98
  peizConnector.receiveShadow = true;
  peizazhnaGrp.add(peizFloor, peizLawn, peizConnector);

  // Podil Overlook Balustrade along North (z = 135.8) & East (x = -88.2) cliffs
  const pzWallN = new THREE.Mesh(track(new THREE.BoxGeometry(48.6, 1.15, 0.45)), graniteMat);
  pzWallN.position.set(-112.0, 18.58, 135.8);
  const pzWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.15, 44.0)), graniteMat);
  pzWallE.position.set(-88.2, 18.58, 114.0);
  const pzWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.15, 38.0)), graniteMat);
  pzWallW.position.set(-136.0, 18.58, 117.0);
  peizazhnaGrp.add(pzWallN, pzWallE, pzWallW);
  colliders.push({ minX: -136.5, maxX: -87.5, minZ: 135.4, maxZ: 136.6, minY: 17, maxY: 22 });
  colliders.push({ minX: -88.6, maxX: -87.4, minZ: 92.0, maxZ: 136.5, minY: 17, maxY: 22 });
  colliders.push({ minX: -136.5, maxX: -135.3, minZ: 97.5, maxZ: 136.5, minY: 17, maxY: 22 });

  // Entrance Mosaic Rainbow Arch & «Пейзажна алея» Sign (x = -112, z = 96.5)
  const archCols = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x38bdf8, 0x8b5cf6];
  const peizArch = new THREE.Group();
  peizArch.position.set(-112.0, 18.0, 96.5);
  archCols.forEach((col, ci) => {
    const seg = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.8 - ci * 0.22, 0.14, 8, 20, Math.PI)),
      track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })),
    );
    seg.position.set(0, 2.2, 0);
    peizArch.add(seg);
  });
  const peizArchPillarL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.5, 2.6, 8)), creamStoneMat);
  peizArchPillarL.position.set(-3.8, 1.3, 0);
  const peizArchPillarR = peizArchPillarL.clone();
  peizArchPillarR.position.x = 3.8;
  const peizSignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 1.05, 0.2)), makeSignMat(textures.peizazhnaSign));
  peizSignBoard.position.set(0, 5.4, 0);
  peizazhnaGrp.add(peizArch, peizArchPillarL, peizArchPillarR, peizSignBoard);

  // Iconic Curved Mosaic Cat-Centipede Bench (sittable!) centered around (-120, 18, 118)
  const mosaicCyanMat = track(new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35 }));
  const mosaicPinkMat = track(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 }));
  const mosaicYellowMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
  const catGrp = new THREE.Group();
  catGrp.position.set(-121.0, 18.0, 116.5);
  const catHead = new THREE.Mesh(track(new THREE.SphereGeometry(1.45, 14, 12)), mosaicCyanMat);
  catHead.position.set(0, 1.55, -2.5);
  const catEarL = new THREE.Mesh(track(new THREE.ConeGeometry(0.45, 0.9, 4)), mosaicPinkMat);
  catEarL.position.set(-0.75, 2.85, -2.5);
  const catEarR = catEarL.clone();
  catEarR.position.x = 0.75;
  const catSmile = new THREE.Mesh(track(new THREE.TorusGeometry(0.65, 0.12, 6, 12, Math.PI)), ornamentRedMat);
  catSmile.position.set(0, 1.45, -3.72);
  catSmile.rotation.z = Math.PI;
  catGrp.add(catHead, catEarL, catEarR, catSmile);
  for (let s = 0; s < 7; s++) {
    const segMat = s % 3 === 0 ? mosaicYellowMat : s % 3 === 1 ? mosaicPinkMat : mosaicCyanMat;
    const bodySeg = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.75, 1.55)), segMat);
    const sx = Math.sin(s * 0.32) * 1.45;
    const sz = -0.8 + s * 1.35;
    bodySeg.position.set(sx, 0.55, sz);
    bodySeg.rotation.y = Math.cos(s * 0.32) * 0.28;
    const backSeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.85, 1.3)), segMat);
    backSeg.position.set(sx - 0.55, 1.05, sz);
    backSeg.rotation.y = bodySeg.rotation.y;
    catGrp.add(bodySeg, backSeg);
  }
  peizazhnaGrp.add(catGrp);
  benchSpots.push({ x: -120.2, y: 18.0, z: 117.6, yaw: -Math.PI * 0.5 });
  benchSpots.push({ x: -119.8, y: 18.0, z: 121.2, yaw: -Math.PI * 0.5 });
  colliders.push({ minX: -122.4, maxX: -119.4, minZ: 113.0, maxZ: 125.0, minY: 17, maxY: 22 });

  // Little Prince & Fox Mosaic Sculpture on Pedestal (-101.5, 18, 122)
  const princePed = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.75, 1.3, 12)), creamStoneMat);
  princePed.position.set(-101.5, 18.65, 122.0);
  const princeBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.45, 1.3, 8)), mosaicYellowMat);
  princeBody.position.set(-101.5, 19.95, 122.0);
  const princeScarf = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.18, 0.32)), ornamentGoldMat);
  princeScarf.position.set(-101.2, 20.5, 122.2);
  const princeHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.34, 10, 8)), mosaicYellowMat);
  princeHead.position.set(-101.5, 20.85, 122.0);
  const foxMesh = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.85, 6)), ornamentRedMat);
  foxMesh.position.set(-100.7, 19.72, 121.4);
  peizazhnaGrp.add(princePed, princeBody, princeScarf, princeHead, foxMesh);
  colliders.push({ minX: -103.3, maxX: -99.7, minZ: 120.2, maxZ: 123.8, minY: 17, maxY: 22 });

  // «Кав'ярня Пейзажка» Cozy Kiosk (-132.5, 18, 114, facing East)
  const pzCafe = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 3.2, 5.4)), warmWoodMat);
  pzCafe.position.set(-132.5, 19.6, 114.0);
  const pzCafeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.5, 4)), ornamentRedMat);
  pzCafeRoof.position.set(-132.5, 21.95, 114.0);
  pzCafeRoof.rotation.y = Math.PI * 0.25;
  const pzCafeWin = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.2, 3.2)), warmGlassMat);
  pzCafeWin.position.set(-130.35, 19.6, 114.0);
  const pzCafeSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.85, 4.4)), makeSignMat(textures.peizazhnaCafeSign));
  pzCafeSign.position.set(-130.3, 21.1, 114.0);
  peizazhnaGrp.add(pzCafe, pzCafeRoof, pzCafeWin, pzCafeSign);
  colliders.push({ minX: -134.8, maxX: -130.2, minZ: 111.1, maxZ: 116.9, minY: 17, maxY: 24 });
  shopZones.push({
    x: -129.0,
    y: 18.0,
    z: 114.0,
    radius: 3.4,
    info: {
      shopId: 'peizazhna_cafe',
      title: 'Кав’ярня «Пейзажка»',
      cashierName: 'Бариста Софія',
      items: [
        { id: 'pz_raf', name: 'Вишнёвый раф с видом на Подол', price: 50, hpRestore: 28, kind: 'drink' },
        { id: 'pz_croissant', name: 'Миндальный круассан «Пейзажка»', price: 65, hpRestore: 38, kind: 'food' },
      ],
    },
  });

  // Snowy Pines, Park Lanterns & Strollers on Landscape Alley
  [
    [-129, 102],
    [-129, 129],
    [-93, 103],
    [-93, 129],
    [-108, 131],
  ].forEach(([tx, tz]) => {
    const tr = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.34, 2.2, 6)), trunkMat);
    tr.position.set(tx, 19.1, tz);
    const f1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.75, 2.6, 7)), pineGreenMat);
    f1.position.set(tx, 21.0, tz);
    const f2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.3, 2.2, 7)), snowMat);
    f2.position.set(tx, 22.3, tz);
    peizazhnaGrp.add(tr, f1, f2);
  });
  const pzNpc1 = createNpcPerson({ coatColor: 0x2563eb, hatColor: 0xfde047, yaw: 0.4 });
  pzNpc1.group.position.set(-104.5, 18.0, 120.5);
  const pzNpc2 = createNpcPerson({ coatColor: 0xbe123c, hatColor: 0xf8fafc, yaw: -2.2 });
  pzNpc2.group.position.set(-116.5, 18.0, 128.0);
  disposables.push(pzNpc1, pzNpc2);
  peizazhnaGrp.add(pzNpc1.group, pzNpc2.group);

  registerLight(-112, 22.5, 100, 0xfde68a, 6.2, 28, 1.3, 2.0);
  registerLight(-116, 22.5, 124, 0x38bdf8, 5.8, 28, 1.3, 2.0);
  registerLight(-129, 21.5, 114, 0xfbbf24, 5.5, 22, 1.3, 1.8);
  root.add(peizazhnaGrp);

  // =========================================================================
  // 15. ELEVATED METRO STATION «УНІВЕРСИТЕТ» (-206, 18.0, 89 -> 110.5)
  // =========================================================================
  const univGrp = new THREE.Group();
  const univVestRing = new THREE.Mesh(
    track(new THREE.CylinderGeometry(4.4, 4.7, 3.8, 16, 1, true, Math.PI * 0.25, Math.PI * 1.5)),
    creamStoneMat,
  );
  univVestRing.position.set(-206.0, 19.9, 89.0);
  const univTerrace = new THREE.Mesh(track(new THREE.CylinderGeometry(6.2, 6.4, 0.12, 24)), marbleFloorMat);
  univTerrace.position.set(-206.0, 18.06, 87.2);
  const univDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(4.6, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    track(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.15 })),
  );
  univDome.position.set(-206.0, 21.75, 89.0);
  const univDomeLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 10, 10)), lampBulbMat);
  univDomeLamp.position.set(-206.0, 21.4, 89.0);
  const univSignBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.05, 0.2)),
    makeSignMat(textures.universytetMetroSign),
  );
  univSignBoard.position.set(-206.0, 21.8, 84.5);
  const univBadge = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.65, 0.22, 16)), ornamentRedMat);
  univBadge.rotation.x = Math.PI * 0.5;
  univBadge.position.set(-206.0, 23.0, 84.5);
  const univPylon = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 4.0, 0.4)), darkIronMat);
  univPylon.position.set(-211.4, 20.0, 83.6);
  const univPylonRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.7, 0.12, 10, 22)), ornamentRedMat);
  univPylonRing.position.set(-211.4, 22.5, 83.6);
  univGrp.add(univVestRing, univTerrace, univDome, univDomeLamp, univSignBoard, univBadge, univPylon, univPylonRing);
  [-208.5, -203.5].forEach((cx) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 3.8, 10)), creamStoneMat);
    col.position.set(cx, 19.9, 84.7);
    const turn = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.95, 1.0)), darkIronMat);
    turn.position.set(cx, 18.5, 88.6);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.12, 0.4)), ornamentRedMat);
    bar.position.set(cx, 19.0, 88.25);
    univGrp.add(col, turn, bar);
  });
  colliders.push({ minX: -210.8, maxX: -208.6, minZ: 84.8, maxZ: 93.4, minY: 16.5, maxY: 25 });
  colliders.push({ minX: -203.4, maxX: -201.2, minZ: 84.8, maxZ: 93.4, minY: 16.5, maxY: 25 });

  // Level Marble Walkway & Open-Air Viaduct Platform (x: -214..-198, z: 93..108.2, y = 18.0)
  const univFloor = new THREE.Mesh(track(new THREE.BoxGeometry(16.0, 0.45, 15.6)), marbleFloorMat);
  univFloor.position.set(-206.0, 17.78, 100.6);
  univFloor.receiveShadow = true;
  const univCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(15.6, 0.28, 11.4)), clearGlassMat);
  univCanopy.position.set(-206.0, 22.1, 102.5);
  const univPlatSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.2, 1.0, 0.18)),
    makeSignMat(textures.universytetMetroSign),
  );
  univPlatSign.position.set(-206.0, 21.6, 108.0);
  univPlatSign.rotation.y = Math.PI;
  const univSafetyLine = new THREE.Mesh(track(new THREE.BoxGeometry(15.4, 0.04, 0.28)), ornamentGoldMat);
  univSafetyLine.position.set(-206.0, 18.02, 107.6);
  const univRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.0, 10.6)), darkIronMat);
  univRailW.position.set(-213.85, 18.5, 102.8);
  const univRailE = univRailW.clone();
  univRailE.position.x = -198.15;
  univGrp.add(univFloor, univCanopy, univPlatSign, univSafetyLine, univRailW, univRailE);
  [-212.0, -206.0, -200.0].forEach((px) => {
    [98.2, 107.2].forEach((pz) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 4.0, 8)), brickMat);
      col.position.set(px, 20.0, pz);
      univGrp.add(col);
    });
  });

  // 3-Car Red Line Train at Universytet Elevated Track (y = 18.0, z = 110.5)
  const univTrainGrp = new THREE.Group();
  univTrainGrp.position.set(-206.0, 18.14, 110.5);
  const univTrainDoors: THREE.Mesh[] = [];
  const univBodyMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.steelTruss,
      color: 0x2a60f0,
      roughness: 0.35,
      metalness: 0.28,
    }),
  );
  const univRoofMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0xeef3f8,
      roughness: 0.45,
    }),
  );
  [-6.1, 0, 6.1].forEach((cx) => {
    const carBody = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 2.68, 2.45)), univBodyMat);
    carBody.position.set(cx, 1.52, 0);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.2, 2.35)), univRoofMat);
    roof.position.set(cx, 2.94, 0);
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(5.84, 0.22, 2.48)), ornamentGoldMat);
    stripe.position.set(cx, 1.25, 0);
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.85, 2.48)), clearGlassMat);
    win.position.set(cx, 2.02, 0);
    const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 1.95, 0.1)), ornamentCyanMat);
    door.position.set(cx, 1.15, -1.24);
    univTrainDoors.push(door);
    univTrainGrp.add(carBody, roof, stripe, win, door);
  });
  univGrp.add(univTrainGrp);
  const univPass = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xfde047, yaw: 0 });
  univPass.group.position.set(-204.2, 18.0, 103.5);
  disposables.push(univPass);
  univGrp.add(univPass.group);
  registerLight(-206.0, 21.0, 86.5, 0xfde68a, 5.8, 22, 1.3, 1.6);
  registerLight(-206.0, 21.4, 103.0, 0xfef3c7, 6.2, 24, 1.2, 3.2);
  root.add(univGrp);

  scene.add(root);

  let concertActive = false;
  let photoFlashTimer = 0;
  let huskyPetTimer = 0;
  let deerFeedTimer = 0;
  let chestOpenTarget = 0;
  let goalScoredPending = false;
  let sophiaBellTimer = 0;

  return {
    isNearHotelLift: (pos) => Math.abs(pos.x + 8) < 2.8 && Math.abs(pos.z + 236.2) < 2.8 && pos.y > 3.5,
    isNearMaidanStage: (pos) => pos.y < 2.0 && Math.hypot(pos.x + 28.0, pos.z + 194.5) < 6.8,
    setConcertActive: (active) => {
      concertActive = active;
      for (let i = 0; i < stageBeams.length; i++) stageBeams[i].visible = active;
    },
    isNearFountainToggle: (pos) =>
      pos.y < 2.0 && (Math.hypot(pos.x + 16.5, pos.z + 210) < 4.5 || Math.hypot(pos.x - 0.5, pos.z + 210) < 4.5),
    cycleFountainMode: () => {
      fountainModeIdx = (fountainModeIdx + 1) % FOUNTAIN_MODES.length;
      const m = FOUNTAIN_MODES[fountainModeIdx];
      fountainWaterMat.color.setHex(m.color);
      fountainWaterMat.emissive.setHex(m.emissive);
      return m.label;
    },
    getFountainModeLabel: () => FOUNTAIN_MODES[fountainModeIdx].label,
    isNearCarousel: (pos) => pos.y < 2.0 && Math.hypot(pos.x + 31.5, pos.z + 228) < 5.4,
    getCarouselRiderSpot: (timeSec, out) => {
      const ang = timeSec * 0.65;
      out.set(-31.5 + Math.cos(ang) * 2.7, 1.32 + Math.sin(timeSec * 3.0) * 0.14, -228 + Math.sin(ang) * 2.7);
      return -ang;
    },
    isNearPhotoBooth: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 0.6, pos.z + 179) < 2.6,
    triggerPhotoFlash: () => {
      photoFlashTimer = 0.6;
    },
    isNearDartBooth: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 0.2, pos.z + 193) < 3.4,
    throwDart: () => {
      for (let i = 0; i < balloons.length; i++) {
        if (balloons[i].mesh.visible) {
          balloons[i].mesh.visible = false;
          balloons[i].respawn = 4.0;
          return true;
        }
      }
      return false;
    },
    isNearZipline: (pos) => pos.y > 4.2 && Math.hypot(pos.x - 153, pos.z - 86.5) < 3.4,
    setZiplineProgress: (active, t) => {
      if (!active) {
        zipTrolley.position.copy(zipPointA);
        return;
      }
      zipTrolley.position.lerpVectors(zipPointA, zipPointB, t);
    },
    isNearSophiaBell: (pos) => pos.y > 15.5 && Math.hypot(pos.x + 117.3, pos.z - 77.5) < 4.2,
    ringSophiaBell: () => {
      sophiaBellTimer = 4.5;
    },
    isNearSkiJump: (pos) => pos.y > 6.2 && Math.hypot(pos.x - 203.2, pos.z - 96.0) < 3.6,
    isNearHuskyPaddock: (pos) => pos.y < 2.0 && pos.x >= 166 && pos.x <= 186 && pos.z >= 25 && pos.z <= 43,
    triggerHuskyPet: () => {
      huskyPetTimer = 2.4;
    },
    isNearSled: (pos) => {
      const worldSledX = sledGrp.position.x;
      const worldSledZ = sledGrp.position.z;
      return pos.y < 2.0 && Math.hypot(pos.x - worldSledX, pos.z - worldSledZ) < 4.2;
    },
    getSledRiderSpot: (t, out) => {
      const ang = t * 0.42;
      const rx = 7.5;
      const rz = 5.4;
      const sx = 180 + Math.cos(ang) * rx;
      const sz = 34 + Math.sin(ang) * rz;
      sledGrp.position.set(sx, 0, sz);
      const yaw = Math.atan2(Math.sin(ang) * rx, -Math.cos(ang) * rz);
      sledGrp.rotation.y = yaw;
      out.set(sx, 0.35, sz);
      return yaw;
    },
    isNearAirboat: (pos) => pos.y < -1.0 && Math.hypot(pos.x - airboatPos.x, pos.z - airboatPos.z) < 3.8,
    getAirboatPosition: () => airboatPos,
    setAirboatTransform: (x, z, yaw, speed, dt) => {
      airboatPos.set(x, -2.14, z);
      airboatGrp.position.copy(airboatPos);
      airboatGrp.rotation.y = yaw;
      fanPivot.rotation.z += dt * (4.0 + Math.abs(speed) * 1.4);
    },
    isNearDeerFeeder: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 181, pos.z - 86) < 4.2,
    triggerDeerFeed: () => {
      deerFeedTimer = 3.0;
    },
    isNearHockeyPuck: (pos) => pos.y < -1.1 && Math.hypot(pos.x - puckPos.x, pos.z - puckPos.z) < 2.5,
    shootHockeyPuck: (playerPos, yaw) => {
      const dx = puckPos.x - playerPos.x;
      const dz = puckPos.z - playerPos.z;
      const d = Math.hypot(dx, dz);
      const dirX = d > 0.2 ? dx / d : -Math.sin(yaw);
      const dirZ = d > 0.2 ? dz / d : -Math.cos(yaw);
      puckVel.set(dirX * 14.5, 0, dirZ * 14.5);
    },
    consumeGoalScored: () => {
      if (!goalScoredPending) return false;
      goalScoredPending = false;
      return true;
    },
    isNearMazeChest: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 190.8, pos.z + 13.0) < 2.8,
    openMazeChest: () => {
      chestOpenTarget = -Math.PI * 0.42;
    },
    isNearUniversytetMetroTrain: (pos) =>
      pos.y >= 15.0 &&
      pos.y <= 21.0 &&
      pos.x >= -214.0 &&
      pos.x <= -198.0 &&
      pos.z >= 96.0 &&
      pos.z <= 109.0,
    setUniversytetTrainOffset: (offsetX) => {
      univTrainGrp.position.x = -206.0 + offsetX;
    },
    getNearGlobusActivity: (pos) => {
      if (pos.y >= -1.8) return null;
      if (Math.hypot(pos.x + 26.4, pos.z + 217.2) < 4.0) return 'arcade';
      if (Math.hypot(pos.x + 2.6, pos.z + 216.6) < 4.0) return 'bowling';
      if (Math.hypot(pos.x + 27.6, pos.z + 206.5) < 4.2) return 'cinema';
      return null;
    },
    triggerBowlingRoll: () => {
      bowlingRollTimer = 1.6;
    },
    update: (dt, timeSec, playerPos) => {
      if (bowlingRollTimer > 0) {
        bowlingRollTimer = Math.max(0, bowlingRollTimer - dt);
        const p = 1 - bowlingRollTimer / 1.6;
        if (p < 0.72) {
          bBall.position.z = -216.6 - (p / 0.72) * 8.4;
          bPins.forEach((pin) => {
            pin.rotation.x = 0;
            pin.position.y = -5.45;
          });
        } else {
          const knock = (p - 0.72) / 0.28;
          bPins.forEach((pin, i) => {
            pin.rotation.x = (i % 2 === 0 ? 1 : -1) * knock * 1.45;
            pin.position.y = -5.45 - knock * 0.16;
          });
        }
        if (bowlingRollTimer === 0) {
          bBall.position.z = -216.6;
          bPins.forEach((pin) => {
            pin.rotation.x = 0;
            pin.position.y = -5.45;
          });
        }
      }
      // Universytet Metro train doors gentle pulse
      if (playerPos.x < -170 && playerPos.z > 70) {
        const doorSlide = Math.sin(timeSec * 0.8) > 0.25 ? 0.42 : 0;
        for (let i = 0; i < univTrainDoors.length; i++) {
          const baseX = i === 0 ? -6.1 : i === 1 ? 0 : 6.1;
          univTrainDoors[i].position.x = THREE.MathUtils.damp(univTrainDoors[i].position.x, baseX + doorSlide, 6, dt);
        }
      }
      // Globus & Maidan animations
      if (playerPos.z < -120) {
        if (playerPos.y < -1.5) {
          for (let i = 0; i < mallStrollers.length; i++) {
            const ms = mallStrollers[i];
            const dir = Math.cos(timeSec * ms.speed + ms.phase);
            ms.npc.group.position.z = ms.baseZ + Math.sin(timeSec * ms.speed + ms.phase) * ms.spanZ;
            ms.npc.group.rotation.y = dir >= 0 ? Math.PI : 0;
            ms.npc.animateWalk(dt, Math.abs(dir) * 2.2);
          }
        }
        carouselPiv.rotation.y = timeSec * 0.65;
        for (let i = 0; i < horses.length; i++) {
          horses[i].position.y = 1.25 + Math.sin(timeSec * 3.0 + i) * 0.16;
        }
        for (let i = 0; i < fountainJets.length; i++) {
          fountainJets[i].scale.set(1, 0.9 + Math.sin(timeSec * 6.0 + i) * 0.18, 1);
        }
        if (concertActive) {
          stageBeamMat.color.setHSL((timeSec * 0.3) % 1, 0.85, 0.6);
          bandSinger.group.position.y = 0.96 + Math.abs(Math.sin(timeSec * 6)) * 0.12;
          bandGuitar.animateWalk(dt, 2.4);
          bandSynth.animateWalk(dt, 2.0);
        }
        if (photoFlashTimer > 0) {
          photoFlashTimer = Math.max(0, photoFlashTimer - dt);
          phFlashMat.opacity = photoFlashTimer / 0.6;
        } else {
          phFlashMat.opacity = 0;
        }
        for (let i = 0; i < balloons.length; i++) {
          if (balloons[i].respawn > 0) {
            balloons[i].respawn = Math.max(0, balloons[i].respawn - dt);
            if (balloons[i].respawn === 0) balloons[i].mesh.visible = true;
          }
        }
      }

      // Sophia Bell chime swing
      if (sophiaBellTimer > 0) {
        sophiaBellTimer = Math.max(0, sophiaBellTimer - dt);
        sophiaBellPivot.rotation.z = Math.sin(timeSec * 8.5) * 0.45 * (sophiaBellTimer / 4.5);
      } else {
        sophiaBellPivot.rotation.z = THREE.MathUtils.damp(sophiaBellPivot.rotation.z, 0, 5, dt);
      }

      // Trukhaniv Island animations
      if (playerPos.x > 90) {
        // Hockey puck slide & goal bounce
        if (puckVel.lengthSq() > 0.01) {
          puckPos.addScaledVector(puckVel, dt);
          puckVel.multiplyScalar(Math.exp(-2.2 * dt));
          if (puckPos.x < 122.4 || puckPos.x > 137.6) {
            puckVel.x *= -0.7;
            puckPos.x = THREE.MathUtils.clamp(puckPos.x, 122.4, 137.6);
          }
          if (puckPos.z < 18.4 || puckPos.z > 33.6) {
            puckVel.z *= -0.7;
            puckPos.z = THREE.MathUtils.clamp(puckPos.z, 18.4, 33.6);
          }
          if (Math.abs(puckPos.x - 130) < 1.45 && (puckPos.z > 31.8 || puckPos.z < 20.2)) {
            goalScoredPending = true;
            puckPos.set(130, -2.04, 26);
            puckVel.set(0, 0, 0);
          }
          puckMesh.position.set(puckPos.x - 130, 0.1, puckPos.z - 26);
        }
        // Husky tail wags & gentle idle bounce
        if (huskyPetTimer > 0) huskyPetTimer = Math.max(0, huskyPetTimer - dt);
        for (let i = 0; i < huskies.length; i++) {
          const hk = huskies[i];
          const wagSpeed = huskyPetTimer > 0 ? 16 : 6;
          hk.tail.rotation.z = Math.sin(timeSec * wagSpeed + hk.phase) * 0.45;
          hk.head.rotation.x = Math.sin(timeSec * 2.2 + hk.phase) * 0.12;
        }
        // Deer eating head bob
        if (deerFeedTimer > 0) deerFeedTimer = Math.max(0, deerFeedTimer - dt);
        for (let i = 0; i < deerHeads.length; i++) {
          deerHeads[i].rotation.x = deerFeedTimer > 0 ? 0.35 + Math.sin(timeSec * 7 + i) * 0.2 : Math.sin(timeSec * 1.4 + i) * 0.15;
        }
        // Chest lid open lerp
        chestLid.rotation.z = THREE.MathUtils.damp(chestLid.rotation.z, chestOpenTarget, 8, dt);
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
