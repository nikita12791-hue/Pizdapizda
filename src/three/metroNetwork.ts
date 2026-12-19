import * as THREE from 'three';
import type { MetroStationId } from '../types/scene';
import type { KyivTextureLibrary } from './textures';
import { groundHeightAt } from './worldTerrain';

export interface MetroNetworkRig {
  setRideState: (
    riding: boolean,
    fromStation: MetroStationId | null,
    toStation: MetroStationId | null,
    progress: number,
    outPos: THREE.Vector3,
    outForward: THREE.Vector3,
  ) => void;
  update: (dt: number, elapsedSec: number, riding?: boolean) => void;
  dispose: () => void;
}

export const UNIFIED_METRO_LOOP_ORDER: MetroStationId[] = [
  'universytet',
  'zoo',
  'tarasa_shevchenka',
  'obolon',
  'vyshgorod',
  'troieshchyna',
  'art_zavod',
  'boryspil',
  'hydropark',
  'dnipro',
  'kontraktova',
  'poshtova',
  'maidan',
  'khreshchatyk',
  'lypky',
  'arsenalna',
  'vydubychi',
  'osokorky',
  'vasylkivska',
  'demiivska',
  'olimpiyska',
  'bessarabska',
  'teatralna',
  'vdng',
  'ipodrom',
  'zhuliany',
  'vokzalna',
];

// Single unbroken elevated, car-free railway viaduct loop connecting ALL 27 Kyiv Metro stations
const STATION_WORLD_TRACK_ANCHOR: Record<MetroStationId, [number, number, number]> = {
  universytet: [-206.0, 18.0, 110.5],
  zoo: [-196.0, 4.5, 240.0],
  tarasa_shevchenka: [-92.0, 4.5, 306.0],
  obolon: [28.0, 9.0, 510.0],
  vyshgorod: [120.0, 6.5, 586.0],
  troieshchyna: [416.0, 6.5, 420.0],
  art_zavod: [414.0, 6.5, 286.0],
  boryspil: [262.0, 4.5, 237.6],
  hydropark: [163.0, 4.5, 237.6],
  dnipro: [47.0, 4.5, 223.0],
  kontraktova: [47.0, 4.5, 186.0],
  poshtova: [47.0, 4.5, 34.0],
  maidan: [47.0, 4.5, -156.0],
  khreshchatyk: [47.0, 4.5, -204.0],
  lypky: [76.0, 6.5, -212.0],
  arsenalna: [104.2, 13.5, -284.0],
  vydubychi: [104.0, 11.2, -398.0],
  osokorky: [248.0, 4.5, -398.0],
  demiivska: [-18.0, 4.5, -540.0],
  vasylkivska: [-62.0, 4.5, -784.0],
  olimpiyska: [-64.2, 4.5, -345.0],
  bessarabska: [-49.0, 4.5, -298.0],
  teatralna: [-62.0, 4.5, -242.0],
  vdng: [-124.0, 4.5, -326.0],
  ipodrom: [-162.0, 4.5, -424.0],
  zhuliany: [-254.0, 4.5, -238.0],
  vokzalna: [-172.0, 4.5, -204.0],
};

function findClosestT(curve: THREE.CatmullRomCurve3, wx: number, wz: number, samples = 900): number {
  let bestT = 0;
  let bestDistSq = Infinity;
  const p = new THREE.Vector3();
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    curve.getPointAt(t, p);
    const dx = p.x - wx;
    const dz = p.z - wz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestT = t;
    }
  }
  return bestT;
}

function shouldSkipViaductPier(x: number, z: number): boolean {
  // Hydropark main road under Міст Метро (x = 182, z > 225)
  if (x >= 176.5 && x <= 187.5 && z >= 225.0) return true;
  // North Ice Track Ramp (z: 105..118, x: 34..54)
  if (x >= 34.0 && x <= 54.0 && z >= 105.0 && z <= 118.0) return true;
  // Pedestrian Bridge, River Port Pier, Ship Gangway, Helipad, South Ice Ramp & Founders Pier zone (z: -90..+12)
  if (x >= 38.0 && x <= 56.0 && z >= -90.0 && z <= 12.0) return true;
  // Clear TV Tower plaza & connector road (z: 336..374, x: -198..-44)
  if (Math.hypot(x + 175.0, z - 355.0) < 23.0) return true;
  if (x >= -196.0 && x <= -44.0 && z >= 346.0 && z <= 364.0) return true;
  // Clear Pagorby pedestrian/car corridor & Podil North connector roads (z: 402..452)
  if (x >= -176.0 && x <= 32.0 && z >= 402.0 && z <= 452.0) return true;
  // Clear Zhuliany airport road (z: -276..-260)
  if (x >= -276.0 && x <= -40.0 && z >= -276.0 && z <= -260.0) return true;
  // Clear Boryspil causeway road & north promenade (x: 218..296, z: 176..234)
  if (x >= 218.0 && x <= 296.0 && z >= 176.0 && z <= 198.0) return true;
  if (x >= 254.0 && x <= 278.0 && z >= 186.0 && z <= 234.0) return true;
  // Clear Paton Bridge deck (x: 34..228, z: -389..-367)
  if (x >= 34.0 && x <= 228.0 && z >= -389.0 && z <= -367.0) return true;
  // Clear Troieshchyna EW roads (z = 368, 456, 532) & NS road (x = 276)
  if (x >= 248.0 && x <= 520.0 && ((z >= 360.0 && z <= 376.0) || (z >= 448.0 && z <= 464.0) || (z >= 524.0 && z <= 540.0))) {
    return true;
  }
  if (x >= 268.0 && x <= 284.0 && z >= 575.0 && z <= 596.0) return true;
  // Clear Obolon embankment promenade, road & Park Natalka approach
  if (x >= 32.0 && x <= 66.0 && z >= 458.0 && z <= 574.0) return true;
  // Clear NS x=-40 road (-44..-36), Podil/center crossings (z=324, 355, 408; x=-70, -48, -11), and msBypassNorth
  if (x >= -45.5 && x <= -34.5 && z >= -396.0 && z <= -148.0) return true;
  if (x >= -268.0 && x <= -170.0 && z >= 190.0 && z <= 202.0) return true;
  if (z >= 318.0 && z <= 330.0 && x >= -82.0 && x <= -64.0) return true;
  if (z >= 390.0 && z <= 426.0 && x >= -62.0 && x <= 0.0) return true;
  // Clear car avenue under viaducts for VDNG (-354..-336), Vokzalna (-183..-167), Zoo (237..251)
  if (x <= -114.0 && ((z >= -354.0 && z <= -336.0) || (z >= -183.0 && z <= -167.0) || (z >= 237.0 && z <= 251.0))) {
    return true;
  }
  // Clear Ocean Plaza <-> Holosiivskyi Forest link walkway (z=-660), Demiivska road & JK «Веселка» east metro walkway
  if (x >= -36.5 && x <= -27.5 && z >= -667.0 && z <= -653.0) return true;
  if (x >= -36.5 && x <= -15.0 && z >= -553.0 && z <= -535.0) return true;
  if (x >= -82.0 && x <= -58.0 && z >= -792.0 && z <= -776.0) return true;
  return false;
}

function buildTrackViaduct(
  curve: THREE.CatmullRomCurve3,
  samples: number,
  root: THREE.Group,
  disposables: { dispose: () => void }[],
  mats: {
    rail: THREE.Material;
    sleeper: THREE.Material;
    ballast: THREE.Material;
    viaductDeck: THREE.Material;
    pier: THREE.Material;
    thirdRail: THREE.Material;
  },
) {
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // Continuous Concrete Viaduct Box Girder (closed loop)
  const deckShape = new THREE.Shape();
  deckShape.moveTo(-2.15, -0.58);
  deckShape.lineTo(2.15, -0.58);
  deckShape.lineTo(2.15, 0.12);
  deckShape.lineTo(1.88, 0.12);
  deckShape.lineTo(1.88, 0.38);
  deckShape.lineTo(1.68, 0.38);
  deckShape.lineTo(1.68, -0.02);
  deckShape.lineTo(-1.68, -0.02);
  deckShape.lineTo(-1.68, 0.38);
  deckShape.lineTo(-1.88, 0.38);
  deckShape.lineTo(-1.88, 0.12);
  deckShape.lineTo(-2.15, 0.12);
  deckShape.closePath();

  const deckGeo = track(
    new THREE.ExtrudeGeometry(deckShape, {
      steps: samples,
      extrudePath: curve,
      bevelEnabled: false,
    }),
  );
  const deckMesh = new THREE.Mesh(deckGeo, mats.viaductDeck);
  deckMesh.receiveShadow = true;
  deckMesh.castShadow = true;
  root.add(deckMesh);

  // Crushed stone ballast ribbon along viaduct center
  const ballastShape = new THREE.Shape();
  ballastShape.moveTo(-1.32, -0.02);
  ballastShape.lineTo(1.32, -0.02);
  ballastShape.lineTo(1.12, 0.11);
  ballastShape.lineTo(-1.12, 0.11);
  ballastShape.closePath();

  const ballastGeo = track(
    new THREE.ExtrudeGeometry(ballastShape, {
      steps: samples,
      extrudePath: curve,
      bevelEnabled: false,
    }),
  );
  const ballastMesh = new THREE.Mesh(ballastGeo, mats.ballast);
  ballastMesh.receiveShadow = true;
  root.add(ballastMesh);

  // Twin Steel Running Rails + Side Power Third Rail along the entire closed loop
  const leftRailPts: THREE.Vector3[] = [];
  const rightRailPts: THREE.Vector3[] = [];
  const powerRailPts: THREE.Vector3[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();

  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan);
    side.crossVectors(tan, up).normalize();
    leftRailPts.push(pt.clone().addScaledVector(side, -0.76).add(new THREE.Vector3(0, 0.18, 0)));
    rightRailPts.push(pt.clone().addScaledVector(side, 0.76).add(new THREE.Vector3(0, 0.18, 0)));
    powerRailPts.push(pt.clone().addScaledVector(side, 1.24).add(new THREE.Vector3(0, 0.24, 0)));
  }

  const leftCurve = new THREE.CatmullRomCurve3(leftRailPts, true, 'catmullrom', 0.25);
  const rightCurve = new THREE.CatmullRomCurve3(rightRailPts, true, 'catmullrom', 0.25);
  const powerCurve = new THREE.CatmullRomCurve3(powerRailPts, true, 'catmullrom', 0.25);

  const railLeft = new THREE.Mesh(track(new THREE.TubeGeometry(leftCurve, samples, 0.068, 6, true)), mats.rail);
  const railRight = new THREE.Mesh(track(new THREE.TubeGeometry(rightCurve, samples, 0.068, 6, true)), mats.rail);
  const railThird = new THREE.Mesh(track(new THREE.TubeGeometry(powerCurve, samples, 0.055, 5, true)), mats.thirdRail);
  root.add(railLeft, railRight, railThird);

  // Instanced Sleepers every ~1.2m around the entire loop
  const totalLen = curve.getLength();
  const sleeperCount = Math.floor(totalLen / 1.2);
  const sleeperGeo = track(new THREE.BoxGeometry(2.15, 0.08, 0.26));
  const instSleepers = new THREE.InstancedMesh(sleeperGeo, mats.sleeper, sleeperCount);
  const dummy = new THREE.Object3D();
  const lookTarget = new THREE.Vector3();

  for (let i = 0; i < sleeperCount; i++) {
    const t = i / sleeperCount;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan);
    dummy.position.set(pt.x, pt.y + 0.12, pt.z);
    lookTarget.copy(dummy.position).add(tan);
    dummy.lookAt(lookTarget);
    dummy.updateMatrix();
    instSleepers.setMatrixAt(i, dummy.matrix);
  }
  instSleepers.instanceMatrix.needsUpdate = true;
  instSleepers.computeBoundingSphere();
  root.add(instSleepers);

  // Instanced Concrete Viaduct Support Piers down to terrain/riverbed
  const pierInterval = 18.0;
  const maxPiers = Math.floor(totalLen / pierInterval);
  const pierMatrices: THREE.Matrix4[] = [];
  for (let i = 0; i < maxPiers; i++) {
    const t = (i + 0.5) / maxPiers;
    curve.getPointAt(t, pt);
    if (shouldSkipViaductPier(pt.x, pt.z)) continue;
    const gY = groundHeightAt(pt.x, pt.z, pt.y);
    const botY = Math.min(gY - 0.8, -3.0);
    const topY = pt.y - 0.55;
    const h = topY - botY;
    if (h <= 0.7) continue;
    curve.getTangentAt(t, tan);
    dummy.position.set(pt.x, (topY + botY) * 0.5, pt.z);
    lookTarget.set(pt.x + tan.x, dummy.position.y, pt.z + tan.z);
    dummy.lookAt(lookTarget);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    pierMatrices.push(dummy.matrix.clone());
  }
  if (pierMatrices.length > 0) {
    const pierGeo = track(new THREE.BoxGeometry(1.55, 1, 0.95));
    const instPiers = new THREE.InstancedMesh(pierGeo, mats.pier, pierMatrices.length);
    for (let i = 0; i < pierMatrices.length; i++) {
      instPiers.setMatrixAt(i, pierMatrices[i]);
    }
    instPiers.instanceMatrix.needsUpdate = true;
    instPiers.computeBoundingSphere();
    instPiers.castShadow = true;
    instPiers.receiveShadow = true;
    root.add(instPiers);
  }
}

export function createMetroNetwork(
  scene: THREE.Scene,
  _sharedMats?: unknown,
  textures?: KyivTextureLibrary,
): MetroNetworkRig {
  let isCurrentlyRiding = false;
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // Materials
  const railMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.brushedTitanium,
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.88,
    }),
  );
  const sleeperMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.woodTimber,
      color: 0x6b513d,
      roughness: 0.9,
    }),
  );
  const ballastMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.ballastGravel,
      color: 0x8291a6,
      roughness: 0.95,
    }),
  );
  const viaductMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.graniteWall,
      color: 0x94a3b8,
      roughness: 0.72,
      metalness: 0.14,
    }),
  );
  const pierMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.graniteWall,
      color: 0x738296,
      roughness: 0.8,
    }),
  );
  const thirdRailMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.4 }),
  );
  const carBlueMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.brushedTitanium,
      color: 0x2563eb,
      roughness: 0.35,
      metalness: 0.28,
    }),
  );
  const carGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.55 }));
  const carRoofMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.roofSlate,
      color: 0xe2e8f0,
      roughness: 0.4,
      metalness: 0.25,
    }),
  );
  const carGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.75,
      roughness: 0.12,
    }),
  );
  const interiorWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.woodTimber,
      color: 0x5c6878,
      roughness: 0.7,
    }),
  );
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.marbleFloor,
      color: 0xcbd5e1,
      roughness: 0.55,
    }),
  );
  const headLightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 2.0,
    }),
  );

  // ============================================================================
  // UNIFIED CLOSED KYIV METRO VIADUCT LOOP (Zero Road Overlaps, Gentle Slopes)
  // ============================================================================
  const masterLoopCurve = new THREE.CatmullRomCurve3(
    [
      // 1. Університет (x: -224..-190 @ y=18.0, z=110.5) -> Політехнічна (Зоопарк)
      new THREE.Vector3(-224.0, 18.0, 110.5),
      new THREE.Vector3(-206.0, 18.0, 110.5),
      new THREE.Vector3(-190.0, 18.0, 110.5),
      new THREE.Vector3(-186.0, 17.5, 118.0),
      new THREE.Vector3(-190.0, 15.8, 136.0),
      new THREE.Vector3(-196.0, 13.0, 165.0),
      new THREE.Vector3(-196.0, 9.6, 196.0), // Clear overpass above msBypassNorth
      new THREE.Vector3(-196.0, 4.5, 224.0),
      new THREE.Vector3(-196.0, 4.5, 240.0),
      new THREE.Vector3(-196.0, 4.5, 256.0),
      // 2. Політехнічна -> Тараса Шевченка -> Оболонь (Парк «Наталка») -> Вишгород
      new THREE.Vector3(-168.0, 4.5, 286.0),
      new THREE.Vector3(-126.0, 4.5, 306.0),
      new THREE.Vector3(-108.0, 4.5, 306.0),
      new THREE.Vector3(-92.0, 4.5, 306.0),
      new THREE.Vector3(-76.0, 4.5, 306.0),
      new THREE.Vector3(-58.0, 6.0, 312.0),
      new THREE.Vector3(-56.0, 9.0, 328.0), // Smooth overpass east of NS x=-70 & above EW z=324
      new THREE.Vector3(-64.0, 9.0, 355.0), // Clear overpass east of TV Tower & EW z=355
      new THREE.Vector3(-54.0, 9.0, 396.0), // Clear overpass above NS x=-48
      new THREE.Vector3(-42.0, 9.0, 408.0), // Clear overpass above EW z=408
      new THREE.Vector3(-11.0, 9.0, 422.0), // Clear overpass above NS x=-11
      new THREE.Vector3(24.0, 9.0, 456.0),
      new THREE.Vector3(28.0, 9.0, 492.0),
      new THREE.Vector3(28.0, 9.0, 510.0),
      new THREE.Vector3(28.0, 9.0, 528.0),
      new THREE.Vector3(38.0, 9.0, 548.0),
      new THREE.Vector3(58.0, 9.0, 566.0), // Clear overpass above obolonRoad (x:52..64)
      new THREE.Vector3(88.0, 6.8, 586.0),
      new THREE.Vector3(104.0, 6.5, 586.0),
      new THREE.Vector3(120.0, 6.5, 586.0),
      new THREE.Vector3(136.0, 6.5, 586.0),
      // 2B. Вишгород -> Троєщина (піднято над NS x=276 і поперечними дорогами z=532, 456, 368!) -> Арт-завод
      new THREE.Vector3(236.0, 7.2, 586.0),
      new THREE.Vector3(276.0, 9.2, 586.0), // Clear overpass above Tro NS x=276
      new THREE.Vector3(316.0, 7.0, 586.0),
      new THREE.Vector3(398.0, 6.5, 586.0),
      new THREE.Vector3(416.0, 6.8, 578.0),
      new THREE.Vector3(416.0, 9.4, 532.0), // Clear overpass over EW avenue z=532
      new THREE.Vector3(416.0, 6.8, 492.0),
      new THREE.Vector3(416.0, 9.4, 456.0), // Clear overpass over EW avenue z=456
      new THREE.Vector3(416.0, 6.5, 436.0),
      new THREE.Vector3(416.0, 6.5, 420.0),
      new THREE.Vector3(416.0, 6.5, 404.0),
      new THREE.Vector3(416.0, 9.4, 368.0), // Clear overpass over EW avenue z=368
      new THREE.Vector3(414.0, 6.8, 326.0),
      new THREE.Vector3(414.0, 6.5, 302.0),
      new THREE.Vector3(414.0, 6.5, 286.0),
      new THREE.Vector3(414.0, 6.5, 270.0),
      new THREE.Vector3(412.0, 5.4, 254.0),
      new THREE.Vector3(388.0, 4.5, 238.0), // Runs cleanly 38m north of Boryspil runway (ends z=200)!
      new THREE.Vector3(332.0, 4.5, 237.6),
      // 3. Бориспіль (KBP) -> Гідропарк -> Дніпро -> Контрактова -> Поштова
      new THREE.Vector3(278.0, 4.5, 237.6),
      new THREE.Vector3(262.0, 4.5, 237.6),
      new THREE.Vector3(246.0, 4.5, 237.6),
      new THREE.Vector3(198.0, 4.5, 237.6),
      new THREE.Vector3(179.0, 4.5, 237.6),
      new THREE.Vector3(163.0, 4.5, 237.6),
      new THREE.Vector3(147.0, 4.5, 237.6),
      new THREE.Vector3(96.0, 4.5, 237.6),
      new THREE.Vector3(64.0, 4.5, 238.5),
      new THREE.Vector3(50.5, 4.5, 240.0),
      new THREE.Vector3(47.0, 4.5, 235.5),
      new THREE.Vector3(47.0, 4.5, 223.0),
      new THREE.Vector3(47.0, 4.5, 209.0),
      new THREE.Vector3(47.0, 4.5, 198.0),
      new THREE.Vector3(47.0, 4.5, 186.0),
      new THREE.Vector3(47.0, 4.5, 170.0),
      new THREE.Vector3(47.0, 4.5, 108.0),
      new THREE.Vector3(47.0, 4.5, 50.0),
      new THREE.Vector3(47.0, 4.5, 34.0),
      new THREE.Vector3(47.0, 4.5, 20.0),
      new THREE.Vector3(47.0, 7.2, 6.0),
      new THREE.Vector3(47.0, 8.6, -8.0),
      new THREE.Vector3(47.0, 8.6, -24.0),
      new THREE.Vector3(49.5, 6.8, -54.0),
      new THREE.Vector3(49.5, 5.8, -80.0),
      new THREE.Vector3(47.0, 4.5, -104.0),
      // 4. Майдан -> Хрещатик -> Липки (чисто північніше гори Лаври!) -> Арсенальна
      new THREE.Vector3(47.0, 4.5, -140.0),
      new THREE.Vector3(47.0, 4.5, -156.0),
      new THREE.Vector3(47.0, 4.5, -172.0),
      new THREE.Vector3(47.0, 4.5, -188.0),
      new THREE.Vector3(47.0, 4.5, -204.0),
      new THREE.Vector3(47.0, 4.5, -217.5),
      new THREE.Vector3(51.5, 5.2, -224.0),
      new THREE.Vector3(58.5, 6.2, -219.5),
      new THREE.Vector3(63.0, 6.5, -212.0),
      new THREE.Vector3(76.0, 6.5, -212.0),
      new THREE.Vector3(90.0, 6.5, -212.0),
      new THREE.Vector3(101.0, 8.8, -224.0),
      new THREE.Vector3(104.2, 12.2, -252.0),
      new THREE.Vector3(104.2, 13.5, -268.0),
      new THREE.Vector3(104.2, 13.5, -284.0),
      new THREE.Vector3(104.2, 13.5, -300.0),
      // 5. Арсенальна -> High Flyover over Paton Bridge (15.2m!) -> Видубичі -> Осокорки
      new THREE.Vector3(104.0, 14.0, -320.0),
      new THREE.Vector3(104.0, 15.2, -352.0),
      new THREE.Vector3(104.0, 15.2, -366.0), // Clear overpass over Paton Bridge deck (y=2.6)
      new THREE.Vector3(88.0, 14.2, -374.0),
      new THREE.Vector3(74.0, 12.2, -386.0),
      new THREE.Vector3(78.0, 11.4, -396.0),
      new THREE.Vector3(90.0, 11.2, -398.0),
      new THREE.Vector3(104.0, 11.2, -398.0),
      new THREE.Vector3(120.0, 11.2, -398.0),
      new THREE.Vector3(156.0, 10.2, -398.0),
      new THREE.Vector3(204.0, 7.6, -398.0),
      new THREE.Vector3(232.0, 4.5, -398.0),
      new THREE.Vector3(248.0, 4.5, -398.0),
      new THREE.Vector3(264.0, 4.5, -398.0),
      new THREE.Vector3(276.0, 4.5, -412.0),
      new THREE.Vector3(262.0, 4.5, -448.0),
      new THREE.Vector3(236.0, 4.5, -498.0),
      new THREE.Vector3(218.0, 4.5, -562.0),
      new THREE.Vector3(204.0, 4.5, -628.0),
      new THREE.Vector3(186.0, 4.5, -708.0), // Clear east of Holosiivskyi Forest (ends x=122)
      new THREE.Vector3(154.0, 4.5, -772.0), // Clear SE of Holosiivskyi Forest (pines end z=-756)
      new THREE.Vector3(88.0, 4.5, -812.0), // Clear south of Holosiivskyi Forest
      new THREE.Vector3(12.0, 4.5, -824.0),
      new THREE.Vector3(-36.0, 4.5, -822.0),
      new THREE.Vector3(-56.0, 4.5, -812.0),
      // Васильківська (ЖК «Веселка», x=-62, z=-784, straight along Z heading north)
      new THREE.Vector3(-62.0, 4.5, -798.0),
      new THREE.Vector3(-62.0, 4.5, -784.0),
      new THREE.Vector3(-62.0, 4.5, -770.0),
      // Smooth corridor south of Ocean Plaza, then north between Ocean Plaza (x=-36) & Holosiiv pines (x=-25.6)
      new THREE.Vector3(-54.0, 4.5, -754.0),
      new THREE.Vector3(-38.0, 4.5, -744.0),
      new THREE.Vector3(-32.0, 4.5, -726.0),
      new THREE.Vector3(-32.0, 4.5, -692.0),
      new THREE.Vector3(-32.0, 4.5, -660.0), // Clean overpass above glLink walkway
      new THREE.Vector3(-30.0, 4.5, -616.0),
      new THREE.Vector3(-22.0, 4.5, -578.0),
      // Деміївська (Ocean Plaza, x=-18, z=-540, straight along Z heading north)
      new THREE.Vector3(-18.0, 4.5, -556.0),
      new THREE.Vector3(-18.0, 4.5, -540.0),
      new THREE.Vector3(-18.0, 4.5, -524.0),
      new THREE.Vector3(-34.0, 4.5, -468.0),
      new THREE.Vector3(-56.0, 4.5, -408.0),
      // 6. Олімпійська -> Бессарабська -> Театральна (ЦУМ) -> чистий коридор між Оперою і Алеєю Героїв -> ВДНГ
      new THREE.Vector3(-64.2, 4.5, -361.0),
      new THREE.Vector3(-64.2, 4.5, -345.0),
      new THREE.Vector3(-64.2, 4.5, -329.0),
      new THREE.Vector3(-55.0, 4.5, -318.0),
      new THREE.Vector3(-49.0, 4.5, -312.0),
      new THREE.Vector3(-49.0, 4.5, -298.0),
      new THREE.Vector3(-49.0, 4.5, -284.0),
      new THREE.Vector3(-56.0, 9.2, -274.0),
      new THREE.Vector3(-62.0, 9.8, -268.0), // Perpendicular overpass above Zhuliany road
      new THREE.Vector3(-62.0, 9.0, -262.5),
      new THREE.Vector3(-62.0, 4.5, -256.5),
      new THREE.Vector3(-62.0, 4.5, -242.0),
      new THREE.Vector3(-62.0, 4.5, -228.0),
      new THREE.Vector3(-69.0, 4.5, -223.2),
      new THREE.Vector3(-96.0, 4.5, -223.2), // Clear corridor between Opera (-229.4) & Alley Hill (-220)
      new THREE.Vector3(-144.0, 4.5, -223.2),
      new THREE.Vector3(-156.0, 4.5, -238.0),
      new THREE.Vector3(-154.0, 9.6, -268.0), // Perpendicular overpass above Zhuliany road
      new THREE.Vector3(-136.0, 4.5, -294.0),
      new THREE.Vector3(-124.0, 4.5, -310.0),
      new THREE.Vector3(-124.0, 4.5, -326.0),
      new THREE.Vector3(-124.0, 4.5, -342.0),
      // 7. ВДНГ -> Іподром (Феофанія) -> Жуляни -> Вокзальна (strictly north & east of Kyiv-Pasazhyrskyi plaza!)
      new THREE.Vector3(-126.0, 4.5, -366.0),
      new THREE.Vector3(-130.0, 4.5, -408.0),
      new THREE.Vector3(-146.0, 4.5, -424.0),
      new THREE.Vector3(-162.0, 4.5, -424.0),
      new THREE.Vector3(-178.0, 4.5, -424.0),
      new THREE.Vector3(-218.0, 4.5, -424.0),
      new THREE.Vector3(-248.0, 4.5, -396.0),
      new THREE.Vector3(-254.0, 4.5, -335.0),
      new THREE.Vector3(-254.0, 6.2, -300.0),
      new THREE.Vector3(-254.0, 9.6, -268.0), // High overpass above Zhuliany road
      new THREE.Vector3(-254.0, 4.5, -252.0),
      new THREE.Vector3(-254.0, 4.5, -238.0),
      new THREE.Vector3(-254.0, 4.5, -224.0),
      new THREE.Vector3(-244.0, 4.5, -220.0),
      new THREE.Vector3(-212.0, 4.5, -226.0), // Bypass strictly north of Kyiv-Pasazhyrskyi plaza
      new THREE.Vector3(-180.0, 4.5, -226.0),
      new THREE.Vector3(-172.0, 4.5, -218.0),
      new THREE.Vector3(-172.0, 4.5, -204.0),
      new THREE.Vector3(-172.0, 4.5, -190.0),
      new THREE.Vector3(-172.0, 9.4, -181.0),
      new THREE.Vector3(-172.0, 9.8, -175.0), // Smooth overpass above vokRoad
      new THREE.Vector3(-172.0, 9.4, -169.0),
      new THREE.Vector3(-172.0, 6.2, -156.0),
      new THREE.Vector3(-176.0, 4.5, -138.0),
      // Climb NW -> Університет (14m east of KPI mound foot & 6.9m clear underneath open KPI-KNU skybridge y=17.48!)
      new THREE.Vector3(-208.0, 6.8, -96.0),
      new THREE.Vector3(-270.0, 9.6, 12.0),
      new THREE.Vector3(-278.0, 10.6, 68.0), // 6.9m clear under KPI skybridge deck!
      new THREE.Vector3(-278.0, 14.0, 94.0),
      new THREE.Vector3(-256.0, 18.0, 110.5),
    ],
    true,
    'catmullrom',
    0.2,
  );

  buildTrackViaduct(masterLoopCurve, 860, root, disposables, {
    rail: railMat,
    sleeper: sleeperMat,
    ballast: ballastMat,
    viaductDeck: viaductMat,
    pier: pierMat,
    thirdRail: thirdRailMat,
  });

  // Precompute exact closed-loop t [0..1) for every station
  const STATION_T: Record<MetroStationId, number> = {
    universytet: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.universytet[0], STATION_WORLD_TRACK_ANCHOR.universytet[2], 1200),
    zoo: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.zoo[0], STATION_WORLD_TRACK_ANCHOR.zoo[2], 1200),
    tarasa_shevchenka: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.tarasa_shevchenka[0], STATION_WORLD_TRACK_ANCHOR.tarasa_shevchenka[2], 1200),
    obolon: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.obolon[0], STATION_WORLD_TRACK_ANCHOR.obolon[2], 1200),
    vyshgorod: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.vyshgorod[0], STATION_WORLD_TRACK_ANCHOR.vyshgorod[2], 1200),
    troieshchyna: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.troieshchyna[0], STATION_WORLD_TRACK_ANCHOR.troieshchyna[2], 1200),
    art_zavod: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.art_zavod[0], STATION_WORLD_TRACK_ANCHOR.art_zavod[2], 1200),
    boryspil: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.boryspil[0], STATION_WORLD_TRACK_ANCHOR.boryspil[2], 1200),
    hydropark: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.hydropark[0], STATION_WORLD_TRACK_ANCHOR.hydropark[2], 1200),
    dnipro: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.dnipro[0], STATION_WORLD_TRACK_ANCHOR.dnipro[2], 1200),
    kontraktova: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.kontraktova[0], STATION_WORLD_TRACK_ANCHOR.kontraktova[2], 1200),
    poshtova: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.poshtova[0], STATION_WORLD_TRACK_ANCHOR.poshtova[2], 1200),
    maidan: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.maidan[0], STATION_WORLD_TRACK_ANCHOR.maidan[2], 1200),
    khreshchatyk: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.khreshchatyk[0], STATION_WORLD_TRACK_ANCHOR.khreshchatyk[2], 1200),
    lypky: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.lypky[0], STATION_WORLD_TRACK_ANCHOR.lypky[2], 1200),
    arsenalna: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.arsenalna[0], STATION_WORLD_TRACK_ANCHOR.arsenalna[2], 1200),
    vydubychi: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.vydubychi[0], STATION_WORLD_TRACK_ANCHOR.vydubychi[2], 1200),
    osokorky: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.osokorky[0], STATION_WORLD_TRACK_ANCHOR.osokorky[2], 1200),
    demiivska: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.demiivska[0], STATION_WORLD_TRACK_ANCHOR.demiivska[2], 1200),
    vasylkivska: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.vasylkivska[0], STATION_WORLD_TRACK_ANCHOR.vasylkivska[2], 1200),
    olimpiyska: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.olimpiyska[0], STATION_WORLD_TRACK_ANCHOR.olimpiyska[2], 1200),
    bessarabska: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.bessarabska[0], STATION_WORLD_TRACK_ANCHOR.bessarabska[2], 1200),
    teatralna: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.teatralna[0], STATION_WORLD_TRACK_ANCHOR.teatralna[2], 1200),
    vdng: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.vdng[0], STATION_WORLD_TRACK_ANCHOR.vdng[2], 1200),
    ipodrom: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.ipodrom[0], STATION_WORLD_TRACK_ANCHOR.ipodrom[2], 1200),
    zhuliany: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.zhuliany[0], STATION_WORLD_TRACK_ANCHOR.zhuliany[2], 1200),
    vokzalna: findClosestT(masterLoopCurve, STATION_WORLD_TRACK_ANCHOR.vokzalna[0], STATION_WORLD_TRACK_ANCHOR.vokzalna[2], 1200),
  };

  // ============================================================================
  // 2. 3-CAR ARTICULATED METRO TRAINS (Player Ride Train + 2 Live Ambient Loop Trains)
  // ============================================================================
  function createMetroTrainConsist(withInterior: boolean): { root: THREE.Group; cars: THREE.Group[] } {
    const trainRoot = new THREE.Group();
    const cars: THREE.Group[] = [];
    const carLen = 6.2;

    for (let c = 0; c < 3; c++) {
      const car = new THREE.Group();

      if (withInterior && c === 1) {
        const fl = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 0.14, carLen)), floorMat);
        fl.position.set(0, 0.18, 0);
        const rf = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.18, carLen)), carRoofMat);
        rf.position.set(0, 2.95, 0);

        const wallLowGeo = track(new THREE.BoxGeometry(0.14, 1.0, carLen));
        const wlL = new THREE.Mesh(wallLowGeo, carBlueMat);
        wlL.position.set(-1.24, 0.72, 0);
        const wlR = new THREE.Mesh(wallLowGeo, carBlueMat);
        wlR.position.set(1.24, 0.72, 0);

        const winGeo = track(new THREE.BoxGeometry(0.08, 1.25, carLen - 0.3));
        const wnL = new THREE.Mesh(winGeo, carGlassMat);
        wnL.position.set(-1.24, 1.85, 0);
        const wnR = new THREE.Mesh(winGeo, carGlassMat);
        wnR.position.set(1.24, 1.85, 0);

        const topStripGeo = track(new THREE.BoxGeometry(0.16, 0.42, carLen));
        const tsL = new THREE.Mesh(topStripGeo, carBlueMat);
        tsL.position.set(-1.24, 2.68, 0);
        const tsR = new THREE.Mesh(topStripGeo, carBlueMat);
        tsR.position.set(1.24, 2.68, 0);

        const stripeGeo = track(new THREE.BoxGeometry(0.17, 0.16, carLen));
        const stL = new THREE.Mesh(stripeGeo, carGoldMat);
        stL.position.set(-1.24, 1.15, 0);
        const stR = new THREE.Mesh(stripeGeo, carGoldMat);
        stR.position.set(1.24, 1.15, 0);

        const benchGeo = track(new THREE.BoxGeometry(0.45, 0.42, carLen - 1.2));
        const bnL = new THREE.Mesh(benchGeo, interiorWoodMat);
        bnL.position.set(-0.92, 0.44, 0);
        const bnR = new THREE.Mesh(benchGeo, interiorWoodMat);
        bnR.position.set(0.92, 0.44, 0);

        const endWallGeo = track(new THREE.BoxGeometry(2.55, 2.65, 0.14));
        const ewF = new THREE.Mesh(endWallGeo, carBlueMat);
        ewF.position.set(0, 1.56, carLen * 0.5);
        const ewB = new THREE.Mesh(endWallGeo, carBlueMat);
        ewB.position.set(0, 1.56, -carLen * 0.5);

        car.add(fl, rf, wlL, wlR, wnL, wnR, tsL, tsR, stL, stR, bnL, bnR, ewF, ewB);
      } else {
        const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.55, 2.68, carLen)), carBlueMat);
        body.position.set(0, 1.52, 0);
        body.castShadow = true;
        const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.22, carLen + 0.02)), carGoldMat);
        stripe.position.set(0, 1.25, 0);
        const winBand = new THREE.Mesh(track(new THREE.BoxGeometry(2.58, 0.92, carLen - 0.5)), carGlassMat);
        winBand.position.set(0, 2.02, 0);
        const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.42, 0.18, carLen - 0.15)), carRoofMat);
        roof.position.set(0, 2.94, 0);
        car.add(body, stripe, winBand, roof);

        if (c === 0) {
          const hlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.24, 0.14)), headLightMat);
          hlL.position.set(-0.75, 0.72, carLen * 0.5 + 0.04);
          const hlR = hlL.clone();
          hlR.position.x = 0.75;
          car.add(hlL, hlR);
        }
      }
      trainRoot.add(car);
      cars.push(car);
    }
    return { root: trainRoot, cars };
  }

  const playerTrain = createMetroTrainConsist(true);
  playerTrain.root.visible = false;
  root.add(playerTrain.root);

  const ambientTrain1 = createMetroTrainConsist(false);
  const ambientTrain2 = createMetroTrainConsist(false);
  root.add(ambientTrain1.root, ambientTrain2.root);

  // Scratch vectors for zero-GC updates
  const _pt = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _look = new THREE.Vector3();
  const _fwd = new THREE.Vector3();

  const wrapT = (t: number) => ((t % 1) + 1) % 1;

  function placeTrainOnCurve(
    consist: { cars: THREE.Group[] },
    curve: THREE.CatmullRomCurve3,
    centerT: number,
    dirSign: number,
  ) {
    const carStepT = 6.55 / curve.getLength();
    for (let c = 0; c < consist.cars.length; c++) {
      const offsetCar = (1 - c) * dirSign * carStepT;
      const ct = wrapT(centerT + offsetCar);
      curve.getPointAt(ct, _pt);
      curve.getTangentAt(ct, _tan);
      const car = consist.cars[c];
      car.position.copy(_pt);
      car.position.y += 0.14;
      _look.copy(car.position).addScaledVector(_tan, dirSign);
      car.lookAt(_look);
    }
  }

  scene.add(root);

  return {
    setRideState: (riding, fromStation, toStation, progress, outPos, outForward) => {
      isCurrentlyRiding = riding;
      if (!riding || !fromStation || !toStation) {
        playerTrain.root.visible = false;
        return;
      }
      playerTrain.root.visible = true;

      const tA = STATION_T[fromStation];
      const tB = STATION_T[toStation];

      // Shortest signed delta along closed circular [0, 1) track
      let dT = tB - tA;
      if (dT > 0.5) dT -= 1;
      if (dT < -0.5) dT += 1;

      const dirSign = dT >= 0 ? 1 : -1;
      const ease = progress * progress * (3 - 2 * progress);
      const curT = wrapT(tA + dT * ease);

      placeTrainOnCurve(playerTrain, masterLoopCurve, curT, dirSign);

      masterLoopCurve.getPointAt(curT, _pt);
      masterLoopCurve.getTangentAt(curT, _tan);
      _fwd.copy(_tan).multiplyScalar(dirSign).normalize();

      outPos.set(_pt.x, _pt.y + 0.36, _pt.z);
      outForward.copy(_fwd);
    },
    update: (_dt, elapsedSec, riding) => {
      const activeRide = riding ?? isCurrentlyRiding;
      const t1 = wrapT(elapsedSec * 0.015);
      const t2 = wrapT(t1 + 0.5);
      ambientTrain1.root.visible = !activeRide;
      ambientTrain2.root.visible = true;
      if (!activeRide) {
        placeTrainOnCurve(ambientTrain1, masterLoopCurve, t1, 1);
      }
      placeTrainOnCurve(ambientTrain2, masterLoopCurve, t2, 1);
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}

export const buildMetroNetwork = createMetroNetwork;
