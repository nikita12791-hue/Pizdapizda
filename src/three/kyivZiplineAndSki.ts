import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import { groundHeightAt } from './worldTerrain';
import type { SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';
import type { KyivTextureLibrary } from './textures';

export type SkiSlopeId = 'volodymyr' | 'park_slavy';

export interface ZiplinePose {
  playerPos: THREE.Vector3;
  nastyaPos: THREE.Vector3;
  yaw: number;
}

export interface SkiGateInfo {
  id: string;
  slopeId: SkiSlopeId;
  x: number;
  y: number;
  z: number;
}

export interface KyivZiplineAndSkiRig {
  isNearArchZipline: (pos: THREE.Vector3) => boolean;
  getZiplinePose: (t: number) => ZiplinePose;
  setZiplineActive: (active: boolean, progress: number, hasNastya: boolean) => void;
  getNearSkiBooth: (pos: THREE.Vector3) => SkiSlopeId | null;
  checkSkiGateHit: (pos: THREE.Vector3) => SkiGateInfo | null;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

function createSignCanvasTex(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 46);
  ctx.fillStyle = accent;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 256, 92);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKyivZiplineAndSki(
  scene: THREE.Scene,
  colliders: BoxCollider[],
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
  textures?: KyivTextureLibrary,
): KyivZiplineAndSkiRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivZiplineAndSkiSlopes';

  const { darkIronMat, warmWoodMat, snowMat, goldMat } = mats;
  const steelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.steelTruss,
      color: 0x7b8ea3,
      metalness: 0.72,
      roughness: 0.34,
    }),
  );
  const redGateMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.65, roughness: 0.4 }),
  );
  const blueGateMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.65, roughness: 0.4 }),
  );
  const amberGlowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.4, roughness: 0.25 }),
  );
  const cableMat = track(
    new THREE.MeshStandardMaterial({
      map: textures?.brushedTitanium,
      color: 0xb0bccb,
      metalness: 0.8,
      roughness: 0.26,
    }),
  );

  // =========================================================================
  // 1. ARCH OF FREEDOM -> TRUKHANIV ISLAND ZIPLINE (КАНАТНА ДОРОГА / ТРОЛЕЙ)
  // Start: (-76.0, 26.0, -96.5) -> End: (152.0, 0.2, -40.0) (~235m over Dnieper!)
  // =========================================================================
  const ZIP_START = new THREE.Vector3(-76.0, 26.0, -96.5);
  const ZIP_END = new THREE.Vector3(152.0, 0.2, -40.0);
  const zipDx = ZIP_END.x - ZIP_START.x;
  const zipDz = ZIP_END.z - ZIP_START.z;
  const zipYaw = Math.atan2(-zipDx, -zipDz);

  // Start Deck & A-Frame Pylon on Arch Overlook
  const startGrp = new THREE.Group();
  startGrp.position.copy(ZIP_START);
  startGrp.rotation.y = zipYaw;

  const startDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.4, 4.4)), warmWoodMat);
  startDeck.position.set(0, 0.2, 0);
  const postGeo = track(new THREE.CylinderGeometry(0.14, 0.18, 4.8, 10));
  [-1.5, 1.5].forEach((px) => {
    const post = new THREE.Mesh(postGeo, steelMat);
    post.position.set(px, 2.4, -1.6);
    startGrp.add(post);
  });
  const startCrossbeam = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.34, 0.36)), goldMat);
  startCrossbeam.position.set(0, 4.7, -1.6);
  const zipSignTex = track(createSignCanvasTex('ТРОЛЕЙ НА ТРУХАНІВ', '235 м над Дніпром · Старт 26 м', '#38bdf8'));
  const startSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.4, 0.85, 0.14)),
    track(new THREE.MeshStandardMaterial({ map: zipSignTex, emissiveMap: zipSignTex, emissive: 0xffffff, emissiveIntensity: 0.9 })),
  );
  startSign.position.set(0, 5.4, -1.6);
  const startOrb = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 10, 8)), amberGlowMat);
  startOrb.position.set(0, 6.0, -1.6);

  const zipOperator = createNpcPerson({ coatColor: 0x0284c7, hatColor: 0xfacc15, yaw: 0 });
  zipOperator.group.position.set(2.1, 0.1, 0.4);
  disposables.push(zipOperator);

  startGrp.add(startDeck, startCrossbeam, startSign, startOrb, zipOperator.group);
  root.add(startGrp);
  registerLight(ZIP_START.x, ZIP_START.y + 5.2, ZIP_START.z, 0x38bdf8, 3.2, 22, 1.35, 1.5);

  // Landing Tower & Cushion Pad on Trukhaniv Island
  const endGrp = new THREE.Group();
  endGrp.position.copy(ZIP_END);
  endGrp.rotation.y = zipYaw;
  const endDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.45, 5.2)), warmWoodMat);
  endDeck.position.set(0, 0.22, 0);
  const matPad = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.35, 3.2)), redGateMat);
  matPad.position.set(0, 0.55, 0.6);
  [-1.7, 1.7].forEach((px) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 5.0, 10)), steelMat);
    post.position.set(px, 2.5, 1.6);
    endGrp.add(post);
  });
  const endBeam = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.38, 0.4)), goldMat);
  endBeam.position.set(0, 4.9, 1.6);
  const endBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 10, 8)), amberGlowMat);
  endBeacon.position.set(0, 5.4, 1.6);
  endGrp.add(endDeck, matPad, endBeam, endBeacon);
  root.add(endGrp);
  registerLight(ZIP_END.x, ZIP_END.y + 4.8, ZIP_END.z, 0xf59e0b, 2.8, 22, 1.35, 1.4);

  // Twin Catenary Steel Cables across the Dnieper
  const anchorStart = new THREE.Vector3(ZIP_START.x, ZIP_START.y + 4.55, ZIP_START.z);
  const anchorEnd = new THREE.Vector3(ZIP_END.x, ZIP_END.y + 4.7, ZIP_END.z);
  const rightVec = new THREE.Vector3(-Math.cos(zipYaw), 0, Math.sin(zipYaw));

  const cableSagAt = (t: number) => 4.2 * 4 * t * (1 - t);
  const evalCableCenter = (t: number, out: THREE.Vector3) => {
    out.lerpVectors(anchorStart, anchorEnd, t);
    out.y -= cableSagAt(t);
    return out;
  };

  [-0.55, 0.55].forEach((latOffset) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const p = new THREE.Vector3();
      evalCableCenter(t, p);
      p.addScaledVector(rightVec, latOffset);
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 48, 0.055, 6, false)), cableMat);
    root.add(tube);
  });

  // Animated Moving Pulley Trolley & Twin Harness
  const trolleyGrp = new THREE.Group();
  const trolleyBar = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.14, 0.36)), goldMat);
  const wheelL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 10)), darkIronMat);
  wheelL.rotation.z = Math.PI * 0.5;
  wheelL.position.set(-0.55, 0.1, 0);
  const wheelR = wheelL.clone();
  wheelR.position.x = 0.55;
  const strapMain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 6)), redGateMat);
  strapMain.position.set(0, -0.78, 0);
  const strapSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.08, 0.36)), darkIronMat);
  strapSeat.position.set(0, -1.55, 0);
  const strapSide = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 1.55, 6)), amberGlowMat);
  strapSide.position.set(0.62, -0.78, 0);
  trolleyGrp.add(trolleyBar, wheelL, wheelR, strapMain, strapSeat, strapSide);
  trolleyGrp.position.copy(anchorStart);
  trolleyGrp.rotation.y = zipYaw;
  root.add(trolleyGrp);

  const _tmpZipPos = new THREE.Vector3();
  const _outPlayerPos = new THREE.Vector3();
  const _outNastyaPos = new THREE.Vector3();

  // =========================================================================
  // 2. SNOWBOARDING & SKIING SLOPES (ВОЛОДИМИРСЬКА ГІРКА + ПАРК СЛАВИ)
  // =========================================================================
  const skiGates: SkiGateInfo[] = [];
  const gateRings: { mesh: THREE.Mesh; phase: number }[] = [];

  const addSkiRentalBooth = (
    x: number,
    y: number,
    z: number,
    yaw: number,
    title: string,
    subtitle: string,
    accent: string,
  ) => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.rotation.y = yaw;
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 2.7, 2.8)), warmWoodMat);
    base.position.y = 1.35;
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 0.32, 3.3)), blueGateMat);
    roof.position.y = 2.86;
    const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(3.7, 0.14, 3.1)), snowMat);
    roofSnow.position.y = 3.08;
    const tex = track(createSignCanvasTex(title, subtitle, accent));
    const sign = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.2, 0.78, 0.12)),
      track(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.9 })),
    );
    sign.position.set(0, 3.55, 0);

    // Decorative displayed snowboards & skis leaned beside booth
    const dispBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 1.55, 0.05)), redGateMat);
    dispBoard.position.set(-1.95, 0.85, 0.2);
    dispBoard.rotation.z = -0.14;
    const dispSki = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 1.65, 0.04)), amberGlowMat);
    dispSki.position.set(1.95, 0.85, 0.2);
    dispSki.rotation.z = 0.12;

    const npc = createNpcPerson({ coatColor: 0x0f766e, hatColor: 0xf97316, yaw: 0 });
    npc.group.position.set(0, 0.1, 1.85);
    disposables.push(npc);

    bg.add(base, roof, roofSnow, sign, dispBoard, dispSki, npc.group);
    root.add(bg);
    colliders.push({
      minX: x - 1.8,
      maxX: x + 1.8,
      minZ: z - 1.6,
      maxZ: z + 1.6,
      minY: y - 1.0,
      maxY: y + 4.0,
    });
    registerLight(x, y + 3.4, z, 0x38bdf8, 2.4, 18, 1.4, 1.2);
  };

  const addSlalomSlope = (
    slopeId: SkiSlopeId,
    startX: number,
    endX: number,
    centerZ: number,
    finishText: string,
  ) => {
    const gateCount = 6;
    for (let i = 0; i < gateCount; i++) {
      const t = (i + 0.6) / (gateCount + 0.4);
      const gx = THREE.MathUtils.lerp(startX, endX, t);
      const gz = centerZ + (i % 2 === 0 ? -2.2 : 2.2);
      const gy = groundHeightAt(gx, gz, 26);

      const gateMat = i % 2 === 0 ? redGateMat : blueGateMat;
      const gGrp = new THREE.Group();
      gGrp.position.set(gx, gy, gz);

      const poleL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8)), gateMat);
      poleL.position.set(0, 1.1, -1.6);
      const poleR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8)), gateMat);
      poleR.position.set(0, 1.1, 1.6);
      const banner = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.45, 3.2)), gateMat);
      banner.position.set(0, 1.95, 0);

      const beacon = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.05, 8, 14)), amberGlowMat);
      beacon.position.set(0, 2.4, 0);
      gateRings.push({ mesh: beacon, phase: i * 0.9 });

      gGrp.add(poleL, poleR, banner, beacon);
      root.add(gGrp);

      skiGates.push({ id: `${slopeId}_g${i}`, slopeId, x: gx, y: gy, z: gz });
    }

    // Finish Arch at bottom of slope
    const finY = groundHeightAt(endX, centerZ, 5);
    const finGrp = new THREE.Group();
    finGrp.position.set(endX, finY, centerZ);
    const fPostL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 10)), goldMat);
    fPostL.position.set(0, 1.8, -3.2);
    const fPostR = fPostL.clone();
    fPostR.position.z = 3.2;
    const fTex = track(createSignCanvasTex('ФІНІШ СПУСКУ', finishText, '#facc15'));
    const fCross = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.22, 0.95, 6.8)),
      track(new THREE.MeshStandardMaterial({ map: fTex, emissiveMap: fTex, emissive: 0xffffff, emissiveIntensity: 0.9 })),
    );
    fCross.position.set(0, 3.6, 0);
    finGrp.add(fPostL, fPostR, fCross);
    root.add(finGrp);
    registerLight(endX, finY + 3.4, centerZ, 0xfacc15, 2.5, 20, 1.35, 1.2);
  };

  // Slope 1: Volodymyrska Hill (Booth at (-73.5, 26, 28) -> Slope x: -69 -> -21, z: 28)
  addSkiRentalBooth(-74.5, 26.0, 22.0, 0, 'ПРОКАТ ЛИЖ ТА СНОУБОРДІВ', 'Спуск: Володимирська гірка', '#38bdf8');
  addSlalomSlope('volodymyr', -68.0, -21.0, 28.5, 'ВОЛОДИМИРСЬКА ГІРКА');

  // Slope 2: Park Slavy / Lavra Bluff (Booth at (89.0, 18.0, -296.0) -> Slope x: 92 -> 124, z: -302)
  addSkiRentalBooth(89.0, 18.0, -295.0, Math.PI, 'СКЛОН ПАРК СЛАВИ', 'Спуск на замерзлий Дніпро', '#f97316');
  addSlalomSlope('park_slavy', 93.0, 123.5, -302.5, 'ПАРК СЛАВИ · ДНІПРО');

  scene.add(root);

  const gateCooldown = new Map<string, number>();

  return {
    isNearArchZipline: (pos: THREE.Vector3) => {
      return pos.y >= 22.0 && Math.hypot(pos.x - ZIP_START.x, pos.z - ZIP_START.z) < 4.5;
    },
    getZiplinePose: (t: number) => {
      const clamped = THREE.MathUtils.clamp(t, 0, 1);
      evalCableCenter(clamped, _tmpZipPos);
      _outPlayerPos.set(_tmpZipPos.x, _tmpZipPos.y - 2.35, _tmpZipPos.z);
      _outNastyaPos.copy(_outPlayerPos).addScaledVector(rightVec, 0.72);
      return {
        playerPos: _outPlayerPos,
        nastyaPos: _outNastyaPos,
        yaw: zipYaw,
      };
    },
    setZiplineActive: (active: boolean, progress: number, hasNastya: boolean) => {
      const t = active ? THREE.MathUtils.clamp(progress, 0, 1) : 0;
      evalCableCenter(t, trolleyGrp.position);
      strapSide.visible = hasNastya;
    },
    getNearSkiBooth: (pos: THREE.Vector3) => {
      if (pos.y >= 21.0 && Math.hypot(pos.x + 74.5, pos.z - 22.0) < 5.0) {
        return 'volodymyr';
      }
      if (pos.y >= 14.0 && Math.hypot(pos.x - 89.0, pos.z + 295.0) < 5.0) {
        return 'park_slavy';
      }
      return null;
    },
    checkSkiGateHit: (pos: THREE.Vector3) => {
      const now = performance.now();
      for (let i = 0; i < skiGates.length; i++) {
        const g = skiGates[i];
        const last = gateCooldown.get(g.id) ?? 0;
        if (now - last < 4500) continue;
        if (Math.hypot(pos.x - g.x, pos.z - g.z) < 2.35 && Math.abs(pos.y - g.y) < 3.0) {
          gateCooldown.set(g.id, now);
          return g;
        }
      }
      return null;
    },
    update: (dt: number, timeSec: number, _playerPos: THREE.Vector3) => {
      for (let i = 0; i < gateRings.length; i++) {
        gateRings[i].mesh.rotation.y += dt * 1.8;
        const s = 0.9 + Math.sin(timeSec * 4 + gateRings[i].phase) * 0.14;
        gateRings[i].mesh.scale.setScalar(s);
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
