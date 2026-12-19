import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { markDynamic } from './sceneOptimizer';

export const RAINBOW_JK_CENTER_X = -126;
export const RAINBOW_JK_CENTER_Z = -806;
export const PURPLE_TOWER_X = -126;
export const PURPLE_TOWER_Z = -836;
export const NASTYA_APT_FLOOR_Y = 39.0; // 15th floor (15 * 2.6m)
export const NASTYA_LIFT_X = -132.4;
export const NASTYA_LIFT_Z = -836.0;
export const VASYLKIVSKA_TRACK_X = -62.0;
export const VASYLKIVSKA_TRACK_Y = 4.5;
export const VASYLKIVSKA_TRACK_Z = -784.0;

export interface RainbowJkAndVasylkivskaRig {
  isNearNastyaLift: (pos: THREE.Vector3) => boolean;
  setNastyaLiftHeight: (y: number, doorsClosed: boolean) => void;
  isNearVasylkivskaTrain: (pos: THREE.Vector3) => boolean;
  setVasylkivskaTrainOffset: (offsetZ: number) => void;
  setNastyaAptState: (state: { tvOn: boolean; fireplaceOn: boolean; lightsOn: boolean }) => void;
  update: (dt: number, elapsedSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

function createColoredTowerFacadeTexture(
  baseHex: string,
  accentHex: string,
  anisotropy: number,
  seed: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  // Vertical accent pilasters
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 10, 512);
  ctx.fillRect(123, 0, 10, 512);
  ctx.fillRect(246, 0, 10, 512);

  // Subtle horizontal floor bands (25 floors visual rhythm)
  for (let r = 0; r < 25; r++) {
    const y = Math.floor((r / 25) * 512);
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, 256, 3);

    const rowH = Math.floor(512 / 25);
    for (let c = 0; c < 6; c++) {
      const wx = 18 + c * 37;
      const wy = y + 4;
      const lit = ((r * 7 + c * 13 + seed * 5) % 11) < 6;
      ctx.fillStyle = lit
        ? ((r + c + seed) % 3 === 0 ? '#fde68a' : '#fef3c7')
        : '#1e293b';
      ctx.fillRect(wx, wy, 24, Math.max(8, rowH - 8));
      // Window frame
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(wx, wy, 24, Math.max(8, rowH - 8));
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 48);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function buildRainbowJkAndVasylkivska(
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
): RainbowJkAndVasylkivskaRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivRainbowJkAndVasylkivska';

  const {
    snowMat,
    darkIronMat,
    creamStoneMat,
    warmWoodMat,
    woodFloorMat,
    marbleFloorMat,
    goldMat,
    lampBulbMat,
    pineGreenMat,
    trunkMat,
    ornamentGoldMat,
    ornamentRedMat,
    treeGarlandMat,
  } = mats;

  const aniso = Math.min(textures.facadeBankGlass.anisotropy || 4, 4);

  // Extended snowy ground plane so the south Holosiivo expansion sits solidly on terrain
  const southExtMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.snowGround,
      color: 0xf1f5f9,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  const southExtGround = new THREE.Mesh(track(new THREE.BoxGeometry(460, 0.5, 220)), southExtMat);
  southExtGround.position.set(-8, -0.71, -804);
  southExtGround.receiveShadow = true;
  root.add(southExtGround);

  // Raised courtyard slab for Closed JK «Веселка Голосіїв» (x: -172..-80, z: -852..-760, top y = 0.08)
  const plazaMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      color: 0xdbe4ef,
      roughness: 0.85,
      metalness: 0.05,
    }),
  );
  const courtyardSlab = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.56, 92)), plazaMat);
  courtyardSlab.position.set(RAINBOW_JK_CENTER_X, -0.2, RAINBOW_JK_CENTER_Z);
  courtyardSlab.receiveShadow = true;
  root.add(courtyardSlab);

  // Boulevard connecting JK north gate to Ocean Plaza / Demiivska boulevard
  const northConn = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.44, 42)), plazaMat);
  northConn.position.set(-126, -0.14, -740);
  northConn.receiveShadow = true;
  root.add(northConn);

  const westOceanLink = new THREE.Mesh(track(new THREE.BoxGeometry(58, 0.44, 12)), plazaMat);
  westOceanLink.position.set(-100, -0.14, -726);
  westOceanLink.receiveShadow = true;
  root.add(westOceanLink);

  // Walkway connecting JK East Pedestrian Gate (-80, -784) to Metro «Васильківська» (-68.5, -784)
  const metroWalk = new THREE.Mesh(track(new THREE.BoxGeometry(22, 0.48, 8.5)), plazaMat);
  metroWalk.position.set(-72, -0.16, -784);
  metroWalk.receiveShadow = true;
  root.add(metroWalk);

  // =========================================================================
  // 1. CLOSED-TYPE PERIMETER FENCE, MAIN ARCH GATE, KPP & BARRIER
  // =========================================================================
  const fenceBaseMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82, metalness: 0.1 }),
  );
  const pillarCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.35,
    }),
  );

  const addFenceWall = (
    cx: number,
    cz: number,
    len: number,
    alongX: boolean,
  ) => {
    const base = new THREE.Mesh(
      track(new THREE.BoxGeometry(alongX ? len : 0.65, 0.9, alongX ? 0.65 : len)),
      fenceBaseMat,
    );
    base.position.set(cx, 0.53, cz);
    root.add(base);

    const railTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(alongX ? len : 0.18, 0.14, alongX ? 0.18 : len)),
      darkIronMat,
    );
    railTop.position.set(cx, 2.55, cz);
    root.add(railTop);

    const railMid = new THREE.Mesh(
      track(new THREE.BoxGeometry(alongX ? len : 0.14, 0.1, alongX ? 0.14 : len)),
      darkIronMat,
    );
    railMid.position.set(cx, 1.55, cz);
    root.add(railMid);

    // Colliders keeping the JK truly closed except at the gates
    colliders.push({
      minX: cx - (alongX ? len * 0.5 : 0.55),
      maxX: cx + (alongX ? len * 0.5 : 0.55),
      minZ: cz - (alongX ? 0.55 : len * 0.5),
      maxZ: cz + (alongX ? 0.55 : len * 0.5),
      minY: 0,
      maxY: 3.2,
    });
  };

  // South & West full closed fences
  addFenceWall(-126, -852, 92, true);
  addFenceWall(-172, -806, 92, false);
  // North fence leaving main entrance gate x: -134..-118 (16m wide!)
  addFenceWall(-153, -760, 38, true);
  addFenceWall(-99, -760, 38, true);
  // East fence leaving metro pedestrian gate z: -789..-779 (10m wide!)
  addFenceWall(-80, -820.5, 63, false);
  addFenceWall(-80, -769.5, 19, false);

  // Fence pillars & bars via InstancedMesh for high FPS
  const pillarCoords: [number, number][] = [];
  for (let x = -172; x <= -80; x += 9.2) {
    pillarCoords.push([x, -852]);
    if (x < -134 || x > -118) pillarCoords.push([x, -760]);
  }
  for (let z = -842; z <= -770; z += 10) {
    pillarCoords.push([-172, z]);
    if (z < -789 || z > -779) pillarCoords.push([-80, z]);
  }
  const pGeo = track(new THREE.BoxGeometry(0.85, 2.9, 0.85));
  const capGeo = track(new THREE.BoxGeometry(0.95, 0.16, 0.95));
  const instPillars = new THREE.InstancedMesh(pGeo, creamStoneMat, pillarCoords.length);
  const instCaps = new THREE.InstancedMesh(capGeo, pillarCapMat, pillarCoords.length);
  const dummy = new THREE.Object3D();
  pillarCoords.forEach(([px, pz], i) => {
    dummy.position.set(px, 1.53, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    instPillars.setMatrixAt(i, dummy.matrix);
    dummy.position.set(px, 3.06, pz);
    dummy.updateMatrix();
    instCaps.setMatrixAt(i, dummy.matrix);
  });
  instPillars.instanceMatrix.needsUpdate = true;
  instCaps.instanceMatrix.needsUpdate = true;
  root.add(instPillars, instCaps);

  // Vertical fence pickets via InstancedMesh
  const picketCoords: [number, number][] = [];
  for (let x = -170; x <= -82; x += 2.0) {
    picketCoords.push([x, -852]);
    if (x < -134 || x > -118) picketCoords.push([x, -760]);
  }
  for (let z = -850; z <= -762; z += 2.0) {
    picketCoords.push([-172, z]);
    if (z < -789 || z > -779) picketCoords.push([-80, z]);
  }
  const barGeo = track(new THREE.BoxGeometry(0.08, 1.65, 0.08));
  const instBars = new THREE.InstancedMesh(barGeo, darkIronMat, picketCoords.length);
  picketCoords.forEach(([bx, bz], i) => {
    dummy.position.set(bx, 1.75, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    instBars.setMatrixAt(i, dummy.matrix);
  });
  instBars.instanceMatrix.needsUpdate = true;
  root.add(instBars);

  // Main North Arch Gate + KPP Guard Booth + Animated Barrier
  const gatePillarGeo = track(new THREE.BoxGeometry(1.6, 6.2, 1.6));
  const gatePillarL = new THREE.Mesh(gatePillarGeo, creamStoneMat);
  gatePillarL.position.set(-134, 3.18, -760);
  const gatePillarR = new THREE.Mesh(gatePillarGeo, creamStoneMat);
  gatePillarR.position.set(-118, 3.18, -760);
  const gateBeam = new THREE.Mesh(track(new THREE.BoxGeometry(17.8, 1.8, 1.8)), darkIronMat);
  gateBeam.position.set(-126, 6.4, -760);
  const jkBannerTex = track(
    createSignTexture('ЖК «ВЕСЕЛКА»', '5 ВЕЖ · ЗАКРИТИЙ ЖК · ГОЛОСІЇВ', '#4c1d95', '#facc15', aniso),
  );
  const jkBannerMat = track(
    new THREE.MeshBasicMaterial({ map: jkBannerTex }),
  );
  const gateSignN = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 2.0, 0.2)), jkBannerMat);
  gateSignN.position.set(-126, 6.45, -759.05);
  const gateSignS = gateSignN.clone();
  gateSignS.position.z = -760.95;
  gateSignS.rotation.y = Math.PI;
  root.add(gatePillarL, gatePillarR, gateBeam, gateSignN, gateSignS);

  // Guard booth (KPP)
  const kppBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 2.8, 3.2)), creamStoneMat);
  kppBody.position.set(-137.0, 1.48, -763.2);
  const kppRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.35, 3.8)), darkIronMat);
  kppRoof.position.set(-137.0, 3.05, -763.2);
  const kppWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.2, 0.14)), mats.warmGlassMat);
  kppWin.position.set(-135.3, 1.65, -763.2);
  kppWin.rotation.y = Math.PI * 0.5;
  root.add(kppBody, kppRoof, kppWin);
  colliders.push({ minX: -138.9, maxX: -135.1, minZ: -765.0, maxZ: -761.4, minY: 0, maxY: 3.4 });

  // Animated entrance barrier
  const barrierPivot = new THREE.Group();
  barrierPivot.position.set(-132.4, 1.15, -760.0);
  const barrierArm = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.6, 0.16, 0.16)),
    ornamentRedMat,
  );
  barrierArm.position.set(4.8, 0, 0);
  barrierPivot.add(barrierArm);
  root.add(barrierPivot);

  // East metro gate arch
  const eastArchSignTex = track(
    createSignTexture('ВИХІД ДО МЕТРО', '← ВАСИЛЬКІВСЬКА · 2 ХВ', '#0c4a6e', '#38bdf8', aniso),
  );
  const eastArchBeam = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.1, 11.2)), darkIronMat);
  eastArchBeam.position.set(-80, 4.6, -784);
  const eastArchSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 1.2, 7.6)),
    track(new THREE.MeshBasicMaterial({ map: eastArchSignTex })),
  );
  eastArchSign.position.set(-80.6, 4.6, -784);
  eastArchSign.rotation.y = 0;
  const eastArchSignOut = eastArchSign.clone();
  eastArchSignOut.position.x = -79.4;
  root.add(eastArchBeam, eastArchSign, eastArchSignOut);

  // =========================================================================
  // 2. FIVE VIBRANT 25-STORY TOWERS (PURPLE, RED, YELLOW, GREEN, ORANGE)
  // =========================================================================
  const TOWER_HEIGHT = 65.0; // 25 floors * 2.6m
  const towerSpecs: Array<{
    name: string;
    x: number;
    z: number;
    w: number;
    d: number;
    bodyHex: number;
    baseCss: string;
    accentCss: string;
    isPurple?: boolean;
  }> = [
    {
      name: 'ФІОЛЕТОВИЙ · БУДИНОК НАСТІ',
      x: PURPLE_TOWER_X,
      z: PURPLE_TOWER_Z,
      w: 18,
      d: 15,
      bodyHex: 0x7c3aed,
      baseCss: '#6d28d9',
      accentCss: '#a78bfa',
      isPurple: true,
    },
    {
      name: 'ЧЕРВОНИЙ',
      x: -156,
      z: -824,
      w: 16,
      d: 14,
      bodyHex: 0xdc2626,
      baseCss: '#b91c1c',
      accentCss: '#f87171',
    },
    {
      name: 'ЖОВТИЙ',
      x: -156,
      z: -786,
      w: 16,
      d: 14,
      bodyHex: 0xeab308,
      baseCss: '#ca8a04',
      accentCss: '#fde047',
    },
    {
      name: 'ЗЕЛЕНИЙ',
      x: -96,
      z: -824,
      w: 16,
      d: 14,
      bodyHex: 0x16a34a,
      baseCss: '#15803d',
      accentCss: '#4ade80',
    },
    {
      name: 'ПОМАРАНЧЕВИЙ',
      x: -96,
      z: -786,
      w: 16,
      d: 14,
      bodyHex: 0xea580c,
      baseCss: '#c2410c',
      accentCss: '#fb923c',
    },
  ];

  // Lightweight glass material for Nastya's 15F panoramic apartment windows
  const aptGlassMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe9d5ff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.FrontSide,
    }),
  );

  let liftCabin!: THREE.Group;
  let liftDoor!: THREE.Mesh;
  let aptTvMat: THREE.MeshStandardMaterial | null = null;
  let aptHearthMat: THREE.MeshStandardMaterial | null = null;
  let aptLamp1: THREE.Mesh | null = null;
  let aptLamp2: THREE.Mesh | null = null;

  towerSpecs.forEach((tw, idx) => {
    const facadeTex = track(
      createColoredTowerFacadeTexture(tw.baseCss, tw.accentCss, aniso, idx + 1),
    );
    const facadeMat = track(
      new THREE.MeshStandardMaterial({
        map: facadeTex,
        emissive: 0x2b1d0c,
        emissiveIntensity: 0.25,
        roughness: 0.58,
        metalness: 0.15,
      }),
    );
    const trimMat = track(
      new THREE.MeshStandardMaterial({
        color: tw.bodyHex,
        roughness: 0.45,
        metalness: 0.25,
      }),
    );

    if (!tw.isPurple) {
      // Solid 25-story colored tower
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w, TOWER_HEIGHT, tw.d)), facadeMat);
      body.position.set(tw.x, 0.08 + TOWER_HEIGHT * 0.5, tw.z);
      body.castShadow = true;
      body.receiveShadow = true;
      const podium = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w + 1.0, 3.6, tw.d + 1.0)), trimMat);
      podium.position.set(tw.x, 1.88, tw.z);
      const crown = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w + 0.8, 2.2, tw.d + 0.8)), trimMat);
      crown.position.set(tw.x, 0.08 + TOWER_HEIGHT + 1.1, tw.z);
      const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(tw.w + 0.4, 0.35, tw.d + 0.4)), snowMat);
      roofSnow.position.set(tw.x, 0.08 + TOWER_HEIGHT + 2.38, tw.z);
      const roofBadge = new THREE.Mesh(
        track(new THREE.BoxGeometry(5.6, 1.4, 0.25)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(createSignTexture('25 ПОВ.', tw.name, tw.baseCss, '#ffffff', aniso)),
          }),
        ),
      );
      roofBadge.position.set(tw.x, 0.08 + TOWER_HEIGHT + 1.1, tw.z + tw.d * 0.5 + 0.55);
      root.add(body, podium, crown, roofSnow, roofBadge);

      colliders.push({
        minX: tw.x - tw.w * 0.5 - 0.5,
        maxX: tw.x + tw.w * 0.5 + 0.5,
        minZ: tw.z - tw.d * 0.5 - 0.5,
        maxZ: tw.z + tw.d * 0.5 + 0.5,
        minY: 0,
        maxY: TOWER_HEIGHT + 4,
      });
    } else {
      // =====================================================================
      // PURPLE 25-STORY TOWER WITH WALKABLE 1F LOBBY & NASTYA'S 15F APARTMENT
      // =====================================================================
      const px = tw.x;
      const pz = tw.z;
      const pw = tw.w; // 18 (x: -135..-117)
      const pd = tw.d; // 15 (z: -843.5..-828.5)

      // 1F Walkable Lobby (y: 0.08 .. 4.4) with wide north doorway (x: -129..-123 at z = -828.5)
      const lobbyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(pw, 0.2, pd)), marbleFloorMat);
      lobbyFloor.position.set(px, -0.02, pz);
      lobbyFloor.receiveShadow = true;
      const lobbyBack = new THREE.Mesh(track(new THREE.BoxGeometry(pw, 4.4, 0.6)), trimMat);
      lobbyBack.position.set(px, 2.28, pz - pd * 0.5 + 0.3);
      const lobbyWest = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.4, pd)), trimMat);
      lobbyWest.position.set(px - pw * 0.5 + 0.3, 2.28, pz);
      const lobbyEast = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 4.4, pd)), trimMat);
      lobbyEast.position.set(px + pw * 0.5 - 0.3, 2.28, pz);
      const lobbyFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 4.4, 0.6)), trimMat);
      lobbyFrontL.position.set(px - 6.0, 2.28, pz + pd * 0.5 - 0.3);
      const lobbyFrontR = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 4.4, 0.6)), trimMat);
      lobbyFrontR.position.set(px + 6.0, 2.28, pz + pd * 0.5 - 0.3);
      const lobbyCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 0.45, 2.8)), goldMat);
      lobbyCanopy.position.set(px, 4.1, pz + pd * 0.5 + 1.3);
      const lobbySign = new THREE.Mesh(
        track(new THREE.BoxGeometry(7.8, 1.35, 0.22)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(createSignTexture('ФІОЛЕТОВИЙ ДІМ', '15 ПОВ. · КВАРТИРА НАСТІ', '#4c1d95', '#f5d0fe', aniso)),
          }),
        ),
      );
      lobbySign.position.set(px, 5.15, pz + pd * 0.5 + 0.25);
      const lobbyRug = new THREE.Mesh(
        track(new THREE.BoxGeometry(4.2, 0.04, 6.2)),
        track(new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.9 })),
      );
      lobbyRug.position.set(px, 0.1, pz + 2.5);
      root.add(
        lobbyFloor,
        lobbyBack,
        lobbyWest,
        lobbyEast,
        lobbyFrontL,
        lobbyFrontR,
        lobbyCanopy,
        lobbySign,
        lobbyRug,
      );

      // Lobby wall colliders (leaving wide north door x: -129..-123 open!)
      colliders.push(
        { minX: px - pw * 0.5, maxX: px + pw * 0.5, minZ: pz - pd * 0.5 - 0.2, maxZ: pz - pd * 0.5 + 0.8, minY: 0, maxY: 4.5 },
        { minX: px - pw * 0.5 - 0.2, maxX: px - pw * 0.5 + 0.8, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: 0, maxY: 4.5 },
        { minX: px + pw * 0.5 - 0.8, maxX: px + pw * 0.5 + 0.2, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: 0, maxY: 4.5 },
        { minX: px - pw * 0.5, maxX: px - 3.0, minZ: pz + pd * 0.5 - 0.7, maxZ: pz + pd * 0.5 + 0.2, minY: 0, maxY: 4.5 },
        { minX: px + 3.0, maxX: px + pw * 0.5, minZ: pz + pd * 0.5 - 0.7, maxZ: pz + pd * 0.5 + 0.2, minY: 0, maxY: 4.5 },
      );

      // Floors 2..14 structural block (y: 4.4 .. 38.8)
      const lowerBlock = new THREE.Mesh(
        track(new THREE.BoxGeometry(pw, 34.4, pd)),
        facadeMat,
      );
      lowerBlock.position.set(px, 4.4 + 17.2, pz);
      lowerBlock.castShadow = true;
      lowerBlock.receiveShadow = true;
      root.add(lowerBlock);

      // Floors 16..25 structural block (y: 43.2 .. 65.08) + crown + roof snow
      const upperBlock = new THREE.Mesh(
        track(new THREE.BoxGeometry(pw, 21.88, pd)),
        facadeMat,
      );
      upperBlock.position.set(px, 43.2 + 10.94, pz);
      upperBlock.castShadow = true;
      upperBlock.receiveShadow = true;
      const crown = new THREE.Mesh(track(new THREE.BoxGeometry(pw + 0.9, 2.4, pd + 0.9)), trimMat);
      crown.position.set(px, 66.28, pz);
      const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(pw + 0.4, 0.36, pd + 0.4)), snowMat);
      roofSnow.position.set(px, 67.66, pz);
      const roofBadge = new THREE.Mesh(
        track(new THREE.BoxGeometry(7.2, 1.5, 0.25)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(createSignTexture('25 ПОВ. · НАСТЯ', 'КВАРТИРА НА 15 ПОВ.', '#4c1d95', '#f0abfc', aniso)),
          }),
        ),
      );
      roofBadge.position.set(px, 66.28, pz + pd * 0.5 + 0.6);
      root.add(upperBlock, crown, roofSnow, roofBadge);

      // Solid colliders for floors 2..14 and 16..25
      colliders.push(
        { minX: px - pw * 0.5, maxX: px + pw * 0.5, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: 4.8, maxY: 38.4 },
        { minX: px - pw * 0.5, maxX: px + pw * 0.5, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: 43.5, maxY: 68.0 },
      );

      // =====================================================================
      // 15F NASTYA'S COZY PANORAMIC APARTMENT (y: 39.0 .. 43.2)
      // =====================================================================
      const ay = NASTYA_APT_FLOOR_Y;
      const aptFloor = new THREE.Mesh(track(new THREE.BoxGeometry(pw, 0.32, pd)), woodFloorMat);
      aptFloor.position.set(px, ay - 0.16, pz);
      aptFloor.receiveShadow = true;
      const aptCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(pw + 0.2, 0.3, pd + 0.2)), creamStoneMat);
      aptCeiling.position.set(px, ay + 4.15, pz);

      // Lightweight panoramic windows + purple corner columns
      const gN = new THREE.Mesh(track(new THREE.BoxGeometry(pw - 0.2, 4.1, 0.16)), aptGlassMat);
      gN.position.set(px, ay + 2.05, pz + pd * 0.5 - 0.1);
      const gS = gN.clone();
      gS.position.z = pz - pd * 0.5 + 0.1;
      const gE = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 4.1, pd - 0.2)), aptGlassMat);
      gE.position.set(px + pw * 0.5 - 0.1, ay + 2.05, pz);
      const gW = gE.clone();
      gW.position.x = px - pw * 0.5 + 0.1;
      root.add(aptFloor, aptCeiling, gN, gS, gE, gW);

      // Corner & mid purple mullions
      const mullionGeo = track(new THREE.BoxGeometry(0.32, 4.2, 0.32));
      [-9, -4.5, 0, 4.5, 9].forEach((ox) => {
        const m1 = new THREE.Mesh(mullionGeo, trimMat);
        m1.position.set(px + ox, ay + 2.05, pz + pd * 0.5 - 0.15);
        const m2 = new THREE.Mesh(mullionGeo, trimMat);
        m2.position.set(px + ox, ay + 2.05, pz - pd * 0.5 + 0.15);
        root.add(m1, m2);
      });

      // Apartment perimeter colliders (keep player safely inside!)
      colliders.push(
        { minX: px - pw * 0.5 - 0.3, maxX: px + pw * 0.5 + 0.3, minZ: pz + pd * 0.5 - 0.3, maxZ: pz + pd * 0.5 + 0.3, minY: ay - 0.5, maxY: ay + 4.4 },
        { minX: px - pw * 0.5 - 0.3, maxX: px + pw * 0.5 + 0.3, minZ: pz - pd * 0.5 - 0.3, maxZ: pz - pd * 0.5 + 0.3, minY: ay - 0.5, maxY: ay + 4.4 },
        { minX: px + pw * 0.5 - 0.3, maxX: px + pw * 0.5 + 0.3, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: ay - 0.5, maxY: ay + 4.4 },
        { minX: px - pw * 0.5 - 0.3, maxX: px - pw * 0.5 + 0.3, minZ: pz - pd * 0.5, maxZ: pz + pd * 0.5, minY: ay - 0.5, maxY: ay + 4.4 },
      );

      // Cozy Nastya Interior Decor (lavender/pink/cream palette)
      const lavRugMat = track(new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.92 }));
      const pinkSofaMat = track(new THREE.MeshStandardMaterial({ color: 0xc026d3, roughness: 0.72 }));
      const creamBedMat = track(new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.85 }));
      const pillowMat = track(new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.75 }));
      const mirrorGlowMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0xf5d0fe,
          emissiveIntensity: 0.95,
          roughness: 0.12,
        }),
      );
      const hearthMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 1.9,
          roughness: 0.25,
        }),
      );

      // Living room rug, plush sofa, coffee table, candle
      const rug = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.04, 4.8)), lavRugMat);
      rug.position.set(px + 1.0, ay + 0.02, pz + 2.2);
      const sofaSeat = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.52, 1.3)), pinkSofaMat);
      sofaSeat.position.set(px + 1.0, ay + 0.26, pz + 0.6);
      const sofaBack = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.95, 0.3)), pinkSofaMat);
      sofaBack.position.set(px + 1.0, ay + 0.52, pz + 0.05);
      const coffeeTbl = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.42, 1.1)), warmWoodMat);
      coffeeTbl.position.set(px + 1.0, ay + 0.21, pz + 2.6);
      const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 8)), ornamentGoldMat);
      candle.position.set(px + 1.0, ay + 0.53, pz + 2.6);

      // Queen Bed with lavender pillows (east side)
      const bedBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.5, 3.2)), warmWoodMat);
      bedBase.position.set(px + 6.4, ay + 0.25, pz - 4.4);
      const mattress = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.32, 3.0)), creamBedMat);
      mattress.position.set(px + 6.4, ay + 0.62, pz - 4.4);
      const pil1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.2, 0.55)), pillowMat);
      pil1.position.set(px + 5.8, ay + 0.86, pz - 5.45);
      const pil2 = pil1.clone();
      pil2.position.x = px + 7.0;

      // Vanity makeup desk & illuminated mirror (east-north)
      const vanityDesk = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.78, 0.75)), creamStoneMat);
      vanityDesk.position.set(px + 6.4, ay + 0.39, pz + 4.4);
      const vanityMirror = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.25, 0.1)), mirrorGlowMat);
      vanityMirror.position.set(px + 6.4, ay + 1.45, pz + 4.72);

      // TV + Fireplace wall (center-west)
      const tvStand = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.65, 0.6)), creamStoneMat);
      tvStand.position.set(px + 1.0, ay + 0.32, pz + 6.4);
      const tvScreenMat = track(
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x7c3aed, emissiveIntensity: 0.75 }),
      );
      aptTvMat = tvScreenMat;
      aptHearthMat = hearthMat;
      const tvScreen = new THREE.Mesh(
        track(new THREE.BoxGeometry(2.8, 1.5, 0.1)),
        tvScreenMat,
      );
      tvScreen.position.set(px + 1.0, ay + 1.75, pz + 6.5);
      const hearth = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.5, 0.18)), hearthMat);
      hearth.position.set(px + 1.0, ay + 0.55, pz + 6.18);

      // Cozy kitchenette counter & stools (west-south)
      const kitchen = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.95, 1.1)), marbleFloorMat);
      kitchen.position.set(px - 1.2, ay + 0.48, pz - 5.9);
      const kCabs = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 1.0, 0.65)), trimMat);
      kCabs.position.set(px - 1.2, ay + 2.45, pz - 6.1);

      // Nastya's Christmas Tree
      const ntTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.65, 8)), trunkMat);
      ntTrunk.position.set(px + 7.2, ay + 0.32, pz + 1.0);
      const ntC1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.0, 1.8, 10)), pineGreenMat);
      ntC1.position.set(px + 7.2, ay + 1.3, pz + 1.0);
      const ntC2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.68, 1.4, 10)), pineGreenMat);
      ntC2.position.set(px + 7.2, ay + 2.35, pz + 1.0);
      const ntStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.22, 0)), ornamentGoldMat);
      ntStar.position.set(px + 7.2, ay + 3.2, pz + 1.0);

      // Ceiling warm pendant lamp strips
      const lamp1 = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.1, 0.35)), lampBulbMat);
      lamp1.position.set(px + 1.0, ay + 3.92, pz + 2.2);
      const lamp2 = lamp1.clone();
      lamp2.position.set(px + 6.0, ay + 3.92, pz - 3.6);
      aptLamp1 = lamp1;
      aptLamp2 = lamp2;

      root.add(
        rug,
        sofaSeat,
        sofaBack,
        coffeeTbl,
        candle,
        bedBase,
        mattress,
        pil1,
        pil2,
        vanityDesk,
        vanityMirror,
        tvStand,
        tvScreen,
        hearth,
        kitchen,
        kCabs,
        ntTrunk,
        ntC1,
        ntC2,
        ntStar,
        lamp1,
        lamp2,
      );

      // Register warm ambient lights inside Lobby & 15F Apartment
      registerLight(px, 3.2, pz, 0xe9d5ff, 1.4, 18, 1.5, 0.5);
      registerLight(px + 1.5, ay + 3.3, pz + 1.5, 0xf5d0fe, 1.8, 22, 1.4, 0.8);

      // Glass Elevator Shaft & Cabin (1F = 0.08 .. 15F = 39.0)
      const shaftBack = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.14, 43.2, 2.5)),
        aptGlassMat,
      );
      shaftBack.position.set(NASTYA_LIFT_X - 1.25, 21.6, NASTYA_LIFT_Z);
      root.add(shaftBack);

      liftCabin = new THREE.Group();
      liftCabin.position.set(NASTYA_LIFT_X, 0.08, NASTYA_LIFT_Z);
      const lcFloor = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.14, 2.3)), marbleFloorMat);
      lcFloor.position.set(0, -0.05, 0);
      const lcRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.18, 2.3)), trimMat);
      lcRoof.position.set(0, 2.55, 0);
      liftDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.4, 2.0)), aptGlassMat);
      liftDoor.position.set(1.12, 1.25, 0);
      liftCabin.add(lcFloor, lcRoof, liftDoor);
      root.add(liftCabin);

      // Subtle glowing floor marker at 1F & 15F lift entry
      const liftMarkerMat = track(
        new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.65 }),
      );
      const lm1 = new THREE.Mesh(track(new THREE.RingGeometry(0.85, 1.15, 20)), liftMarkerMat);
      lm1.rotation.x = -Math.PI * 0.5;
      lm1.position.set(NASTYA_LIFT_X + 2.0, 0.12, NASTYA_LIFT_Z);
      const lm15 = lm1.clone();
      lm15.position.y = ay + 0.04;
      root.add(lm1, lm15);
    }
  });

  // =========================================================================
  // 3. INNER COURTYARD: CHRISTMAS TREE, SPORT COURT, BENCHES, COFFEE KIOSK
  // =========================================================================
  // Central Christmas tree
  const treePot = new THREE.Mesh(track(new THREE.CylinderGeometry(1.9, 2.2, 0.6, 12)), creamStoneMat);
  treePot.position.set(-126, 0.38, -804);
  const tTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.55, 1.8, 8)), trunkMat);
  tTrunk.position.set(-126, 1.4, -804);
  const tC1 = new THREE.Mesh(track(new THREE.ConeGeometry(3.0, 4.0, 12)), pineGreenMat);
  tC1.position.set(-126, 3.6, -804);
  const tC2 = new THREE.Mesh(track(new THREE.ConeGeometry(2.2, 3.4, 12)), pineGreenMat);
  tC2.position.set(-126, 6.2, -804);
  const tC3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.4, 2.6, 12)), pineGreenMat);
  tC3.position.set(-126, 8.4, -804);
  const tStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55, 0)), ornamentGoldMat);
  tStar.position.set(-126, 10.0, -804);
  const tRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.1, 0.08, 6, 20)), treeGarlandMat);
  tRing.rotation.x = Math.PI * 0.5;
  tRing.position.set(-126, 2.3, -804);
  root.add(treePot, tTrunk, tC1, tC2, tC3, tStar, tRing);

  // Courtyard sport court (mini football/basketball)
  const courtMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 }),
  );
  const court = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.08, 10)), courtMat);
  court.position.set(-126, 0.12, -782);
  court.receiveShadow = true;
  root.add(court);

  // Courtyard benches
  const benchCoords: [number, number, number][] = [
    [-136, -804, Math.PI * 0.5],
    [-116, -804, -Math.PI * 0.5],
    [-126, -794, Math.PI],
    [-126, -814, 0],
  ];
  benchCoords.forEach(([bx, bz, rotY]) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.08, bz);
    bg.rotation.y = rotY;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.12, 0.65)), warmWoodMat);
    seat.position.set(0, 0.45, 0);
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.55, 0.12)), warmWoodMat);
    back.position.set(0, 0.78, -0.26);
    bg.add(seat, back);
    root.add(bg);
    benchSpots.push({ x: bx, y: 0.08, z: bz, yaw: rotY });
  });

  // Cozy courtyard coffee kiosk
  const kiosk = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 3.0, 3.4)), track(new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.55 })));
  kiosk.position.set(-112, 1.58, -771);
  const kRoof = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, 0.35, 3.9)), ornamentGoldMat);
  kRoof.position.set(-112, 3.22, -771);
  const kWin = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 1.25, 0.15)), mats.warmGlassMat);
  kWin.position.set(-112, 1.6, -769.25);
  root.add(kiosk, kRoof, kWin);
  shopZones.push({
    x: -112,
    y: 0.08,
    z: -767.5,
    radius: 4.0,
    info: {
      shopId: 'rainbow_jk_coffee',
      title: 'Кав’ярня «Веселка» у дома Насти',
      cashierName: 'Бариста Соня',
      items: [
        { id: 'cocoa_n', name: 'Лавандовый раф', price: 75, hpRestore: 20, kind: 'drink' },
        { id: 'croissant_n', name: 'Круассан с малиной', price: 85, hpRestore: 30, kind: 'food' },
        { id: 'macaron_n', name: 'Набор макаронс (5 шт.)', price: 110, hpRestore: 24, kind: 'food' },
      ],
    },
  });

  // Courtyard street lamps via InstancedMesh
  const lampCoords: [number, number][] = [
    [-138, -772],
    [-114, -772],
    [-138, -818],
    [-114, -818],
    [-92, -804],
    [-160, -804],
  ];
  const poleGeo = track(new THREE.CylinderGeometry(0.1, 0.14, 4.6, 6));
  const bulbGeo = track(new THREE.SphereGeometry(0.28, 8, 6));
  const instPoles = new THREE.InstancedMesh(poleGeo, darkIronMat, lampCoords.length);
  const instBulbs = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampCoords.length);
  lampCoords.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 2.38, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    instPoles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 4.78, lz);
    dummy.updateMatrix();
    instBulbs.setMatrixAt(i, dummy.matrix);
    registerLight(lx, 4.4, lz, 0xffd18a, 1.15, 22, 1.5, 0.2);
  });
  instPoles.instanceMatrix.needsUpdate = true;
  instBulbs.instanceMatrix.needsUpdate = true;
  root.add(instPoles, instBulbs);

  // =========================================================================
  // 4. METRO STATION «ВАСИЛЬКІВСЬКА» (Blue Line M2, beside JK east gate)
  // =========================================================================
  const vx = VASYLKIVSKA_TRACK_X; // -62
  const vy = VASYLKIVSKA_TRACK_Y; // 4.5
  const vz = VASYLKIVSKA_TRACK_Z; // -784
  const metroBlueMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.3 }),
  );
  const metroGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );

  // Ground Entrance Pavilion facing the JK east walkway
  const pavFloor = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.35, 11.0)), marbleFloorMat);
  pavFloor.position.set(vx - 8.2, -0.02, vz);
  const pavRoof = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 0.45, 11.4)), metroBlueMat);
  pavRoof.position.set(vx - 8.2, 4.1, vz);
  const pavSignTex = track(
    createSignTexture('М  ВАСИЛЬКІВСЬКА', 'СИНЯ ЛІНІЯ · ЖК «ВЕСЕЛКА»', '#0c4a6e', '#38bdf8', aniso),
  );
  const pavSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 1.5, 9.2)),
    track(new THREE.MeshBasicMaterial({ map: pavSignTex })),
  );
  pavSign.position.set(vx - 12.05, 4.25, vz);
  // Glowing blue M totem
  const mTotemPole = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 6.2, 0.35)), darkIronMat);
  mTotemPole.position.set(vx - 13.6, 3.1, vz - 5.2);
  const mTotemBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.5, 1.5, 0.35)),
    track(new THREE.MeshBasicMaterial({ color: 0x0284c7 })),
  );
  mTotemBox.position.set(vx - 13.6, 6.4, vz - 5.2);
  const mTotemGlow = new THREE.Mesh(track(new THREE.RingGeometry(0.45, 0.65, 20)), metroGlowMat);
  mTotemGlow.position.set(vx - 13.6, 6.4, vz - 5.0);
  mTotemGlow.rotation.y = -Math.PI * 0.5;
  root.add(pavFloor, pavRoof, pavSign, mTotemPole, mTotemBox, mTotemGlow);

  // Elevated platform deck flush with continuous viaduct west edge (x: -68.75..-64.15, z: -797..-771, top y = 4.5)
  const platDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.5, 26.0)), marbleFloorMat);
  platDeck.position.set(vx - 4.45, vy - 0.25, vz);
  platDeck.receiveShadow = true;
  const platCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.35, 26.4)), metroBlueMat);
  platCanopy.position.set(vx - 4.45, vy + 3.85, vz);
  const platEdge = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.08, 25.8)), metroGlowMat);
  platEdge.position.set(vx - 2.28, vy + 0.04, vz);
  root.add(platDeck, platCanopy, platEdge);

  // Platform pillars (4)
  [-9, -3, 3, 9].forEach((oz) => {
    const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, vy + 3.8, 0.55)), darkIronMat);
    col.position.set(vx - 4.45, (vy + 3.8) * 0.5, vz + oz);
    root.add(col);
  });

  // Stair / escalator ramp from ground (-75, 0.08) up to platform (-65.7, 4.5)
  const rampLen = 10.6;
  const ramp = new THREE.Mesh(track(new THREE.BoxGeometry(rampLen, 0.35, 4.2)), marbleFloorMat);
  ramp.position.set(-70.2, 2.2, vz + 4.0);
  ramp.rotation.z = Math.atan2(4.42, 9.6);
  root.add(ramp);

  // Continuous rail viaduct deck, ballast, sleepers & steel rails are provided by masterLoopCurve in metroNetwork.ts

  // Parked Blue Metro Train with sliding doors (rests cleanly on continuous rails at vy + 0.14)
  const trainGrp = new THREE.Group();
  trainGrp.position.set(vx, vy + 0.14, vz);
  const trainBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.45 }),
  );
  const trainDoors: THREE.Mesh[] = [];
  [-6.2, 0, 6.2].forEach((cz) => {
    const car = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 2.85, 5.8)), trainBodyMat);
    car.position.set(0, 1.55, cz);
    const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 0.25, 5.82)), ornamentGoldMat);
    stripe.position.set(0, 1.15, cz);
    const dL = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.9, 1.0)), aptGlassMat);
    dL.position.set(-1.34, 1.15, cz - 1.4);
    const dR = dL.clone();
    dR.position.z = cz + 1.4;
    trainGrp.add(car, stripe, dL, dR);
    trainDoors.push(dL, dR);
  });
  root.add(trainGrp);

  registerLight(vx - 6.0, 6.5, vz, 0x38bdf8, 1.5, 24, 1.4, 0.5);

  markDynamic(liftCabin, liftDoor, barrierPivot, trainGrp);
  scene.add(root);

  return {
    isNearNastyaLift: (pos: THREE.Vector3) => {
      if (Math.hypot(pos.x - NASTYA_LIFT_X, pos.z - NASTYA_LIFT_Z) > 4.2) return false;
      return pos.y < 3.0 || Math.abs(pos.y - NASTYA_APT_FLOOR_Y) < 3.0;
    },
    setNastyaLiftHeight: (y: number, doorsClosed: boolean) => {
      liftCabin.position.y = y;
      liftDoor.position.z = doorsClosed ? 0 : 1.75;
      liftDoor.visible = doorsClosed;
    },
    isNearVasylkivskaTrain: (pos: THREE.Vector3) => {
      return (
        Math.abs(pos.x - (vx - 4.45)) < 4.8 &&
        Math.abs(pos.z - vz) < 12.0 &&
        Math.abs(pos.y - vy) < 2.2
      );
    },
    setVasylkivskaTrainOffset: (offsetZ: number) => {
      trainGrp.position.z = vz + offsetZ;
    },
    setNastyaAptState: (state) => {
      if (aptTvMat) {
        aptTvMat.emissiveIntensity = state.tvOn ? 0.95 : 0.0;
        aptTvMat.color.setHex(state.tvOn ? 0x1e1b4b : 0x090d16);
      }
      if (aptHearthMat) {
        aptHearthMat.emissiveIntensity = state.fireplaceOn ? 1.9 : 0.0;
        aptHearthMat.color.setHex(state.fireplaceOn ? 0xf97316 : 0x1f2937);
      }
      if (aptLamp1) aptLamp1.visible = state.lightsOn;
      if (aptLamp2) aptLamp2.visible = state.lightsOn;
    },
    update: (dt: number, elapsedSec: number, playerPos: THREE.Vector3) => {
      // Smoothly lift entrance barrier when player/car approaches the North gate
      const distGate = Math.hypot(playerPos.x + 126, playerPos.z + 760);
      const targetAngle = distGate < 13 ? Math.PI * 0.44 : 0;
      barrierPivot.rotation.z = THREE.MathUtils.damp(barrierPivot.rotation.z, targetAngle, 6, dt);

      // Gentle metro door breathing when near Vasylkivska
      if (Math.hypot(playerPos.x - vx, playerPos.z - vz) < 40) {
        const dOpen = Math.max(0, Math.sin(elapsedSec * 0.7)) * 0.35;
        for (let i = 0; i < trainDoors.length; i++) {
          const sign = i % 2 === 0 ? -1 : 1;
          const carBase = (Math.floor(i / 2) - 1) * 6.2;
          trainDoors[i].position.z = carBase + sign * 1.4 + sign * dOpen;
        }
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
