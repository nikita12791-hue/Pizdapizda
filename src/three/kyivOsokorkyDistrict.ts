import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import type { ActiveShopInfo } from '../types/scene';
import type { KyivTextureLibrary } from './textures';

interface OsokorkyOpts {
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
    pineGreenMat: THREE.Material;
    trunkMat: THREE.Material;
    lampBulbMat: THREE.Material;
  };
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  addLamp: (x: number, y: number, z: number, dist?: number) => void;
  addGazebo: (x: number, y: number, z: number, r?: number) => void;
  makeSignMat: (title: string, sub: string, bg: string, fg: string, accent: string, emissive?: number) => THREE.Material;
}

export interface OsokorkyHandle {
  update: (dt: number, elapsedSec: number) => void;
}

export function buildOsokorkySovietDistrict(opts: OsokorkyOpts): OsokorkyHandle {
  const { grp, colliders, shopZones, disposables, textures, registerLight, mats, addPine, addLamp, addGazebo, makeSignMat } = opts;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const asphaltMat = makeMat({
    map: textures.asphaltClean,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    color: 0xaab7c7,
    roughness: 0.9,
  });
  const neonCyanMat = makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 });
  const neonGoldMat = makeMat({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.3 });
  const warmWinMat = makeMat({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.72, roughness: 0.25 });
  const darkWinMat = makeMat({ color: 0x1e293b, roughness: 0.3, metalness: 0.45 });
  const balconyMat = makeMat({
    map: textures.concretePanel,
    bumpMap: textures.concreteBump,
    bumpScale: 0.04,
    color: 0xc2ccd8,
    roughness: 0.84,
  });
  const roofCapMat = makeMat({
    map: textures.snowGround,
    color: 0xf2f7fc,
    roughness: 0.88,
  });
  const roofTarMat = makeMat({
    map: textures.mallRoofTar,
    color: 0xe2e8f0,
    roughness: 0.92,
  });
  const sportMat = makeMat({
    map: textures.sportTurf,
    color: 0xffffff,
    roughness: 0.86,
  });
  const mallGlassMat = makeMat({
    map: textures.facadeBankGlass,
    color: 0x93c5fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.26,
    roughness: 0.2,
    metalness: 0.5,
  });
  const whiteMat = makeMat({
    map: textures.stuccoWhite,
    color: 0xfafafa,
    roughness: 0.68,
  });
  const redPlayMat = makeMat({ color: 0xdc2626, roughness: 0.5 });
  const yellowPlayMat = makeMat({ color: 0xfacc15, roughness: 0.45 });
  const blueCarMat = makeMat({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.5 });
  const silverCarMat = makeMat({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.6 });
  const cherryCarMat = makeMat({ color: 0x9f1239, roughness: 0.35, metalness: 0.5 });

  // Ground bed covering entire expanded Left Bank Osokorky/Pozniaky (x: 224..448, z: -510..-286)
  const leftGround = new THREE.Mesh(track(new THREE.BoxGeometry(226, 1.0, 226)), mats.snowMat);
  leftGround.position.set(336, -0.5, -398);
  leftGround.receiveShadow = true;
  grp.add(leftGround);

  // Waterfront Embankment Promenade & Main Roads (staggered Y to prevent Z-fighting)
  const prom = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.16, 218)), mats.plazaMat);
  prom.position.set(234, 0.08, -398); // top 0.16
  const mainAve = new THREE.Mesh(track(new THREE.BoxGeometry(212, 0.13, 16)), asphaltMat);
  mainAve.position.set(334, 0.07, -378); // top 0.135
  const northSt = new THREE.Mesh(track(new THREE.BoxGeometry(190, 0.11, 10)), asphaltMat);
  northSt.position.set(345, 0.04, -330); // top 0.095
  const southSt = new THREE.Mesh(track(new THREE.BoxGeometry(190, 0.11, 10)), asphaltMat);
  southSt.position.set(345, 0.04, -432); // top 0.095
  const crossRoad1 = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.12, 200)), asphaltMat);
  crossRoad1.position.set(300, 0.055, -398); // top 0.115
  const crossRoad2 = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.12, 200)), asphaltMat);
  crossRoad2.position.set(370, 0.055, -398); // top 0.115
  grp.add(prom, mainAve, northSt, southSt, crossRoad1, crossRoad2);

  // District Entry Sign
  const osoSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 2.2, 14.5)),
    makeSignMat('ОСОКОРКИ · ПОЗНЯКИ', 'Лівий берег · Житловий масив', '#0f172a', '#ffffff', '#38bdf8', 0.65),
  );
  osoSign.position.set(234, 4.9, -365);
  grp.add(osoSign);

  // =========================================================================
  // EXACTLY 40 SOVIET 5-9 STORY PANEL APARTMENT BLOCKS (InstancedMesh!)
  // =========================================================================
  interface HouseSpec {
    x: number;
    z: number;
    w: number;
    d: number;
    floors: number; // 5..9
    rot: 0 | 1; // 0 = along X, 1 = along Z
    tone: 0 | 1 | 2;
  }

  const houses: HouseSpec[] = [];
  const xBlocks = [268, 286, 318, 336, 352, 386, 404, 422];
  const zRows = [-304, -352, -412, -456, -486]; // 8 * 5 = EXACTLY 40 buildings!

  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < zRows.length; r++) {
    for (let c = 0; c < xBlocks.length; c++) {
      // Leave slight open square for River Mall / Plaza at (268, -412)
      const isMallSpot = r === 2 && c === 0;
      const hx = isMallSpot ? 438 : xBlocks[c];
      const hz = zRows[r];
      const rot: 0 | 1 = (r + c) % 2 === 0 ? 0 : 1;
      const floors = 5 + Math.floor(rand() * 5); // 5, 6, 7, 8, or 9 stories!
      const len = 14.5 + rand() * 3.5;
      const wid = 8.4 + rand() * 1.4;
      const tone = ((r * 3 + c) % 3) as 0 | 1 | 2;
      houses.push({
        x: hx,
        z: hz,
        w: rot === 0 ? len : wid,
        d: rot === 0 ? wid : len,
        floors,
        rot,
        tone,
      });
    }
  }

  const panelMats = [
    makeMat({
      map: textures.sovietPanelBeige,
      bumpMap: textures.sovietPanelBump,
      bumpScale: 0.05,
      color: 0xffffff,
      roughness: 0.88,
    }), // beige panel
    makeMat({
      map: textures.sovietPanelGrey,
      bumpMap: textures.sovietPanelBump,
      bumpScale: 0.05,
      color: 0xffffff,
      roughness: 0.86,
    }), // grey-white khrushchevka tile
    makeMat({
      map: textures.sovietPanelWarm,
      bumpMap: textures.sovietPanelBump,
      bumpScale: 0.05,
      color: 0xffffff,
      roughness: 0.88,
    }), // warm ochre brick-panel
  ];

  // Count per tone & allocate InstancedMeshes
  const dummy = new THREE.Object3D();
  const counts = [0, 0, 0];
  houses.forEach((h) => { counts[h.tone]++; });
  const bodyGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const instBodies = panelMats.map((mat, t) => {
    const im = new THREE.InstancedMesh(bodyGeo, mat, Math.max(1, counts[t]));
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  });
  const bodyIdx = [0, 0, 0];

  const roofInst = new THREE.InstancedMesh(track(new THREE.BoxGeometry(1, 1, 1)), roofCapMat, houses.length);
  const tarInst = new THREE.InstancedMesh(track(new THREE.BoxGeometry(1, 1, 1)), roofTarMat, houses.length);
  const elevBoxInst = new THREE.InstancedMesh(track(new THREE.BoxGeometry(1, 1, 1)), panelMats[1], houses.length);

  // Collect window & balcony matrices
  const warmWinMatrices: THREE.Matrix4[] = [];
  const darkWinMatrices: THREE.Matrix4[] = [];
  const balconyMatrices: THREE.Matrix4[] = [];

  const floorH = 2.85;
  houses.forEach((h, i) => {
    const totalH = h.floors * floorH + 1.2;
    dummy.position.set(h.x, totalH * 0.5, h.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(h.w, totalH, h.d);
    dummy.updateMatrix();
    instBodies[h.tone].setMatrixAt(bodyIdx[h.tone]++, dummy.matrix);

    // Snow-topped roof parapet & dark tar center
    dummy.position.set(h.x, totalH + 0.3, h.z);
    dummy.scale.set(h.w + 0.3, 0.6, h.d + 0.3);
    dummy.updateMatrix();
    roofInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(h.x, totalH + 0.62, h.z);
    dummy.scale.set(h.w - 0.8, 0.14, h.d - 0.8);
    dummy.updateMatrix();
    tarInst.setMatrixAt(i, dummy.matrix);

    // Roof elevator/stairwell penthouse
    dummy.position.set(h.x + (h.rot === 0 ? h.w * 0.2 : 0), totalH + 1.5, h.z + (h.rot === 1 ? h.d * 0.2 : 0));
    dummy.scale.set(2.8, 2.2, 2.8);
    dummy.updateMatrix();
    elevBoxInst.setMatrixAt(i, dummy.matrix);

    // Windows & balconies on both long facades
    const longSpan = h.rot === 0 ? h.w : h.d;
    const cols = Math.max(3, Math.floor(longSpan / 3.2));
    for (let fl = 0; fl < h.floors; fl++) {
      const wy = 2.0 + fl * floorH;
      for (let col = 0; col < cols; col++) {
        const off = -longSpan * 0.5 + 1.8 + (col / Math.max(1, cols - 1)) * (longSpan - 3.6);
        for (const side of [-1, 1]) {
          const m = new THREE.Matrix4();
          if (h.rot === 0) {
            m.compose(
              new THREE.Vector3(h.x + off, wy, h.z + side * (h.d * 0.5 + 0.04)),
              new THREE.Quaternion(),
              new THREE.Vector3(1.15, 1.35, 0.12),
            );
          } else {
            m.compose(
              new THREE.Vector3(h.x + side * (h.w * 0.5 + 0.04), wy, h.z + off),
              new THREE.Quaternion(),
              new THREE.Vector3(0.12, 1.35, 1.15),
            );
          }
          if (rand() < 0.42) warmWinMatrices.push(m);
          else darkWinMatrices.push(m);

          // Balconies on alternating columns (classic Soviet panels)
          if (fl >= 1 && col % 2 === 1 && side === 1) {
            const bm = new THREE.Matrix4();
            if (h.rot === 0) {
              bm.compose(
                new THREE.Vector3(h.x + off, wy - 0.55, h.z + side * (h.d * 0.5 + 0.48)),
                new THREE.Quaternion(),
                new THREE.Vector3(1.9, 1.05, 0.85),
              );
            } else {
              bm.compose(
                new THREE.Vector3(h.x + side * (h.w * 0.5 + 0.48), wy - 0.55, h.z + off),
                new THREE.Quaternion(),
                new THREE.Vector3(0.85, 1.05, 1.9),
              );
            }
            balconyMatrices.push(bm);
          }
        }
      }
    }

    // Building collider
    colliders.push({
      minX: h.x - h.w * 0.5 - 0.2,
      maxX: h.x + h.w * 0.5 + 0.2,
      minZ: h.z - h.d * 0.5 - 0.2,
      maxZ: h.z + h.d * 0.5 + 0.2,
    });
  });

  instBodies.forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    grp.add(im);
  });
  roofInst.instanceMatrix.needsUpdate = true;
  tarInst.instanceMatrix.needsUpdate = true;
  elevBoxInst.instanceMatrix.needsUpdate = true;
  grp.add(roofInst, tarInst, elevBoxInst);

  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));
  if (warmWinMatrices.length > 0) {
    const im = new THREE.InstancedMesh(unitBox, warmWinMat, warmWinMatrices.length);
    warmWinMatrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    grp.add(im);
  }
  if (darkWinMatrices.length > 0) {
    const im = new THREE.InstancedMesh(unitBox, darkWinMat, darkWinMatrices.length);
    darkWinMatrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    grp.add(im);
  }
  if (balconyMatrices.length > 0) {
    const im = new THREE.InstancedMesh(unitBox, balconyMat, balconyMatrices.length);
    balconyMatrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    grp.add(im);
  }

  // =========================================================================
  // DISTRICT INFRASTRUCTURE: RIVER MALL, COURT, PLAYGROUND, TREE & WATERFRONT
  // =========================================================================
  // =========================================================================
  // WALKABLE 2-STORY ТРЦ «РІВЕР МОЛЛ · ОСОКОРКИ» (x: 256..280, z: -422..-402)
  // =========================================================================
  const mx = 268;
  const mz = -412;
  const mallGlassClear = makeMat({
    color: 0xbae6fd,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const marbleMat = makeMat({
    map: textures.mallFloorTile,
    color: 0xf8fafc,
    roughness: 0.32,
    metalness: 0.08,
  });
  const mallAccentMat = makeMat({
    map: textures.roofSlate,
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.5,
  });
  const pinkNeonMat = makeMat({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.35 });
  const greenNeonMat = makeMat({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.3 });
  const cinemaMat = makeMat({
    map: textures.carpetVelvet,
    color: 0xf0c2c2,
    roughness: 0.78,
  });

  // 1F Slab & Roof Slab
  const mFloor1 = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.3, 20)), marbleMat);
  mFloor1.position.set(mx, 0.12, mz);
  const mRoof = new THREE.Mesh(track(new THREE.BoxGeometry(24.8, 0.6, 20.8)), mallAccentMat);
  mRoof.position.set(mx, 10.6, mz);
  const mallTrim = new THREE.Mesh(track(new THREE.BoxGeometry(25.0, 0.42, 21.0)), neonCyanMat);
  mallTrim.position.set(mx, 10.9, mz);

  // Exterior glass walls (leave wide front doorway at +Z, z = -402, x: 264..272!)
  const mWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(24, 10.4, 0.4)), mallAccentMat);
  mWallBack.position.set(mx, 5.2, mz - 9.8);
  const mWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 10.4, 20)), mallGlassClear);
  mWallW.position.set(mx - 11.8, 5.2, mz);
  const mWallE = mWallW.clone();
  mWallE.position.x = mx + 11.8;
  const mFrontL = new THREE.Mesh(track(new THREE.BoxGeometry(8.0, 10.4, 0.4)), mallGlassClear);
  mFrontL.position.set(mx - 8.0, 5.2, mz + 9.8);
  const mFrontR = mFrontL.clone();
  mFrontR.position.x = mx + 8.0;
  const mFrontTop = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 5.8, 0.4)), mallGlassClear);
  mFrontTop.position.set(mx, 7.6, mz + 9.8);

  // Corner steel columns
  [[-11.8, -9.8], [11.8, -9.8], [-11.8, 9.8], [11.8, 9.8], [-4.0, 9.8], [4.0, 9.8]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 10.8, 0.75)), mallAccentMat);
    col.position.set(mx + px, 5.4, mz + pz);
    grp.add(col);
  });
  const mallSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(14.0, 1.8, 0.35)),
    makeSignMat('ТРЦ РІВЕР МОЛЛ', 'Маркет · Аркади · Кінозал · Фудкорт', '#0f172a', '#ffffff', '#38bdf8', 0.78),
  );
  mallSign.position.set(mx, 9.1, mz + 10.2);

  // 1F Central Glowing Atrium Fountain (266, -411)
  const fRim = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.8, 0.72, 16)), marbleMat);
  fRim.position.set(mx - 2.0, 0.56, mz + 1.0);
  const fWater = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 2.1, 0.16, 16)), neonCyanMat);
  fWater.position.set(mx - 2.0, 0.92, mz + 1.0);
  const fJet = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.35, 1.9, 8)), neonCyanMat);
  fJet.position.set(mx - 2.0, 1.65, mz + 1.0);

  // 1F Supermarket Shelves & Checkout Counter (West wall)
  [[-9.5, -3.5, redPlayMat], [-9.5, 0.0, yellowPlayMat], [-9.5, 3.5, greenNeonMat]].forEach(([sx, sz, sMat]) => {
    const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 2.4, 2.8)), sMat as THREE.Material);
    shelf.position.set(mx + (sx as number), 1.4, mz + (sz as number));
    grp.add(shelf);
  });
  const martDesk = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.05, 4.8)), mats.warmWoodMat);
  martDesk.position.set(mx - 6.8, 0.72, mz + 0.5);

  // 1F Fashion Boutique Mannequins (back-west)
  [-5.2, -3.2].forEach((bx, idx) => {
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.6, 0.65, 0.4, 10)), marbleMat);
    plinth.position.set(mx + bx, 0.42, mz - 6.2);
    const man = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.34, 1.55, 8)),
      idx === 0 ? pinkNeonMat : neonCyanMat,
    );
    man.position.set(mx + bx, 1.38, mz - 6.2);
    grp.add(plinth, man);
  });

  // 1F Bakery / Coffee Seating (front-east)
  [[-0.2, 4.8], [3.0, 4.8]].forEach(([tx, tz]) => {
    const tbl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.85, 0.85, 0.8, 10)), mats.warmWoodMat);
    tbl.position.set(mx + tx, 0.62, mz + tz);
    grp.add(tbl);
  });

  // Smooth Indoor Escalator / Staircase Ramp along East Wall (x: 274.2..278.4, z: -408 -> -420.5, y: 0.25 -> 5.2)
  const escLen = 12.5;
  const escRise = 4.95;
  const escSlopeLen = Math.hypot(escLen, escRise);
  const escAng = Math.atan2(escRise, escLen);
  const escBed = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.42, escSlopeLen)), mallAccentMat);
  escBed.position.set(mx + 8.3, 0.25 + escRise * 0.5, mz - 2.25);
  escBed.rotation.x = escAng;
  const escRailL = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.95, escSlopeLen)), neonCyanMat);
  escRailL.position.set(mx + 6.45, 0.85 + escRise * 0.5, mz - 2.25);
  escRailL.rotation.x = escAng;
  const escRailR = escRailL.clone();
  escRailR.position.x = mx + 10.15;

  // 2F Mezzanine Decks overlooking Central Fountain (y = 5.2)
  const f2Back = new THREE.Mesh(track(new THREE.BoxGeometry(23.6, 0.35, 7.2)), marbleMat);
  f2Back.position.set(mx, 5.2, mz - 6.2);
  const f2West = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.35, 13.0)), marbleMat);
  f2West.position.set(mx - 8.8, 5.2, mz + 3.0);
  const f2Rail = new THREE.Mesh(track(new THREE.BoxGeometry(17.8, 0.95, 0.16)), mallGlassClear);
  f2Rail.position.set(mx - 2.8, 5.85, mz - 2.65);

  // 2F Neon Arcade Cabinets & Air Hockey (West Gallery x: 259.2, z: -416..-406)
  [-3.2, -0.4, 2.4].forEach((az, idx) => {
    const cab = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.0, 1.0)), mallAccentMat);
    cab.position.set(mx - 10.4, 6.35, mz + az);
    const scr = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.12, 0.85, 0.82)),
      idx === 0 ? neonCyanMat : idx === 1 ? pinkNeonMat : greenNeonMat,
    );
    scr.position.set(mx - 9.8, 6.55, mz + az);
    grp.add(cab, scr);
  });
  const hockey = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.9, 2.8)), neonCyanMat);
  hockey.position.set(mx - 7.8, 5.82, mz + 5.2);

  // 2F Mini-Cinema Lounge (wide glowing screen + plush red velvet seats!)
  const cineScreen = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 3.0, 0.25)),
    makeSignMat('КІНОЗАЛ ОСОКОРКИ', 'Зимовий вечірній сеанс', '#020617', '#bae6fd', '#38bdf8', 0.9),
  );
  cineScreen.position.set(mx + 1.8, 7.6, mz - 9.3);
  [-1.0, 1.8, 4.4].forEach((sx) => {
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.95, 1.1)), cinemaMat);
    seat.position.set(mx + sx, 5.82, mz - 6.0);
    grp.add(seat);
  });

  // 2F Food Court Counter
  const fcDesk = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 1.05, 1.4)), mats.warmWoodMat);
  fcDesk.position.set(mx - 7.2, 5.9, mz - 8.2);

  grp.add(
    mFloor1, mRoof, mallTrim, mWallBack, mWallW, mWallE, mFrontL, mFrontR, mFrontTop, mallSign,
    fRim, fWater, fJet, martDesk, escBed, escRailL, escRailR,
    f2Back, f2West, f2Rail, hockey, cineScreen, fcDesk,
  );
  // Colliders ONLY on outer walls (leaving front entrance wide open!)
  colliders.push(
    { minX: mx - 12.1, maxX: mx - 11.4, minZ: mz - 10.1, maxZ: mz + 10.1 },
    { minX: mx + 11.4, maxX: mx + 12.1, minZ: mz - 10.1, maxZ: mz + 10.1 },
    { minX: mx - 12.1, maxX: mx + 12.1, minZ: mz - 10.1, maxZ: mz - 9.4 },
    { minX: mx - 12.1, maxX: mx - 4.0, minZ: mz + 9.4, maxZ: mz + 10.1 },
    { minX: mx + 4.0, maxX: mx + 12.1, minZ: mz + 9.4, maxZ: mz + 10.1 },
  );
  registerLight(mx, 4.8, mz, 0x38bdf8, 3.6, 30, 1.2, 0.4);
  registerLight(mx, 8.6, mz - 6.0, 0xfef3c7, 3.2, 26, 1.2, 1.2);

  shopZones.push({
    x: mx - 5.6,
    y: 0,
    z: mz + 0.5,
    radius: 4.8,
    info: {
      shopId: 'osokorky_mart',
      title: 'ТРЦ Рівер Молл · Маркет & Кава',
      cashierName: 'Касир Дмитро',
      items: [
        { id: 'oso_coffee', name: 'Капучино XL на Лівому березі', price: 65, hpRestore: 28, kind: 'drink' },
        { id: 'oso_pizza', name: 'Гаряча піца-слайс', price: 95, hpRestore: 42, kind: 'food' },
        { id: 'oso_bear', name: 'Плюшевий ведмедик для Насті', price: 240, hpRestore: 0, kind: 'gift', giftId: 'bear' },
      ],
    },
  });
  shopZones.push({
    x: mx - 7.2,
    y: 5.2,
    z: mz - 6.6,
    radius: 4.5,
    info: {
      shopId: 'osokorky_foodcourt',
      title: 'Рівер Молл · Фудкорт & Кінобар (2 пов.)',
      cashierName: 'Бариста Аліна',
      items: [
        { id: 'oso_popcorn', name: 'Карамельний попкорн для кіно', price: 85, hpRestore: 34, kind: 'food' },
        { id: 'oso_burger', name: 'Бургер Рівер Молл', price: 145, hpRestore: 52, kind: 'food' },
        { id: 'oso_milkshake', name: 'Полуничний мілкшейк', price: 78, hpRestore: 30, kind: 'drink' },
      ],
    },
  });

  // Neighborhood Festive Christmas Tree & Square at (300, -378) -> off road at (284, -365)
  const treeBase = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.9, 0.5, 12)), mats.graniteMat);
  treeBase.position.set(284, 0.25, -365);
  grp.add(treeBase);
  addPine(284, 0.4, -365, 2.2);
  const star = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.45)), neonGoldMat);
  star.position.set(284, 11.4, -365);
  grp.add(star);
  registerLight(284, 7.5, -365, 0xfacc15, 3.0, 28, 1.3, 1.2);

  // Courtyard Football / Basketball Court at (334, -365)
  const court = new THREE.Mesh(track(new THREE.BoxGeometry(20, 0.14, 12)), sportMat);
  court.position.set(334, 0.08, -364);
  [-9.2, 9.2].forEach((dx) => {
    const goal = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 2.4, 4.2)), whiteMat);
    goal.position.set(334 + dx, 1.25, -364);
    grp.add(goal);
  });
  grp.add(court);

  // Courtyard Playground (Slide & Swings) at (384, -364)
  const slideBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.4, 2.2)), redPlayMat);
  slideBase.position.set(384, 1.2, -364);
  const slideSlope = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.2, 3.6)), yellowPlayMat);
  slideSlope.position.set(384, 1.2, -361.6);
  slideSlope.rotation.x = 0.55;
  const swingBar = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.18, 0.18)), mats.darkIronMat);
  swingBar.position.set(390, 2.8, -364);
  [-1.9, 1.9].forEach((sx) => {
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.9, 6)), mats.darkIronMat);
    leg.position.set(390 + sx, 1.45, -364);
    grp.add(leg);
  });
  grp.add(slideBase, slideSlope, swingBar);

  // Waterfront Promenade Gazebos, Lamps & Parked Courtyard Cars
  addGazebo(234, 0, -340, 3.2);
  addGazebo(234, 0, -456, 3.2);
  [-480, -445, -410, -370, -335, -305].forEach((lz) => {
    addLamp(240, 0, lz, 24);
    addPine(252, 0, lz, 1.05);
  });
  [276, 312, 344, 378, 412].forEach((cx, idx) => {
    const carMat = idx % 3 === 0 ? blueCarMat : idx % 3 === 1 ? silverCarMat : cherryCarMat;
    const carBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.85, 4.1)), carMat);
    carBody.position.set(cx, 0.55, -336);
    const carCab = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 0.65, 2.1)), whiteMat);
    carCab.position.set(cx, 1.2, -336);
    grp.add(carBody, carCab);
  });

  // =========================================================================
  // 24 LIVELY COMPOSITE WALKING & CHATTING NPCs (Zero GC per frame!)
  // =========================================================================
  interface NpcActor {
    group: THREE.Group;
    legL: THREE.Mesh;
    legR: THREE.Mesh;
    armL: THREE.Mesh;
    armR: THREE.Mesh;
    ax: number;
    az: number;
    bx: number;
    bz: number;
    speed: number;
    t: number;
    dir: 1 | -1;
    phase: number;
    chatOnly: boolean;
  }

  const coatPalette = [
    0xdc2626, // crimson parka
    0x0284c7, // sky blue puffer
    0x059669, // emerald coat
    0xd97706, // mustard winter jacket
    0x7c3aed, // plum parka
    0xec4899, // rose winter coat
    0x334155, // charcoal wool coat
    0x0f766e, // teal anorak
  ];
  const scarfPalette = [0xfef08a, 0xf8fafc, 0xfda4af, 0x7dd3fc, 0xfdba74];
  const hatPalette = [0x1e293b, 0x991b1b, 0x065f46, 0x92400e, 0xe2e8f0];
  const skinMat = makeMat({ color: 0xf1c29b, roughness: 0.78 });
  const pantsMat = makeMat({ color: 0x1e293b, roughness: 0.88 });
  const bootMat = makeMat({ color: 0x0f172a, roughness: 0.6 });
  const coatMats = coatPalette.map((c) => makeMat({ color: c, roughness: 0.72 }));
  const scarfMats = scarfPalette.map((c) => makeMat({ color: c, roughness: 0.82 }));
  const hatMats = hatPalette.map((c) => makeMat({ color: c, roughness: 0.85 }));

  const legGeo = track(new THREE.BoxGeometry(0.18, 0.72, 0.2));
  const bootGeo = track(new THREE.BoxGeometry(0.19, 0.14, 0.28));
  const torsoGeo = track(new THREE.BoxGeometry(0.5, 0.76, 0.32));
  const armGeo = track(new THREE.BoxGeometry(0.15, 0.62, 0.17));
  const scarfGeo = track(new THREE.BoxGeometry(0.46, 0.14, 0.38));
  const headGeo = track(new THREE.SphereGeometry(0.21, 10, 8));
  const hatGeo = track(new THREE.CylinderGeometry(0.21, 0.23, 0.18, 8));

  const buildNpc = (coatIdx: number, scarfIdx: number, hatIdx: number) => {
    const g = new THREE.Group();
    const legL = new THREE.Mesh(legGeo, pantsMat);
    legL.position.set(-0.13, 0.44, 0);
    const bootL = new THREE.Mesh(bootGeo, bootMat);
    bootL.position.set(0, -0.34, 0.04);
    legL.add(bootL);
    const legR = legL.clone();
    legR.position.x = 0.13;

    const torso = new THREE.Mesh(torsoGeo, coatMats[coatIdx % coatMats.length]);
    torso.position.y = 1.14;
    const scarf = new THREE.Mesh(scarfGeo, scarfMats[scarfIdx % scarfMats.length]);
    scarf.position.y = 1.54;
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.76;
    const hat = new THREE.Mesh(hatGeo, hatMats[hatIdx % hatMats.length]);
    hat.position.y = 1.92;

    const armL = new THREE.Mesh(armGeo, coatMats[coatIdx % coatMats.length]);
    armL.position.set(-0.34, 1.18, 0);
    const armR = armL.clone();
    armR.position.x = 0.34;

    g.add(legL, legR, torso, scarf, head, hat, armL, armR);
    grp.add(g);
    return { group: g, legL, legR, armL, armR };
  };

  // Curated collision-free pedestrian routes across Osokorky/Pozniaky
  const npcRoutes: Array<[number, number, number, number, number, boolean?]> = [
    // Waterfront Promenade strollers
    [232, -490, 232, -310, 0.015],
    [237, -318, 237, -482, 0.014],
    [243, -460, 243, -345, 0.018],
    [229, -420, 229, -352, 0.016],
    // ТРЦ «Осокорки / Рівер Молл» & Metro Osokorky plaza
    [254, -396, 286, -396, 0.06],
    [258, -400, 279, -400, 0.055],
    [250, -390, 250, -360, 0.055],
    [262, -386, 294, -386, 0.048],
    // Festive Christmas tree square
    [276, -368, 292, -368, 0.08],
    [280, -358, 288, -372, 0.07],
    // Main Avenue sidewalks (north & south sides)
    [260, -371, 410, -371, 0.018],
    [408, -385, 260, -385, 0.016],
    // Football / basketball court & playground
    [320, -356, 348, -356, 0.075],
    [322, -372, 346, -372, 0.065],
    [376, -358, 396, -358, 0.06],
    // Courtyards & Cross Streets between the 40 Soviet blocks
    [300, -492, 300, -312, 0.017],
    [370, -312, 370, -492, 0.015],
    [266, -330, 424, -330, 0.016],
    [422, -432, 278, -432, 0.017],
    [310, -468, 394, -468, 0.025],
    // Standing / chatting neighbors near tree, mall & playground
    [281, -363, 282.5, -363, 0.0, true],
    [282.5, -363, 281, -363, 0.0, true],
    [386.5, -360, 388, -360, 0.0, true],
    [264, -402, 265.5, -402, 0.0, true],
  ];

  const npcs: NpcActor[] = npcRoutes.map(([ax, az, bx, bz, speed, chatOnly], i) => {
    const built = buildNpc(i, i * 2 + 1, i * 3);
    const t0 = (i * 0.37) % 1;
    const x = ax + (bx - ax) * t0;
    const z = az + (bz - az) * t0;
    built.group.position.set(x, 0, z);
    built.group.rotation.y = Math.atan2(bx - ax, bz - az);
    built.group.scale.setScalar(0.92 + (i % 4) * 0.045);
    return {
      ...built,
      ax,
      az,
      bx,
      bz,
      speed,
      t: t0,
      dir: i % 2 === 0 ? 1 : -1,
      phase: i * 1.13,
      chatOnly: Boolean(chatOnly),
    };
  });

  return {
    update: (dt, elapsedSec) => {
      const safeDt = Math.min(dt, 0.05);
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (n.chatOnly) {
          n.group.position.y = Math.sin(elapsedSec * 2.2 + n.phase) * 0.02;
          n.armR.rotation.x = -0.35 + Math.sin(elapsedSec * 3.1 + n.phase) * 0.25;
          n.armL.rotation.x = -0.15 + Math.cos(elapsedSec * 2.5 + n.phase) * 0.15;
          n.group.rotation.y = Math.atan2(n.bx - n.ax, n.bz - n.az) + Math.sin(elapsedSec * 0.8 + n.phase) * 0.18;
          continue;
        }
        n.t += safeDt * n.speed * n.dir;
        if (n.t >= 1) {
          n.t = 1;
          n.dir = -1;
        } else if (n.t <= 0) {
          n.t = 0;
          n.dir = 1;
        }
        const nx = n.ax + (n.bx - n.ax) * n.t;
        const nz = n.az + (n.bz - n.az) * n.t;
        const swing = Math.sin(elapsedSec * 6.5 + n.phase);
        n.group.position.set(nx, Math.abs(swing) * 0.05, nz);
        const dx = (n.bx - n.ax) * n.dir;
        const dz = (n.bz - n.az) * n.dir;
        n.group.rotation.y = Math.atan2(dx, dz);
        n.legL.rotation.x = swing * 0.45;
        n.legR.rotation.x = -swing * 0.45;
        n.armL.rotation.x = -swing * 0.35;
        n.armR.rotation.x = swing * 0.35;
      }
    },
  };
}
