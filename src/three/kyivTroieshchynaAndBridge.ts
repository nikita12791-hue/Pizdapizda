import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import type { ActiveShopInfo } from '../types/scene';
import type { KyivTextureLibrary } from './textures';

export interface TroieshchynaBridgeParams {
  grp: THREE.Group;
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
  };
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  addLamp: (x: number, y: number, z: number, dist?: number) => void;
  makeSignMat: (
    title: string,
    sub: string,
    bg: string,
    fg: string,
    accent: string,
    emissive?: number,
  ) => THREE.Material;
}

export interface TroieshchynaBridgeHandle {
  update: (dt: number, elapsedSec: number) => void;
}

export function buildTroieshchynaAndBridge(params: TroieshchynaBridgeParams): TroieshchynaBridgeHandle {
  const { grp, colliders, shopZones, disposables, textures, registerLight, mats, addPine, addLamp, makeSignMat } = params;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const asphaltMat = makeMat({
    map: textures.asphaltClean,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    color: 0xb0bccb,
    roughness: 0.88,
  });
  const laneMarkMat = makeMat({ color: 0xfacc15, roughness: 0.55 });
  const whiteSteelMat = makeMat({
    map: textures.steelTruss,
    color: 0xf5f8fc,
    roughness: 0.34,
    metalness: 0.52,
  });
  const darkSteelMat = makeMat({
    map: textures.steelTruss,
    color: 0x475569,
    roughness: 0.48,
    metalness: 0.62,
  });
  const cableMat = makeMat({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.72 });
  const concreteMat = makeMat({
    map: textures.concretePanel,
    bumpMap: textures.concreteBump,
    bumpScale: 0.05,
    color: 0xd8dfe8,
    roughness: 0.8,
  });
  const mallGlassMat = makeMat({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.55,
    roughness: 0.14,
    depthWrite: false,
  });
  const neonPinkMat = makeMat({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.4 });
  const neonGoldMat = makeMat({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.3 });
  const tireMat = makeMat({ color: 0x0f172a, roughness: 0.88 });
  const headLightMat = makeMat({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.2 });
  const tailLightMat = makeMat({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.8 });

  // =========================================================================
  // 1. ПОДІЛЬСЬКО-ВОСКРЕСЕНСЬКИЙ МІСТ (Starts at Podil Quay x=34.5 — clears road x=27.5!)
  // =========================================================================
  const bridgeZ = 368;
  const deckY = 3.2;
  const bridgeStartX = 46.0;
  const bridgeEndX = 238.0;
  const spanLen = bridgeEndX - bridgeStartX;
  const spanMidX = (bridgeStartX + bridgeEndX) * 0.5;

  // Flush level apron right next to Podil embankment road (x: 31.8..34.8, zero overlap with Podil road lane!)
  const westApron = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.22, 16.0)), asphaltMat);
  westApron.position.set(33.2, 0.06, bridgeZ);
  westApron.receiveShadow = true;
  grp.add(westApron);

  const deckMesh = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen, 0.75, 16.0)), asphaltMat);
  deckMesh.position.set(spanMidX, deckY - 0.375, bridgeZ);
  deckMesh.receiveShadow = true;
  deckMesh.castShadow = true;
  grp.add(deckMesh);

  // Sidewalk curbs, steel railings & under-girders
  [-7.4, 7.4].forEach((oz) => {
    const curb = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen, 0.24, 1.35)), concreteMat);
    curb.position.set(spanMidX, deckY + 0.12, bridgeZ + oz);
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen, 1.05, 0.22)), whiteSteelMat);
    rail.position.set(spanMidX, deckY + 0.72, bridgeZ + Math.sign(oz) * 7.9);
    const girder = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen, 1.6, 0.65)), darkSteelMat);
    girder.position.set(spanMidX, deckY - 1.25, bridgeZ + Math.sign(oz) * 7.6);
    grp.add(curb, rail, girder);
  });

  const centerLine = new THREE.Mesh(track(new THREE.BoxGeometry(spanLen - 4, 0.04, 0.32)), laneMarkMat);
  centerLine.position.set(spanMidX, deckY + 0.02, bridgeZ);
  grp.add(centerLine);

  // Smooth West Ramp (x: 34.5..46.0) & East Ramp (x: 238.0..249.5) — clear of Podil road (x <= 31.8)!
  const rampRunW = 11.5;
  const rampSlope = Math.atan2(deckY, rampRunW);
  const rampHyp = Math.hypot(rampRunW, deckY);
  const rampW = new THREE.Mesh(track(new THREE.BoxGeometry(rampHyp, 0.55, 16.0)), asphaltMat);
  rampW.position.set(34.5 + rampRunW * 0.5, deckY * 0.5 - 0.18, bridgeZ);
  rampW.rotation.z = rampSlope;
  const rampE = new THREE.Mesh(track(new THREE.BoxGeometry(rampHyp, 0.55, 16.0)), asphaltMat);
  rampE.position.set(238.0 + rampRunW * 0.5, deckY * 0.5 - 0.18, bridgeZ);
  rampE.rotation.z = -rampSlope;
  grp.add(rampW, rampE);

  // Granite abutment wings anchoring west & east ramp cleanly to the riverbanks
  [-8.2, 8.2].forEach((oz) => {
    const abW = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 3.2, 0.85)), mats.graniteMat);
    abW.position.set(40.2, 0.8, bridgeZ + oz);
    const abE = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 3.2, 0.85)), mats.graniteMat);
    abE.position.set(243.8, 0.8, bridgeZ + oz);
    grp.add(abW, abE);
  });

  // Twin Iconic White Steel Arches spanning x: 64..220 (peak y = 34m!)
  const archStartX = 64;
  const archEndX = 220;
  const archPeakH = 31.0;

  [-7.2, 7.2].forEach((oz) => {
    const archPts: THREE.Vector3[] = [];
    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const ax = archStartX + (archEndX - archStartX) * t;
      const ay = deckY + Math.sin(t * Math.PI) * archPeakH;
      archPts.push(new THREE.Vector3(ax, ay, bridgeZ + oz));
    }
    const archCurve = new THREE.CatmullRomCurve3(archPts);
    const archTube = new THREE.Mesh(track(new THREE.TubeGeometry(archCurve, 44, 0.95, 10, false)), whiteSteelMat);
    archTube.castShadow = true;
    grp.add(archTube);

    for (let i = 2; i < segs - 1; i += 2) {
      const p = archPts[i];
      const h = p.y - deckY;
      if (h < 1.2) continue;
      const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, h, 6)), cableMat);
      cable.position.set(p.x, deckY + h * 0.5, p.z);
      grp.add(cable);
    }
  });

  // Overhead cross-bracing joining twin arches
  for (let i = 4; i <= 24; i += 2) {
    const t = i / 28;
    const ax = archStartX + (archEndX - archStartX) * t;
    const ay = deckY + Math.sin(t * Math.PI) * archPeakH;
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.55, 14.8)), whiteSteelMat);
    beam.position.set(ax, ay, bridgeZ);
    grp.add(beam);
  }

  // Granite piers standing deep into the Dnieper
  [64, 102, 142, 182, 220].forEach((px) => {
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 7.6, 17.8)), mats.graniteMat);
    pier.position.set(px, -0.8, bridgeZ);
    pier.receiveShadow = true;
    grp.add(pier);
  });

  for (let lx = 54; lx <= 230; lx += 22) {
    addLamp(lx, deckY, bridgeZ - 7.3, 24);
    addLamp(lx, deckY, bridgeZ + 7.3, 24);
  }
  registerLight(142, deckY + 20, bridgeZ, 0x7dd3fc, 3.8, 75, 1.1, 0.2);
  registerLight(142, deckY + 8, bridgeZ, 0xfef08a, 3.2, 65, 1.2, 1.1);

  const bridgeSignMat = makeSignMat(
    'ПОДІЛЬСЬКО-ВОСКРЕСЕНСЬКИЙ МІСТ',
    'Поділ ↔ Троєщина (50 будинків · Метро)',
    '#0f172a',
    '#fde68a',
    '#38bdf8',
    0.62,
  );
  // Placed over water (x=54 & x=230), never protruding onto Podil embankment road!
  const signW = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 2.0, 12.8)), bridgeSignMat);
  signW.position.set(54, deckY + 5.2, bridgeZ);
  const signE = signW.clone();
  signE.position.set(230, deckY + 5.2, bridgeZ);
  [-7.2, 7.2].forEach((oz) => {
    const pW = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 5.4, 0.4)), darkSteelMat);
    pW.position.set(54, deckY + 2.7, bridgeZ + oz);
    const pE = pW.clone();
    pE.position.set(230, deckY + 2.7, bridgeZ + oz);
    grp.add(pW, pE);
  });
  grp.add(signW, signE);

  // =========================================================================
  // 2. ТРОЄЩИНА (x: 248..516, z: 336..584) — EXACTLY 50 PANEL HOUSES!
  //    Metro Station Square cleanly OFF roads at (x: 396, z: 414)!
  // =========================================================================
  const troGround = new THREE.Mesh(track(new THREE.BoxGeometry(304, 1.2, 266)), mats.snowMat);
  troGround.position.set(392, -0.6, 460);
  troGround.receiveShadow = true;
  grp.add(troGround);
  // Dedicated house-free North-South paved Metro Boulevard directly under the elevated viaduct (split around metroPlaza!)
  [
    [336, 401],
    [439, 584],
  ].forEach(([z0, z1]) => {
    const segLen = z1 - z0;
    const zMid = (z0 + z1) * 0.5;
    const metroBlvdSeg = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.14, segLen)), mats.plazaMat);
    metroBlvdSeg.position.set(416, 0.068, zMid); // top 0.138, cleanly above roadEW (0.11)
    metroBlvdSeg.receiveShadow = true;
    grp.add(metroBlvdSeg);
  });
  // Crisp raised granite curbs separating metro boulevard from surrounding asphalt roads (broken at EW crossings)
  [
    [336, 360],
    [376, 448],
    [464, 524],
    [540, 584],
  ].forEach(([z0, z1]) => {
    const len = z1 - z0;
    const zMid = (z0 + z1) * 0.5;
    [-9.1, 9.1].forEach((ox) => {
      const curb = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.34, len)), mats.graniteMat);
      curb.position.set(416 + ox, 0.18, zMid);
      grp.add(curb);
    });
  });

  // Wide avenues connecting bridge directly through Troieshchyna (staggered Y to prevent Z-fighting)
  [368, 456, 532].forEach((az) => {
    const roadEW = new THREE.Mesh(track(new THREE.BoxGeometry(268, 0.12, 14.0)), asphaltMat);
    roadEW.position.set(382, 0.05, az); // top 0.11
    roadEW.receiveShadow = true;
    const stripeEW = new THREE.Mesh(track(new THREE.BoxGeometry(262, 0.03, 0.28)), laneMarkMat);
    stripeEW.position.set(382, 0.12, az);
    grp.add(roadEW, stripeEW);
  });
  [276, 372, 468].forEach((ax) => {
    const roadNS = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 0.14, 248)), asphaltMat);
    roadNS.position.set(ax, 0.056, 460); // top 0.126
    roadNS.receiveShadow = true;
    const stripeNS = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.03, 242)), laneMarkMat);
    stripeNS.position.set(ax, 0.136, 460);
    grp.add(roadNS, stripeNS);
  });

  // Dedicated Paved Car-Free Metro Station Plaza at (x: 390..446, z: 401..439) — completely clear of avenues & boulevard!
  const metroPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(56, 0.16, 38)), mats.plazaMat);
  metroPlaza.position.set(418, 0.09, 420); // top 0.17
  metroPlaza.receiveShadow = true;
  grp.add(metroPlaza);
  // Connecting walkway south to avenue z=456
  const metroWalk = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.14, 20)), mats.plazaMat);
  metroWalk.position.set(421, 0.085, 449); // top 0.155
  grp.add(metroWalk);

  // Procedural Soviet/Modern panel apartment facade texture
  const makePanelFacade = (baseHex: string, trimHex: string, litColor: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx2d = c.getContext('2d');
    if (ctx2d) {
      ctx2d.fillStyle = baseHex;
      ctx2d.fillRect(0, 0, c.width, c.height);
      ctx2d.strokeStyle = trimHex;
      ctx2d.lineWidth = 3;
      for (let gx = 0; gx <= 256; gx += 64) {
        ctx2d.beginPath();
        ctx2d.moveTo(gx, 0);
        ctx2d.lineTo(gx, 512);
        ctx2d.stroke();
      }
      for (let gy = 0; gy <= 512; gy += 36) {
        ctx2d.beginPath();
        ctx2d.moveTo(0, gy);
        ctx2d.lineTo(256, gy);
        ctx2d.stroke();
      }
      let seed = baseHex.charCodeAt(2) * 31 + trimHex.charCodeAt(2) * 17;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let row = 0; row < 13; row++) {
        for (let col = 0; col < 6; col++) {
          const lit = rnd() > 0.42;
          ctx2d.fillStyle = lit ? litColor : '#1e293b';
          const wx = 12 + col * 40;
          const wy = 10 + row * 38;
          ctx2d.fillRect(wx, wy, 24, 20);
          ctx2d.strokeStyle = '#334155';
          ctx2d.lineWidth = 1.5;
          ctx2d.strokeRect(wx, wy, 24, 20);
          if (col === 2 || col === 5) {
            ctx2d.fillStyle = trimHex;
            ctx2d.fillRect(wx - 2, wy + 18, 28, 7);
          }
        }
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = textures.asphaltClean.anisotropy || 4;
    return tex;
  };

  const panelPalettes = [
    { base: '#cbd5e1', trim: '#94a3b8', lit: '#fde68a' },
    { base: '#e2d8c5', trim: '#b8aa92', lit: '#fed7aa' },
    { base: '#bcccd8', trim: '#829bb0', lit: '#bae6fd' },
    { base: '#d9c6bc', trim: '#a98e82', lit: '#fef08a' },
    { base: '#b9cfc4', trim: '#7e9c8e', lit: '#fde68a' },
  ];
  const panelMats = panelPalettes.map((pal) => {
    const tex = makePanelFacade(pal.base, pal.trim, pal.lit);
    return makeMat({
      map: tex,
      emissive: new THREE.Color('#fef3c7'),
      emissiveMap: tex,
      emissiveIntensity: 0.24,
      roughness: 0.78,
    });
  });

  // EXACTLY 50 panel apartment blocks (10 cols x 5 rows = 50), 100% clear of ALL roads (276,372,468),
  // ТРЦ «РайON» (340, 422), Metro Plaza (416, 420), AND the ENTIRE x=400..436 Metro Viaduct corridor!
  const houseXs = [256, 296, 314, 336, 354, 390, 446, 488, 506, 524];
  const houseZs = [346, 392, 434, 488, 560];
  const houseSpecs: Array<{ x: number; z: number; w: number; d: number; h: number; matIdx: number }> = [];

  for (let r = 0; r < houseZs.length; r++) {
    for (let c = 0; c < houseXs.length; c++) {
      const idx = r * houseXs.length + c;
      let hx = houseXs[c];
      let hz = houseZs[r];
      // Clear ТРЦ «РайON» (340, 422)
      if (r === 2 && (c === 3 || c === 4)) {
        hz = 482;
        hx = c === 3 ? 318 : 344;
      }
      // Clear dedicated Metro Station Plaza at (x: 392..446, z: 402..440)
      if (r === 2 && (c === 5 || c === 6)) {
        hz = 482;
        hx = c === 5 ? 390 : 446;
      }
      // Keep row 3 separated from relocated row 2 houses
      if (r === 3 && c === 3) { hx = 300; hz = 508; }
      if (r === 3 && c === 4) { hx = 344; hz = 508; }
      if (r === 3 && c === 5) { hx = 390; hz = 508; }
      if (r === 3 && c === 6) { hx = 446; hz = 508; }
      if (r === 4 && c === 2) hx = 324;
      const stories = 9 + ((idx * 7) % 8);
      const h = stories * 2.55;
      const wide = idx % 2 === 0;
      const w = wide ? 12.2 : 10.0;
      const d = wide ? 9.2 : 12.0;
      houseSpecs.push({ x: hx, z: hz, w, d, h, matIdx: idx % panelMats.length });
    }
  }

  const countPerMat = panelMats.map(() => 0);
  houseSpecs.forEach((s) => countPerMat[s.matIdx]++);

  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));
  const unitRoof = track(new THREE.BoxGeometry(1.03, 0.35, 1.03));
  const unitPent = track(new THREE.BoxGeometry(0.28, 1.8, 0.28));
  const dummy = new THREE.Object3D();

  const roofInst = new THREE.InstancedMesh(unitRoof, mats.snowMat, houseSpecs.length);
  const pentInst = new THREE.InstancedMesh(unitPent, concreteMat, houseSpecs.length);
  roofInst.receiveShadow = true;

  const instGroups = panelMats.map((m, mi) => {
    const inst = new THREE.InstancedMesh(unitBox, m, Math.max(1, countPerMat[mi]));
    inst.castShadow = true;
    inst.receiveShadow = true;
    return { inst, cursor: 0 };
  });

  houseSpecs.forEach((s, idx) => {
    dummy.position.set(s.x, s.h * 0.5, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s.w, s.h, s.d);
    dummy.updateMatrix();
    const bucket = instGroups[s.matIdx];
    bucket.inst.setMatrixAt(bucket.cursor++, dummy.matrix);

    dummy.position.set(s.x, s.h + 0.18, s.z);
    dummy.scale.set(s.w, 1, s.d);
    dummy.updateMatrix();
    roofInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(s.x, s.h + 1.05, s.z);
    dummy.scale.set(s.w * 0.55, 1, s.d * 0.55);
    dummy.updateMatrix();
    pentInst.setMatrixAt(idx, dummy.matrix);

    colliders.push({
      minX: s.x - s.w * 0.5 - 0.15,
      maxX: s.x + s.w * 0.5 + 0.15,
      minZ: s.z - s.d * 0.5 - 0.15,
      maxZ: s.z + s.d * 0.5 + 0.15,
    });
  });

  instGroups.forEach((b) => {
    b.inst.instanceMatrix.needsUpdate = true;
    b.inst.computeBoundingSphere();
    grp.add(b.inst);
  });
  roofInst.instanceMatrix.needsUpdate = true;
  roofInst.computeBoundingSphere();
  pentInst.instanceMatrix.needsUpdate = true;
  pentInst.computeBoundingSphere();
  grp.add(roofInst, pentInst);

  const troSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.45, 2.2, 10.5)),
    makeSignMat('ТРОЄЩИНА', '50 панельних будинків · Метро', '#0f172a', '#ffffff', '#facc15', 0.62),
  );
  troSign.position.set(256, 3.2, 355);
  grp.add(troSign);

  // =========================================================================
  // ТРЦ «РайON» — PROPER 2-STORY MODERN MALL (38m x 12.6m x 24m) WITH FULL
  // WALKABLE INTERIOR, BOUTIQUES, ESCALATOR, 2F FOOD COURT & GLASS ATRIUM!
  // =========================================================================
  const mallX = 340;
  const mallZ = 422;
  const mallW = 38;
  const mallD = 24;
  const mallH = 12.4;
  const mallF2Y = 5.4;

  // Procedural checkered marble atrium floor
  const mTileC = document.createElement('canvas');
  mTileC.width = 256;
  mTileC.height = 256;
  const mtCtx = mTileC.getContext('2d');
  if (mtCtx) {
    for (let ry = 0; ry < 4; ry++) {
      for (let rx = 0; rx < 4; rx++) {
        mtCtx.fillStyle = (rx + ry) % 2 === 0 ? '#f1f5f9' : '#cbd5e1';
        mtCtx.fillRect(rx * 64, ry * 64, 64, 64);
        mtCtx.strokeStyle = '#94a3b8';
        mtCtx.lineWidth = 2;
        mtCtx.strokeRect(rx * 64, ry * 64, 64, 64);
      }
    }
  }
  const mTileTex = track(new THREE.CanvasTexture(mTileC));
  mTileTex.colorSpace = THREE.SRGBColorSpace;
  mTileTex.wrapS = THREE.RepeatWrapping;
  mTileTex.wrapT = THREE.RepeatWrapping;
  mTileTex.repeat.set(6, 4);
  mTileTex.anisotropy = 4;
  const mallFloorMat = makeMat({ map: mTileTex, roughness: 0.28, metalness: 0.08 });
  const mallDarkMat = makeMat({
    map: textures.roofSlate,
    color: 0x334155,
    roughness: 0.44,
    metalness: 0.5,
  });
  const cyanNeonMat = makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 });
  const greenNeonMat = makeMat({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.35 });
  const mallGlassClear = makeMat({
    color: 0xbae6fd,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 0.26,
    roughness: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Ground floor slab & Roof with central skylight window
  const mFloor1 = new THREE.Mesh(track(new THREE.BoxGeometry(mallW, 0.36, mallD)), mallFloorMat);
  mFloor1.position.set(mallX, 0.12, mallZ);
  mFloor1.receiveShadow = true;
  const mRoof = new THREE.Mesh(track(new THREE.BoxGeometry(mallW + 1.0, 0.65, mallD + 1.0)), mallDarkMat);
  mRoof.position.set(mallX, mallH, mallZ);
  const mallTrim = new THREE.Mesh(track(new THREE.BoxGeometry(mallW + 1.4, 0.4, mallD + 1.4)), neonPinkMat);
  mallTrim.position.set(mallX, mallH + 0.36, mallZ);
  const mallCyanBand = new THREE.Mesh(track(new THREE.BoxGeometry(mallW + 1.3, 0.26, mallD + 1.3)), cyanNeonMat);
  mallCyanBand.position.set(mallX, mallF2Y + 0.2, mallZ);

  // Exterior walls — WIDE OPEN FRONT ENTRANCE at z = mallZ + 12 (x: 334..346!)
  const mBack = new THREE.Mesh(track(new THREE.BoxGeometry(mallW, mallH, 0.45)), concreteMat);
  mBack.position.set(mallX, mallH * 0.5, mallZ - mallD * 0.5 + 0.2);
  const mSideW = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, mallH, mallD)), mallGlassClear);
  mSideW.position.set(mallX - mallW * 0.5 + 0.2, mallH * 0.5, mallZ);
  const mSideE = mSideW.clone();
  mSideE.position.x = mallX + mallW * 0.5 - 0.2;
  const mFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, mallH, 0.45)), mallGlassClear);
  mFrontL.position.set(mallX - 12.5, mallH * 0.5, mallZ + mallD * 0.5 - 0.2);
  const mFrontR = mFrontL.clone();
  mFrontR.position.x = mallX + 12.5;
  const mFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(12.2, 6.8, 0.45)), mallGlassClear);
  mFrontTop.position.set(mallX, 9.0, mallZ + mallD * 0.5 - 0.2);
  const mCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(15.0, 0.38, 3.8)), mallDarkMat);
  mCanopy.position.set(mallX, 5.2, mallZ + mallD * 0.5 + 1.8);

  // Structural perimeter columns
  [-18.6, -6.2, 6.2, 18.6].forEach((ox) => {
    const cf = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, mallH, 0.75)), mallDarkMat);
    cf.position.set(mallX + ox, mallH * 0.5, mallZ + mallD * 0.5 - 0.2);
    const cb = cf.clone();
    cb.position.z = mallZ - mallD * 0.5 + 0.2;
    grp.add(cf, cb);
  });

  const mallSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(15.8, 2.2, 0.4)),
    makeSignMat('ТРЦ «РайON»', 'Троєщина · 2 поверхи · Фудкорт & Бутики', '#0f172a', '#f472b6', '#38bdf8', 0.8),
  );
  mallSign.position.set(mallX, 10.6, mallZ + mallD * 0.5 + 0.35);

  // Ground Floor Central Illuminated Atrium Fountain + Indoor Festive Tree
  const atFount = new THREE.Mesh(track(new THREE.CylinderGeometry(2.8, 3.1, 0.75, 18)), mallFloorMat);
  atFount.position.set(mallX - 2.0, 0.62, mallZ + 1.5);
  const atWater = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.3, 0.16, 18)), cyanNeonMat);
  atWater.position.set(mallX - 2.0, 1.0, mallZ + 1.5);
  const atJet = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.4, 2.4, 8)), cyanNeonMat);
  atJet.position.set(mallX - 2.0, 1.9, mallZ + 1.5);

  // 4 Ground Floor Illuminated Boutiques along West & Back walls
  const boutiqueDefs: Array<[number, number, string, string, THREE.Material]> = [
    [-14.5, -5.0, 'TECH STORE', 'Гаджети & Смартфони', cyanNeonMat],
    [-14.5, 4.0, 'FASHION', 'Зимова Колекція', neonPinkMat],
    [-6.0, -8.5, 'GIFT & BEAUTY', 'Подарунки · Парфуми', neonGoldMat],
    [3.5, -8.5, 'КНИГАРНЯ', 'Книги · Кава · Декор', greenNeonMat],
  ];
  boutiqueDefs.forEach(([ox, oz, title, sub, accentMat]) => {
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 1.15, 2.0)), mats.warmWoodMat);
    counter.position.set(mallX + ox, 0.85, mallZ + oz);
    const backDisplay = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 3.4, 0.45)), mallDarkMat);
    backDisplay.position.set(mallX + ox, 1.95, mallZ + oz - 2.2);
    const bSign = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.4, 0.95, 0.18)),
      makeSignMat(title, sub, '#0f172a', '#ffffff', '#fde047', 0.72),
    );
    bSign.position.set(mallX + ox, 4.05, mallZ + oz - 1.95);
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 0.14, 0.18)), accentMat);
    strip.position.set(mallX + ox, 1.48, mallZ + oz + 0.98);
    grp.add(counter, backDisplay, bSign, strip);
  });

  // 1F Seating & Kiosk near entrance
  [[-6.5, 6.2], [5.5, 6.2]].forEach(([tx, tz]) => {
    const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 0.9, 0.82, 10)), mats.warmWoodMat);
    tbl.position.set(mallX + tx, 0.7, mallZ + tz);
    grp.add(tbl);
  });

  // Wide Smooth Indoor Escalator / Stair Ramp on East side (x: 351..356, z: 428 -> 415, y: 0.3 -> 5.4)
  const escLen = 13.0;
  const escRise = mallF2Y - 0.3;
  const escHyp = Math.hypot(escLen, escRise);
  const escAng = Math.atan2(escRise, escLen);
  const escDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.42, escHyp)), mallDarkMat);
  escDeck.position.set(mallX + 13.5, 0.3 + escRise * 0.5, mallZ - 0.5);
  escDeck.rotation.x = escAng;
  const escRailL = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.95, escHyp)), neonPinkMat);
  escRailL.position.set(mallX + 11.2, 0.9 + escRise * 0.5, mallZ - 0.5);
  escRailL.rotation.x = escAng;
  const escRailR = escRailL.clone();
  escRailR.position.x = mallX + 15.8;

  // 2F Mezzanine Gallery Deck (back & west overlooking atrium, y = 5.4)
  const f2Back = new THREE.Mesh(track(new THREE.BoxGeometry(mallW - 0.8, 0.38, 9.2)), mallFloorMat);
  f2Back.position.set(mallX, mallF2Y, mallZ - 7.1);
  const f2West = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.38, 14.0)), mallFloorMat);
  f2West.position.set(mallX - 15.0, mallF2Y, mallZ + 4.4);
  const f2Rail = new THREE.Mesh(track(new THREE.BoxGeometry(mallW - 9.0, 1.0, 0.16)), mallGlassClear);
  f2Rail.position.set(mallX + 2.0, mallF2Y + 0.68, mallZ - 2.55);

  // 2F Food Court Counters, Tables & Glowing Menus
  [[-10.5, -10.2, 'БУРГЕР XXL', '#ef4444'], [-2.0, -10.2, 'ПІЦА & ПАСТА', '#f59e0b'], [6.5, -10.2, 'КАВ’ЯРНЯ SKY', '#38bdf8']].forEach(([ox, oz, label, col]) => {
    const fcCounter = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.1, 1.8)), mats.warmWoodMat);
    fcCounter.position.set(mallX + (ox as number), mallF2Y + 0.75, mallZ + (oz as number));
    const fcMenu = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.6, 1.15, 0.22)),
      makeSignMat(label as string, '2 поверх · Фудкорт', '#0f172a', '#ffffff', col as string, 0.78),
    );
    fcMenu.position.set(mallX + (ox as number), mallF2Y + 3.4, mallZ + (oz as number) - 1.1);
    grp.add(fcCounter, fcMenu);
  });
  [-11.0, -5.0, 1.0, 7.0].forEach((tx) => {
    const ft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 0.8, 10)), mats.warmWoodMat);
    ft.position.set(mallX + tx, mallF2Y + 0.62, mallZ - 5.4);
    grp.add(ft);
  });
  // Warm ceiling pendant chandeliers lighting the atrium
  [-10, 0, 10].forEach((lx) => {
    const pend = new THREE.Mesh(track(new THREE.SphereGeometry(0.65, 10, 8)), mats.lampBulbMat);
    pend.position.set(mallX + lx, mallH - 1.6, mallZ + 1.0);
    grp.add(pend);
  });

  grp.add(
    mFloor1, mRoof, mallTrim, mallCyanBand, mBack, mSideW, mSideE, mFrontL, mFrontR, mFrontTop, mCanopy,
    mallSign, atFount, atWater, atJet, escDeck, escRailL, escRailR, f2Back, f2West, f2Rail,
  );
  // Colliders ONLY on outer walls (leaving front entrance x: 334..346 wide open!)
  colliders.push(
    { minX: mallX - mallW * 0.5 - 0.3, maxX: mallX - mallW * 0.5 + 0.6, minZ: mallZ - mallD * 0.5, maxZ: mallZ + mallD * 0.5 },
    { minX: mallX + mallW * 0.5 - 0.6, maxX: mallX + mallW * 0.5 + 0.3, minZ: mallZ - mallD * 0.5, maxZ: mallZ + mallD * 0.5 },
    { minX: mallX - mallW * 0.5, maxX: mallX + mallW * 0.5, minZ: mallZ - mallD * 0.5 - 0.3, maxZ: mallZ - mallD * 0.5 + 0.6 },
    { minX: mallX - mallW * 0.5, maxX: mallX - 6.0, minZ: mallZ + mallD * 0.5 - 0.6, maxZ: mallZ + mallD * 0.5 + 0.3 },
    { minX: mallX + 6.0, maxX: mallX + mallW * 0.5, minZ: mallZ + mallD * 0.5 - 0.6, maxZ: mallZ + mallD * 0.5 + 0.3 },
  );
  registerLight(mallX, 6.2, mallZ + 2.0, 0xfef3c7, 3.8, 38, 1.15, 0.4);
  registerLight(mallX, 9.2, mallZ - 6.0, 0x38bdf8, 3.2, 34, 1.2, 1.0);

  const treeX = 340;
  const treeZ = 442;
  const tTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 2.2, 8)), mats.trunkMat);
  tTrunk.position.set(treeX, 1.1, treeZ);
  const tc1 = new THREE.Mesh(track(new THREE.ConeGeometry(4.0, 5.2, 10)), mats.pineGreenMat);
  tc1.position.set(treeX, 4.2, treeZ);
  const tc2 = new THREE.Mesh(track(new THREE.ConeGeometry(2.9, 4.2, 10)), mats.pineGreenMat);
  tc2.position.set(treeX, 7.2, treeZ);
  const tc3 = new THREE.Mesh(track(new THREE.ConeGeometry(1.7, 3.0, 10)), mats.pineGreenMat);
  tc3.position.set(treeX, 9.8, treeZ);
  const tStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.65)), neonGoldMat);
  tStar.position.set(treeX, 11.8, treeZ);
  grp.add(tTrunk, tc1, tc2, tc3, tStar);
  registerLight(treeX, 6.0, treeZ, 0xfef08a, 3.4, 34, 1.2, 0.6);

  shopZones.push({
    x: mallX - 6.0,
    y: 0.3,
    z: mallZ - 5.5,
    radius: 5.5,
    info: {
      shopId: 'troieshchyna_mart',
      title: 'ТРЦ «РайON» · Бутики & Подарунки (1 пов.)',
      cashierName: 'Консультант Оксана',
      items: [
        { id: 'tro_latte', name: 'Гарбузовий лате «Троєщина»', price: 65, hpRestore: 30, kind: 'drink' },
        { id: 'tro_scarf', name: 'Теплий шарф для Насті', price: 240, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
        { id: 'tro_book', name: 'Зимовий арт-альбом Києва', price: 195, hpRestore: 0, kind: 'gift', giftId: 'bear' },
      ],
    },
  });
  shopZones.push({
    x: mallX - 2.0,
    y: mallF2Y,
    z: mallZ - 7.8,
    radius: 5.5,
    info: {
      shopId: 'troieshchyna_foodcourt',
      title: 'ТРЦ «РайON» · Фудкорт & Піца (2 пов.)',
      cashierName: 'Бариста Денис',
      items: [
        { id: 'tro_burger', name: 'Гарячий бургер XXL', price: 110, hpRestore: 48, kind: 'food' },
        { id: 'tro_pizza', name: 'Італійська піца-кватро', price: 125, hpRestore: 54, kind: 'food' },
        { id: 'tro_cocoa', name: 'Гарячий шоколад із маршмелоу', price: 70, hpRestore: 34, kind: 'drink' },
      ],
    },
  });

  for (let lx = 266; lx <= 502; lx += 38) {
    addLamp(lx, 0, 360.5, 26);
    addLamp(lx, 0, 448.5, 26);
    addLamp(lx, 0, 524.5, 26);
  }
  addLamp(400, 0, 408, 22);
  addLamp(432, 0, 408, 22);
  [
    [264, 384, 1.1], [312, 384, 1.2], [358, 434, 1.0], [392, 436, 1.1],
    [454, 412, 1.2], [496, 442, 1.1], [292, 518, 1.25], [356, 518, 1.1],
    [426, 518, 1.2], [492, 518, 1.15], [308, 546, 1.05], [452, 546, 1.2],
  ].forEach(([px, pz, sc]) => addPine(px, 0, pz, sc));

  const carColors = [0x2563eb, 0xdc2626, 0xe2e8f0, 0x047857, 0xf59e0b, 0x475569, 0x7c3aed, 0x0ea5e9];
  const createSimpleCar = (colorHex: number): THREE.Group => {
    const cg = new THREE.Group();
    const bMat = makeMat({ color: colorHex, roughness: 0.34, metalness: 0.38 });
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(1.92, 0.72, 4.15)), bMat);
    body.position.y = 0.62;
    body.castShadow = true;
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.58, 2.05)), bMat);
    cabin.position.set(0, 1.22, -0.18);
    const wind = new THREE.Mesh(track(new THREE.BoxGeometry(1.69, 0.42, 1.65)), mats.clearGlassMat);
    wind.position.set(0, 1.22, -0.14);
    const hlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.16, 0.1)), headLightMat);
    hlL.position.set(-0.62, 0.66, 2.08);
    const hlR = hlL.clone();
    hlR.position.x = 0.62;
    const tlL = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.16, 0.1)), tailLightMat);
    tlL.position.set(-0.62, 0.66, -2.08);
    const tlR = tlL.clone();
    tlR.position.x = 0.62;
    cg.add(body, cabin, wind, hlL, hlR, tlL, tlR);
    [[-0.92, 1.25], [0.92, 1.25], [-0.92, -1.25], [0.92, -1.25]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10)), tireMat);
      w.rotation.z = Math.PI * 0.5;
      w.position.set(wx, 0.34, wz);
      cg.add(w);
    });
    return cg;
  };

  const parkedCoords: Array<[number, number, number]> = [
    [326, 434, 0], [330, 434, 0], [334, 434, 0], [346, 434, 0], [350, 434, 0],
    [284, 382, Math.PI * 0.5], [284, 388, Math.PI * 0.5],
    [384, 446, 0], [388, 446, 0], [440, 446, 0], [444, 446, 0],
    [288, 522, 0], [292, 522, 0], [394, 522, 0], [480, 522, 0], [484, 522, 0],
  ];
  parkedCoords.forEach(([px, pz, rot], i) => {
    const car = createSimpleCar(carColors[i % carColors.length]);
    car.position.set(px, 0.08, pz);
    car.rotation.y = rot;
    grp.add(car);
  });

  interface MovingCar {
    g: THREE.Group;
    ax: number;
    az: number;
    bx: number;
    bz: number;
    speed: number;
    phase: number;
    yFn?: (x: number) => number;
  }
  const bridgeDeckY = (x: number) => {
    if (x <= 34.5 || x >= 249.5) return 0.08;
    if (x < bridgeStartX) return ((x - 34.5) / rampRunW) * deckY + 0.08;
    if (x > bridgeEndX) return ((249.5 - x) / rampRunW) * deckY + 0.08;
    return deckY + 0.08;
  };
  const movingSpecs: Omit<MovingCar, 'g'>[] = [
    { ax: 48, az: 371.6, bx: 492, bz: 371.6, speed: 0.055, phase: 0.0, yFn: bridgeDeckY },
    { ax: 492, az: 364.4, bx: 48, bz: 364.4, speed: 0.062, phase: 0.4, yFn: bridgeDeckY },
    { ax: 256, az: 459.4, bx: 504, bz: 459.4, speed: 0.08, phase: 0.2 },
    { ax: 504, az: 452.6, bx: 256, bz: 452.6, speed: 0.075, phase: 0.7 },
    { ax: 256, az: 535.4, bx: 504, bz: 535.4, speed: 0.07, phase: 0.1 },
    { ax: 504, az: 528.6, bx: 256, bz: 528.6, speed: 0.078, phase: 0.5 },
    { ax: 279.4, az: 344, bx: 279.4, bz: 576, speed: 0.082, phase: 0.3 },
    { ax: 272.6, az: 576, bx: 272.6, bz: 344, speed: 0.068, phase: 0.8 },
    { ax: 471.4, az: 344, bx: 471.4, bz: 576, speed: 0.076, phase: 0.45 },
    { ax: 464.6, az: 576, bx: 464.6, bz: 344, speed: 0.072, phase: 0.9 },
  ];
  const movingCars: MovingCar[] = movingSpecs.map((spec, i) => {
    const g = createSimpleCar(carColors[(i + 2) % carColors.length]);
    grp.add(g);
    return { g, ...spec };
  });

  // 30 Walking Composite NPCs
  const skinMat = makeMat({ color: 0xf1c7a6, roughness: 0.72 });
  const pantsMat = makeMat({ color: 0x1e293b, roughness: 0.86 });
  const coatHexes = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0x0284c7, 0xbe123c, 0x334155];
  const coatMats = coatHexes.map((hex) => makeMat({ color: hex, roughness: 0.78 }));

  interface TroNpc {
    g: THREE.Group;
    ax: number;
    az: number;
    bx: number;
    bz: number;
    speed: number;
    phase: number;
  }
  const npcs: TroNpc[] = [];
  for (let i = 0; i < 30; i++) {
    const g = new THREE.Group();
    const coat = coatMats[i % coatMats.length];
    const legL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.1, 0.72, 6)), pantsMat);
    legL.position.set(-0.14, 0.36, 0);
    const legR = legL.clone();
    legR.position.x = 0.14;
    const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.7, 0.32)), coat);
    torso.position.y = 1.04;
    torso.castShadow = true;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), skinMat);
    head.position.y = 1.62;
    const beanie = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55)), coat);
    beanie.position.y = 1.67;
    g.add(legL, legR, torso, head, beanie);

    let ax = 266;
    let az = 378;
    let bx = 340;
    let bz = 378;
    if (i < 10) {
      const rowZ = i % 2 === 0 ? 447.2 : 464.8;
      ax = 262 + (i % 5) * 42;
      bx = ax + 38;
      az = rowZ;
      bz = rowZ;
    } else if (i < 16) {
      // Shoppers strolling inside ТРЦ «РайON» ground-floor atrium!
      ax = 329 + ((i - 10) % 3) * 8;
      az = 420 + Math.floor((i - 10) / 3) * 6;
      bx = ax + 7;
      bz = az + (i % 2 === 0 ? 3 : -3);
    } else if (i < 20) {
      const ang = ((i - 16) / 4) * Math.PI * 2;
      ax = 340 + Math.cos(ang) * 14;
      az = 442 + Math.sin(ang) * 6;
      bx = 340 + Math.cos(ang + 1.2) * 14;
      bz = 442 + Math.sin(ang + 1.2) * 6;
    } else {
      const colX = 285 + ((i - 20) % 5) * 46;
      ax = colX;
      bx = colX;
      az = 520 + (i % 2) * 20;
      bz = az + 24;
    }
    grp.add(g);
    npcs.push({ g, ax, az, bx, bz, speed: 0.08 + (i % 5) * 0.018, phase: i * 0.77 });
  }

  return {
    update: (_dt, elapsedSec) => {
      for (let i = 0; i < movingCars.length; i++) {
        const mc = movingCars[i];
        const t = (elapsedSec * mc.speed + mc.phase) % 1;
        const cx = mc.ax + (mc.bx - mc.ax) * t;
        const cz = mc.az + (mc.bz - mc.az) * t;
        const cy = mc.yFn ? mc.yFn(cx) : 0.08;
        mc.g.position.set(cx, cy, cz);
        mc.g.rotation.y = Math.atan2(mc.bx - mc.ax, mc.bz - mc.az);
      }
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        const segLen = Math.max(1, Math.hypot(n.bx - n.ax, n.bz - n.az));
        const walkSpeed = 1.2 + (i % 4) * 0.14;
        const cyc = (((elapsedSec * walkSpeed) / segLen + n.phase) % 2 + 2) % 2;
        const wave = cyc <= 1 ? cyc : 2 - cyc;
        const dir = cyc <= 1 ? 1 : -1;
        n.g.position.set(
          n.ax + (n.bx - n.ax) * wave,
          Math.abs(Math.sin(elapsedSec * walkSpeed * 3.6 + n.phase)) * 0.035,
          n.az + (n.bz - n.az) * wave,
        );
        n.g.rotation.y = Math.atan2((n.bx - n.ax) * dir, (n.bz - n.az) * dir);
      }
    },
  };
}
