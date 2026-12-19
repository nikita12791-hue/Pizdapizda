import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import type { ActiveShopInfo, MetroStationId } from '../types/scene';
import type { KyivTextureLibrary } from './textures';
import { buildOsokorkySovietDistrict } from './kyivOsokorkyDistrict';
import { buildKyivBotanicalGarden } from './kyivBotanicalGarden';
import { buildTroieshchynaAndBridge } from './kyivTroieshchynaAndBridge';
import { buildKyivExtraPlaces } from './kyivExtraPlaces';
import { buildKyivGrandLandmarks2 } from './kyivGrandLandmarks2';
import { buildKyivMegaPlaces3 } from './kyivMegaPlaces3';
import { buildKyivLiveWorld } from './kyivLiveWorld';

export interface NewPlacesSharedContext {
  root: THREE.Group;
  colliders: BoxCollider[];
  shopZones: Array<{ x: number; y: number; z: number; radius: number; info: ActiveShopInfo }>;
  disposables: { dispose: () => void }[];
  textures: KyivTextureLibrary;
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance?: number,
    decay?: number,
    phase?: number,
  ) => void;
  mats: {
    snowMat: THREE.Material;
    graniteMat: THREE.Material;
    plazaMat: THREE.Material;
    darkIronMat: THREE.Material;
    goldMat: THREE.Material;
    warmWoodMat: THREE.Material;
    marbleFloorMat: THREE.Material;
    pineGreenMat: THREE.Material;
    trunkMat: THREE.Material;
    brickMat: THREE.Material;
    warmGlassMat: THREE.Material;
    clearGlassMat: THREE.Material;
    lampBulbMat: THREE.Material;
    metroBlueMat?: THREE.Material;
    metroRedMat?: THREE.Material;
    metroGreenMat?: THREE.Material;
  };
}

export interface NewPlacesHandle {
  update: (dt: number, elapsedSec: number) => void;
  getNearMetroStation: (pos: THREE.Vector3) => MetroStationId | null;
  setStationTrainOffset: (station: MetroStationId, offset: number) => void;
  isNearBalloonPad: (pos: THREE.Vector3) => boolean;
  setBalloonTransform: (x: number, y: number, z: number, yaw: number, burnerActive: boolean) => void;
  getBalloonPadPos: () => [number, number, number];
  isNearKaraoke: (pos: THREE.Vector3) => boolean;
  isNearBilliard: (pos: THREE.Vector3) => boolean;
  triggerBilliardBreak: () => void;
  isNearFlowerShop: (pos: THREE.Vector3) => boolean;
  isNearTsumLift: (pos: THREE.Vector3) => boolean;
  setParachuteVisible: (visible: boolean, x: number, y: number, z: number, yaw: number, tiltX: number, tiltZ: number) => void;
  setFireworksNightMode: (isNightOrDusk: boolean) => void;
  triggerFireworks: () => void;
  getTramPose: () => { x: number; y: number; z: number; yaw: number };
  isNearTramStop: (x: number, z: number) => boolean;
  isNearMovingTram: (x: number, z: number) => boolean;
  callTramToward: (x: number, z: number) => void;
  getDriftGateHit: (x: number, z: number, nextGateIndex: number) => boolean;
  driftGateCount: number;
  isFireworksActive: () => boolean;
  isNearProtasivLift: (x: number, y: number, z: number) => 'bottom' | 'top' | null;
  getProtasivRidePose: (t: number) => { x: number; y: number; z: number; yaw: number };
}

function makeCanvasSign(text: string, subText: string, bg: string, fg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
    ctx.fillStyle = fg;
    ctx.font = 'bold 42px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c.width / 2, subText ? 62 : 80);
    if (subText) {
      ctx.fillStyle = accent;
      ctx.font = 'bold 25px Inter, sans-serif';
      ctx.fillText(subText, c.width / 2, 114);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function buildKyivNewPlaces(ctx: NewPlacesSharedContext): NewPlacesHandle {
  const { root, colliders, shopZones, disposables, textures, registerLight, mats } = ctx;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const makeMat = (params: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(params));
  const makeSignMat = (title: string, sub: string, bg: string, fg: string, accent: string, emissive = 0.48) => {
    const tex = track(makeCanvasSign(title, sub, bg, fg, accent));
    return makeMat({
      map: tex,
      emissive: new THREE.Color(bg === '#0f172a' ? accent : '#fff4d6'),
      emissiveMap: tex,
      emissiveIntensity: emissive,
      roughness: 0.4,
    });
  };

  const grp = new THREE.Group();
  root.add(grp);

  // Shared textured materials
  const concreteMat = makeMat({
    map: textures.concretePanel,
    bumpMap: textures.concreteBump,
    bumpScale: 0.04,
    color: 0xd8dee6,
    roughness: 0.82,
  });
  const creamStoneMat = makeMat({
    map: textures.facadeCream,
    color: 0xf6efe0,
    roughness: 0.74,
  });
  const sculptureMat = makeMat({
    map: textures.graniteWall,
    color: 0xdbe3ec,
    roughness: 0.62,
  });
  const bronzeMat = makeMat({
    map: textures.brushedTitanium,
    color: 0x8d6945,
    roughness: 0.42,
    metalness: 0.62,
  });
  const patonSteelMat = makeMat({
    map: textures.steelTruss,
    color: 0x4b8772,
    roughness: 0.48,
    metalness: 0.62,
  });
  const patonRedRailMat = makeMat({
    map: textures.steelTruss,
    color: 0xb01b44,
    roughness: 0.46,
    metalness: 0.38,
  });
  const asphaltMat = makeMat({
    map: textures.asphaltClean,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    color: 0xb0bccb,
    roughness: 0.9,
  });
  const icePondMat = makeMat({
    map: textures.koiIceWater,
    color: 0xdbf0ff,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.14,
    roughness: 0.14,
    metalness: 0.22,
  });
  const glassGreenhouseMat = makeMat({
    color: 0xd1fae5,
    emissive: 0xfde68a,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.4,
    roughness: 0.08,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const tropicalGreenMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x86efac,
    roughness: 0.78,
  });
  const palmDarkMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x4ade80,
    roughness: 0.8,
  });
  const neonPinkMat = makeMat({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.5 });
  const neonCyanMat = makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5 });
  const neonGoldMat = makeMat({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.3 });
  const velvetRedMat = makeMat({
    map: textures.carpetVelvet,
    color: 0xe8b4b4,
    roughness: 0.82,
  });
  const leatherDarkMat = makeMat({
    map: textures.asphaltClean,
    color: 0x4b5563,
    roughness: 0.52,
  });
  const feltGreenMat = makeMat({
    map: textures.billiardFelt,
    color: 0xd1fae5,
    roughness: 0.9,
  });
  const cathedralWhiteMat = makeMat({
    map: textures.stuccoWhite,
    color: 0xfaf8f5,
    roughness: 0.66,
  });
  const metroBlueMat = mats.metroBlueMat ?? makeMat({ color: 0x2563eb, roughness: 0.4 });
  const metroRedMat = mats.metroRedMat ?? makeMat({ color: 0xdc2626, roughness: 0.4 });
  const metroGreenMat = mats.metroGreenMat ?? makeMat({ color: 0x16a34a, roughness: 0.4 });
  const metroSilverMat = makeMat({
    map: textures.brushedTitanium,
    color: 0xeef3f8,
    roughness: 0.32,
    metalness: 0.58,
  });
  const yellowSafetyMat = makeMat({ color: 0xfacc15, roughness: 0.4 });
  const redPlayMat = makeMat({ color: 0xdc2626, roughness: 0.5 });

  const addPine = (x: number, y: number, z: number, scale = 1.0) => {
    const t = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2 * scale, 0.28 * scale, 1.4 * scale, 7)), mats.trunkMat);
    t.position.set(x, y + 0.7 * scale, z);
    const c1 = new THREE.Mesh(track(new THREE.ConeGeometry(1.55 * scale, 2.8 * scale, 8)), mats.pineGreenMat);
    c1.position.set(x, y + 2.4 * scale, z);
    const c2 = new THREE.Mesh(track(new THREE.ConeGeometry(1.1 * scale, 2.3 * scale, 8)), mats.pineGreenMat);
    c2.position.set(x, y + 3.9 * scale, z);
    const snowCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.65 * scale, 0.8 * scale, 8)), mats.snowMat);
    snowCap.position.set(x, y + 4.8 * scale, z);
    grp.add(t, c1, c2, snowCap);
  };

  const addLamp = (x: number, y: number, z: number, dist = 20) => {
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 4.4, 8)), mats.darkIronMat);
    pole.position.set(x, y + 2.2, z);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 8, 6)), mats.lampBulbMat);
    bulb.position.set(x, y + 4.5, z);
    grp.add(pole, bulb);
    registerLight(x, y + 4.3, z, 0xffeed0, 1.8, dist, 1.4, x * 0.1 + z * 0.07);
  };

  const addBench = (x: number, y: number, z: number, rotY = 0) => {
    const b = new THREE.Group();
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.12, 0.6)), mats.warmWoodMat);
    seat.position.set(0, 0.45, 0);
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.5, 0.1)), mats.warmWoodMat);
    back.position.set(0, 0.78, -0.25);
    [-0.95, 0.95].forEach((lx) => {
      const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.45, 0.52)), mats.darkIronMat);
      leg.position.set(lx, 0.225, 0);
      b.add(leg);
    });
    b.add(seat, back);
    b.position.set(x, y, z);
    b.rotation.y = rotY;
    grp.add(b);
  };

  const addGazebo = (x: number, y: number, z: number, r = 3.2) => {
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(r, r + 0.3, 0.4, 8)), mats.marbleFloorMat);
    base.position.set(x, y + 0.2, z);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(r + 0.5, 2.2, 8)), patonSteelMat);
    roof.position.set(x, y + 4.4, z);
    const finial = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28)), mats.goldMat);
    finial.position.set(x, y + 5.7, z);
    grp.add(base, roof, finial);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 6)), cathedralWhiteMat);
      col.position.set(x + Math.cos(a) * (r - 0.35), y + 1.9, z + Math.sin(a) * (r - 0.35));
      grp.add(col);
    }
  };

  // =========================================================================
  // METRO STATION BUILDER FOR ALL 8 NEW STATIONS (WITH WALKABLE STAIR RAMPS!)
  // =========================================================================
  interface StationEntry {
    id: MetroStationId;
    x: number;
    y: number;
    z: number;
    axis: 'x' | 'z';
    train: THREE.Group;
    baseCoord: number;
  }
  const stations: StationEntry[] = [];

  const buildStation = (opts: {
    id: MetroStationId;
    name: string;
    trackX: number;
    trackY: number;
    trackZ: number;
    axis: 'z' | 'x';
    lineMat: THREE.Material;
    platSide: number;
  }) => {
    const st = new THREE.Group();
    const { trackX, trackY, trackZ, axis, platSide } = opts;
    const platLen = 20.0;
    const platW = 4.6;
    const deckY = trackY - 0.05;

    const pX = axis === 'z' ? trackX + platSide * 3.7 : trackX;
    const pZ = axis === 'x' ? trackZ + platSide * 3.7 : trackZ;

    const plat = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'z' ? platW : platLen, 0.35, axis === 'z' ? platLen : platW)),
      mats.marbleFloorMat,
    );
    plat.position.set(pX, deckY, pZ);
    plat.receiveShadow = true;

    const canopy = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'z' ? platW + 0.8 : platLen + 1.0, 0.25, axis === 'z' ? platLen + 1.0 : platW + 0.8)),
      opts.lineMat,
    );
    canopy.position.set(pX, deckY + 3.85, pZ);

    const stripe = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'z' ? 0.28 : platLen, 0.06, axis === 'z' ? platLen : 0.28)),
      yellowSafetyMat,
    );
    stripe.position.set(
      axis === 'z' ? trackX + platSide * 1.65 : trackX,
      deckY + 0.2,
      axis === 'x' ? trackZ + platSide * 1.65 : trackZ,
    );

    const signMat = makeSignMat(`М  ${opts.name}`, 'Київський метрополітен', '#0f172a', '#ffffff', '#38bdf8', 0.6);
    const sign = new THREE.Mesh(
      track(new THREE.BoxGeometry(axis === 'z' ? 0.25 : 7.6, 1.35, axis === 'z' ? 7.6 : 0.25)),
      signMat,
    );
    sign.position.set(pX + (axis === 'z' ? platSide * 2.1 : 0), deckY + 4.85, pZ + (axis === 'x' ? platSide * 2.1 : 0));

    [-6.5, 0, 6.5].forEach((off) => {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 3.8, 8)), mats.darkIronMat);
      col.position.set(axis === 'z' ? pX : pX + off, deckY + 1.9, axis === 'z' ? pZ + off : pZ);
      st.add(col);
      if (deckY > 1.2) {
        const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, deckY, 0.85)), concreteMat);
        leg.position.set(axis === 'z' ? pX : pX + off, deckY * 0.5, axis === 'z' ? pZ + off : pZ);
        st.add(leg);
      }
    });

    // Realistic Kyiv Metro staircase: solid inclined concrete carriage, crisp treads (<=0.28m rise),
    // dual steel handrails, grounded support piers, flush top landing bridge & illuminated entry portal!
    if (deckY > 0.5) {
      const rampLen = Math.max(12.0, deckY * 2.1);
      const sx = axis === 'z' ? pX + platSide * 3.8 : pX;
      const sz = axis === 'x' ? pZ + platSide * 3.8 : pZ;
      const stairW = 3.8;
      const stepCount = Math.max(14, Math.ceil(deckY / 0.28));
      const slopeLen = Math.hypot(rampLen, deckY);
      const slopeAng = Math.atan2(deckY, rampLen);

      // Solid continuous concrete ramp beam underneath the treads (no floating gaps!)
      const stringer = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? stairW - 0.1 : slopeLen + 0.2, 0.55, axis === 'z' ? slopeLen + 0.2 : stairW - 0.1)),
        concreteMat,
      );
      stringer.position.set(sx, deckY * 0.5 - 0.16, sz);
      if (axis === 'z') stringer.rotation.x = -slopeAng;
      else stringer.rotation.z = slopeAng;
      st.add(stringer);

      // Crisp closely-spaced granite treads
      const treadStep = rampLen / stepCount;
      for (let i = 0; i < stepCount; i++) {
        const t = i / (stepCount - 1);
        const step = new THREE.Mesh(
          track(new THREE.BoxGeometry(axis === 'z' ? stairW : treadStep + 0.12, 0.3, axis === 'z' ? treadStep + 0.12 : stairW)),
          i % 2 === 0 ? mats.graniteMat : mats.marbleFloorMat,
        );
        step.position.set(
          axis === 'z' ? sx : sx - rampLen * 0.5 + t * rampLen,
          deckY * t + 0.03,
          axis === 'z' ? sz - rampLen * 0.5 + t * rampLen : sz,
        );
        st.add(step);
      }

      // Grounded concrete support piers under tall staircases
      [0.42, 0.78].forEach((pt) => {
        const ph = Math.max(0.8, deckY * pt - 0.15);
        const pier = new THREE.Mesh(
          track(new THREE.BoxGeometry(axis === 'z' ? stairW - 0.5 : 0.75, ph, axis === 'z' ? 0.75 : stairW - 0.5)),
          concreteMat,
        );
        pier.position.set(
          axis === 'z' ? sx : sx - rampLen * 0.5 + pt * rampLen,
          ph * 0.5,
          axis === 'z' ? sz - rampLen * 0.5 + pt * rampLen : sz,
        );
        st.add(pier);
      });

      // Dual steel handrails + vertical stanchions along both sides of the stair
      [-1, 1].forEach((side) => {
        const railOff = side * (stairW * 0.5 - 0.12);
        const rail = new THREE.Mesh(
          track(new THREE.BoxGeometry(axis === 'z' ? 0.12 : slopeLen + 0.2, 0.1, axis === 'z' ? slopeLen + 0.2 : 0.12)),
          mats.darkIronMat,
        );
        rail.position.set(
          axis === 'z' ? sx + railOff : sx,
          deckY * 0.5 + 0.98,
          axis === 'z' ? sz : sz + railOff,
        );
        if (axis === 'z') rail.rotation.x = -slopeAng;
        else rail.rotation.z = slopeAng;
        st.add(rail);

        for (let p = 0; p <= 5; p++) {
          const pt = p / 5;
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.065, 1.05, 6)), mats.darkIronMat);
          post.position.set(
            axis === 'z' ? sx + railOff : sx - rampLen * 0.5 + pt * rampLen,
            deckY * pt + 0.52,
            axis === 'z' ? sz - rampLen * 0.5 + pt * rampLen : sz + railOff,
          );
          st.add(post);
        }
      });

      // Wide flush upper landing bridge linking stair top cleanly to the platform deck edge
      const landX = axis === 'z' ? pX + platSide * 2.1 : pX + rampLen * 0.5;
      const landZ = axis === 'z' ? pZ + rampLen * 0.5 : pZ + platSide * 2.1;
      const landing = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 4.6 : 4.8, 0.42, axis === 'z' ? 4.8 : 4.6)),
        mats.marbleFloorMat,
      );
      landing.position.set(landX, deckY, landZ);
      st.add(landing);
      const landPier = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, deckY, 1.1)), concreteMat);
      landPier.position.set(landX, deckY * 0.5, landZ);
      st.add(landPier);

      // Outer safety guardrail on landing
      const guard = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 4.5 : 0.14, 0.95, axis === 'z' ? 0.14 : 4.5)),
        mats.darkIronMat,
      );
      guard.position.set(
        axis === 'z' ? landX : landX + 2.25,
        deckY + 0.65,
        axis === 'z' ? landZ + 2.25 : landZ,
      );
      st.add(guard);

      // Illuminated street-level Entry Portal Arch at bottom of stairs («↑ ПЛАТФОРМА»)
      const entryX = axis === 'z' ? sx : sx - rampLen * 0.5 - 0.5;
      const entryZ = axis === 'z' ? sz - rampLen * 0.5 - 0.5 : sz;
      const epL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 3.2, 0.32)), opts.lineMat);
      epL.position.set(axis === 'z' ? entryX - 1.9 : entryX, 1.6, axis === 'z' ? entryZ : entryZ - 1.9);
      const epR = epL.clone();
      epR.position.set(axis === 'z' ? entryX + 1.9 : entryX, 1.6, axis === 'z' ? entryZ : entryZ + 1.9);
      const epSign = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 4.2 : 0.25, 0.95, axis === 'z' ? 0.25 : 4.2)),
        makeSignMat('М ↑ ВХІД', opts.name, '#0f172a', '#ffffff', '#38bdf8', 0.68),
      );
      epSign.position.set(entryX, 3.25, entryZ);
      st.add(epL, epR, epSign);
    }

    // Parked 3-car metro train beside platform
    const train = new THREE.Group();
    for (let c = -1; c <= 1; c++) {
      const car = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 2.4 : 5.4, 2.5, axis === 'z' ? 5.4 : 2.4)),
        metroSilverMat,
      );
      car.position.set(axis === 'x' ? c * 5.8 : 0, 1.45, axis === 'z' ? c * 5.8 : 0);
      const band = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 2.46 : 5.42, 0.38, axis === 'z' ? 5.42 : 2.46)),
        opts.lineMat,
      );
      band.position.set(axis === 'x' ? c * 5.8 : 0, 0.9, axis === 'z' ? c * 5.8 : 0);
      const win = new THREE.Mesh(
        track(new THREE.BoxGeometry(axis === 'z' ? 2.44 : 4.8, 0.85, axis === 'z' ? 4.8 : 2.44)),
        mats.warmGlassMat,
      );
      win.position.set(axis === 'x' ? c * 5.8 : 0, 1.85, axis === 'z' ? c * 5.8 : 0);
      train.add(car, band, win);
    }
    train.position.set(trackX, trackY, trackZ);
    st.add(plat, canopy, stripe, sign, train);
    grp.add(st);
    registerLight(pX, deckY + 3.2, pZ, 0xfff3d6, 2.4, 24, 1.3, trackX * 0.05);

    stations.push({
      id: opts.id,
      x: pX,
      y: deckY,
      z: pZ,
      axis,
      train,
      baseCoord: axis === 'z' ? trackZ : trackX,
    });
  };

  // =========================================================================
  // 1. ОБОЛОНСЬКА НАБЕРЕЖНА & ПАРК «НАТАЛКА» (x: 34..152, z: 458..568)
  // =========================================================================
  // Clean non-overlapping embankment layers with polygonOffset so zero Z-fighting appears near Kyiv Sea
  const obPromMat = mats.plazaMat.clone();
  obPromMat.polygonOffset = true;
  obPromMat.polygonOffsetFactor = -1;
  obPromMat.polygonOffsetUnits = -1;
  const obRoadMat = asphaltMat.clone();
  obRoadMat.polygonOffset = true;
  obRoadMat.polygonOffsetFactor = -2;
  obRoadMat.polygonOffsetUnits = -2;
  disposables.push(obPromMat, obRoadMat);

  const obolonGround = new THREE.Mesh(track(new THREE.BoxGeometry(98, 1.0, 114)), mats.snowMat);
  obolonGround.position.set(82, -0.5, 514); // x: 33..131, z: 457..571, top y = 0.0
  obolonGround.receiveShadow = true;
  const obolonProm = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.14, 114)), obPromMat);
  obolonProm.position.set(42, 0.07, 514); // x: 34..50
  obolonProm.receiveShadow = true;
  const obolonRoad = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.12, 112)), obRoadMat);
  obolonRoad.position.set(58, 0.06, 514); // x: 52..64
  obolonRoad.receiveShadow = true;
  // Cross-walk starts strictly east of obolonRoad (x: 64.2..124) — zero overlap Z-fighting!
  const parkWalk = new THREE.Mesh(track(new THREE.BoxGeometry(59.8, 0.13, 9.0)), obPromMat);
  parkWalk.position.set(94.1, 0.065, 514);
  parkWalk.receiveShadow = true;
  // Granite quay edge running north-south right along the Dnieper water edge of Park Natalka (x = 128.4)
  const obQuayWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 1.2, 114)), mats.graniteMat);
  obQuayWall.position.set(129.2, -0.45, 514);
  obQuayWall.receiveShadow = true;
  // Connector walkway from central Park Natalka north directly toward Kyiv Sea promenade (x: 82, z: 518.5..571)
  const parkNorthLink = new THREE.Mesh(track(new THREE.BoxGeometry(8.6, 0.13, 52.5)), obPromMat);
  parkNorthLink.position.set(82, 0.065, 544.8);
  parkNorthLink.receiveShadow = true;
  // Paved approach split cleanly around obolonProm (x:34..50) & obolonRoad (x:52..64) — zero Z-fighting!
  const waveBridgeApproach = new THREE.Mesh(track(new THREE.BoxGeometry(64.3, 0.13, 7.6)), obPromMat);
  waveBridgeApproach.position.set(96.35, 0.065, 486); // x: 64.2..128.5
  waveBridgeApproach.receiveShadow = true;
  const waveBridgeCrosswalk = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.13, 6.2)), obPromMat);
  waveBridgeCrosswalk.position.set(58, 0.08, 486); // top 0.145, clear above obolonRoad (0.12)
  grp.add(waveBridgeCrosswalk);
  // Second north wooden boardwalk connecting Park Natalka north (x=124) directly to Obolon Island north pier (x=204, z=444)
  const northIslandBoardwalk = new THREE.Mesh(track(new THREE.BoxGeometry(78.0, 0.34, 4.6)), mats.warmWoodMat);
  northIslandBoardwalk.position.set(162, 0.135, 444); // top 0.305 vs islPier 0.335
  northIslandBoardwalk.receiveShadow = true;
  [134, 152, 170, 188].forEach((px) => {
    const pil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 2.2, 8)), mats.graniteMat);
    pil.position.set(px, -0.95, 444);
    grp.add(pil);
  });
  [-2.15, 2.15].forEach((oz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(78.0, 0.14, 0.16)), mats.darkIronMat);
    rail.position.set(162, 0.95, 444 + oz);
    grp.add(rail);
  });
  grp.add(obolonGround, obolonProm, obolonRoad, parkWalk, obQuayWall, parkNorthLink, waveBridgeApproach, northIslandBoardwalk);

  // Park Natalka Grand Entrance Arch
  const natalkaArch = new THREE.Mesh(
    track(new THREE.TorusGeometry(6.8, 0.65, 10, 24, Math.PI)),
    cathedralWhiteMat,
  );
  natalkaArch.position.set(82, 0.2, 474);
  const natalkaSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.0, 1.4, 0.3)),
    makeSignMat('ПАРК «НАТАЛКА»', 'Оболонська набережна', '#0f172a', '#ffffff', '#38bdf8', 0.6),
  );
  natalkaSign.position.set(82, 7.6, 474);
  grp.add(natalkaArch, natalkaSign);

  // Illuminated Pergola Arches along central Park Natalka alley
  [486, 494, 502].forEach((az) => {
    const pArc = new THREE.Mesh(track(new THREE.TorusGeometry(4.2, 0.18, 6, 18, Math.PI)), neonGoldMat);
    pArc.position.set(82, 0.2, az);
    grp.add(pArc);
  });

  // Park Natalka Cozy Coffee Pavilion & Shop Zone (moved south to z=498.5, clear of Wave Bridge approach!)
  const natCafe = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 3.6, 5.2)), mats.warmWoodMat);
  natCafe.position.set(106, 1.8, 498.5);
  const natCafeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.2, 1.8, 4)), patonSteelMat);
  natCafeRoof.rotation.y = Math.PI * 0.25;
  natCafeRoof.position.set(106, 4.5, 498.5);
  const natCafeSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 0.9, 0.2)),
    makeSignMat('ОБОЛОНЬ КАВА', 'Глінтвейн · Круасани', '#0f172a', '#fde68a', '#f59e0b', 0.65),
  );
  natCafeSign.position.set(106, 3.2, 501.3);
  grp.add(natCafe, natCafeRoof, natCafeSign);
  colliders.push({ minX: 102.5, maxX: 109.5, minZ: 495.7, maxZ: 501.3 });

  shopZones.push({
    x: 106,
    y: 0,
    z: 504.0,
    radius: 4.5,
    info: {
      shopId: 'obolon_coffee',
      title: 'Оболонь Кава · Парк «Наталка»',
      cashierName: 'Бариста Олександр',
      items: [
        { id: 'ob_mulled', name: 'Зимовий глінтвейн з апельсином', price: 85, hpRestore: 30, kind: 'drink' },
        { id: 'ob_croissant', name: 'Мигдальний круасан', price: 75, hpRestore: 35, kind: 'food' },
        { id: 'ob_cocoa', name: 'Гаряче какао з маршмелоу', price: 65, hpRestore: 25, kind: 'drink' },
      ],
    },
  });

  // Park Natalka Festive Christmas Tree + Gift Boxes
  const ntBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.6, 0.5, 16)), mats.graniteMat);
  ntBase.position.set(106, 0.25, 536);
  addPine(106, 0.4, 536, 2.1);
  const ntStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.45)), neonGoldMat);
  ntStar.position.set(106, 10.9, 536);
  [[-1.8, -1.2], [1.6, -1.4], [1.2, 1.5], [-1.5, 1.4]].forEach(([gx, gz], idx) => {
    const gift = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.9, 0.85, 0.9)),
      idx % 2 === 0 ? redPlayMat : neonCyanMat,
    );
    gift.position.set(106 + gx, 0.9, 536 + gz);
    grp.add(gift);
  });
  grp.add(ntBase, ntStar);
  registerLight(106, 6.5, 536, 0xfacc15, 2.8, 26, 1.3, 0.4);

  // Park Natalka Children's Playground & Outdoor Fitness Bars
  const npSlide = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.2, 2.2)), redPlayMat);
  npSlide.position.set(70, 1.1, 548);
  const npRamp = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.18, 3.4)), yellowSafetyMat);
  npRamp.position.set(70, 1.1, 545.6);
  npRamp.rotation.x = 0.55;
  const npBar = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.14, 0.14)), mats.darkIronMat);
  npBar.position.set(78, 2.6, 548);
  grp.add(npSlide, npRamp, npBar);

  // Waterfront Sculpture «Хвиля», Pier & Obolon Lighthouse + Moored Boat
  const waveArc = new THREE.Mesh(track(new THREE.TorusGeometry(2.8, 0.35, 10, 24, Math.PI * 1.1)), neonCyanMat);
  waveArc.position.set(122, 0.8, 502);
  waveArc.rotation.y = 0.6;
  const pierDeck = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.35, 5.2)), mats.warmWoodMat);
  pierDeck.position.set(138, 0.2, 514);
  const boatHull = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.7, 5.4)), cathedralWhiteMat);
  boatHull.position.set(138, -0.1, 520.2);
  const lhBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.7, 2.2, 8.8, 12)), cathedralWhiteMat);
  lhBase.position.set(148, 4.6, 514);
  const lhStripe = new THREE.Mesh(track(new THREE.CylinderGeometry(1.82, 1.98, 2.2, 12)), metroRedMat);
  lhStripe.position.set(148, 5.0, 514);
  const lhLamp = new THREE.Mesh(track(new THREE.SphereGeometry(0.9, 10, 8)), neonGoldMat);
  lhLamp.position.set(148, 9.6, 514);
  const lhCap = new THREE.Mesh(track(new THREE.ConeGeometry(2.0, 1.6, 12)), patonSteelMat);
  lhCap.position.set(148, 10.6, 514);
  grp.add(waveArc, pierDeck, boatHull, lhBase, lhStripe, lhLamp, lhCap);
  registerLight(148, 9.6, 514, 0xfef08a, 4.0, 38, 1.2, 0.5);

  // Decorative Photo Sign «I ❤️ ОБОЛОНЬ»
  const loveSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.8, 0.3)),
    makeSignMat('I ❤️ ОБОЛОНЬ', 'Київ · 2026', '#0f172a', '#ffffff', '#f472b6', 0.78),
  );
  loveSign.position.set(122, 1.2, 526);
  grp.add(loveSign);

  // Extra Obolon Attractions: Waterfront Boardwalk, Panoramic Swing, Winter Carousel, Pier Terrace, Snowman & Strolling NPCs!
  const boardwalk = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.22, 114)), mats.warmWoodMat);
  boardwalk.position.set(126, 0.11, 514);
  boardwalk.receiveShadow = true;
  grp.add(boardwalk);
  // Open railings at Wave Bridge (z: 482.5..489.5) and Lighthouse Pier (z: 511.2..516.8)!
  [
    [457.5, 482.5],
    [489.5, 511.2],
    [516.8, 570.5],
  ].forEach(([z0, z1]) => {
    const rLen = z1 - z0;
    const bwRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.95, rLen)), mats.darkIronMat);
    bwRail.position.set(128.1, 0.62, z0 + rLen * 0.5);
    grp.add(bwRail);
  });

  // Illuminated Panoramic Riverside Swing (120, 484)
  const swX = 118;
  const swZ = 484;
  const swTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.24, 4.4)), mats.warmWoodMat);
  swTop.position.set(swX, 3.3, swZ);
  [-2.0, 2.0].forEach((dz) => {
    const legA = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 3.6, 6)), mats.warmWoodMat);
    legA.position.set(swX - 0.8, 1.7, swZ + dz);
    legA.rotation.z = -0.22;
    const legB = legA.clone();
    legB.position.x = swX + 0.8;
    legB.rotation.z = 0.22;
    grp.add(legA, legB);
  });
  const swSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.14, 2.2)), redPlayMat);
  swSeat.position.set(swX, 0.85, swZ);
  const swRopeL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4)), mats.goldMat);
  swRopeL.position.set(swX, 2.05, swZ - 0.95);
  const swRopeR = swRopeL.clone();
  swRopeR.position.z = swZ + 0.95;
  grp.add(swTop, swSeat, swRopeL, swRopeR);
  registerLight(swX, 3.6, swZ, 0xfde68a, 2.2, 18, 1.3, 0.8);

  // Festive Winter Carousel Pavilion in Park Natalka (68, 526)
  const carX = 68;
  const carZ = 526;
  const carDeck = new THREE.Mesh(track(new THREE.CylinderGeometry(5.2, 5.5, 0.45, 16)), mats.marbleFloorMat);
  carDeck.position.set(carX, 0.22, carZ);
  const carouselSpin = new THREE.Group();
  const carPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 10)), mats.goldMat);
  carPole.position.y = 2.6;
  const carRoof = new THREE.Mesh(track(new THREE.ConeGeometry(5.6, 2.2, 12)), redPlayMat);
  carRoof.position.y = 5.4;
  const carTrim = new THREE.Mesh(track(new THREE.TorusGeometry(5.4, 0.18, 6, 24)), neonGoldMat);
  carTrim.rotation.x = Math.PI * 0.5;
  carTrim.position.y = 4.3;
  carouselSpin.add(carPole, carRoof, carTrim);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 3.9, 5)), mats.goldMat);
    rod.position.set(Math.cos(a) * 3.6, 2.3, Math.sin(a) * 3.6);
    const horse = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.65, 0.72, 1.4)),
      i % 2 === 0 ? cathedralWhiteMat : neonCyanMat,
    );
    horse.position.set(Math.cos(a) * 3.6, 1.45, Math.sin(a) * 3.6);
    horse.rotation.y = -a;
    carouselSpin.add(rod, horse);
  }
  carouselSpin.position.set(carX, 0.4, carZ);
  grp.add(carDeck, carouselSpin);
  registerLight(carX, 4.8, carZ, 0xfacc15, 3.2, 26, 1.2, 0.3);

  // Pier Lounge Café Tables near boardwalk
  [504, 510, 520].forEach((tz) => {
    const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.78, 10)), mats.warmWoodMat);
    tbl.position.set(121, 0.42, tz);
    const lampTop = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 8, 6)), neonGoldMat);
    lampTop.position.set(121, 1.0, tz);
    grp.add(tbl, lampTop);
  });

  // Cute Snowman Family on Obolon Embankment
  const addSnowman = (smx: number, smz: number, s = 1) => {
    const b1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.62 * s, 10, 8)), cathedralWhiteMat);
    b1.position.set(smx, 0.55 * s, smz);
    const b2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.45 * s, 10, 8)), cathedralWhiteMat);
    b2.position.set(smx, 1.32 * s, smz);
    const b3 = new THREE.Mesh(track(new THREE.SphereGeometry(0.3 * s, 10, 8)), cathedralWhiteMat);
    b3.position.set(smx, 1.9 * s, smz);
    const scarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.3 * s, 0.08 * s, 6, 12)), redPlayMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.set(smx, 1.66 * s, smz);
    const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.06 * s, 0.35 * s, 6)), neonGoldMat);
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(smx, 1.9 * s, smz + 0.38 * s);
    grp.add(b1, b2, b3, scarf, nose);
  };
  addSnowman(94, 514, 1.15);
  addSnowman(96.2, 515.4, 0.78);

  // 6 Lively Strolling NPCs along Obolon Embankment & Park Natalka
  const obNpcs: Array<{ g: THREE.Group; ax: number; az: number; bx: number; bz: number; speed: number; phase: number }> = [];
  const obCoatColors = [0xdc2626, 0x0284c7, 0x059669, 0xd97706, 0x7c3aed, 0xec4899];
  const obRoutes: Array<[number, number, number, number, number]> = [
    [56, 472, 56, 558, 0.028],
    [60, 552, 60, 476, 0.024],
    [125, 476, 125, 554, 0.026],
    [80, 480, 80, 512, 0.065],
    [76, 536, 110, 536, 0.055],
    [86, 502, 112, 502, 0.06],
  ];
  obRoutes.forEach(([ax, az, bx, bz, speed], i) => {
    const g = new THREE.Group();
    const coat = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.85, 0.32)), makeMat({ color: obCoatColors[i], roughness: 0.7 }));
    coat.position.y = 1.08;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), makeMat({ color: 0xf1c29b, roughness: 0.75 }));
    head.position.y = 1.72;
    const legs = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.65, 0.24)), asphaltMat);
    legs.position.y = 0.34;
    g.add(legs, coat, head);
    g.position.set(ax, 0, az);
    grp.add(g);
    obNpcs.push({ g, ax, az, bx, bz, speed, phase: i * 1.4 });
  });

  addGazebo(98, 0, 502, 3.6);
  addGazebo(98, 0, 552, 3.2);
  [468, 492, 518, 542, 562].forEach((lz) => {
    // Keep lamps cleanly east of metro stair walkway!
    addLamp(52, 0, lz, 20);
    addBench(54.5, 0, lz + 4, Math.PI * 0.5);
    addPine(114 + (lz % 4) * 1.2, 0, lz, 1.08);
  });

  // Hot-Air Balloon («Тепловий шар») Launch Pad at (82, 0, 520)
  const balloonPadPos: [number, number, number] = [82, 0, 520];
  const balloonPad = new THREE.Mesh(track(new THREE.CylinderGeometry(6.8, 7.2, 0.25, 24)), mats.plazaMat);
  balloonPad.position.set(82, 0.12, 520);
  const balloonRing = new THREE.Mesh(track(new THREE.TorusGeometry(6.2, 0.18, 6, 32)), yellowSafetyMat);
  balloonRing.rotation.x = Math.PI * 0.5;
  balloonRing.position.set(82, 0.26, 520);
  grp.add(balloonPad, balloonRing);

  const balloonGroup = new THREE.Group();
  const basket = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 1.35, 2.1)), mats.warmWoodMat);
  basket.position.set(0, 0.85, 0);
  [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([rx, rz]) => {
    const rope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 3.8, 5)), mats.darkIronMat);
    rope.position.set(rx * 0.95, 3.2, rz * 0.95);
    balloonGroup.add(rope);
  });
  const burnerFlame = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 1.3, 8)), neonGoldMat);
  burnerFlame.position.set(0, 3.7, 0);
  const envelopeLow = new THREE.Mesh(
    track(new THREE.CylinderGeometry(4.8, 1.9, 4.4, 20)),
    makeMat({ color: 0xe11d48, roughness: 0.65 }),
  );
  envelopeLow.position.set(0, 6.8, 0);
  const envelopeMid = new THREE.Mesh(
    track(new THREE.SphereGeometry(5.1, 20, 14)),
    makeMat({ color: 0xf59e0b, roughness: 0.6 }),
  );
  envelopeMid.position.set(0, 10.6, 0);
  envelopeMid.scale.set(1, 1.12, 1);
  const envelopeBand = new THREE.Mesh(
    track(new THREE.TorusGeometry(5.05, 0.35, 8, 28)),
    makeMat({ color: 0x0284c7, roughness: 0.55 }),
  );
  envelopeBand.rotation.x = Math.PI * 0.5;
  envelopeBand.position.set(0, 10.6, 0);
  balloonGroup.add(basket, burnerFlame, envelopeLow, envelopeMid, envelopeBand);
  balloonGroup.position.set(82, 0.25, 520);
  grp.add(balloonGroup);
  registerLight(82, 4.0, 520, 0xf59e0b, 3.0, 26, 1.3, 0.2);

  // Dedicated paved entrance plaza west of Obolon promenade (x: 15..34, z: 494..528) so station stays off pedestrian walkways!
  const obolonStationPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(19, 0.14, 34)), obPromMat);
  obolonStationPlaza.position.set(24.5, 0.06, 511);
  obolonStationPlaza.receiveShadow = true;
  grp.add(obolonStationPlaza);

  buildStation({
    id: 'obolon',
    name: 'Оболонь (Парк Наталка)',
    trackX: 28.0,
    trackY: 9.0,
    trackZ: 510.0,
    axis: 'z',
    lineMat: metroBlueMat,
    platSide: -1,
  });

  // =========================================================================
  // 2. КАРАОКЕ & БІЛЬЯРД НА ПОДОЛІ — FULL LUXURY INTERIOR (x: -76..-52, z: 294..316)
  // =========================================================================
  const karaokeCenter = { x: -64, z: 305 };
  const kFloor = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.25, 22)), mats.marbleFloorMat);
  kFloor.position.set(karaokeCenter.x, 0.12, karaokeCenter.z);
  const kWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 5.6, 22)), mats.brickMat);
  kWallBack.position.set(karaokeCenter.x - 11.7, 2.8, karaokeCenter.z);
  const kWallN = new THREE.Mesh(track(new THREE.BoxGeometry(24, 5.6, 0.6)), mats.brickMat);
  kWallN.position.set(karaokeCenter.x, 2.8, karaokeCenter.z + 10.7);
  const kWallS = new THREE.Mesh(track(new THREE.BoxGeometry(24, 5.6, 0.6)), mats.brickMat);
  kWallS.position.set(karaokeCenter.x, 2.8, karaokeCenter.z - 10.7);
  const kRoof = new THREE.Mesh(track(new THREE.BoxGeometry(25, 0.55, 23)), asphaltMat);
  kRoof.position.set(karaokeCenter.x, 5.7, karaokeCenter.z);
  const kSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.35, 1.8, 12.5)),
    makeSignMat('КАРАОКЕ & БІЛЬЯРД', 'Поділ · Лаунж & Сцена', '#0f172a', '#ffffff', '#f472b6', 0.85),
  );
  kSign.position.set(karaokeCenter.x + 12.1, 4.9, karaokeCenter.z);

  // Karaoke Stage, Big Lyrics Screen, Speakers, Mic & Disco Ball
  const kStage = new THREE.Mesh(track(new THREE.BoxGeometry(5.5, 0.55, 9.2)), mats.darkIronMat);
  kStage.position.set(-71.5, 0.42, 305);
  const kStageRim = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.12, 9.4)), neonPinkMat);
  kStageRim.position.set(-71.5, 0.72, 305);
  const kLyricsScreen = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.25, 2.6, 6.2)),
    makeSignMat('♪ ЧЕРВОНА РУТА ♪', 'Співай разом з нами!', '#0f172a', '#fde68a', '#f472b6', 0.9),
  );
  kLyricsScreen.position.set(-75.2, 3.0, 305);
  const micPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 1.6, 6)), metroSilverMat);
  micPole.position.set(-70.0, 1.5, 305);
  const micHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 6)), neonCyanMat);
  micHead.position.set(-70.0, 2.35, 305);
  [-3.8, 3.8].forEach((sz) => {
    const spk = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.8, 1.0)), leatherDarkMat);
    spk.position.set(-73.5, 1.6, 305 + sz);
    const woofer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12)), neonCyanMat);
    woofer.rotation.z = Math.PI * 0.5;
    woofer.position.set(-72.95, 1.5, 305 + sz);
    grp.add(spk, woofer);
  });
  const discoBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.6, 16, 12)), metroSilverMat);
  discoBall.position.set(-64, 4.8, 305);

  // Two Emerald Billiard Tables + Cue Rack
  const billiardBalls: THREE.Mesh[] = [];
  const ballColors = [0xffffff, 0xfacc15, 0xef4444, 0x3b82f6, 0xec4899, 0x111827];
  const makeBilliardTable = (tx: number, tz: number, animate: boolean) => {
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.78, 2.6)), mats.warmWoodMat);
    base.position.set(tx, 0.52, tz);
    const felt = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 0.1, 2.1)), feltGreenMat);
    felt.position.set(tx, 0.94, tz);
    const lampShade = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.28, 0.7)), patonSteelMat);
    lampShade.position.set(tx, 3.0, tz);
    grp.add(base, felt, lampShade);
    ballColors.forEach((col, i) => {
      const ball = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.095, 10, 8)),
        makeMat({ color: col, roughness: 0.15, metalness: 0.1 }),
      );
      ball.position.set(tx - 0.8 + (i === 0 ? -0.9 : (i % 3) * 0.22), 1.08, tz + (i === 0 ? 0 : (Math.floor(i / 2) - 1) * 0.22));
      if (animate) billiardBalls.push(ball);
      grp.add(ball);
    });
  };
  makeBilliardTable(-60, 310.5, true);
  makeBilliardTable(-60, 304.0, false);

  // Plush Red Velvet Booths & Cocktail Tables
  [-68, -62].forEach((bx) => {
    const sofa = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.0, 1.1)), velvetRedMat);
    sofa.position.set(bx, 0.6, 297.2);
    const tbl = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.62, 1.0)), mats.warmWoodMat);
    tbl.position.set(bx, 0.44, 298.8);
    grp.add(sofa, tbl);
  });

  // Illuminated Bar Counter, Bar Stools & Glowing Bottle Shelf
  const kBar = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 1.1, 1.5)), mats.warmWoodMat);
  kBar.position.set(-59, 0.65, 297.5);
  const kShelf = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 2.2, 0.35)), mats.darkIronMat);
  kShelf.position.set(-59, 2.2, 295.4);
  [-2.0, -1.0, 0, 1.0, 2.0].forEach((ox, idx) => {
    const stool = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.22, 0.72, 10)), leatherDarkMat);
    stool.position.set(-59 + ox, 0.48, 298.8);
    const bottle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.1, 0.38, 6)),
      idx % 2 === 0 ? neonCyanMat : neonGoldMat,
    );
    bottle.position.set(-59 + ox, 2.1, 295.6);
    grp.add(stool, bottle);
  });

  grp.add(kFloor, kWallBack, kWallN, kWallS, kRoof, kSign, kStage, kStageRim, kLyricsScreen, micPole, micHead, discoBall, kBar, kShelf);
  registerLight(-64, 4.4, 305, 0xf472b6, 3.4, 26, 1.3, 0.4);
  registerLight(-59, 3.8, 309, 0x38bdf8, 2.6, 20, 1.3, 1.6);
  colliders.push(
    { minX: -76.2, maxX: -75.0, minZ: 294, maxZ: 316 },
    { minX: -76.2, maxX: -52.0, minZ: 315.2, maxZ: 316.4 },
    { minX: -76.2, maxX: -52.0, minZ: 293.6, maxZ: 294.8 },
    { minX: -62.5, maxX: -57.5, minZ: 309.1, maxZ: 311.9 },
  );

  buildStation({
    id: 'tarasa_shevchenka',
    name: 'Тараса Шевченка',
    trackX: -92.0,
    trackY: 4.5,
    trackZ: 306.0,
    axis: 'x',
    lineMat: metroBlueMat,
    platSide: -1,
  });

  // =========================================================================
  // 3. ЦУМ НА ХРЕЩАТИКУ — MOVED OFF ROAD (x: -35..-13, z: -312..-291)
  // =========================================================================
  const tsumX = -24;
  const tsumZ = -301.5;
  const tsumF1 = new THREE.Mesh(track(new THREE.BoxGeometry(21, 0.3, 20)), mats.marbleFloorMat);
  tsumF1.position.set(tsumX, 0.15, tsumZ);
  const tsumF2 = new THREE.Mesh(track(new THREE.BoxGeometry(21, 0.3, 20)), mats.marbleFloorMat);
  tsumF2.position.set(tsumX, 5.2, tsumZ);
  const tsumRoof = new THREE.Mesh(track(new THREE.BoxGeometry(22, 0.4, 21)), mats.plazaMat);
  tsumRoof.position.set(tsumX, 10.4, tsumZ);
  const tsumGlassN = new THREE.Mesh(track(new THREE.BoxGeometry(21, 10.2, 0.3)), glassGreenhouseMat);
  tsumGlassN.position.set(tsumX, 5.3, tsumZ + 9.8);
  const tsumGlassS = tsumGlassN.clone();
  tsumGlassS.position.z = tsumZ - 9.8;
  const tsumGlassW = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 10.2, 20)), glassGreenhouseMat);
  tsumGlassW.position.set(tsumX - 10.3, 5.3, tsumZ);
  [[-10.2, -9.8], [10.2, -9.8], [-10.2, 9.8], [10.2, 9.8]].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 11.4, 1.4)), creamStoneMat);
    pil.position.set(tsumX + px, 5.7, tsumZ + pz);
    grp.add(pil);
  });
  const tsumSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.35, 2.2, 11.0)),
    makeSignMat('ЦУМ КИЇВ', 'Атріум · Бутіки · Тераса 360°', '#0f172a', '#fde68a', '#eab308', 0.72),
  );
  tsumSign.position.set(tsumX + 10.8, 11.4, tsumZ);

  // 1F: Atrium Fountain, Reception Desk, Mannequin Display & Coffee Bar
  const tFount = new THREE.Mesh(track(new THREE.CylinderGeometry(2.2, 2.4, 0.7, 16)), mats.graniteMat);
  tFount.position.set(tsumX, 0.5, tsumZ);
  const tFountGlow = new THREE.Mesh(track(new THREE.CylinderGeometry(1.7, 1.7, 0.15, 16)), neonCyanMat);
  tFountGlow.position.set(tsumX, 0.88, tsumZ);
  const tReception = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.05, 1.4)), mats.warmWoodMat);
  tReception.position.set(tsumX - 4.0, 0.68, tsumZ + 5.2);
  [-5.6, -3.2].forEach((mx, i) => {
    const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.6, 0.35, 12)), creamStoneMat);
    stand.position.set(tsumX + mx, 0.4, tsumZ - 5.2);
    const man = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.34, 1.55, 10)),
      i === 0 ? velvetRedMat : patonSteelMat,
    );
    man.position.set(tsumX + mx, 1.35, tsumZ - 5.2);
    grp.add(stand, man);
  });

  // 2F: Fashion Racks, Lounge Sofa & Food Hall Tables
  const f2RackA = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.4, 1.2)), mats.darkIronMat);
  f2RackA.position.set(tsumX - 4.8, 6.05, tsumZ - 4.0);
  const f2Coat1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.1, 0.5)), velvetRedMat);
  f2Coat1.position.set(tsumX - 5.6, 6.3, tsumZ - 4.0);
  const f2Coat2 = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.1, 0.5)), neonCyanMat);
  f2Coat2.position.set(tsumX - 4.0, 6.3, tsumZ - 4.0);
  const f2Sofa = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.85, 1.3)), leatherDarkMat);
  f2Sofa.position.set(tsumX, 5.75, tsumZ + 5.5);
  [-3.8, 0.4, 4.2].forEach((tx) => {
    const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.8, 0.8, 0.78, 12)), mats.warmWoodMat);
    tbl.position.set(tsumX + tx, 5.75, tsumZ + 1.2);
    grp.add(tbl);
  });

  // 3F: Open Rooftop Terrace — Bar, Tables, Glowing Tree, Telescope & Garlands
  const roofBar = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.1, 1.6)), mats.warmWoodMat);
  roofBar.position.set(tsumX - 4.5, 11.15, tsumZ + 6.2);
  addPine(tsumX + 6.5, 10.6, tsumZ + 5.5, 1.2);
  [-5.2, 0.2, 4.8].forEach((tx) => {
    const rTbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.78, 12)), creamStoneMat);
    rTbl.position.set(tsumX + tx, 10.98, tsumZ - 3.6);
    const heater = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.16, 2.2, 8)), neonGoldMat);
    heater.position.set(tsumX + tx + 1.4, 11.7, tsumZ - 3.6);
    grp.add(rTbl, heater);
  });

  const tsumChand = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.22, 8, 24)), neonGoldMat);
  tsumChand.rotation.x = Math.PI * 0.5;
  tsumChand.position.set(tsumX, 8.6, tsumZ);
  const tsumLiftBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 10.2, 2.6)), mats.clearGlassMat);
  tsumLiftBox.position.set(tsumX + 6.6, 5.3, tsumZ - 6.2);

  grp.add(
    tsumF1, tsumF2, tsumRoof, tsumGlassN, tsumGlassS, tsumGlassW, tsumSign, tsumChand, tsumLiftBox,
    tFount, tFountGlow, tReception, f2RackA, f2Coat1, f2Coat2, f2Sofa, roofBar,
  );
  registerLight(tsumX, 4.2, tsumZ, 0xfef3c7, 3.2, 26, 1.2, 0.8);
  registerLight(tsumX, 12.2, tsumZ, 0xfde68a, 2.8, 26, 1.3, 1.5);

  shopZones.push({
    x: tsumX - 2.0,
    y: 0,
    z: tsumZ,
    radius: 5.5,
    info: {
      shopId: 'tsum_boutique',
      title: 'ЦУМ Київ · Дизайнерський одяг',
      cashierName: 'Стиліст Софія',
      items: [
        { id: 'tsum_n_parka', name: 'Кашемірове пальто / парка Микити', price: 320, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'emerald_parka' },
        { id: 'tsum_n_tux', name: 'Вечірній смокінг ЦУМ (бордо)', price: 420, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'festive_crimson' },
        { id: 'tsum_na_gold', name: 'Дизайнерська шубка Champagne (Настя)', price: 380, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'champagne_coat' },
        { id: 'tsum_na_ruby', name: 'Оксамитове пальто Ruby (Настя)', price: 390, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'ruby_velvet' },
      ],
    },
  });
  shopZones.push({
    x: tsumX - 3.5,
    y: 10.6,
    z: tsumZ + 3.5,
    radius: 5.0,
    info: {
      shopId: 'tsum_rooftop_bar',
      title: 'ЦУМ · Бар на даху (Тераса 360°)',
      cashierName: 'Бармен Максим',
      items: [
        { id: 'tsum_latte', name: 'Лате з карамеллю з видом на Київ', price: 95, hpRestore: 32, kind: 'drink' },
        { id: 'tsum_cake', name: 'Шматок Київського торта', price: 120, hpRestore: 46, kind: 'food' },
      ],
    },
  });

  // Grounded textured stone plaza & snow apron under Metro Teatralna (eliminates gaps!)
  const teatrApronMat = makeMat({
    map: textures.cobblestoneSnow,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.04,
    color: 0xd6d3d1,
    roughness: 0.82,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const teatrBase = new THREE.Mesh(track(new THREE.BoxGeometry(34, 0.34, 42)), teatrApronMat);
  teatrBase.position.set(-66.0, -0.04, -244.0);
  teatrBase.receiveShadow = true;
  const teatrSnowPad = new THREE.Mesh(track(new THREE.BoxGeometry(46, 0.2, 54)), mats.snowMat);
  teatrSnowPad.position.set(-66.0, -0.16, -244.0);
  teatrSnowPad.receiveShadow = true;
  const teatrCurbW = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.48, 38)), mats.graniteMat);
  teatrCurbW.position.set(-82.8, 0.14, -244.0);
  const teatrCurbE = teatrCurbW.clone();
  teatrCurbE.position.x = -49.2;
  grp.add(teatrBase, teatrSnowPad, teatrCurbW, teatrCurbE);
  addLamp(-76.0, 0.12, -230.0, 26);
  addLamp(-76.0, 0.12, -256.0, 26);
  addLamp(-56.0, 0.12, -230.0, 26);

  buildStation({
    id: 'teatralna',
    name: 'Театральна (ЦУМ)',
    trackX: -62.0,
    trackY: 4.5,
    trackZ: -242.0,
    axis: 'z',
    lineMat: metroRedMat,
    platSide: -1,
  });

  // =========================================================================
  // 4. БУДИНОК З ХИМЕРАМИ — REAL 3D CHIMERAS & WALKABLE INTERIOR (x: 1..19, z: -310..-294, clear of x=27.5 road!)
  // =========================================================================
  const chimX = 10;
  const chimZ = -302;
  const chimCourtyard = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.12, 28)), mats.plazaMat);
  chimCourtyard.position.set(chimX, 0.06, chimZ + 4);
  chimCourtyard.receiveShadow = true;
  grp.add(chimCourtyard);
  const cFloor = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.25, 16)), mats.marbleFloorMat);
  cFloor.position.set(chimX, 0.12, chimZ);
  // Hollow walls with wide front entrance (+Z facing Bankova square!)
  const cWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(18, 12.5, 0.7)), creamStoneMat);
  cWallBack.position.set(chimX, 6.25, chimZ - 7.65);
  const cWallL = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 12.5, 16)), creamStoneMat);
  cWallL.position.set(chimX - 8.65, 6.25, chimZ);
  const cWallR = cWallL.clone();
  cWallR.position.x = chimX + 8.65;
  const cFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 12.5, 0.7)), creamStoneMat);
  cFrontL.position.set(chimX - 6.1, 6.25, chimZ + 7.65);
  const cFrontR = cFrontL.clone();
  cFrontR.position.x = chimX + 6.1;
  const cFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 7.6, 0.7)), creamStoneMat);
  cFrontTop.position.set(chimX, 8.7, chimZ + 7.65);
  const chimRoof = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 1.1, 17.6)), patonSteelMat);
  chimRoof.position.set(chimX, 13.0, chimZ);
  const chimSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.6, 1.2, 0.25)),
    makeSignMat('БУДИНОК З ХИМЕРАМИ', 'Архітектор Городецький · Вхід вільний', '#0f172a', '#fde68a', '#f59e0b', 0.52),
  );
  chimSign.position.set(chimX, 5.8, chimZ + 8.2);

  // Real 3D Sculptural Chimeras ALL OVER facade: Rhinos, Winged Griffins, Climbing Lizards, Stags, Elephants & Frog Fountain!
  const addRhinoChimera = (sx: number, sy: number, sz: number, scale = 1, rotY = 0) => {
    const sc = new THREE.Group();
    const torso = new THREE.Mesh(track(new THREE.BoxGeometry(1.4 * scale, 1.05 * scale, 2.2 * scale)), sculptureMat);
    torso.position.y = 0.72 * scale;
    const head = new THREE.Mesh(track(new THREE.BoxGeometry(0.95 * scale, 0.85 * scale, 1.15 * scale)), sculptureMat);
    head.position.set(0, 1.05 * scale, 1.35 * scale);
    const hornMain = new THREE.Mesh(track(new THREE.ConeGeometry(0.18 * scale, 1.15 * scale, 7)), bronzeMat);
    hornMain.rotation.x = Math.PI * 0.32;
    hornMain.position.set(0, 1.38 * scale, 1.98 * scale);
    const hornSmall = new THREE.Mesh(track(new THREE.ConeGeometry(0.12 * scale, 0.55 * scale, 6)), bronzeMat);
    hornSmall.rotation.x = Math.PI * 0.2;
    hornSmall.position.set(0, 1.48 * scale, 1.52 * scale);
    const earL = new THREE.Mesh(track(new THREE.BoxGeometry(0.2 * scale, 0.45 * scale, 0.28 * scale)), sculptureMat);
    earL.position.set(-0.4 * scale, 1.52 * scale, 0.95 * scale);
    const earR = earL.clone();
    earR.position.x = 0.4 * scale;
    [[-0.45, -0.7], [0.45, -0.7], [-0.45, 0.7], [0.45, 0.7]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22 * scale, 0.26 * scale, 0.75 * scale, 6)), sculptureMat);
      leg.position.set(lx * scale, 0.35 * scale, lz * scale);
      sc.add(leg);
    });
    sc.add(torso, head, hornMain, hornSmall, earL, earR);
    sc.position.set(sx, sy, sz);
    sc.rotation.y = rotY;
    grp.add(sc);
  };

  const addWingedGriffin = (sx: number, sy: number, sz: number, scale = 1, rotY = 0) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.75 * scale, 0)), bronzeMat);
    body.scale.set(0.9, 1.15, 1.45);
    body.position.y = 0.8 * scale;
    const head = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.45 * scale)), mats.goldMat);
    head.position.set(0, 1.55 * scale, 0.72 * scale);
    const beak = new THREE.Mesh(track(new THREE.ConeGeometry(0.16 * scale, 0.5 * scale, 5)), mats.goldMat);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 1.52 * scale, 1.12 * scale);
    const wingL = new THREE.Mesh(track(new THREE.BoxGeometry(0.16 * scale, 1.65 * scale, 1.1 * scale)), bronzeMat);
    wingL.position.set(-0.78 * scale, 1.55 * scale, -0.15 * scale);
    wingL.rotation.z = 0.45;
    wingL.rotation.x = -0.35;
    const wingR = wingL.clone();
    wingR.position.x = 0.78 * scale;
    wingR.rotation.z = -0.45;
    g.add(body, head, beak, wingL, wingR);
    g.position.set(sx, sy, sz);
    g.rotation.y = rotY;
    grp.add(g);
  };

  const addElephantHead = (sx: number, sy: number, sz: number, rotY = 0) => {
    const e = new THREE.Group();
    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.72, 10, 8)), sculptureMat);
    const earL = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.05, 0.16)), sculptureMat);
    earL.position.set(-0.88, 0.08, -0.18);
    earL.rotation.y = 0.35;
    const earR = earL.clone();
    earR.position.x = 0.88;
    earR.rotation.y = -0.35;
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.12, 1.6, 8)), sculptureMat);
    trunk.position.set(0, -0.68, 0.65);
    trunk.rotation.x = -0.25;
    const tuskL = new THREE.Mesh(track(new THREE.ConeGeometry(0.09, 0.95, 6)), cathedralWhiteMat);
    tuskL.position.set(-0.32, -0.36, 0.88);
    tuskL.rotation.x = Math.PI * 0.38;
    const tuskR = tuskL.clone();
    tuskR.position.x = 0.32;
    e.add(skull, earL, earR, trunk, tuskL, tuskR);
    e.position.set(sx, sy, sz);
    e.rotation.y = rotY;
    grp.add(e);
  };

  const addStagAntlers = (sx: number, sy: number, sz: number) => {
    const d = new THREE.Group();
    const head = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.48, 0)), bronzeMat);
    const antL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 1.5, 6)), mats.goldMat);
    antL.position.set(-0.48, 0.85, 0);
    antL.rotation.z = 0.45;
    const antR = antL.clone();
    antR.position.x = 0.48;
    antR.rotation.z = -0.45;
    const tineL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.65, 5)), mats.goldMat);
    tineL.position.set(-0.85, 1.15, 0.12);
    tineL.rotation.z = -0.5;
    const tineR = tineL.clone();
    tineR.position.x = 0.85;
    tineR.rotation.z = 0.5;
    d.add(head, antL, antR, tineL, tineR);
    d.position.set(sx, sy, sz);
    grp.add(d);
  };

  // Roof parapet herd of Rhinos + Central Winged Griffins!
  addRhinoChimera(chimX - 7.4, 13.5, chimZ + 7.4, 1.35, -0.35);
  addRhinoChimera(chimX + 7.4, 13.5, chimZ + 7.4, 1.35, 0.35);
  addRhinoChimera(chimX - 7.4, 13.5, chimZ - 7.4, 1.15, Math.PI + 0.3);
  addRhinoChimera(chimX + 7.4, 13.5, chimZ - 7.4, 1.15, Math.PI - 0.3);
  addWingedGriffin(chimX - 3.6, 13.5, chimZ + 7.9, 1.25, -0.15);
  addWingedGriffin(chimX + 3.6, 13.5, chimZ + 7.9, 1.25, 0.15);
  addWingedGriffin(chimX, 13.8, chimZ + 8.1, 1.5, 0);

  // Side facade Stags with golden antlers & climbing bronze Lizards
  [-5.2, 5.2].forEach((ox) => {
    addStagAntlers(chimX + ox, 9.8, chimZ + 8.2);
  });
  [-4.2, 0, 4.2].forEach((oz) => {
    addStagAntlers(chimX - 9.2, 9.6, chimZ + oz);
    addStagAntlers(chimX + 9.2, 9.6, chimZ + oz);
  });

  // Entrance Elephant Heads flanking grand doorway + Atlantes columns + Climbing Lizards!
  [-3.8, 3.8].forEach((ax) => {
    const atl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.5, 0.58, 5.2, 10)), bronzeMat);
    atl.position.set(chimX + ax, 2.6, chimZ + 8.35);
    const lizard = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.4, 0.32)), patonSteelMat);
    lizard.position.set(chimX + ax, 3.4, chimZ + 8.85);
    lizard.rotation.z = ax < 0 ? 0.2 : -0.2;
    addElephantHead(chimX + ax, 6.2, chimZ + 8.45, 0);
    grp.add(atl, lizard);
  });

  // Courtyard Chimera & Bronze Frogs Fountain out front (center: chimX, chimZ + 12.6)
  const cfX = chimX;
  const cfZ = chimZ + 12.6;
  const cfBasin = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.5, 0.85, 16)), mats.graniteMat);
  cfBasin.position.set(cfX, 0.42, cfZ);
  const cfWater = new THREE.Mesh(track(new THREE.CylinderGeometry(2.75, 2.75, 0.14, 16)), neonCyanMat);
  cfWater.position.set(cfX, 0.82, cfZ);
  const cfSpire = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.65, 2.2, 8)), bronzeMat);
  cfSpire.position.set(cfX, 1.4, cfZ);
  const cfTopFrog = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45, 0)), patonSteelMat);
  cfTopFrog.position.set(cfX, 2.65, cfZ);
  grp.add(cfBasin, cfWater, cfSpire, cfTopFrog);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const frog = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.32, 0)), patonSteelMat);
    frog.position.set(cfX + Math.cos(a) * 2.9, 0.96, cfZ + Math.sin(a) * 2.9);
    grp.add(frog);
  }
  colliders.push({ minX: cfX - 3.2, maxX: cfX + 3.2, minZ: cfZ - 3.2, maxZ: cfZ + 3.2 });

  // Architectural facade uplights so chimeras glow dramatically at night!
  registerLight(chimX - 6.5, 4.5, chimZ + 10.5, 0xfde68a, 2.8, 22, 1.2, 0.4);
  registerLight(chimX + 6.5, 4.5, chimZ + 10.5, 0xfde68a, 2.8, 22, 1.2, 1.1);
  registerLight(chimX, 14.5, chimZ + 10.5, 0xf59e0b, 3.2, 26, 1.2, 0.7);

  // Rich Walkable Interior: Rotating Golden Chimera Relic, Blueprint Gallery, Chandelier, Flickering Fireplace & Souvenir Corner
  const cChand = new THREE.Mesh(track(new THREE.TorusGeometry(2.3, 0.18, 8, 22)), neonGoldMat);
  cChand.rotation.x = Math.PI * 0.5;
  cChand.position.set(chimX, 9.6, chimZ);
  const cFireplace = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 3.2, 1.4)), mats.graniteMat);
  cFireplace.position.set(chimX, 1.6, chimZ - 6.8);
  const cFireGlow = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 1.3, 0.4)), neonGoldMat);
  cFireGlow.position.set(chimX, 0.95, chimZ - 6.1);
  const cSofa = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 1.0, 1.2)), velvetRedMat);
  cSofa.position.set(chimX, 0.6, chimZ - 3.6);

  // Central Rotating Golden Chimera Artifact inside glowing glass vitrine!
  const relicPed = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.3, 1.25, 12)), creamStoneMat);
  relicPed.position.set(chimX, 0.72, chimZ + 0.8);
  const relicCase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.0, 1.0, 2.0, 12)), glassGreenhouseMat);
  relicCase.position.set(chimX, 2.3, chimZ + 0.8);
  const goldenChimeraRelic = new THREE.Group();
  const rBody = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.55)), mats.goldMat);
  const rWingL = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.85, 0.55)), neonGoldMat);
  rWingL.position.set(-0.55, 0.15, 0);
  rWingL.rotation.z = 0.55;
  const rWingR = rWingL.clone();
  rWingR.position.x = 0.55;
  rWingR.rotation.z = -0.55;
  goldenChimeraRelic.add(rBody, rWingL, rWingR);
  goldenChimeraRelic.position.set(chimX, 2.25, chimZ + 0.8);

  // Framed Gorodetsky architectural blueprint paintings along west & east walls
  [-3.8, 0, 3.8].forEach((fz) => {
    const frameL = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 2.6, 2.1)),
      makeSignMat('ЕСКІЗ', 'В. Городецький', '#1e293b', '#fde68a', '#f59e0b', 0.35),
    );
    frameL.position.set(chimX - 8.18, 4.0, chimZ + fz);
    const frameR = frameL.clone();
    frameR.position.x = chimX + 8.18;
    grp.add(frameL, frameR);
  });

  // Souvenir / Museum Desk inside east side
  const chimDesk = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.05, 4.2)), mats.warmWoodMat);
  chimDesk.position.set(chimX + 5.8, 0.65, chimZ + 3.2);
  [-5.8, 5.8].forEach((bx) => {
    const ped = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.6, 1.0)), creamStoneMat);
    ped.position.set(chimX + bx, 0.9, chimZ - 2.6);
    const bust = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.45)), bronzeMat);
    bust.position.set(chimX + bx, 2.05, chimZ - 2.6);
    grp.add(ped, bust);
  });

  grp.add(
    cFloor, cWallBack, cWallL, cWallR, cFrontL, cFrontR, cFrontTop, chimRoof, chimSign,
    cChand, cFireplace, cFireGlow, cSofa, relicPed, relicCase, goldenChimeraRelic, chimDesk,
  );
  registerLight(chimX, 5.2, chimZ, 0xfef3c7, 3.4, 24, 1.2, 0.5);

  shopZones.push({
    x: chimX + 3.6,
    y: 0,
    z: chimZ + 3.2,
    radius: 4.5,
    info: {
      shopId: 'chimeras_museum',
      title: 'Будинок з химерами · Галерея & Сувеніри',
      cashierName: 'Екскурсовод Ірина',
      items: [
        { id: 'chim_statue', name: 'Бронзова міні-химера для Насті', price: 260, hpRestore: 0, kind: 'gift', giftId: 'bear' },
        { id: 'chim_book', name: 'Альбом архітектури Городецького', price: 190, hpRestore: 0, kind: 'gift', giftId: 'roses' },
        { id: 'chim_espresso', name: 'Вінтажне еспресо «Липки»', price: 70, hpRestore: 30, kind: 'drink' },
      ],
    },
  });

  colliders.push(
    { minX: chimX - 9.2, maxX: chimX - 8.2, minZ: chimZ - 8.2, maxZ: chimZ + 8.2 },
    { minX: chimX + 8.2, maxX: chimX + 9.2, minZ: chimZ - 8.2, maxZ: chimZ + 8.2 },
    { minX: chimX - 9.2, maxX: chimX + 9.2, minZ: chimZ - 8.2, maxZ: chimZ - 7.1 },
    { minX: chimX - 9.2, maxX: chimX - 3.2, minZ: chimZ + 7.2, maxZ: chimZ + 8.2 },
    { minX: chimX + 3.2, maxX: chimX + 9.2, minZ: chimZ + 7.2, maxZ: chimZ + 8.2 },
  );
  addLamp(chimX - 7, 0, chimZ + 11, 20);
  addLamp(chimX + 7, 0, chimZ + 11, 20);

  buildStation({
    id: 'lypky',
    name: 'Липки (Химери)',
    trackX: 76.0,
    trackY: 6.5,
    trackZ: -212.0,
    axis: 'x',
    lineMat: metroGreenMat,
    platSide: 1,
  });
  buildStation({
    id: 'bessarabska',
    name: 'Бессарабська',
    trackX: -49.0,
    trackY: 4.5,
    trackZ: -298.0,
    axis: 'z',
    lineMat: metroRedMat,
    platSide: -1,
  });

  // =========================================================================
  // 5. БОТАНІЧНИЙ САД ІМ. ГРИШКО — 5x ENLARGED (x: 16..204, z: -610..-404)
  // =========================================================================
  const botanicalHandle = buildKyivBotanicalGarden({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addBench,
    addGazebo,
    makeSignMat,
  });
  const flowerShopPos = botanicalHandle.flowerShopPos;

  buildStation({
    id: 'vydubychi',
    name: 'Видубичі (Ботсад)',
    trackX: 104.0,
    trackY: 11.2,
    trackZ: -398.0,
    axis: 'x',
    lineMat: metroGreenMat,
    platSide: -1,
  });

  // =========================================================================
  // 6. ПАРК «ФЕОФАНІЯ» — 3 RIPPLING LAKES, COLONNADE, PATHS, SWANS & VISITORS
  // =========================================================================
  const feoGround = new THREE.Mesh(track(new THREE.BoxGeometry(156, 1.4, 146)), mats.snowMat);
  feoGround.position.set(-168, -0.7, -482);
  feoGround.receiveShadow = true;

  // Animated crystal-blue lake water material
  const feoWaterCanvas = document.createElement('canvas');
  feoWaterCanvas.width = 256;
  feoWaterCanvas.height = 256;
  const fwCtx = feoWaterCanvas.getContext('2d');
  if (fwCtx) {
    fwCtx.fillStyle = '#0e5a8a';
    fwCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      fwCtx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(186, 230, 253, 0.25)';
      fwCtx.beginPath();
      fwCtx.ellipse((i * 73) % 256, (i * 119) % 256, 22 + (i % 18), 4 + (i % 4), 0.12, 0, Math.PI * 2);
      fwCtx.fill();
    }
  }
  const feoWaterTex = track(new THREE.CanvasTexture(feoWaterCanvas));
  feoWaterTex.colorSpace = THREE.SRGBColorSpace;
  feoWaterTex.wrapS = THREE.RepeatWrapping;
  feoWaterTex.wrapT = THREE.RepeatWrapping;
  feoWaterTex.repeat.set(4, 4);
  feoWaterTex.anisotropy = 4;
  const feoWaterMat = makeMat({
    color: 0x38bdf8,
    map: feoWaterTex,
    bumpMap: feoWaterTex,
    bumpScale: 0.05,
    roughness: 0.16,
    metalness: 0.28,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.22,
  });

  // Paved approach alley connecting Ipodrom metro station (-162, -424) straight into Feofania Gate (staggered Y!)
  const feoAlley = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.14, 58)), mats.plazaMat);
  feoAlley.position.set(-164, 0.11, -440); // top 0.18
  const feoRingWalk = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.12, 6.8)), mats.plazaMat);
  feoRingWalk.position.set(-158, 0.095, -486); // top 0.155
  // Cross promenade linking entrance gate -> Cathedral -> Bell Tower -> Lower Meadow
  const feoCathWalk = new THREE.Mesh(track(new THREE.BoxGeometry(56, 0.12, 6.0)), mats.plazaMat);
  feoCathWalk.position.set(-184, 0.035, -504); // top 0.095
  const feoEastWalk = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.12, 74)), mats.plazaMat);
  feoEastWalk.position.set(-124, 0.065, -478); // top 0.125
  const feoWestWalk = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.12, 68)), mats.plazaMat);
  feoWestWalk.position.set(-196, 0.065, -482); // top 0.125
  grp.add(feoCathWalk, feoEastWalk, feoWestWalk);

  // Decorative White-and-Gold Entrance Colonnade Gate
  [-8.0, -4.5, 4.5, 8.0].forEach((ox) => {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.48, 5.2, 10)), cathedralWhiteMat);
    col.position.set(-164 + ox, 2.6, -436);
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.4, 1.1)), mats.goldMat);
    cap.position.set(-164 + ox, 5.3, -436);
    grp.add(col, cap);
  });
  const feoArchTop = new THREE.Mesh(track(new THREE.BoxGeometry(17.8, 0.85, 2.2)), cathedralWhiteMat);
  feoArchTop.position.set(-164, 5.8, -436);
  grp.add(feoArchTop);

  // Ornamental low monastery perimeter fence with stone piers along the south edge
  for (let fx = -234; fx <= -100; fx += 14) {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 2.1, 0.85)), cathedralWhiteMat);
    pier.position.set(fx, 1.05, -544);
    grp.add(pier);
    if (fx < -108) {
      const seg = new THREE.Mesh(track(new THREE.BoxGeometry(13.2, 0.9, 0.25)), patonSteelMat);
      seg.position.set(fx + 7, 1.0, -544);
      grp.add(seg);
    }
  }

  // 3 Cascading Scenic Rippling Lakes with Stone Granite Rims!
  const lakeDefs: Array<[number, number, number]> = [
    [-146, -456, 11.5], // Lake 1: Upper Entrance Lake
    [-170, -478, 19.0], // Lake 2: Grand Central Cathedral Lake
    [-130, -498, 14.5], // Lake 3: Lower Eastern Meadow Lake
  ];
  const feoLakes: THREE.Mesh[] = [];
  lakeDefs.forEach(([lx, lz, r]) => {
    const pond = new THREE.Mesh(track(new THREE.CylinderGeometry(r, r, 0.14, 28)), feoWaterMat);
    pond.position.set(lx, 0.08, lz);
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(r + 0.15, 0.38, 8, 32)), mats.graniteMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.set(lx, 0.18, lz);
    grp.add(rim);
    feoLakes.push(pond);
  });
  const [feoPond1, feoPond2, feoPond3] = feoLakes;

  // Bridges with side wooden railings over Central & Eastern Lakes + Entrance Pier
  const feoBridge = new THREE.Mesh(track(new THREE.BoxGeometry(30, 0.4, 4.4)), mats.warmWoodMat);
  feoBridge.position.set(-170, 0.72, -468.0);
  [-2.05, 2.05].forEach((oz) => {
    const r = new THREE.Mesh(track(new THREE.BoxGeometry(30, 0.95, 0.18)), mats.darkIronMat);
    r.position.set(-170, 1.35, -468.0 + oz);
    grp.add(r);
  });
  const feoBridgeE = new THREE.Mesh(track(new THREE.BoxGeometry(22, 0.36, 3.6)), mats.warmWoodMat);
  feoBridgeE.position.set(-130, 0.65, -498);
  [-1.65, 1.65].forEach((oz) => {
    const r = new THREE.Mesh(track(new THREE.BoxGeometry(22, 0.9, 0.16)), mats.darkIronMat);
    r.position.set(-130, 1.25, -498 + oz);
    grp.add(r);
  });
  const feoPier = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 0.28, 3.2)), mats.warmWoodMat);
  feoPier.position.set(-154, 0.24, -456);

  // St. Panteleimon Cathedral (richer facade trim + lit rose windows + porch stairs)
  const cathX = -202;
  const cathZ = -504;
  const cathBody = new THREE.Mesh(track(new THREE.BoxGeometry(18, 12, 18)), cathedralWhiteMat);
  cathBody.position.set(cathX, 6.0, cathZ);
  const cathBasePlinth = new THREE.Mesh(track(new THREE.BoxGeometry(20.6, 0.9, 20.6)), mats.graniteMat);
  cathBasePlinth.position.set(cathX, 0.45, cathZ);
  const cathWinF = new THREE.Mesh(track(new THREE.BoxGeometry(5.5, 4.8, 18.2)), mats.warmGlassMat);
  cathWinF.position.set(cathX, 6.4, cathZ);
  const cathWinS = new THREE.Mesh(track(new THREE.BoxGeometry(18.2, 4.8, 5.5)), mats.warmGlassMat);
  cathWinS.position.set(cathX, 6.4, cathZ);
  const cathDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 4.4, 5.2, 16)), cathedralWhiteMat);
  cathDrum.position.set(cathX, 14.5, cathZ);
  const cathDome = new THREE.Mesh(track(new THREE.SphereGeometry(4.4, 16, 12)), mats.goldMat);
  cathDome.position.set(cathX, 18.2, cathZ);
  const cathCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 3.0, 0.28)), mats.goldMat);
  cathCross.position.set(cathX, 23.6, cathZ);
  grp.add(cathBasePlinth, cathWinF, cathWinS);
  [[-6.8, -6.8], [6.8, -6.8], [-6.8, 6.8], [6.8, 6.8]].forEach(([dx, dz]) => {
    const miniDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.0, 12, 10)), mats.goldMat);
    miniDome.position.set(cathX + dx, 13.8, cathZ + dz);
    grp.add(miniDome);
  });

  // White & Gold Monastery Bell Tower («Дзвіниця») beside Cathedral
  const bellX = -176;
  const bellZ = -514;
  const bellBase = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 16.5, 6.8)), cathedralWhiteMat);
  bellBase.position.set(bellX, 8.25, bellZ);
  const bellArch = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 4.2, 7.0)), mats.warmGlassMat);
  bellArch.position.set(bellX, 12.0, bellZ);
  const bellDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.6, 14, 10)), mats.goldMat);
  bellDome.position.set(bellX, 18.0, bellZ);
  const bellCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 2.2, 0.2)), mats.goldMat);
  bellCross.position.set(bellX, 21.4, bellZ);
  grp.add(bellArch);

  // Sacred Spring Pavilion («Джерело Святого Пантелеймона»)
  const sprX = -194;
  const sprZ = -472;
  const sprBasin = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.5, 0.8, 12)), mats.graniteMat);
  sprBasin.position.set(sprX, 0.4, sprZ);
  const sprWater = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.6, 0.14, 12)), neonCyanMat);
  sprWater.position.set(sprX, 0.82, sprZ);
  const sprRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.4, 2.2, 8)), patonSteelMat);
  sprRoof.position.set(sprX, 4.4, sprZ);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 3.4, 6)), cathedralWhiteMat);
    col.position.set(sprX + Math.cos(a) * 3.1, 1.9, sprZ + Math.sin(a) * 3.1);
    grp.add(col);
  }
  registerLight(sprX, 2.8, sprZ, 0x38bdf8, 2.6, 20, 1.2, 0.6);

  // Glowing Winter Photo Arch near the main lake overlooking Cathedral
  const pArch = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.6, 0.16, 8, 24, Math.PI)),
    makeMat({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
  );
  pArch.position.set(-164, 0.2, -452);
  grp.add(pArch);

  // Decorative Hedge/Evergreen Garden Planters along Central Walk
  const feoHedgeMat = makeMat({ map: textures.tropicalLeaf, color: 0x86efac, roughness: 0.9 });
  [[-148, -482], [-156, -490], [-182, -498], [-190, -514], [-136, -446], [-178, -446]].forEach(([hx, hz]) => {
    const planter = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.5, 2.2)), mats.graniteMat);
    planter.position.set(hx, 0.25, hz);
    const bush = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.85, 1.6)), feoHedgeMat);
    bush.position.set(hx, 0.82, hz);
    grp.add(planter, bush);
  });

  // 6 White Swans gracefully gliding on the 3 Feofania lakes!
  const feoWhiteMat = makeMat({ color: 0xf8fafc, roughness: 0.5 });
  const feoBeakMat = makeMat({ color: 0xf97316, roughness: 0.55 });
  const feoSwans: Array<{ g: THREE.Group; cx: number; cz: number; r: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const sg = new THREE.Group();
    const sBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 8, 7)), feoWhiteMat);
    sBody.scale.set(0.85, 0.65, 1.3);
    const sNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.1, 0.68, 6)), feoWhiteMat);
    sNeck.position.set(0, 0.44, 0.38);
    sNeck.rotation.x = 0.22;
    const sBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.2, 5)), feoBeakMat);
    sBeak.rotation.x = Math.PI * 0.5;
    sBeak.position.set(0, 0.72, 0.56);
    sg.add(sBody, sNeck, sBeak);
    grp.add(sg);
    const lakeIdx = i < 2 ? 0 : i < 4 ? 1 : 2;
    feoSwans.push({
      g: sg,
      cx: lakeDefs[lakeIdx][0],
      cz: lakeDefs[lakeIdx][1],
      r: lakeDefs[lakeIdx][2] * 0.52,
      speed: 0.28 + (i % 3) * 0.06,
      phase: (i / 6) * Math.PI * 2,
    });
  }

  // 10 Strolling Park Visitors (families & couples) around Feofania lakes and cathedral
  const feoCoatHexes = [0xdc2626, 0x0284c7, 0x16a34a, 0xd97706, 0x7c3aed, 0xec4899];
  const feoSkinMat = makeMat({ color: 0xf1c7a6, roughness: 0.75 });
  const feoPantMat = makeMat({ color: 0x1e293b, roughness: 0.85 });
  const feoNpcs: Array<{ g: THREE.Group; ax: number; az: number; bx: number; bz: number; speed: number; phase: number }> = [];
  const feoRoutes: Array<[number, number, number, number]> = [
    [-164, -440, -164, -460],
    [-190, -486, -132, -486],
    [-192, -504, -152, -504],
    [-124, -448, -124, -512],
    [-196, -456, -196, -500],
    [-156, -444, -184, -444],
    [-184, -468, -156, -468],
    [-142, -516, -172, -516],
    [-136, -474, -154, -474],
    [-204, -482, -188, -482],
  ];
  feoRoutes.forEach(([ax, az, bx, bz], i) => {
    const ng = new THREE.Group();
    const coatMat = makeMat({ color: feoCoatHexes[i % feoCoatHexes.length], roughness: 0.75 });
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.58, 0.22)), feoPantMat);
    leg.position.y = 0.29;
    const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.78, 0.32)), coatMat);
    torso.position.y = 0.96;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), feoSkinMat);
    head.position.y = 1.56;
    const hat = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55)), coatMat);
    hat.position.y = 1.62;
    ng.add(leg, torso, head, hat);
    grp.add(ng);
    feoNpcs.push({ g: ng, ax, az, bx, bz, speed: 0.14 + (i % 4) * 0.03, phase: i * 0.9 });
  });

  // Cozy Tea & Monastery Honey Kiosk («Чай & Мед у Феофанії»)
  const feoKiosk = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 3.0, 3.6)), mats.warmWoodMat);
  feoKiosk.position.set(-146, 1.5, -438);
  const feoKioskRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.4, 1.8, 4)), patonSteelMat);
  feoKioskRoof.rotation.y = Math.PI * 0.25;
  feoKioskRoof.position.set(-146, 3.8, -438);
  shopZones.push({
    x: -146,
    y: 0,
    z: -434.8,
    radius: 4.5,
    info: {
      shopId: 'feofania_cafe',
      title: 'Феофанія · Монастирський чай & мед',
      cashierName: 'Травник Степан',
      items: [
        { id: 'feo_tea', name: 'Зимовий карпатський чай з медом', price: 60, hpRestore: 32, kind: 'drink' },
        { id: 'feo_pie', name: 'Пиріжок з вишнею', price: 55, hpRestore: 30, kind: 'food' },
        { id: 'feo_honey', name: 'Банка липового меду (подарунок)', price: 185, hpRestore: 0, kind: 'gift', giftId: 'bear' },
      ],
    },
  });

  const feoSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 1.7, 0.3)),
    makeSignMat('ПАРК «ФЕОФАНІЯ»', '3 озера · Лебеді · Собор Пантелеймона', '#0f172a', '#fde68a', '#facc15', 0.62),
  );
  feoSign.position.set(-164, 5.8, -434.6);
  grp.add(
    feoGround, feoAlley, feoRingWalk, feoPond1, feoPond2, feoPond3, feoBridge, feoBridgeE, feoPier,
    cathBody, cathDrum, cathDome, cathCross, bellBase, bellDome, bellCross,
    sprBasin, sprWater, sprRoof, feoKiosk, feoKioskRoof, feoSign,
  );
  colliders.push({ minX: cathX - 9.2, maxX: cathX + 9.2, minZ: cathZ - 9.2, maxZ: cathZ + 9.2 });
  colliders.push({ minX: bellX - 3.6, maxX: bellX + 3.6, minZ: bellZ - 3.6, maxZ: bellZ + 3.6 });
  addGazebo(-122, 0, -476, 3.4);
  addGazebo(-190, 0, -448, 3.0);
  addGazebo(-150, 0, -514, 3.2);
  addGazebo(-118, 0, -446, 3.0);
  addBench(-154, 0, -444, 0);
  addBench(-174, 0, -444, 0);
  addBench(-150, 0, -482, 0);
  addBench(-186, 0, -482, 0);
  addBench(-128, 0, -470, Math.PI * 0.5);
  addBench(-158, 0, -514, 0);
  addSnowman(-158, -446, 1.1);
  addSnowman(-155.8, -447.2, 0.75);
  addSnowman(-140, -482, 0.95);
  [
    [-132, -442, 1.15], [-206, -456, 1.2], [-226, -478, 1.3], [-226, -508, 1.25],
    [-214, -530, 1.2], [-186, -532, 1.3], [-152, -530, 1.2], [-116, -518, 1.35],
    [-112, -482, 1.2], [-116, -450, 1.15], [-162, -506, 1.1], [-134, -472, 1.05],
    [-232, -442, 1.25], [-234, -496, 1.35], [-224, -520, 1.15], [-202, -536, 1.25],
    [-170, -534, 1.2], [-136, -534, 1.3], [-104, -504, 1.25], [-106, -464, 1.15],
    [-108, -432, 1.1], [-148, -472, 0.95], [-188, -460, 1.0], [-160, -522, 1.2],
  ].forEach(([px, pz, sc]) => addPine(px, 0, pz, sc));
  addLamp(-156, 0, -442, 24);
  addLamp(-172, 0, -442, 24);
  addLamp(-182, 0, -490, 24);
  addLamp(-130, 0, -480, 24);
  addLamp(-146, 0, -516, 24);
  addLamp(-124, 0, -456, 24);
  addLamp(-196, 0, -464, 24);
  addLamp(-196, 0, -504, 24);
  addLamp(-156, 0, -476, 24);
  registerLight(cathX, 18.5, cathZ, 0xfef08a, 3.6, 40, 1.2, 0.9);
  registerLight(bellX, 17.5, bellZ, 0xfde68a, 2.8, 32, 1.2, 1.4);

  buildStation({
    id: 'ipodrom',
    name: 'Іподром (Феофанія)',
    trackX: -162.0,
    trackY: 4.5,
    trackZ: -424.0,
    axis: 'x',
    lineMat: metroBlueMat,
    platSide: -1,
  });

  // =========================================================================
  // 7. ОКРЕМИЙ МОСТ ПАТОНА (x: 36..226, z: -386..-370, y = 2.6)
  // =========================================================================
  const patonDeckY = 2.6;
  const patonZ = -378;
  const patonDeck = new THREE.Mesh(track(new THREE.BoxGeometry(190, 0.55, 16.0)), asphaltMat);
  patonDeck.position.set(131, patonDeckY - 0.28, patonZ);
  const patonStripe = new THREE.Mesh(track(new THREE.BoxGeometry(188, 0.04, 0.36)), yellowSafetyMat);
  patonStripe.position.set(131, patonDeckY + 0.02, patonZ);
  const rampW = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.45, 16.0)), asphaltMat);
  rampW.position.set(32, patonDeckY * 0.5 - 0.12, patonZ);
  rampW.rotation.z = 0.255;
  const rampE = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.45, 16.0)), asphaltMat);
  rampE.position.set(230, patonDeckY * 0.5 - 0.12, patonZ);
  rampE.rotation.z = -0.255;
  const patonRailN = new THREE.Mesh(track(new THREE.BoxGeometry(190, 1.15, 0.32)), patonRedRailMat);
  patonRailN.position.set(131, patonDeckY + 0.6, patonZ + 7.8);
  const patonRailS = patonRailN.clone();
  patonRailS.position.z = patonZ - 7.8;
  const patonGirderN = new THREE.Mesh(track(new THREE.BoxGeometry(190, 1.35, 0.7)), patonSteelMat);
  patonGirderN.position.set(131, patonDeckY - 1.0, patonZ + 7.6);
  const patonGirderS = patonGirderN.clone();
  patonGirderS.position.z = patonZ - 7.6;
  grp.add(patonDeck, patonStripe, rampW, rampE, patonRailN, patonRailS, patonGirderN, patonGirderS);

  for (let px = 54; px <= 212; px += 26) {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 6.2, 17.5)), mats.graniteMat);
    pier.position.set(px, -0.7, patonZ);
    grp.add(pier);
    addLamp(px, patonDeckY, patonZ + 7.6, 22);
    addLamp(px, patonDeckY, patonZ - 7.6, 22);
  }
  const patonArchSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 1.6, 11.5)),
    makeSignMat('МІСТ ПАТОНА', 'Лівий берег · Осокорки / Позняки', '#0f172a', '#fde68a', '#f59e0b', 0.6),
  );
  patonArchSign.position.set(36, patonDeckY + 4.4, patonZ);
  grp.add(patonArchSign);

  // =========================================================================
  // 8. ЛІВИЙ БЕРЕГ: ОСОКОРКИ / ПОЗНЯКИ (40 SOVIET 5-9 STORY BLOCKS + MALL + PARK)
  // =========================================================================
  const osokorkyHandle = buildOsokorkySovietDistrict({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addGazebo,
    makeSignMat,
  });

  buildStation({
    id: 'osokorky',
    name: 'Осокорки (Лівий берег)',
    trackX: 248.0,
    trackY: 4.5,
    trackZ: -398.0,
    axis: 'x',
    lineMat: metroGreenMat,
    platSide: 1,
  });

  // =========================================================================
  // 8B. ПОДІЛЬСЬКО-ВОСКРЕСЕНСЬКИЙ МІСТ + ТРОЄЩИНА (50 ПАНЕЛЬНИХ БУДИНКІВ!)
  // =========================================================================
  const troBridgeHandle = buildTroieshchynaAndBridge({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    makeSignMat,
  });

  // 8C. ТЕЦ-5, АРТ-ЗАВОД, КИЇВСЬКЕ МОРЕ, МЕЖИГІР'Я, ЗАМКОВА ГОРА, X-PARK, МАМАЄВА СЛОБОДА
  const extraPlacesHandle = buildKyivExtraPlaces({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addBench,
    addGazebo,
    makeSignMat,
  });

  // 3 New Connected Metro Stations on the Unified Closed Loop!
  buildStation({
    id: 'vyshgorod',
    name: 'Вишгород (Київське море)',
    trackX: 120.0,
    trackY: 6.5,
    trackZ: 586.0,
    axis: 'x',
    lineMat: metroBlueMat,
    platSide: -1,
  });
  buildStation({
    id: 'troieshchyna',
    name: 'Троєщина (50 будинків)',
    trackX: 416.0,
    trackY: 6.5,
    trackZ: 420.0,
    axis: 'z',
    lineMat: metroRedMat,
    platSide: 1,
  });
  // 8D. ОБОЛОНСЬКИЙ ОСТРІВ + МІСТ-ХВИЛЯ, ПАРК «КІОТО», НАЦІОНАЛЬНА ОПЕРА, КОСТЕЛ СВ. МИКОЛАЯ, КПІ, АРСЕНАЛ/KYIV FOOD MARKET, ПРОТАСІВ ЯР, OCEAN PLAZA
  const grandLandmarks2Handle = buildKyivGrandLandmarks2({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addBench,
    addGazebo,
    makeSignMat,
  });

  // 8E. ПИРОГІВ, БАБИН ЯР & КИРИЛІВСЬКА, ГОЛОСІЇВСЬКИЙ ЛІС, ПІНЧУКАРТЦЕНТР, ЖИТНІЙ РИНОК
  const megaPlaces3Handle = buildKyivMegaPlaces3({
    grp,
    colliders,
    shopZones,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    addLamp,
    addBench,
    makeSignMat,
  });

  // 8F. LIVE WORLD: Трамвай на Пущу-Водицю, Салют/Лазери, Живий трафік, Теплохід, Дрифт-кільця, Гірлянди, Пар із люків
  const liveWorldHandle = buildKyivLiveWorld({
    grp,
    disposables,
    textures,
    registerLight,
    mats,
    addPine,
    makeSignMat,
  });
  let fireworksNightMode = false;

  // New Connected Metro Station «Деміївська» right next to Ocean Plaza!
  buildStation({
    id: 'demiivska',
    name: 'Деміївська (Ocean Plaza)',
    trackX: -18.0,
    trackY: 4.5,
    trackZ: -540.0,
    axis: 'z',
    lineMat: metroBlueMat,
    platSide: -1,
  });

  buildStation({
    id: 'art_zavod',
    name: 'Арт-завод Платформа',
    trackX: 414.0,
    trackY: 6.5,
    trackZ: 286.0,
    axis: 'z',
    lineMat: metroGreenMat,
    platSide: 1,
  });

  // =========================================================================
  // 9. PARACHUTE CANOPY RIG
  // =========================================================================
  const parachuteGroup = new THREE.Group();
  const canopy = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.4, 3.4, 2.2, 16, 1, true, 0, Math.PI)),
    makeMat({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.2, side: THREE.DoubleSide, roughness: 0.55 }),
  );
  canopy.rotation.z = Math.PI * 0.5;
  canopy.rotation.y = Math.PI * 0.5;
  canopy.position.set(0, 3.8, 0);
  const canopyStripe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.45, 3.45, 0.7, 16, 1, true, 0, Math.PI)),
    makeMat({ color: 0xfacc15, side: THREE.DoubleSide, roughness: 0.5 }),
  );
  canopyStripe.rotation.z = Math.PI * 0.5;
  canopyStripe.rotation.y = Math.PI * 0.5;
  canopyStripe.position.set(0, 3.8, 0);
  [[-2.2, -0.6], [2.2, -0.6], [-2.2, 0.6], [2.2, 0.6]].forEach(([sx, sz]) => {
    const line = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 3.2, 4)), cathedralWhiteMat);
    line.position.set(sx * 0.55, 2.3, sz * 0.55);
    line.rotation.z = -sx * 0.24;
    parachuteGroup.add(line);
  });
  parachuteGroup.add(canopy, canopyStripe);
  parachuteGroup.visible = false;
  grp.add(parachuteGroup);

  let billiardAnimTimer = 0;

  return {
    update: (dt, elapsedSec) => {
      const flamePulse = 0.85 + Math.sin(elapsedSec * 14.0) * 0.2;
      burnerFlame.scale.set(1, flamePulse, 1);
      discoBall.rotation.y += dt * 1.4;
      goldenChimeraRelic.rotation.y += dt * 0.9;
      goldenChimeraRelic.position.y = 2.25 + Math.sin(elapsedSec * 2.4) * 0.14;
      cFireGlow.scale.set(0.96 + Math.sin(elapsedSec * 9.0) * 0.06, 0.92 + Math.sin(elapsedSec * 13.0) * 0.1, 1);
      botanicalHandle.update(dt, elapsedSec);
      osokorkyHandle.update(dt, elapsedSec);
      troBridgeHandle.update(dt, elapsedSec);
      extraPlacesHandle.update(dt, elapsedSec);
      grandLandmarks2Handle.update(dt, elapsedSec);
      megaPlaces3Handle.update(elapsedSec);
      liveWorldHandle.update(dt, elapsedSec, fireworksNightMode);
      carouselSpin.rotation.y += dt * 0.75;
      feoWaterTex.offset.x += dt * 0.03;
      feoWaterTex.offset.y += dt * 0.015;
      for (let i = 0; i < feoSwans.length; i++) {
        const sw = feoSwans[i];
        const a = elapsedSec * sw.speed + sw.phase;
        sw.g.position.set(sw.cx + Math.cos(a) * sw.r, 0.22 + Math.sin(elapsedSec * 2.5 + sw.phase) * 0.03, sw.cz + Math.sin(a) * sw.r);
        sw.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      }
      for (let i = 0; i < feoNpcs.length; i++) {
        const n = feoNpcs[i];
        const segLen = Math.max(1, Math.hypot(n.bx - n.ax, n.bz - n.az));
        const walkSpeed = 1.15 + (i % 4) * 0.14;
        const cyc = (((elapsedSec * walkSpeed) / segLen + n.phase) % 2 + 2) % 2;
        const s = cyc <= 1 ? cyc : 2 - cyc;
        const dir = cyc <= 1 ? 1 : -1;
        n.g.position.set(
          n.ax + (n.bx - n.ax) * s,
          Math.abs(Math.sin(elapsedSec * walkSpeed * 3.6 + n.phase)) * 0.035,
          n.az + (n.bz - n.az) * s,
        );
        n.g.rotation.y = Math.atan2((n.bx - n.ax) * dir, (n.bz - n.az) * dir);
      }
      for (let i = 0; i < obNpcs.length; i++) {
        const n = obNpcs[i];
        const segLen = Math.max(1, Math.hypot(n.bx - n.ax, n.bz - n.az));
        const walkSpeed = 1.2 + (i % 3) * 0.15;
        const cyc = (((elapsedSec * walkSpeed) / segLen + n.phase) % 2 + 2) % 2;
        const s = cyc <= 1 ? cyc : 2 - cyc;
        const dir = cyc <= 1 ? 1 : -1;
        n.g.position.set(
          n.ax + (n.bx - n.ax) * s,
          Math.abs(Math.sin(elapsedSec * walkSpeed * 3.6 + n.phase)) * 0.035,
          n.az + (n.bz - n.az) * s,
        );
        n.g.rotation.y = Math.atan2((n.bx - n.ax) * dir, (n.bz - n.az) * dir);
      }

      if (billiardAnimTimer > 0) {
        billiardAnimTimer = Math.max(0, billiardAnimTimer - dt);
        const phase = 1 - billiardAnimTimer / 1.4;
        billiardBalls.forEach((b, i) => {
          if (i === 0) {
            b.position.x = -61.7 + phase * 1.4;
          } else {
            const ang = (i / billiardBalls.length) * Math.PI * 2;
            const spread = Math.sin(phase * Math.PI) * 0.65;
            b.position.x = -60.5 + Math.cos(ang) * spread;
            b.position.z = 310.5 + Math.sin(ang) * spread;
          }
        });
      }
    },
    getNearMetroStation: (pos) => {
      for (const st of stations) {
        if (Math.hypot(pos.x - st.x, pos.z - st.z) < 9.5 && Math.abs(pos.y - st.y) < 7.0) {
          return st.id;
        }
      }
      return null;
    },
    setStationTrainOffset: (station, offset) => {
      const st = stations.find((s) => s.id === station);
      if (!st) return;
      if (st.axis === 'z') st.train.position.z = st.baseCoord + offset;
      else st.train.position.x = st.baseCoord + offset;
    },
    isNearBalloonPad: (pos) => Math.hypot(pos.x - balloonPadPos[0], pos.z - balloonPadPos[2]) < 7.8 && pos.y < 6.0,
    setBalloonTransform: (x, y, z, yaw, burnerActive) => {
      balloonGroup.position.set(x, y, z);
      balloonGroup.rotation.y = yaw;
      burnerFlame.visible = burnerActive;
    },
    getBalloonPadPos: () => [balloonPadPos[0], balloonPadPos[1], balloonPadPos[2]],
    isNearKaraoke: (pos) => Math.hypot(pos.x - (-70.0), pos.z - 305.0) < 5.0 && pos.y < 4.0,
    isNearBilliard: (pos) => Math.hypot(pos.x - (-60.0), pos.z - 310.5) < 4.5 && pos.y < 4.0,
    triggerBilliardBreak: () => {
      billiardAnimTimer = 1.4;
    },
    isNearFlowerShop: (pos) => Math.hypot(pos.x - flowerShopPos.x, pos.z - (flowerShopPos.z + 2.6)) < 5.0 && pos.y < 4.0,
    isNearTsumLift: (pos) => Math.hypot(pos.x - (tsumX + 6.6), pos.z - (tsumZ - 6.2)) < 4.2 && pos.y < 14.0,
    setParachuteVisible: (visible, x, y, z, yaw, tiltX, tiltZ) => {
      parachuteGroup.visible = visible;
      if (visible) {
        parachuteGroup.position.set(x, y, z);
        parachuteGroup.rotation.set(tiltX, yaw, tiltZ);
      }
    },
    setFireworksNightMode: (isNightOrDusk: boolean) => {
      fireworksNightMode = isNightOrDusk;
    },
    triggerFireworks: () => liveWorldHandle.triggerFireworks(),
    getTramPose: () => liveWorldHandle.getTramPose(),
    isNearTramStop: (x: number, z: number) => liveWorldHandle.isNearTramStop(x, z),
    isNearMovingTram: (x: number, z: number) => liveWorldHandle.isNearMovingTram(x, z),
    callTramToward: (x: number, z: number) => liveWorldHandle.callTramToward(x, z),
    getDriftGateHit: (x: number, z: number, nextGateIndex: number) =>
      liveWorldHandle.getDriftGateHit(x, z, nextGateIndex),
    driftGateCount: liveWorldHandle.driftGateCount,
    isFireworksActive: () => liveWorldHandle.isFireworksActive(),
    isNearProtasivLift: (x: number, y: number, z: number) =>
      grandLandmarks2Handle.isNearProtasivLift(x, y, z),
    getProtasivRidePose: (t: number) => grandLandmarks2Handle.getProtasivRidePose(t),
  };
}
