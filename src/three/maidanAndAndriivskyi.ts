import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import { createNpcPerson } from './faceBuilder';
import { createCliffTerrainTextures } from './cliffTexture';

export interface BenchSpot {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface MaidanAndAndriivskyiRig {
  setMaidanTrainOffset: (offsetX: number) => void;
  isNearMaidanMetroTrain: (pos: THREE.Vector3) => boolean;
  setKhreshchatykTrainOffset: (offsetZ: number) => void;
  isNearKhreshchatykMetroTrain: (pos: THREE.Vector3) => boolean;
  isNearMemorialBell: (pos: THREE.Vector3) => boolean;
  ringMemorialBell: () => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

export interface SharedArchitectureMats {
  snowMat: THREE.MeshStandardMaterial;
  darkIronMat: THREE.MeshStandardMaterial;
  creamStoneMat: THREE.MeshStandardMaterial;
  warmGlassMat: THREE.MeshStandardMaterial;
  clearGlassMat: THREE.Material;
  warmWoodMat: THREE.MeshStandardMaterial;
  woodFloorMat: THREE.MeshStandardMaterial;
  marbleFloorMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  lampBulbMat: THREE.MeshStandardMaterial;
  ornamentGoldMat: THREE.MeshStandardMaterial;
  ornamentRedMat: THREE.MeshStandardMaterial;
  ornamentCyanMat: THREE.MeshStandardMaterial;
  treeGarlandMat: THREE.MeshStandardMaterial;
  pineGreenMat: THREE.MeshStandardMaterial;
  trunkMat: THREE.MeshStandardMaterial;
}

export function buildMaidanAndAndriivskyi(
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
): MaidanAndAndriivskyiRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'MaidanAndAndriivskyi';

  const {
    snowMat,
    darkIronMat,
    creamStoneMat,
    warmGlassMat,
    clearGlassMat,
    warmWoodMat,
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

  const cobbleSlopeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const cliffTexPair = createCliffTerrainTextures(5, 3);
  disposables.push(cliffTexPair);
  const hillEarthMat = track(
    new THREE.MeshStandardMaterial({
      map: cliffTexPair.map,
      bumpMap: cliffTexPair.bumpMap,
      bumpScale: 0.055,
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const graniteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.graniteWall,
      roughness: 0.78,
      metalness: 0.1,
    }),
  );
  const turquoiseMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.baroqueTurquoisePlaster,
      color: 0xe6fff9,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );
  const emeraldDomeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.baroqueTurquoisePlaster,
      color: 0x059669,
      roughness: 0.36,
      metalness: 0.38,
    }),
  );
  const blueFlagMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0057b7, roughness: 0.7 }),
  );
  const yellowFlagMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.7 }),
  );
  const redBlackMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCrimson, color: 0xa63a3a, roughness: 0.75 }),
  );
  const metroBodyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.roofSlate, color: 0x64748b, roughness: 0.55, metalness: 0.35 }),
  );
  const metroBlueGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }),
  );
  const metroTrainBlue = track(
    new THREE.MeshStandardMaterial({ map: textures.brushedTitanium, color: 0x2563eb, roughness: 0.35, metalness: 0.3 }),
  );

  // =========================================================================
  // 1. OPEN MAIDAN SOUTH GRANITE ARCH & FESTIVE ALLEY (Unblocks Головпоштамт!)
  // =========================================================================
  const maidanSouthArchGrp = new THREE.Group();
  maidanSouthArchGrp.position.set(5.0, 0, -165.5);

  const archPillarGeo = track(new THREE.BoxGeometry(1.1, 4.8, 1.1));
  const archPillarW = new THREE.Mesh(archPillarGeo, graniteMat);
  archPillarW.position.set(-4.2, 2.4, 0);
  archPillarW.castShadow = true;
  const archPillarE = new THREE.Mesh(archPillarGeo, graniteMat);
  archPillarE.position.set(4.2, 2.4, 0);
  archPillarE.castShadow = true;
  const archLintel = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.75, 1.35)), creamStoneMat);
  archLintel.position.set(0, 5.1, 0);
  archLintel.castShadow = true;
  const archLintelSnow = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 0.18, 1.45)), snowMat);
  archLintelSnow.position.set(0, 5.56, 0);
  const archBanner = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.6, 0.65, 0.16)),
    track(
      new THREE.MeshStandardMaterial({
        map: textures.maidanMetroSign,
        emissiveMap: textures.maidanMetroSign,
        emissive: 0xffffff,
        emissiveIntensity: 0.45,
        roughness: 0.4,
      }),
    ),
  );
  archBanner.position.set(0, 5.12, -0.72);
  maidanSouthArchGrp.add(archPillarW, archPillarE, archLintel, archLintelSnow, archBanner);
  registerLight(5.0, 4.5, -165.5, 0xffd27d, 4.2, 16, 1.5, 2.2);
  root.add(maidanSouthArchGrp);
  colliders.push(
    { minX: 0.25, maxX: 1.35, minZ: -166.1, maxZ: -164.9, maxY: 6.0 },
    { minX: 8.65, maxX: 9.75, minZ: -166.1, maxZ: -164.9, maxY: 6.0 },
  );

  // =========================================================================
  // 2. MAIDAN NEZALEZHNOSTI LANDMARKS (z: -172..-240, x: -35..20)
  // =========================================================================
  const maidanSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.maidanSign,
      emissiveMap: textures.maidanSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );

  // A) Lyadski Gates Triumphal Arch + Golden Archangel Michael (-8, 0, -184)
  const gatesGrp = new THREE.Group();
  gatesGrp.position.set(-8, 0, -184);
  const gPillarGeo = track(new THREE.BoxGeometry(2.2, 7.6, 2.2));
  const gPierL = new THREE.Mesh(gPillarGeo, graniteMat);
  gPierL.position.set(-4.6, 3.8, 0);
  gPierL.castShadow = true;
  const gPierR = new THREE.Mesh(gPillarGeo, graniteMat);
  gPierR.position.set(4.6, 3.8, 0);
  gPierR.castShadow = true;
  const gEntablature = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 1.5, 2.6)), creamStoneMat);
  gEntablature.position.set(0, 8.2, 0);
  const gBanner = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 1.15, 0.2)), maidanSignMat);
  gBanner.position.set(0, 8.2, 1.38);
  const gBannerBack = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 1.15, 0.2)), maidanSignMat);
  gBannerBack.position.set(0, 8.2, -1.38);
  gBannerBack.rotation.y = Math.PI;
  // Golden Archangel figure atop gate
  const angelPed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 1.1, 1.0, 12)), creamStoneMat);
  angelPed.position.set(0, 9.45, 0);
  const angelBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 2.0, 10)), goldMat);
  angelBody.position.set(0, 10.9, 0);
  const angelHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 10, 10)), goldMat);
  angelHead.position.set(0, 12.15, 0);
  const wingGeo = track(new THREE.BoxGeometry(1.5, 0.9, 0.1));
  const wingL = new THREE.Mesh(wingGeo, goldMat);
  wingL.position.set(-0.9, 11.4, -0.15);
  wingL.rotation.z = 0.35;
  const wingR = new THREE.Mesh(wingGeo, goldMat);
  wingR.position.set(0.9, 11.4, -0.15);
  wingR.rotation.z = -0.35;
  gatesGrp.add(gPierL, gPierR, gEntablature, gBanner, gBannerBack, angelPed, angelBody, angelHead, wingL, wingR);
  root.add(gatesGrp);
  colliders.push({ minX: -13.8, maxX: -11.4, minZ: -185.2, maxZ: -182.8, maxY: 12 });
  colliders.push({ minX: -4.6, maxX: -2.2, minZ: -185.2, maxZ: -182.8, maxY: 12 });

  // B) Independence Monument (Монумент Незалежності з Берегинею, -8, 0, -210)
  const monGrp = new THREE.Group();
  monGrp.position.set(-8, 0, -210);
  const monBase1 = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 6.2, 0.65, 24)), graniteMat);
  monBase1.position.set(0, 0.32, 0);
  const monBase2 = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 4.6, 0.85, 20)), creamStoneMat);
  monBase2.position.set(0, 1.05, 0);
  const monPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 5.2, 4.6)), creamStoneMat);
  monPedestal.position.set(0, 3.9, 0);
  monPedestal.castShadow = true;
  // Classical portico columns around pedestal
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.26, 4.8, 10)), creamStoneMat);
    col.position.set(Math.cos(a) * 3.1, 3.6, Math.sin(a) * 3.1);
    monGrp.add(col);
  }
  const monRingCap = new THREE.Mesh(track(new THREE.CylinderGeometry(3.6, 3.6, 0.55, 20)), creamStoneMat);
  monRingCap.position.set(0, 6.3, 0);
  const monColumn = new THREE.Mesh(track(new THREE.CylinderGeometry(1.02, 1.28, 14.5, 18)), creamStoneMat);
  monColumn.position.set(0, 13.8, 0);
  monColumn.castShadow = true;
  const monCapital = new THREE.Mesh(track(new THREE.CylinderGeometry(1.55, 1.05, 1.0, 16)), goldMat);
  monCapital.position.set(0, 21.3, 0);
  const monGlobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.9, 14, 12)), goldMat);
  monGlobe.position.set(0, 22.3, 0);
  const berehyniaBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.58, 2.4, 12)), goldMat);
  berehyniaBody.position.set(0, 23.9, 0);
  const berehyniaHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 10, 10)), goldMat);
  berehyniaHead.position.set(0, 25.35, 0);
  const wreath = new THREE.Mesh(track(new THREE.TorusGeometry(0.62, 0.08, 8, 20)), ornamentGoldMat);
  wreath.position.set(0, 25.75, 0.35);
  monGrp.add(monBase1, monBase2, monPedestal, monRingCap, monColumn, monCapital, monGlobe, berehyniaBody, berehyniaHead, wreath);
  root.add(monGrp);
  registerLight(-8, 8.0, -210, 0xfde047, 6.5, 32, 1.3, 2.2);
  registerLight(-8, 25.0, -210, 0xfff3d6, 5.5, 30, 1.3, 1.5);
  colliders.push({ minX: -12.6, maxX: -3.4, minZ: -214.6, maxZ: -205.4, maxY: 28 });

  // C) Main Maidan Christmas Tree (-23, 0, -207)
  const maidanTree = new THREE.Group();
  maidanTree.position.set(-23, 0, -207);
  const mtTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.65, 2.0, 10)), trunkMat);
  mtTrunk.position.set(0, 1.0, 0);
  maidanTree.add(mtTrunk);
  for (let t = 0; t < 5; t++) {
    const r = 3.6 - t * 0.62;
    const h = 3.1 - t * 0.25;
    const y = 2.6 + t * 2.05;
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(r, h, 12)), pineGreenMat);
    cone.position.set(0, y, 0);
    cone.castShadow = true;
    const snowTip = new THREE.Mesh(track(new THREE.ConeGeometry(r * 0.94, h * 0.36, 12)), snowMat);
    snowTip.position.set(0, y + h * 0.34, 0);
    const garland = new THREE.Mesh(
      track(new THREE.TorusGeometry(r * 0.78, 0.08, 6, 20)),
      t % 2 === 0 ? ornamentCyanMat : ornamentGoldMat,
    );
    garland.rotation.x = Math.PI / 2;
    garland.position.set(0, y - h * 0.22, 0);
    maidanTree.add(cone, snowTip, garland);
  }
  const mtStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.65, 0)), treeGarlandMat);
  mtStar.position.set(0, 12.6, 0);
  maidanTree.add(mtStar);
  root.add(maidanTree);
  registerLight(-23, 6.5, -207, 0x7dd3fc, 6.2, 26, 1.4, 2.0);
  colliders.push({ minX: -26.4, maxX: -19.6, minZ: -210.4, maxZ: -203.6, maxY: 13 });

  // D) "Globus" Illuminated Glass Cupolas crowning the enlarged underground Atrium Hall
  [
    [-21, -223.5, 3.3],
    [-1, -223.5, 3.3],
  ].forEach(([gx, gz, r]) => {
    const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(r + 0.3, r + 0.45, 0.45, 20)), graniteMat);
    rim.position.set(gx, 0.22, gz);
    const dome = new THREE.Mesh(
      track(new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      clearGlassMat,
    );
    dome.position.set(gx, 0.42, gz);
    const innerGlow = new THREE.Mesh(
      track(new THREE.SphereGeometry(r * 0.65, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      warmGlassMat,
    );
    innerGlow.position.set(gx, 0.42, gz);
    root.add(rim, dome, innerGlow);
    colliders.push({ minX: gx - r - 0.3, maxX: gx + r + 0.3, minZ: gz - r - 0.3, maxZ: gz + r + 0.3, maxY: 5 });
  });

  // E) Enterable Maidan Gift & Café Shop («Крамниця подарунків «Хрещатик», x: 15.8, z: -198.5, door open West)
  const giftCafeGrp = new THREE.Group();
  giftCafeGrp.position.set(15.8, 0, -198.5);
  const gcFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 0.14, 13.6)), marbleFloorMat);
  gcFloor.position.set(0, 0.07, 0);
  gcFloor.receiveShadow = true;
  const gcBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 4.4, 13.8)), creamStoneMat);
  gcBack.position.set(4.95, 2.2, 0);
  const gcNorth = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 4.4, 0.5)), creamStoneMat);
  gcNorth.position.set(0, 2.2, 6.65);
  const gcSouth = new THREE.Mesh(track(new THREE.BoxGeometry(10.4, 4.4, 0.5)), creamStoneMat);
  gcSouth.position.set(0, 2.2, -6.65);
  const gcFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 4.4, 4.2)), clearGlassMat);
  gcFrontS.position.set(-5.0, 2.2, -4.6);
  const gcFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 4.4, 4.2)), clearGlassMat);
  gcFrontN.position.set(-5.0, 2.2, 4.6);
  const gcHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 1.1, 5.2)), creamStoneMat);
  gcHeader.position.set(-5.0, 3.85, 0);
  const gcUpper = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 5.0, 13.8)), creamStoneMat);
  gcUpper.position.set(0, 6.9, 0);
  gcUpper.castShadow = true;
  const gcRoofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 0.3, 14.1)), snowMat);
  gcRoofSnow.position.set(0, 9.55, 0);

  const giftSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.giftShopSign,
      emissiveMap: textures.giftShopSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.92,
      roughness: 0.3,
    }),
  );
  const gcSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.05, 5.6)), giftSignMat);
  gcSign.position.set(-5.35, 3.9, 0);
  const gcCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.1, 4.2)), warmWoodMat);
  gcCounter.position.set(1.8, 0.6, 0);
  // Display Bouquet of Roses & Teddy Bear prop on counter
  const roseDisplay = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.65, 8)), ornamentRedMat);
  roseDisplay.rotation.x = Math.PI;
  roseDisplay.position.set(1.7, 1.45, -1.1);
  const bearDisplay = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 10, 8)), warmWoodMat);
  bearDisplay.position.set(1.7, 1.42, 0.9);
  const gcFlorist = createNpcPerson({ coatColor: 0x881337, apronColor: 0xfef2f2, hatColor: -1, yaw: Math.PI * 0.5 });
  gcFlorist.group.position.set(3.2, 0.08, 0);
  disposables.push(gcFlorist);
  registerLight(15.8, 3.8, -198.5, 0xffcb77, 5.8, 18, 1.4, 4.2);

  giftCafeGrp.add(
    gcFloor, gcBack, gcNorth, gcSouth, gcFrontS, gcFrontN, gcHeader,
    gcUpper, gcRoofSnow, gcSign, gcCounter, roseDisplay, bearDisplay, gcFlorist.group,
  );
  root.add(giftCafeGrp);
  colliders.push({ minX: 20.4, maxX: 21.2, minZ: -205.5, maxZ: -191.5, maxY: 11 });
  colliders.push({ minX: 10.5, maxX: 21.2, minZ: -192.2, maxZ: -191.4, maxY: 11 });
  colliders.push({ minX: 10.5, maxX: 21.2, minZ: -205.6, maxZ: -204.8, maxY: 11 });
  colliders.push({ minX: 10.5, maxX: 11.2, minZ: -205.5, maxZ: -201.0, maxY: 11 });
  colliders.push({ minX: 10.5, maxX: 11.2, minZ: -196.0, maxZ: -191.5, maxY: 11 });
  colliders.push({ minX: 16.8, maxX: 18.4, minZ: -200.8, maxZ: -196.2, maxY: 3 });
  colliders.push({ minX: 10.5, maxX: 21.2, minZ: -205.5, maxZ: -191.5, minY: 4.5, maxY: 11 });

  shopZones.push({
    x: 15.8,
    y: 0,
    z: -198.5,
    radius: 3.8,
    info: {
      shopId: 'maidan_gifts',
      title: 'Крамниця подарунків «Хрещатик»',
      cashierName: 'Флорист Аліна',
      items: [
        { id: 'gift_roses', name: 'Букет троянд для Насті', price: 240, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'gift_bear', name: 'Плюшевий ведмедик для Насті', price: 320, hpRestore: 0, kind: 'gift', giftId: 'bear' },
        { id: 'gift_scarf', name: 'Теплий святковий шарф Насті', price: 180, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
        { id: 'maidan_latte', name: 'Медовий раф «Хрещатик»', price: 85, hpRestore: 30, kind: 'drink' },
        { id: 'kyiv_pie', name: 'Тортик до кави', price: 95, hpRestore: 35, kind: 'food' },
      ],
    },
  });

  // Maidan Decorative Street Benches
  const addLocalBench = (bx: number, by: number, bz: number, rotY: number) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, by, bz);
    bGrp.rotation.y = rotY;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.14, 0.56)), warmWoodMat);
    seat.position.set(0, 0.46, 0);
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.5, 0.12)), warmWoodMat);
    back.position.set(0, 0.76, -0.24);
    back.rotation.x = -0.14;
    const l1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.46, 0.48)), darkIronMat);
    l1.position.set(-0.88, 0.23, 0);
    const l2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.46, 0.48)), darkIronMat);
    l2.position.set(0.88, 0.23, 0);
    bGrp.add(seat, back, l1, l2);
    root.add(bGrp);
    benchSpots.push({ x: bx, y: by, z: bz, yaw: rotY });
  };

  addLocalBench(1.5, 0, -202, -Math.PI * 0.5);
  addLocalBench(1.5, 0, -218, -Math.PI * 0.5);
  addLocalBench(-17.5, 0, -196, Math.PI * 0.5);
  addLocalBench(-17.5, 0, -220, Math.PI * 0.5);

  // =========================================================================
  // 3. ALLEY OF THE HEAVENLY HUNDRED HEROES ("Алея Героїв Небесної Сотні")
  //    (x: -44..-102, z: -216..-194, rising y: 0 -> 12 — shifted north, 5m+ clear of Opera Plaza!)
  // =========================================================================
  const alleySignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.heroesAlleySign,
      emissiveMap: textures.heroesAlleySign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );

  // Entrance Memorial Arch on west edge of perimeter road (x = -46, z = -205)
  const alleyArch = new THREE.Group();
  alleyArch.position.set(-46.0, 0, -205.0);
  const aaPostL = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 5.0, 0.55)), darkIronMat);
  aaPostL.position.set(0, 2.5, -5.2);
  const aaPostR = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 5.0, 0.55)), darkIronMat);
  aaPostR.position.set(0, 2.5, 5.2);
  const aaBanner = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.25, 11.2)), alleySignMat);
  aaBanner.position.set(0, 4.9, 0);
  alleyArch.add(aaPostL, aaPostR, aaBanner);
  root.add(alleyArch);

  // Sloped Granite Promenade Geometry (x: -46..-84, width 16m around z = -205)
  const alleyGeo = track(new THREE.PlaneGeometry(40, 16, 20, 4));
  alleyGeo.rotateX(-Math.PI / 2);
  const alAttr = alleyGeo.attributes.position;
  for (let i = 0; i < alAttr.count; i++) {
    const wx = alAttr.getX(i) - 65; // -85..-45
    const t = THREE.MathUtils.clamp((-47 - wx) / 36, 0, 1);
    alAttr.setY(i, t * t * (3 - 2 * t) * 12.0);
  }
  alleyGeo.computeVertexNormals();
  const alleyWalk = new THREE.Mesh(alleyGeo, cobbleSlopeMat);
  alleyWalk.position.set(-65, 0.04, -205);
  alleyWalk.receiveShadow = true;
  root.add(alleyWalk);

  // Sculpted White Snowy Hillside Mountain beneath Alley of Heroes (strictly x: -110..-47, z: -220..-190 — clears NS road, vokRoad & National Opera!)
  const alleyHillGeo = track(new THREE.PlaneGeometry(63, 30, 40, 24));
  alleyHillGeo.rotateX(-Math.PI / 2);
  const alHillPos = alleyHillGeo.attributes.position;
  for (let i = 0; i < alHillPos.count; i++) {
    const wx = alHillPos.getX(i) - 78.5; // -110..-47
    const wz = alHillPos.getZ(i) - 205;  // -220..-190
    const tRamp = THREE.MathUtils.clamp((-47.5 - wx) / 36, 0, 1);
    const hRamp = tRamp * tRamp * (3 - 2 * tRamp) * 12.0;
    const westDrop = wx < -102.5 ? THREE.MathUtils.smoothstep(wx, -109.5, -102.5) : 1.0;
    const northSkirt = wz > -197.5 ? 1 - THREE.MathUtils.smoothstep(wz, -197.5, -190.5) : 1.0;
    const southSkirt = wz < -212.5 ? THREE.MathUtils.smoothstep(wz, -219.5, -212.5) : 1.0;
    const outerMask = westDrop * northSkirt * southSkirt;
    let h = hRamp * outerMask - 0.48 * (1 - outerMask);

    // Flat bed strictly under cobblestone ramp & chapel plateau
    const onWalkCorridor = wx >= -85 && wx <= -47 && wz >= -212.5 && wz <= -197.5;
    const onChapelTop = Math.hypot(wx + 93.5, wz + 205) <= 12.2;
    if (onChapelTop) {
      h = 11.62;
    } else if (onWalkCorridor) {
      h = Math.max(-0.1, hRamp - 0.14);
    } else if (h > 0.25) {
      h += Math.sin(wx * 0.22 + wz * 0.25) * 0.42 * Math.min(1, h / 6);
    }
    alHillPos.setY(i, Math.max(-0.48, h));
  }
  alleyHillGeo.computeVertexNormals();
  const alHillNorm = alleyHillGeo.attributes.normal;
  const alColors = new Float32Array(alHillPos.count * 3);
  const alColor = new THREE.Color();
  for (let i = 0; i < alHillPos.count; i++) {
    const ny = alHillNorm.getY(i);
    const hy = alHillPos.getY(i);
    const slope = THREE.MathUtils.clamp((0.92 - ny) / 0.34, 0, 1);
    const lowBlend = 1 - THREE.MathUtils.clamp(hy / 2.2, 0, 1);
    const snowShade = Math.max(slope * 0.72, lowBlend * 0.32);
    alColor.setRGB(
      THREE.MathUtils.lerp(1.0, 0.84, snowShade),
      THREE.MathUtils.lerp(1.0, 0.90, snowShade),
      THREE.MathUtils.lerp(1.0, 0.97, snowShade),
    );
    alColors[i * 3] = alColor.r;
    alColors[i * 3 + 1] = alColor.g;
    alColors[i * 3 + 2] = alColor.b;
  }
  alleyHillGeo.setAttribute('color', new THREE.BufferAttribute(alColors, 3));
  const alleyHillMesh = new THREE.Mesh(alleyHillGeo, hillEarthMat);
  alleyHillMesh.position.set(-78.5, 0, -205);
  alleyHillMesh.receiveShadow = true;

  // Rounded granite bastion terrace & retaining curbs along Alley of Heroes (strictly z >= -218.6, 6m+ clear of Opera Plaza!)
  const alleyBastion = new THREE.Mesh(
    track(new THREE.CylinderGeometry(12.2, 13.6, 3.4, 28)),
    graniteMat,
  );
  alleyBastion.position.set(-93.5, 10.22, -205);
  alleyBastion.receiveShadow = true;
  const alleyPlateauTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(12.0, 12.2, 0.36, 28)),
    cobbleSlopeMat,
  );
  alleyPlateauTop.position.set(-93.5, 11.84, -205);
  alleyPlateauTop.receiveShadow = true;
  root.add(alleyHillMesh, alleyBastion, alleyPlateauTop);

  // Stepped Granite Memorial Staircase & Sloped Side Balustrades (x: -47..-83, width 15m around z = -205)
  const alleyStepGeo = track(new THREE.BoxGeometry(1.18, 0.32, 13.8));
  for (let s = 0; s < 30; s++) {
    const ts = (s + 0.5) / 30;
    const sx = -47.0 - ts * 36.0;
    const sy = ts * ts * (3 - 2 * ts) * 12.0;
    const step = new THREE.Mesh(alleyStepGeo, s % 10 === 0 ? creamStoneMat : graniteMat);
    step.position.set(sx, sy - 0.04, -205);
    step.receiveShadow = true;
    root.add(step);
  }
  const alleyCurbGeo = track(new THREE.BoxGeometry(3.2, 0.56, 0.46));
  for (let c = 0; c < 12; c++) {
    const t0 = c / 12;
    const t1 = (c + 1) / 12;
    const cx = -47 - ((t0 + t1) * 0.5) * 36;
    const y0 = t0 * t0 * (3 - 2 * t0) * 12.0;
    const y1 = t1 * t1 * (3 - 2 * t1) * 12.0;
    const pitch = Math.atan2(y1 - y0, 3.0);
    [-212.9, -197.1].forEach((cz) => {
      const curb = new THREE.Mesh(alleyCurbGeo, graniteMat);
      curb.position.set(cx, (y0 + y1) * 0.5 + 0.16, cz);
      curb.rotation.z = -pitch;
      root.add(curb);
    });
  }

  // Memorial Steles, Tribute Flags & Candle Lamps ("Лампади") climbing along both sides
  const candleFlameMeshes: THREE.Mesh[] = [];
  const candleFlameMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
  );
  const candleJarMat = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5, transparent: true, opacity: 0.85 }),
  );

  for (let s = 0; s < 6; s++) {
    const sx = -51 - s * 5.6;
    const t = THREE.MathUtils.clamp((-47 - sx) / 36, 0, 1);
    const sy = t * t * (3 - 2 * t) * 12.0;
    [-6.2, 6.2].forEach((dz, sideIdx) => {
      const sz = -205 + dz;
      const stele = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 2.25, 0.35)), darkIronMat);
      stele.position.set(sx, sy + 1.12, sz);
      stele.castShadow = true;
      const portraitPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.85, 0.38)), warmGlassMat);
      portraitPanel.position.set(sx, sy + 1.45, sz);
      // Memorial Candle at base
      const jar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 8)), candleJarMat);
      jar.position.set(sx, sy + 0.12, sz + (dz < 0 ? 0.55 : -0.55));
      const flame = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.16, 6)), candleFlameMat);
      flame.position.set(sx, sy + 0.3, sz + (dz < 0 ? 0.55 : -0.55));
      candleFlameMeshes.push(flame);
      root.add(stele, portraitPanel, jar, flame);

      // Ukrainian & Memorial Flag every 2nd stele
      if (s % 2 === sideIdx) {
        const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 4.2, 6)), darkIronMat);
        pole.position.set(sx + 0.8, sy + 2.1, sz);
        const flagTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.36, 0.05)), sideIdx === 0 ? blueFlagMat : redBlackMat);
        flagTop.position.set(sx + 1.35, sy + 3.85, sz);
        const flagBot = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.36, 0.05)), sideIdx === 0 ? yellowFlagMat : darkIronMat);
        flagBot.position.set(sx + 1.35, sy + 3.49, sz);
        root.add(pole, flagTop, flagBot);
      }
    });
  }

  // Timber Memorial Chapel & Interactive "Дзвін Пам'яті" at top plateau (-92.5, 12, -205)
  const chapelGrp = new THREE.Group();
  chapelGrp.position.set(-92.5, 12, -205);
  const chDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.4, 7.6)), warmWoodMat);
  chDeck.position.set(0, 0.2, 0);
  const chBody = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 4.0, 5.4)), warmWoodMat);
  chBody.position.set(-0.6, 2.2, 0);
  chBody.castShadow = true;
  const chRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 2.6, 4)), darkIronMat);
  chRoof.rotation.y = Math.PI * 0.25;
  chRoof.position.set(-0.6, 5.5, 0);
  const chCrossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 1.4, 0.14)), goldMat);
  chCrossV.position.set(-0.6, 7.2, 0);
  const chCrossH = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 0.72)), goldMat);
  chCrossH.position.set(-0.6, 7.45, 0);
  // Bell Frame ("Дзвін Пам'яті") standing right in front at x_world = -88.2, z = -205
  const bellFrameL = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.2, 0.24)), warmWoodMat);
  bellFrameL.position.set(4.2, 1.6, -1.2);
  const bellFrameR = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 3.2, 0.24)), warmWoodMat);
  bellFrameR.position.set(4.2, 1.6, 1.2);
  const bellBeam = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.28, 2.9)), warmWoodMat);
  bellBeam.position.set(4.2, 3.2, 0);
  const bellPivot = new THREE.Group();
  bellPivot.position.set(4.2, 3.1, 0);
  const bronzeBell = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.44, 0.65, 14)), goldMat);
  bronzeBell.position.set(0, -0.55, 0);
  bellPivot.add(bronzeBell);
  chapelGrp.add(chDeck, chBody, chRoof, chCrossV, chCrossH, bellFrameL, bellFrameR, bellBeam, bellPivot);
  root.add(chapelGrp);
  registerLight(-90, 15.5, -205, 0xffd27d, 6.0, 24, 1.4, 1.8);
  colliders.push({ minX: -95.6, maxX: -90.6, minZ: -207.8, maxZ: -202.2, minY: 11.5, maxY: 20 });
  addLocalBench(-86.5, 12, -198.5, 0);

  // =========================================================================
  // 4. ANDRIIVSKYI DESCENT & ST. ANDREW'S CHURCH (x: -32..-110, z: 52..82)
  // =========================================================================
  const andriivskyiSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.andriivskyiSign,
      emissiveMap: textures.andriivskyiSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const stAndrewSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.stAndrewSign,
      emissiveMap: textures.stAndrewSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );

  // Entrance Arch at Foot of Andriivskyi Descent (x = -33.0, z = 68) + Cobbled Entry Apron
  const andrEntryApron = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.12, 19.2)), cobbleSlopeMat);
  andrEntryApron.position.set(-31.6, 0.03, 68.0);
  andrEntryApron.receiveShadow = true;
  root.add(andrEntryApron);

  [-58.4, -77.6].forEach((_neg, idx) => {
    const lz = idx === 0 ? 58.2 : 77.8;
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.16, 4.2, 8)), darkIronMat);
    post.position.set(-31.2, 2.1, lz);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 10, 8)), lampBulbMat);
    bulb.position.set(-31.2, 4.3, lz);
    root.add(post, bulb);
  });
  registerLight(-32.2, 4.6, 68.0, 0xffca7a, 5.4, 22, 1.5, 1.5);

  const andrArch = new THREE.Group();
  andrArch.position.set(-33.0, 0, 68.0);
  const andrP1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), darkIronMat);
  andrP1.position.set(0, 2.6, -5.2);
  const andrP2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 5.2, 0.45)), darkIronMat);
  andrP2.position.set(0, 2.6, 5.2);
  const andrBan = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.25, 11.2)), andriivskyiSignMat);
  andrBan.position.set(0, 4.95, 0);
  andrArch.add(andrP1, andrP2, andrBan);
  root.add(andrArch);

  // Cobblestone Descent Ramp (x: -32 -> -84, y: 0 -> 18, z: 58..78)
  const andrSlopeGeo = track(new THREE.PlaneGeometry(54, 19, 26, 4));
  andrSlopeGeo.rotateX(-Math.PI / 2);
  const anPos = andrSlopeGeo.attributes.position;
  for (let i = 0; i < anPos.count; i++) {
    const wx = anPos.getX(i) - 58; // -85..-31
    const t = THREE.MathUtils.clamp((-32 - wx) / 52, 0, 1);
    anPos.setY(i, t * t * (3 - 2 * t) * 18.0);
  }
  andrSlopeGeo.computeVertexNormals();
  const andrSlopeMesh = new THREE.Mesh(andrSlopeGeo, cobbleSlopeMat);
  andrSlopeMesh.position.set(-58, 0.04, 68);
  andrSlopeMesh.receiveShadow = true;
  root.add(andrSlopeMesh);

  // Sculpted Snowy Starokyivska Mountain ("Андріївська гора", x: -139..-31, z: 28..83.4)
  // Smoothly meets Андреевская улица (z = 83.2+) and Улица Константиновская (x = -31) at y = 0!
  const andrHillGeo = track(new THREE.PlaneGeometry(108, 56, 44, 28));
  andrHillGeo.rotateX(-Math.PI / 2);
  const anHillPos = andrHillGeo.attributes.position;
  for (let i = 0; i < anHillPos.count; i++) {
    const wx = anHillPos.getX(i) - 85; // -139..-31
    const wz = anHillPos.getZ(i) + 56; // 28..84
    const tAndr = THREE.MathUtils.clamp((-32 - wx) / 52, 0, 1);
    const hAndr = tAndr * tAndr * (3 - 2 * tAndr) * 18.0;
    const northSkirt = wz > 77.6 ? 1 - THREE.MathUtils.smoothstep(wz, 77.6, 83.0) : 1.0;
    const southSkirt = wz < 58.4 ? THREE.MathUtils.smoothstep(wz, 29.5, 58.4) : 1.0;
    const westDrop = wx < -108 ? THREE.MathUtils.smoothstep(wx, -138.0, -108.0) : 1.0;
    let h = hAndr * northSkirt * southSkirt * westDrop;

    const onWalkRamp = wx >= -85 && wx <= -31.5 && wz >= 58.4 && wz <= 77.6;
    const onChurchTop = Math.hypot(wx + 96.5, wz - 67) <= 14.5;
    if (onWalkRamp || onChurchTop) {
      h = Math.max(0, (onChurchTop ? 18.0 : hAndr) - 0.16);
    } else if (h > 0.35) {
      h += Math.sin(wx * 0.21 + wz * 0.19) * 0.55 * Math.min(1, h / 8);
    }
    anHillPos.setY(i, Math.max(0, h));
  }
  andrHillGeo.computeVertexNormals();
  const anHillNorm = andrHillGeo.attributes.normal;
  const anColors = new Float32Array(anHillPos.count * 3);
  const anColor = new THREE.Color();
  for (let i = 0; i < anHillPos.count; i++) {
    const ny = anHillNorm.getY(i);
    const hy = anHillPos.getY(i);
    const slope = THREE.MathUtils.clamp((0.92 - ny) / 0.35, 0, 1);
    const lowBlend = 1 - THREE.MathUtils.clamp(hy / 2.2, 0, 1);
    const snowShade = Math.max(slope * 0.72, lowBlend * 0.3);
    anColor.setRGB(
      THREE.MathUtils.lerp(1.0, 0.84, snowShade),
      THREE.MathUtils.lerp(1.0, 0.90, snowShade),
      THREE.MathUtils.lerp(1.0, 0.97, snowShade),
    );
    anColors[i * 3] = anColor.r;
    anColors[i * 3 + 1] = anColor.g;
    anColors[i * 3 + 2] = anColor.b;
  }
  andrHillGeo.setAttribute('color', new THREE.BufferAttribute(anColors, 3));
  const andrHillMesh = new THREE.Mesh(andrHillGeo, hillEarthMat);
  andrHillMesh.position.set(-85, 0, 56);
  andrHillMesh.receiveShadow = true;

  // Rounded granite bastion terrace beneath St. Andrew's Church (y = 18, strictly clear of z >= 83 road)
  const churchBastion = new THREE.Mesh(
    track(new THREE.CylinderGeometry(13.8, 15.4, 3.8, 30)),
    graniteMat,
  );
  churchBastion.position.set(-96.5, 16.05, 67);
  churchBastion.receiveShadow = true;
  const churchPlazaTop = new THREE.Mesh(
    track(new THREE.CylinderGeometry(13.7, 13.9, 0.38, 30)),
    cobbleSlopeMat,
  );
  churchPlazaTop.position.set(-96.5, 17.85, 67);
  churchPlazaTop.receiveShadow = true;
  root.add(andrHillMesh, churchBastion, churchPlazaTop);

  // Scenic observation balustrade posts on St. Andrew's terrace overlooking Podil
  const balPostGeo = track(new THREE.BoxGeometry(0.16, 1.05, 0.16));
  for (let i = -7; i <= 7; i++) {
    const angle = (i / 8) * Math.PI * 0.62;
    const bx = -96.5 + Math.cos(angle) * 13.2;
    const bz = 67 + Math.sin(angle) * 13.2;
    const post = new THREE.Mesh(balPostGeo, darkIronMat);
    post.position.set(bx, 18.5, bz);
    root.add(post);
  }

  // Granite side retaining curbs along Andriivskyi Descent cobblestone road
  const andrCurbGeo = track(new THREE.BoxGeometry(3.45, 0.52, 0.45));
  for (let c = 0; c < 16; c++) {
    const t0 = c / 16;
    const t1 = (c + 1) / 16;
    const cx = -32 - ((t0 + t1) * 0.5) * 52;
    const y0 = t0 * t0 * (3 - 2 * t0) * 18.0;
    const y1 = t1 * t1 * (3 - 2 * t1) * 18.0;
    const pitch = Math.atan2(y1 - y0, 3.25);
    [58.3, 77.7].forEach((cz) => {
      const curb = new THREE.Mesh(andrCurbGeo, graniteMat);
      curb.position.set(cx, (y0 + y1) * 0.5 + 0.14, cz);
      curb.rotation.z = -pitch;
      root.add(curb);
    });
  }

  const getAlleyMountainHeight = (wx: number, wz: number): number => {
    const tRamp = THREE.MathUtils.clamp((-47 - wx) / 36, 0, 1);
    const hRamp = tRamp * tRamp * (3 - 2 * tRamp) * 12.0;
    const westDrop = wx < -102.5 ? THREE.MathUtils.smoothstep(wx, -109.5, -102.5) : 1.0;
    const northSkirt = wz > -197.5 ? 1 - THREE.MathUtils.smoothstep(wz, -197.5, -190.5) : 1.0;
    const southSkirt = wz < -212.5 ? THREE.MathUtils.smoothstep(wz, -219.5, -212.5) : 1.0;
    const outerMask = westDrop * northSkirt * southSkirt;
    let h = hRamp * outerMask - 0.48 * (1 - outerMask);
    const onWalkCorridor = wx >= -85 && wx <= -46 && wz >= -212.5 && wz <= -197.5;
    const onChapelTop = Math.hypot(wx + 93.5, wz + 205) <= 12.2;
    if (onChapelTop) {
      h = 11.62;
    } else if (onWalkCorridor) {
      h = Math.max(-0.1, hRamp - 0.14);
    } else if (h > 0.25) {
      h += Math.sin(wx * 0.18 + wz * 0.2) * 0.45 * Math.min(1, h / 6);
    }
    return Math.max(-0.48, h);
  };

  const getAndrMountainHeight = (wx: number, wz: number): number => {
    const tAndr = THREE.MathUtils.clamp((-32 - wx) / 52, 0, 1);
    const hAndr = tAndr * tAndr * (3 - 2 * tAndr) * 18.0;
    const northSkirt = wz > 77.6 ? 1 - THREE.MathUtils.smoothstep(wz, 77.6, 83.0) : 1.0;
    const southSkirt = wz < 58.4 ? THREE.MathUtils.smoothstep(wz, 29.5, 58.4) : 1.0;
    const westDrop = wx < -108 ? THREE.MathUtils.smoothstep(wx, -138.0, -108.0) : 1.0;
    let h = hAndr * northSkirt * southSkirt * westDrop;
    const onWalkRamp = wx >= -85 && wx <= -31.5 && wz >= 58.4 && wz <= 77.6;
    const onChurchTop = Math.hypot(wx + 96.5, wz - 67) <= 14.5;
    if (onWalkRamp || onChurchTop) {
      h = Math.max(0, (onChurchTop ? 18.0 : hAndr) - 0.16);
    } else if (h > 0.35) {
      h += Math.sin(wx * 0.21 + wz * 0.19) * 0.55 * Math.min(1, h / 8);
    }
    return Math.max(0, h);
  };

  // Instanced snowy mountain pine trees & granite boulders along both mountain flanks (grounded to exact slope)
  const mountainPines: [number, number][] = [
    // Andriivskyi Mountain North Slope (visible from Хорива / Андреевская)
    [-50, 79.4], [-58, 79.6], [-66, 79.5], [-74, 79.2],
    [-82, 79.5], [-91, 80.1], [-101, 79.8], [-110, 78.8],
    // Andriivskyi Mountain South Slope & Western Crest
    [-46, 52.2], [-55, 50.8], [-64, 49.6], [-73, 51.0],
    [-82, 48.8], [-92, 47.4], [-103, 49.5], [-114, 62.0],
    [-117, 71.5], [-122, 57.5],
    // Alley of Heroes Mountain Slopes (strictly z: -219..-191, clear of Opera!)
    [-54, -193.0], [-62, -191.5], [-71, -192.0], [-80, -191.5],
    [-90, -192.0], [-101, -194.5], [-55, -217.5], [-64, -218.5],
    [-74, -219.0], [-84, -218.5], [-96, -218.0], [-107, -206.0],
  ];
  const mTrunkGeo = track(new THREE.CylinderGeometry(0.16, 0.24, 2.8, 6));
  const mConeGeo = track(new THREE.ConeGeometry(1.5, 4.2, 8));
  const mSnowGeo = track(new THREE.ConeGeometry(1.38, 1.85, 8));
  const mTrunks = new THREE.InstancedMesh(mTrunkGeo, trunkMat, mountainPines.length);
  const mCones = new THREE.InstancedMesh(mConeGeo, pineGreenMat, mountainPines.length);
  const mSnows = new THREE.InstancedMesh(mSnowGeo, snowMat, mountainPines.length);
  const mDummy = new THREE.Object3D();
  mountainPines.forEach(([px, pz], i) => {
    const py = pz < 0 ? getAlleyMountainHeight(px, pz) : getAndrMountainHeight(px, pz);
    const s = 0.8 + ((i * 7) % 5) * 0.1;
    mDummy.rotation.set(0, i * 0.9, 0);
    mDummy.scale.setScalar(s);
    mDummy.position.set(px, py + 0.55 * s, pz);
    mDummy.updateMatrix();
    mTrunks.setMatrixAt(i, mDummy.matrix);

    mDummy.position.set(px, py + 2.85 * s, pz);
    mDummy.updateMatrix();
    mCones.setMatrixAt(i, mDummy.matrix);

    mDummy.position.set(px, py + 4.0 * s, pz);
    mDummy.updateMatrix();
    mSnows.setMatrixAt(i, mDummy.matrix);
  });
  [mTrunks, mCones, mSnows].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    root.add(m);
  });

  // Snow-dusted granite boulders embedded on steep mountain slopes
  const boulderGeo = track(new THREE.DodecahedronGeometry(1.25, 0));
  const boulders: [number, number, number][] = [
    [-48, 80.5, 1.1], [-63, 80.2, 1.35], [-77, 80.4, 1.2], [-96, 80.8, 1.4],
    [-58, 53.5, 1.2], [-76, 52.8, 1.3], [-108, 76.2, 1.35],
    [-60, -193.8, 1.15], [-78, -192.8, 1.25], [-92, -217.2, 1.3],
  ];
  const mBoulders = new THREE.InstancedMesh(boulderGeo, graniteMat, boulders.length);
  boulders.forEach(([bx, bz, sc], i) => {
    const by = bz < 0 ? getAlleyMountainHeight(bx, bz) : getAndrMountainHeight(bx, bz);
    mDummy.position.set(bx, by - 0.15, bz);
    mDummy.rotation.set(i * 0.4, i * 1.1, i * 0.25);
    mDummy.scale.set(sc * 1.3, sc * 0.72, sc);
    mDummy.updateMatrix();
    mBoulders.setMatrixAt(i, mDummy.matrix);
  });
  mBoulders.instanceMatrix.needsUpdate = true;
  mBoulders.computeBoundingSphere();
  root.add(mBoulders);

  // Vernissage / Art & Gift Stalls along Andriivskyi Descent
  const addVernissageStall = (sx: number, sy: number, sz: number, withShop: boolean) => {
    const st = new THREE.Group();
    st.position.set(sx, sy, sz);
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 2.5, 2.2)), warmWoodMat);
    body.position.set(0, 1.25, 0);
    body.castShadow = true;
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.25, 2.6)), snowMat);
    roof.position.set(0, 2.65, 0);
    const artBoard = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 1.2, 0.08)), ornamentGoldMat);
    artBoard.position.set(-0.9, 1.4, 1.15);
    const vaseRed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 8)), ornamentRedMat);
    vaseRed.position.set(0.8, 1.25, 0.9);
    const vendor = createNpcPerson({ coatColor: 0x7c2d12, apronColor: 0xfde047, hatColor: 0xfef3c7, yaw: 0 });
    vendor.group.position.set(0.2, 0.08, 0.4);
    disposables.push(vendor);
    st.add(body, roof, artBoard, vaseRed, vendor.group);
    root.add(st);
    colliders.push({ minX: sx - 1.9, maxX: sx + 1.9, minZ: sz - 1.2, maxZ: sz + 1.2, minY: sy - 0.5, maxY: sy + 4 });
    if (withShop) {
      shopZones.push({
        x: sx,
        y: sy,
        z: sz + 2.2,
        radius: 3.6,
        info: {
          shopId: 'andriivskyi_vernissage',
          title: 'Вернісаж на Андріївському узвозі',
          cashierName: 'Майстриня Ірина',
          items: [
            { id: 'gift_roses', name: 'Букет троянд для Насті', price: 240, hpRestore: 0, kind: 'gift', giftId: 'roses' },
            { id: 'gift_bear', name: 'Плюшевий ведмедик для Насті', price: 320, hpRestore: 0, kind: 'gift', giftId: 'bear' },
            { id: 'gift_scarf', name: 'Теплий святковий шарф Насті', price: 180, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
            { id: 'uzviz_glint', name: 'Зігріваючий узвар з корицею', price: 65, hpRestore: 25, kind: 'drink' },
          ],
        },
      });
    }
  };

  addVernissageStall(-41.0, 1.4, 60.5, true);
  addVernissageStall(-66.0, 13.7, 74.5, false);
  addVernissageStall(-80.0, 17.5, 74.5, false);

  // =========================================================================
  // 4B. CASTLE OF RICHARD THE LIONHEART («Замок Річарда Левове Серце»)
  //     South Spur of Andriivskyi Descent (x: -64..-52, z: 44..59, walkable terrace y ~ 10.6..11.4)
  // =========================================================================
  const tCastY = (() => {
    const tc = THREE.MathUtils.clamp((-32 - -58.0) / 52, 0, 1);
    return tc * tc * (3 - 2 * tc) * 18.0;
  })();
  const richardBrickMat = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78 }));
  const richardRoofMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
  const richardSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.richardCastleSign,
      emissiveMap: textures.richardCastleSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const castleGrp = new THREE.Group();
  castleGrp.position.set(-58.0, tCastY, 53.0);
  // Retaining stone deck terrace at (x: -64..-52, z: 48..59)
  const castPodium = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 11.4, 10.6)), graniteMat);
  castPodium.position.set(0, -5.75, 0.3);
  const castDeck = new THREE.Mesh(track(new THREE.BoxGeometry(12.4, 0.24, 10.8)), cobbleSlopeMat);
  castDeck.position.set(0, -0.05, 0.3);
  castDeck.receiveShadow = true;
  // Gothic Brick Main Keep + Corner Octagonal Tower + Spire (at south edge z = 46..49)
  const castKeep = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 12.2, 5.2)), richardBrickMat);
  castKeep.position.set(0, 6.1, -6.2);
  castKeep.castShadow = true;
  const castTurret = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 2.25, 16.5, 8)), richardBrickMat);
  castTurret.position.set(4.1, 8.2, -5.4);
  const castSpire = new THREE.Mesh(track(new THREE.ConeGeometry(2.5, 5.6, 8)), richardRoofMat);
  castSpire.position.set(4.1, 19.2, -5.4);
  const castSideTower = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.65, 14.0, 8)), richardBrickMat);
  castSideTower.position.set(-4.4, 7.0, -5.6);
  const castSideSpire = new THREE.Mesh(track(new THREE.ConeGeometry(1.85, 3.8, 8)), richardRoofMat);
  castSideSpire.position.set(-4.4, 15.8, -5.6);
  // Glowing Gothic Lancet Windows + Sign
  [-2.2, 0, 2.2].forEach((wx) => {
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.4, 0.25)), warmGlassMat);
    win.position.set(wx, 5.4, -3.55);
    const win2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 2.0, 0.25)), warmGlassMat);
    win2.position.set(wx, 9.2, -3.55);
    castleGrp.add(win, win2);
  });
  const castSign = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.15, 0.2)), richardSignMat);
  castSign.position.set(0, 2.55, -3.5);
  // Balcony parapets along east/west edge of terrace
  [-5.9, 5.9].forEach((rx) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.95, 10.6)), graniteMat);
    rail.position.set(rx, 0.48, 0.3);
    castleGrp.add(rail);
  });
  castleGrp.add(castPodium, castDeck, castKeep, castTurret, castSpire, castSideTower, castSideSpire, castSign);
  root.add(castleGrp);
  colliders.push({ minX: -64.2, maxX: -51.8, minZ: 43.2, maxZ: 49.5, minY: 0, maxY: 34 });
  colliders.push({ minX: -64.2, maxX: -63.5, minZ: 48.0, maxZ: 59.0, minY: tCastY - 1, maxY: tCastY + 3 });
  colliders.push({ minX: -52.5, maxX: -51.8, minZ: 48.0, maxZ: 59.0, minY: tCastY - 1, maxY: tCastY + 3 });
  registerLight(-58.0, tCastY + 4.5, 52.5, 0xffb366, 5.6, 22, 1.4, 1.6);
  addLocalBench(-55.5, tCastY, 54.0, -Math.PI * 0.5);

  // Baroque St. Andrew's Church («Андріївська церква») at (-98, 18, 67)
  const stChurch = new THREE.Group();
  stChurch.position.set(-98.0, 18.0, 67.0);
  const stStylobate = new THREE.Mesh(track(new THREE.BoxGeometry(13.5, 1.6, 15.0)), creamStoneMat);
  stStylobate.position.set(0, 0.8, 0);
  stStylobate.receiveShadow = true;
  const stMainBody = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 7.6, 12.0)), turquoiseMat);
  stMainBody.position.set(0, 5.4, 0);
  stMainBody.castShadow = true;
  // White Baroque pilasters around church
  for (let px = -4.2; px <= 4.2; px += 4.2) {
    [-6.05, 6.05].forEach((pz) => {
      const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 7.8, 0.25)), creamStoneMat);
      pil.position.set(px, 5.4, pz);
      stChurch.add(pil);
    });
  }
  const stCornice = new THREE.Mesh(track(new THREE.BoxGeometry(11.4, 0.65, 12.8)), creamStoneMat);
  stCornice.position.set(0, 9.4, 0);
  // Central Baroque Emerald & Gold Dome
  const cDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 2.7, 3.8, 16)), turquoiseMat);
  cDrum.position.set(0, 11.4, 0);
  const cDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(2.75, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68)),
    emeraldDomeMat,
  );
  cDome.position.set(0, 13.6, 0);
  const cCupola = new THREE.Mesh(track(new THREE.ConeGeometry(0.8, 2.2, 12)), goldMat);
  cCupola.position.set(0, 16.5, 0);
  const cCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.5, 0.12)), goldMat);
  cCross.position.set(0, 18.0, 0);
  stChurch.add(stStylobate, stMainBody, stCornice, cDrum, cDome, cCupola, cCross);

  // 4 Corner Turret Cupolas
  [
    [-4.2, -4.6],
    [4.2, -4.6],
    [-4.2, 4.6],
    [4.2, 4.6],
  ].forEach(([tx, tz]) => {
    const tDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.05, 2.4, 12)), turquoiseMat);
    tDrum.position.set(tx, 10.7, tz);
    const tDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68)),
      emeraldDomeMat,
    );
    tDome.position.set(tx, 12.1, tz);
    const tSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.28, 1.4, 8)), goldMat);
    tSpire.position.set(tx, 13.5, tz);
    stChurch.add(tDrum, tDome, tSpire);
  });

  const stSignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 6.2)), stAndrewSignMat);
  stSignBoard.position.set(6.9, 2.6, 0);
  stChurch.add(stSignBoard);
  root.add(stChurch);
  registerLight(-88, 21.5, 67, 0xffe4b5, 6.2, 26, 1.4, 1.8);
  colliders.push({ minX: -104.8, maxX: -91.2, minZ: 59.4, maxZ: 74.6, minY: 16.5, maxY: 36 });
  addLocalBench(-88.0, 18, 56.5, 0);
  addLocalBench(-88.0, 18, 77.5, Math.PI);

  // =========================================================================
  // 4C. ST. MICHAEL'S GOLDEN-DOMED MONASTERY («Михайлівський Золотоверхий собор»)
  //     Upper Volodymyrska Plateau (-107.5, 26.0, 7.5), adjacent to St. Michael's Bell Tower
  // =========================================================================
  const stMichaelBlueMat = track(new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.6, metalness: 0.08 }));
  const stMichaelSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.stMichaelSign,
      emissiveMap: textures.stMichaelSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const stMichaelPaving = new THREE.Mesh(track(new THREE.BoxGeometry(36.0, 0.24, 34.0)), cobbleSlopeMat);
  stMichaelPaving.position.set(-94.0, 25.9, -2.0);
  stMichaelPaving.receiveShadow = true;
  root.add(stMichaelPaving);

  const stMichaelGrp = new THREE.Group();
  stMichaelGrp.position.set(-107.5, 26.0, 7.5);
  const smBase = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 8.2, 12.2)), stMichaelBlueMat);
  smBase.position.set(0, 4.1, 0);
  smBase.castShadow = true;
  const smCornice = new THREE.Mesh(track(new THREE.BoxGeometry(11.3, 0.55, 12.7)), creamStoneMat);
  smCornice.position.set(0, 8.4, 0);
  // White Baroque pilasters on East courtyard facade + glowing windows
  [-3.8, 0, 3.8].forEach((wz) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 8.0, 0.65)), creamStoneMat);
    pil.position.set(5.45, 4.1, wz);
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 2.2, 1.0)), warmGlassMat);
    win.position.set(5.42, 4.4, wz + (wz === 3.8 ? -1.9 : 1.9));
    stMichaelGrp.add(pil, win);
  });
  const smSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.15, 6.4)), stMichaelSignMat);
  smSign.position.set(5.65, 2.5, 0);
  // 5 Gleaming Golden Pear-Shaped Baroque Domes + Crosses
  [[0, 0, 2.35, 3.2], [-3.3, -3.5, 1.25, 2.1], [3.3, -3.5, 1.25, 2.1], [-3.3, 3.5, 1.25, 2.1], [3.3, 3.5, 1.25, 2.1]].forEach(([dx, dz, r, h]) => {
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(r * 0.82, r * 0.88, h, 12)), creamStoneMat);
    drum.position.set(dx, 8.6 + h * 0.5, dz);
    const dome = new THREE.Mesh(
      track(new THREE.SphereGeometry(r, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.7)),
      goldMat,
    );
    dome.position.set(dx, 8.6 + h + r * 0.35, dz);
    const spire = new THREE.Mesh(track(new THREE.ConeGeometry(r * 0.25, 1.4, 8)), goldMat);
    spire.position.set(dx, 8.6 + h + r * 1.35, dz);
    stMichaelGrp.add(drum, dome, spire);
  });
  stMichaelGrp.add(smBase, smCornice, smSign);
  root.add(stMichaelGrp);
  colliders.push({ minX: -113.2, maxX: -101.8, minZ: 1.2, maxZ: 13.8, minY: 25.0, maxY: 46.0 });
  registerLight(-99.5, 30.0, 7.5, 0xfde047, 6.0, 28, 1.3, 1.8);
  addLocalBench(-96.0, 26.0, 9.0, Math.PI * 0.5);

  // =========================================================================
  // 5. FOUR ILLUMINATED WINTER BUS STOPS ("ЗУПИНКА АВТОБУСА № 62")
  // =========================================================================
  const busStopSignMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.busStopSign,
      emissiveMap: textures.busStopSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  const stopConfigs: { x: number; z: number; rotY: number }[] = [
    { x: 22.1, z: -158.0, rotY: Math.PI * 0.5 },  // Maidan Nezalezhnosti / South
    { x: 33.2, z: 18.5, rotY: -Math.PI * 0.5 },   // Poshtova / Pedestrian Bridge
    { x: 22.1, z: 74.0, rotY: Math.PI * 0.5 },    // Ukrsibbank / Andriivska
    { x: 22.1, z: 214.0, rotY: Math.PI * 0.5 },   // Kontraktova Square
  ];

  stopConfigs.forEach(({ x, z, rotY }, idx) => {
    const sh = new THREE.Group();
    sh.position.set(x, 0, z);
    sh.rotation.y = rotY;
    // Back glass panel + 2 slim pillars + roof + yellow bus stop pylon + bench
    const backG = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 2.35, 0.1)), clearGlassMat);
    backG.position.set(0, 1.35, -0.58);
    [-1.65, 1.65].forEach((px) => {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.6, 0.12)), darkIronMat);
      post.position.set(px, 1.3, -0.58);
      sh.add(post);
    });
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.14, 1.5)), darkIronMat);
    roof.position.set(0, 2.65, -0.05);
    const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(3.84, 0.08, 1.54)), snowMat);
    roofSnow.position.set(0, 2.75, -0.05);
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.12, 0.45)), warmWoodMat);
    seat.position.set(0, 0.48, -0.25);
    const pylonPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 3.0, 8)), darkIronMat);
    pylonPost.position.set(2.05, 1.5, 0.15);
    const signBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.65, 0.12)), busStopSignMat);
    signBox.position.set(2.05, 2.85, 0.15);

    // Waiting commuter NPC at stops 1 and 2
    if (idx === 1 || idx === 2) {
      const waiter = createNpcPerson({
        coatColor: idx === 1 ? 0x1e3a5f : 0x7c2d12,
        hatColor: idx === 1 ? 0xf59e0b : 0x38bdf8,
        yaw: 0,
      });
      waiter.group.position.set(-0.9, 0.08, 0.15);
      disposables.push(waiter);
      sh.add(waiter.group);
    }

    sh.add(backG, roof, roofSnow, seat, pylonPost, signBox);
    root.add(sh);
    benchSpots.push({ x, y: 0, z, yaw: rotY });
  });

  scene.add(root);

  let bellRingTimer = 0;

  return {
    setMaidanTrainOffset: () => {},
    isNearMaidanMetroTrain: () => false,
    setKhreshchatykTrainOffset: () => {},
    isNearKhreshchatykMetroTrain: () => false,
    isNearMemorialBell: (pos: THREE.Vector3) => {
      return pos.y > 10.5 && Math.hypot(pos.x + 88.3, pos.z + 215.0) < 3.6;
    },
    ringMemorialBell: () => {
      bellRingTimer = 4.2;
    },
    update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => {

      // Candle flame flicker only when player is on South/Alley half of the city
      if (playerPos.z < -140) {
        for (let i = 0; i < candleFlameMeshes.length; i++) {
          const s = 0.85 + Math.sin(timeSec * (10 + (i % 5) * 2.5) + i) * 0.25;
          candleFlameMeshes[i].scale.set(1, s, 1);
        }
      }

      if (bellRingTimer > 0) {
        bellRingTimer = Math.max(0, bellRingTimer - dt);
        bellPivot.rotation.z = Math.sin(timeSec * 9.5) * 0.42 * (bellRingTimer / 4.2);
      } else {
        bellPivot.rotation.z = THREE.MathUtils.damp(bellPivot.rotation.z, 0, 5, dt);
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
