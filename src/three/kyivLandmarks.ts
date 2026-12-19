import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { bridgeHeightAt, getVisualHillHeightAt, groundHeightAt, type BoxCollider } from './worldTerrain';
import type { ActiveShopInfo, MetroStationId } from '../types/scene';
import { createNpcPerson } from './faceBuilder';
import {
  buildMaidanAndAndriivskyi,
  type BenchSpot,
  type SharedArchitectureMats,
} from './maidanAndAndriivskyi';
import {
  buildInteractiveExtras,
  type InteractiveExtrasRig,
} from './interactiveExtras';
import {
  buildKyivExtensions,
  type KyivExtensionsRig,
} from './kyivExtensions';
import {
  buildKyivGrandExpansion,
  type KyivGrandExpansionRig,
} from './kyivGrandExpansion';
import { buildMetroNetwork } from './metroNetwork';
import {
  buildKyivAerialAndNewDistricts,
  type KyivAerialAndNewDistrictsRig,
} from './kyivAerialAndNewDistricts';
import {
  buildOutskirtsJk,
  type OutskirtsJkRig,
} from './grandOutskirtsJk';
import {
  buildKyivZiplineAndSki,
  type KyivZiplineAndSkiRig,
} from './kyivZiplineAndSki';
import {
  buildKyivAviationAndTower,
  type KyivAviationAndTowerRig,
} from './kyivAviationAndTower';
import {
  buildKyivNewPlaces,
  type NewPlacesHandle,
} from './kyivNewPlaces';
import { markDynamic } from './sceneOptimizer';
import {
  buildRainbowJkAndVasylkivska,
  type RainbowJkAndVasylkivskaRig,
} from './kyivRainbowJkAndVasylkivska';

export interface ShopZone {
  x: number;
  y: number;
  z: number;
  radius: number;
  info: ActiveShopInfo;
}

export interface LandmarksRig {
  colliders: BoxCollider[];
  lampBulbs: THREE.MeshStandardMaterial[];
  treeGarlandMat: THREE.MeshStandardMaterial;
  wheelBoardingPos: THREE.Vector3;
  getLowestGondolaIndex: () => number;
  getGondolaRiderPosition: (index: number, out: THREE.Vector3) => void;
  getNearbyShop: (pos: THREE.Vector3) => ActiveShopInfo | null;
  getNearMetroTrain: (pos: THREE.Vector3) => MetroStationId | null;
  setMetroTrainOffset: (station: MetroStationId | null, offsetX: number) => void;
  setMetroRideVisuals: (
    riding: boolean,
    progress: number,
    fromStation: MetroStationId | null,
    toStation: MetroStationId | null,
    outRidePos: THREE.Vector3,
    outRideForward: THREE.Vector3,
  ) => void;
  isNearBankElevator: (pos: THREE.Vector3) => boolean;
  setElevatorHeight: (y: number, doorsClosed: boolean) => void;
  getElevatorCabinPos: () => THREE.Vector3;
  isNearGasStation: (pos: THREE.Vector3) => boolean;
  isInsideIceRink: (pos: THREE.Vector3) => boolean;
  isNearCinemaScreen: (pos: THREE.Vector3) => boolean;
  setCinemaFrame: (frameIdx: number) => void;
  isNearFishingSpot: (pos: THREE.Vector3) => boolean;
  isNearBikeRack: (pos: THREE.Vector3) => boolean;
  isNearCampfire: (pos: THREE.Vector3) => boolean;
  isNearWorkout: (pos: THREE.Vector3) => boolean;
  getNearestSwingIndex: (pos: THREE.Vector3) => number | null;
  setActiveSwingIndex: (idx: number | null, pumping?: boolean) => void;
  getSwingRiderSpot: (idx: number, out: THREE.Vector3) => number;
  isNearHotTub: (pos: THREE.Vector3) => boolean;
  isNearSnowSlide: (pos: THREE.Vector3) => boolean;
  isNearSnowballBooth: (pos: THREE.Vector3) => boolean;
  throwSnowball: (origin: THREE.Vector3, yaw: number) => boolean;
  isNearRaceStart: (pos: THREE.Vector3) => boolean;
  setActiveRaceCheckpoint: (idx: number | null) => void;
  isNearMemorialBell: (pos: THREE.Vector3) => boolean;
  ringMemorialBell: () => void;
  isNearPlanetarium: (pos: THREE.Vector3) => boolean;
  triggerStarShow: () => void;
  isNearArchBinocular: (pos: THREE.Vector3) => boolean;
  extras: InteractiveExtrasRig;
  ext: KyivExtensionsRig;
  grand: KyivGrandExpansionRig;
  aerial: KyivAerialAndNewDistrictsRig;
  outskirts: OutskirtsJkRig;
  ziplineAndSki: KyivZiplineAndSkiRig;
  aviation: KyivAviationAndTowerRig;
  newPlaces: NewPlacesHandle;
  rainbowJk: RainbowJkAndVasylkivskaRig;
  updateAnimatedLandmarks: (dt: number, playerPos: THREE.Vector3, isDay: boolean) => void;
  dispose: () => void;
}

interface LightNode {
  x: number;
  y: number;
  z: number;
  color: number;
  duskIntensity: number;
  dayIntensity: number;
  distance: number;
  decay: number;
}

export function buildKyivLandmarks(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): LandmarksRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivLandmarks';
  const colliders: BoxCollider[] = [];
  const lampBulbs: THREE.MeshStandardMaterial[] = [];
  const shopZones: ShopZone[] = [];
  const benchSpots: BenchSpot[] = [];

  // Dynamic 6-light pool: keeps fragment shader fast while illuminating the 6 nearest zones/lamps
  const LIGHT_POOL_SIZE = 6;
  const lightNodes: LightNode[] = [];
  const lightPool: THREE.PointLight[] = [];
  for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
    const pl = new THREE.PointLight(0xffca7a, 0, 22, 1.5);
    root.add(pl);
    lightPool.push(pl);
  }
  const registerLight = (
    x: number,
    y: number,
    z: number,
    color: number,
    duskIntensity: number,
    distance = 20,
    decay = 1.5,
    dayIntensity = duskIntensity * 0.25,
  ): LightNode => {
    const node: LightNode = { x, y, z, color, duskIntensity, dayIntensity, distance, decay };
    lightNodes.push(node);
    return node;
  };

  const snowMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.snowGround,
      color: 0xf7fbff,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const darkIronMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.steelTruss,
      color: 0x263449,
      roughness: 0.42,
      metalness: 0.72,
    }),
  );
  const creamStoneMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCream, color: 0xf7f2e8, roughness: 0.78, metalness: 0.05 }),
  );
  const warmGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
    }),
  );
  const clearGlassMat = track(
    new THREE.MeshLambertMaterial({
      color: 0xbfe3ff,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
  );
  const warmWoodMat = track(
    new THREE.MeshStandardMaterial({ map: textures.woodTimber, color: 0xc29575, roughness: 0.75, metalness: 0.05 }),
  );
  const woodFloorMat = track(
    new THREE.MeshStandardMaterial({ map: textures.woodFloor, roughness: 0.62, metalness: 0.05 }),
  );
  const marbleFloorMat = track(
    new THREE.MeshStandardMaterial({ map: textures.marbleFloor, roughness: 0.28, metalness: 0.12 }),
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.92 }),
  );
  const lampBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffb74d,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    }),
  );
  lampBulbs.push(lampBulbMat);

  const haloMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xffcf7a,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  // Shared product & food prop materials
  const prodMats = [
    track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })), // apples / cola
    track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 })), // oranges / juice
    track(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45 })), // water / dairy
    track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 })), // bread / pastries
    track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 })), // tea / greens
  ];
  const prodBoxGeo = track(new THREE.BoxGeometry(0.24, 0.28, 0.2));
  const prodBottleGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.3, 8));
  const breadGeo = track(new THREE.SphereGeometry(0.16, 10, 8));
  breadGeo.scale(1.3, 0.7, 0.9);

  const addShopPropsOnShelf = (
    parent: THREE.Group,
    cx: number,
    cy: number,
    cz: number,
    count: number,
    alongZ: boolean,
  ) => {
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 0.38;
      const m = prodMats[i % prodMats.length];
      const mesh =
        i % 3 === 0
          ? new THREE.Mesh(prodBottleGeo, m)
          : i % 3 === 1
            ? new THREE.Mesh(prodBoxGeo, m)
            : new THREE.Mesh(breadGeo, prodMats[3]);
      mesh.position.set(alongZ ? cx : cx + offset, cy, alongZ ? cz + offset : cz);
      parent.add(mesh);
    }
  };

  // Festive New Year garland & ornament helpers
  const garlandPineMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 }),
  );
  const ornamentRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
  );
  const ornamentGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.7,
      roughness: 0.22,
    }),
  );
  const ornamentCyanMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );
  const ornamentOrbGeo = track(new THREE.SphereGeometry(0.11, 8, 8));
  const giftBoxGeo = track(new THREE.BoxGeometry(0.56, 0.42, 0.56));
  const giftRibbonGeo = track(new THREE.BoxGeometry(0.6, 0.45, 0.1));

  const addFestiveGarland = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    rotY = 0,
  ) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const swag = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.24, 0.24)), garlandPineMat);
    g.add(swag);
    const bulbCount = Math.max(4, Math.floor(width / 0.85));
    const bulbMats = [ornamentRedMat, ornamentGoldMat, ornamentCyanMat];
    for (let i = 0; i < bulbCount; i++) {
      const bx = -width * 0.45 + (i / Math.max(1, bulbCount - 1)) * (width * 0.9);
      const orb = new THREE.Mesh(ornamentOrbGeo, bulbMats[i % 3]);
      orb.position.set(bx, -0.14 - Math.sin((i / bulbCount) * Math.PI) * 0.1, 0.12);
      g.add(orb);
    }
    parent.add(g);
  };

  const addGiftBoxesCluster = (parent: THREE.Group, cx: number, cy: number, cz: number) => {
    const offsets: [number, number, number, number][] = [
      [-1.3, 0.21, 0.9, 0.2],
      [1.2, 0.21, 1.0, -0.4],
      [-0.5, 0.21, -1.3, 0.6],
      [1.0, 0.21, -0.9, 0.1],
    ];
    offsets.forEach(([ox, oy, oz, rot], idx) => {
      const box = new THREE.Mesh(giftBoxGeo, idx % 2 === 0 ? ornamentRedMat : ornamentCyanMat);
      box.position.set(cx + ox, cy + oy, cz + oz);
      box.rotation.y = rot;
      const rib = new THREE.Mesh(giftRibbonGeo, ornamentGoldMat);
      rib.position.copy(box.position);
      rib.rotation.y = rot;
      parent.add(box, rib);
    });
  };

  // ==========================================================
  // 1. POSHTOVA WINTER ROTUNDA GAZEBO & METRO TICKET KIOSK (x: 6, z: 14.5)
  // ==========================================================
  const metroGroup = new THREE.Group();
  metroGroup.position.set(6, 0, 14.5);

  const metroBodyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.roofSlate, color: 0x64748b, roughness: 0.55, metalness: 0.35 }),
  );
  const metroTrainBlue = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0x2563eb, roughness: 0.35, metalness: 0.3 }),
  );
  const metroHallMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.08 }),
  );

  const pRotundaFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 5.8, 0.14, 24)), marbleFloorMat);
  pRotundaFloor.position.set(0, 0.07, -0.5);
  pRotundaFloor.receiveShadow = true;
  const pRotundaRoof = new THREE.Mesh(track(new THREE.CylinderGeometry(5.8, 6.2, 0.42, 24)), metroBodyMat);
  pRotundaRoof.position.set(0, 4.45, -0.5);
  const pRotundaSnow = new THREE.Mesh(track(new THREE.ConeGeometry(6.0, 0.9, 24)), snowMat);
  pRotundaSnow.position.set(0, 5.1, -0.5);
  metroGroup.add(pRotundaFloor, pRotundaRoof, pRotundaSnow);
  [0, 1, 2, 3, 4, 5].forEach((idx) => {
    const ang = (idx / 6) * Math.PI * 2 + Math.PI / 6;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 4.3, 10)), creamStoneMat);
    col.position.set(Math.cos(ang) * 4.8, 2.2, -0.5 + Math.sin(ang) * 4.8);
    metroGroup.add(col);
  });

  // Ticket & Snack Kiosk inside gazebo
  const mKiosk = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.15, 2.0)), warmWoodMat);
  mKiosk.position.set(-2.4, 0.62, -0.5);
  const mCashier = createNpcPerson({ coatColor: 0x0f766e, apronColor: 0x10b981, hatColor: -1, yaw: Math.PI * 0.5 });
  mCashier.group.position.set(-3.15, 0.08, -0.5);
  disposables.push(mCashier);
  metroGroup.add(mKiosk, mCashier.group);
  addShopPropsOnShelf(metroGroup, -2.4, 1.32, -0.5, 4, true);

  registerLight(6, 3.8, 13.5, 0xffd27d, 5.5, 16, 1.6, 3.2);
  root.add(metroGroup);
  colliders.push({ minX: 2.3, maxX: 4.7, minZ: 12.8, maxZ: 15.2, maxY: 3 });

  shopZones.push({
    x: 4.8,
    y: 0,
    z: 14.0,
    radius: 3.6,
    info: {
      shopId: 'metro_kiosk',
      title: 'Кіоск «Поштова площа»',
      cashierName: 'Кассир Олена',
      items: [
        { id: 'metro_token', name: 'Билет на метро', price: 8, hpRestore: 0, kind: 'ticket' },
        { id: 'metro_water', name: 'Вода «Моршинська»', price: 25, hpRestore: 15, kind: 'drink' },
        { id: 'metro_pastry', name: 'Слойка с вишней', price: 45, hpRestore: 25, kind: 'food' },
      ],
    },
  });

  // ==========================================================
  // 2. ENTERABLE KYIV RIVER PORT («Річковий вокзал», x: 40, z: -18 on Waterfront Pier)
  //    + WINTER CRUISE SHIP «ТЕПЛОХОД КАШТАН» ON THE DNIEPER
  // ==========================================================
  const portGroup = new THREE.Group();
  portGroup.position.set(40, 0, -18);

  const portFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 0.14, 18.8)), marbleFloorMat);
  portFloor.position.set(0, 0.07, 0);
  portFloor.receiveShadow = true;
  portGroup.add(portFloor);

  // North & South walls
  const portNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 5.4, 0.5)), creamStoneMat);
  portNorthW.position.set(0, 2.7, 9.25);
  const portSouthW = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 5.4, 0.5)), creamStoneMat);
  portSouthW.position.set(0, 2.7, -9.25);
  // West facade (promenade side) with wide doorway z: -3..+3 (world -21..-15)
  const portWestS = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.4, 6.2)), creamStoneMat);
  portWestS.position.set(-5.25, 2.7, -6.3);
  const portWestN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.4, 6.2)), creamStoneMat);
  portWestN.position.set(-5.25, 2.7, 6.3);
  const portWestHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.8, 6.8)), creamStoneMat);
  portWestHeader.position.set(-5.25, 4.5, 0);
  // East facade (river pier side) with wide exit to gangway z: -2..+2 (world -20..-16)
  const portEastS = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.4, 6.8)), clearGlassMat);
  portEastS.position.set(5.25, 2.7, -6.0);
  const portEastN = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.4, 6.8)), clearGlassMat);
  portEastN.position.set(5.25, 2.7, 6.0);
  const portEastHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.8, 5.6)), creamStoneMat);
  portEastHeader.position.set(5.25, 4.5, 0);
  // Roof deck & snow + iconic Kyiv River Port clock tower
  const portRoofSlab = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.9, 19.4)), creamStoneMat);
  portRoofSlab.position.set(0, 5.85, 0);
  portRoofSlab.castShadow = true;
  const portRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(11.5, 0.22, 19.5)), snowMat);
  portRoofSnow.position.set(0, 6.4, 0);

  const portSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.riverPortSign,
      emissiveMap: textures.riverPortSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const portSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 6.8)), portSignMat);
  portSign.position.set(-5.6, 4.65, 0);
  addFestiveGarland(portGroup, -5.7, 3.85, 0, 7.0, Math.PI * 0.5);

  const towerTier1 = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 4.5, 6.2)), creamStoneMat);
  towerTier1.position.set(0, 8.55, 0);
  towerTier1.castShadow = true;
  const towerWindow1 = new THREE.Mesh(track(new THREE.BoxGeometry(6.35, 1.8, 6.35)), warmGlassMat);
  towerWindow1.position.set(0, 8.7, 0);
  const towerTier2 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.6, 3.6, 12)), creamStoneMat);
  towerTier2.position.set(0, 12.6, 0);
  const towerCap = new THREE.Mesh(track(new THREE.ConeGeometry(2.7, 1.5, 12)), snowMat);
  towerCap.position.set(0, 15.15, 0);
  const spire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.12, 3.4, 8)), goldMat);
  spire.position.set(0, 17.3, 0);

  // Interior River Port Buffet Counter + Barista + Waiting Travelers
  const portCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.1, 3.8)), warmWoodMat);
  portCounter.position.set(-1.8, 0.62, -5.4);
  addShopPropsOnShelf(portGroup, -1.8, 1.28, -5.4, 5, true);
  const portCashier = createNpcPerson({ coatColor: 0x0f766e, apronColor: 0xfde047, hatColor: -1, yaw: -Math.PI * 0.5 });
  portCashier.group.position.set(-2.95, 0.08, -5.4);
  const portGuest1 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xd97706, seated: true, yaw: Math.PI });
  portGuest1.group.position.set(1.2, 0.08, 5.2);
  const portGuest2 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xbe123c, yaw: -Math.PI * 0.35 });
  portGuest2.group.position.set(1.8, 0.08, -4.6);
  const portBench = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.45, 0.65)), warmWoodMat);
  portBench.position.set(1.2, 0.25, 5.4);
  disposables.push(portCashier, portGuest1, portGuest2);
  registerLight(40, 3.8, -18, 0xffd280, 6.2, 22, 1.4, 4.2);

  portGroup.add(
    portNorthW, portSouthW, portWestS, portWestN, portWestHeader,
    portEastS, portEastN, portEastHeader, portRoofSlab, portRoofSnow,
    portSign, towerTier1, towerWindow1, towerTier2, towerCap, spire,
    portCounter, portCashier.group, portGuest1.group, portGuest2.group, portBench,
  );
  root.add(portGroup);

  // Hollow River Port colliders on pier (leaving West x:34.7 z:-21..-15 & East x:45.2 z:-20..-16 open)
  colliders.push({ minX: 34.4, maxX: 45.6, minZ: 8.95 - 18, maxZ: 9.55 - 18, maxY: 12 });
  colliders.push({ minX: 34.4, maxX: 45.6, minZ: -9.55 - 18, maxZ: -8.95 - 18, maxY: 12 });
  colliders.push({ minX: 34.4, maxX: 35.1, minZ: -27.5, maxZ: -21.2, maxY: 12 });
  colliders.push({ minX: 34.4, maxX: 35.1, minZ: -14.8, maxZ: -8.5, maxY: 12 });
  colliders.push({ minX: 44.9, maxX: 45.6, minZ: -27.5, maxZ: -20.2, maxY: 12 });
  colliders.push({ minX: 44.9, maxX: 45.6, minZ: -15.8, maxZ: -8.5, maxY: 12 });
  colliders.push({ minX: 37.5, maxX: 39.0, minZ: -25.4, maxZ: -21.4, maxY: 3 });

  shopZones.push({
    x: 38.8,
    y: 0,
    z: -23.0,
    radius: 3.6,
    info: {
      shopId: 'river_port_cafe',
      title: 'Буфет «Річковий вокзал»',
      cashierName: 'Буфетчица Светлана',
      items: [
        { id: 'river_tea', name: 'Глинтвейн безалкогольный', price: 70, hpRestore: 28, kind: 'drink' },
        { id: 'sailor_pie', name: 'Пирог с лососем и шпинатом', price: 95, hpRestore: 38, kind: 'food' },
        { id: 'ship_cookie', name: 'Имбирный пряник «Капитан»', price: 45, hpRestore: 20, kind: 'food' },
      ],
    },
  });

  // 2A. Pier Gangway & Winter Cruise Ship «Теплоход Каштан» (x: 52.8..63.2, z: -28..-8, y = -0.5)
  const shipGroup = new THREE.Group();
  const gangwayDeck = new THREE.Mesh(track(new THREE.BoxGeometry(7.9, 0.22, 4.2)), warmWoodMat);
  gangwayDeck.position.set(48.95, -0.25, -18);
  gangwayDeck.rotation.z = -0.065;
  gangwayDeck.receiveShadow = true;
  shipGroup.add(gangwayDeck);
  [-20.0, -16.0].forEach((rz) => {
    const gRail = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.1, 0.1)), darkIronMat);
    gRail.position.set(48.95, 0.62, rz);
    gRail.rotation.z = -0.065;
    shipGroup.add(gRail);
  });

  const hullMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xf8fafc, roughness: 0.45, metalness: 0.12 }),
  );
  const hullNavyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0x1e3a5f, roughness: 0.5, metalness: 0.2 }),
  );
  const shipDockAnchor = new THREE.Group();
  shipDockAnchor.position.set(58.0, -0.5, -18.0);
  const shipVesselGroup = new THREE.Group();

  const shipHullLower = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 1.4, 20.4)), hullNavyMat);
  shipHullLower.position.set(0, -0.75, 0);
  const shipDeck = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 0.2, 20.0)), woodFloorMat);
  shipDeck.position.set(0, -0.05, 0);
  shipDeck.receiveShadow = true;
  const shipCabin = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 2.8, 11.4)), hullMat);
  shipCabin.position.set(0.8, 1.4, 0);
  shipCabin.castShadow = true;
  const shipCabinWin = new THREE.Mesh(track(new THREE.BoxGeometry(6.15, 1.1, 9.6)), warmGlassMat);
  shipCabinWin.position.set(0.8, 1.65, 0);
  const wheelHouse = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 2.0, 4.0)), hullMat);
  wheelHouse.position.set(0.8, 3.75, -2.8);
  const wheelHouseGlass = new THREE.Mesh(track(new THREE.BoxGeometry(3.75, 0.9, 3.4)), warmGlassMat);
  wheelHouseGlass.position.set(0.8, 3.9, -2.8);
  const funnel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 1.8, 10)), hullNavyMat);
  funnel.position.set(0.8, 4.1, 2.8);
  addFestiveGarland(shipVesselGroup, -2.6, 2.9, 0, 11.0, Math.PI * 0.5);

  const shipPass1 = createNpcPerson({ coatColor: 0x0f172a, hatColor: 0xfde047, yaw: -Math.PI * 0.5 });
  shipPass1.group.position.set(-3.8, 0.05, 3.8);
  const shipPass2 = createNpcPerson({ coatColor: 0x9f1239, hatColor: 0xf8fafc, yaw: -Math.PI * 0.3 });
  shipPass2.group.position.set(-3.6, 0.05, -4.4);
  disposables.push(shipPass1, shipPass2);
  registerLight(55.8, 2.4, -18, 0xffd280, 5.2, 18, 1.5, 1.8);

  // Perimeter railings on cruise ship deck (leaving gangway entrance x: 52.9, z: -20..-16 clear)
  const sRailE = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.95, 20.0)), darkIronMat);
  sRailE.position.set(5.0, 0.5, 0);
  const sRailN = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.95, 0.12)), darkIronMat);
  sRailN.position.set(0, 0.5, 9.9);
  const sRailS = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.95, 0.12)), darkIronMat);
  sRailS.position.set(0, 0.5, -9.9);
  shipVesselGroup.add(
    shipHullLower, shipDeck, shipCabin, shipCabinWin, wheelHouse, wheelHouseGlass, funnel,
    shipPass1.group, shipPass2.group, sRailE, sRailN, sRailS,
  );
  shipDockAnchor.add(shipVesselGroup);
  shipGroup.add(shipDockAnchor);
  root.add(shipGroup);
  colliders.push({ minX: 55.8, maxX: 61.8, minZ: -23.7, maxZ: -12.3, minY: -2, maxY: 6 });

  // ==========================================================
  // 2B. POSHTOVA CHRISTMAS FAIR («Різдвяний ярмарок», z: -6..-42)
  //     + LIGHT TUNNEL + SNOW TUBING SLIDE + SNOWBALL SHOOTING GALLERY
  // ==========================================================
  const fairGroup = new THREE.Group();

  // Golden Light Entrance Arch directly south of Metro Exit (x: 4.5, z: -8)
  const fairArch = new THREE.Group();
  fairArch.position.set(4.5, 0, -8);
  const fPostL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), ornamentGoldMat);
  fPostL.position.set(-4.5, 2.6, 0);
  const fPostR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), ornamentGoldMat);
  fPostR.position.set(4.5, 2.6, 0);
  const fairSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.xmasFairSign,
      emissiveMap: textures.xmasFairSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    }),
  );
  const fHeader = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 1.2, 0.3)), fairSignMat);
  fHeader.position.set(0, 4.9, 0);
  addFestiveGarland(fairArch, 0, 4.15, 0, 9.0, 0);
  fairArch.add(fPostL, fPostR, fHeader);
  fairGroup.add(fairArch);

  // Glowing fairy-light arches forming walk-through tunnel along x = 4.5, z = -12..-26
  const fairCyanRibbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );
  [-13, -18, -23, -28].forEach((az, idx) => {
    const hoop = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.8, 0.14, 8, 22, Math.PI)),
      idx % 2 === 0 ? ornamentGoldMat : fairCyanRibbonMat,
    );
    hoop.position.set(4.5, 0.8, az);
    const baseL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.9, 0.28)), darkIronMat);
    baseL.position.set(4.5 - 3.8, 0.45, az);
    const baseR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.9, 0.28)), darkIronMat);
    baseR.position.set(4.5 + 3.8, 0.45, az);
    fairGroup.add(hoop, baseL, baseR);
  });
  registerLight(4.5, 4.2, -18, 0xffcc66, 6.0, 22, 1.4, 2.2);

  // Festive Fair Chalet / Glintwein Kiosk (x: 12.5, z: -35)
  const roofDarkMat = track(
    new THREE.MeshStandardMaterial({ map: textures.roofSlate, color: 0x64748b, roughness: 0.65, metalness: 0.25 }),
  );
  const chalet = new THREE.Group();
  chalet.position.set(12.5, 0, -35);
  const chBody = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 3.2, 4.4)), warmWoodMat);
  chBody.position.set(0, 1.6, 0);
  chBody.castShadow = true;
  const chCounter = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.0, 3.2)), creamStoneMat);
  chCounter.position.set(-2.6, 0.55, 0);
  const chRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 1.8, 4)), roofDarkMat);
  chRoof.rotation.y = Math.PI * 0.25;
  chRoof.position.set(0, 4.1, 0);
  const chSnow = new THREE.Mesh(track(new THREE.ConeGeometry(4.25, 0.7, 4)), snowMat);
  chSnow.rotation.y = Math.PI * 0.25;
  chSnow.position.set(0, 4.65, 0);
  addFestiveGarland(chalet, -2.65, 2.9, 0, 4.4, Math.PI * 0.5);
  addShopPropsOnShelf(chalet, -2.55, 1.18, 0, 4, true);
  const chVendor = createNpcPerson({ coatColor: 0x991b1b, apronColor: 0xfde047, hatColor: 0xfef2f2, yaw: -Math.PI * 0.5 });
  chVendor.group.position.set(-1.9, 0.08, 0);
  disposables.push(chVendor);
  chalet.add(chBody, chCounter, chRoof, chSnow, chVendor.group);
  fairGroup.add(chalet);
  colliders.push({ minX: 9.6, maxX: 15.4, minZ: -37.5, maxZ: -32.5, maxY: 6 });

  shopZones.push({
    x: 8.6,
    y: 0,
    z: -35.0,
    radius: 3.8,
    info: {
      shopId: 'xmas_fair_chalet',
      title: 'Ярмарочный домик «Зимня казка»',
      cashierName: 'Продавщица Мария',
      items: [
        { id: 'fair_mulled', name: 'Пряный яблочный глинтвейн', price: 85, hpRestore: 35, kind: 'drink' },
        { id: 'fair_waffle', name: 'Бельгийская вафля с карамелью', price: 75, hpRestore: 30, kind: 'food' },
        { id: 'fair_cocoa', name: 'Какао с маршмеллоу', price: 65, hpRestore: 25, kind: 'drink' },
      ],
    },
  });

  // 3 Festive Wooden Fair Stalls flanking the walkway (no road overlap)
  const fairStallSpecs: [number, number, number][] = [
    [-5.8, -18.5, Math.PI * 0.5],
    [-5.8, -26.5, Math.PI * 0.5],
    [13.5, -21.0, -Math.PI * 0.5],
  ];
  fairStallSpecs.forEach(([sx, sz, rotY], idx) => {
    const st = new THREE.Group();
    st.position.set(sx, 0, sz);
    st.rotation.y = rotY;
    const stBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 2.7, 2.5)), warmWoodMat);
    stBody.position.set(0, 1.35, 0);
    stBody.castShadow = true;
    const stCount = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.95, 0.7)), creamStoneMat);
    stCount.position.set(0, 0.5, 1.45);
    const stRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.8, 1.35, 4)), roofDarkMat);
    stRoof.rotation.y = Math.PI * 0.25;
    stRoof.position.set(0, 3.35, 0);
    const stSnow = new THREE.Mesh(track(new THREE.ConeGeometry(2.86, 0.5, 4)), snowMat);
    stSnow.rotation.y = Math.PI * 0.25;
    stSnow.position.set(0, 3.8, 0);
    addFestiveGarland(st, 0, 2.6, 1.3, 3.4, 0);
    addShopPropsOnShelf(st, 0, 1.05, 1.45, 3, idx % 2 === 0);
    addGiftBoxesCluster(st, 1.2, 0, 1.2);
    const stVendor = createNpcPerson({
      coatColor: idx === 1 ? 0x1e3a5f : 0x7f1d1d,
      apronColor: 0xfde047,
      hatColor: 0xfef3c7,
      yaw: 0,
    });
    stVendor.group.position.set(0, 0.08, 0.9);
    disposables.push(stVendor);
    st.add(stBody, stCount, stRoof, stSnow, stVendor.group);
    fairGroup.add(st);
    colliders.push({ minX: sx - 1.5, maxX: sx + 1.5, minZ: sz - 2.0, maxZ: sz + 2.0, maxY: 4.5 });
  });

  // Winter Snow Tubing Slide («Тюбінг-гірка», relocated south to x: -15.8, z: -17.6..-41.3 so funicular stairs stay completely clear!)
  const slideGroup = new THREE.Group();
  slideGroup.position.set(-15.8, 0, 0);

  // North Wooden Access Stairs (z: -17.6 -> -21.2, y: 0 -> 4.5)
  for (let s = 0; s < 10; s++) {
    const t = (s + 0.5) / 10;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.28, 0.42)), warmWoodMat);
    step.position.set(0, t * 4.45, -17.6 - t * 3.6);
    step.castShadow = true;
    slideGroup.add(step);
  }
  const slideTower = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 4.5, 2.6)), warmWoodMat);
  slideTower.position.set(0, 2.25, -22.4);
  slideTower.castShadow = true;

  // Festive top arch on slide platform
  [-1.55, 1.55].forEach((ax) => {
    const aPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.2, 0.18)), darkIronMat);
    aPost.position.set(ax, 5.6, -22.4);
    slideGroup.add(aPost);
  });
  const slideArchTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 0.3, 0.25)), fairCyanRibbonMat);
  slideArchTop.position.set(0, 6.6, -22.4);
  slideGroup.add(slideArchTop);

  // Properly angled downward snow chute: z=-23.5 at y=4.55 -> z=-37.5 at y=0.22
  const slideChute = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.36, 14.65)), snowMat);
  slideChute.position.set(0, 2.38, -30.5);
  slideChute.rotation.x = -0.3;
  slideChute.receiveShadow = true;

  // Support trestles beneath the downward chute so nothing floats
  [
    [-26.8, 3.4],
    [-30.5, 2.3],
    [-34.2, 1.2],
  ].forEach(([tz, th]) => {
    [-1.25, 1.25].forEach((tx) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, th, 0.26)), warmWoodMat);
      leg.position.set(tx, th * 0.5, tz);
      leg.castShadow = true;
      slideGroup.add(leg);
    });
  });

  [-1.62, 1.62].forEach((rx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.72, 14.7)), fairCyanRibbonMat);
    rail.position.set(rx, 2.75, -30.5);
    rail.rotation.x = -0.3;
    slideGroup.add(rail);
  });

  // Flat snowy run-out landing carpet at bottom (z: -37.5..-41.3, clear north of EW road -43.5)
  const slideRunout = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.14, 3.8)), snowMat);
  slideRunout.position.set(0, 0.07, -39.4);
  slideRunout.receiveShadow = true;

  const demoTube = new THREE.Mesh(track(new THREE.TorusGeometry(0.55, 0.24, 10, 18)), ornamentRedMat);
  demoTube.rotation.x = Math.PI * 0.5;
  demoTube.position.set(0, 4.72, -22.5);
  const bottomTube = new THREE.Mesh(track(new THREE.TorusGeometry(0.55, 0.24, 10, 18)), ornamentCyanMat);
  bottomTube.rotation.x = Math.PI * 0.5;
  bottomTube.position.set(1.05, 0.34, -39.0);

  slideGroup.add(slideTower, slideChute, slideRunout, demoTube, bottomTube);
  fairGroup.add(slideGroup);
  colliders.push({ minX: -17.7, maxX: -13.9, minZ: -37.6, maxZ: -17.8, maxY: 6 });

  // Snowball Shooting Gallery («Сніжний тир», x: -10.5, z: -35)
  const tirGroup = new THREE.Group();
  tirGroup.position.set(-10.5, 0, -35);
  const tirRedMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCrimson, color: 0xef4444, roughness: 0.6 }),
  );
  const tirBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 3.0, 5.4)), tirRedMat);
  tirBody.position.set(-0.6, 1.5, 0);
  const tirShelf = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.95, 5.4)), warmWoodMat);
  tirShelf.position.set(1.25, 0.48, 0);
  const tirRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.55, 5.8)), snowMat);
  tirRoof.position.set(0, 3.2, 0);
  tirGroup.add(tirBody, tirShelf, tirRoof);

  interface TirTarget {
    mesh: THREE.Mesh;
    hitTimer: number;
  }
  const tirTargets: TirTarget[] = [];
  [-1.7, 0, 1.7].forEach((tz, idx) => {
    const tMesh = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.36, 0)),
      idx === 1 ? ornamentGoldMat : ornamentCyanMat,
    );
    tMesh.position.set(1.2, 1.45, tz);
    tirGroup.add(tMesh);
    tirTargets.push({ mesh: tMesh, hitTimer: 0 });
  });
  fairGroup.add(tirGroup);
  colliders.push({ minX: -12.8, maxX: -8.8, minZ: -38.0, maxZ: -32.0, maxY: 5 });

  // Active 3D snowball projectile mesh
  const snowballMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 10)), snowMat);
  snowballMesh.visible = false;
  root.add(snowballMesh);
  const snowballPos = new THREE.Vector3();
  const snowballVel = new THREE.Vector3();
  let snowballLife = 0;

  root.add(fairGroup);

  // ==========================================================
  // 2C. ENTERABLE AUTO SALON («Автосалон «Поділ Моторс», x: 14, z: -76)
  // ==========================================================
  const salonGroup = new THREE.Group();
  salonGroup.position.set(14, 0, -76);

  const salonFloor = new THREE.Mesh(track(new THREE.BoxGeometry(12.6, 0.14, 19.6)), marbleFloorMat);
  salonFloor.position.set(0, 0.07, 0);
  salonFloor.receiveShadow = true;
  const salonEast = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 5.2, 20.0)), darkIronMat);
  salonEast.position.set(6.25, 2.6, 0);
  const salonNorth = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, 5.2, 0.5)), clearGlassMat);
  salonNorth.position.set(0, 2.6, 9.75);
  const salonSouth = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, 5.2, 0.5)), clearGlassMat);
  salonSouth.position.set(0, 2.6, -9.75);
  // West facade facing road x = -2, wide open doorway z: -3.5..+3.5 (world -79.5..-72.5)
  const salonWestS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 6.2)), clearGlassMat);
  salonWestS.position.set(-6.25, 2.6, -6.6);
  const salonWestN = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 6.2)), clearGlassMat);
  salonWestN.position.set(-6.25, 2.6, 6.6);
  const salonRoof = new THREE.Mesh(track(new THREE.BoxGeometry(13.4, 0.9, 20.4)), darkIronMat);
  salonRoof.position.set(0, 5.65, 0);
  salonRoof.castShadow = true;
  const salonSnow = new THREE.Mesh(track(new THREE.BoxGeometry(13.5, 0.22, 20.5)), snowMat);
  salonSnow.position.set(0, 6.2, 0);

  const autoSalonSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.autoSalonSign,
      emissiveMap: textures.autoSalonSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    }),
  );
  const salonSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.3, 8.2)), autoSalonSignMat);
  salonSign.position.set(-6.6, 5.4, 0);

  // 3 Showroom Podiums + Miniature Display Cars (Sedan Silver, Sport Red, SUV Emerald)
  const showroomPodiums: [number, number, number][] = [
    [1.6, -5.8, 0xcbd5e1],
    [1.6, 0.0, 0xef4444],
    [1.6, 5.8, 0x10b981],
  ];
  showroomPodiums.forEach(([px, pz, col], idx) => {
    const pod = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 2.3, 0.26, 20)), creamStoneMat);
    pod.position.set(px, 0.16, pz);
    const carMat = track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, metalness: 0.65 }));
    const carB = new THREE.Mesh(
      track(new THREE.BoxGeometry(idx === 1 ? 2.4 : 2.3, idx === 2 ? 0.85 : 0.62, idx === 1 ? 1.1 : 1.15)),
      carMat,
    );
    carB.position.set(px, 0.65, pz);
    const carTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.25, idx === 2 ? 0.52 : 0.42, 0.96)),
      clearGlassMat,
    );
    carTop.position.set(px + 0.1, idx === 2 ? 1.25 : 1.1, pz);
    salonGroup.add(pod, carB, carTop);
  });

  const salonDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 1.05, 3.0)), warmWoodMat);
  salonDesk.position.set(-2.5, 0.58, -5.6);
  const salonMgr = createNpcPerson({ coatColor: 0x0f172a, apronColor: 0x38bdf8, hatColor: -1, yaw: -Math.PI * 0.5 });
  salonMgr.group.position.set(-1.5, 0.08, -5.6);
  disposables.push(salonMgr);
  registerLight(14, 4.2, -76, 0xe0f2fe, 6.2, 24, 1.4, 4.5);

  salonGroup.add(
    salonFloor, salonEast, salonNorth, salonSouth, salonWestS, salonWestN,
    salonRoof, salonSnow, salonSign, salonDesk, salonMgr.group,
  );
  root.add(salonGroup);

  colliders.push({ minX: 19.9, maxX: 20.6, minZ: -86.0, maxZ: -66.0, maxY: 7 });
  colliders.push({ minX: 7.4, maxX: 20.6, minZ: -66.5, maxZ: -65.9, maxY: 7 });
  colliders.push({ minX: 7.4, maxX: 20.6, minZ: -86.1, maxZ: -85.5, maxY: 7 });
  colliders.push({ minX: 7.4, maxX: 8.1, minZ: -86.0, maxZ: -79.4, maxY: 7 });
  colliders.push({ minX: 7.4, maxX: 8.1, minZ: -72.6, maxZ: -66.0, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 12.6, minZ: -83.2, maxZ: -80.0, maxY: 3 });

  shopZones.push({
    x: 11.4,
    y: 0,
    z: -77.5,
    radius: 4.5,
    info: {
      shopId: 'auto_salon',
      title: 'Автосалон «Поділ Моторс»',
      cashierName: 'Менеджер Игорь',
      items: [
        { id: 'car_sedan', name: 'Классический седан (Стандарт)', price: 0, hpRestore: 0, kind: 'car_model' },
        { id: 'car_sport', name: 'Спорткупе GT (88 км/ч)', price: 450, hpRestore: 0, kind: 'car_model' },
        { id: 'car_suv', name: 'Внедорожник 4x4 (Зимний)', price: 550, hpRestore: 0, kind: 'car_model' },
      ],
    },
  });

  // ==========================================================
  // 2D. WATERFRONT SPRINT START ARCH & CHECKPOINT GATE (x: 27.5, z: -64)
  // ==========================================================
  const raceStartGroup = new THREE.Group();
  raceStartGroup.position.set(27.5, 0, -64);
  const rPostL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), darkIronMat);
  rPostL.position.set(-4.6, 2.6, 0);
  const rPostR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), darkIronMat);
  rPostR.position.set(4.6, 2.6, 0);
  const raceSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.raceSign,
      emissiveMap: textures.raceSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    }),
  );
  const rBanner = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 1.1, 0.25)), raceSignMat);
  rBanner.position.set(0, 4.9, 0);
  raceStartGroup.add(rPostL, rPostR, rBanner);
  root.add(raceStartGroup);

  const raceCheckpointRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(3.8, 0.2, 10, 28, Math.PI)),
    ornamentGoldMat,
  );
  raceCheckpointRing.visible = false;
  root.add(raceCheckpointRing);
  const RACE_GATE_Z = [-20, 40, 100, 160, 220, 280];

  // ==========================================================
  // 3. CHURCH OF THE NATIVITY (x: 14.5, z: 27)
  // ==========================================================
  const churchGroup = new THREE.Group();
  churchGroup.position.set(14.5, 0, 27);

  const churchWhite = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCream, color: 0xfaf8f5, roughness: 0.72, metalness: 0.04 }),
  );
  const churchBody = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 7.2, 10.5)), churchWhite);
  churchBody.position.set(0, 3.6, 0);
  churchBody.castShadow = true;
  churchBody.receiveShadow = true;

  const churchRoof = new THREE.Mesh(track(new THREE.BoxGeometry(9.3, 0.3, 10.8)), snowMat);
  churchRoof.position.set(0, 7.35, 0);

  const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.4, 3.4, 16)), churchWhite);
  drum.position.set(0, 9.0, 0);
  const dome = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.45, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65)),
    goldMat,
  );
  dome.position.set(0, 10.7, 0);
  const crossPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8)), goldMat);
  crossPost.position.set(0, 13.7, 0);
  churchGroup.add(churchBody, churchRoof, drum, dome, crossPost);

  root.add(churchGroup);
  colliders.push({ minX: 9.8, maxX: 19.2, minZ: 21.6, maxZ: 32.4, maxY: 12 });

  // ==========================================================
  // 4. POSHTOVA PLAZA WINTER FOUNTAIN & CHRISTMAS TREE
  // ==========================================================
  const plazaCenter = new THREE.Group();
  plazaCenter.position.set(11, 0, -1);

  const basinOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 4.5, 0.75, 24)), creamStoneMat);
  basinOuter.position.set(0, 0.375, 0);
  basinOuter.receiveShadow = true;
  const basinSnow = new THREE.Mesh(track(new THREE.CylinderGeometry(3.85, 3.85, 0.16, 24)), snowMat);
  basinSnow.position.set(0, 0.68, 0);
  const centerPlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 1.0, 2.2, 12)), darkIronMat);
  centerPlinth.position.set(0, 1.5, 0);
  centerPlinth.castShadow = true;
  plazaCenter.add(basinOuter, basinSnow, centerPlinth);

  const treeGroup = new THREE.Group();
  treeGroup.position.set(7.5, 0, 3.5);
  const pineGreenMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.tropicalLeaf,
      color: 0x45a373,
      roughness: 0.88,
    }),
  );
  const trunkMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.darkWoodPlank,
      color: 0xb88b6f,
      roughness: 0.92,
    }),
  );
  const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 1.4, 8)), trunkMat);
  trunk.position.set(0, 0.7, 0);
  treeGroup.add(trunk);

  const treeGarlandMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
      roughness: 0.25,
    }),
  );

  for (let tier = 0; tier < 4; tier++) {
    const r = 2.6 - tier * 0.52;
    const h = 2.4 - tier * 0.25;
    const y = 2.0 + tier * 1.55;
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(r, h, 10)), pineGreenMat);
    cone.position.set(0, y, 0);
    cone.castShadow = true;
    const snowTip = new THREE.Mesh(track(new THREE.ConeGeometry(r * 0.95, h * 0.38, 10)), snowMat);
    snowTip.position.set(0, y + h * 0.34, 0);
    const garland = new THREE.Mesh(track(new THREE.TorusGeometry(r * 0.76, 0.06, 6, 18)), treeGarlandMat);
    garland.rotation.x = Math.PI / 2;
    garland.position.set(0, y - h * 0.22, 0);
    treeGroup.add(cone, snowTip, garland);
  }
  const starTop = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42, 0)), treeGarlandMat);
  starTop.position.set(0, 8.2, 0);
  treeGroup.add(starTop);

  registerLight(18.5, 4.5, 2.5, 0xffc966, 6.0, 18, 1.6, 1.4);
  addGiftBoxesCluster(treeGroup, 0, 0, 0);

  plazaCenter.add(treeGroup);
  root.add(plazaCenter);
  colliders.push({ minX: 6.5, maxX: 15.5, minZ: -5.5, maxZ: 3.5, maxY: 4 });
  colliders.push({ minX: 16.5, maxX: 20.5, minZ: 0.5, maxZ: 4.5, maxY: 8 });

  // ==========================================================
  // 5. ENTERABLE COZY CAFE "ПОДОЛ КАВА" WITH BARISTA, PASTRIES & CUSTOMERS (x: -14.5, z: 29)
  // ==========================================================
  const facadeMats = [
    track(new THREE.MeshStandardMaterial({ map: textures.facadeCream, roughness: 0.75 })),
    track(new THREE.MeshStandardMaterial({ map: textures.facadeOchre, roughness: 0.75 })),
    track(new THREE.MeshStandardMaterial({ map: textures.facadeSage, roughness: 0.75 })),
    track(new THREE.MeshStandardMaterial({ map: textures.facadeBrick, roughness: 0.8 })),
  ];
  const corniceMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe9e3d5, roughness: 0.7 }),
  );

  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(-14.5, 0, 29);

  const cafeFloor = new THREE.Mesh(track(new THREE.BoxGeometry(9.4, 0.14, 11.8)), woodFloorMat);
  cafeFloor.position.set(0, 0.07, 0);
  cafeFloor.receiveShadow = true;
  cafeGroup.add(cafeFloor);

  const cWallMat = facadeMats[1];
  const cBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.2, 12.0)), cWallMat);
  cBack.position.set(-4.52, 2.1, 0);
  cBack.castShadow = true;
  const cNorth = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 4.2, 0.45)), cWallMat);
  cNorth.position.set(0, 2.1, 5.78);
  const cSouth = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 4.2, 0.45)), cWallMat);
  cSouth.position.set(0, 2.1, -5.78);
  cafeGroup.add(cBack, cNorth, cSouth);

  const pierGeo = track(new THREE.BoxGeometry(0.32, 4.2, 3.6));
  const cFrontS = new THREE.Mesh(pierGeo, clearGlassMat);
  cFrontS.position.set(4.55, 2.1, -3.9);
  const cFrontN = new THREE.Mesh(pierGeo, clearGlassMat);
  cFrontN.position.set(4.55, 2.1, 3.9);
  const doorHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.1, 4.4)), cWallMat);
  doorHeader.position.set(4.55, 3.65, 0);
  cafeGroup.add(cFrontS, cFrontN, doorHeader);

  const cafeSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cafeSign,
      emissiveMap: textures.cafeSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    }),
  );
  const cSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.0, 4.6)), cafeSignMat);
  cSign.position.set(4.9, 3.7, 0);
  const cAwning = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.18, 5.6)), darkIronMat);
  cAwning.position.set(5.45, 3.05, 0);
  cAwning.rotation.z = -0.22;
  cafeGroup.add(cSign, cAwning);
  addFestiveGarland(cafeGroup, 5.05, 4.35, 0, 5.2, Math.PI * 0.5);

  // Espresso Counter + Glass Pastry Display + Barista NPC + 2 Customers!
  const cCounter = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 1.15, 3.4)), warmWoodMat);
  cCounter.position.set(-2.0, 0.65, 3.2);
  const espresso = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.55, 0.9)), darkIronMat);
  espresso.position.set(-2.1, 1.5, 4.0);
  const pastryCase = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.65, 1.5)), clearGlassMat);
  pastryCase.position.set(-1.35, 1.55, 2.4);
  cafeGroup.add(cCounter, espresso, pastryCase);
  addShopPropsOnShelf(cafeGroup, -1.4, 1.38, 2.4, 4, true);

  const barista = createNpcPerson({ coatColor: 0x3b2f2f, apronColor: 0x15803d, hatColor: -1, yaw: -Math.PI * 0.5 });
  barista.group.position.set(-3.45, 0.08, 3.0);
  const cafeCust1 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xf59e0b, seated: true, yaw: Math.PI * 0.5 });
  cafeCust1.group.position.set(0.4, 0.08, -2.6);
  const cafeCust2 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xbe123c, yaw: Math.PI * 0.7 });
  cafeCust2.group.position.set(-0.2, 0.08, 2.2);
  disposables.push(barista, cafeCust1, cafeCust2);
  cafeGroup.add(barista.group, cafeCust1.group, cafeCust2.group);

  [-2.6, 0.4].forEach((tz) => {
    const tblTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 12)), warmWoodMat);
    tblTop.position.set(1.4, 0.84, tz);
    const tblLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.78, 8)), darkIronMat);
    tblLeg.position.set(1.4, 0.44, tz);
    const tblLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 8)), lampBulbMat);
    tblLamp.position.set(1.4, 1.04, tz);
    const chair = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.48, 0.45)), warmWoodMat);
    chair.position.set(0.4, 0.3, tz);
    cafeGroup.add(tblTop, tblLeg, tblLamp, chair);
  });

  const cafeUpper = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 8.2, 12.0)), cWallMat);
  cafeUpper.position.set(0, 8.3, 0);
  cafeUpper.castShadow = true;
  const cafeRoof = new THREE.Mesh(track(new THREE.BoxGeometry(9.9, 1.4, 12.4)), roofDarkMat);
  cafeRoof.position.set(0, 13.1, 0);
  const cafeSnow = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.25, 12.5)), snowMat);
  cafeSnow.position.set(0, 13.9, 0);
  cafeGroup.add(cafeUpper, cafeRoof, cafeSnow);

  registerLight(-14.5, 3.6, 29, 0xffcb77, 5.5, 15, 1.6, 4.2);

  root.add(cafeGroup);
  colliders.push({ minX: -19.3, maxX: -18.7, minZ: 23.0, maxZ: 35.0, maxY: 14 });
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 34.4, maxZ: 35.2, maxY: 14 });
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 22.8, maxZ: 23.6, maxY: 14 });
  colliders.push({ minX: -10.2, maxX: -9.6, minZ: 23.2, maxZ: 27.0, maxY: 14 });
  colliders.push({ minX: -10.2, maxX: -9.6, minZ: 31.0, maxZ: 34.8, maxY: 14 });
  colliders.push({ minX: -17.6, maxX: -15.4, minZ: 30.5, maxZ: 34.0, maxY: 4 });
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 23.0, maxZ: 35.0, minY: 4.5, maxY: 14 });

  shopZones.push({
    x: -15.0,
    y: 0,
    z: 31.8,
    radius: 3.4,
    info: {
      shopId: 'podil_kava',
      title: 'Кофейня «Подол Кава»',
      cashierName: 'Бариста Артем',
      items: [
        { id: 'cappuccino', name: 'Горячий Капучино', price: 75, hpRestore: 25, kind: 'drink' },
        { id: 'croissant', name: 'Круассан с шоколадом', price: 60, hpRestore: 25, kind: 'food' },
        { id: 'kyiv_cake', name: 'Кусочек Киевского торта', price: 110, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // ==========================================================
  // 5B. ENTERABLE SUPERMARKET "ПОДІЛ МАРКЕТ" (x: -14.5, z: 65.5)
  // ==========================================================
  const marketGroup = new THREE.Group();
  marketGroup.position.set(-14.5, 0, 65.5);

  const mFloor = new THREE.Mesh(track(new THREE.BoxGeometry(9.4, 0.14, 11.4)), marbleFloorMat);
  mFloor.position.set(0, 0.07, 0);
  mFloor.receiveShadow = true;
  marketGroup.add(mFloor);

  const mWallMat = facadeMats[3];
  const mBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.2, 11.5)), mWallMat);
  mBack.position.set(-4.52, 2.1, 0);
  const mNorth = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 4.2, 0.45)), mWallMat);
  mNorth.position.set(0, 2.1, 5.55);
  const mSouth = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 4.2, 0.45)), mWallMat);
  mSouth.position.set(0, 2.1, -5.55);
  const mFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 3.4)), clearGlassMat);
  mFrontS.position.set(4.55, 2.1, -3.8);
  const mFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 3.4)), clearGlassMat);
  mFrontN.position.set(4.55, 2.1, 3.8);
  const mHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.1, 4.4)), mWallMat);
  mHeader.position.set(4.55, 3.65, 0);
  marketGroup.add(mBack, mNorth, mSouth, mFrontS, mFrontN, mHeader);

  const mSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.marketSign,
      emissiveMap: textures.marketSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.35,
    }),
  );
  const mSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.0, 4.8)), mSignMat);
  mSign.position.set(4.9, 3.7, 0);
  marketGroup.add(mSign);
  addFestiveGarland(marketGroup, 5.05, 4.35, 0, 5.2, Math.PI * 0.5);

  // Grocery shelves stocked with products & refrigerated drinks cooler + checkout counter
  [-1.8, 1.4].forEach((sz) => {
    const rack = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.75, 0.75)), darkIronMat);
    rack.position.set(-0.8, 0.95, sz);
    marketGroup.add(rack);
    addShopPropsOnShelf(marketGroup, -0.8, 1.35, sz + 0.15, 7, false);
    addShopPropsOnShelf(marketGroup, -0.8, 1.98, sz + 0.15, 7, false);
  });
  const fridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.2, 3.2)), clearGlassMat);
  fridge.position.set(-3.7, 1.15, 2.2);
  marketGroup.add(fridge);
  addShopPropsOnShelf(marketGroup, -3.7, 1.1, 2.2, 6, true);

  const mCheckout = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 1.05, 1.1)), warmWoodMat);
  mCheckout.position.set(-2.2, 0.6, -3.8);
  marketGroup.add(mCheckout);

  const marketCashier = createNpcPerson({ coatColor: 0x065f46, apronColor: 0x34d399, hatColor: -1, yaw: Math.PI });
  marketCashier.group.position.set(-2.2, 0.08, -4.65);
  const mShopper1 = createNpcPerson({ coatColor: 0x334155, hatColor: 0xd97706, yaw: 0 });
  mShopper1.group.position.set(-0.6, 0.08, 0.1);
  const mShopper2 = createNpcPerson({ coatColor: 0x581c87, hatColor: 0xf43f5e, yaw: Math.PI * 0.5 });
  mShopper2.group.position.set(-2.6, 0.08, 2.0);
  disposables.push(marketCashier, mShopper1, mShopper2);
  marketGroup.add(marketCashier.group, mShopper1.group, mShopper2.group);

  const mUpper = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 7.6, 11.5)), mWallMat);
  mUpper.position.set(0, 8.0, 0);
  mUpper.castShadow = true;
  const mRoof = new THREE.Mesh(track(new THREE.BoxGeometry(9.9, 1.4, 11.9)), roofDarkMat);
  mRoof.position.set(0, 12.5, 0);
  const mSnow = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.25, 12.0)), snowMat);
  mSnow.position.set(0, 13.3, 0);
  registerLight(-14.5, 3.7, 65.5, 0xe2f8ff, 5.5, 16, 1.5, 4.2);
  marketGroup.add(mUpper, mRoof, mSnow);
  root.add(marketGroup);

  colliders.push({ minX: -19.3, maxX: -18.7, minZ: 59.8, maxZ: 71.2, maxY: 14 });
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 70.6, maxZ: 71.4, maxY: 14 });
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 59.6, maxZ: 60.4, maxY: 14 });
  colliders.push({ minX: -10.2, maxX: -9.6, minZ: 60.0, maxZ: 63.5, maxY: 14 });
  colliders.push({ minX: -10.2, maxX: -9.6, minZ: 67.5, maxZ: 71.0, maxY: 14 });
  colliders.push({ minX: -17.0, maxX: -13.6, minZ: 63.2, maxZ: 64.2, maxY: 3 }); // shelf 1
  colliders.push({ minX: -17.0, maxX: -13.6, minZ: 66.4, maxZ: 67.4, maxY: 3 }); // shelf 2
  colliders.push({ minX: -17.7, maxX: -15.6, minZ: 61.1, maxZ: 62.3, maxY: 3 }); // checkout
  colliders.push({ minX: -19.3, maxX: -9.7, minZ: 59.8, maxZ: 71.2, minY: 4.5, maxY: 14 });

  shopZones.push({
    x: -16.5,
    y: 0,
    z: 62.2,
    radius: 3.4,
    info: {
      shopId: 'podil_market',
      title: 'Супермаркет «Поділ Маркет»',
      cashierName: 'Кассир Ірина',
      items: [
        { id: 'sandwich', name: 'Тёплый сэндвич с курицей', price: 95, hpRestore: 35, kind: 'food' },
        { id: 'juice', name: 'Яблочный сок', price: 40, hpRestore: 15, kind: 'drink' },
        { id: 'chocolate', name: 'Шоколад «Світоч»', price: 50, hpRestore: 20, kind: 'food' },
      ],
    },
  });

  // ==========================================================
  // 5C. ENTERABLE BAKERY "ХЛІБ І СІЛЬ" (x: 13.5, z: 65.5, open on -X)
  // ==========================================================
  const bakeryGroup = new THREE.Group();
  bakeryGroup.position.set(13.5, 0, 65.5);

  const bFloor = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.14, 11.4)), woodFloorMat);
  bFloor.position.set(0, 0.07, 0);
  bFloor.receiveShadow = true;
  bakeryGroup.add(bFloor);

  const bWallMat = facadeMats[0];
  const bBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.2, 11.5)), bWallMat);
  bBack.position.set(6.9, 2.1, 0);
  const bNorth = new THREE.Mesh(track(new THREE.BoxGeometry(14.3, 4.2, 0.45)), bWallMat);
  bNorth.position.set(0, 2.1, 5.55);
  const bSouth = new THREE.Mesh(track(new THREE.BoxGeometry(14.3, 4.2, 0.45)), bWallMat);
  bSouth.position.set(0, 2.1, -5.55);
  const bFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 3.4)), clearGlassMat);
  bFrontS.position.set(-7.0, 2.1, -3.8);
  const bFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 3.4)), clearGlassMat);
  bFrontN.position.set(-7.0, 2.1, 3.8);
  const bHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 1.1, 4.4)), bWallMat);
  bHeader.position.set(-7.0, 3.65, 0);
  bakeryGroup.add(bBack, bNorth, bSouth, bFrontS, bFrontN, bHeader);

  const bSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.bakerySign,
      emissiveMap: textures.bakerySign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.35,
    }),
  );
  const bSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.0, 4.8)), bSignMat);
  bSign.position.set(-7.35, 3.7, 0);
  bakeryGroup.add(bSign);
  addFestiveGarland(bakeryGroup, -7.45, 4.35, 0, 5.2, Math.PI * 0.5);

  // Bakery counter, golden loaves, bread racks, Baker NPC & 2 visitors
  const bCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 1.15, 4.4)), warmWoodMat);
  bCounter.position.set(2.5, 0.65, 0);
  const bDisplay = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.6, 3.8)), clearGlassMat);
  bDisplay.position.set(2.1, 1.5, 0);
  const breadRack = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 2.1, 4.6)), warmWoodMat);
  breadRack.position.set(5.6, 1.1, 0);
  bakeryGroup.add(bCounter, bDisplay, breadRack);
  addShopPropsOnShelf(bakeryGroup, 2.1, 1.38, 0, 8, true);
  addShopPropsOnShelf(bakeryGroup, 5.3, 1.5, 0, 8, true);

  const baker = createNpcPerson({ coatColor: 0xf8fafc, apronColor: 0xd97706, hatColor: 0xffffff, yaw: Math.PI * 0.5 });
  baker.group.position.set(3.85, 0.08, 0);
  const bCust1 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xbe123c, yaw: -Math.PI * 0.5 });
  bCust1.group.position.set(0.8, 0.08, -1.0);
  const bCust2 = createNpcPerson({ coatColor: 0x3f6212, hatColor: 0xf59e0b, yaw: -Math.PI * 0.4 });
  bCust2.group.position.set(-1.5, 0.08, 2.4);
  disposables.push(baker, bCust1, bCust2);
  bakeryGroup.add(baker.group, bCust1.group, bCust2.group);

  const bUpper = new THREE.Mesh(track(new THREE.BoxGeometry(14.5, 8.2, 11.5)), bWallMat);
  bUpper.position.set(0, 8.3, 0);
  bUpper.castShadow = true;
  const bRoof = new THREE.Mesh(track(new THREE.BoxGeometry(14.9, 1.4, 11.9)), roofDarkMat);
  bRoof.position.set(0, 13.1, 0);
  const bSnow = new THREE.Mesh(track(new THREE.BoxGeometry(15.0, 0.25, 12.0)), snowMat);
  bSnow.position.set(0, 13.9, 0);
  registerLight(13.5, 3.7, 65.5, 0xffcb77, 5.5, 16, 1.5, 4.2);
  bakeryGroup.add(bUpper, bRoof, bSnow);
  root.add(bakeryGroup);

  colliders.push({ minX: 20.0, maxX: 20.8, minZ: 59.8, maxZ: 71.2, maxY: 14 });
  colliders.push({ minX: 6.2, maxX: 20.8, minZ: 70.6, maxZ: 71.4, maxY: 14 });
  colliders.push({ minX: 6.2, maxX: 20.8, minZ: 59.6, maxZ: 60.4, maxY: 14 });
  colliders.push({ minX: 6.2, maxX: 6.8, minZ: 60.0, maxZ: 63.5, maxY: 14 });
  colliders.push({ minX: 6.2, maxX: 6.8, minZ: 67.5, maxZ: 71.0, maxY: 14 });
  colliders.push({ minX: 15.1, maxX: 16.9, minZ: 63.2, maxZ: 67.8, maxY: 3 }); // bakery counter
  colliders.push({ minX: 6.2, maxX: 20.8, minZ: 59.8, maxZ: 71.2, minY: 4.5, maxY: 14 });

  shopZones.push({
    x: 15.6,
    y: 0,
    z: 65.5,
    radius: 3.6,
    info: {
      shopId: 'bakery',
      title: 'Пекарня «Хліб і Сіль»',
      cashierName: 'Пекарь Тарас',
      items: [
        { id: 'khachapuri', name: 'Горячий хачапури', price: 85, hpRestore: 35, kind: 'food' },
        { id: 'cocoa', name: 'Какао с маршмеллоу', price: 70, hpRestore: 25, kind: 'drink' },
        { id: 'donut', name: 'Пончик с глазурью', price: 45, hpRestore: 20, kind: 'food' },
      ],
    },
  });

  // ==========================================================
  // 6. ALL OTHER PODIL CITY BLOCKS (POSHTOVA -> KONTRAKTOVA)
  // ==========================================================
  const buildPodilHouse = (
    bx: number,
    bz: number,
    w: number,
    h: number,
    d: number,
    matIdx: number,
    shopSide: 'east' | 'west' | 'both' = 'east',
  ) => {
    const house = new THREE.Group();
    house.position.set(bx, 0, bz);

    const body = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), facadeMats[matIdx % 4]);
    body.position.set(0, h / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    const cornice = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35)), corniceMat);
    cornice.position.set(0, h + 0.12, 0);
    house.add(cornice);

    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.45, 1.45, d + 0.45)), roofDarkMat);
    roof.position.set(0, h + 0.88, 0);
    const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.55, 0.26, d + 0.55)), snowMat);
    roofSnow.position.set(0, h + 1.72, 0);
    house.add(roof, roofSnow);

    // Classic Kyiv pediment / mansard turret detail on alternating buildings
    if (matIdx % 2 === 0) {
      const pediment = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.62, 1.35, d * 0.48)), facadeMats[(matIdx + 1) % 4]);
      pediment.position.set(0, h + 2.25, 0);
      const pedCap = new THREE.Mesh(track(new THREE.ConeGeometry(Math.min(w, d) * 0.28, 1.5, 4)), goldMat);
      pedCap.rotation.y = Math.PI * 0.25;
      pedCap.position.set(0, h + 3.55, 0);
      house.add(pediment, pedCap);
    } else {
      const balcE = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.65, d * 0.34)), darkIronMat);
      balcE.position.set(w / 2 + 0.26, 4.9, 0);
      house.add(balcE);
    }

    if (shopSide === 'east' || shopSide === 'both') {
      const shopE = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.4, d * 0.74)), warmGlassMat);
      shopE.position.set(w / 2 + 0.08, 1.5, 0);
      house.add(shopE);
    }
    if (shopSide === 'west' || shopSide === 'both') {
      const shopW = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 2.4, d * 0.74)), warmGlassMat);
      shopW.position.set(-w / 2 - 0.08, 1.5, 0);
      house.add(shopW);
    }

    root.add(house);
    colliders.push({
      minX: bx - w / 2,
      maxX: bx + w / 2,
      minZ: bz - d / 2,
      maxZ: bz + d / 2,
      minY: -0.5,
      maxY: h + 2,
    });
  };

  // --- Column C (x = -14.5; z=29 is Cafe, z=65.5 is Podil Market!) ---
  buildPodilHouse(-14.5, 42.5, 9.5, 14.2, 12, 0, 'both');
  buildPodilHouse(-14.5, 77.5, 9.5, 13.5, 10.5, 2, 'both');
  buildPodilHouse(-14.5, 100.5, 9.5, 14.0, 12, 0, 'both');
  buildPodilHouse(-14.5, 113.5, 9.5, 12.2, 11.5, 3, 'both');
  buildPodilHouse(-14.5, 136, 9.5, 13.2, 11.5, 1, 'both');
  buildPodilHouse(-14.5, 148.5, 9.5, 15.0, 11.5, 2, 'both');
  buildPodilHouse(-14.5, 172, 9.5, 12.8, 11.5, 0, 'both');
  buildPodilHouse(-14.5, 184.5, 9.5, 14.4, 11.5, 3, 'both');

  // --- Column E (x = 13.5; z=42 is Skver Sahaidachnoho, z=65.5 is Bakery, z=105.5 is UKRSIBBANK, z=136 is Gas Station!) ---
  buildPodilHouse(13.5, 77.5, 14.5, 14.5, 10.5, 0, 'both');
  buildPodilHouse(13.5, 148.5, 14.5, 12.4, 11.5, 1, 'both');
  buildPodilHouse(13.5, 170.5, 14.5, 15.0, 9.0, 3, 'both');

  // --- South Poshtova & Volodymyrskyi Uzviz Quarter (directly ahead from Metro exit!) ---
  // West Column C South (x = -14.5; z=-102.5 is Sailor Skver!)
  buildPodilHouse(-14.5, -60.5, 10.5, 13.5, 12.0, 0, 'both');
  buildPodilHouse(-14.5, -75.0, 10.5, 15.2, 12.5, 2, 'both');
  buildPodilHouse(-14.5, -90.5, 10.5, 14.0, 13.0, 3, 'both');
  buildPodilHouse(-14.5, -125.0, 10.5, 14.8, 12.5, 0, 'both');
  buildPodilHouse(-14.5, -139.0, 10.5, 13.6, 12.0, 2, 'both');

  // East Column E South (x = 13.5, flanking Auto Salon at z: -86..-66)
  buildPodilHouse(13.5, -59.5, 14.2, 14.5, 11.5, 1, 'both');
  buildPodilHouse(13.5, -96.0, 14.2, 15.4, 15.0, 3, 'both');
  buildPodilHouse(13.5, -125.0, 14.2, 14.2, 12.5, 0, 'both');
  buildPodilHouse(13.5, -139.0, 14.2, 16.0, 12.0, 2, 'both');
  // Maidan East Historic Guildhall infill (between Glavposhtamt & Conservatory)
  buildPodilHouse(16.0, -203.0, 10.2, 15.5, 14.0, 1, 'west');

  // West Slope Avenue Houses (x = -30.5, framing the right-hand vista south of the Fair!)
  buildPodilHouse(-30.5, -62.0, 9.5, 14.2, 13.0, 3, 'east');
  buildPodilHouse(-30.5, -78.0, 9.5, 16.0, 13.5, 0, 'east');
  buildPodilHouse(-30.5, -96.0, 9.5, 13.8, 14.0, 2, 'east');
  buildPodilHouse(-30.5, -125.0, 9.5, 15.0, 12.5, 1, 'east');
  buildPodilHouse(-30.5, -139.5, 9.5, 13.5, 12.0, 3, 'east');

  // ==========================================================
  // 6A. POCKET PARKS («СКВЕРИ»), MONUMENTS & STREET BENCHES
  // ==========================================================
  const benchSeatGeo = track(new THREE.BoxGeometry(2.1, 0.1, 0.56));
  const benchBackGeo = track(new THREE.BoxGeometry(2.1, 0.48, 0.1));
  const benchLegGeo = track(new THREE.BoxGeometry(0.12, 0.46, 0.54));
  const benchSnowGeo = track(new THREE.BoxGeometry(2.05, 0.06, 0.14));
  const bronzeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x526152, roughness: 0.42, metalness: 0.72 }),
  );
  const darkGraniteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2a3340, roughness: 0.72, metalness: 0.14 }),
  );

  const addStreetBench = (
    bx: number,
    bz: number,
    rotY: number,
    sitter?: { coat: number; hat: number },
  ) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, 0, bz);
    bGrp.rotation.y = rotY;
    const seat = new THREE.Mesh(benchSeatGeo, warmWoodMat);
    seat.position.set(0, 0.46, 0);
    seat.castShadow = true;
    const back = new THREE.Mesh(benchBackGeo, warmWoodMat);
    back.position.set(0, 0.76, -0.24);
    back.rotation.x = -0.14;
    const snowRim = new THREE.Mesh(benchSnowGeo, snowMat);
    snowRim.position.set(0, 1.02, -0.26);
    const legL = new THREE.Mesh(benchLegGeo, darkIronMat);
    legL.position.set(-0.88, 0.23, 0);
    const legR = new THREE.Mesh(benchLegGeo, darkIronMat);
    legR.position.set(0.88, 0.23, 0);
    bGrp.add(seat, back, snowRim, legL, legR);
    if (sitter) {
      const npc = createNpcPerson({
        coatColor: sitter.coat,
        hatColor: sitter.hat,
        seated: true,
        yaw: 0,
      });
      npc.group.position.set(0.25, 0.08, 0.06);
      disposables.push(npc);
      bGrp.add(npc.group);
    } else {
      benchSpots.push({ x: bx, y: 0, z: bz, yaw: rotY });
    }
    root.add(bGrp);
    const isNS = Math.abs(Math.sin(rotY)) > 0.7;
    colliders.push({
      minX: bx - (isNS ? 0.35 : 1.05),
      maxX: bx + (isNS ? 0.35 : 1.05),
      minZ: bz - (isNS ? 1.05 : 0.35),
      maxZ: bz + (isNS ? 1.05 : 0.35),
      maxY: 1.5,
    });
  };

  interface RideableSwingItem {
    pivot: THREE.Group;
    seatMarker: THREE.Object3D;
    worldPos: THREE.Vector3;
    riderYaw: number;
    phase: number;
  }
  const rideableSwings: RideableSwingItem[] = [];
  let activeSwingIdx: number | null = null;
  let activeSwingPump = false;
  let activeSwingAmp = 0.14;

  // 1) Сквер Сагайдачного + Пам'ятник Гетьману Сагайдачному + Паркова гойдалка (x: 13.5, z: 42)
  const skverGroup = new THREE.Group();
  skverGroup.position.set(13.5, 0, 42);
  const skPad = new THREE.Mesh(track(new THREE.BoxGeometry(16.6, 0.12, 14.0)), creamStoneMat);
  skPad.position.set(0, 0.06, 0);
  skPad.receiveShadow = true;
  const skRing = new THREE.Mesh(track(new THREE.CylinderGeometry(3.8, 4.0, 0.16, 20)), darkGraniteMat);
  skRing.position.set(-1.5, 0.08, -0.5);
  skverGroup.add(skPad, skRing);

  // Monument to Hetman Petro Sahaidachnyi at (-1.5, -0.5) local -> world (12.0, 0, 41.5)
  const monBase1 = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.45, 2.8)), darkGraniteMat);
  monBase1.position.set(-1.5, 0.32, -0.5);
  const monPed = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 2.2, 1.75)), darkGraniteMat);
  monPed.position.set(-1.5, 1.62, -0.5);
  monPed.castShadow = true;
  const monPlaque = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.55, 0.12)), goldMat);
  monPlaque.position.set(-1.5, 1.65, -1.4);
  const monHorseBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.85, 2.0)), bronzeMat);
  monHorseBody.position.set(-1.5, 3.3, -0.5);
  monHorseBody.castShadow = true;
  const monHorseNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.34, 0.95, 8)), bronzeMat);
  monHorseNeck.position.set(-1.5, 3.9, -1.35);
  monHorseNeck.rotation.x = 0.52;
  const monRider = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.32, 1.15, 8)), bronzeMat);
  monRider.position.set(-1.5, 4.25, -0.45);
  const monHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 10)), bronzeMat);
  monHead.position.set(-1.5, 5.0, -0.45);
  const monMace = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6)), goldMat);
  monMace.position.set(-1.12, 4.75, -0.75);
  monMace.rotation.z = -0.38;
  skverGroup.add(monBase1, monPed, monPlaque, monHorseBody, monHorseNeck, monRider, monHead, monMace);
  registerLight(12.0, 2.2, 40.0, 0xffd27d, 5.5, 20, 1.5, 1.4);
  colliders.push({ minX: 10.4, maxX: 13.6, minZ: 39.9, maxZ: 43.1, maxY: 7 });

  // Corner pine trees inside Skver Sahaidachnoho
  [
    [-6.8, -5.2],
    [6.8, -5.2],
    [-6.8, 5.2],
    [6.8, 5.2],
  ].forEach(([tx, tz]) => {
    const tt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 6)), trunkMat);
    tt.position.set(tx, 0.7, tz);
    const tc = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 3.2, 8)), pineGreenMat);
    tc.position.set(tx, 2.65, tz);
    const ts = new THREE.Mesh(track(new THREE.ConeGeometry(1.05, 1.35, 8)), snowMat);
    ts.position.set(tx, 3.45, tz);
    skverGroup.add(tt, tc, ts);
  });

  // Illuminated Rideable Wooden Swing inside Skver Sahaidachnoho (world 18.5, 0, 45.2)
  const skSwFrameL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8)), warmWoodMat);
  skSwFrameL.position.set(5.0, 1.6, 1.7);
  const skSwFrameR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8)), warmWoodMat);
  skSwFrameR.position.set(5.0, 1.6, 4.7);
  const skSwTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 8)), darkIronMat);
  skSwTop.rotation.x = Math.PI * 0.5;
  skSwTop.position.set(5.0, 3.15, 3.2);
  const skSwLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 8)), lampBulbMat);
  skSwLamp.position.set(5.0, 3.35, 3.2);
  const skSwPivot = new THREE.Group();
  skSwPivot.position.set(5.0, 3.1, 3.2);
  const skRopeGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 2.38, 5));
  const skRope1 = new THREE.Mesh(skRopeGeo, darkIronMat);
  skRope1.position.set(0, -1.19, -0.42);
  const skRope2 = new THREE.Mesh(skRopeGeo, darkIronMat);
  skRope2.position.set(0, -1.19, 0.42);
  const skSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.09, 1.0)), ornamentGoldMat);
  skSeat.position.set(0, -2.38, 0);
  const skSeatMarker = new THREE.Object3D();
  skSeatMarker.position.set(0, -2.38, 0);
  skSwPivot.add(skRope1, skRope2, skSeat, skSeatMarker);
  skverGroup.add(skSwFrameL, skSwFrameR, skSwTop, skSwLamp, skSwPivot);
  rideableSwings.push({
    pivot: skSwPivot,
    seatMarker: skSeatMarker,
    worldPos: new THREE.Vector3(18.5, 0, 45.2),
    riderYaw: Math.PI * 0.5,
    phase: 0.4,
  });
  root.add(skverGroup);

  // Benches inside Skver Sahaidachnoho
  addStreetBench(8.2, 41.5, Math.PI * 0.5, { coat: 0x334155, hat: 0xf59e0b });
  addStreetBench(12.0, 46.2, Math.PI);
  addStreetBench(12.0, 36.8, 0);
  addStreetBench(15.6, 40.5, -Math.PI * 0.5);

  // 2) South Poshtova Sailor Skver («Матроський сквер», x: -14.5, z: -102.5)
  const southSkver = new THREE.Group();
  southSkver.position.set(-14.5, 0, -102.5);
  const sSkPad = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 0.12, 11.0)), creamStoneMat);
  sSkPad.position.set(0, 0.06, 0);
  sSkPad.receiveShadow = true;
  const sPed = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.35, 1.5, 12)), darkGraniteMat);
  sPed.position.set(0, 0.85, 0);
  const sPillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.4, 2.2, 10)), bronzeMat);
  sPillar.position.set(0, 2.6, 0);
  const sRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.52, 0.09, 8, 18)), goldMat);
  sRing.position.set(0, 3.85, 0);
  [-3.8, 3.8].forEach((tx) => {
    const t = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6)), trunkMat);
    t.position.set(tx, 0.65, 3.8);
    const c = new THREE.Mesh(track(new THREE.ConeGeometry(1.0, 2.8, 8)), pineGreenMat);
    c.position.set(tx, 2.4, 3.8);
    southSkver.add(t, c);
  });
  southSkver.add(sSkPad, sPed, sPillar, sRing);
  root.add(southSkver);
  colliders.push({ minX: -15.9, maxX: -13.1, minZ: -103.9, maxZ: -101.1, maxY: 5 });
  addStreetBench(-10.5, -102.5, Math.PI * 0.5);
  addStreetBench(-14.5, -98.4, 0, { coat: 0x0f766e, hat: 0xfef3c7 });

  // 3) Street Benches ("лавочки") along Podil Houses, Cafes, Museum & Naberezhna Promenade
  addStreetBench(-9.6, 25.0, Math.PI * 0.5);
  addStreetBench(-9.6, 33.2, Math.PI * 0.5);
  addStreetBench(-9.1, 41.0, Math.PI * 0.5);
  addStreetBench(-9.1, 45.8, Math.PI * 0.5, { coat: 0x1e3a5f, hat: 0xbe123c });
  addStreetBench(-9.6, 69.5, Math.PI * 0.5);
  addStreetBench(-9.1, 78.0, Math.PI * 0.5);
  addStreetBench(-9.1, 100.5, Math.PI * 0.5);
  addStreetBench(-9.1, 136.0, Math.PI * 0.5);
  addStreetBench(-9.1, 172.0, Math.PI * 0.5);
  addStreetBench(5.6, 61.5, -Math.PI * 0.5, { coat: 0x7c2d12, hat: 0xfde047 });
  addStreetBench(5.6, 69.5, -Math.PI * 0.5);
  addStreetBench(5.6, 77.5, -Math.PI * 0.5);
  addStreetBench(5.6, 148.5, -Math.PI * 0.5);
  addStreetBench(5.6, 170.5, -Math.PI * 0.5);
  addStreetBench(5.6, 215.5, -Math.PI * 0.5);
  addStreetBench(5.6, 226.5, -Math.PI * 0.5);
  addStreetBench(5.6, 260.0, -Math.PI * 0.5);
  addStreetBench(5.6, 272.0, -Math.PI * 0.5);
  // South Poshtova street benches
  addStreetBench(-8.7, -60.5, Math.PI * 0.5);
  addStreetBench(-8.7, -75.0, Math.PI * 0.5, { coat: 0x581c87, hat: 0xfbbf24 });
  addStreetBench(5.6, -59.5, -Math.PI * 0.5);
  addStreetBench(5.6, -96.0, -Math.PI * 0.5);
  addStreetBench(5.6, -125.0, -Math.PI * 0.5);
  // Naberezhna riverside promenade benches overlooking frozen Dnieper
  addStreetBench(32.8, -40.0, Math.PI * 0.5);
  addStreetBench(32.8, -2.0, Math.PI * 0.5);
  addStreetBench(32.8, 66.0, Math.PI * 0.5, { coat: 0x0f172a, hat: 0x38bdf8 });
  addStreetBench(32.8, 130.0, Math.PI * 0.5);
  addStreetBench(32.8, 198.0, Math.PI * 0.5);

  // --- 6b. DRIVE-IN GAS STATION & AUTO PAINT SHOP (АЗС · СТО ПОДІЛ at x: 13.5, z: 136) ---
  const gasGroup = new THREE.Group();
  gasGroup.position.set(13.5, 0, 136);

  const gasPad = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 0.1, 12.4)), darkIronMat);
  gasPad.position.set(0, 0.05, 0);
  gasPad.receiveShadow = true;
  const gasCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.5, 11.2)), creamStoneMat);
  gasCanopy.position.set(0, 4.35, 0);
  gasCanopy.castShadow = true;
  const gasCanopySnow = new THREE.Mesh(track(new THREE.BoxGeometry(14.1, 0.18, 11.3)), snowMat);
  gasCanopySnow.position.set(0, 4.68, 0);
  const gasCyanTrim = new THREE.Mesh(track(new THREE.BoxGeometry(14.15, 0.22, 11.35)), ornamentCyanMat);
  gasCyanTrim.position.set(0, 4.15, 0);
  gasGroup.add(gasPad, gasCanopy, gasCanopySnow, gasCyanTrim);

  // Support pillars on east/island side leaving west drive-through lane (x: 4.5..11.0) wide open for driving!
  [
    [-1.2, -4.6],
    [-1.2, 4.6],
    [5.8, -4.6],
    [5.8, 4.6],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.1, 0.45)), darkIronMat);
    p.position.set(px, 2.1, pz);
    gasGroup.add(p);
  });

  // Gas pumps & Mechanic NPC
  [-2.0, 2.0].forEach((pz) => {
    const pump = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 1.75, 0.9)), metroTrainBlue);
    pump.position.set(-1.2, 0.95, pz);
    const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.45, 0.55)), warmGlassMat);
    screen.position.set(-1.2, 1.4, pz);
    gasGroup.add(pump, screen);
  });
  const gasBooth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 3.2, 6.4)), bankWallMatDummy());
  function bankWallMatDummy() {
    return facadeMats[2];
  }
  gasBooth.position.set(4.5, 1.65, 0);
  const gasMech = createNpcPerson({ coatColor: 0x1d4ed8, apronColor: 0xf59e0b, hatColor: 0x0f172a, yaw: -Math.PI * 0.5 });
  gasMech.group.position.set(1.8, 0.08, 0.5);
  disposables.push(gasMech);

  const gasSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.gasStationSign,
      emissiveMap: textures.gasStationSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const gasSignW = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.1, 5.4)), gasSignMat);
  gasSignW.position.set(-7.1, 4.45, 0);
  const gasSignS = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 1.1, 0.18)), gasSignMat);
  gasSignS.position.set(0, 4.45, -5.7);

  // Glowing cyan service bay ring on drive-in pad (world x=8.4, z=136)
  const gasRing = new THREE.Mesh(
    track(new THREE.RingGeometry(2.1, 2.45, 28)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })),
  );
  gasRing.rotation.x = -Math.PI / 2;
  gasRing.position.set(-5.1, 0.12, 0);

  registerLight(11.0, 3.8, 136, 0xbae6fd, 6.0, 18, 1.5, 2.2);
  gasGroup.add(gasBooth, gasMech.group, gasSignW, gasSignS, gasRing);
  root.add(gasGroup);
  colliders.push({ minX: 11.7, maxX: 13.1, minZ: 131.0, maxZ: 141.0, maxY: 4.5 });
  colliders.push({ minX: 16.0, maxX: 20.5, minZ: 130.5, maxZ: 141.5, maxY: 4.5 });

  // --- 6c. KONTRAKTOVA WINTER SKVER & LANTERN ALLEY (Open Square East Sidewalk, x: 12.4, z: 185.0) ---
  const kSkverGroup = new THREE.Group();
  kSkverGroup.position.set(12.4, 0, 185.0);
  const kSkverPad = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 5.8, 0.12, 24)), marbleFloorMat);
  kSkverPad.position.set(0, 0.06, 0);
  kSkverPad.receiveShadow = true;
  const kSkverPine = new THREE.Mesh(track(new THREE.ConeGeometry(2.1, 5.4, 8)), pineGreenMat);
  kSkverPine.position.set(0, 3.0, 0);
  const kSkverStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.42)), ornamentGoldMat);
  kSkverStar.position.set(0, 5.85, 0);
  kSkverGroup.add(kSkverPad, kSkverPine, kSkverStar);
  registerLight(12.4, 4.2, 185.0, 0xbae6fd, 4.5, 16, 1.5, 2.5);
  root.add(kSkverGroup);

  // --- Column W1 (x = -37) ---
  // Note: z = 58..82 is intentionally kept open for the Andriivskyi Descent & St. Andrew's Church entrance!
  buildPodilHouse(-37, 100.5, 9.5, 12.4, 12, 2, 'both');
  buildPodilHouse(-37, 113.5, 9.5, 14.5, 11.5, 1, 'both');
  buildPodilHouse(-37, 136, 9.5, 13.0, 11.5, 3, 'both');
  buildPodilHouse(-37, 148.5, 9.5, 11.8, 11.5, 0, 'both');
  buildPodilHouse(-37, 172, 9.5, 14.2, 11.5, 2, 'both');
  buildPodilHouse(-37, 184.5, 9.5, 12.6, 11.5, 1, 'both');

  // ==========================================================
  // 6B. ENTERABLE WINTER CONSERVATORY & CAFÉ «КИЇВСЬКИЙ САД» (Maidan East: x = 16.0, z = -226.0)
  // ==========================================================
  const consGrp = new THREE.Group();
  consGrp.position.set(16.0, 0, -226.0);
  const emeraldFrameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.42, metalness: 0.45 }),
  );
  const leafBloomMat = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.72 }),
  );
  const orchidPinkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.45, roughness: 0.45 }),
  );
  const consSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.conservatorySign,
      emissiveMap: textures.conservatorySign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.28,
    }),
  );

  const consFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 0.14, 15.0)), woodFloorMat);
  consFloor.position.set(0, 0.07, 0);
  consFloor.receiveShadow = true;
  const consPlinthBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.1, 15.0)), creamStoneMat);
  consPlinthBack.position.set(5.05, 0.55, 0);
  const consGlassBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.3, 14.8)), clearGlassMat);
  consGlassBack.position.set(5.05, 2.75, 0);
  const consNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 4.4, 0.36)), clearGlassMat);
  consNorthW.position.set(0, 2.2, 7.35);
  const consSouthW = new THREE.Mesh(track(new THREE.BoxGeometry(10.6, 4.4, 0.36)), clearGlassMat);
  consSouthW.position.set(0, 2.2, -7.35);
  const consFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.4, 4.9)), clearGlassMat);
  consFrontS.position.set(-5.05, 2.2, -4.95);
  const consFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.4, 4.9)), clearGlassMat);
  consFrontN.position.set(-5.05, 2.2, 4.95);
  const consHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.9, 5.4)), emeraldFrameMat);
  consHeader.position.set(-5.05, 4.05, 0);
  const consSignMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 5.6)), consSignMat);
  consSignMesh.position.set(-5.36, 4.1, 0);

  // Vaulted Glass Greenhouse Roof + Rib Arches
  const consRoofL = new THREE.Mesh(track(new THREE.BoxGeometry(5.9, 0.14, 15.2)), clearGlassMat);
  consRoofL.position.set(-2.55, 5.65, 0);
  consRoofL.rotation.z = 0.48;
  const consRoofR = new THREE.Mesh(track(new THREE.BoxGeometry(5.9, 0.14, 15.2)), clearGlassMat);
  consRoofR.position.set(2.55, 5.65, 0);
  consRoofR.rotation.z = -0.48;
  const consRidgeBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.3, 15.4)), emeraldFrameMat);
  consRidgeBeam.position.set(0, 6.95, 0);
  [-7.2, -3.6, 0, 3.6, 7.2].forEach((rz) => {
    const rib = new THREE.Mesh(track(new THREE.TorusGeometry(5.1, 0.13, 6, 18, Math.PI)), emeraldFrameMat);
    rib.position.set(0, 4.35, rz);
    consGrp.add(rib);
  });

  // Indoor Botanical Palms, Blooming Flower Beds & Warm Café Counter
  [
    [-2.4, -4.6, 2.9],
    [-2.4, 4.6, 3.2],
    [3.2, -4.8, 3.0],
    [3.2, 4.8, 2.8],
  ].forEach(([px, pz, h]) => {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.58, 0.44, 0.65, 10)), creamStoneMat);
    pot.position.set(px, 0.4, pz);
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, h, 7)), trunkMat);
    trunk.position.set(px, 0.65 + h * 0.5, pz);
    const crown1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 1.35, 7)), leafBloomMat);
    crown1.position.set(px, 0.8 + h, pz);
    const crown2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.85, 1.1, 7)), leafBloomMat);
    crown2.position.set(px, 1.4 + h, pz);
    const bloom = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 8, 8)), orchidPinkMat);
    bloom.position.set(px + 0.35, 1.1, pz - 0.25);
    consGrp.add(pot, trunk, crown1, crown2, bloom);
  });

  const consCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.1, 4.4)), warmWoodMat);
  consCounter.position.set(2.3, 0.62, 0);
  const consKettle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.24, 0.42, 10)), goldMat);
  consKettle.position.set(2.2, 1.38, -0.9);
  const consBouquet = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 10, 8)), orchidPinkMat);
  consBouquet.position.set(2.2, 1.42, 1.0);
  const consBarista = createNpcPerson({ coatColor: 0x065f46, apronColor: 0xd1fae5, hatColor: -1, yaw: Math.PI * 0.5 });
  consBarista.group.position.set(3.6, 0.08, 0);
  disposables.push(consBarista);

  // Indoor Garden Wooden Bench
  const consBenchSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.14, 0.56)), warmWoodMat);
  consBenchSeat.position.set(-1.6, 0.46, -5.8);
  const consBenchBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.5, 0.12)), warmWoodMat);
  consBenchBack.position.set(-1.6, 0.76, -6.04);
  const consVisitor = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xfde047, seated: true, yaw: 0 });
  consVisitor.group.position.set(-2.1, 0.08, -5.7);
  disposables.push(consVisitor);

  consGrp.add(
    consFloor, consPlinthBack, consGlassBack, consNorthW, consSouthW, consFrontS, consFrontN,
    consHeader, consSignMesh, consRoofL, consRoofR, consRidgeBeam,
    consCounter, consKettle, consBouquet, consBarista.group,
    consBenchSeat, consBenchBack, consVisitor.group,
  );
  root.add(consGrp);
  registerLight(16.0, 4.2, -226.0, 0xfef3c7, 6.2, 22, 1.4, 4.0);
  benchSpots.push({ x: 14.7, y: 0, z: -231.8, yaw: 0 });

  colliders.push({ minX: 20.6, maxX: 21.4, minZ: -233.6, maxZ: -218.4, maxY: 9 });
  colliders.push({ minX: 10.7, maxX: 21.4, minZ: -219.1, maxZ: -218.3, maxY: 9 });
  colliders.push({ minX: 10.7, maxX: 21.4, minZ: -233.7, maxZ: -232.9, maxY: 9 });
  colliders.push({ minX: 10.7, maxX: 11.3, minZ: -233.6, maxZ: -228.5, maxY: 9 });
  colliders.push({ minX: 10.7, maxX: 11.3, minZ: -223.5, maxZ: -218.4, maxY: 9 });
  colliders.push({ minX: 17.5, maxX: 19.1, minZ: -228.4, maxZ: -223.6, maxY: 2.8 });
  colliders.push({ minX: 10.7, maxX: 21.4, minZ: -233.6, maxZ: -218.4, minY: 4.5, maxY: 9.5 });

  shopZones.push({
    x: 16.0,
    y: 0,
    z: -226.0,
    radius: 4.2,
    info: {
      shopId: 'conservatory_cafe',
      title: 'Зимова оранжерея «Київський сад»',
      cashierName: 'Бариста Ксенія',
      items: [
        { id: 'matcha_garden', name: 'Матча-лате «Тропічний сад»', price: 95, hpRestore: 38, kind: 'drink' },
        { id: 'berry_croissant', name: 'Теплий круасан з малиною', price: 80, hpRestore: 32, kind: 'food' },
        { id: 'gift_roses', name: 'Свіжі троянди з оранжереї для Насті', price: 240, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'gift_scarf', name: 'Кашеміровий шарф Насті', price: 180, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
      ],
    },
  });

  // ==========================================================
  // 6C. ENTERABLE KYIV PLANETARIUM · ЗОРЯНИЙ КУПОЛ (x = -37.0, z = 219.0, facing Ferris Wheel East)
  // ==========================================================
  const planGrp = new THREE.Group();
  planGrp.position.set(-37.0, 0, 219.0);
  const planDomeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: 0x172554,
      emissiveIntensity: 0.72,
      roughness: 0.35,
      metalness: 0.45,
      side: THREE.DoubleSide,
    }),
  );
  const planStarMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );
  const planSunMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );
  const planetEarthMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.4 }),
  );
  const planetMarsMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.4, roughness: 0.55 }),
  );
  const planetSaturnMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 }),
  );
  const planSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.planetariumSign,
      emissiveMap: textures.planetariumSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.94,
      roughness: 0.28,
    }),
  );

  const planGraniteMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.78, metalness: 0.1 }),
  );
  const planBase = new THREE.Mesh(track(new THREE.CylinderGeometry(6.3, 6.6, 0.22, 24)), planGraniteMat);
  planBase.position.set(0, 0.11, 0);
  planBase.receiveShadow = true;
  const planFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(5.65, 5.65, 0.12, 24)), marbleFloorMat);
  planFloor.position.set(0, 0.22, 0);
  planFloor.receiveShadow = true;

  // Rotunda Wall Segments (open on East side angle 0 toward Ferris Wheel)
  const planWallSegGeo = track(new THREE.BoxGeometry(0.45, 4.3, 3.85));
  for (let i = 1; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const wx = Math.cos(angle) * 5.45;
    const wz = Math.sin(angle) * 5.45;
    const wallSeg = new THREE.Mesh(planWallSegGeo, i % 2 === 0 ? creamStoneMat : clearGlassMat);
    wallSeg.position.set(wx, 2.35, wz);
    wallSeg.rotation.y = -angle;
    planGrp.add(wallSeg);
    colliders.push({
      minX: -37.0 + wx - 1.15,
      maxX: -37.0 + wx + 1.15,
      minZ: 219.0 + wz - 1.15,
      maxZ: 219.0 + wz + 1.15,
      maxY: 10,
    });
  }

  // East Classical Entrance Portico & Glowing Sign facing Kontraktova / Ferris Wheel
  [-2.1, 2.1].forEach((pz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 4.3, 10)), creamStoneMat);
    col.position.set(5.65, 2.35, pz);
    planGrp.add(col);
  });
  const planHeader = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.0, 5.2)), creamStoneMat);
  planHeader.position.set(5.65, 4.35, 0);
  const planSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 5.4)), planSignMat);
  planSign.position.set(6.22, 4.35, 0);
  planSign.rotation.y = Math.PI;

  // Starry Observatory Dome + Golden Meridian Ring
  const planDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(5.85, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    planDomeMat,
  );
  planDome.position.set(0, 4.45, 0);
  const planBelt = new THREE.Mesh(track(new THREE.TorusGeometry(5.85, 0.16, 8, 28)), goldMat);
  planBelt.rotation.x = Math.PI * 0.5;
  planBelt.position.set(0, 4.45, 0);

  // Instanced Celestial Starfield Inside Dome Ceiling
  const STAR_COUNT = 72;
  const starGeo = track(new THREE.OctahedronGeometry(0.11, 0));
  const starInstanced = new THREE.InstancedMesh(starGeo, planStarMat, STAR_COUNT);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < STAR_COUNT; i++) {
    const phi = 0.22 + ((i * 37) % 100) / 100 * (Math.PI * 0.42);
    const theta = i * 2.39996; // golden angle
    const r = 5.45;
    sDummy.position.set(
      Math.cos(theta) * Math.sin(phi) * r,
      4.45 + Math.cos(phi) * r,
      Math.sin(theta) * Math.sin(phi) * r,
    );
    sDummy.scale.setScalar(0.65 + (i % 4) * 0.25);
    sDummy.updateMatrix();
    starInstanced.setMatrixAt(i, sDummy.matrix);
  }
  starInstanced.instanceMatrix.needsUpdate = true;
  starInstanced.computeBoundingSphere();

  // Central Rotating 3D Solar System Orrery
  const orreryPlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.9, 1.05, 16)), darkIronMat);
  orreryPlinth.position.set(0, 0.72, 0);
  const orreryPivot = new THREE.Group();
  orreryPivot.position.set(0, 1.95, 0);
  const orrerySun = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 14, 12)), planSunMat);
  const orb1 = new THREE.Group();
  const earthMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 12, 10)), planetEarthMat);
  earthMesh.position.set(1.25, 0.15, 0);
  const earthRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.25, 0.025, 6, 24)), goldMat);
  earthRing.rotation.x = Math.PI * 0.5;
  orb1.add(earthMesh, earthRing);

  const orb2 = new THREE.Group();
  const marsMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 12, 10)), planetMarsMat);
  marsMesh.position.set(-1.9, -0.1, 0);
  const marsRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.9, 0.022, 6, 24)), goldMat);
  marsRing.rotation.x = Math.PI * 0.5;
  orb2.add(marsMesh, marsRing);

  const orb3 = new THREE.Group();
  const saturnMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 12, 10)), planetSaturnMat);
  saturnMesh.position.set(0, 0.25, 2.55);
  const saturnDisc = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.05, 6, 18)), goldMat);
  saturnDisc.position.set(0, 0.25, 2.55);
  saturnDisc.rotation.x = Math.PI * 0.36;
  const saturnRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.55, 0.022, 6, 28)), goldMat);
  saturnRing.rotation.x = Math.PI * 0.5;
  orb3.add(saturnMesh, saturnDisc, saturnRing);

  orreryPivot.add(orrerySun, orb1, orb2, orb3);

  // Astronomer NPC + Indoor Viewing Bench
  const astronomerNpc = createNpcPerson({ coatColor: 0x1e1b4b, apronColor: 0xfef08a, hatColor: -1, yaw: Math.PI * 0.35 });
  astronomerNpc.group.position.set(-2.9, 0.28, -2.5);
  disposables.push(astronomerNpc);
  const planBenchSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.14, 0.56)), warmWoodMat);
  planBenchSeat.position.set(-2.6, 0.62, 2.9);
  const planBenchBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.45, 0.12)), warmWoodMat);
  planBenchBack.position.set(-2.6, 0.9, 3.14);

  planGrp.add(
    planBase, planFloor, planHeader, planSign, planDome, planBelt, starInstanced,
    orreryPlinth, orreryPivot, astronomerNpc.group, planBenchSeat, planBenchBack,
  );
  root.add(planGrp);
  registerLight(-37.0, 4.0, 219.0, 0x93c5fd, 6.2, 22, 1.4, 3.8);
  benchSpots.push({ x: -39.6, y: 0.22, z: 221.9, yaw: Math.PI });
  colliders.push({ minX: -37.8, maxX: -36.2, minZ: 218.2, maxZ: 219.8, maxY: 2.5 });
  colliders.push({ minX: -43.0, maxX: -31.0, minZ: 213.0, maxZ: 225.0, minY: 4.5, maxY: 12 });

  let starShowTimer = 0;

  // --- Column W2 (x = -58.5, open vista corridor z: 165..180 leading straight to Zamkova Hora!) ---
  buildPodilHouse(-58.5, 100.5, 9.5, 13.5, 12, 1, 'east');
  buildPodilHouse(-58.5, 113.5, 9.5, 11.8, 11.5, 0, 'east');
  buildPodilHouse(-58.5, 136, 9.5, 14.0, 11.5, 2, 'east');
  buildPodilHouse(-58.5, 148.5, 9.5, 12.6, 11.5, 3, 'east');
  buildPodilHouse(-58.5, 185.5, 9.5, 15.0, 10.5, 0, 'east');
  buildPodilHouse(-58.5, 212, 9.5, 12.8, 11.5, 2, 'east');
  buildPodilHouse(-58.5, 226, 9.5, 14.2, 11.5, 3, 'east');

  // --- West Quarter (x = -80.0, w=8.4 -> clears NS x=-70 road edge -74.5 AND Upper Kyiv hill -84.2!) ---
  buildPodilHouse(-80.0, 100.5, 8.4, 13.0, 12, 0, 'east');
  buildPodilHouse(-80.0, 113.5, 8.4, 14.4, 11.5, 2, 'east');
  buildPodilHouse(-80.0, 136.0, 8.4, 14.2, 11.5, 3, 'east');
  buildPodilHouse(-80.0, 148.5, 8.4, 12.8, 11.5, 1, 'east');
  // z: 165..192 left completely OPEN for Zamkova Hora east promenade (zkRampE at z=176)!
  // z: 205..238 left completely OPEN for Zhytniy Market plaza (center -92, 220)!

  // --- Far West Podil Skyline Block (clear of Upper Kyiv hill, Zamkova Hora & Zhytniy Market) ---
  buildPodilHouse(-99, 266.0, 10.5, 13.4, 18, 2, 'east');

  // ==========================================================
  // 7. ENTERABLE UKRSIBBANK HEAD OFFICE · АНДРІЇВСЬКА, 2/12 (x: 13.5, z: 105.5)
  // ==========================================================
  const bankGroup = new THREE.Group();
  bankGroup.position.set(13.5, 0, 105.5);

  const bankStoneMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5e9f0, roughness: 0.45, metalness: 0.12 }),
  );
  const bankGlassMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeBankGlass,
      roughness: 0.18,
      metalness: 0.45,
    }),
  );
  const bankEmeraldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x00915a,
      emissive: 0x007a4d,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.2,
    }),
  );
  const ukrsibSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.ukrsibSign,
      emissiveMap: textures.ukrsibSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.28,
    }),
  );

  const bankFloor = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 0.14, 18.6)), marbleFloorMat);
  bankFloor.position.set(0, 0.07, 0);
  bankFloor.receiveShadow = true;
  bankGroup.add(bankFloor);

  const bankSideWallGeo = track(new THREE.BoxGeometry(0.55, 4.6, 18.4));
  const bLeftW = new THREE.Mesh(bankSideWallGeo, bankStoneMat);
  bLeftW.position.set(-7.5, 2.3, 0);
  const bRightW = new THREE.Mesh(bankSideWallGeo, bankStoneMat);
  bRightW.position.set(7.5, 2.3, 0);
  const bBackW = new THREE.Mesh(track(new THREE.BoxGeometry(15.5, 4.6, 0.6)), bankStoneMat);
  bBackW.position.set(0, 2.3, 9.1);
  bankGroup.add(bLeftW, bRightW, bBackW);

  const bFrontGlassGeo = track(new THREE.BoxGeometry(4.8, 4.3, 0.22));
  const bFrontL = new THREE.Mesh(bFrontGlassGeo, clearGlassMat);
  bFrontL.position.set(-5.0, 2.2, -9.1);
  const bFrontR = new THREE.Mesh(bFrontGlassGeo, clearGlassMat);
  bFrontR.position.set(5.0, 2.2, -9.1);
  bankGroup.add(bFrontL, bFrontR);

  const recDesk = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.15, 1.1)), bankEmeraldMat);
  recDesk.position.set(0, 0.65, 3.0);
  const recTop = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 0.1, 1.25)), bankStoneMat);
  recTop.position.set(0, 1.25, 3.0);
  const interiorSign = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 1.4, 0.15)), ukrsibSignMat);
  interiorSign.position.set(0, 2.8, 8.7);
  bankGroup.add(recDesk, recTop, interiorSign);

  // Bank Receptionist + 2 Clients inside UKRSIBBANK
  const bankMgr = createNpcPerson({ coatColor: 0x0f172a, apronColor: 0x00915a, hatColor: -1, yaw: Math.PI });
  bankMgr.group.position.set(0, 0.08, 4.15);
  const bankClient1 = createNpcPerson({ coatColor: 0x475569, hatColor: 0x1e293b, seated: true, yaw: -Math.PI * 0.5 });
  bankClient1.group.position.set(5.2, 0.08, -1.5);
  const bankClient2 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xf59e0b, yaw: -Math.PI * 0.5 });
  bankClient2.group.position.set(-5.2, 0.08, -3.5);
  disposables.push(bankMgr, bankClient1, bankClient2);
  bankGroup.add(bankMgr.group, bankClient1.group, bankClient2.group);

  // Move sofa/table to west side so east stairwell (x: 4.3..6.8 local) is completely unobstructed!
  const sofa = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.72, 3.4)), darkIronMat);
  sofa.position.set(-4.6, 0.44, -1.5);
  const cTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.45, 1.6)), bankStoneMat);
  cTable.position.set(-3.1, 0.3, -1.5);
  bankGroup.add(sofa, cTable);

  // Move client1 onto west sofa
  bankClient1.group.position.set(-4.4, 0.08, -1.5);
  bankClient1.group.rotation.y = Math.PI * 0.5;
  bankClient2.group.position.set(-1.5, 0.08, -4.0);

  [-3.8, -1.8].forEach((az) => {
    const atm = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 1.9, 0.9)), darkIronMat);
    atm.position.set(-6.7, 1.0, az);
    const screen = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.5, 0.55)), bankEmeraldMat);
    screen.position.set(-6.34, 1.35, az);
    bankGroup.add(atm, screen);
  });

  // 1F festive fir moved to SE corner so NW corner (-5.4, 6.0) is clear for the Glass Elevator
  const offTree = new THREE.Mesh(track(new THREE.ConeGeometry(0.9, 2.8, 8)), pineGreenMat);
  offTree.position.set(5.2, 1.5, 6.4);
  const offTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), treeGarlandMat);
  offTreeStar.position.set(5.2, 3.05, 6.4);
  bankGroup.add(offTree, offTreeStar);
  addGiftBoxesCluster(bankGroup, 5.2, 0.14, 6.4);

  // 1F -> 2F Staircase along east wall (local x: +4.3..+6.8, z: -5.5..+2.5, y: 0 -> 4.6)
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const tread = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.28, 0.62)), marbleFloorMat);
    tread.position.set(5.55, t * 4.6, -5.5 + t * 8.0);
    bankGroup.add(tread);
  }
  const stair1Rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.9, 9.2)), darkIronMat);
  stair1Rail.position.set(4.3, 2.8, -1.5);
  stair1Rail.rotation.x = -0.52;
  bankGroup.add(stair1Rail);

  const colGeo = track(new THREE.BoxGeometry(0.65, 4.5, 0.65));
  [-6.8, -3.4, 3.4, 6.8].forEach((cx) => {
    const colFront = new THREE.Mesh(colGeo, bankStoneMat);
    colFront.position.set(cx, 2.4, -9.5);
    colFront.castShadow = true;
    bankGroup.add(colFront);
  });

  // 2ND FLOOR OFFICE DECK (y = 4.6) with 1F->2F stair hole on east & elevator shaft cutout at (-5.4, 6.0)
  const f2EastCenter = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.24, 18.4)), marbleFloorMat);
  f2EastCenter.position.set(0.2, 4.48, 0);
  f2EastCenter.receiveShadow = true;
  const f2WestSouth = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.24, 13.6)), marbleFloorMat);
  f2WestSouth.position.set(-5.6, 4.48, -2.4);
  const f2WestNorth = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.24, 1.8)), marbleFloorMat);
  f2WestNorth.position.set(-5.6, 4.48, 8.3);
  const f2North = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.24, 6.6)), marbleFloorMat);
  f2North.position.set(5.8, 4.48, 5.8);
  const f2South = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.24, 3.6)), marbleFloorMat);
  f2South.position.set(5.8, 4.48, -7.3);
  bankGroup.add(f2EastCenter, f2WestSouth, f2WestNorth, f2North, f2South);

  // 2nd Floor Glass Curtain Walls + Floors 3-5 Tower Facade (y = 9.2..27.6)
  const f2WallSideGeo = track(new THREE.BoxGeometry(0.32, 4.4, 18.4));
  const f2LeftW = new THREE.Mesh(f2WallSideGeo, clearGlassMat);
  f2LeftW.position.set(-7.5, 6.8, 0);
  const f2RightW = new THREE.Mesh(f2WallSideGeo, clearGlassMat);
  f2RightW.position.set(7.5, 6.8, 0);
  const f2FrontW = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 4.4, 0.32)), clearGlassMat);
  f2FrontW.position.set(0, 6.8, -9.1);
  const f2BackW = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 4.4, 0.32)), clearGlassMat);
  f2BackW.position.set(0, 6.8, 9.1);
  bankGroup.add(f2LeftW, f2RightW, f2FrontW, f2BackW);

  // Upper Office Tower Body (Floors 2..5 glass curtain wrap cleanly ending at y = 27.0 below the 6F rooftop deck)
  const towerGlassShell = new THREE.Mesh(track(new THREE.BoxGeometry(15.0, 17.8, 18.2)), bankGlassMat);
  towerGlassShell.position.set(0, 18.1, 0);
  towerGlassShell.castShadow = true;
  bankGroup.add(towerGlassShell);

  // Interior Floors 3..5 illuminated ceiling slabs so glass elevator ride sees crisp floor bands
  [9.2, 13.8, 18.4, 23.0].forEach((fy) => {
    const band = new THREE.Mesh(track(new THREE.BoxGeometry(15.4, 0.36, 18.6)), bankStoneMat);
    band.position.set(0, fy, 0);
    bankGroup.add(band);
  });

  // 2nd Floor Office Workstations (Computers, Chairs, Colleagues)
  const monScreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4 }),
  );
  [-3.8, 0.5].forEach((dz) => {
    const desk = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.85, 1.1)), bankStoneMat);
    desk.position.set(0, 5.02, dz);
    const mon = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.62, 0.08)), monScreenMat);
    mon.position.set(0, 5.75, dz - 0.1);
    const chair = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.9, 0.65)), darkIronMat);
    chair.position.set(0, 5.05, dz + 0.95);
    bankGroup.add(desk, mon, chair);
  });
  const colleague1 = createNpcPerson({ coatColor: 0x1e293b, apronColor: 0x00915a, hatColor: -1, seated: true, yaw: Math.PI });
  colleague1.group.position.set(0, 4.65, -2.9);
  const colleague2 = createNpcPerson({ coatColor: 0x334155, hatColor: -1, yaw: 0 });
  colleague2.group.position.set(3.2, 4.65, 5.5);
  disposables.push(colleague1, colleague2);
  bankGroup.add(colleague1.group, colleague2.group);

  // PANORAMIC GLASS ELEVATOR AT (-5.4, y, 6.0) local -> world (8.1, y, 111.5)
  const shaftRailGeo = track(new THREE.BoxGeometry(0.16, 30.8, 0.16));
  [
    [-6.7, 4.7],
    [-4.1, 4.7],
    [-6.7, 7.3],
    [-4.1, 7.3],
  ].forEach(([rx, rz]) => {
    const rail = new THREE.Mesh(shaftRailGeo, bankEmeraldMat);
    rail.position.set(rx, 15.4, rz);
    bankGroup.add(rail);
  });
  const shaftTopCap = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.25, 2.9)), bankEmeraldMat);
  shaftTopCap.position.set(-5.4, 30.8, 6.0);
  const elevCallPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.45, 0.12)), ornamentCyanMat);
  elevCallPad.position.set(-3.85, 1.35, 4.55);
  const elevCallPad2F = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.45, 0.12)), ornamentCyanMat);
  elevCallPad2F.position.set(-3.85, 5.95, 4.55);
  const elevCallPad6F = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.45, 0.12)), ornamentCyanMat);
  elevCallPad6F.position.set(-3.85, 28.95, 4.55);
  bankGroup.add(shaftTopCap, elevCallPad, elevCallPad2F, elevCallPad6F);

  const elevatorCabinGroup = new THREE.Group();
  elevatorCabinGroup.position.set(-5.4, 0, 6.0);
  const ecFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.16, 2.35)), marbleFloorMat);
  ecFloor.position.set(0, 0.08, 0);
  const ecRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.18, 2.4)), bankEmeraldMat);
  ecRoof.position.set(0, 2.75, 0);
  const ecBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 2.55, 0.12)), clearGlassMat);
  ecBack.position.set(0, 1.4, 1.15);
  const ecSideGeo = track(new THREE.BoxGeometry(0.12, 2.55, 2.35));
  const ecLeft = new THREE.Mesh(ecSideGeo, clearGlassMat);
  ecLeft.position.set(-1.15, 1.4, 0);
  const ecRight = new THREE.Mesh(ecSideGeo, clearGlassMat);
  ecRight.position.set(1.15, 1.4, 0);
  const elevatorDoor = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 2.5, 0.1)), clearGlassMat);
  elevatorDoor.position.set(0, 1.38, -1.15);
  const ecLampNode = registerLight(8.1, 2.45, 111.5, 0xa7f3d0, 4.2, 8, 1.4, 3.2);
  elevatorCabinGroup.add(ecFloor, ecRoof, ecBack, ecLeft, ecRight, elevatorDoor);
  bankGroup.add(elevatorCabinGroup);

  // 6TH FLOOR OBSERVATION ROOFTOP DECK (y = 27.6) WITH ELEVATOR SHAFT CUTOUT AT (-5.4, 6.0)
  const roofEast = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.3, 18.8)), bankStoneMat);
  roofEast.position.set(2.0, 27.45, 0);
  roofEast.receiveShadow = true;
  const roofWestS = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.3, 13.8)), bankStoneMat);
  roofWestS.position.set(-5.7, 27.45, -2.5);
  roofWestS.receiveShadow = true;
  const roofWestN = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.3, 1.8)), bankStoneMat);
  roofWestN.position.set(-5.7, 27.45, 8.4);
  roofWestN.receiveShadow = true;
  bankGroup.add(roofEast, roofWestS, roofWestN);

  // Perimeter 6F Rooftop Safety Glass & Steel Balustrade + Elevator Guardrails
  const rRailFB = track(new THREE.BoxGeometry(15.6, 1.15, 0.16));
  const rRailLR = track(new THREE.BoxGeometry(0.16, 1.15, 18.8));
  const rGuardS = new THREE.Mesh(rRailFB, clearGlassMat);
  rGuardS.position.set(0, 28.2, -9.3);
  const rGuardN = new THREE.Mesh(rRailFB, clearGlassMat);
  rGuardN.position.set(0, 28.2, 9.3);
  const rGuardW = new THREE.Mesh(rRailLR, clearGlassMat);
  rGuardW.position.set(-7.6, 28.2, 0);
  const rGuardE = new THREE.Mesh(rRailLR, clearGlassMat);
  rGuardE.position.set(7.6, 28.2, 0);
  bankGroup.add(rGuardS, rGuardN, rGuardW, rGuardE);

  // 6F Rooftop Romantic Lounge: Bench, Sightseeing Binoculars, New Year Rooftop Tree, Emerald Pergola
  const roofBench = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.5, 0.75)), warmWoodMat);
  roofBench.position.set(1.8, 27.85, -5.8);
  const scopePost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 1.45, 8)), darkIronMat);
  scopePost.position.set(-1.4, 28.32, -8.2);
  const scopeHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.14, 0.55, 8)), goldMat);
  scopeHead.rotation.x = Math.PI * 0.45;
  scopeHead.position.set(-1.4, 29.05, -8.25);

  // Decorated New Year Rooftop Christmas Tree + Presents on 6F!
  const rTreeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 0.8, 6)), trunkMat);
  rTreeTrunk.position.set(4.8, 28.0, -5.0);
  const rTreeCone1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.25, 2.2, 9)), pineGreenMat);
  rTreeCone1.position.set(4.8, 29.1, -5.0);
  const rTreeCone2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.9, 1.8, 9)), pineGreenMat);
  rTreeCone2.position.set(4.8, 30.2, -5.0);
  const rTreeGarland = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.05, 6, 16)), treeGarlandMat);
  rTreeGarland.rotation.x = Math.PI / 2;
  rTreeGarland.position.set(4.8, 28.7, -5.0);
  const rTreeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), treeGarlandMat);
  rTreeStar.position.set(4.8, 31.3, -5.0);
  bankGroup.add(rTreeTrunk, rTreeCone1, rTreeCone2, rTreeGarland, rTreeStar);
  addGiftBoxesCluster(bankGroup, 4.8, 27.6, -5.0);

  const roofSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.rooftopSign,
      emissiveMap: textures.rooftopSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.3,
    }),
  );
  const roofArchPillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.6, 0.45)), bankEmeraldMat);
  roofArchPillarL.position.set(-3.0, 29.4, 6.2);
  const roofArchPillarR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.6, 0.45)), bankEmeraldMat);
  roofArchPillarR.position.set(3.4, 29.4, 6.2);
  const roofArchBeam = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.45, 0.32)), roofSignMat);
  roofArchBeam.position.set(0.2, 31.0, 6.2);

  // Heart Marker Glow on the 6F Observation Rooftop (polygonOffset prevents z-fighting)
  const kissSpotRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.1, 1.35, 24)),
    track(
      new THREE.MeshBasicMaterial({
        color: 0xfb7185,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    ),
  );
  kissSpotRing.rotation.x = -Math.PI / 2;
  kissSpotRing.position.set(0.8, 27.63, -3.5);
  bankGroup.add(roofBench, scopePost, scopeHead, roofArchPillarL, roofArchPillarR, roofArchBeam, kissSpotRing);

  const cornerFinGeo = track(new THREE.BoxGeometry(1.3, 27.4, 1.3));
  [
    [-7.4, -8.6],
    [7.4, -8.6],
    [-7.4, 8.6],
    [7.4, 8.6],
  ].forEach(([fx, fz]) => {
    const fin = new THREE.Mesh(cornerFinGeo, bankStoneMat);
    fin.position.set(fx, 13.7, fz);
    fin.castShadow = true;
    bankGroup.add(fin);
  });

  const crownBand = new THREE.Mesh(track(new THREE.BoxGeometry(16.0, 0.65, 19.0)), bankEmeraldMat);
  crownBand.position.set(0, 27.02, 0);
  bankGroup.add(crownBand);

  const entCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 0.45, 3.2)), bankEmeraldMat);
  entCanopy.position.set(0, 4.75, -10.3);
  entCanopy.castShadow = true;
  const entCanopySnow = new THREE.Mesh(track(new THREE.BoxGeometry(9.4, 0.16, 3.1)), snowMat);
  entCanopySnow.position.set(0, 5.05, -10.3);
  bankGroup.add(entCanopy, entCanopySnow);
  addFestiveGarland(bankGroup, 0, 4.42, -11.95, 9.2, 0);

  const frontSign = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 1.55, 0.22)), ukrsibSignMat);
  frontSign.position.set(0, 5.65, -11.7);
  bankGroup.add(frontSign);

  const crownSignSouth = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 1.85, 0.24)), ukrsibSignMat);
  crownSignSouth.position.set(0, 26.2, -9.35);
  const crownSignEast = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.85, 11.5)), ukrsibSignMat);
  crownSignEast.position.set(7.95, 26.2, 0);
  bankGroup.add(crownSignSouth, crownSignEast);

  [-5.4, 5.4].forEach((tx) => {
    const planter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.65, 0.55, 0.7, 10)), bankStoneMat);
    planter.position.set(tx, 0.42, -10.8);
    const fir = new THREE.Mesh(track(new THREE.ConeGeometry(0.85, 2.5, 8)), pineGreenMat);
    fir.position.set(tx, 2.0, -10.8);
    const firSnow = new THREE.Mesh(track(new THREE.ConeGeometry(0.8, 1.0, 8)), snowMat);
    firSnow.position.set(tx, 2.75, -10.8);
    bankGroup.add(planter, fir, firSnow);
  });

  registerLight(13.5, 4.0, 94.3, 0x9ff7d4, 5.5, 22, 1.5, 1.8);
  registerLight(13.5, 3.8, 105.5, 0xfff3d6, 6.0, 22, 1.4, 4.2);
  registerLight(13.5, 8.2, 105.5, 0xe0f2fe, 5.8, 22, 1.4, 4.2);
  registerLight(13.5, 30.8, 106.5, 0xfda4af, 6.0, 28, 1.3, 1.6);

  root.add(bankGroup);
  // Floor-aware colliders for UKRSIBBANK 6-Floor Tower (1F 0..4.5, 2F 4.5..9.0, 3-5F 9.0..27.4, 6F Roof 27.2..32.0)
  colliders.push({ minX: 5.6, maxX: 6.4, minZ: 96.0, maxZ: 115.0, minY: -0.5, maxY: 32.0 });
  colliders.push({ minX: 20.6, maxX: 21.4, minZ: 96.0, maxZ: 115.0, minY: -0.5, maxY: 32.0 });
  colliders.push({ minX: 5.6, maxX: 21.4, minZ: 114.2, maxZ: 115.2, minY: -0.5, maxY: 32.0 });
  colliders.push({ minX: 5.6, maxX: 10.7, minZ: 95.8, maxZ: 96.8, minY: -0.5, maxY: 4.5 });
  colliders.push({ minX: 16.3, maxX: 21.4, minZ: 95.8, maxZ: 96.8, minY: -0.5, maxY: 4.5 });
  colliders.push({ minX: 5.6, maxX: 21.4, minZ: 95.8, maxZ: 96.8, minY: 4.5, maxY: 32.0 });
  colliders.push({ minX: 10.2, maxX: 16.8, minZ: 107.8, maxZ: 109.3, minY: -0.5, maxY: 3.5 }); // 1F recDesk
  colliders.push({ minX: 17.5, maxX: 18.0, minZ: 100.0, maxZ: 108.0, minY: 0.5, maxY: 8.8 }); // 1F->2F stair rail
  // Solid shell block between 2F ceiling and 6F deck (minY 9.0..27.2) around east/south except elevator shaft
  colliders.push({ minX: 9.8, maxX: 20.8, minZ: 96.2, maxZ: 114.5, minY: 9.0, maxY: 27.1 });
  // Elevator shaft back & side glass rails
  colliders.push({ minX: 6.5, maxX: 9.7, minZ: 112.5, maxZ: 113.1, minY: -0.5, maxY: 31.2 });
  colliders.push({ minX: 6.5, maxX: 7.0, minZ: 110.0, maxZ: 113.0, minY: -0.5, maxY: 31.2 });
  colliders.push({ minX: 9.2, maxX: 9.7, minZ: 110.0, maxZ: 113.0, minY: -0.5, maxY: 31.2 });

  shopZones.push({
    x: 13.5,
    y: 0,
    z: 107.2,
    radius: 3.6,
    info: {
      shopId: 'ukrsib_office',
      title: 'УкрСиббанк · Ресепшен (1 эт.)',
      cashierName: 'Менеджер Марія',
      items: [
        { id: 'salary', name: 'Получить аванс', price: -350, hpRestore: 0, kind: 'salary' },
        { id: 'office_espresso', name: 'Офисный эспрессо', price: 0, hpRestore: 20, kind: 'drink' },
        { id: 'office_water', name: 'Вода из кулера', price: 0, hpRestore: 10, kind: 'drink' },
      ],
    },
  });

  shopZones.push({
    x: 13.5,
    y: 4.6,
    z: 104.5,
    radius: 4.2,
    info: {
      shopId: 'ukrsib_office_2f',
      title: 'УкрСиббанк · Офис Никиты (2 эт.)',
      cashierName: 'Коллега Олександр',
      items: [
        { id: 'bank_shift', name: 'Отработать смену в банке', price: -600, hpRestore: 0, kind: 'salary' },
        { id: 'office_latte', name: 'Латте из кофемашины', price: 0, hpRestore: 25, kind: 'drink' },
        { id: 'office_sandwich', name: 'Офисный сэндвич', price: 30, hpRestore: 35, kind: 'food' },
      ],
    },
  });

  // ==========================================================
  // 8. KONTRAKTOVA SQUARE LANDMARKS (z = 205..232):
  //    ENTERABLE HOSTYNNYI DVIR + SAMSON + RIDEABLE FERRIS WHEEL WITH RIDERS
  // ==========================================================
  const hostynnyi = new THREE.Group();
  hostynnyi.position.set(13.5, 0, 221);

  const hFloor = new THREE.Mesh(track(new THREE.BoxGeometry(14.6, 0.14, 18.0)), marbleFloorMat);
  hFloor.position.set(0, 0.07, 0);
  hFloor.receiveShadow = true;
  hostynnyi.add(hFloor);

  const hEastW = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.4, 18.0)), creamStoneMat);
  hEastW.position.set(7.0, 2.2, 0);
  const hNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(14.5, 4.4, 0.6)), creamStoneMat);
  hNorthW.position.set(0, 2.2, 8.7);
  const hWestS = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.4, 5.8)), creamStoneMat);
  hWestS.position.set(-7.0, 2.2, -5.8);
  const hWestN = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.4, 5.8)), creamStoneMat);
  hWestN.position.set(-7.0, 2.2, 5.8);
  const hSouthL = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 4.4, 0.6)), creamStoneMat);
  hSouthL.position.set(-5.0, 2.2, -8.7);
  const hSouthR = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 4.4, 0.6)), creamStoneMat);
  hSouthR.position.set(5.0, 2.2, -8.7);

  // Festive Winter Fair Stall inside Hostynnyi Dvir + Vendor + Visitors
  const hStall = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.15, 1.2)), warmWoodMat);
  hStall.position.set(2.5, 0.62, 4.0);
  addShopPropsOnShelf(hostynnyi, 2.5, 1.32, 4.0, 5, false);
  const hVendor = createNpcPerson({ coatColor: 0x7f1d1d, apronColor: 0xfef3c7, hatColor: 0xd97706, yaw: Math.PI });
  hVendor.group.position.set(2.5, 0.08, 5.1);
  const hGuest1 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xf59e0b, yaw: 0 });
  hGuest1.group.position.set(-1.5, 0.08, -1.0);
  disposables.push(hVendor, hGuest1);

  const hUpper = new THREE.Mesh(track(new THREE.BoxGeometry(14.8, 3.2, 18.2)), creamStoneMat);
  hUpper.position.set(0, 6.0, 0);
  hUpper.castShadow = true;
  const hRoof = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 1.4, 18.6)), roofDarkMat);
  hRoof.position.set(0, 8.3, 0);
  const hSnow = new THREE.Mesh(track(new THREE.BoxGeometry(15.3, 0.25, 18.7)), snowMat);
  hSnow.position.set(0, 9.12, 0);
  const hGalleryBench = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.45, 0.8)), warmWoodMat);
  hGalleryBench.position.set(-1.5, 0.35, 1.5);
  registerLight(13.5, 3.8, 221, 0xffcf7a, 5.0, 18, 1.5, 3.6);

  hostynnyi.add(
    hFloor, hEastW, hNorthW, hWestS, hWestN, hSouthL, hSouthR,
    hStall, hVendor.group, hGuest1.group, hUpper, hRoof, hSnow, hGalleryBench,
  );
  root.add(hostynnyi);
  colliders.push({ minX: 20.2, maxX: 21.0, minZ: 212.0, maxZ: 230.0, maxY: 10 });
  colliders.push({ minX: 6.2, maxX: 21.0, minZ: 229.3, maxZ: 230.2, maxY: 10 });
  colliders.push({ minX: 6.2, maxX: 7.0, minZ: 212.0, maxZ: 218.2, maxY: 10 });
  colliders.push({ minX: 6.2, maxX: 7.0, minZ: 223.8, maxZ: 230.0, maxY: 10 });
  colliders.push({ minX: 6.2, maxX: 10.6, minZ: 211.8, maxZ: 212.7, maxY: 10 });
  colliders.push({ minX: 16.4, maxX: 21.0, minZ: 211.8, maxZ: 212.7, maxY: 10 });

  shopZones.push({
    x: 16.0,
    y: 0,
    z: 224.2,
    radius: 3.6,
    info: {
      shopId: 'winter_fair',
      title: 'Ярмарка в Гостином дворе',
      cashierName: 'Продавец Степан',
      items: [
        { id: 'mulled_wine', name: 'Безалк. глинтвейн', price: 90, hpRestore: 30, kind: 'drink' },
        { id: 'gingerbread', name: 'Имбирный пряник', price: 55, hpRestore: 25, kind: 'food' },
        { id: 'raspberry_tea', name: 'Карпатский чай с малиной', price: 50, hpRestore: 20, kind: 'drink' },
      ],
    },
  });

  // B) Samson Fountain Rotunda
  const samson = new THREE.Group();
  samson.position.set(-14.5, 0, 212);
  const sBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.5, 0.6, 16)), creamStoneMat);
  sBase.position.set(0, 0.3, 0);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.2, 3.6, 8)), creamStoneMat);
    col.position.set(Math.cos(ang) * 2.2, 2.1, Math.sin(ang) * 2.2);
    samson.add(col);
  }
  const sDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    goldMat,
  );
  sDome.position.set(0, 3.9, 0);
  samson.add(sBase, sDome);
  root.add(samson);
  colliders.push({ minX: -18.0, maxX: -11.0, minZ: 208.5, maxZ: 215.5, maxY: 8 });

  // C) Rideable Kyiv Eye Ferris Wheel WITH PASSENGERS IN GONDOLAS (x: -14.5, z: 226)
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(-14.5, 0, 226);

  const boardDeck = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.85, 4.6)), warmWoodMat);
  boardDeck.position.set(0, 0.425, -1.8);
  boardDeck.receiveShadow = true;
  const boardSign = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.65, 0.14)), cafeSignMat);
  boardSign.position.set(0, 2.8, -4.0);
  wheelGroup.add(boardDeck, boardSign);

  const legGeo = track(new THREE.CylinderGeometry(0.22, 0.32, 13.5, 8));
  [
    [-2.8, -1.8, 0.2],
    [2.8, -1.8, -0.2],
    [-2.8, 1.8, 0.2],
    [2.8, 1.8, -0.2],
  ].forEach(([lx, lz, tilt]) => {
    const leg = new THREE.Mesh(legGeo, darkIronMat);
    leg.position.set(lx, 6.2, lz);
    leg.rotation.z = tilt;
    wheelGroup.add(leg);
  });

  const wheelRimPivot = new THREE.Group();
  wheelRimPivot.position.set(0, 12.6, 0);

  const outerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(9.6, 0.24, 10, 36)),
    treeGarlandMat,
  );
  const innerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(6.2, 0.16, 8, 28)),
    darkIronMat,
  );
  wheelRimPivot.add(outerRing, innerRing);

  const spokeGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 19.2, 6));
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(spokeGeo, darkIronMat);
    spoke.rotation.z = (i / 6) * Math.PI;
    wheelRimPivot.add(spoke);
  }

  const gondolaPivots: THREE.Group[] = [];
  const cabinFloorGeo = track(new THREE.BoxGeometry(1.45, 0.22, 1.45));
  const cabinGlassGeo = track(new THREE.BoxGeometry(1.35, 1.15, 1.35));
  const cabinRoofGeo = track(new THREE.BoxGeometry(1.5, 0.16, 1.5));
  const riderCoats = [0x1e3a5f, 0x7c2d12, 0x3f6212, 0x581c87, 0x9a3412];

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const gPivot = new THREE.Group();
    gPivot.position.set(Math.cos(a) * 9.6, Math.sin(a) * 9.6, 0);
    const cFloor = new THREE.Mesh(cabinFloorGeo, darkIronMat);
    cFloor.position.set(0, -1.45, 0);
    const cGlass = new THREE.Mesh(cabinGlassGeo, clearGlassMat);
    cGlass.position.set(0, -0.85, 0);
    const cRoof = new THREE.Mesh(cabinRoofGeo, snowMat);
    cRoof.position.set(0, -0.22, 0);
    gPivot.add(cFloor, cGlass, cRoof);

    // Put winter riders inside 9 of the 12 cabins so you see people riding the Ferris Wheel!
    if (i % 4 !== 0) {
      const wheelRider = createNpcPerson({
        coatColor: riderCoats[i % riderCoats.length],
        hatColor: i % 2 === 0 ? 0xf59e0b : 0xbe123c,
        seated: true,
        yaw: i % 2 === 0 ? Math.PI : 0,
      });
      wheelRider.group.position.set(0.25, -1.36, 0);
      wheelRider.group.scale.setScalar(0.86);
      gPivot.add(wheelRider.group);
      disposables.push(wheelRider);
    }

    wheelRimPivot.add(gPivot);
    gondolaPivots.push(gPivot);
  }

  wheelGroup.add(wheelRimPivot);
  root.add(wheelGroup);
  colliders.push({ minX: -19.2, maxX: -16.8, minZ: 223.5, maxZ: 228.5, maxY: 24 });
  colliders.push({ minX: -12.2, maxX: -9.8, minZ: 223.5, maxZ: 228.5, maxY: 24 });

  // C2) Monument to Hryhorii Skovoroda + Kontraktova Pocket Skver (x: -14.5, z: 234.8)
  const skovGroup = new THREE.Group();
  skovGroup.position.set(-14.5, 0, 234.8);
  const skovPad = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.6, 0.14, 18)), creamStoneMat);
  skovPad.position.set(0, 0.07, 0);
  const skovPed = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 1.85, 1.35)), darkGraniteMat);
  skovPed.position.set(0, 1.0, 0);
  skovPed.castShadow = true;
  const skovPlaque = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.42, 0.1)), goldMat);
  skovPlaque.position.set(0, 1.15, 0.7);
  const skovBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.44, 1.55, 10)), bronzeMat);
  skovBody.position.set(0, 2.7, 0);
  const skovHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 10)), bronzeMat);
  skovHead.position.set(0, 3.65, 0);
  const skovScroll = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.4, 0.12)), goldMat);
  skovScroll.position.set(0.25, 2.7, 0.28);
  skovGroup.add(skovPad, skovPed, skovPlaque, skovBody, skovHead, skovScroll);
  root.add(skovGroup);
  registerLight(-14.5, 2.0, 236.2, 0xffcf7a, 5.0, 16, 1.5, 1.2);
  colliders.push({ minX: -15.4, maxX: -13.6, minZ: 233.9, maxZ: 235.7, maxY: 5 });
  addStreetBench(-18.2, 234.8, Math.PI * 0.5);
  addStreetBench(-10.8, 234.8, -Math.PI * 0.5);

  // ==========================================================
  // 8B. KONTRAKTOVA NEW YEAR "2026" LIGHT ARCH + NORTH PODIL EXPANSION:
  //     MUSEUM OF KYIV & PODIL + WINTER ICE RINK + ZHOVTEN CINEMA
  // ==========================================================
  const nyArchGroup = new THREE.Group();
  nyArchGroup.position.set(-2, 0, 204);
  const nyPillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), ornamentGoldMat);
  nyPillarL.position.set(-5.2, 2.6, 0);
  const nyPillarR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), ornamentGoldMat);
  nyPillarR.position.set(5.2, 2.6, 0);
  const nyTopBeam = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.7, 0.4)), ornamentGoldMat);
  nyTopBeam.position.set(0, 5.3, 0);
  const nyStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55, 0)), treeGarlandMat);
  nyStar.position.set(0, 6.2, 0);
  nyArchGroup.add(nyPillarL, nyPillarR, nyTopBeam, nyStar);
  addFestiveGarland(nyArchGroup, 0, 4.75, 0.15, 10.4, 0);
  root.add(nyArchGroup);

  // D) Enterable "Музей Києва та Подолу" (x: 13.5, z: 266, open west portico)
  const museumGroup = new THREE.Group();
  museumGroup.position.set(13.5, 0, 266);
  const musFloor = new THREE.Mesh(track(new THREE.BoxGeometry(14.6, 0.14, 19.6)), marbleFloorMat);
  musFloor.position.set(0, 0.07, 0);
  musFloor.receiveShadow = true;
  const musEastW = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.8, 19.8)), creamStoneMat);
  musEastW.position.set(7.0, 2.4, 0);
  const musNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(14.6, 4.8, 0.6)), creamStoneMat);
  musNorthW.position.set(0, 2.4, 9.6);
  const musSouthW = new THREE.Mesh(track(new THREE.BoxGeometry(14.6, 4.8, 0.6)), creamStoneMat);
  musSouthW.position.set(0, 2.4, -9.6);
  const musWestS = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.8, 6.4)), creamStoneMat);
  musWestS.position.set(-7.0, 2.4, -6.4);
  const musWestN = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.8, 6.4)), creamStoneMat);
  musWestN.position.set(-7.0, 2.4, 6.4);
  const musUpper = new THREE.Mesh(track(new THREE.BoxGeometry(14.8, 5.2, 19.8)), creamStoneMat);
  musUpper.position.set(0, 7.4, 0);
  musUpper.castShadow = true;
  const musRoof = new THREE.Mesh(track(new THREE.BoxGeometry(15.4, 1.4, 20.4)), roofDarkMat);
  musRoof.position.set(0, 10.7, 0);
  const musSnow = new THREE.Mesh(track(new THREE.BoxGeometry(15.5, 0.25, 20.5)), snowMat);
  musSnow.position.set(0, 11.5, 0);

  // Portico columns + museum sign + festive garland
  [-4.2, -2.0, 2.0, 4.2].forEach((cz) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 4.8, 10)), creamStoneMat);
    col.position.set(-7.8, 2.4, cz);
    museumGroup.add(col);
  });
  const museumSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.museumSign,
      emissiveMap: textures.museumSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const musSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.25, 6.8)), museumSignMat);
  musSign.position.set(-7.8, 5.4, 0);
  addFestiveGarland(museumGroup, -7.8, 4.65, 0, 7.4, Math.PI * 0.5);

  // 4 Glass Exhibit Cases + Golden Kyivan Artifacts + Wall Paintings
  const exhibitPositions: [number, number][] = [
    [-2.0, -4.2],
    [-2.0, 4.2],
    [2.6, -4.2],
    [2.6, 4.2],
  ];
  exhibitPositions.forEach(([ex, ez], idx) => {
    const ped = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 1.0, 1.3)), darkIronMat);
    ped.position.set(ex, 0.55, ez);
    const vitrine = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.95, 1.15)), clearGlassMat);
    vitrine.position.set(ex, 1.52, ez);
    const artifact =
      idx % 2 === 0
        ? new THREE.Mesh(track(new THREE.TorusKnotGeometry(0.22, 0.07, 32, 8)), goldMat)
        : new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.14, 0.48, 12)), goldMat);
    artifact.position.set(ex, 1.42, ez);
    museumGroup.add(ped, vitrine, artifact);
  });
  [-4.5, 0, 4.5].forEach((pz, idx) => {
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.8, 2.8)), goldMat);
    frame.position.set(6.55, 2.5, pz);
    const art = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 1.45, 2.4)),
      idx === 1 ? facadeMats[1] : idx === 2 ? metroTrainBlue : facadeMats[2],
    );
    art.position.set(6.52, 2.5, pz);
    museumGroup.add(frame, art);
  });

  // Museum Reception Desk, Guide Oksana & 2 Visitors
  const musDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.05, 3.2)), warmWoodMat);
  musDesk.position.set(1.2, 0.58, 0);
  const musGuide = createNpcPerson({ coatColor: 0x1e293b, apronColor: 0x3b82f6, hatColor: -1, yaw: Math.PI * 0.5 });
  musGuide.group.position.set(2.35, 0.08, 0);
  const musVis1 = createNpcPerson({ coatColor: 0x7c2d12, hatColor: 0xf59e0b, yaw: -Math.PI * 0.5 });
  musVis1.group.position.set(0.6, 0.08, -4.2);
  const musVis2 = createNpcPerson({ coatColor: 0x3f6212, hatColor: 0xbe123c, yaw: Math.PI * 0.2 });
  musVis2.group.position.set(-0.5, 0.08, 4.0);
  disposables.push(musGuide, musVis1, musVis2);
  registerLight(13.5, 4.0, 266, 0xfff3d6, 6.2, 22, 1.4, 4.5);

  museumGroup.add(
    musFloor, musEastW, musNorthW, musSouthW, musWestS, musWestN,
    musUpper, musRoof, musSnow, musSign, musDesk,
    musGuide.group, musVis1.group, musVis2.group,
  );
  root.add(museumGroup);
  colliders.push({ minX: 20.2, maxX: 21.0, minZ: 256.2, maxZ: 275.8, maxY: 12 });
  colliders.push({ minX: 6.2, maxX: 21.0, minZ: 275.2, maxZ: 276.0, maxY: 12 });
  colliders.push({ minX: 6.2, maxX: 21.0, minZ: 256.0, maxZ: 256.8, maxY: 12 });
  colliders.push({ minX: 6.2, maxX: 7.0, minZ: 256.2, maxZ: 262.8, maxY: 12 });
  colliders.push({ minX: 6.2, maxX: 7.0, minZ: 269.2, maxZ: 275.8, maxY: 12 });
  colliders.push({ minX: 13.8, maxX: 15.6, minZ: 264.2, maxZ: 267.8, maxY: 3 });

  shopZones.push({
    x: 13.5,
    y: 0,
    z: 266.0,
    radius: 4.0,
    info: {
      shopId: 'kyiv_museum',
      title: 'Музей Києва та Подолу',
      cashierName: 'Гид Оксана',
      items: [
        { id: 'museum_tour', name: 'Экскурсия по истории Подола', price: 60, hpRestore: 15, kind: 'ticket' },
        { id: 'museum_coffee', name: 'Кофе по-киевски', price: 65, hpRestore: 25, kind: 'drink' },
        { id: 'museum_ginger', name: 'Медовик «Старый Киев»', price: 75, hpRestore: 30, kind: 'food' },
      ],
    },
  });

  // E) Walkable Winter Ice Rink "Зимова ковзанка" (x: -14.5, z: 266) with Skating NPCs!
  const rinkGroup = new THREE.Group();
  rinkGroup.position.set(-14.5, 0, 266);
  const iceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.14,
      metalness: 0.25,
    }),
  );
  const icePad = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.08, 21.6)), iceMat);
  icePad.position.set(0, 0.04, 0);
  icePad.receiveShadow = true;
  rinkGroup.add(icePad);

  // Rink boards leaving entrance opening on East (z: -3..+3)
  const boardN = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.85, 0.3)), bankStoneMat);
  boardN.position.set(0, 0.42, 10.9);
  const boardS = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.85, 0.3)), bankStoneMat);
  boardS.position.set(0, 0.42, -10.9);
  const boardW = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.85, 22.0)), bankStoneMat);
  boardW.position.set(-5.9, 0.42, 0);
  const boardEN = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.85, 7.8)), bankStoneMat);
  boardEN.position.set(5.9, 0.42, 7.0);
  const boardES = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.85, 7.8)), bankStoneMat);
  boardES.position.set(5.9, 0.42, -7.0);
  rinkGroup.add(boardN, boardS, boardW, boardEN, boardES);

  const rinkSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.iceRinkSign,
      emissiveMap: textures.iceRinkSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.88,
      roughness: 0.3,
    }),
  );
  const rinkArchL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.28)), darkIronMat);
  rinkArchL.position.set(5.9, 1.8, -3.1);
  const rinkArchR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.28)), darkIronMat);
  rinkArchR.position.set(5.9, 1.8, 3.1);
  const rinkArchSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.05, 6.4)), rinkSignMat);
  rinkArchSign.position.set(5.9, 3.6, 0);
  addFestiveGarland(rinkGroup, 5.95, 2.95, 0, 6.2, Math.PI * 0.5);
  registerLight(-14.5, 6.2, 266, 0x7dd3fc, 6.2, 24, 1.4, 1.5);
  rinkGroup.add(rinkArchL, rinkArchR, rinkArchSign);

  // Skate Rental & Hot Cocoa Kiosk right outside Ice Rink East Gate (x: -7.2, z: 260.4)
  const rinkStall = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 2.3, 2.6)), warmWoodMat);
  rinkStall.position.set(7.3, 1.15, -5.6);
  const rinkStallRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.25, 3.0)), snowMat);
  rinkStallRoof.position.set(7.3, 2.4, -5.6);
  const rinkVendor = createNpcPerson({ coatColor: 0x0369a1, apronColor: 0xbae6fd, hatColor: 0xfef3c7, yaw: -Math.PI * 0.5 });
  rinkVendor.group.position.set(6.4, 0.08, -5.6);
  disposables.push(rinkVendor);
  rinkGroup.add(rinkStall, rinkStallRoof, rinkVendor.group);
  addShopPropsOnShelf(rinkGroup, 6.45, 1.15, -5.6, 4, true);

  interface SkaterNpc {
    npc: ReturnType<typeof createNpcPerson>;
    angle: number;
    speed: number;
    rx: number;
    rz: number;
  }
  const rinkSkaters: SkaterNpc[] = [];
  [
    { coat: 0xf43f5e, hat: 0xfef3c7, angle: 0.0, speed: 0.58, rx: 3.8, rz: 7.4 },
    { coat: 0x0284c7, hat: 0x0f172a, angle: 1.6, speed: 0.5, rx: 2.6, rz: 5.5 },
    { coat: 0x10b981, hat: 0xd97706, angle: 3.1, speed: 0.62, rx: 4.1, rz: 8.2 },
    { coat: 0x7c3aed, hat: 0xffffff, angle: 4.7, speed: -0.52, rx: 3.1, rz: 6.2 },
  ].forEach((sk) => {
    const npc = createNpcPerson({ coatColor: sk.coat, hatColor: sk.hat });
    rinkGroup.add(npc.group);
    disposables.push(npc);
    rinkSkaters.push({ npc, angle: sk.angle, speed: sk.speed, rx: sk.rx, rz: sk.rz });
  });
  root.add(rinkGroup);

  // Ice Rink board colliders leaving East gate (z: 263..269) open + stall collider
  colliders.push({ minX: -20.6, maxX: -20.0, minZ: 254.8, maxZ: 277.2, maxY: 2.5 });
  colliders.push({ minX: -20.6, maxX: -8.4, minZ: 276.6, maxZ: 277.2, maxY: 2.5 });
  colliders.push({ minX: -20.6, maxX: -8.4, minZ: 254.8, maxZ: 255.4, maxY: 2.5 });
  colliders.push({ minX: -8.8, maxX: -8.3, minZ: 269.1, maxZ: 277.2, maxY: 2.5 });
  colliders.push({ minX: -8.8, maxX: -8.3, minZ: 254.8, maxZ: 262.9, maxY: 2.5 });
  colliders.push({ minX: -8.0, maxX: -6.4, minZ: 259.1, maxZ: 261.7, maxY: 3.0 });

  shopZones.push({
    x: -7.6,
    y: 0,
    z: 260.4,
    radius: 3.4,
    info: {
      shopId: 'ice_rink_rental',
      title: 'Прокат ковзанів · Зимова ковзанка',
      cashierName: 'Инструктор Дмитро',
      items: [
        { id: 'skate_rental', name: 'Прокат коньков + выход на лёд', price: 70, hpRestore: 10, kind: 'ticket' },
        { id: 'rink_cocoa', name: 'Горячий какао с корицей', price: 65, hpRestore: 25, kind: 'drink' },
        { id: 'rink_waffle', name: 'Бельгийская вафля', price: 80, hpRestore: 30, kind: 'food' },
      ],
    },
  });

  // F) Enterable & Working "Кінотеатр «Жовтень»" (x: -37, z: 266, open east doorway)
  const cinemaGroup = new THREE.Group();
  cinemaGroup.position.set(-37, 0, 266);

  const cinemaCarpetMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.carpetVelvet,
      color: 0xc87474,
      roughness: 0.9,
    }),
  );
  const cinemaVelvetMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.carpetVelvet,
      color: 0xf2b5b5,
      roughness: 0.85,
    }),
  );
  const cinemaDarkWallMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.mallWallPanel,
      color: 0x3b3658,
      roughness: 0.8,
    }),
  );

  // Lobby & Theater Floors
  const cinLobbyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.14, 19.6)), marbleFloorMat);
  cinLobbyFloor.position.set(3.2, 0.07, 0);
  cinLobbyFloor.receiveShadow = true;
  const cinHallFloor = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.14, 19.6)), cinemaCarpetMat);
  cinHallFloor.position.set(-2.4, 0.07, 0);
  cinHallFloor.receiveShadow = true;
  cinemaGroup.add(cinLobbyFloor, cinHallFloor);

  // Outer Cinema Ground-Floor Walls (East open doorway at z: -3..+3)
  const cinWallMat = facadeMats[1];
  const cinBackW = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 4.6, 20.0)), cinemaDarkWallMat);
  cinBackW.position.set(-5.45, 2.3, 0);
  const cinNorthW = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 4.6, 0.55)), cinWallMat);
  cinNorthW.position.set(0, 2.3, 9.75);
  const cinSouthW = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 4.6, 0.55)), cinWallMat);
  cinSouthW.position.set(0, 2.3, -9.75);
  const cinEastS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 6.8)), clearGlassMat);
  cinEastS.position.set(5.4, 2.3, -6.4);
  const cinEastN = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 6.8)), clearGlassMat);
  cinEastN.position.set(5.4, 2.3, 6.4);
  const cinEastHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.2, 7.0)), cinWallMat);
  cinEastHeader.position.set(5.4, 4.0, 0);

  // Partition between Lobby (east) & Theater Hall (west) with wide archway z: -2.4..+2.4
  const cinPartS = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 4.6, 7.3)), cinemaDarkWallMat);
  cinPartS.position.set(0.9, 2.3, -6.05);
  const cinPartN = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 4.6, 7.3)), cinemaDarkWallMat);
  cinPartN.position.set(0.9, 2.3, 6.05);

  // Upper facade + snowy roof
  const cinUpper = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 6.6, 20.0)), cinWallMat);
  cinUpper.position.set(0, 7.9, 0);
  cinUpper.castShadow = true;
  const cinRoof = new THREE.Mesh(track(new THREE.BoxGeometry(11.9, 1.4, 20.4)), roofDarkMat);
  cinRoof.position.set(0, 11.9, 0);
  const cinSnow = new THREE.Mesh(track(new THREE.BoxGeometry(12.0, 0.25, 20.5)), snowMat);
  cinSnow.position.set(0, 12.72, 0);

  cinemaGroup.add(
    cinBackW, cinNorthW, cinSouthW, cinEastS, cinEastN, cinEastHeader,
    cinPartS, cinPartN, cinUpper, cinRoof, cinSnow,
  );

  // Ticket & Popcorn Bar in Lobby + Cashier NPC + 2 Waiting Guests
  const popCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 1.15, 3.8)), warmWoodMat);
  popCounter.position.set(3.2, 0.65, -5.2);
  const popCase = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.65, 1.4)), clearGlassMat);
  popCase.position.set(3.4, 1.55, -4.6);
  addShopPropsOnShelf(cinemaGroup, 3.4, 1.38, -5.2, 5, true);
  const cinCashier = createNpcPerson({ coatColor: 0x7f1d1d, apronColor: 0xfacc15, hatColor: -1, yaw: -Math.PI * 0.5 });
  cinCashier.group.position.set(2.15, 0.08, -5.2);
  const cinGuest1 = createNpcPerson({ coatColor: 0x334155, hatColor: 0x38bdf8, yaw: Math.PI });
  cinGuest1.group.position.set(3.5, 0.08, 3.4);
  const cinGuest2 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xf43f5e, yaw: Math.PI * 0.5 });
  cinGuest2.group.position.set(4.1, 0.08, -3.5);
  disposables.push(cinCashier, cinGuest1, cinGuest2);
  cinemaGroup.add(popCounter, popCase, cinCashier.group, cinGuest1.group, cinGuest2.group);

  // Wide Illuminated Cinema Screen on West Wall (x = -5.05 local, z = 0)
  const cinemaScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cinemaFrames[0],
      emissiveMap: textures.cinemaFrames[0],
      emissive: 0xffffff,
      emissiveIntensity: 1.05,
      roughness: 0.3,
    }),
  );
  const cinScreenFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 3.8, 7.6)), darkIronMat);
  cinScreenFrame.position.set(-5.12, 2.45, 0);
  const cinScreenMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 3.4, 7.0)), cinemaScreenMat);
  cinScreenMesh.position.set(-5.0, 2.45, 0);
  cinemaGroup.add(cinScreenFrame, cinScreenMesh);

  // 3 Rows of Red Velvet Theater Seats (leaving center aisle z: -1.3..+1.3 clear!)
  [-0.8, -2.1, -3.4].forEach((rx, rIdx) => {
    [-5.8, -4.4, -3.0, 3.0, 4.4, 5.8].forEach((sz, sIdx) => {
      const seatBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.48, 0.9)), cinemaVelvetMat);
      seatBase.position.set(rx, 0.32 + rIdx * 0.06, sz);
      const seatBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.72, 0.9)), cinemaVelvetMat);
      seatBack.position.set(rx + 0.3, 0.72 + rIdx * 0.06, sz);
      cinemaGroup.add(seatBase, seatBack);

      if ((rIdx + sIdx) % 3 === 0) {
        const viewer = createNpcPerson({
          coatColor: sIdx % 2 === 0 ? 0x1e3a5f : 0x581c87,
          hatColor: -1,
          seated: true,
          yaw: Math.PI * 0.5,
        });
        viewer.group.position.set(rx - 0.1, 0.12, sz);
        cinemaGroup.add(viewer.group);
        disposables.push(viewer);
      }
    });
  });

  const cinemaSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cinemaSign,
      emissiveMap: textures.cinemaSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.3,
    }),
  );
  const cinSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.35, 8.2)), cinemaSignMat);
  cinSign.position.set(5.78, 4.35, 0);
  registerLight(-33.8, 3.9, 266, 0xffcf7a, 5.5, 16, 1.5, 4.2);
  registerLight(-39.5, 4.0, 266, 0x93c5fd, 4.5, 18, 1.4, 4.0);
  cinemaGroup.add(cinSign);
  addFestiveGarland(cinemaGroup, 5.88, 3.55, 0, 8.4, Math.PI * 0.5);
  root.add(cinemaGroup);

  // Cinema floor-aware colliders
  colliders.push({ minX: -42.8, maxX: -42.1, minZ: 256.0, maxZ: 276.0, maxY: 13 });
  colliders.push({ minX: -42.8, maxX: -31.2, minZ: 275.4, maxZ: 276.1, maxY: 13 });
  colliders.push({ minX: -42.8, maxX: -31.2, minZ: 255.9, maxZ: 256.6, maxY: 13 });
  colliders.push({ minX: -31.9, maxX: -31.3, minZ: 256.0, maxZ: 263.0, maxY: 13 });
  colliders.push({ minX: -31.9, maxX: -31.3, minZ: 269.0, maxZ: 276.0, maxY: 13 });
  colliders.push({ minX: -36.4, maxX: -35.8, minZ: 256.0, maxZ: 263.6, maxY: 13 });
  colliders.push({ minX: -36.4, maxX: -35.8, minZ: 268.4, maxZ: 276.0, maxY: 13 });
  colliders.push({ minX: -34.6, maxX: -33.0, minZ: 258.8, maxZ: 262.8, maxY: 3.0 }); // popcorn counter
  colliders.push({ minX: -42.8, maxX: -31.2, minZ: 256.0, maxZ: 276.0, minY: 4.8, maxY: 13 });

  shopZones.push({
    x: -33.0,
    y: 0,
    z: 261.2,
    radius: 3.6,
    info: {
      shopId: 'cinema_zhovten',
      title: 'Кінотеатр «Жовтень» · Касса и Бар',
      cashierName: 'Кассир Оля',
      items: [
        { id: 'cinema_ticket', name: 'Билет в кино (Начать сеанс)', price: 120, hpRestore: 0, kind: 'ticket' },
        { id: 'cinema_popcorn', name: 'Карамельный попкорн', price: 85, hpRestore: 30, kind: 'food' },
        { id: 'cinema_cola', name: 'Вишнёвая кола', price: 55, hpRestore: 20, kind: 'drink' },
      ],
    },
  });

  // ==========================================================
  // 8C. KYIV PEDESTRIAN BRIDGE ACROSS THE DNIEPER (x: 33..149.2, z: 5.0)
  // ==========================================================
  const bridgeGroup = new THREE.Group();
  const bridgeSteelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.steelTruss,
      color: 0xeef3f8,
      roughness: 0.36,
      metalness: 0.62,
    }),
  );
  const bridgeDeckMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltClean,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.04,
      color: 0xc4cfdc,
      roughness: 0.78,
      metalness: 0.12,
    }),
  );

  // Portal sign arch at mainland entrance (x = 34.4, z = 5.0)
  const brPortalPillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 0.45)), bridgeSteelMat);
  brPortalPillarL.position.set(34.4, 2.3, 2.0);
  const brPortalPillarR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 4.6, 0.45)), bridgeSteelMat);
  brPortalPillarR.position.set(34.4, 2.3, 8.0);
  const brSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.bridgeSign,
      emissiveMap: textures.bridgeSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const brSignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.15, 6.4)), brSignMat);
  brSignBoard.position.set(34.4, 4.65, 5.0);
  bridgeGroup.add(brPortalPillarL, brPortalPillarR, brSignBoard);

  // Smoothly arched bridge deck segments + side railings + festive LED bridge lamps
  const deckSegCount = 26;
  const startX = 33.0;
  const endX = 149.2;
  const segSpan = (endX - startX) / deckSegCount;
  const cableAttachGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 1, 6));

  for (let i = 0; i < deckSegCount; i++) {
    const x1 = startX + i * segSpan;
    const x2 = x1 + segSpan;
    const xm = (x1 + x2) * 0.5;
    const y1 = bridgeHeightAt(x1);
    const y2 = bridgeHeightAt(x2);
    const ym = (y1 + y2) * 0.5;
    const dy = y2 - y1;
    const segLen = Math.hypot(segSpan, dy) + 0.18;
    const pitch = Math.atan2(dy, segSpan);

    const slab = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 0.36, 5.6)), bridgeDeckMat);
    slab.position.set(xm, ym - 0.16, 5.0);
    slab.rotation.z = pitch;
    slab.receiveShadow = true;
    slab.castShadow = true;
    bridgeGroup.add(slab);

    // Side guardrails (north & south edges)
    [2.3, 7.7].forEach((rz) => {
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 0.12, 0.12)), bridgeSteelMat);
      rail.position.set(xm, ym + 1.05, rz);
      rail.rotation.z = pitch;
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 1.1, 0.1)), bridgeSteelMat);
      post.position.set(xm, ym + 0.52, rz);
      bridgeGroup.add(rail, post);
    });

    // Bridge LED lamp every 3 segments
    if (i % 3 === 1) {
      const lampPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8)), bridgeSteelMat);
      lampPost.position.set(xm, ym + 1.8, 2.35);
      const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), ornamentCyanMat);
      lampBulb.position.set(xm, ym + 3.65, 2.35);
      bridgeGroup.add(lampPost, lampBulb);
    }
  }

  // Iconic Twin Steel Pylons in the Dnieper + Radiating Suspension Cables
  const _pTop = new THREE.Vector3();
  const _pDeck = new THREE.Vector3();
  const _pDir = new THREE.Vector3();
  const _yAxis = new THREE.Vector3(0, 1, 0);

  [68, 114].forEach((px) => {
    const pyDeck = bridgeHeightAt(px);
    const topY = pyDeck + 16.5;

    // Concrete river pier foundation reaching down below ice
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, pyDeck + 4.0, 8.2)), graniteMatForBridge());
    function graniteMatForBridge() {
      return bankStoneMat;
    }
    pier.position.set(px, (pyDeck - 4.0) * 0.5, 5.0);
    bridgeGroup.add(pier);

    // Angled A-frame pylon legs on north & south sides
    [1.8, 8.2].forEach((pz) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 18.0, 0.75)), bridgeSteelMat);
      leg.position.set(px, pyDeck + 8.0, pz);
      leg.castShadow = true;
      bridgeGroup.add(leg);
    });
    const crossBeam1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.65, 6.8)), bridgeSteelMat);
    crossBeam1.position.set(px, topY - 1.2, 5.0);
    const crossBeam2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 6.8)), ornamentCyanMat);
    crossBeam2.position.set(px, topY - 5.2, 5.0);
    bridgeGroup.add(crossBeam1, crossBeam2);

    // Stay cables from pylon top down to bridge deck
    [-22, -14, -7, 7, 14, 22].forEach((dx) => {
      const targetX = px + dx;
      const targetY = bridgeHeightAt(targetX);
      [2.1, 7.9].forEach((pz) => {
        _pTop.set(px, topY - 0.6, pz);
        _pDeck.set(targetX, targetY + 0.1, pz);
        _pDir.subVectors(_pDeck, _pTop);
        const len = _pDir.length();
        const cable = new THREE.Mesh(cableAttachGeo, bridgeSteelMat);
        cable.position.copy(_pTop).addScaledVector(_pDir, 0.5);
        cable.scale.set(1, len, 1);
        cable.quaternion.setFromUnitVectors(_yAxis, _pDir.normalize());
        bridgeGroup.add(cable);
      });
    });

    registerLight(px, pyDeck + 6.0, 5.0, 0x38bdf8, 5.5, 26, 1.4, 1.2);
  });
  root.add(bridgeGroup);

  // ==========================================================
  // 8C-2. FOUNDERS OF KYIV MONUMENT PIER («ПАМ'ЯТНИК ЗАСНОВНИКАМ КИЄВА», x: 33.4..45.2, z: -58.5..-49.5)
  // ==========================================================
  const foundersGroup = new THREE.Group();
  foundersGroup.position.set(40.8, 0, -54.0);

  const fPierDeck = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 1.9, 9.2)), darkGraniteMat);
  fPierDeck.position.set(-1.4, -0.95, 0);
  fPierDeck.receiveShadow = true;
  const fPierTrim = new THREE.Mesh(track(new THREE.BoxGeometry(12.4, 0.2, 9.4)), creamStoneMat);
  fPierTrim.position.set(-1.4, 0.04, 0);
  foundersGroup.add(fPierDeck, fPierTrim);

  // Riverfront stone balustrade posts along east rim (x local +4.4)
  for (let bz = -4.2; bz <= 4.2; bz += 2.1) {
    const bPost = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.95, 0.32)), creamStoneMat);
    bPost.position.set(4.45, 0.48, bz);
    foundersGroup.add(bPost);
  }
  const fRailE = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.14, 8.8)), creamStoneMat);
  fRailE.position.set(4.45, 0.95, 0);
  foundersGroup.add(fRailE);

  // Circular two-stepped granite pedestal
  const fStep1 = new THREE.Mesh(track(new THREE.CylinderGeometry(3.15, 3.35, 0.42, 24)), darkGraniteMat);
  fStep1.position.set(0.2, 0.22, 0);
  const fStep2 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.45, 2.65, 0.65, 24)), darkGraniteMat);
  fStep2.position.set(0.2, 0.74, 0);
  foundersGroup.add(fStep1, fStep2);

  // Sculpted Bronze Slavic Boat («Ладья») pointing East (+X) into the Dnieper
  const boatHull = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.62, 1.35)), bronzeMat);
  boatHull.position.set(0.2, 1.36, 0);
  boatHull.castShadow = true;
  const boatProw = new THREE.Mesh(track(new THREE.ConeGeometry(0.75, 1.65, 4)), bronzeMat);
  boatProw.rotation.z = -Math.PI * 0.5;
  boatProw.rotation.x = Math.PI * 0.25;
  boatProw.position.set(2.35, 1.62, 0);
  const boatStern = new THREE.Mesh(track(new THREE.ConeGeometry(0.65, 1.35, 4)), bronzeMat);
  boatStern.rotation.z = Math.PI * 0.5;
  boatStern.rotation.x = Math.PI * 0.25;
  boatStern.position.set(-1.85, 1.55, 0);
  foundersGroup.add(boatHull, boatProw, boatStern);

  // Kyi (holding spear), Shchek, Khoryv & Princess Lybid on the prow!
  [
    { x: 1.55, z: 0, h: 1.52, armsWide: true },     // Lybid at prow
    { x: 0.45, z: -0.25, h: 1.75, spear: true },    // Kyi
    { x: -0.35, z: 0.28, h: 1.68 },                 // Shchek
    { x: -1.05, z: -0.18, h: 1.64 },                // Khoryv
  ].forEach((fig) => {
    const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.24, fig.h * 0.78, 8)), bronzeMat);
    torso.position.set(fig.x, 1.66 + fig.h * 0.39, fig.z);
    torso.castShadow = true;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 8)), bronzeMat);
    head.position.set(fig.x, 1.66 + fig.h * 0.88, fig.z);
    foundersGroup.add(torso, head);
    if (fig.armsWide) {
      const armL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.88, 6)), bronzeMat);
      armL.position.set(fig.x + 0.15, 2.75, fig.z - 0.34);
      armL.rotation.x = -0.82;
      const armR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.88, 6)), bronzeMat);
      armR.position.set(fig.x + 0.15, 2.75, fig.z + 0.34);
      armR.rotation.x = 0.82;
      foundersGroup.add(armL, armR);
    }
    if (fig.spear) {
      const spear = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6)), goldMat);
      spear.position.set(fig.x + 0.22, 2.68, fig.z - 0.22);
      foundersGroup.add(spear);
    }
  });

  // Glowing Founders Plaque on southwest pier corner facing promenade
  const foundersSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.foundersSign,
      emissiveMap: textures.foundersSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const fPlaquePost = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 1.35, 2.4)), darkGraniteMat);
  fPlaquePost.position.set(-5.2, 0.7, -3.5);
  const fPlaqueBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.92, 2.25)), foundersSignMat);
  fPlaqueBoard.position.set(-5.36, 0.85, -3.5);
  foundersGroup.add(fPlaquePost, fPlaqueBoard);

  root.add(foundersGroup);
  registerLight(40.2, 3.4, -54.0, 0xfde68a, 5.8, 20, 1.4, 2.2);
  addStreetBench(35.4, -50.8, 0);
  colliders.push({ minX: 38.4, maxX: 43.4, minZ: -56.4, maxZ: -51.6, maxY: 6 });

  // ==========================================================
  // 8D. TRUKHANIV ISLAND («Труханів острів», x: 148..224, z: -55..145)
  //     ENTERABLE PAVILION CAFE + BIKE RENTAL RACK + GAZEBO PIER + FOREST
  // ==========================================================
  const trukhanivGroup = new THREE.Group();

  // 1) Enterable «Труханів Павільйон» Cafe & Bike Park Shop (x: 182, z: 14, open West doorway)
  const pavGroup = new THREE.Group();
  pavGroup.position.set(182, 0, 14);
  const pavFloor = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.14, 11.4)), woodFloorMat);
  pavFloor.position.set(0, 0.07, 0);
  pavFloor.receiveShadow = true;
  const pavBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.8, 11.4)), warmWoodMat);
  pavBack.position.set(5.5, 1.9, 0);
  const pavNorth = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 3.8, 0.45)), warmWoodMat);
  pavNorth.position.set(0, 1.9, 5.5);
  const pavSouth = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 3.8, 0.45)), warmWoodMat);
  pavSouth.position.set(0, 1.9, -5.5);
  const pavFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 3.2)), clearGlassMat);
  pavFrontS.position.set(-5.5, 1.9, -3.9);
  const pavFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.8, 3.2)), clearGlassMat);
  pavFrontN.position.set(-5.5, 1.9, 3.9);
  const pavHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.9, 5.0)), warmWoodMat);
  pavHeader.position.set(-5.5, 3.35, 0);
  const pavRoof = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 0.85, 12.2)), roofDarkMat);
  pavRoof.position.set(0, 4.2, 0);
  const pavRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(12.3, 0.22, 12.3)), snowMat);
  pavRoofSnow.position.set(0, 4.7, 0);
  pavGroup.add(pavFloor, pavBack, pavNorth, pavSouth, pavFrontS, pavFrontN, pavHeader, pavRoof, pavRoofSnow);

  const pavSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.trukhanivSign,
      emissiveMap: textures.trukhanivSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const pavSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 6.2)), pavSignMat);
  pavSign.position.set(-5.85, 3.45, 0);
  pavGroup.add(pavSign);
  addFestiveGarland(pavGroup, -5.95, 2.75, 0, 6.4, Math.PI * 0.5);

  const pavCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.1, 4.0)), creamStoneMat);
  pavCounter.position.set(2.4, 0.6, 2.2);
  addShopPropsOnShelf(pavGroup, 2.4, 1.25, 2.2, 5, true);
  const pavBarista = createNpcPerson({ coatColor: 0x065f46, apronColor: 0xfde047, hatColor: 0x0f172a, yaw: Math.PI * 0.5 });
  pavBarista.group.position.set(3.65, 0.08, 2.2);
  const pavGuest1 = createNpcPerson({ coatColor: 0x1e3a5f, hatColor: 0xf59e0b, seated: true, yaw: -Math.PI * 0.5 });
  pavGuest1.group.position.set(-1.2, 0.08, -2.5);
  const pavGuest2 = createNpcPerson({ coatColor: 0x9a3412, hatColor: 0xe2e8f0, yaw: Math.PI * 0.2 });
  pavGuest2.group.position.set(0.5, 0.08, 2.8);
  disposables.push(pavBarista, pavGuest1, pavGuest2);

  const pavTable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 12)), warmWoodMat);
  pavTable.position.set(-1.9, 0.82, -2.5);
  const pavTblLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.78, 8)), darkIronMat);
  pavTblLeg.position.set(-1.9, 0.42, -2.5);
  registerLight(182, 3.4, 14, 0xffcb77, 6.0, 18, 1.4, 4.2);
  pavGroup.add(pavCounter, pavBarista.group, pavGuest1.group, pavGuest2.group, pavTable, pavTblLeg);
  trukhanivGroup.add(pavGroup);

  colliders.push({ minX: 187.2, maxX: 187.9, minZ: 8.2, maxZ: 19.8, maxY: 6 });
  colliders.push({ minX: 176.2, maxX: 187.9, minZ: 19.2, maxZ: 19.9, maxY: 6 });
  colliders.push({ minX: 176.2, maxX: 187.9, minZ: 8.1, maxZ: 8.8, maxY: 6 });
  colliders.push({ minX: 176.2, maxX: 176.9, minZ: 8.2, maxZ: 11.7, maxY: 6 });
  colliders.push({ minX: 176.2, maxX: 176.9, minZ: 16.3, maxZ: 19.8, maxY: 6 });
  colliders.push({ minX: 183.6, maxX: 185.2, minZ: 14.0, maxZ: 18.2, maxY: 3 });

  shopZones.push({
    x: 182.8,
    y: 0,
    z: 16.2,
    radius: 3.6,
    info: {
      shopId: 'trukhaniv_cafe',
      title: 'Труханів Павільйон · Кафе на острове',
      cashierName: 'Бариста Денис',
      items: [
        { id: 'sea_buckthorn', name: 'Чай с облепихой и мёдом', price: 75, hpRestore: 30, kind: 'drink' },
        { id: 'island_burger', name: 'Бургер с гриля', price: 115, hpRestore: 45, kind: 'food' },
        { id: 'cinnamon_roll', name: 'Булочка с корицей', price: 60, hpRestore: 25, kind: 'food' },
      ],
    },
  });

  // 2) Bicycle Parking Rack outside Trukhaniv Pavilion (3 parked bicycles!)
  const bikeRackBar = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.08, 0.55)), darkIronMat);
  bikeRackBar.position.set(173.5, 0.06, 8.2);
  trukhanivGroup.add(bikeRackBar);
  const wheelTireGeo = track(new THREE.TorusGeometry(0.32, 0.045, 6, 14));
  const bikeTubeGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 6));
  [172.3, 173.5, 174.7].forEach((bx, idx) => {
    const bColor = idx === 0 ? ornamentRedMat : idx === 1 ? ornamentCyanMat : ornamentGoldMat;
    const wFront = new THREE.Mesh(wheelTireGeo, darkIronMat);
    wFront.position.set(bx, 0.36, 7.6);
    wFront.rotation.y = Math.PI * 0.5;
    const wBack = new THREE.Mesh(wheelTireGeo, darkIronMat);
    wBack.position.set(bx, 0.36, 8.65);
    wBack.rotation.y = Math.PI * 0.5;
    const frame = new THREE.Mesh(bikeTubeGeo, bColor);
    frame.position.set(bx, 0.64, 8.12);
    frame.rotation.x = Math.PI * 0.42;
    const hBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.04, 0.04)), darkIronMat);
    hBar.position.set(bx, 0.92, 7.68);
    trukhanivGroup.add(wFront, wBack, frame, hBar);
  });

  // 3) Riverside Wooden Gazebo & Campfire Overlooking Right Bank Kyiv (x: 151.5, z: -14)
  const gazebo = new THREE.Group();
  gazebo.position.set(151.5, 0, -14);
  const gzFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.6, 0.25, 8)), warmWoodMat);
  gzFloor.position.set(0, 0.12, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.14, 3.0, 8)), warmWoodMat);
    col.position.set(Math.cos(a) * 2.8, 1.55, Math.sin(a) * 2.8);
    gazebo.add(col);
  }
  const gzRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.8, 8)), roofDarkMat);
  gzRoof.position.set(0, 3.85, 0);
  const gzSnow = new THREE.Mesh(track(new THREE.ConeGeometry(3.85, 0.75, 8)), snowMat);
  gzSnow.position.set(0, 4.4, 0);
  registerLight(151.5, 2.7, -14, 0xffb74d, 5.5, 18, 1.4, 1.5);
  gazebo.add(gzFloor, gzRoof, gzSnow);
  trukhanivGroup.add(gazebo);

  // 3B) Glowing Campfire Pit & Bench next to Gazebo (x: 153.5, z: -14)
  const campGroup = new THREE.Group();
  campGroup.position.set(153.5, 0, -14);
  const stoneGeo = track(new THREE.DodecahedronGeometry(0.22, 0));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(stoneGeo, creamStoneMat);
    st.position.set(Math.cos(a) * 0.72, 0.14, Math.sin(a) * 0.72);
    campGroup.add(st);
  }
  const logGeo = track(new THREE.CylinderGeometry(0.08, 0.1, 1.15, 6));
  for (let i = 0; i < 3; i++) {
    const lg = new THREE.Mesh(logGeo, warmWoodMat);
    lg.rotation.z = Math.PI * 0.42;
    lg.rotation.y = (i * Math.PI) / 3;
    lg.position.set(0, 0.2, 0);
    campGroup.add(lg);
  }
  const flameOuterMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 }),
  );
  const flameInnerMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 }),
  );
  const flameCones: THREE.Mesh[] = [];
  const fOuter = new THREE.Mesh(track(new THREE.ConeGeometry(0.36, 0.92, 7)), flameOuterMat);
  fOuter.position.set(0, 0.62, 0);
  const fInner = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.65, 7)), flameInnerMat);
  fInner.position.set(0, 0.55, 0);
  campGroup.add(fOuter, fInner);
  flameCones.push(fOuter, fInner);

  const campBench = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.45, 2.2)), warmWoodMat);
  campBench.position.set(1.75, 0.24, 0);
  const campCamper = createNpcPerson({ coatColor: 0x065f46, hatColor: 0xd97706, seated: true, yaw: Math.PI * 0.5 });
  campCamper.group.position.set(1.65, 0.04, 0.25);
  disposables.push(campCamper);
  campGroup.add(campBench, campCamper.group);
  registerLight(153.5, 1.35, -14, 0xff8a3d, 6.5, 16, 1.4, 3.2);
  trukhanivGroup.add(campGroup);

  // 3C) Two Wooden Fishing Piers + 5 Winter Fishermen + Ice Holes ("лунки" + рыбаки!)
  const iceHoleWaterMat = track(
    new THREE.MeshBasicMaterial({ color: 0x0c243b }),
  );
  const iceHoleGeo = track(new THREE.CircleGeometry(0.55, 14));
  const fishRodMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }));
  const fishLineMat = track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
  const bobberMat = track(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const bucketMat = track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 }));
  const fishRodShaftGeo = track(new THREE.CylinderGeometry(0.015, 0.028, 2.7, 6));
  const fishLineGeo = track(new THREE.CylinderGeometry(0.006, 0.006, 2.4, 4));
  const fishBobberGeo = track(new THREE.SphereGeometry(0.075, 8, 8));
  const bucketGeo = track(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 10));

  interface AnimatedFisherRod {
    rodPivot: THREE.Group;
    bobber: THREE.Mesh;
    phase: number;
    baseBobberY: number;
  }
  const fishermenRods: AnimatedFisherRod[] = [];

  const spawnFisherman = (
    wx: number,
    wy: number,
    wz: number,
    yaw: number,
    coatColor: number,
    hatColor: number,
    seated: boolean,
    holeX: number,
    holeZ: number,
    phase: number,
  ) => {
    const npc = createNpcPerson({ coatColor, hatColor, seated, yaw });
    npc.group.position.set(wx, wy, wz);
    disposables.push(npc);
    trukhanivGroup.add(npc.group);

    // Fishing rod held outward from fisherman
    const rodPivot = new THREE.Group();
    rodPivot.position.set(wx, wy + (seated ? 0.92 : 1.15), wz);
    rodPivot.rotation.y = yaw;
    const shaft = new THREE.Mesh(fishRodShaftGeo, fishRodMat);
    shaft.rotation.x = -Math.PI * 0.38;
    shaft.position.set(0.25, 0.55, -1.15);
    const line = new THREE.Mesh(fishLineGeo, fishLineMat);
    line.position.set(0.25, -0.22, -2.35);
    const bobber = new THREE.Mesh(fishBobberGeo, bobberMat);
    const baseBobberY = -2.14 - (wy + (seated ? 0.92 : 1.15));
    bobber.position.set(0.25, baseBobberY, -2.35);
    rodPivot.add(shaft, line, bobber);
    trukhanivGroup.add(rodPivot);
    fishermenRods.push({ rodPivot, bobber, phase, baseBobberY });

    // Dark ice hole (лунка) + tackle bucket nearby
    const hole = new THREE.Mesh(iceHoleGeo, iceHoleWaterMat);
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(holeX, -2.14, holeZ);
    const bucket = new THREE.Mesh(bucketGeo, bucketMat);
    bucket.position.set(wx + 0.45, wy + 0.17, wz + 0.35);
    trukhanivGroup.add(hole, bucket);
  };

  // Build North Pier (z = 42, x: 138..149) & South Pier (z = -28, x: 138..149)
  const pierDeckGeo = track(new THREE.BoxGeometry(11.2, 0.18, 5.2));
  const pierPilingGeo = track(new THREE.CylinderGeometry(0.14, 0.16, 2.8, 8));
  const pierPostGeo = track(new THREE.BoxGeometry(0.14, 1.0, 0.14));
  const pierRailGeo = track(new THREE.BoxGeometry(11.0, 0.1, 0.1));
  [42, -28].forEach((pz) => {
    const deck = new THREE.Mesh(pierDeckGeo, warmWoodMat);
    deck.position.set(143.6, 0.01, pz);
    deck.receiveShadow = true;
    trukhanivGroup.add(deck);

    [138.8, 143.0, 147.2].forEach((px) => {
      [-2.1, 2.1].forEach((dz) => {
        const pile = new THREE.Mesh(pierPilingGeo, warmWoodMat);
        pile.position.set(px, -1.3, pz + dz);
        trukhanivGroup.add(pile);
      });
    });

    [-2.45, 2.45].forEach((dz) => {
      const rail = new THREE.Mesh(pierRailGeo, warmWoodMat);
      rail.position.set(143.6, 1.02, pz + dz);
      trukhanivGroup.add(rail);
      [138.3, 141.8, 145.4, 148.6].forEach((px) => {
        const post = new THREE.Mesh(pierPostGeo, warmWoodMat);
        post.position.set(px, 0.55, pz + dz);
        trukhanivGroup.add(post);
      });
    });
  });

  // 2 Fishermen on North Pier, 1 on South Pier, 2 on river ice stools
  spawnFisherman(139.2, 0.1, 40.7, Math.PI * 0.5, 0x1e3a5f, 0xd97706, false, 136.8, 40.5, 0.0);
  spawnFisherman(139.2, 0.1, 43.3, Math.PI * 0.5, 0x3f6212, 0xf59e0b, false, 136.8, 43.1, 1.9);
  spawnFisherman(139.2, 0.1, -29.2, Math.PI * 0.5, 0x7c2d12, 0x0f172a, false, 136.8, -29.4, 3.5);
  spawnFisherman(134.5, -2.16, -34.0, Math.PI * 0.5, 0x475569, 0xbe123c, true, 132.1, -34.2, 4.8);
  spawnFisherman(139.0, -2.16, 54.5, Math.PI * 0.5, 0x0f766e, 0xfacc15, true, 136.6, 54.3, 5.9);

  // 3D) Outdoor Workout & Park Swings ("Спортплощадка и качели", x: 165, z: 56)
  const sportGroup = new THREE.Group();
  sportGroup.position.set(165, 0, 56);
  const rubberMat = track(
    new THREE.MeshStandardMaterial({ map: textures.asphaltSnow, color: 0x64748b, roughness: 0.85 }),
  );
  const sportPad = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.08, 8.8)), rubberMat);
  sportPad.position.set(0, 0.04, 0);
  sportPad.receiveShadow = true;
  sportGroup.add(sportPad);

  // Pull-up bar (турник)
  const barPostGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8));
  [-1.0, 1.0].forEach((dz) => {
    const p = new THREE.Mesh(barPostGeo, ornamentCyanMat);
    p.position.set(-2.2, 1.25, -2.0 + dz);
    sportGroup.add(p);
  });
  const pullBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8)), darkIronMat);
  pullBar.rotation.x = Math.PI * 0.5;
  pullBar.position.set(-2.2, 2.42, -2.0);
  // Parallel dip bars (брусья)
  [-0.35, 0.35].forEach((dz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.07, 0.07)), ornamentGoldMat);
    rail.position.set(-2.0, 1.2, 2.0 + dz);
    [-0.9, 0.9].forEach((dx) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 1.2, 6)), darkIronMat);
      leg.position.set(-2.0 + dx, 0.6, 2.0 + dz);
      sportGroup.add(leg);
    });
    sportGroup.add(rail);
  });

  // Animated Swing Set (2 suspended seats, 1 occupied by a swinging NPC!)
  const swPillarL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.08, 3.0, 8)), warmWoodMat);
  swPillarL.position.set(2.0, 1.5, -2.3);
  const swPillarR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.08, 3.0, 8)), warmWoodMat);
  swPillarR.position.set(2.0, 1.5, 2.3);
  const swTopBeam = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 5.0, 8)), darkIronMat);
  swTopBeam.rotation.x = Math.PI * 0.5;
  swTopBeam.position.set(2.0, 2.95, 0);
  sportGroup.add(pullBar, swPillarL, swPillarR, swTopBeam);

  const swingPivots: THREE.Group[] = [];
  [-1.0, 1.0].forEach((sz, sIdx) => {
    const swPivot = new THREE.Group();
    swPivot.position.set(2.0, 2.92, sz);
    const ropeGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 2.25, 5));
    const rope1 = new THREE.Mesh(ropeGeo, darkIronMat);
    rope1.position.set(0, -1.12, -0.34);
    const rope2 = new THREE.Mesh(ropeGeo, darkIronMat);
    rope2.position.set(0, -1.12, 0.34);
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.08, 0.8)), ornamentRedMat);
    seat.position.set(0, -2.25, 0);
    const seatMarker = new THREE.Object3D();
    seatMarker.position.set(0, -2.25, 0);
    swPivot.add(rope1, rope2, seat, seatMarker);
    if (sIdx === 0) {
      const swinger = createNpcPerson({ coatColor: 0xbe123c, hatColor: 0xfef3c7, seated: true, yaw: Math.PI * 0.5 });
      swinger.group.position.set(0, -2.3, 0);
      swPivot.add(swinger.group);
      disposables.push(swinger);
    } else {
      rideableSwings.push({
        pivot: swPivot,
        seatMarker,
        worldPos: new THREE.Vector3(167.0, 0, 57.0),
        riderYaw: Math.PI * 0.5,
        phase: 1.5,
      });
    }
    sportGroup.add(swPivot);
    swingPivots.push(swPivot);
  });
  trukhanivGroup.add(sportGroup);

  // 3E) Trukhaniv Selfie Arch Overlooking the Dnieper (x: 152.5, z: 24)
  const selfieArch = new THREE.Group();
  selfieArch.position.set(152.5, 0, 24);
  const saL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.28)), ornamentGoldMat);
  saL.position.set(0, 1.8, -1.8);
  const saR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.6, 0.28)), ornamentGoldMat);
  saR.position.set(0, 1.8, 1.8);
  const saTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.6, 4.1)), pavSignMat);
  saTop.position.set(0, 3.55, 0);
  const saBench = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.45, 2.4)), warmWoodMat);
  saBench.position.set(1.2, 0.23, 0);
  selfieArch.add(saL, saR, saTop, saBench);
  trukhanivGroup.add(selfieArch);

  // 3F) Climbable Wooden Dnieper Lookout Tower («Оглядова вежа», x: 153, z: 88, stairs south z: 90.2..98)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(153, 0, 88);
  [
    [-2.1, -2.1],
    [2.1, -2.1],
    [-2.1, 2.1],
    [2.1, 2.1],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 8.2, 0.28)), warmWoodMat);
    post.position.set(px, 4.1, pz);
    post.castShadow = true;
    towerGroup.add(post);
  });
  const towerDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.26, 4.8)), woodFloorMat);
  towerDeck.position.set(0, 5.27, 0);
  towerDeck.receiveShadow = true;
  const towerRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.8, 4)), roofDarkMat);
  towerRoof.rotation.y = Math.PI * 0.25;
  towerRoof.position.set(0, 8.9, 0);
  const towerRoofSnow = new THREE.Mesh(track(new THREE.ConeGeometry(3.85, 0.7, 4)), snowMat);
  towerRoofSnow.rotation.y = Math.PI * 0.25;
  towerRoofSnow.position.set(0, 9.45, 0);
  // Deck safety railings (North, West, East, leaving South z = +2.2 stair entry open)
  const tRailN = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.95, 0.14)), warmWoodMat);
  tRailN.position.set(0, 5.88, -2.25);
  const tRailW = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.95, 4.6)), warmWoodMat);
  tRailW.position.set(-2.25, 5.88, 0);
  const tRailE = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.95, 4.6)), warmWoodMat);
  tRailE.position.set(2.25, 5.88, 0);
  // Brass sightseeing binoculars overlooking the frozen Dnieper toward Podil
  const tScopePost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.1, 1.25, 8)), darkIronMat);
  tScopePost.position.set(-1.7, 6.02, 0);
  const tScopeHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.12, 0.48, 8)), goldMat);
  tScopeHead.rotation.z = Math.PI * 0.45;
  tScopeHead.position.set(-1.75, 6.68, 0);
  // South access stairs (local z: 10.0 -> 2.2, y: 0 -> 5.4)
  for (let s = 0; s < 15; s++) {
    const t = (s + 0.5) / 15;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(3.0, 0.24, 0.58)), warmWoodMat);
    step.position.set(0, t * 5.25, 10.0 - t * 7.8);
    step.castShadow = true;
    towerGroup.add(step);
  }
  [-1.65, 1.65].forEach((hx) => {
    const hRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.85, 9.6)), darkIronMat);
    hRail.position.set(hx, 3.15, 6.1);
    hRail.rotation.x = 0.6;
    towerGroup.add(hRail);
  });
  registerLight(153, 7.2, 88, 0xffd280, 5.8, 22, 1.4, 1.4);
  towerGroup.add(towerDeck, towerRoof, towerRoofSnow, tRailN, tRailW, tRailE, tScopePost, tScopeHead);
  trukhanivGroup.add(towerGroup);
  // Lookout tower deck edge railings + stair side colliders
  colliders.push({ minX: 150.4, maxX: 150.9, minZ: 85.6, maxZ: 98.2, maxY: 7.5 });
  colliders.push({ minX: 155.1, maxX: 155.6, minZ: 85.6, maxZ: 98.2, maxY: 7.5 });
  colliders.push({ minX: 150.4, maxX: 155.6, minZ: 85.5, maxZ: 86.0, maxY: 7.5 });

  // 3G) Carpathian Hot Tub & Barrel Sauna («Карпатський чан на Трухановом», x: 196, z: -10)
  const spaGroup = new THREE.Group();
  spaGroup.position.set(196, 0, -10);
  const spaDeck = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.14, 6.8)), woodFloorMat);
  spaDeck.position.set(0, 0.07, 0);
  spaDeck.receiveShadow = true;
  // Stone base + cast-iron Carpathian cauldron (чан)
  const chanBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.55, 1.75, 0.55, 14)), darkGraniteMat);
  chanBase.position.set(-1.3, 0.4, 0.4);
  const chanEmber = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 12)), flameOuterMat);
  chanEmber.position.set(-1.3, 0.25, 0.4);
  const chanRim = new THREE.Mesh(track(new THREE.CylinderGeometry(1.65, 1.32, 0.88, 16)), darkIronMat);
  chanRim.position.set(-1.3, 1.05, 0.4);
  const chanWaterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.12,
      metalness: 0.25,
    }),
  );
  const chanWater = new THREE.Mesh(track(new THREE.CylinderGeometry(1.48, 1.48, 0.12, 16)), chanWaterMat);
  chanWater.position.set(-1.3, 1.45, 0.4);
  const chanWoodEdge = new THREE.Mesh(track(new THREE.TorusGeometry(1.58, 0.1, 8, 20)), warmWoodMat);
  chanWoodEdge.rotation.x = Math.PI * 0.5;
  chanWoodEdge.position.set(-1.3, 1.5, 0.4);
  // Barrel Sauna («Баня-бочка») beside the hot tub
  const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(1.45, 1.45, 3.6, 14)), warmWoodMat);
  barrel.rotation.x = Math.PI * 0.5;
  barrel.position.set(1.85, 1.55, -0.4);
  barrel.castShadow = true;
  const barrelWin = new THREE.Mesh(track(new THREE.CircleGeometry(0.45, 12)), warmGlassMat);
  barrelWin.position.set(1.85, 1.68, 1.42);
  const barrelChim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 8)), darkIronMat);
  barrelChim.position.set(1.85, 3.25, -0.8);
  const steamSprites: THREE.Sprite[] = [];
  const steamMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  );
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(steamMat);
    sp.position.set(-1.3 + Math.sin(i * 1.4) * 0.65, 1.8 + i * 0.35, 0.4 + Math.cos(i * 1.7) * 0.55);
    sp.scale.set(1.2, 1.2, 1);
    spaGroup.add(sp);
    steamSprites.push(sp);
  }
  registerLight(195, 2.6, -9.6, 0xffaa55, 6.2, 20, 1.4, 1.8);
  spaGroup.add(spaDeck, chanBase, chanEmber, chanRim, chanWater, chanWoodEdge, barrel, barrelWin, barrelChim);
  trukhanivGroup.add(spaGroup);
  colliders.push({ minX: 193.1, maxX: 196.3, minZ: -11.2, maxZ: -8.0, maxY: 2.5 });
  colliders.push({ minX: 196.4, maxX: 199.3, minZ: -12.3, maxZ: -8.5, maxY: 3.6 });

  // 3H) Trukhaniv Snowman & Ice Sculpture Alley («Алея сніговиків», x: 184, z: 68)
  const snowAlley = new THREE.Group();
  snowAlley.position.set(184, 0, 68);
  const carrotMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 }));
  [-4.0, 0, 4.0].forEach((sx, idx) => {
    const b1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.62, 10, 10)), snowMat);
    b1.position.set(sx, 0.55, 0);
    const b2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.44, 10, 10)), snowMat);
    b2.position.set(sx, 1.38, 0);
    const b3 = new THREE.Mesh(track(new THREE.SphereGeometry(0.3, 10, 10)), snowMat);
    b3.position.set(sx, 1.98, 0);
    const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.34, 6)), carrotMat);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(sx, 1.98, 0.38);
    const hatC = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 8)),
      idx === 1 ? ornamentRedMat : darkIronMat,
    );
    hatC.position.set(sx, 2.34, 0);
    const icePod = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.48, 0)), clearGlassMat);
    icePod.position.set(sx, 1.15, -2.5);
    snowAlley.add(b1, b2, b3, nose, hatC, icePod);
  });
  trukhanivGroup.add(snowAlley);
  addStreetBench(184, 71.5, Math.PI, { coat: 0xbe123c, hat: 0xfde047 });

  // 4) Trukhaniv Island Snowy Pine Forest Groves + Park Lamps
  const trTreeCoords: [number, number][] = [];
  for (let x = 152; x <= 220; x += 9.5) {
    for (let z = -50; z <= 138; z += 11) {
      // Keep avenues, bike loop, pavilion, gazebo, campfire, piers, workout, tower, hot tub & snowmen clear
      if (Math.abs(z - 5) < 6 && x < 194) continue;
      if (Math.abs(x - 158) < 5.5 || Math.abs(x - 217.5) < 5.5) continue;
      if (Math.abs(z + 34) < 5.5 || Math.abs(z - 116) < 5.5) continue;
      if (x > 170 && x < 192 && z > 2 && z < 24) continue;
      if (x < 157 && z > -33 && z < -8) continue;
      if (x < 156 && z > 20 && z < 47) continue;
      if (x < 158 && z > 82 && z < 102) continue; // Lookout tower & stairs
      if (x > 189 && x < 203 && z > -17 && z < -3) continue; // Carpathian hot tub & sauna
      if (x > 177 && x < 191 && z > 61 && z < 75) continue; // Snowman alley
      if (x > 159 && x < 172 && z > 49 && z < 63) continue;
      if (x > 164 && x < 199 && z > 22 && z < 46) continue; // Husky park & Mangal
      if (x > 172 && x < 190 && z > 80 && z < 92) continue; // Deer & squirrel glade
      if (x > 166 && x < 196 && z > -24 && z < -2) continue; // Snow maze
      if (x > 182 && x < 218 && z > 82 && z < 110) continue; // Ski jump hill
      if (x > 171 && x < 203 && z > 119 && z < 129) continue; // Rope canopy walk
      if (x > 149 && x < 157 && z > 12 && z < 88) continue; // Zipline corridor
      trTreeCoords.push([x + Math.sin(z) * 1.4, z + Math.cos(x) * 1.4]);
    }
  }
  const trInstTrunk = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(0.16, 0.25, 2.0, 6)), trunkMat, trTreeCoords.length);
  const trInstCone = new THREE.InstancedMesh(track(new THREE.ConeGeometry(1.5, 4.2, 8)), pineGreenMat, trTreeCoords.length);
  const trInstSnow = new THREE.InstancedMesh(track(new THREE.ConeGeometry(1.4, 1.8, 8)), snowMat, trTreeCoords.length);
  const trDummy = new THREE.Object3D();
  trTreeCoords.forEach(([tx, tz], idx) => {
    const sc = 0.85 + (idx % 5) * 0.08;
    trDummy.position.set(tx, 1.0 * sc, tz);
    trDummy.scale.setScalar(sc);
    trDummy.updateMatrix();
    trInstTrunk.setMatrixAt(idx, trDummy.matrix);
    trDummy.position.set(tx, 3.4 * sc, tz);
    trDummy.updateMatrix();
    trInstCone.setMatrixAt(idx, trDummy.matrix);
    trDummy.position.set(tx, 4.5 * sc, tz);
    trDummy.updateMatrix();
    trInstSnow.setMatrixAt(idx, trDummy.matrix);
  });
  [trInstTrunk, trInstCone, trInstSnow].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    trukhanivGroup.add(m);
  });

  // Trukhaniv Island Park Lamps
  [
    [155, 1.5],
    [172, 1.5],
    [155, 42],
    [155, 88],
    [212, -16],
    [212, 42],
    [212, 92],
  ].forEach(([lx, lz]) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.13, 4.4, 8)), darkIronMat);
    post.position.set(lx, 2.2, lz);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.25, 8, 8)), lampBulbMat);
    bulb.position.set(lx, 4.55, lz);
    registerLight(lx, 4.3, lz, 0xffca7a, 4.5, 22, 1.6, 0.7);
    trukhanivGroup.add(post, bulb);
  });
  root.add(trukhanivGroup);

  // Additional North & West Podil Blocks around Yaroslavska & Shchekavytska
  buildPodilHouse(-14.5, 297, 9.5, 13.8, 12, 2, 'both');
  buildPodilHouse(13.5, 297, 14.5, 14.2, 12, 0, 'both');
  buildPodilHouse(-37, 297, 9.5, 13.0, 12, 3, 'both');
  buildPodilHouse(-58.5, 266, 9.5, 13.6, 18, 0, 'east');
  buildPodilHouse(-58.5, 297, 9.5, 14.4, 12, 1, 'east');
  buildPodilHouse(-79, 266, 9.5, 13.2, 18, 3, 'east');

  // ==========================================================
  // 9. STREET SIGNS & FESTIVE STRING LIGHTS
  // ==========================================================
  const makeSignPole = (
    sx: number,
    sz: number,
    tex: THREE.CanvasTexture,
    rotY = 0,
  ) => {
    const sMat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.48,
        roughness: 0.4,
      }),
    );
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.11, 3.8, 8)), darkIronMat);
    post.position.set(sx, 1.9, sz);
    const board = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.72, 0.12)), sMat);
    board.position.set(sx, 3.55, sz);
    board.rotation.y = rotY;
    root.add(post, board);
  };

  makeSignPole(-7.6, 25, textures.streetSign, 0);
  makeSignPole(4.4, 83.2, textures.andriivskaSign, 0);
  makeSignPole(22.2, 92.6, textures.andriivskaSign, Math.PI * 0.5);

  [-136, -124, -92, -74, -58, 30, 42, 66, 78, 98, 136, 172, 218, 256, 276].forEach((sz) => {
    const wire = new THREE.Mesh(track(new THREE.BoxGeometry(19, 0.05, 0.05)), darkIronMat);
    wire.position.set(-2, 6.8, sz);
    root.add(wire);
    for (let bx = -9; bx <= 5; bx += 2) {
      const bulb = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.14, 8, 8)),
        Math.abs(bx) % 4 === 1 ? ornamentRedMat : Math.abs(bx) % 4 === 3 ? ornamentCyanMat : lampBulbMat,
      );
      bulb.position.set(bx, 6.65 - Math.cos((bx + 2) * 0.15) * 0.25, sz);
      root.add(bulb);
    }
  });

  // ==========================================================
  // 10. ST. MICHAEL'S BELL TOWER & UPPER OBSERVATION BALUSTRADE
  // ==========================================================
  const upperGroup = new THREE.Group();
  upperGroup.position.set(0, 26, 0);

  const skyBlueMat = track(
    new THREE.MeshStandardMaterial({ map: textures.baroqueBluePlaster, color: 0xffffff, roughness: 0.65, metalness: 0.08 }),
  );
  const bellBase = new THREE.Mesh(track(new THREE.BoxGeometry(8, 14, 8)), skyBlueMat);
  bellBase.position.set(-96, 7, -4);
  bellBase.castShadow = true;
  bellBase.receiveShadow = true;

  const bellTrim = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.8, 8.4)), churchWhite);
  bellTrim.position.set(-96, 14, -4);

  const bellTier2 = new THREE.Mesh(track(new THREE.CylinderGeometry(2.8, 3.1, 6.5, 12)), skyBlueMat);
  bellTier2.position.set(-96, 17.5, -4);
  const bellDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.0, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72)),
    goldMat,
  );
  bellDome.position.set(-96, 21.3, -4);
  const bellSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.4, 3.2, 8)), goldMat);
  bellSpire.position.set(-96, 24.4, -4);
  upperGroup.add(bellBase, bellTrim, bellTier2, bellDome, bellSpire);

  // Upper Kyiv Historic Quarter Mansions flanking St. Michael's Cathedral & Volodymyrska Plateau (y = 26)
  [
    { x: -84, z: 12.5, w: 8.5, h: 11.5, d: 9.0, c: 2 },
    { x: -124, z: 11.0, w: 9.5, h: 12.5, d: 10.5, c: 0 },
  ].forEach((m) => {
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(m.w, m.h, m.d)), facadeMats[m.c]);
    body.position.set(m.x, m.h / 2, m.z);
    body.castShadow = true;
    const mRoof = new THREE.Mesh(track(new THREE.BoxGeometry(m.w + 0.4, 1.3, m.d + 0.4)), roofDarkMat);
    mRoof.position.set(m.x, m.h + 0.65, m.z);
    const mSnow = new THREE.Mesh(track(new THREE.BoxGeometry(m.w + 0.5, 0.25, m.d + 0.5)), snowMat);
    mSnow.position.set(m.x, m.h + 1.4, m.z);
    upperGroup.add(body, mRoof, mSnow);
    colliders.push({
      minX: m.x - m.w / 2,
      maxX: m.x + m.w / 2,
      minZ: m.z - m.d / 2,
      maxZ: m.z + m.d / 2,
      minY: 25.0,
      maxY: 26 + m.h + 2,
    });
  });

  const railBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.1, 7.5)), darkIronMat);
  railBar.position.set(-72.2, 1.05, -17.75);
  upperGroup.add(railBar);
  for (let rz = -21; rz <= -14; rz += 2.3) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.1, 0.16)), darkIronMat);
    post.position.set(-72.2, 0.55, rz);
    upperGroup.add(post);
  }

  const railBarSouth = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.1, 17)), darkIronMat);
  railBarSouth.position.set(-72.2, 1.05, 8.5);
  upperGroup.add(railBarSouth);
  for (let rz = 1; rz <= 16; rz += 2.5) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.1, 0.16)), darkIronMat);
    post.position.set(-72.2, 0.55, rz);
    upperGroup.add(post);
  }

  // ==========================================================
  // 10B. PANORAMIC GLASS BRIDGE («Скляний міст», x: -74.5, z: -21.5..-62.5, y: 26)
  //      & KHRESHCHATYI PARK TERRACE + ARCH OF FREEDOM («Арка Свободи»)
  // ==========================================================
  const glassBridgeDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.24, 42.2)), clearGlassMat);
  glassBridgeDeck.position.set(-74.5, -0.1, -42.5);
  upperGroup.add(glassBridgeDeck);

  // Sleek white-steel bridge deck side beams & slender architectural piers descending to the hillside ravine
  const glassBridgeSteelMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xf1f5f9, roughness: 0.35, metalness: 0.55 }),
  );
  [-77.3, -71.7].forEach((gx) => {
    const gDeckGirder = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.52, 42.2)), glassBridgeSteelMat);
    gDeckGirder.position.set(gx, -0.25, -42.5);
    const gSideRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.1, 42.2)), clearGlassMat);
    gSideRail.position.set(gx, 0.55, -42.5);
    const gTopBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.1, 42.2)), darkIronMat);
    gTopBeam.position.set(gx, 1.12, -42.5);
    upperGroup.add(gDeckGirder, gSideRail, gTopBeam);
  });
  [-27, -37, -47, -57].forEach((pz) => {
    const pierHeight = 19.0;
    [-1.8, 1.8].forEach((ox) => {
      const col = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.28, 0.42, pierHeight, 10)),
        glassBridgeSteelMat,
      );
      col.position.set(-74.5 + ox, -0.4 - pierHeight * 0.5, pz);
      col.rotation.z = ox > 0 ? -0.07 : 0.07;
      upperGroup.add(col);
    });
    const capBeam = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.45, 0.7)), glassBridgeSteelMat);
    capBeam.position.set(-74.5, -0.45, pz);
    upperGroup.add(capBeam);
  });
  [-28, -42, -56].forEach((az) => {
    const gArch = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.1, 0.14, 8, 20, Math.PI)),
      fairCyanRibbonMat,
    );
    gArch.position.set(-74.5, 0.9, az);
    upperGroup.add(gArch);
  });
  const archPortalSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.archSign,
      emissiveMap: textures.archSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const gPortalSign = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.95, 0.2)), archPortalSignMat);
  gPortalSign.position.set(-74.5, 4.15, -22.0);
  upperGroup.add(gPortalSign);
  registerLight(-74.5, 29.0, -42, 0x7dd3fc, 5.5, 24, 1.4, 1.5);

  // Giant Titanium Arch of Freedom («Арка Свободи») & Enriched Khreshchatyi Park Plaza at (-89, 26, -86)
  const silverArchMat = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0xf1f5f9, roughness: 0.18, metalness: 0.92 }),
  );
  const freedomArch = new THREE.Mesh(
    track(new THREE.TorusGeometry(17.5, 1.15, 14, 40, Math.PI)),
    silverArchMat,
  );
  freedomArch.position.set(-89, 0, -86);
  freedomArch.rotation.y = Math.PI * 0.22;
  freedomArch.castShadow = true;

  const freedomLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.85,
      roughness: 0.2,
    }),
  );
  const freedomLedArc = new THREE.Mesh(
    track(new THREE.TorusGeometry(16.25, 0.22, 10, 44, Math.PI)),
    freedomLedMat,
  );
  freedomLedArc.position.set(-89, 0, -86);
  freedomLedArc.rotation.y = Math.PI * 0.22;

  const freedomPlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(7.2, 8.0, 0.55, 24)), creamStoneMat);
  freedomPlinth.position.set(-89, 0.28, -86);
  const freedomUpperRing = new THREE.Mesh(track(new THREE.CylinderGeometry(4.4, 4.9, 0.4, 24)), marbleFloorMat);
  freedomUpperRing.position.set(-89, 0.72, -86);
  const freedomStele = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 2.3, 1.1)), darkGraniteMat);
  freedomStele.position.set(-89, 1.85, -86);
  freedomStele.rotation.y = Math.PI * 0.22;
  const freedomTrident = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.65, 0)), goldMat);
  freedomTrident.scale.set(0.85, 1.35, 0.35);
  freedomTrident.position.set(-89, 3.45, -86);
  freedomTrident.rotation.y = Math.PI * 0.22;
  const freedomBanner = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.65, 0.14)), archPortalSignMat);
  freedomBanner.position.set(-89, 2.0, -86);
  freedomBanner.rotation.y = Math.PI * 0.22;
  freedomBanner.translateZ(0.6);
  upperGroup.add(freedomArch, freedomLedArc, freedomPlinth, freedomUpperRing, freedomStele, freedomTrident, freedomBanner);
  colliders.push({ minX: -90.6, maxX: -87.4, minZ: -87.6, maxZ: -84.4, minY: 25, maxY: 32 });
  registerLight(-89, 34, -86, 0xfff3d6, 6.2, 28, 1.3, 1.8);

  // Scenic Dnieper Overlook Terrace Balustrade, Binoculars & Bench at North-East Rim (x: -82.5, z: -104.2)
  [-3.8, -1.9, 0, 1.9, 3.8].forEach((ox) => {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.05, 0.2)), darkIronMat);
    post.position.set(-83.5 + ox * 0.92, 0.52, -104.2 + ox * 0.32);
    upperGroup.add(post);
  });
  const archBalRail = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.1, 0.16)), darkIronMat);
  archBalRail.position.set(-83.5, 1.02, -104.2);
  archBalRail.rotation.y = -0.34;
  upperGroup.add(archBalRail);

  const archBinoPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 1.25, 8)), goldMat);
  archBinoPost.position.set(-82.5, 0.62, -104.2);
  const archBinoHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.18, 0.48)), darkIronMat);
  archBinoHead.position.set(-82.5, 1.3, -104.2);
  archBinoHead.rotation.y = -Math.PI * 0.2;
  upperGroup.add(archBinoPost, archBinoHead);

  // Wooden Scenic Bench overlooking the Dnieper
  const archBenchGrp = new THREE.Group();
  archBenchGrp.position.set(-86.2, 0, -103.5);
  archBenchGrp.rotation.y = Math.PI * 0.85;
  const abSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.1, 0.56)), warmWoodMat);
  abSeat.position.set(0, 0.48, 0);
  const abBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.48, 0.08)), warmWoodMat);
  abBack.position.set(0, 0.8, -0.24);
  abBack.rotation.x = -0.15;
  [-0.9, 0.9].forEach((lx) => {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.48, 0.52)), darkIronMat);
    leg.position.set(lx, 0.24, 0);
    archBenchGrp.add(leg);
  });
  archBenchGrp.add(abSeat, abBack);
  upperGroup.add(archBenchGrp);
  benchSpots.push({ x: -86.2, y: 26, z: -103.5, yaw: Math.PI * 0.85 });

  // Cozy Panoramic Kiosk «Кав'ярня біля Арки» at (-103.5, 26, -81.0)
  const archKiosk = new THREE.Group();
  archKiosk.position.set(-103.5, 0, -81.0);
  archKiosk.rotation.y = Math.PI * 0.42;
  const akBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 2.8, 2.8)), warmWoodMat);
  akBody.position.set(0, 1.4, 0);
  akBody.castShadow = true;
  const akCounter = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.95, 0.75)), creamStoneMat);
  akCounter.position.set(0, 0.5, 1.65);
  const akRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.1, 1.4, 4)), roofDarkMat);
  akRoof.rotation.y = Math.PI * 0.25;
  akRoof.position.set(0, 3.5, 0);
  const akSnow = new THREE.Mesh(track(new THREE.ConeGeometry(3.16, 0.5, 4)), snowMat);
  akSnow.rotation.y = Math.PI * 0.25;
  akSnow.position.set(0, 3.92, 0);
  addFestiveGarland(archKiosk, 0, 2.7, 1.45, 3.6, 0);
  addShopPropsOnShelf(archKiosk, 0, 1.06, 1.65, 4, false);
  const akBarista = createNpcPerson({ coatColor: 0x1e3a5f, apronColor: 0xfde047, hatColor: 0x991b1b, yaw: 0 });
  akBarista.group.position.set(0, 0.08, 1.0);
  disposables.push(akBarista);
  archKiosk.add(akBody, akCounter, akRoof, akSnow, akBarista.group);
  upperGroup.add(archKiosk);
  colliders.push({ minX: -105.6, maxX: -101.4, minZ: -83.1, maxZ: -78.9, minY: 25, maxY: 32 });
  registerLight(-102.0, 29.0, -81.0, 0xffd280, 4.5, 18, 1.4, 1.1);

  const archSteamSprites: THREE.Sprite[] = [];
  const archSteamMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(archSteamMat);
    sp.position.set(-102.2 + (i - 1) * 0.16, 3.6, -81.0);
    sp.scale.set(0.8, 0.8, 1);
    upperGroup.add(sp);
    archSteamSprites.push(sp);
  }

  shopZones.push({
    x: -100.5,
    y: 26,
    z: -81.2,
    radius: 4.0,
    info: {
      shopId: 'arch_panorama_cafe',
      title: 'Кав’ярня біля Арки Свободи',
      cashierName: 'Бариста Оленка',
      items: [
        { id: 'arch_cocoa', name: 'Бельгійський гарячий шоколад', price: 75, hpRestore: 30, kind: 'drink' },
        { id: 'arch_mulled', name: 'Карпатський вишневий глінтвейн', price: 90, hpRestore: 35, kind: 'drink' },
        { id: 'arch_cake', name: 'Київський горіховий торт', price: 95, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // Illuminated Romantic Heart Photo Frame & Grounded Spruce Planters on Arch Plaza
  const heartGrp = new THREE.Group();
  heartGrp.position.set(-97.5, 0, -95.0);
  heartGrp.rotation.y = Math.PI * 0.25;
  const hPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.35, 1.1)), creamStoneMat);
  hPedestal.position.set(0, 0.18, 0);
  const hRingL = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.12, 8, 22)), ornamentRedMat);
  hRingL.position.set(-0.45, 2.05, 0);
  const hRingR = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.12, 8, 22)), ornamentGoldMat);
  hRingR.position.set(0.45, 2.05, 0);
  heartGrp.add(hPedestal, hRingL, hRingR);
  upperGroup.add(heartGrp);

  [
    [-100.5, -73.5],
    [-75.5, -94.0],
    [-93.0, -104.0],
    [-105.5, -90.5],
  ].forEach(([px, pz]) => {
    const tub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.8, 0.65, 10)), darkGraniteMat);
    tub.position.set(px, 0.32, pz);
    const pTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 1.2, 6)), trunkMat);
    pTrunk.position.set(px, 1.0, pz);
    const pCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 2.4, 8)), pineGreenMat);
    pCone.position.set(px, 2.4, pz);
    const pSnow = new THREE.Mesh(track(new THREE.ConeGeometry(0.86, 1.0, 8)), snowMat);
    pSnow.position.set(px, 3.15, pz);
    upperGroup.add(tub, pTrunk, pCone, pSnow);
  });

  // Two Strolling Visitors admiring the illuminated Arch of Freedom
  const archVisitors = [
    {
      npc: createNpcPerson({ coatColor: 0x9f1239, hatColor: 0xfef3c7 }),
      angle: 0.4,
      speed: 0.24,
      radius: 10.8,
    },
    {
      npc: createNpcPerson({ coatColor: 0x1e3a8a, hatColor: 0xe2e8f0 }),
      angle: 3.2,
      speed: -0.2,
      radius: 12.6,
    },
  ];
  archVisitors.forEach((v) => {
    disposables.push(v.npc);
    upperGroup.add(v.npc.group);
  });

  root.add(upperGroup);
  colliders.push({ minX: -100.5, maxX: -91.5, minZ: -8.5, maxZ: 0.5, minY: 24, maxY: 45 });

  // ==========================================================
  // 11. VINTAGE KYIV STREETLAMPS WITH GLOW HALO & NEW YEAR STAR
  // ==========================================================
  const lampPositions: [number, number, number, boolean][] = [
    [32.5, 0, -125, false],
    [32.5, 0, -80, true],
    [32.5, 0, -45, true],
    [32.5, 0, -22, true],
    [32.5, 0, 14, true],
    [32.5, 0, 62, true],
    [32.5, 0, 88, true],
    [32.5, 0, 130, false],
    [32.5, 0, 170, true],
    [32.5, 0, 210, true],
    [32.5, 0, 260, true],
    [32.5, 0, 295, false],
    [-7.5, 0, -125, false],
    [-7.5, 0, -80, true],
    [-7.5, 0, -45, true],
    [-7.5, 0, 10, true],
    [-7.5, 0, 56, true],
    [-7.5, 0, 82, true],
    [-7.5, 0, 132, false],
    [-7.5, 0, 168, true],
    [-7.5, 0, 206, true],
    [-7.5, 0, 258, true],
    [-7.5, 0, 295, false],
    [-31.2, 0, 84, false],
    [-31.2, 0, 140, false],
    [-31.2, 0, 198, true],
    [-31.2, 0, 260, false],
    [-73.5, 26, -18, true],
    [-73.5, 26, 6, true],
    [-76.5, 26, -72, true],
    [-102.0, 26, -98, false],
  ];

  const lampPostGeo = track(new THREE.CylinderGeometry(0.08, 0.14, 4.6, 8));
  const lampGlobeGeo = track(new THREE.SphereGeometry(0.28, 10, 10));
  const lampStarGeo = track(new THREE.OctahedronGeometry(0.22, 0));

  lampPositions.forEach(([lx, ly, lz, addLight], idx) => {
    const post = new THREE.Mesh(lampPostGeo, darkIronMat);
    post.position.set(lx, ly + 2.3, lz);

    const globe = new THREE.Mesh(lampGlobeGeo, lampBulbMat);
    globe.position.set(lx, ly + 4.75, lz);

    const halo = new THREE.Sprite(haloMat);
    halo.position.set(lx, ly + 4.75, lz);
    halo.scale.set(2.4, 2.4, 1);

    root.add(post, globe, halo);

    if (idx % 2 === 0 && ly === 0) {
      const star = new THREE.Mesh(lampStarGeo, treeGarlandMat);
      star.position.set(lx, ly + 3.85, lz);
      root.add(star);
    }

    if (addLight) {
      registerLight(lx, ly + 4.5, lz, 0xffca7a, 4.5, 22, 1.7, 0.7);
    }
  });

  // ==========================================================
  // 12. SNOWY PODIL BOULEVARD TREES & VOLODYMYRSKA HILL PINES
  // ==========================================================
  const blvdTreeCoords: [number, number][] = [
    [-7.8, -66],
    [-7.8, -98],
    [-7.8, -132],
    [4.4, -66],
    [4.4, -104],
    [4.4, -132],
    [22.0, -56],
    [22.0, -96],
    [4.4, 38],
    [4.4, 72],
    [4.4, 142],
    [4.4, 178],
    [-8.4, 72],
    [-8.4, 106],
    [-8.4, 142],
    [-8.4, 178],
    [4.4, 212],
    [-8.4, 212],
  ];
  blvdTreeCoords.forEach(([tx, tz]) => {
    const tTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.18, 1.5, 6)), trunkMat);
    tTrunk.position.set(tx, 0.75, tz);
    const tCone = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 3.2, 8)), pineGreenMat);
    tCone.position.set(tx, 2.7, tz);
    tCone.castShadow = true;
    const tSnow = new THREE.Mesh(track(new THREE.ConeGeometry(1.02, 1.4, 8)), snowMat);
    tSnow.position.set(tx, 3.55, tz);
    root.add(tTrunk, tCone, tSnow);
  });

  const treeCoords: [number, number, number][] = [];
  for (let x = -68; x <= -22; x += 6.8) {
    for (let z = -34; z <= 36; z += 7.2) {
      if (z > -9.5 && z < 1.5) continue;
      if (z >= -17.5 && z <= -10.5) continue;
      const jx = x + Math.sin(x * 1.7 + z) * 1.8;
      const jz = z + Math.cos(z * 1.3 + x) * 1.8;
      if (jz >= -17.5 && jz <= -10.5) continue;
      const ty = getVisualHillHeightAt(jx, jz);
      if (ty < 0.2) continue;
      treeCoords.push([jx, jz, ty]);
    }
  }
  // Snowy Khreshchatyi Hillside Park Pines framing the Glass Bridge & Arch slope (strictly grounded via getVisualHillHeightAt)
  for (let x = -72; x <= -39; x += 6.8) {
    for (let z = -134; z <= -34; z += 7.8) {
      const wx = x + Math.sin(z * 1.1) * 1.6;
      const wz = z + Math.cos(x * 1.4) * 1.6;
      if (wx > -79.5 && wx < -69.5 && wz > -64 && wz < -21) continue;
      if (wx > -80.5 && wx < -68.5 && wz > -78 && wz < -61) continue;
      const distArch = Math.hypot((wx + 89.0) / 29.0, (wz + 86.0) / 29.0);
      if (distArch < 0.96) continue;
      const ty = getVisualHillHeightAt(wx, wz);
      if (ty < 0.25) continue;
      treeCoords.push([wx, wz, ty]);
    }
  }

  const instCount = treeCoords.length;
  const instTrunkGeo = track(new THREE.CylinderGeometry(0.18, 0.3, 2.8, 6));
  const instConeGeo = track(new THREE.ConeGeometry(1.65, 4.6, 8));
  const instSnowConeGeo = track(new THREE.ConeGeometry(1.52, 2.0, 8));

  const instTrunks = new THREE.InstancedMesh(instTrunkGeo, trunkMat, instCount);
  const instCones = new THREE.InstancedMesh(instConeGeo, pineGreenMat, instCount);
  const instSnowCones = new THREE.InstancedMesh(instSnowConeGeo, snowMat, instCount);

  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz, ty], i) => {
    const scale = 0.85 + ((i * 19) % 10) * 0.04;

    dummy.position.set(tx, ty + 0.55 * scale, tz);
    dummy.scale.setScalar(scale);
    dummy.rotation.y = i * 0.8;
    dummy.updateMatrix();
    instTrunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 2.8 * scale, tz);
    dummy.updateMatrix();
    instCones.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 4.05 * scale, tz);
    dummy.updateMatrix();
    instSnowCones.setMatrixAt(i, dummy.matrix);
  });

  [instTrunks, instCones, instSnowCones].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
  });

  const sharedMats: SharedArchitectureMats = {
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
  };

  const maidanAndAndriivskyi = buildMaidanAndAndriivskyi(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const extras = buildInteractiveExtras(
    scene,
    textures,
    sharedMats,
    benchSpots,
    shipVesselGroup,
  );

  const ext = buildKyivExtensions(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const grand = buildKyivGrandExpansion(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const aerial = buildKyivAerialAndNewDistricts(
    scene,
    textures,
    colliders,
    shopZones,
    sharedMats,
    registerLight,
  );

  const outskirts = buildOutskirtsJk(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const ziplineAndSki = buildKyivZiplineAndSki(
    scene,
    colliders,
    sharedMats,
    registerLight,
    textures,
  );

  const aviation = buildKyivAviationAndTower(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const newPlacesGroup = new THREE.Group();
  newPlacesGroup.name = 'KyivNewPlaces';
  markDynamic(newPlacesGroup);
  root.add(newPlacesGroup);

  const newPlaces = buildKyivNewPlaces({
    root: newPlacesGroup,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight: (x, y, z, color, intensity, distance, decay) => {
      registerLight(x, y, z, color, intensity, distance, decay);
    },
    mats: {
      snowMat: sharedMats.snowMat,
      graniteMat: track(new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.78, metalness: 0.1 })),
      plazaMat: sharedMats.marbleFloorMat,
      darkIronMat: sharedMats.darkIronMat,
      goldMat: sharedMats.goldMat,
      warmWoodMat: sharedMats.warmWoodMat,
      marbleFloorMat: sharedMats.marbleFloorMat,
      pineGreenMat: sharedMats.pineGreenMat,
      trunkMat: sharedMats.trunkMat,
      brickMat: track(
        new THREE.MeshStandardMaterial({
          map: textures.terracottaBrick,
          color: 0xf5e8dc,
          roughness: 0.85,
        }),
      ),
      warmGlassMat: sharedMats.warmGlassMat,
      clearGlassMat: sharedMats.clearGlassMat,
      lampBulbMat: sharedMats.lampBulbMat,
    },
  });

  const rainbowJk = buildRainbowJkAndVasylkivska(
    scene,
    textures,
    colliders,
    shopZones,
    benchSpots,
    sharedMats,
    registerLight,
  );

  const metroNetwork = buildMetroNetwork(scene, sharedMats, textures);

  markDynamic(
    shipVesselGroup,
    snowballMesh,
    raceCheckpointRing,
    orb1,
    orb2,
    orb3,
    elevatorCabinGroup,
    elevatorDoor,
    wheelRimPivot,
    freedomTrident,
    ...tirTargets.map((t) => t.mesh),
    ...rinkSkaters.map((s) => s.npc.group),
    ...archVisitors.map((v) => v.npc.group),
    ...rideableSwings.map((sw) => sw.pivot),
    ...swingPivots,
    ...fishermenRods.map((fr) => fr.rodPivot),
    ...fishermenRods.map((fr) => fr.bobber),
    ...flameCones,
  );
  scene.add(root);

  const wheelBoardingPos = new THREE.Vector3(-14.5, 0, 220.4);
  const _tmpWorld = new THREE.Vector3();
  const _elevatorWorld = new THREE.Vector3(8.1, 0, 111.5);
  const _archLedColor = new THREE.Color();
  let metroAnimTime = 0;
  let lastLightUpdateX = Infinity;
  let lastLightUpdateY = Infinity;
  let lastLightUpdateZ = Infinity;
  let lastLightIsDay: boolean | null = null;

  return {
    colliders,
    lampBulbs,
    treeGarlandMat,
    wheelBoardingPos,
    getLowestGondolaIndex: () => {
      let bestIdx = 0;
      let minY = Infinity;
      for (let i = 0; i < gondolaPivots.length; i++) {
        gondolaPivots[i].getWorldPosition(_tmpWorld);
        if (_tmpWorld.y < minY) {
          minY = _tmpWorld.y;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    getGondolaRiderPosition: (index: number, out: THREE.Vector3) => {
      const pivot = gondolaPivots[index % gondolaPivots.length];
      pivot.getWorldPosition(out);
      out.y -= 1.3;
    },
    getNearbyShop: (pos: THREE.Vector3) => {
      for (let i = 0; i < shopZones.length; i++) {
        const s = shopZones[i];
        if (Math.abs(pos.y - s.y) > 2.2) continue;
        const d = Math.hypot(pos.x - s.x, pos.z - s.z);
        if (d <= s.radius) return s.info;
      }
      return null;
    },
    getNearMetroTrain: (pos: THREE.Vector3) => {
      if (grand.isNearHydroparkMetroTrain(pos)) return 'hydropark';
      if (grand.isNearDniproMetroTrain(pos)) return 'dnipro';
      if (grand.isNearKontraktovaMetroTrain(pos)) return 'kontraktova';
      if (grand.isNearPoshtovaMetroTrain(pos)) return 'poshtova';
      if (grand.isNearMaidanMetroTrain(pos)) return 'maidan';
      if (grand.isNearKhreshchatykMetroTrain(pos)) return 'khreshchatyk';
      if (grand.isNearArsenalnaMetroTrain(pos)) return 'arsenalna';
      if (grand.isNearOlimpiyskaMetroTrain(pos)) return 'olimpiyska';
      if (ext.isNearUniversytetMetroTrain(pos)) return 'universytet';
      if (aerial.isNearVdngMetroTrain(pos)) return 'vdng';
      if (aerial.isNearVokzalnaMetroTrain(pos)) return 'vokzalna';
      if (aerial.isNearZooMetroTrain(pos)) return 'zoo';
      if (aviation.isNearZhulianyMetroTrain(pos)) return 'zhuliany';
      if (aviation.isNearBoryspilMetroTrain(pos)) return 'boryspil';
      if (rainbowJk.isNearVasylkivskaTrain(pos)) return 'vasylkivska';
      return newPlaces.getNearMetroStation(pos);
    },
    setMetroTrainOffset: (station: MetroStationId | null, offsetX: number) => {
      grand.setHydroparkTrainOffset(station === 'hydropark' ? offsetX : 0);
      grand.setDniproTrainOffset(station === 'dnipro' ? offsetX : 0);
      grand.setKontraktovaTrainOffset(station === 'kontraktova' ? offsetX : 0);
      grand.setPoshtovaTrainOffset(station === 'poshtova' ? offsetX : 0);
      grand.setMaidanTrainOffset(station === 'maidan' ? offsetX : 0);
      grand.setKhreshchatykTrainOffset(station === 'khreshchatyk' ? offsetX : 0);
      grand.setArsenalnaTrainOffset(station === 'arsenalna' ? offsetX : 0);
      grand.setOlimpiyskaTrainOffset(station === 'olimpiyska' ? offsetX : 0);
      ext.setUniversytetTrainOffset(station === 'universytet' ? offsetX : 0);
      aerial.setVdngTrainOffset(station === 'vdng' ? offsetX : 0);
      aerial.setVokzalnaTrainOffset(station === 'vokzalna' ? offsetX : 0);
      aerial.setZooTrainOffset(station === 'zoo' ? offsetX : 0);
      aviation.setZhulianyTrainOffset(station === 'zhuliany' ? offsetX : 0);
      aviation.setBoryspilTrainOffset(station === 'boryspil' ? offsetX : 0);
      rainbowJk.setVasylkivskaTrainOffset(station === 'vasylkivska' ? offsetX : 0);
      (['obolon', 'tarasa_shevchenka', 'teatralna', 'lypky', 'bessarabska', 'vydubychi', 'ipodrom', 'osokorky', 'vyshgorod', 'troieshchyna', 'art_zavod', 'demiivska'] as MetroStationId[]).forEach((st) => {
        newPlaces.setStationTrainOffset(st, station === st ? offsetX : 0);
      });
    },
    setMetroRideVisuals: (
      riding: boolean,
      progress: number,
      fromStation: MetroStationId | null,
      toStation: MetroStationId | null,
      outRidePos: THREE.Vector3,
      outRideForward: THREE.Vector3,
    ) => {
      grand.setBridgeMetroCar(false, 96);
      metroNetwork.setRideState(riding, fromStation, toStation, progress, outRidePos, outRideForward);
    },
    isNearBankElevator: (pos: THREE.Vector3) => {
      const dist = Math.hypot(pos.x - 8.1, pos.z - 111.5);
      if (dist > 4.2) return false;
      return pos.y < 1.5 || Math.abs(pos.y - 4.6) < 1.8 || pos.y > 25.0;
    },
    setElevatorHeight: (y: number, doorsClosed: boolean) => {
      elevatorCabinGroup.position.y = y;
      elevatorDoor.position.x = doorsClosed ? 0 : 1.9;
      elevatorDoor.visible = doorsClosed;
      ecLampNode.y = y + 2.45;
      lastLightUpdateY = Infinity;
      _elevatorWorld.set(8.1, y, 111.5);
    },
    getElevatorCabinPos: () => _elevatorWorld,
    isNearGasStation: (pos: THREE.Vector3) => {
      return pos.y < 3 && Math.hypot(pos.x - 8.4, pos.z - 136) < 6.8;
    },
    isInsideIceRink: (pos: THREE.Vector3) => {
      return (pos.y < 1.5 && pos.x > -20.2 && pos.x < -8.8 && pos.z > 255.2 && pos.z < 276.8) || aerial.isNearVdngIceRink(pos);
    },
    isNearCinemaScreen: (pos: THREE.Vector3) => {
      return pos.y < 3 && pos.x > -42.4 && pos.x < -36.0 && pos.z > 256.5 && pos.z < 275.5;
    },
    setCinemaFrame: (frameIdx: number) => {
      const tex = textures.cinemaFrames[frameIdx % textures.cinemaFrames.length];
      if (cinemaScreenMat.map !== tex) {
        cinemaScreenMat.map = tex;
        cinemaScreenMat.emissiveMap = tex;
        cinemaScreenMat.needsUpdate = true;
      }
    },
    isNearFishingSpot: (pos: THREE.Vector3) => {
      if (pos.y > 1.5 || pos.y < -1.2) return false;
      const nearNorthPier = pos.x >= 137.5 && pos.x <= 149.8 && pos.z >= 38.2 && pos.z <= 45.8;
      const nearSouthPier = pos.x >= 137.5 && pos.x <= 149.8 && pos.z >= -31.8 && pos.z <= -24.2;
      return nearNorthPier || nearSouthPier;
    },
    isNearBikeRack: (pos: THREE.Vector3) => {
      return pos.y < 1.5 && Math.hypot(pos.x - 173.5, pos.z - 8.2) < 4.5;
    },
    isNearCampfire: (pos: THREE.Vector3) => {
      return pos.y < 1.5 && Math.hypot(pos.x - 153.5, pos.z + 14) < 5.0;
    },
    isNearWorkout: (pos: THREE.Vector3) => {
      return pos.y < 1.5 && Math.hypot(pos.x - 165.0, pos.z - 56.0) < 6.2;
    },
    getNearestSwingIndex: (pos: THREE.Vector3) => {
      if (pos.y > 2.2) return null;
      for (let i = 0; i < rideableSwings.length; i++) {
        const sw = rideableSwings[i];
        if (Math.hypot(pos.x - sw.worldPos.x, pos.z - sw.worldPos.z) < 3.8) {
          return i;
        }
      }
      return null;
    },
    setActiveSwingIndex: (idx: number | null, pumping = false) => {
      activeSwingIdx = idx;
      activeSwingPump = pumping;
    },
    getSwingRiderSpot: (idx: number, out: THREE.Vector3) => {
      const sw = rideableSwings[idx % rideableSwings.length];
      sw.seatMarker.getWorldPosition(out);
      return sw.riderYaw;
    },
    isNearHotTub: (pos: THREE.Vector3) => {
      return pos.y < 1.6 && Math.hypot(pos.x - 194.7, pos.z + 9.6) < 4.8;
    },
    isNearSnowSlide: (pos: THREE.Vector3) => {
      if (pos.y > 5.5) return false;
      const dTop = Math.hypot(pos.x + 15.8, pos.z + 18.8);
      const dBot = Math.hypot(pos.x + 15.8, pos.z + 40.0);
      return dTop < 4.8 || dBot < 4.8;
    },
    isNearSnowballBooth: (pos: THREE.Vector3) => {
      return pos.y < 1.5 && Math.hypot(pos.x + 7.2, pos.z + 35.0) < 4.4;
    },
    throwSnowball: (origin: THREE.Vector3, yaw: number) => {
      snowballPos.set(origin.x, origin.y + 1.38, origin.z);
      const dirX = -Math.sin(yaw);
      const dirZ = -Math.cos(yaw);
      snowballVel.set(dirX * 22, 1.4, dirZ * 22);
      snowballMesh.position.copy(snowballPos);
      snowballMesh.visible = true;
      snowballLife = 0.75;

      // Check aim alignment toward targets on (-9.3, 1.45, -35 + tz)
      let hitAny = false;
      for (let i = 0; i < tirTargets.length; i++) {
        const tz = -35 + (i - 1) * 1.7;
        const tx = -9.3;
        const dx = tx - origin.x;
        const dz = tz - origin.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 10.5 && dist > 0.4) {
          const dot = (dx * dirX + dz * dirZ) / dist;
          if (dot > 0.72) {
            tirTargets[i].hitTimer = 1.6;
            hitAny = true;
            break;
          }
        }
      }
      return hitAny;
    },
    isNearRaceStart: (pos: THREE.Vector3) => {
      return pos.y < 1.8 && Math.hypot(pos.x - 27.5, pos.z + 64.0) < 6.8;
    },
    setActiveRaceCheckpoint: (idx: number | null) => {
      if (idx === null || idx < 0 || idx >= RACE_GATE_Z.length) {
        raceCheckpointRing.visible = false;
        return;
      }
      raceCheckpointRing.visible = true;
      raceCheckpointRing.position.set(27.5, 0.2, RACE_GATE_Z[idx]);
    },
    isNearMemorialBell: maidanAndAndriivskyi.isNearMemorialBell,
    ringMemorialBell: maidanAndAndriivskyi.ringMemorialBell,
    isNearPlanetarium: (pos: THREE.Vector3) => {
      return pos.y < 2.5 && Math.hypot(pos.x + 37.0, pos.z - 219.0) < 5.6;
    },
    triggerStarShow: () => {
      starShowTimer = 12.0;
    },
    isNearArchBinocular: (pos: THREE.Vector3) => {
      return pos.y >= 22.0 && Math.hypot(pos.x + 82.5, pos.z + 104.2) < 3.4;
    },
    extras,
    ext,
    grand,
    aerial,
    outskirts,
    ziplineAndSki,
    aviation,
    newPlaces,
    rainbowJk,
    updateAnimatedLandmarks: (dt: number, playerPos: THREE.Vector3, isDay: boolean) => {
      metroAnimTime += dt;
      // Arch of Freedom Aurora LED color cycle & plaza steam/visitors when nearby
      _archLedColor.setHSL((metroAnimTime * 0.08) % 1, 0.85, 0.58);
      freedomLedMat.color.copy(_archLedColor);
      freedomLedMat.emissive.copy(_archLedColor);
      if (playerPos.y > 16.0 && Math.hypot(playerPos.x + 89.0, playerPos.z + 86.0) < 75.0) {
        freedomTrident.rotation.y += dt * 0.7;
        for (let i = 0; i < archSteamSprites.length; i++) {
          const cycle = (metroAnimTime * 0.38 + i / archSteamSprites.length) % 1;
          archSteamSprites[i].position.y = 3.6 + cycle * 2.0;
          const sc = 0.75 + cycle * 1.1;
          archSteamSprites[i].scale.set(sc, sc, 1);
        }
        for (let i = 0; i < archVisitors.length; i++) {
          const v = archVisitors[i];
          v.angle += dt * v.speed;
          const vx = -89.0 + Math.cos(v.angle) * v.radius;
          const vz = -86.0 + Math.sin(v.angle) * v.radius;
          const dx = -Math.sin(v.angle) * v.radius * v.speed;
          const dz = Math.cos(v.angle) * v.radius * v.speed;
          v.npc.group.position.set(vx, 0.08, vz);
          v.npc.group.rotation.y = Math.atan2(-dx, -dz);
          v.npc.animateWalk(dt, Math.hypot(dx, dz) * 0.9);
        }
      }
      metroNetwork.update(dt, metroAnimTime);
      maidanAndAndriivskyi.update(dt, metroAnimTime, playerPos);
      extras.update(dt, metroAnimTime, playerPos);
      ext.update(dt, metroAnimTime, playerPos);
      grand.update(dt, metroAnimTime, playerPos);
      aerial.update(dt, metroAnimTime, playerPos);
      outskirts.update(dt, metroAnimTime, playerPos);
      ziplineAndSki.update(dt, metroAnimTime, playerPos);
      aviation.update(dt, metroAnimTime, playerPos);
      newPlaces.update(dt, metroAnimTime);
      rainbowJk.update(dt, metroAnimTime, playerPos);
      if (starShowTimer > 0) {
        starShowTimer = Math.max(0, starShowTimer - dt);
      }
      if (playerPos.z > 140) {
        const speedMul = starShowTimer > 0 ? 3.4 : 1.0;
        orb1.rotation.y += dt * 0.9 * speedMul;
        orb2.rotation.y += dt * 0.62 * speedMul;
        orb3.rotation.y += dt * 0.38 * speedMul;
        const pulse = starShowTimer > 0 ? 0.5 + 0.5 * Math.sin(metroAnimTime * 5.0) : 0;
        planStarMat.emissiveIntensity = 1.5 + pulse * 1.4;
        planSunMat.emissiveIntensity = 1.8 + pulse * 1.2;
        planDomeMat.emissiveIntensity = 0.72 + pulse * 0.45;
      }
      if (snowballLife > 0) {
        snowballLife -= dt;
        snowballVel.y -= 9.5 * dt;
        snowballPos.addScaledVector(snowballVel, dt);
        snowballMesh.position.copy(snowballPos);
        const floorY = groundHeightAt(snowballPos.x, snowballPos.z, snowballPos.y);
        if (snowballLife <= 0 || snowballPos.y < floorY + 0.08) {
          snowballMesh.visible = false;
          snowballLife = 0;
        }
      }
      if (Math.hypot(playerPos.x + 9.3, playerPos.z + 35.0) < 75) {
        for (let i = 0; i < tirTargets.length; i++) {
          const tt = tirTargets[i];
          if (tt.hitTimer > 0) {
            tt.hitTimer = Math.max(0, tt.hitTimer - dt);
            tt.mesh.rotation.z = Math.PI * 0.48;
            tt.mesh.scale.setScalar(0.55);
          } else {
            tt.mesh.rotation.z = 0;
            tt.mesh.rotation.y += dt * 1.4;
            tt.mesh.scale.setScalar(1);
          }
        }
      }
      if (raceCheckpointRing.visible) {
        const s = 1 + Math.sin(metroAnimTime * 6) * 0.06;
        raceCheckpointRing.scale.set(s, s, s);
      }
      if (Math.hypot(playerPos.x + 14.5, playerPos.z - 236.2) < 190) {
        wheelRimPivot.rotation.z += dt * 0.22;
        for (let i = 0; i < gondolaPivots.length; i++) {
          gondolaPivots[i].rotation.z = -wheelRimPivot.rotation.z;
        }
      }

      // Update 6-light dynamic pool only when player moves > 1.5m or day/dusk changes
      const movedDistSq =
        (playerPos.x - lastLightUpdateX) ** 2 +
        (playerPos.y - lastLightUpdateY) ** 2 +
        (playerPos.z - lastLightUpdateZ) ** 2;
      if (movedDistSq > 2.25 || lastLightIsDay !== isDay) {
        lastLightUpdateX = playerPos.x;
        lastLightUpdateY = playerPos.y;
        lastLightUpdateZ = playerPos.z;
        lastLightIsDay = isDay;
        const chosenIndices: number[] = [];
        const chosenDistSq: number[] = [];
        for (let i = 0; i < lightNodes.length; i++) {
          const ln = lightNodes[i];
          const dx = ln.x - playerPos.x;
          const dy = ln.y - playerPos.y;
          const dz = ln.z - playerPos.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (chosenIndices.length < LIGHT_POOL_SIZE) {
            chosenIndices.push(i);
            chosenDistSq.push(dSq);
          } else {
            let worstSlot = 0;
            for (let s = 1; s < LIGHT_POOL_SIZE; s++) {
              if (chosenDistSq[s] > chosenDistSq[worstSlot]) worstSlot = s;
            }
            if (dSq < chosenDistSq[worstSlot]) {
              chosenIndices[worstSlot] = i;
              chosenDistSq[worstSlot] = dSq;
            }
          }
        }
        for (let s = 0; s < LIGHT_POOL_SIZE; s++) {
          const pl = lightPool[s];
          const idx = chosenIndices[s];
          if (idx === undefined) {
            pl.intensity = 0;
          } else {
            const ln = lightNodes[idx];
            pl.position.set(ln.x, ln.y, ln.z);
            pl.color.setHex(ln.color);
            pl.distance = ln.distance;
            pl.decay = ln.decay;
            pl.intensity = isDay ? ln.dayIntensity : ln.duskIntensity;
          }
        }
      }

      // Keep Winter Ice Rink Skaters check next

      // Animate Winter Ice Rink Skaters when near North Podil
      if (Math.hypot(playerPos.x + 14.5, playerPos.z - 266) < 85) {
        for (let i = 0; i < rinkSkaters.length; i++) {
          const sk = rinkSkaters[i];
          sk.angle += dt * sk.speed;
          const nx = Math.cos(sk.angle) * sk.rx;
          const nz = Math.sin(sk.angle) * sk.rz;
          const dx = -Math.sin(sk.angle) * sk.rx * sk.speed;
          const dz = Math.cos(sk.angle) * sk.rz * sk.speed;
          sk.npc.group.position.set(nx, 0.08, nz);
          sk.npc.group.rotation.y = Math.atan2(-dx, -dz);
          sk.npc.animateWalk(dt, Math.hypot(dx, dz) * 0.85);
        }
      }

      // Animate Podil Skver & Trukhaniv Swings
      for (let i = 0; i < rideableSwings.length; i++) {
        const sw = rideableSwings[i];
        const isRidingThis = activeSwingIdx === i;
        const targetAmp = isRidingThis ? (activeSwingPump ? 0.66 : 0.48) : 0.11;
        if (isRidingThis) {
          activeSwingAmp = THREE.MathUtils.damp(activeSwingAmp, targetAmp, 3.2, dt);
        }
        const amp = isRidingThis ? activeSwingAmp : targetAmp;
        sw.pivot.rotation.z = Math.sin(metroAnimTime * 2.05 + sw.phase) * amp;
      }

      // Animate Trukhaniv Fishermen rods, bobbers, Campfire flames, Steam & NPC Swinger when near Trukhaniv
      if (playerPos.x > 85) {
        for (let i = 0; i < fishermenRods.length; i++) {
          const fr = fishermenRods[i];
          const w = Math.sin(metroAnimTime * 2.1 + fr.phase);
          fr.rodPivot.rotation.x = w * 0.035;
          fr.bobber.position.y = fr.baseBobberY + w * 0.04;
        }
        for (let i = 0; i < flameCones.length; i++) {
          const fl = flameCones[i];
          const pulse = 0.88 + 0.24 * Math.sin(metroAnimTime * (11 + i * 4));
          fl.scale.set(1, pulse, 1);
        }
        for (let i = 0; i < steamSprites.length; i++) {
          const sp = steamSprites[i];
          const cycle = (metroAnimTime * 0.35 + i / steamSprites.length) % 1;
          sp.position.y = 1.65 + cycle * 2.1;
          const sc = 0.85 + cycle * 1.1;
          sp.scale.set(sc, sc, 1);
        }
        if (swingPivots[0]) {
          swingPivots[0].rotation.z = Math.sin(metroAnimTime * 1.85) * 0.42;
        }
      }
    },
    dispose: () => {
      maidanAndAndriivskyi.dispose();
      extras.dispose();
      ext.dispose();
      grand.dispose();
      aerial.dispose();
      outskirts.dispose();
      ziplineAndSki.dispose();
      aviation.dispose();
      rainbowJk.dispose();
      metroNetwork.dispose();
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
