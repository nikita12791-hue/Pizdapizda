import * as THREE from 'three';
import type { BoxCollider } from './worldTerrain';
import type { ActiveShopInfo } from '../types/scene';
import type { KyivTextureLibrary } from './textures';

export interface ExtraPlacesParams {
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
  addBench: (x: number, y: number, z: number, rotY?: number) => void;
  addGazebo: (x: number, y: number, z: number, r?: number) => void;
  makeSignMat: (
    title: string,
    sub: string,
    bg: string,
    fg: string,
    accent: string,
    emissive?: number,
  ) => THREE.Material;
}

export interface ExtraPlacesHandle {
  update: (dt: number, elapsedSec: number) => void;
}

export function buildKyivExtraPlaces(params: ExtraPlacesParams): ExtraPlacesHandle {
  const { grp, colliders, shopZones, disposables, textures, registerLight, mats, addPine, addLamp, addBench, addGazebo, makeSignMat } = params;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const concreteMat = makeMat({
    map: textures.concretePanel,
    bumpMap: textures.concreteBump,
    bumpScale: 0.05,
    color: 0xd8dee6,
    roughness: 0.82,
  });
  const darkConcreteMat = makeMat({
    map: textures.concretePanel,
    bumpMap: textures.concreteBump,
    bumpScale: 0.05,
    color: 0x6b7788,
    roughness: 0.85,
  });
  const whitePaintMat = makeMat({
    map: textures.stuccoWhite,
    color: 0xfafafa,
    roughness: 0.62,
  });
  const redPaintMat = makeMat({ color: 0xdc2626, roughness: 0.5 });
  const yellowHazardMat = makeMat({ color: 0xfacc15, roughness: 0.45 });
  const blueSteelMat = makeMat({
    map: textures.steelTruss,
    color: 0x2f6df0,
    roughness: 0.36,
    metalness: 0.46,
  });
  const darkSteelMat = makeMat({
    map: textures.steelTruss,
    color: 0x334155,
    roughness: 0.48,
    metalness: 0.62,
  });
  const pipeSilverMat = makeMat({
    map: textures.brushedTitanium,
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.68,
  });
  const bronzeMat = makeMat({
    map: textures.brushedTitanium,
    color: 0x916e48,
    roughness: 0.42,
    metalness: 0.58,
  });
  const thatchMat = makeMat({
    map: textures.thatchRoof,
    color: 0xf3dfc0,
    roughness: 0.94,
  });
  const darkWoodMat = makeMat({
    map: textures.darkWoodPlank,
    color: 0xd4b69f,
    roughness: 0.86,
  });
  const copperRoofMat = makeMat({
    map: textures.copperPatina,
    color: 0xdbf5ee,
    roughness: 0.48,
    metalness: 0.42,
  });
  const hedgeMat = makeMat({
    map: textures.tropicalLeaf,
    color: 0x7be0a0,
    roughness: 0.9,
  });
  const sailMat = makeMat({
    map: textures.sailFabric,
    color: 0xffffff,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });
  const waterGlowMat = makeMat({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.12,
  });
  const steamMat = makeMat({
    color: 0xf1f5f9,
    transparent: true,
    opacity: 0.44,
    roughness: 0.95,
    depthWrite: false,
  });
  const fireMat = makeMat({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 2.0 });
  const emberMat = makeMat({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 2.2 });
  const beaconRedMat = makeMat({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 2.5 });
  const beaconWarmMat = makeMat({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 2.6 });
  const neonPinkMat = makeMat({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.5 });
  const neonCyanMat = makeMat({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.5 });
  const neonAmberMat = makeMat({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.4 });
  const glassOrangeryMat = makeMat({
    color: 0xd1fae5,
    emissive: 0xfde68a,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    depthWrite: false,
  });
  const skinMat = makeMat({ color: 0xf1c7a6, roughness: 0.72 });

  // Animated High-Detail Deep-Blue Rippling Water Texture (tight crisp tiling + bump map!)
  const makeWaterTexture = (repeatX: number, repeatY: number) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#0a3d5c');
      grad.addColorStop(0.5, '#0c5c8a');
      grad.addColorStop(1, '#0a3d5c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      // Soft depth variation patches so water never reads flat
      for (let i = 0; i < 42; i++) {
        const px = (i * 97) % 512;
        const py = (i * 151) % 512;
        const r = 24 + (i % 34);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(14, 165, 233, 0.16)' : 'rgba(8, 47, 73, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crisp layered wave crests & specular glints
      for (let i = 0; i < 120; i++) {
        const y = (i * 4.25) % 512;
        const x = (i * 83) % 512;
        ctx.strokeStyle =
          i % 4 === 0
            ? 'rgba(224, 242, 254, 0.55)'
            : i % 2 === 0
              ? 'rgba(125, 211, 252, 0.34)'
              : 'rgba(14, 116, 144, 0.28)';
        ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(x - 32, y);
        ctx.quadraticCurveTo(x, y - 5, x + 32, y);
        ctx.stroke();
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    return tex;
  };
  const seaWaterTex = makeWaterTexture(64, 42);
  const poolWaterTex = makeWaterTexture(4, 4);
  const approachWaterTex = makeWaterTexture(12, 8);
  const seaWaterMat = makeMat({
    map: seaWaterTex,
    bumpMap: seaWaterTex,
    bumpScale: 0.16,
    color: 0xffffff,
    emissive: 0x075985,
    emissiveIntensity: 0.32,
    roughness: 0.18,
    metalness: 0.38,
    side: THREE.DoubleSide,
  });
  const approachWaterMat = makeMat({
    map: approachWaterTex,
    bumpMap: approachWaterTex,
    bumpScale: 0.12,
    color: 0xffffff,
    emissive: 0x075985,
    emissiveIntensity: 0.3,
    roughness: 0.18,
    metalness: 0.38,
    side: THREE.DoubleSide,
  });
  const poolWaterMat = makeMat({
    map: poolWaterTex,
    bumpMap: poolWaterTex,
    bumpScale: 0.1,
    color: 0xffffff,
    emissive: 0x0284c7,
    emissiveIntensity: 0.34,
    roughness: 0.14,
    metalness: 0.36,
    side: THREE.DoubleSide,
  });
  const foamMat = makeMat({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.62,
    roughness: 0.55,
  });

  // High-Contrast Procedural Concrete & Asphalt Yard Texture for TEC-5
  const makeIndustrialYardMat = (repeatX = 6, repeatY = 7) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Dark asphalt base
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 512, 512);
      // Heavy concrete industrial slabs with expansion joints
      for (let y = 0; y < 512; y += 128) {
        for (let x = 0; x < 512; x += 128) {
          const shade = 86 + ((x * 7 + y * 13) % 18);
          ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 18})`;
          ctx.fillRect(x + 4, y + 4, 120, 120);
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 4, y + 4, 120, 120);
        }
      }
      // Diagonal asphalt access strip & crosswalk dashes
      ctx.fillStyle = '#273449';
      ctx.fillRect(0, 210, 512, 92);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.setLineDash([28, 18]);
      ctx.beginPath();
      ctx.moveTo(0, 256);
      ctx.lineTo(512, 256);
      ctx.stroke();
      ctx.setLineDash([]);
      // Manhole utility covers
      ctx.fillStyle = '#475569';
      [
        [96, 96],
        [416, 416],
      ].forEach(([mx, my]) => {
        ctx.beginPath();
        ctx.arc(mx, my, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.stroke();
      });
      // Perimeter yellow hazard stripe
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 8;
      ctx.setLineDash([24, 16]);
      ctx.strokeRect(14, 14, 484, 484);
      ctx.setLineDash([]);
      // Subtle winter frost patches
      ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
      for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        ctx.arc((i * 113) % 512, (i * 167) % 512, 8 + (i % 14), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 4;
    return makeMat({
      color: 0xffffff,
      map: tex,
      bumpMap: tex,
      bumpScale: 0.08,
      roughness: 0.82,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
  };

  const makeLoftBrickMat = (repeatX = 4, repeatY = 1) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#5c2d23';
      ctx.fillRect(0, 0, 512, 256);
      for (let row = 0; row < 16; row++) {
        const y = row * 16;
        const off = (row % 2) * 24;
        for (let x = -24; x < 512; x += 48) {
          const r = 115 + ((x * 3 + row * 11) % 34);
          ctx.fillStyle = `rgb(${r}, ${52 + (row % 16)}, ${42 + ((x + row) % 12)})`;
          ctx.fillRect(x + off + 2, y + 2, 44, 12);
        }
      }
      for (let wx = 44; wx < 500; wx += 128) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx, 54, 62, 120);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.fillRect(wx + 6, 62, 22, 48);
        ctx.fillRect(wx + 34, 118, 22, 48);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.strokeRect(wx, 54, 62, 120);
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return makeMat({ map: tex, roughness: 0.84 });
  };

  const makeFestPlazaMat = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 64) {
          const off = y % 64 === 0 ? 0 : 32;
          const v = 58 + ((x * 5 + y * 9) % 20);
          ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 20})`;
          ctx.fillRect((x + off) % 512 + 2, y + 2, 60, 28);
        }
      }
      ctx.fillStyle = 'rgba(236, 72, 153, 0.16)';
      ctx.fillRect(0, 232, 512, 48);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fillRect(232, 0, 48, 512);
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return makeMat({ color: 0xffffff, map: tex, roughness: 0.84 });
  };

  const makeMuralMat = (bg: string, title: string, sub: string, c1: string, c2: string) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, 256);
      ctx.lineTo(190, 0);
      ctx.lineTo(310, 0);
      ctx.lineTo(140, 256);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(380, 128, 88, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, 488, 232);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 58px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 124);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 26px Inter, sans-serif';
      ctx.fillText(sub, 256, 184);
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    return makeMat({
      map: tex,
      emissive: new THREE.Color(c1),
      emissiveMap: tex,
      emissiveIntensity: 0.36,
      roughness: 0.5,
    });
  };

  const yardMat = makeIndustrialYardMat(6, 7);
  const loftBrickMat = makeLoftBrickMat(4, 1);
  const festPlazaMat = makeFestPlazaMat();

  // Animated steam puffs helper
  interface SteamPuff {
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    riseH: number;
    speed: number;
    phase: number;
    baseScale: number;
  }
  const steamPuffs: SteamPuff[] = [];
  const steamGeo = track(new THREE.SphereGeometry(1, 8, 6));
  const addSteamEmitter = (x: number, y: number, z: number, count: number, riseH: number, baseScale: number) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(steamGeo, steamMat);
      m.position.set(x, y, z);
      grp.add(m);
      steamPuffs.push({
        mesh: m,
        baseX: x,
        baseY: y,
        baseZ: z,
        riseH,
        speed: 0.22 + (i % 3) * 0.05,
        phase: i / count,
        baseScale,
      });
    }
  };

  // Flickering campfire helper
  const fireMeshes: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const addCampfire = (x: number, y: number, z: number, scale = 1.0) => {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const st = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.24 * scale)), darkConcreteMat);
      st.position.set(Math.cos(a) * 0.85 * scale, 0.14 * scale, Math.sin(a) * 0.85 * scale);
      cg.add(st);
    }
    for (let i = 0; i < 3; i++) {
      const lg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1 * scale, 0.12 * scale, 1.3 * scale, 6)), darkWoodMat);
      lg.rotation.z = Math.PI * 0.42;
      lg.rotation.y = (i / 3) * Math.PI;
      lg.position.y = 0.2 * scale;
      cg.add(lg);
    }
    const f1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.45 * scale, 1.35 * scale, 7)), fireMat);
    f1.position.y = 0.65 * scale;
    const f2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.26 * scale, 0.9 * scale, 6)), emberMat);
    f2.position.y = 0.48 * scale;
    cg.add(f1, f2);
    grp.add(cg);
    fireMeshes.push({ mesh: f1, phase: x * 0.17 + z * 0.11 });
    fireMeshes.push({ mesh: f2, phase: x * 0.31 + z * 0.19 });
    registerLight(x, y + 1.4 * scale, z, 0xff8c2b, 3.2, 22, 1.25, x * 0.1);
  };

  // =========================================================================
  // 1. ТЕЦ-5 НА ВИДУБИЧАХ — MOVED SOUTH-EAST (x: 294..382, z: -632..-526)
  //    CRISP CONCRETE/ASPHALT YARD (y=0.22), 2ND CHIMNEY, CONVEYOR, TRUCKS!
  // =========================================================================
  const tecX = 338;
  const tecZ = -580;
  const tecY = 0.22;
  // Wide grounded snow apron surrounding TEC-5 so there is ZERO empty void south of Osokorky!
  const tecApron = new THREE.Mesh(track(new THREE.BoxGeometry(220, 1.0, 180)), mats.snowMat);
  tecApron.position.set(tecX, -0.45, tecZ + 12);
  tecApron.receiveShadow = true;
  grp.add(tecApron);

  const tecGround = new THREE.Mesh(track(new THREE.BoxGeometry(88, 1.0, 106)), yardMat);
  tecGround.position.set(tecX, tecY - 0.5, tecZ); // top strictly y = 0.22
  tecGround.receiveShadow = true;
  grp.add(tecGround);

  // Crisp top-surface textured slab overlay (concrete joints + asphalt drive lanes + yellow markings)
  const tecTopOverlay = new THREE.Mesh(track(new THREE.PlaneGeometry(87.6, 105.6)), yardMat);
  tecTopOverlay.rotation.x = -Math.PI * 0.5;
  tecTopOverlay.position.set(tecX, tecY + 0.015, tecZ);
  tecTopOverlay.receiveShadow = true;
  grp.add(tecTopOverlay);

  // Painted industrial cross-yard asphalt road & safety crosswalk inside TEC-5
  const tecInRoadX = new THREE.Mesh(track(new THREE.BoxGeometry(82, 0.05, 8.5)), darkConcreteMat);
  tecInRoadX.position.set(tecX, tecY + 0.025, tecZ + 36);
  const tecInRoadZ = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 0.05, 62)), darkConcreteMat);
  tecInRoadZ.position.set(tecX - 4, tecY + 0.025, tecZ + 18);
  const tecInLine = new THREE.Mesh(track(new THREE.BoxGeometry(80, 0.06, 0.28)), yellowHazardMat);
  tecInLine.position.set(tecX, tecY + 0.032, tecZ + 36);
  grp.add(tecInRoadX, tecInRoadZ, tecInLine);
  for (let zi = -3; zi <= 3; zi++) {
    const zebra = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.06, 2.8)), whitePaintMat);
    zebra.position.set(tecX - 4 + zi * 1.15, tecY + 0.035, tecZ + 45.5);
    grp.add(zebra);
  }

  // Connecting paved avenue straight north from ТЕЦ-5 gate to Osokorky south perimeter (z=-510)
  const tecRoad = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.28, 34)), darkConcreteMat);
  tecRoad.position.set(tecX - 4, 0.12, tecZ + 62);
  tecRoad.receiveShadow = true;
  const tecRoadLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.04, 32)), yellowHazardMat);
  tecRoadLine.position.set(tecX - 4, 0.27, tecZ + 62);
  grp.add(tecRoad, tecRoadLine);

  // Perimeter security fence + entry gatehouse + boom barrier
  [-51.5, 51.5].forEach((oz) => {
    if (oz < 0) {
      const fw = new THREE.Mesh(track(new THREE.BoxGeometry(86, 2.4, 0.5)), darkConcreteMat);
      fw.position.set(tecX, tecY + 1.2, tecZ + oz);
      grp.add(fw);
    } else {
      const fL = new THREE.Mesh(track(new THREE.BoxGeometry(28, 2.4, 0.5)), darkConcreteMat);
      fL.position.set(tecX - 29, tecY + 1.2, tecZ + oz);
      const fR = new THREE.Mesh(track(new THREE.BoxGeometry(34, 2.4, 0.5)), darkConcreteMat);
      fR.position.set(tecX + 26, tecY + 1.2, tecZ + oz);
      grp.add(fL, fR);
    }
  });
  [-42.5, 42.5].forEach((ox) => {
    const fs = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 2.4, 104)), darkConcreteMat);
    fs.position.set(tecX + ox, tecY + 1.2, tecZ);
    grp.add(fs);
  });
  const gateHouse = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 3.8, 5.4)), concreteMat);
  gateHouse.position.set(tecX - 13, tecY + 1.9, tecZ + 48.5);
  const boomPole = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 0.22, 0.22)), yellowHazardMat);
  boomPole.position.set(tecX - 4.5, tecY + 1.25, tecZ + 49.0);
  grp.add(gateHouse, boomPole);

  // Multi-bay Turbine & Boiler Hall with blue clerestory windows
  const hallMain = new THREE.Mesh(track(new THREE.BoxGeometry(42, 19, 25)), concreteMat);
  hallMain.position.set(tecX - 9, tecY + 9.5, tecZ - 18);
  hallMain.castShadow = true;
  hallMain.receiveShadow = true;
  const hallClerestory = new THREE.Mesh(track(new THREE.BoxGeometry(38, 4.6, 25.4)), blueSteelMat);
  hallClerestory.position.set(tecX - 9, tecY + 15.6, tecZ - 18);
  const hallLowerWin = new THREE.Mesh(track(new THREE.BoxGeometry(38, 5.0, 25.3)), mats.warmGlassMat);
  hallLowerWin.position.set(tecX - 9, tecY + 7.6, tecZ - 18);
  const hallRoofBox = new THREE.Mesh(track(new THREE.BoxGeometry(30, 3.6, 10)), darkSteelMat);
  hallRoofBox.position.set(tecX - 9, tecY + 20.8, tecZ - 18);
  grp.add(hallMain, hallClerestory, hallLowerWin, hallRoofBox);
  colliders.push({ minX: tecX - 30.2, maxX: tecX + 12.2, minZ: tecZ - 30.7, maxZ: tecZ - 5.3 });

  // Inclined Fuel/Ash Conveyor Gantry linking boiler hall to west silos
  const convBridge = new THREE.Mesh(track(new THREE.BoxGeometry(20, 2.2, 3.2)), darkSteelMat);
  convBridge.position.set(tecX - 28, tecY + 10.5, tecZ - 4);
  convBridge.rotation.z = 0.42;
  const convLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 11.2, 6)), pipeSilverMat);
  convLeg.position.set(tecX - 27, tecY + 5.6, tecZ - 4);
  grp.add(convBridge, convLeg);

  // Overhead steel catwalk bridge from hall -> cooling towers
  const catwalk = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.45, 28)), yellowHazardMat);
  catwalk.position.set(tecX - 2, tecY + 11.4, tecZ + 5);
  grp.add(catwalk);

  // External silver insulated steam pipe racks + 3 glowing steam valve stations
  [
    [tecX + 16, tecY + 6.2, tecZ - 18, 13, 1.2, 1.2],
    [tecX - 14, tecY + 5.4, tecZ + 2, 1.1, 1.1, 18],
    [tecX + 10, tecY + 5.4, tecZ + 2, 1.1, 1.1, 18],
  ].forEach(([px, py, pz, sx, sy, sz]) => {
    const pipe = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), pipeSilverMat);
    pipe.position.set(px, py, pz);
    grp.add(pipe);
  });
  [
    [tecX - 14, tecY + 6.1, tecZ - 1],
    [tecX + 10, tecY + 6.1, tecZ - 1],
    [tecX + 16, tecY + 6.9, tecZ - 18],
  ].forEach(([vx, vy, vz]) => {
    const valve = new THREE.Mesh(track(new THREE.SphereGeometry(0.65, 8, 6)), redPaintMat);
    valve.position.set(vx, vy, vz);
    grp.add(valve);
    addSteamEmitter(vx, vy + 0.5, vz, 3, 6.0, 0.85);
  });

  // Main 74m Striped Chimney + 2nd Backup 48m Striped Chimney!
  const chimX = tecX + 25;
  const chimZ = tecZ - 22;
  const chimBase = new THREE.Mesh(track(new THREE.CylinderGeometry(4.5, 5.2, 4.0, 16)), darkConcreteMat);
  chimBase.position.set(chimX, tecY + 2.0, chimZ);
  grp.add(chimBase);
  for (let s = 0; s < 8; s++) {
    const rBot = 3.9 - s * 0.27;
    const rTop = 3.9 - (s + 1) * 0.27;
    const seg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(rTop, rBot, 8.75, 18)),
      s % 2 === 0 ? whitePaintMat : redPaintMat,
    );
    seg.position.set(chimX, tecY + 4.0 + s * 8.75 + 4.375, chimZ);
    seg.castShadow = true;
    grp.add(seg);
  }
  const chimBeacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.75, 10, 8)), beaconRedMat);
  chimBeacon.position.set(chimX, tecY + 74.8, chimZ);
  grp.add(chimBeacon);
  registerLight(chimX, tecY + 75.5, chimZ, 0xef4444, 4.8, 90, 1.05, 0);
  addSteamEmitter(chimX, tecY + 75.2, chimZ, 8, 28.0, 3.0);
  colliders.push({ minX: chimX - 4.8, maxX: chimX + 4.8, minZ: chimZ - 4.8, maxZ: chimZ + 4.8 });

  // 2nd backup chimney (48 m)
  const chim2X = tecX + 27;
  const chim2Z = tecZ - 4;
  for (let s = 0; s < 6; s++) {
    const rBot = 2.6 - s * 0.2;
    const rTop = 2.6 - (s + 1) * 0.2;
    const seg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(rTop, rBot, 7.8, 16)),
      s % 2 === 0 ? whitePaintMat : redPaintMat,
    );
    seg.position.set(chim2X, tecY + s * 7.8 + 3.9, chim2Z);
    grp.add(seg);
  }
  addSteamEmitter(chim2X, tecY + 47.0, chim2Z, 5, 18.0, 2.0);
  colliders.push({ minX: chim2X - 2.9, maxX: chim2X + 2.9, minZ: chim2Z - 2.9, maxZ: chim2Z + 2.9 });

  // Twin Detailed Hyperbolic Cooling Towers with glowing basins & steam
  const coolingPts = [
    new THREE.Vector2(9.2, 0),
    new THREE.Vector2(7.4, 9),
    new THREE.Vector2(5.4, 19),
    new THREE.Vector2(5.1, 27),
    new THREE.Vector2(5.9, 32),
  ];
  const coolingGeo = track(new THREE.LatheGeometry(coolingPts, 24));
  [
    [tecX - 16, tecZ + 20],
    [tecX + 12, tecZ + 20],
  ].forEach(([tx, tz]) => {
    const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(10.6, 10.9, 1.5, 24)), darkConcreteMat);
    basin.position.set(tx, tecY + 0.75, tz);
    const pool = new THREE.Mesh(track(new THREE.CylinderGeometry(9.9, 9.9, 0.25, 24)), waterGlowMat);
    pool.position.set(tx, tecY + 1.48, tz);
    const tower = new THREE.Mesh(coolingGeo, concreteMat);
    tower.position.set(tx, tecY + 1.4, tz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    const band = new THREE.Mesh(track(new THREE.CylinderGeometry(5.95, 5.5, 2.8, 24, 1, true)), redPaintMat);
    band.position.set(tx, tecY + 30.8, tz);
    grp.add(basin, pool, tower, band);
    addSteamEmitter(tx, tecY + 34.0, tz, 6, 22.0, 4.6);
    colliders.push({ minX: tx - 9.8, maxX: tx + 9.8, minZ: tz - 9.8, maxZ: tz + 9.8 });
  });

  // High-Voltage Switchyard, Control Building & Overhead Cables
  const subBldg = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 5.6, 8.2)), darkConcreteMat);
  subBldg.position.set(tecX - 28, tecY + 2.8, tecZ + 38);
  const subSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.2, 1.5, 0.28)),
    makeSignMat('ДИСПЕТЧЕРСЬКА 330 кВ', 'Мережа: СТАБІЛЬНО', '#0f172a', '#38bdf8', '#22c55e', 0.8),
  );
  subSign.position.set(tecX - 28, tecY + 4.2, tecZ + 42.2);
  grp.add(subBldg, subSign);
  colliders.push({ minX: tecX - 33.4, maxX: tecX - 22.6, minZ: tecZ + 33.8, maxZ: tecZ + 42.2 });

  const pylonPts: THREE.Vector3[] = [];
  for (let i = 0; i < 4; i++) {
    const px = tecX + 32;
    const pz = tecZ + 8 + i * 10;
    const pylon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.8, 17, 4)), darkSteelMat);
    pylon.position.set(px, tecY + 8.5, pz);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 0.28, 0.28)), yellowHazardMat);
    arm.position.set(px, tecY + 15.2, pz);
    grp.add(pylon, arm);
    pylonPts.push(new THREE.Vector3(px, tecY + 15.0, pz));
    const tr = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 2.8, 2.4)), blueSteelMat);
    tr.position.set(px - 6.5, tecY + 1.45, pz);
    grp.add(tr);
  }
  const cableDarkMat = mats.darkIronMat ?? darkSteelMat;
  for (let i = 0; i < pylonPts.length - 1; i++) {
    const a = pylonPts[i];
    const b = pylonPts[i + 1];
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -1.6, 0));
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    const wire = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 12, 0.08, 4, false)), cableDarkMat);
    grp.add(wire);
  }

  // Fuel reservoirs
  [
    [tecX - 32, tecZ - 4],
    [tecX - 32, tecZ + 9],
  ].forEach(([fx, fz]) => {
    const tank = new THREE.Mesh(track(new THREE.CylinderGeometry(4.2, 4.2, 7.2, 16)), whitePaintMat);
    tank.position.set(fx, tecY + 3.6, fz);
    const stripe = new THREE.Mesh(track(new THREE.CylinderGeometry(4.25, 4.25, 0.9, 16)), redPaintMat);
    stripe.position.set(fx, tecY + 5.2, fz);
    grp.add(tank, stripe);
  });

  // 2 Parked Yellow Utility Trucks inside yard
  const tireMat = makeMat({ color: 0x0f172a, roughness: 0.88 });
  [
    [tecX + 6, tecZ + 40, Math.PI * 0.5],
    [tecX + 18, tecZ + 40, Math.PI * 0.48],
  ].forEach(([ux, uz, rot]) => {
    const ug = new THREE.Group();
    ug.position.set(ux, tecY, uz);
    ug.rotation.y = rot;
    const cab = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 2.2, 2.2)), yellowHazardMat);
    cab.position.set(0, 1.5, 1.6);
    const bed = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 2.0, 4.2)), blueSteelMat);
    bed.position.set(0, 1.4, -1.6);
    [-1.1, 1.1].forEach((wx) => {
      [-2.2, 1.4].forEach((wz) => {
        const w = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10)), tireMat);
        w.rotation.z = Math.PI * 0.5;
        w.position.set(wx, 0.42, wz);
        ug.add(w);
      });
    });
    ug.add(cab, bed);
    grp.add(ug);
  });

  const tecSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(15.0, 2.3, 0.35)),
    makeSignMat('КИЇВСЬКА ТЕЦ-5', 'Видубичі · Енергетичний гігант', '#0f172a', '#fde68a', '#ef4444', 0.65),
  );
  tecSign.position.set(tecX - 4, tecY + 5.2, tecZ + 49.0);
  grp.add(tecSign);
  addLamp(tecX - 18, tecY, tecZ + 44, 30);
  addLamp(tecX + 18, tecY, tecZ + 44, 30);
  addLamp(tecX - 2, tecY, tecZ + 4, 30);

  // Continuous textured ground corridor filling the gap between Botanical Garden (x=204) & TEC-5 (x=296)
  const botTecSnow = new THREE.Mesh(track(new THREE.BoxGeometry(126, 1.0, 196)), mats.snowMat);
  botTecSnow.position.set(248, -0.52, -552); // top y = -0.02, clears Osokorky crossRoad1
  botTecSnow.receiveShadow = true;
  const botTecRoad = new THREE.Mesh(track(new THREE.BoxGeometry(102, 0.24, 12.5)), darkConcreteMat);
  botTecRoad.position.set(248, 0.1, -544);
  botTecRoad.receiveShadow = true;
  const botTecLine = new THREE.Mesh(track(new THREE.BoxGeometry(96, 0.04, 0.3)), yellowHazardMat);
  botTecLine.position.set(248, 0.24, -544);
  const botTecWalk = new THREE.Mesh(track(new THREE.BoxGeometry(102, 0.16, 4.4)), mats.plazaMat);
  botTecWalk.position.set(248, 0.08, -534.8);
  botTecWalk.receiveShadow = true;
  const botTecSouthWalk = new THREE.Mesh(track(new THREE.BoxGeometry(102, 0.16, 4.4)), mats.plazaMat);
  botTecSouthWalk.position.set(248, 0.08, -553.2);
  botTecSouthWalk.receiveShadow = true;
  grp.add(botTecSnow, botTecRoad, botTecLine, botTecWalk, botTecSouthWalk);

  // Promenade avenue trees, lamps, benches & signboard linking Botanical Garden <-> TEC-5
  for (let cx = 204; cx <= 290; cx += 18) {
    addLamp(cx, 0.12, -534.2, 26);
    addPine(cx + 4, 0.02, -523, 1.15);
    addPine(cx + 6, 0.02, -565, 1.2);
  }
  const botTecSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.0, 1.5, 0.3)),
    makeSignMat('ТЕЦ-5 ↔ БОТАНІЧНИЙ САД', 'Набережна · Оглядовий сквер · Ставок', '#0f172a', '#e0f2fe', '#38bdf8', 0.65),
  );
  botTecSign.position.set(252, 3.6, -531);
  grp.add(botTecSign);

  // Warm Thermal Cooling Pond with granite rim, glowing water, wooden viewing pier & animated steam!
  const pondX = 258;
  const pondZ = -584;
  const pondRim = new THREE.Mesh(track(new THREE.BoxGeometry(46, 0.45, 34)), mats.graniteMat);
  pondRim.position.set(pondX, 0.14, pondZ);
  const pondWater = new THREE.Mesh(track(new THREE.BoxGeometry(42, 0.25, 30)), waterGlowMat);
  pondWater.position.set(pondX, 0.28, pondZ);
  const pondPier = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.32, 6.2)), mats.warmWoodMat);
  pondPier.position.set(pondX - 6, 0.44, pondZ + 17.5);
  grp.add(pondRim, pondWater, pondPier);
  addSteamEmitter(pondX - 8, 1.0, pondZ - 2, 4, 9.0, 3.4);
  addSteamEmitter(pondX + 10, 1.0, pondZ + 4, 4, 8.0, 3.2);
  addBench(pondX - 10, 0.6, pondZ + 19.2, 0);
  addBench(pondX - 2, 0.6, pondZ + 19.2, 0);
  registerLight(pondX, 2.5, pondZ, 0x38bdf8, 3.2, 36, 1.15, 0.3);

  // Twin Spherical Gas/Heat Storage Domes (futuristic landmark silhouettes west of TEC-5)
  [[278, -616, 6.2], [292, -624, 5.2]].forEach(([gx, gz, r]) => {
    const sphere = new THREE.Mesh(track(new THREE.SphereGeometry(r, 18, 14)), whitePaintMat);
    sphere.position.set(gx, r + 1.4, gz);
    sphere.castShadow = true;
    const eqBand = new THREE.Mesh(track(new THREE.TorusGeometry(r + 0.08, 0.26, 8, 24)), redPaintMat);
    eqBand.rotation.x = Math.PI * 0.5;
    eqBand.position.set(gx, r + 1.4, gz);
    const legRing = new THREE.Mesh(track(new THREE.CylinderGeometry(r * 0.72, r * 0.85, 2.2, 10)), darkSteelMat);
    legRing.position.set(gx, 1.1, gz);
    grp.add(sphere, eqBand, legRing);
    colliders.push({ minX: gx - r, maxX: gx + r, minZ: gz - r, maxZ: gz + r });
  });

  // Glowing Energy Transformer Showcase + Observation Coffee Kiosk ("Енерго-Кафе")
  const kioskX = 248;
  const kioskZ = -522;
  const kioskBox = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 3.8, 5.4)), concreteMat);
  kioskBox.position.set(kioskX, 1.9, kioskZ);
  const kioskWin = new THREE.Mesh(track(new THREE.BoxGeometry(6.0, 2.1, 5.6)), mats.warmGlassMat);
  kioskWin.position.set(kioskX, 2.0, kioskZ);
  const kioskRoof = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.45, 6.6)), yellowHazardMat);
  kioskRoof.position.set(kioskX, 4.0, kioskZ);
  const kioskSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.0, 1.1, 0.25)),
    makeSignMat('ЕНЕРГО-КАФЕ «ТЕЦ-5»', 'Гаряча кава · Вид на градирні', '#0f172a', '#fef08a', '#f97316', 0.65),
  );
  kioskSign.position.set(kioskX, 4.85, kioskZ - 2.9);
  grp.add(kioskBox, kioskWin, kioskRoof, kioskSign);
  registerLight(kioskX, 3.2, kioskZ - 3.5, 0xfde68a, 3.0, 24, 1.2, 0.2);
  shopZones.push({
    x: kioskX,
    y: 0.1,
    z: kioskZ - 4.2,
    radius: 5.0,
    info: {
      shopId: 'tec5_cafe',
      title: 'Енерго-Кафе біля ТЕЦ-5',
      cashierName: 'Бариста Ігор',
      items: [
        { id: 'tec_espresso', name: 'Подвійний «Турбо-еспресо»', price: 75, hpRestore: 40, kind: 'drink' },
        { id: 'tec_panini', name: 'Гарячий паніні «Видубицький»', price: 115, hpRestore: 48, kind: 'food' },
      ],
    },
  });
  // Glowing blue insulator yard beside kiosk road
  for (let i = 0; i < 3; i++) {
    const ins = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.65, 4.2, 8)), blueSteelMat);
    ins.position.set(282 + i * 3.8, 2.1, -568);
    const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 8, 6)), waterGlowMat);
    cap.position.set(282 + i * 3.8, 4.35, -568);
    grp.add(ins, cap);
  }


  // =========================================================================
  // 1B. ЖК «ВИДУБИЦЬКИЙ КВАРТАЛ» BESIDE ТЕЦ-5 (x: 392..476, z: -626..-520)
  //     6 modern residential towers, courtyard, fountain, playground & 16 NPCs!
  // =========================================================================
  const jkX = 434;
  const jkZ = -573;
  const jkY = 0.22;
  const jkSnowPad = new THREE.Mesh(track(new THREE.BoxGeometry(102, 1.0, 128)), mats.snowMat);
  jkSnowPad.position.set(jkX, -0.45, jkZ);
  jkSnowPad.receiveShadow = true;
  const jkPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(84, 0.22, 104)), mats.plazaMat);
  jkPlaza.position.set(jkX, jkY - 0.11, jkZ);
  jkPlaza.receiveShadow = true;
  // Connecting avenue between ТЕЦ-5 gate road and ЖК «Видубицький»
  const jkLinkRoad = new THREE.Mesh(track(new THREE.BoxGeometry(58, 0.26, 10.0)), darkConcreteMat);
  jkLinkRoad.position.set(366, 0.11, -540);
  jkLinkRoad.receiveShadow = true;
  const jkLinkLine = new THREE.Mesh(track(new THREE.BoxGeometry(54, 0.04, 0.28)), yellowHazardMat);
  jkLinkLine.position.set(366, 0.25, -540);
  grp.add(jkSnowPad, jkPlaza, jkLinkRoad, jkLinkLine);

  const makeJkFacadeMat = (baseHex: string, accentHex: string, litHex: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx2 = c.getContext('2d');
    if (ctx2) {
      ctx2.fillStyle = baseHex;
      ctx2.fillRect(0, 0, 256, 512);
      ctx2.fillStyle = accentHex;
      ctx2.fillRect(0, 0, 256, 36);
      ctx2.fillRect(0, 468, 256, 44);
      for (let r = 0; r < 10; r++) {
        for (let col = 0; col < 4; col++) {
          const lit = ((r * 7 + col * 11 + baseHex.charCodeAt(2)) % 5) < 3;
          ctx2.fillStyle = lit ? litHex : '#1e293b';
          const wx = 18 + col * 58;
          const wy = 48 + r * 42;
          ctx2.fillRect(wx, wy, 36, 26);
          ctx2.strokeStyle = '#334155';
          ctx2.lineWidth = 2;
          ctx2.strokeRect(wx, wy, 36, 26);
          if (col % 2 === 1) {
            ctx2.fillStyle = accentHex;
            ctx2.fillRect(wx - 4, wy + 22, 44, 6);
          }
        }
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return makeMat({
      map: tex,
      emissive: new THREE.Color(litHex),
      emissiveMap: tex,
      emissiveIntensity: 0.28,
      roughness: 0.62,
    });
  };
  const jkPalettes: Array<[string, string, string]> = [
    ['#e5dccb', '#b45309', '#fde68a'],
    ['#dbe4ee', '#0284c7', '#bae6fd'],
    ['#e7d3c6', '#9a3412', '#fed7aa'],
    ['#d5e2dc', '#0f766e', '#fef08a'],
    ['#d4d8e0', '#475569', '#fde68a'],
    ['#efe3d0', '#ca8a04', '#fef3c7'],
  ];
  const jkSpecs: Array<[number, number, number, number, number]> = [
    [408, -606, 16, 11, 26],
    [434, -608, 18, 11, 32],
    [460, -606, 16, 11, 24],
    [462, -572, 12, 20, 28],
    [460, -536, 16, 11, 22],
    [408, -536, 16, 11, 25],
  ];
  jkSpecs.forEach(([bx, bz, bw, bd, bh], bi) => {
    const fMat = makeJkFacadeMat(...jkPalettes[bi % jkPalettes.length]);
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(bw, bh, bd)), fMat);
    body.position.set(bx, jkY + bh * 0.5, bz);
    body.castShadow = true;
    body.receiveShadow = true;
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(bw + 0.6, 0.55, bd + 0.6)), darkConcreteMat);
    roof.position.set(bx, jkY + bh + 0.25, bz);
    const canopy = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.25, 2.8)), blueSteelMat);
    canopy.position.set(bx, jkY + 3.4, bz + (bz < -570 ? bd * 0.5 + 1.2 : -bd * 0.5 - 1.2));
    grp.add(body, roof, canopy);
    colliders.push({
      minX: bx - bw * 0.5 - 0.2,
      maxX: bx + bw * 0.5 + 0.2,
      minZ: bz - bd * 0.5 - 0.2,
      maxZ: bz + bd * 0.5 + 0.2,
    });
  });

  // Entrance Arch «ЖК ВИДУБИЦЬКИЙ»
  const jkSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.45, 2.2, 13.0)),
    makeSignMat('ЖК «ВИДУБИЦЬКИЙ»', 'Сучасний квартал · Парк · Кафе', '#0f172a', '#fde68a', '#38bdf8', 0.7),
  );
  jkSign.position.set(393, jkY + 5.6, -540);
  [-6.4, 6.4].forEach((oz) => {
    const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 5.6, 0.55)), darkSteelMat);
    p.position.set(393, jkY + 2.8, -540 + oz);
    grp.add(p);
  });
  grp.add(jkSign);

  // Landscaped Central Courtyard: Fountain, Gazebo, Playground, Benches & Cars
  const jkFount = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.8, 0.85, 16)), mats.graniteMat);
  jkFount.position.set(430, jkY + 0.42, -572);
  const jkFountW = new THREE.Mesh(track(new THREE.CylinderGeometry(2.9, 2.9, 0.16, 16)), waterGlowMat);
  jkFountW.position.set(430, jkY + 0.88, -572);
  grp.add(jkFount, jkFountW);
  registerLight(430, jkY + 2.2, -572, 0x38bdf8, 2.8, 24, 1.2, 0.5);
  addGazebo(434, jkY, -554, 3.4);
  // Playground (slide + swing bar)
  const jkSlide = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 2.2, 2.0)), redPaintMat);
  jkSlide.position.set(416, jkY + 1.1, -578);
  const jkChute = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.18, 3.4)), yellowHazardMat);
  jkChute.position.set(416, jkY + 1.1, -575.6);
  jkChute.rotation.x = 0.55;
  const jkSwing = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.18, 0.18)), darkSteelMat);
  jkSwing.position.set(416, jkY + 2.7, -566);
  [-1.8, 1.8].forEach((ox) => {
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 6)), darkSteelMat);
    leg.position.set(416 + ox, jkY + 1.35, -566);
    grp.add(leg);
  });
  grp.add(jkSlide, jkChute, jkSwing);
  addBench(424, jkY, -572, Math.PI * 0.5);
  addBench(436, jkY, -572, Math.PI * 0.5);
  addBench(430, jkY, -580, 0);
  addLamp(412, jkY, -552, 24);
  addLamp(444, jkY, -552, 24);
  addLamp(412, jkY, -592, 24);
  addLamp(444, jkY, -592, 24);
  [[399, -586, 1.1], [399, -558, 1.15], [448, -592, 1.1], [448, -550, 1.05], [420, -594, 1.2], [430, -526, 1.15]].forEach(([px, pz, sc]) => addPine(px, jkY, pz, sc));

  // 6 Parked Resident Cars along ЖК driveway
  const jkCarColors = [0x2563eb, 0xe2e8f0, 0xdc2626, 0x0f766e, 0xf59e0b, 0x475569];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const cm = makeMat({ color: jkCarColors[i], roughness: 0.36, metalness: 0.4 });
    const cb = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.72, 4.1)), cm);
    cb.position.y = 0.6;
    const cc = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.55, 2.0)), mats.warmGlassMat);
    cc.position.set(0, 1.18, -0.1);
    cg.add(cb, cc);
    cg.position.set(420 + (i % 3) * 4.5, jkY, i < 3 ? -528 : -618);
    grp.add(cg);
  }

  // 16 Walking Animated ЖК Residents (NPCs)
  const jkNpcMats = [redPaintMat, blueSteelMat, copperRoofMat, neonAmberMat, whitePaintMat, neonPinkMat];
  const jkNpcs: Array<{ g: THREE.Group; ax: number; az: number; bx: number; bz: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 16; i++) {
    const ng = new THREE.Group();
    const cMat = jkNpcMats[i % jkNpcMats.length];
    const legs = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.56, 0.22)), darkSteelMat);
    legs.position.y = 0.28;
    const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.78, 0.32)), cMat);
    torso.position.y = 0.94;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), skinMat);
    head.position.y = 1.56;
    const hat = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55)), cMat);
    hat.position.y = 1.62;
    ng.add(legs, torso, head, hat);
    grp.add(ng);
    const horizontal = i % 2 === 0;
    const ax = horizontal ? 404 + (i % 4) * 8 : 406 + ((i % 4) * 14);
    const az = horizontal ? -586 + (i % 5) * 12 : -592;
    jkNpcs.push({
      g: ng,
      ax,
      az,
      bx: horizontal ? ax + 28 : ax,
      bz: horizontal ? az : az + 48,
      speed: 0.14 + (i % 4) * 0.03,
      phase: i * 0.72,
    });
  }

  // =========================================================================
  // 2. АРТ-ЗАВОД ПЛАТФОРМА — CLEAN RAISED SLAB (y=0.22), ZERO SNOW CLIPPING,
  //    WIDE UNOBSTRUCTED WALKWAY FROM METRO «АРТ-ЗАВОД» (x=414, z=286)!
  // =========================================================================
  const artX = 480;
  const artZ = 270;
  const artY = 0.22;
  const artGround = new THREE.Mesh(track(new THREE.BoxGeometry(108, 1.0, 100)), festPlazaMat);
  artGround.position.set(artX, artY - 0.5, artZ); // top strictly y = 0.22
  artGround.receiveShadow = true;
  grp.add(artGround);

  // Clean wide paved promenade linking Metro «Арт-завод» bottom stair landing (x=421.5) straight into courtyard!
  const azPromenade = new THREE.Mesh(track(new THREE.BoxGeometry(20, 1.0, 16)), festPlazaMat);
  azPromenade.position.set(426, artY - 0.5, 286);
  azPromenade.receiveShadow = true;
  grp.add(azPromenade);

  // West neon entrance arch right on the promenade (z: 279..293)
  const azGateP1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 6.2, 0.9)), darkSteelMat);
  azGateP1.position.set(artX - 49, artY + 3.1, artZ + 10);
  const azGateP2 = azGateP1.clone();
  azGateP2.position.z = artZ + 22;
  const azGateSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.5, 2.0, 12.8)),
    makeSignMat('АРТ-ЗАВОД ПЛАТФОРМА', 'Фестивальний квартал · Стрітфуд', '#0f172a', '#f472b6', '#38bdf8', 0.72),
  );
  azGateSign.position.set(artX - 49, artY + 6.2, artZ + 16);
  grp.add(azGateP1, azGateP2, azGateSign);

  // Brick Loft Halls with Sawtooth Roofs
  const artHallN = new THREE.Mesh(track(new THREE.BoxGeometry(58, 12.0, 16)), loftBrickMat);
  artHallN.position.set(artX, artY + 6.0, artZ - 32);
  artHallN.castShadow = true;
  artHallN.receiveShadow = true;
  const artHallE = new THREE.Mesh(track(new THREE.BoxGeometry(16, 11.0, 54)), loftBrickMat);
  artHallE.position.set(artX + 36, artY + 5.5, artZ + 3);
  artHallE.castShadow = true;
  artHallE.receiveShadow = true;
  grp.add(artHallN, artHallE);
  for (let si = -2; si <= 2; si++) {
    const saw = new THREE.Mesh(track(new THREE.BoxGeometry(9.5, 2.4, 15.2)), darkSteelMat);
    saw.position.set(artX + si * 11, artY + 13.0, artZ - 32);
    saw.rotation.z = 0.25;
    grp.add(saw);
  }
  colliders.push(
    { minX: artX - 29.2, maxX: artX + 29.2, minZ: artZ - 40.2, maxZ: artZ - 23.8 },
    { minX: artX + 27.8, maxX: artX + 44.2, minZ: artZ - 24.2, maxZ: artZ + 30.2 },
  );

  // Steel-Framed Graffiti Murals proud of wall surfaces
  const addFramedMural = (x: number, y: number, z: number, w: number, h: number, rotY: number, mat: THREE.Material) => {
    const mg = new THREE.Group();
    mg.position.set(x, y, z);
    mg.rotation.y = rotY;
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.22)), darkSteelMat);
    const panel = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), mat);
    panel.position.z = 0.14;
    mg.add(frame, panel);
    grp.add(mg);
  };
  addFramedMural(artX - 13, artY + 6.0, artZ - 23.4, 18, 6.4, 0, makeMuralMat('#111827', 'KYIV ART', 'Арт-завод Платформа', '#ec4899', '#38bdf8'));
  addFramedMural(artX + 13, artY + 6.0, artZ - 23.4, 18, 6.4, 0, makeMuralMat('#0f172a', 'WINTER FEST', 'Музика · Світло · Їжа', '#10b981', '#f59e0b'));
  addFramedMural(artX + 27.4, artY + 5.8, artZ + 4, 18, 6.2, -Math.PI * 0.5, makeMuralMat('#1e1b4b', 'PLATFORM', 'Street Art Quarter', '#38bdf8', '#f472b6'));

  // Concert Stage with LED Screen & Moving Spotlights
  const stageX = artX - 24;
  const stageZ = artZ - 6;
  const stageDeck = new THREE.Mesh(track(new THREE.BoxGeometry(13, 1.4, 18)), darkSteelMat);
  stageDeck.position.set(stageX, artY + 0.7, stageZ);
  const stageLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 6.2, 13.8)),
    makeMuralMat('#090d16', 'LIVE STAGE', 'Winter Music Weekend', '#ec4899', '#0ea5e9'),
  );
  stageLed.position.set(stageX - 5.9, artY + 4.9, stageZ);
  const stageRoof = new THREE.Mesh(track(new THREE.BoxGeometry(13.8, 0.65, 18.8)), darkSteelMat);
  stageRoof.position.set(stageX, artY + 8.8, stageZ);
  [[-6.2, -8.8], [6.2, -8.8], [-6.2, 8.8], [6.2, 8.8]].forEach(([ox, oz]) => {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 7.6, 0.45)), pipeSilverMat);
    leg.position.set(stageX + ox, artY + 5.0, stageZ + oz);
    grp.add(leg);
  });
  [-7.2, 7.2].forEach((oz) => {
    const speaker = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 3.8, 1.4)), darkConcreteMat);
    speaker.position.set(stageX + 5.2, artY + 3.2, stageZ + oz);
    grp.add(speaker);
  });
  grp.add(stageDeck, stageLed, stageRoof);
  registerLight(stageX + 2, artY + 7.5, stageZ, 0xec4899, 4.2, 42, 1.15, 0.3);
  registerLight(stageX + 2, artY + 7.5, stageZ + 5, 0x38bdf8, 3.6, 40, 1.15, 1.2);
  const stageBeams: THREE.Mesh[] = [];
  [0xec4899, 0x38bdf8, 0xa3e635].forEach((hex, bi) => {
    const beam = new THREE.Mesh(
      track(new THREE.ConeGeometry(1.9, 10.5, 10, 1, true)),
      makeMat({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.4,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.position.set(stageX + 5.8, artY + 5.2, stageZ - 5 + bi * 5);
    grp.add(beam);
    stageBeams.push(beam);
  });

  // 5 Street-Food Trucks
  const truckPalette = [0xf59e0b, 0xef4444, 0x10b981, 0x0ea5e9, 0xa855f7];
  for (let i = 0; i < 5; i++) {
    const tx = artX - 24 + i * 11.5;
    const tz = artZ + 30;
    const tMat = makeMat({ color: truckPalette[i], roughness: 0.4, metalness: 0.24 });
    const tBody = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 3.2, 3.2)), tMat);
    tBody.position.set(tx, artY + 2.0, tz);
    tBody.castShadow = true;
    const tWin = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 1.35, 0.16)), mats.warmGlassMat);
    tWin.position.set(tx, artY + 2.2, tz - 1.66);
    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.14, 0.65)), mats.warmWoodMat);
    counter.position.set(tx, artY + 1.45, tz - 1.9);
    const awning = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.14, 1.6)), whitePaintMat);
    awning.position.set(tx, artY + 3.0, tz - 2.2);
    awning.rotation.x = 0.22;
    [-2.2, 2.2].forEach((wx) => {
      const wheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 10)), tireMat);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(tx + wx, artY + 0.46, tz - 1.55);
      const wheel2 = wheel.clone();
      wheel2.position.z = tz + 1.55;
      grp.add(wheel, wheel2);
    });
    grp.add(tBody, tWin, counter, awning);
    registerLight(tx, artY + 2.8, tz - 2.3, 0xfde68a, 1.8, 16, 1.4, i * 0.6);
  }
  shopZones.push({
    x: artX - 2,
    y: artY,
    z: artZ + 24.5,
    radius: 7.0,
    info: {
      shopId: 'art_zavod_food',
      title: 'Арт-завод Платформа · Фудкорт & Бари',
      cashierName: 'Шеф Тимур',
      items: [
        { id: 'az_ramen', name: 'Гострий зігріваючий рамен', price: 135, hpRestore: 54, kind: 'food' },
        { id: 'az_bao', name: 'Бао-бургери з качкою (2 шт.)', price: 120, hpRestore: 48, kind: 'food' },
        { id: 'az_mulled', name: 'Крафтовий цитрусовий глінтвейн', price: 85, hpRestore: 38, kind: 'drink' },
        { id: 'az_poster', name: 'Неоновий постер для Насті', price: 210, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  // Festival garland poles
  const garlandMats = [neonAmberMat, neonPinkMat, neonCyanMat];
  for (let gi = 0; gi < 4; gi++) {
    const gz = artZ - 14 + gi * 11;
    const pL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.16, 7.6, 6)), darkSteelMat);
    pL.position.set(artX - 18, artY + 3.8, gz);
    const pR = pL.clone();
    pR.position.x = artX + 24;
    grp.add(pL, pR);
    for (let b = 0; b < 9; b++) {
      const bx = artX - 18 + b * 5.25;
      const sag = Math.sin((b / 8) * Math.PI) * 1.4;
      const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 6, 5)), garlandMats[(gi + b) % 3]);
      bulb.position.set(bx, artY + 7.5 - sag, gz);
      grp.add(bulb);
    }
  }
  addCampfire(artX + 4, artY, artZ + 6, 0.9);
  addCampfire(artX + 16, artY, artZ + 14, 0.85);
  addBench(artX - 2, artY, artZ + 12, 0);
  addBench(artX + 10, artY, artZ + 12, 0);

  // 14 Festival NPCs
  const npcMats = [neonPinkMat, neonCyanMat, blueSteelMat, redPaintMat, copperRoofMat, bronzeMat];
  const festNpcs: Array<{ g: THREE.Group; phase: number }> = [];
  for (let i = 0; i < 14; i++) {
    const ng = new THREE.Group();
    const coat = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.82, 0.34)), npcMats[i % npcMats.length]);
    coat.position.y = 0.95;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 7, 6)), skinMat);
    head.position.y = 1.6;
    const legs = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.56, 0.24)), darkSteelMat);
    legs.position.y = 0.28;
    ng.add(coat, head, legs);
    const nx = i < 8 ? artX - 10 + (i % 4) * 3.8 : artX - 8 + (i - 8) * 5.2;
    const nz = i < 8 ? artZ - 10 + Math.floor(i / 4) * 6.5 : artZ + 20 + (i % 2) * 3.2;
    ng.position.set(nx, artY, nz);
    ng.rotation.y = i < 8 ? -Math.PI * 0.5 : Math.PI;
    grp.add(ng);
    festNpcs.push({ g: ng, phase: i * 0.8 });
  }

  // =========================================================================
  // 3. КИЇВСЬКА ГЕС ТА КИЇВСЬКЕ МОРЕ — REAL SHIMMERING BLUE WATER +
  //    BOBBING YACHTS + CLIMBABLE SPIRAL-STAIR LIGHTHOUSE (y=24m BALCONY!)
  // =========================================================================
  // Solid dark seabed beneath Kyiv Sea so ZERO empty void can ever show through!
  const seaBed = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1860, 1280)),
    makeMat({ color: 0x062438, roughness: 0.96, side: THREE.DoubleSide }),
  );
  seaBed.rotation.x = -Math.PI * 0.5;
  seaBed.position.set(-20, -2.1, 1090);
  grp.add(seaBed);

  // Main shimmering blue Kyiv Sea north of dam (z: 616..1716) — cleanly separated from south dam water!
  const seaWater = new THREE.Mesh(track(new THREE.PlaneGeometry(1800, 1100)), seaWaterMat);
  seaWater.rotation.x = -Math.PI * 0.5;
  seaWater.position.set(-20, -0.35, 1166);
  seaWater.receiveShadow = true;
  grp.add(seaWater);

  // Seamless Dnieper water filler south of dam (stops cleanly at z = 604 under dam — zero overlap with seaWater!)
  const southDamWater = new THREE.Mesh(track(new THREE.PlaneGeometry(260, 148)), approachWaterMat);
  southDamWater.rotation.x = -Math.PI * 0.5;
  southDamWater.position.set(140, -0.38, 530);
  southDamWater.receiveShadow = true;
  grp.add(southDamWater);

  // Crisp rocky shoreline riprap & animated white wave-foam strip right along the dam north edge
  const foamStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(390, 6.2)), foamMat);
  foamStrip.rotation.x = -Math.PI * 0.5;
  foamStrip.position.set(15, -0.25, 620.2);
  grp.add(foamStrip);

  // Non-overlapping granite shore apron between Obolon/Natalka (z=571) and Dam (z=603), top strictly y = -0.02
  const shoreApron = new THREE.Mesh(track(new THREE.BoxGeometry(176, 1.0, 32)), mats.snowMat);
  shoreApron.position.set(121, -0.52, 587);
  shoreApron.receiveShadow = true;
  grp.add(shoreApron);

  // Textured granite quay wall along south side of Kyiv Sea shore apron (shifted north of Park Natalka slabs)
  const southQuayCap = new THREE.Mesh(track(new THREE.BoxGeometry(176, 0.24, 2.0)), mats.graniteMat);
  southQuayCap.position.set(121, 0.04, 572.2);
  southQuayCap.receiveShadow = true;
  grp.add(southQuayCap);

  // Clean flat granite shore plaza underneath Metro «Вишгород» (x: 84..158, z: 571..603, top y = 0.04)
  const vyPlazaMat = mats.plazaMat.clone();
  vyPlazaMat.polygonOffset = true;
  vyPlazaMat.polygonOffsetFactor = -1;
  vyPlazaMat.polygonOffsetUnits = -1;
  disposables.push(vyPlazaMat);
  const vyMetroPlaza = new THREE.Mesh(track(new THREE.BoxGeometry(74, 0.12, 32)), vyPlazaMat);
  vyMetroPlaza.position.set(121, -0.02, 587);
  vyMetroPlaza.receiveShadow = true;
  grp.add(vyMetroPlaza);

  // Wide paved embankment promenade connecting Park Natalka (x=34..128, z=568) seamlessly to Vyshgorod plaza & dam ramp (staggered Y!)
  const seaPromLink = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.14, 42)), vyPlazaMat);
  seaPromLink.position.set(42, -0.015, 588); // top 0.055
  seaPromLink.receiveShadow = true;
  const seaWalkEast = new THREE.Mesh(track(new THREE.BoxGeometry(62, 0.14, 12)), vyPlazaMat);
  seaWalkEast.position.set(78, 0.015, 576); // top 0.085
  seaWalkEast.receiveShadow = true;
  const seaWalkSouthRamp = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.14, 18)), vyPlazaMat);
  seaWalkSouthRamp.position.set(120, 0.04, 578); // top 0.11
  seaWalkSouthRamp.receiveShadow = true;
  const seaQuayEdge = new THREE.Mesh(track(new THREE.BoxGeometry(12, 0.14, 16)), mats.graniteMat);
  seaQuayEdge.position.set(82, 0.09, 567); // top 0.16, clear above parkNorthLink (0.13) & seaWalkEast (0.085)
  seaQuayEdge.receiveShadow = true;
  grp.add(seaPromLink, seaWalkEast, seaWalkSouthRamp, seaQuayEdge);

  const damRampLen = 17.0;
  const damRampY = 8.2;
  const damRamp = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.52, Math.hypot(damRampLen, damRampY))), mats.graniteMat);
  damRamp.position.set(120, damRampY * 0.5 - 0.06, 595.0);
  damRamp.rotation.x = -Math.atan2(damRampY, damRampLen);
  damRamp.receiveShadow = true;
  grp.add(damRamp);
  // Side safety rails on dam ramp
  [-3.45, 3.45].forEach((rx) => {
    const rRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.85, Math.hypot(damRampLen, damRampY))), yellowHazardMat);
    rRail.position.set(120 + rx, damRampY * 0.5 + 0.5, 595.0);
    rRail.rotation.x = -Math.atan2(damRampY, damRampLen);
    grp.add(rRail);
  });
  addLamp(116.5, 0.05, 586, 22);
  addLamp(123.5, 0.05, 586, 22);

  // Monumental Concrete Hydroelectric Dam (Київська ГЕС) spanning x: -180..+210 along z=610
  const damLen = 390;
  const damMidX = 15;
  const damY = 8.2;
  // Core ends cleanly at y = 8.0 so damRoad (y = 8.05..8.35) NEVER Z-fights with core top!
  const damCore = new THREE.Mesh(track(new THREE.BoxGeometry(damLen, 9.0, 14)), concreteMat);
  damCore.position.set(damMidX, 3.5, 610);
  damCore.receiveShadow = true;
  const damRoadMat = darkConcreteMat.clone();
  damRoadMat.polygonOffset = true;
  damRoadMat.polygonOffsetFactor = -1;
  damRoadMat.polygonOffsetUnits = -1;
  disposables.push(damRoadMat);
  const damRoad = new THREE.Mesh(track(new THREE.BoxGeometry(damLen, 0.34, 13.6)), damRoadMat);
  damRoad.position.set(damMidX, damY + 0.02, 610);
  damRoad.receiveShadow = true;
  // Crisp dashed centerline on the dam road
  for (let dx = -170; dx <= 195; dx += 12) {
    const dash = new THREE.Mesh(track(new THREE.BoxGeometry(5.5, 0.04, 0.28)), yellowHazardMat);
    dash.position.set(dx, damY + 0.2, 610);
    grp.add(dash);
  }
  // Helper to place segmented safety rails with real walkable gaps!
  const addSegmentedRail = (zPos: number, gaps: Array<[number, number]>) => {
    const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
    let cursor = damMidX - damLen * 0.5;
    const endX = damMidX + damLen * 0.5;
    for (const [g0, g1] of sorted) {
      if (g0 > cursor + 0.2) {
        const segLen = g0 - cursor;
        const rail = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 1.0, 0.26)), yellowHazardMat);
        rail.position.set(cursor + segLen * 0.5, damY + 0.68, zPos);
        grp.add(rail);
      }
      cursor = Math.max(cursor, g1);
    }
    if (endX > cursor + 0.2) {
      const segLen = endX - cursor;
      const rail = new THREE.Mesh(track(new THREE.BoxGeometry(segLen, 1.0, 0.26)), yellowHazardMat);
      rail.position.set(cursor + segLen * 0.5, damY + 0.68, zPos);
      grp.add(rail);
    }
  };
  // South rail open at Metro Vyshgorod dam ramp (x: 116..124)
  addSegmentedRail(610 - 6.5, [[116.0, 124.0]]);
  // North rail open at Lighthouse breakwater pier (x: 16..24) and Sunset Observation Pier (x: 61..71)
  addSegmentedRail(610 + 6.5, [[15.8, 24.2], [61.0, 71.0]]);

  // Sloped access stair connecting dam deck (y=8.2, z=616.5) down to Lighthouse breakwater pier (y=0.8, z=627)
  const lhStairRun = 11.0;
  const lhStairDrop = damY - 0.8;
  const lhRamp = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.45, Math.hypot(lhStairRun, lhStairDrop))), mats.graniteMat);
  lhRamp.position.set(20, 0.8 + lhStairDrop * 0.5, 621.5);
  lhRamp.rotation.x = Math.atan2(lhStairDrop, lhStairRun);
  lhRamp.receiveShadow = true;
  grp.add(lhRamp);
  // Sloped access ramp connecting dam deck down to Sunset Observation Pier (x=66, y=0.42)
  const sunDrop = damY - 0.42;
  const sunRamp = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.45, Math.hypot(10.5, sunDrop))), mats.warmWoodMat);
  sunRamp.position.set(66, 0.42 + sunDrop * 0.5, 621.5);
  sunRamp.rotation.x = Math.atan2(sunDrop, 10.5);
  sunRamp.receiveShadow = true;
  grp.add(sunRamp);

  grp.add(damCore, damRoad);

  // === SOLID LAND ABUTMENTS CONNECTING BOTH ENDS OF КИЇВСЬКА ГЕС DAM TO SHORE ===
  // West Abutment & Sloped Road connecting dam (x=-180, y=8.2) -> Mezhyhirya terrace (x=-224, y=2.5)
  const wAbutLen = 44.0;
  const wAbutDrop = damY - 2.5;
  const wAbutHyp = Math.hypot(wAbutLen, wAbutDrop);
  const wAbutAng = Math.atan2(wAbutDrop, wAbutLen);
  const wAbutRoad = new THREE.Mesh(track(new THREE.BoxGeometry(wAbutHyp, 0.85, 13.5)), damRoadMat);
  wAbutRoad.position.set(-180 - wAbutLen * 0.5, 2.5 + wAbutDrop * 0.5 - 0.1, 610);
  wAbutRoad.rotation.z = wAbutAng;
  wAbutRoad.receiveShadow = true;
  const wAbutShape = new THREE.Shape();
  wAbutShape.moveTo(0, 0);
  wAbutShape.lineTo(wAbutLen, 0);
  wAbutShape.lineTo(wAbutLen, damY);
  wAbutShape.lineTo(0, 2.5);
  wAbutShape.closePath();
  const wAbutFill = new THREE.Mesh(track(new THREE.ExtrudeGeometry(wAbutShape, { depth: 18, bevelEnabled: false })), mats.graniteMat);
  wAbutFill.position.set(-180 - wAbutLen, 0, 601);
  const wShoreGround = new THREE.Mesh(track(new THREE.BoxGeometry(96, 3.0, 56)), mats.snowMat);
  wShoreGround.position.set(-224, 0.9, 614);
  wShoreGround.receiveShadow = true;
  grp.add(wAbutRoad, wAbutFill, wShoreGround);
  addLamp(-192, 6.2, 616, 24);
  addLamp(-212, 3.8, 616, 24);

  // East Abutment Landmass & Sloped Road connecting dam (x=210, y=8.2) -> Troieshchyna shore (x=266, y=0)
  const eAbutLen = 56.0;
  const eAbutHyp = Math.hypot(eAbutLen, damY);
  const eAbutAng = Math.atan2(damY, eAbutLen);
  const eAbutRoad = new THREE.Mesh(track(new THREE.BoxGeometry(eAbutHyp, 0.85, 13.5)), damRoadMat);
  eAbutRoad.position.set(210 + eAbutLen * 0.5, damY * 0.5 - 0.1, 610);
  eAbutRoad.rotation.z = -eAbutAng;
  eAbutRoad.receiveShadow = true;
  const eAbutShape = new THREE.Shape();
  eAbutShape.moveTo(0, 0);
  eAbutShape.lineTo(eAbutLen, 0);
  eAbutShape.lineTo(0, damY);
  eAbutShape.closePath();
  const eAbutFill = new THREE.Mesh(track(new THREE.ExtrudeGeometry(eAbutShape, { depth: 20, bevelEnabled: false })), mats.graniteMat);
  eAbutFill.position.set(210, 0, 600);
  // Wide East Mainland Shore tucked cleanly beneath troGround (top y = -0.05) — ZERO 209x26m Z-fighting!
  const eShoreGround = new THREE.Mesh(track(new THREE.BoxGeometry(240, 1.4, 86)), mats.snowMat);
  eShoreGround.position.set(329, -0.75, 610);
  eShoreGround.receiveShadow = true;
  // Road continuing straight east from ramp foot into Troieshchyna north street (staggered heights)
  const eShoreConn = new THREE.Mesh(track(new THREE.BoxGeometry(36, 0.22, 13.0)), damRoadMat);
  eShoreConn.position.set(282, 0.14, 610);
  const eTroLink = new THREE.Mesh(track(new THREE.BoxGeometry(13.0, 0.22, 42)), damRoadMat);
  eTroLink.position.set(276, 0.10, 594);
  grp.add(eAbutRoad, eAbutFill, eShoreGround, eShoreConn, eTroLink);
  [-6.2, 6.2].forEach((oz) => {
    const r = new THREE.Mesh(track(new THREE.BoxGeometry(eAbutHyp, 1.0, 0.25)), yellowHazardMat);
    r.position.set(210 + eAbutLen * 0.5, damY * 0.5 + 0.6, 610 + oz);
    r.rotation.z = -eAbutAng;
    grp.add(r);
  });
  addLamp(224, 6.2, 616, 24);
  addLamp(248, 2.8, 616, 24);
  [[288, 626, 1.3], [304, 622, 1.2], [322, 628, 1.35], [270, 632, 1.25], [250, 634, 1.15]].forEach(([px, pz, sc]) => addPine(px, 0, pz, sc));

  for (let bi = 0; bi < 12; bi++) {
    const bx = -130 + bi * 22;
    const pier = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 9.8, 17.5)), darkConcreteMat);
    pier.position.set(bx, 3.9, 608);
    const gate = new THREE.Mesh(track(new THREE.BoxGeometry(17.5, 5.2, 0.8)), darkSteelMat);
    gate.position.set(bx + 11, 4.4, 602.5);
    const chute = new THREE.Mesh(track(new THREE.BoxGeometry(17.0, 6.5, 5.5)), waterGlowMat);
    chute.position.set(bx + 11, 2.2, 600.2);
    chute.rotation.x = 0.48;
    grp.add(pier, gate, chute);
  }

  [-42, 46].forEach((cx) => {
    const cg = new THREE.Group();
    cg.position.set(cx, damY, 610);
    [-3.6, 3.6].forEach((lx) => {
      [-3.8, 3.8].forEach((lz) => {
        const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 11.2, 0.65)), yellowHazardMat);
        leg.position.set(lx, 5.6, lz);
        cg.add(leg);
      });
    });
    const bridgeTop = new THREE.Mesh(track(new THREE.BoxGeometry(9.2, 1.4, 8.6)), redPaintMat);
    bridgeTop.position.set(0, 11.6, 0);
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 2.6, 3.0)), mats.warmGlassMat);
    cabin.position.set(0, 9.6, 0);
    cg.add(bridgeTop, cabin);
    grp.add(cg);
  });

  const ph = new THREE.Mesh(track(new THREE.BoxGeometry(46, 13.5, 19)), concreteMat);
  ph.position.set(174, 6.75, 610);
  const phWin = new THREE.Mesh(track(new THREE.BoxGeometry(42, 6.8, 19.4)), blueSteelMat);
  phWin.position.set(174, 7.6, 610);
  const phTower = new THREE.Mesh(track(new THREE.BoxGeometry(10, 8.5, 12)), darkConcreteMat);
  phTower.position.set(192, 16.5, 610);
  grp.add(ph, phWin, phTower);

  for (let lx = -120; lx <= 160; lx += 40) {
    addLamp(lx, damY + 0.15, 615.5, 28);
  }
  const damSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(16.0, 2.4, 0.35)),
    makeSignMat('КИЇВСЬКА ГЕС · МОРЕ', 'Дамба · Маяк · Відкрита вода', '#0f172a', '#7dd3fc', '#facc15', 0.65),
  );
  damSign.position.set(42, damY + 5.0, 616.5);
  grp.add(damSign);

  // Breakwater Pier (top strictly y=0.8) & CLIMBABLE Red-and-White Striped Lighthouse (20, 692)
  const lhPier = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.6, 82)), mats.graniteMat);
  lhPier.position.set(20, 0.0, 650);
  lhPier.receiveShadow = true;
  grp.add(lhPier);

  const lhX = 20;
  const lhZ = 692;
  const lhBase = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 6.2, 1.6, 18)), mats.graniteMat);
  lhBase.position.set(lhX, 0.0, lhZ); // top y = 0.8
  grp.add(lhBase);
  for (let s = 0; s < 6; s++) {
    const rB = 2.7 - s * 0.14;
    const rT = 2.7 - (s + 1) * 0.14;
    const seg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(rT, rB, 3.8, 18)),
      s % 2 === 0 ? whitePaintMat : redPaintMat,
    );
    seg.position.set(lhX, 0.8 + s * 3.8 + 1.9, lhZ);
    seg.castShadow = true;
    grp.add(seg);
  }

  // Exterior 2-Turn Spiral Steel Staircase wrapping Lighthouse from pier (y=0.8, angle=-PI/2) -> balcony (y=24.0)!
  const lhSteps = 48;
  const lhStartY = 0.8;
  const lhTopY = 24.0;
  const lhStairR = 3.55;
  const lhRailPts: THREE.Vector3[] = [];
  for (let i = 0; i <= lhSteps; i++) {
    const t = i / lhSteps;
    const ang = -Math.PI * 0.5 + t * Math.PI * 4.0; // 2 full counter-clockwise turns!
    const sy = lhStartY + t * (lhTopY - lhStartY);
    const sx = lhX + Math.cos(ang) * lhStairR;
    const sz = lhZ + Math.sin(ang) * lhStairR;
    const tread = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.18, 1.2)), darkSteelMat);
    tread.position.set(sx, sy, sz);
    tread.rotation.y = -ang;
    grp.add(tread);
    const outerX = lhX + Math.cos(ang) * (lhStairR + 0.85);
    const outerZ = lhZ + Math.sin(ang) * (lhStairR + 0.85);
    lhRailPts.push(new THREE.Vector3(outerX, sy + 1.05, outerZ));
    if (i % 3 === 0) {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 5)), yellowHazardMat);
      post.position.set(outerX, sy + 0.55, outerZ);
      grp.add(post);
    }
  }
  const lhRailCurve = new THREE.CatmullRomCurve3(lhRailPts);
  const lhHandrail = new THREE.Mesh(track(new THREE.TubeGeometry(lhRailCurve, 72, 0.06, 5, false)), yellowHazardMat);
  grp.add(lhHandrail);

  // Upper Observation Balcony Deck Ring (y = 24.0) + Perimeter Safety Railing!
  const lhBalcony = new THREE.Mesh(track(new THREE.RingGeometry(1.8, 4.9, 24)), darkSteelMat);
  lhBalcony.rotation.x = -Math.PI * 0.5;
  lhBalcony.position.set(lhX, lhTopY + 0.02, lhZ);
  const lhBalconyUnder = new THREE.Mesh(track(new THREE.CylinderGeometry(4.9, 4.6, 0.35, 24)), darkSteelMat);
  lhBalconyUnder.position.set(lhX, lhTopY - 0.17, lhZ);
  const lhBalconyRail = new THREE.Mesh(track(new THREE.TorusGeometry(4.85, 0.09, 6, 28)), yellowHazardMat);
  lhBalconyRail.rotation.x = Math.PI * 0.5;
  lhBalconyRail.position.set(lhX, lhTopY + 1.1, lhZ);
  grp.add(lhBalcony, lhBalconyUnder, lhBalconyRail);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const p = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 5)), yellowHazardMat);
    p.position.set(lhX + Math.cos(a) * 4.85, lhTopY + 0.55, lhZ + Math.sin(a) * 4.85);
    grp.add(p);
  }
  const lhSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.6, 1.2, 0.25)),
    makeSignMat('МАЯК · 24 м', 'Гвинтові сходи наверх ↑', '#0f172a', '#fde047', '#38bdf8', 0.72),
  );
  lhSign.position.set(lhX, 3.2, lhZ - 4.8);
  grp.add(lhSign);

  const lhLantern = new THREE.Mesh(track(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 12)), beaconWarmMat);
  lhLantern.position.set(lhX, lhTopY + 1.6, lhZ);
  const lhCap = new THREE.Mesh(track(new THREE.ConeGeometry(2.35, 2.9, 12)), redPaintMat);
  lhCap.position.set(lhX, lhTopY + 4.4, lhZ);
  grp.add(lhLantern, lhCap);
  registerLight(lhX, lhTopY + 1.8, lhZ, 0xfef08a, 4.8, 100, 1.0, 0);

  const lhBeamPivot = new THREE.Group();
  lhBeamPivot.position.set(lhX, lhTopY + 1.6, lhZ);
  const lhBeam = new THREE.Mesh(
    track(new THREE.ConeGeometry(6.5, 56, 12, 1, true)),
    makeMat({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  lhBeam.rotation.z = -Math.PI * 0.5;
  lhBeam.position.x = 28;
  lhBeamPivot.add(lhBeam);
  grp.add(lhBeamPivot);

  // 6 Floating Sailing Yachts gently bobbing in the open Kyiv Sea water!
  const yachts: Array<{ g: THREE.Group; baseY: number; phase: number; baseRotZ: number }> = [];
  [
    [-36, 682, 0.3], [-74, 728, -0.5], [76, 696, 0.8],
    [122, 744, -0.25], [-12, 772, 1.1], [62, 788, -0.7],
  ].forEach(([yx, yz, tilt], yi) => {
    const yg = new THREE.Group();
    yg.position.set(yx, -0.15, yz);
    yg.rotation.y = tilt * 2.1;
    const hull = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.5, 9.5)), whitePaintMat);
    hull.position.y = 0.65;
    const bow = new THREE.Mesh(track(new THREE.ConeGeometry(1.8, 3.4, 4)), redPaintMat);
    bow.rotation.x = Math.PI * 0.5;
    bow.rotation.y = Math.PI * 0.25;
    bow.position.set(0, 0.72, 6.2);
    const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 1.1, 3.6)), mats.warmGlassMat);
    cabin.position.set(0, 1.65, -0.4);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.12, 11.5, 6)), darkSteelMat);
    mast.position.set(0, 6.8, 0.4);
    const sail = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 8.2)), sailMat);
    sail.position.set(0, 6.6, -1.5);
    sail.rotation.y = Math.PI * 0.5;
    yg.add(hull, bow, cabin, mast, sail);
    grp.add(yg);
    yachts.push({ g: yg, baseY: -0.15, phase: yi * 1.1, baseRotZ: tilt * 0.08 });
  });

  // Sunset Observation Pier + Hot Tea Kiosk
  const vPier = new THREE.Mesh(track(new THREE.BoxGeometry(26, 0.35, 16)), mats.warmWoodMat);
  vPier.position.set(66, 0.25, 632);
  grp.add(vPier);
  const vKiosk = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 3.1, 3.8)), mats.warmWoodMat);
  vKiosk.position.set(66, 1.85, 628);
  const vRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.6, 1.9, 4)), redPaintMat);
  vRoof.rotation.y = Math.PI * 0.25;
  vRoof.position.set(66, 4.2, 628);
  grp.add(vKiosk, vRoof);
  addBench(58, 0.42, 637, 0);
  addBench(74, 0.42, 637, 0);
  shopZones.push({
    x: 66,
    y: 0.42,
    z: 632.5,
    radius: 5.0,
    info: {
      shopId: 'vyshgorod_cafe',
      title: 'Вишгород · Чайна на березі Київського моря',
      cashierName: 'Капітан Ігор',
      items: [
        { id: 'vy_tea', name: 'Обліпиховий чай з імбиром', price: 65, hpRestore: 34, kind: 'drink' },
        { id: 'vy_fish', name: 'Юшка по-вишгородськи', price: 115, hpRestore: 50, kind: 'food' },
        { id: 'vy_shell', name: 'Скляний маяк (сувенір Насті)', price: 220, hpRestore: 0, kind: 'gift', giftId: 'scarf' },
      ],
    },
  });

  // =========================================================================
  // 4. МЕЖИГІР'Я — RAISED y=2.5m TERRACE, BLUE HARBOR WATER, FLOATING GALLEON,
  //    ROTUNDA, UPGRADED HONKA, PROMENADES, TOPIARY, SWANS & 12 VISITORS!
  // =========================================================================
  const mezY = 2.5;
  const mezX = -268;
  const mezZ = 688;
  const mezGround = new THREE.Mesh(track(new THREE.BoxGeometry(182, 4.2, 168)), mats.snowMat);
  mezGround.position.set(mezX, mezY - 2.1, mezZ);
  mezGround.receiveShadow = true;
  grp.add(mezGround);

  // Dedicated crystal-blue animated water harbor basin right under the Galleon (ZERO snow under ship!)
  const mezHarborBed = new THREE.Mesh(
    track(new THREE.PlaneGeometry(78, 142)),
    makeMat({ color: 0x052236, roughness: 0.96, side: THREE.DoubleSide }),
  );
  mezHarborBed.rotation.x = -Math.PI * 0.5;
  mezHarborBed.position.set(-142, -1.8, 690);
  const mezHarborWater = new THREE.Mesh(track(new THREE.PlaneGeometry(76, 140)), seaWaterMat);
  mezHarborWater.rotation.x = -Math.PI * 0.5;
  mezHarborWater.position.set(-142, -0.26, 690);
  mezHarborWater.receiveShadow = true;
  grp.add(mezHarborBed, mezHarborWater);

  const quayE = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 4.4, 168)), mats.graniteMat);
  quayE.position.set(-178, mezY - 1.95, mezZ);
  grp.add(quayE);
  // Seawall promenade stone walkway + iron mooring bollards along the water edge
  const mezQuayWalk = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 0.16, 164)), mats.plazaMat);
  mezQuayWalk.position.set(-184, mezY + 0.08, mezZ);
  grp.add(mezQuayWalk);
  for (let bz = 620; bz <= 758; bz += 16) {
    const bollard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.85, 8)), darkSteelMat);
    bollard.position.set(-178.2, mezY + 0.45, bz);
    grp.add(bollard);
  }

  // Grand stone promenade grid connecting Gate -> Fountain -> Honka -> Orangery -> Galleon -> Rotunda -> Lakes
  const mezMainWalk = new THREE.Mesh(track(new THREE.BoxGeometry(10.0, 0.16, 140)), mats.plazaMat);
  mezMainWalk.position.set(-196, mezY + 0.08, 682);
  const mezCrossN = new THREE.Mesh(track(new THREE.BoxGeometry(118, 0.16, 7.2)), mats.plazaMat);
  mezCrossN.position.set(-252, mezY + 0.08, 668);
  const mezCrossS = new THREE.Mesh(track(new THREE.BoxGeometry(114, 0.16, 6.4)), mats.plazaMat);
  mezCrossS.position.set(-246, mezY + 0.08, 704);
  const mezHonkaPlaza = new THREE.Mesh(track(new THREE.CylinderGeometry(20, 20, 0.16, 28)), mats.marbleFloorMat);
  mezHonkaPlaza.position.set(-248, mezY + 0.07, 678);
  grp.add(mezMainWalk, mezCrossN, mezCrossS, mezHonkaPlaza);

  const mezRamp = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.5, 22)), mats.plazaMat);
  mezRamp.position.set(-196, mezY * 0.5, 594);
  mezRamp.rotation.x = Math.atan2(mezY, 22);
  grp.add(mezRamp);

  [-6.5, 6.5].forEach((ox) => {
    const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 7.6, 2.2)), whitePaintMat);
    pillar.position.set(-196 + ox, mezY + 3.8, 608);
    const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.65, 10, 8)), mats.goldMat);
    finial.position.set(-196 + ox, mezY + 8.0, 608);
    grp.add(pillar, finial);
  });
  const mezSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(13.6, 2.0, 0.35)),
    makeSignMat('МЕЖИГІР’Я', 'Галеон · Вода · Ротонда · Лебеді', '#0f172a', '#fde68a', '#34d399', 0.65),
  );
  mezSign.position.set(-196, mezY + 7.2, 608);
  grp.add(mezSign);

  // Floating Wooden Galleon («Галеон Межигір'я») bobbing in REAL animated blue harbor water!
  const galX = -160;
  const galZ = 696;
  const galGrp = new THREE.Group();
  galGrp.position.set(galX, -0.05, galZ);
  const gHull = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 4.4, 28)), darkWoodMat);
  gHull.position.y = 2.0;
  gHull.castShadow = true;
  const gBow = new THREE.Mesh(track(new THREE.ConeGeometry(5.6, 9.2, 4)), darkWoodMat);
  gBow.rotation.x = Math.PI * 0.5;
  gBow.rotation.y = Math.PI * 0.25;
  gBow.position.set(0, 2.2, 18.2);
  const gStern = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 5.2, 8.0)), mats.warmWoodMat);
  gStern.position.set(0, 5.0, -9.8);
  const gWindows = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 2.2, 0.3)), mats.warmGlassMat);
  gWindows.position.set(0, 5.2, -13.9);
  galGrp.add(gHull, gBow, gStern, gWindows);
  [-7, 1, 9].forEach((mz, mi) => {
    const h = mi === 1 ? 20 : 16;
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.34, h, 8)), darkWoodMat);
    mast.position.set(0, 4 + h * 0.5, mz);
    const yard = new THREE.Mesh(track(new THREE.BoxGeometry(9.5 - Math.abs(mi - 1) * 1.6, 0.22, 0.22)), darkWoodMat);
    yard.position.set(0, 11.5 + (mi === 1 ? 2.5 : 0), mz);
    const gSail = new THREE.Mesh(track(new THREE.PlaneGeometry(8.6 - Math.abs(mi - 1) * 1.4, 6.2)), sailMat);
    gSail.position.set(0, 8.8 + (mi === 1 ? 2.0 : 0), mz + 0.3);
    galGrp.add(mast, yard, gSail);
  });
  grp.add(galGrp);
  registerLight(galX, 7.5, galZ - 8, 0xfef08a, 3.6, 36, 1.2, 0.4);
  const galBridge = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 0.38, 4.2)), mats.warmWoodMat);
  galBridge.position.set(-171.0, mezY + 0.05, galZ);
  grp.add(galBridge);
  [-2.0, 2.0].forEach((oz) => {
    const gr = new THREE.Mesh(track(new THREE.BoxGeometry(19.0, 0.9, 0.16)), mats.darkIronMat);
    gr.position.set(-171.0, mezY + 0.65, galZ + oz);
    grp.add(gr);
  });
  // 2 Bobbing Wooden Rowboats moored in harbor beside the galleon
  const mezBoats: Array<{ g: THREE.Group; phase: number; baseZ: number }> = [];
  [668, 728].forEach((bz, bi) => {
    const bg = new THREE.Group();
    const bHull = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.7, 4.8)), mats.warmWoodMat);
    bHull.position.y = 0.22;
    const bSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.16, 0.7)), darkWoodMat);
    bSeat.position.y = 0.58;
    bg.add(bHull, bSeat);
    bg.position.set(-164, -0.02, bz);
    bg.rotation.y = bi === 0 ? 0.25 : -0.3;
    grp.add(bg);
    mezBoats.push({ g: bg, phase: bi * 1.9, baseZ: bz });
  });

  // Upgraded Grand Timber «Хонка» Mansion with Veranda, Columns, Porch & Smoking Chimney
  const honkaX = -290;
  const honkaZ = 650;
  const honkaBase = new THREE.Mesh(track(new THREE.BoxGeometry(36, 12.0, 22)), mats.warmWoodMat);
  honkaBase.position.set(honkaX, mezY + 6.0, honkaZ);
  honkaBase.castShadow = true;
  const honkaVeranda = new THREE.Mesh(track(new THREE.BoxGeometry(40, 0.7, 27)), mats.graniteMat);
  honkaVeranda.position.set(honkaX, mezY + 0.35, honkaZ + 2.0);
  const honkaRoof = new THREE.Mesh(track(new THREE.ConeGeometry(27, 7.2, 4)), copperRoofMat);
  honkaRoof.rotation.y = Math.PI * 0.25;
  honkaRoof.position.set(honkaX, mezY + 15.6, honkaZ);
  const honkaGlass = new THREE.Mesh(track(new THREE.BoxGeometry(28, 7.6, 0.4)), mats.warmGlassMat);
  honkaGlass.position.set(honkaX, mezY + 5.4, honkaZ + 11.1);
  const honkaChim = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 7.0, 2.2)), darkConcreteMat);
  honkaChim.position.set(honkaX + 10, mezY + 17.5, honkaZ - 4);
  for (let cx = -16; cx <= 16; cx += 6.4) {
    const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.36, 8.2, 8)), darkWoodMat);
    col.position.set(honkaX + cx, mezY + 4.4, honkaZ + 13.8);
    grp.add(col);
  }
  addSteamEmitter(honkaX + 10, mezY + 21.4, honkaZ - 4, 4, 12.0, 1.3);
  grp.add(honkaBase, honkaVeranda, honkaRoof, honkaGlass, honkaChim);
  colliders.push({ minX: honkaX - 18.2, maxX: honkaX + 18.2, minZ: honkaZ - 11.2, maxZ: honkaZ + 11.2 });

  // Classical White Marble Rotunda & Colonnade Overlooking Harbor (-216, 704)
  const rotX = -216;
  const rotZ = 704;
  const rotFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(7.2, 7.8, 0.65, 20)), mats.marbleFloorMat);
  rotFloor.position.set(rotX, mezY + 0.32, rotZ);
  const rotDome = new THREE.Mesh(track(new THREE.SphereGeometry(6.6, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)), whitePaintMat);
  rotDome.position.set(rotX, mezY + 6.4, rotZ);
  const rotRing = new THREE.Mesh(track(new THREE.TorusGeometry(6.6, 0.32, 8, 24)), mats.goldMat);
  rotRing.rotation.x = Math.PI * 0.5;
  rotRing.position.set(rotX, mezY + 6.4, rotZ);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const c = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 6.0, 10)), whitePaintMat);
    c.position.set(rotX + Math.cos(a) * 6.0, mezY + 3.4, rotZ + Math.sin(a) * 6.0);
    grp.add(c);
  }
  grp.add(rotFloor, rotDome, rotRing);
  registerLight(rotX, mezY + 4.8, rotZ, 0xfef08a, 3.0, 26, 1.2, 0.7);

  // Cozy Glass Orangery / Tea Pavilion
  const orX = -226;
  const orZ = 658;
  const orBase = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 8.8, 0.4, 16)), mats.marbleFloorMat);
  orBase.position.set(orX, mezY + 0.2, orZ);
  const orDome = new THREE.Mesh(track(new THREE.SphereGeometry(7.8, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)), glassOrangeryMat);
  orDome.position.set(orX, mezY + 1.0, orZ);
  grp.add(orBase, orDome);
  registerLight(orX, mezY + 4.5, orZ, 0xfde68a, 2.8, 26, 1.2, 0.6);

  // Ornamental Hedge Labyrinth
  const mazX = -326;
  const mazZ = 708;
  [
    [0, -10, 22, 1.2], [0, 10, 22, 1.2], [-10.5, 0, 1.2, 20], [10.5, -2.5, 1.2, 15],
    [-4, -4, 10, 1.2], [4, 3, 1.2, 9], [0, 6, 8, 1.2], [-6, 4, 1.2, 7],
  ].forEach(([ox, oz, w, d]) => {
    const h = new THREE.Mesh(track(new THREE.BoxGeometry(w, 2.1, d)), hedgeMat);
    h.position.set(mazX + ox, mezY + 1.05, mazZ + oz);
    grp.add(h);
  });

  // Sculpted Topiary Planters & 2 Golden Deer Statues flanking main alley
  [[-210, 636], [-210, 682], [-234, 678], [-264, 678], [-268, 696], [-226, 728]].forEach(([tx, tz]) => {
    const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(1.4, 1.2, 0.85, 10)), mats.graniteMat);
    pot.position.set(tx, mezY + 0.42, tz);
    const shrub = new THREE.Mesh(track(new THREE.SphereGeometry(1.15, 10, 8)), hedgeMat);
    shrub.position.set(tx, mezY + 1.6, tz);
    grp.add(pot, shrub);
  });
  [[-240, 660], [-258, 660]].forEach(([dx, dz]) => {
    const ped = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.9, 1.8)), mats.marbleFloorMat);
    ped.position.set(dx, mezY + 0.45, dz);
    const deer = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.72, 1.35)), mats.goldMat);
    deer.position.set(dx, mezY + 1.45, dz);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 0.85, 6)), mats.goldMat);
    neck.position.set(dx, mezY + 2.0, dz + 0.45);
    neck.rotation.x = 0.25;
    grp.add(ped, deer, neck);
  });

  // Tiered Illuminated Cascade Fountain
  const mfX = -248;
  const mfZ = 678;
  [4.8, 3.2, 1.6].forEach((r, ri) => {
    const tier = new THREE.Mesh(track(new THREE.CylinderGeometry(r, r + 0.3, 0.7, 16)), mats.marbleFloorMat);
    tier.position.set(mfX, mezY + 0.4 + ri * 1.15, mfZ);
    const glow = new THREE.Mesh(track(new THREE.CylinderGeometry(r - 0.35, r - 0.35, 0.14, 16)), waterGlowMat);
    glow.position.set(mfX, mezY + 0.76 + ri * 1.15, mfZ);
    grp.add(tier, glow);
  });
  registerLight(mfX, mezY + 3.5, mfZ, 0x38bdf8, 3.0, 26, 1.2, 0.9);

  // Dual Real Water Swan Pools (animated rippling blue water!) + Stone Rims + 8 Swans
  const swanPool = new THREE.Mesh(track(new THREE.CylinderGeometry(24, 24, 0.22, 32)), poolWaterMat);
  swanPool.position.set(-244, mezY + 0.06, 718);
  const swanRim = new THREE.Mesh(track(new THREE.TorusGeometry(24.1, 0.38, 8, 36)), mats.graniteMat);
  swanRim.rotation.x = Math.PI * 0.5;
  swanRim.position.set(-244, mezY + 0.18, 718);
  const swanPool2 = new THREE.Mesh(track(new THREE.CylinderGeometry(16, 16, 0.22, 28)), poolWaterMat);
  swanPool2.position.set(-286, mezY + 0.06, 736);
  const swanRim2 = new THREE.Mesh(track(new THREE.TorusGeometry(16.1, 0.34, 8, 30)), mats.graniteMat);
  swanRim2.rotation.x = Math.PI * 0.5;
  swanRim2.position.set(-286, mezY + 0.18, 736);
  const mBridge = new THREE.Mesh(track(new THREE.BoxGeometry(18, 0.4, 3.4)), mats.warmWoodMat);
  mBridge.position.set(-268, mezY + 0.6, 728);
  grp.add(swanPool, swanRim, swanPool2, swanRim2, mBridge);

  const swans: Array<{ g: THREE.Group; cx: number; cz: number; r: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 8; i++) {
    const sg = new THREE.Group();
    const sBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 10, 8)), whitePaintMat);
    sBody.scale.set(0.85, 0.65, 1.35);
    const sNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 0.72, 6)), whitePaintMat);
    sNeck.position.set(0, 0.46, 0.42);
    sNeck.rotation.x = 0.25;
    const sBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.07, 0.22, 6)), fireMat);
    sBeak.rotation.x = Math.PI * 0.5;
    sBeak.position.set(0, 0.76, 0.62);
    sg.add(sBody, sNeck, sBeak);
    grp.add(sg);
    swans.push({
      g: sg,
      cx: i < 5 ? -244 : -286,
      cz: i < 5 ? 718 : 736,
      r: i < 5 ? 11 + (i % 2) * 5 : 8,
      speed: 0.26 + (i % 3) * 0.06,
      phase: (i / 8) * Math.PI * 2,
    });
  }

  // 12 Strolling Mezhyhirya Park Visitors (NPCs)
  const mezNpcs: Array<{ g: THREE.Group; ax: number; az: number; bx: number; bz: number; speed: number; phase: number }> = [];
  const mezNpcRoutes: Array<[number, number, number, number]> = [
    [-196, 620, -196, 738],
    [-184, 636, -184, 728],
    [-218, 668, -282, 668],
    [-218, 704, -278, 704],
    [-236, 678, -264, 678],
    [-208, 694, -208, 718],
    [-294, 686, -294, 722],
    [-232, 646, -272, 646],
    [-188, 678, -214, 678],
    [-248, 748, -284, 748],
    [-312, 668, -312, 728],
    [-226, 708, -258, 708],
  ];
  mezNpcRoutes.forEach(([ax, az, bx, bz], i) => {
    const ng = new THREE.Group();
    const cm = jkNpcMats[i % jkNpcMats.length];
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.56, 0.22)), darkSteelMat);
    leg.position.y = 0.28;
    const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.78, 0.32)), cm);
    torso.position.y = 0.94;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 8, 6)), skinMat);
    head.position.y = 1.56;
    const hat = new THREE.Mesh(track(new THREE.SphereGeometry(0.21, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55)), cm);
    hat.position.y = 1.62;
    ng.add(leg, torso, head, hat);
    grp.add(ng);
    mezNpcs.push({ g: ng, ax, az, bx, bz, speed: 0.14 + (i % 4) * 0.03, phase: i * 0.88 });
  });

  addGazebo(-206, mezY, 646, 4.6);
  addGazebo(-322, mezY, 742, 3.6);
  addGazebo(-244, mezY, 752, 3.4);
  addGazebo(-284, mezY, 696, 3.2);
  addBench(-190, mezY, 674, Math.PI * 0.5);
  addBench(-190, mezY, 718, Math.PI * 0.5);
  addBench(-242, mezY, 666, 0);
  addBench(-254, mezY, 666, 0);
  addBench(-212, mezY, 716, 0);
  [
    [-342, 646, 1.3], [-348, 688, 1.4], [-338, 748, 1.2], [-298, 622, 1.25],
    [-238, 624, 1.15], [-194, 636, 1.2], [-200, 748, 1.3], [-274, 760, 1.2],
    [-324, 628, 1.3], [-350, 664, 1.2], [-352, 718, 1.35], [-346, 760, 1.2],
    [-308, 764, 1.25], [-216, 762, 1.3], [-194, 760, 1.2], [-264, 620, 1.15],
  ].forEach(([px, pz, sc]) => addPine(px, mezY, pz, sc));
  addLamp(-208, mezY, 670, 22);
  addLamp(-208, mezY, 714, 22);
  addLamp(-248, mezY, 666, 22);
  addLamp(-196, mezY, 616, 24);
  addLamp(-184, mezY, 650, 22);
  addLamp(-184, mezY, 696, 22);
  addLamp(-184, mezY, 740, 22);
  addLamp(-274, mezY, 668, 22);
  addLamp(-304, mezY, 704, 22);

  shopZones.push({
    x: orX,
    y: mezY,
    z: orZ + 9.5,
    radius: 5.5,
    info: {
      shopId: 'mezhyhirya_cafe',
      title: 'Межигір’я · Оранжерея & Кав’ярня',
      cashierName: 'Бариста Софія',
      items: [
        { id: 'mz_cocoa', name: 'Бельгійський гарячий шоколад', price: 85, hpRestore: 38, kind: 'drink' },
        { id: 'mz_croissant', name: 'Мигдалевий круасан', price: 75, hpRestore: 32, kind: 'food' },
        { id: 'mz_bouquet', name: 'Королівський букет троянд', price: 290, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  // =========================================================================
  // 5. ЗАМКОВА ГОРА — 3 WIDE 7.6m STONE PROMENADE ROADS WITH RETAINING
  //    EMBANKMENTS, CURBS, DUAL HANDRAILS, LAMPS & DIRECTIONAL SIGNS!
  // =========================================================================
  const zkX = -118;
  const zkZ = 176;
  const zkTopY = 22.0;

  const zkMound = new THREE.Mesh(track(new THREE.CylinderGeometry(16.5, 34, zkTopY, 24)), mats.snowMat);
  zkMound.position.set(zkX, zkTopY * 0.5, zkZ);
  zkMound.receiveShadow = true;
  zkMound.castShadow = true;
  grp.add(zkMound);

  // Road 1: East Wide Stone Promenade -> Podil / Kontraktova (x: -102 -> -66, z: 176, w=7.6m)
  const zkLenE = 36.0;
  const zkAngE = Math.atan2(zkTopY, zkLenE);
  const zkHalfThickE = 0.5 / Math.cos(zkAngE);
  const zkRampE = new THREE.Mesh(track(new THREE.BoxGeometry(Math.hypot(zkLenE, zkTopY), 1.0, 7.6)), mats.plazaMat);
  zkRampE.position.set(-84.0, zkTopY * 0.5 - zkHalfThickE + 0.16, zkZ);
  zkRampE.rotation.z = -zkAngE;
  zkRampE.receiveShadow = true;
  grp.add(zkRampE);
  [-3.65, 3.65].forEach((oz) => {
    const railE = new THREE.Mesh(track(new THREE.BoxGeometry(Math.hypot(zkLenE, zkTopY), 1.05, 0.25)), mats.darkIronMat);
    railE.position.set(-84.0, zkTopY * 0.5 + 0.68, zkZ + oz);
    railE.rotation.z = -zkAngE;
    const curbE = new THREE.Mesh(track(new THREE.BoxGeometry(Math.hypot(zkLenE, zkTopY), 0.35, 0.45)), mats.graniteMat);
    curbE.position.set(-84.0, zkTopY * 0.5 + 0.18, zkZ + oz);
    curbE.rotation.z = -zkAngE;
    grp.add(railE, curbE);
  });
  // Solid masonry retaining wall tucked cleanly beneath East ramp (zero z-fighting)
  const embShapeE = new THREE.Shape();
  embShapeE.moveTo(0, 0);
  embShapeE.lineTo(zkLenE, 0);
  embShapeE.lineTo(0, zkTopY - 0.12);
  embShapeE.closePath();
  const embGeoE = track(new THREE.ExtrudeGeometry(embShapeE, { depth: 7.2, bevelEnabled: false }));
  const embE = new THREE.Mesh(embGeoE, mats.graniteMat);
  embE.position.set(-102.0, 0, zkZ - 3.6);
  grp.add(embE);
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const rx = -102.0 + t * zkLenE;
    const ry = zkTopY * (1 - t) + 0.16;
    if (i % 6 === 0) {
      addLamp(rx, ry, zkZ - 3.8, 22);
      addLamp(rx, ry, zkZ + 3.8, 22);
    }
  }
  const signE = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.3, 1.4, 6.2)),
    makeSignMat('ДО ПОДОЛУ ↓', 'Контрактова площа', '#0f172a', '#fde68a', '#38bdf8', 0.6),
  );
  signE.position.set(-66.0, 3.2, zkZ);
  grp.add(signE);

  // Road 2: South Wide Paved Bridge -> St. Andrew's / Upper Kyiv (z: 160 -> 108, y: 22 -> 18, w=7.6m)
  const zkLenS = 52.0;
  const zkAngS = Math.atan2(4.0, zkLenS);
  const zkHalfThickS = 0.5 / Math.cos(zkAngS);
  const zkRampS = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.0, Math.hypot(zkLenS, 4.0))), mats.plazaMat);
  zkRampS.position.set(zkX, 20.0 - zkHalfThickS, 134);
  zkRampS.rotation.x = -zkAngS; // negative X rotation tilts +Z (z=160) UP to y=22 and -Z (z=108) DOWN to y=18!
  zkRampS.receiveShadow = true;
  grp.add(zkRampS);
  // Sloped masonry retaining embankment strictly beneath South bridge deck (z=108 y=17.45 -> z=160 y=21.45)
  const embShapeS = new THREE.Shape();
  embShapeS.moveTo(0, 0);
  embShapeS.lineTo(zkLenS, 0);
  embShapeS.lineTo(zkLenS, 17.45);
  embShapeS.lineTo(0, 21.45);
  embShapeS.closePath();
  const embGeoS = track(new THREE.ExtrudeGeometry(embShapeS, { depth: 7.2, bevelEnabled: false }));
  embGeoS.rotateY(Math.PI * 0.5); // maps shape +X -> world -Z (0 at z=160, zkLenS at z=108)
  const embS = new THREE.Mesh(embGeoS, mats.graniteMat);
  embS.position.set(zkX - 3.6, 0, 160);
  grp.add(embS);
  [-3.65, 3.65].forEach((ox) => {
    const railS = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 1.05, Math.hypot(zkLenS, 4.0))), mats.darkIronMat);
    railS.position.set(zkX + ox, 20.52, 134);
    railS.rotation.x = -zkAngS;
    const curbS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.32, Math.hypot(zkLenS, 4.0))), mats.graniteMat);
    curbS.position.set(zkX + ox, 20.08, 134);
    curbS.rotation.x = -zkAngS;
    grp.add(railS, curbS);
  });
  addLamp(zkX - 3.8, 21.08, 148, 20);
  addLamp(zkX + 3.8, 19.69, 130, 20);
  addLamp(zkX - 3.8, 18.31, 112, 20);

  // Road 3: North Wide Stone Promenade -> Zoo / Politekhnichna (z: 192 -> 236, y: 22 -> 0, w=7.6m)
  const zkLenN = 44.0;
  const zkAngN = Math.atan2(zkTopY, zkLenN);
  const zkHalfThickN = 0.5 / Math.cos(zkAngN);
  const zkRampN = new THREE.Mesh(track(new THREE.BoxGeometry(7.6, 1.0, Math.hypot(zkLenN, zkTopY))), mats.plazaMat);
  zkRampN.position.set(zkX, zkTopY * 0.5 - zkHalfThickN, 214);
  zkRampN.rotation.x = zkAngN;
  zkRampN.receiveShadow = true;
  grp.add(zkRampN);
  [-3.65, 3.65].forEach((ox) => {
    const railN = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 1.05, Math.hypot(zkLenN, zkTopY))), mats.darkIronMat);
    railN.position.set(zkX + ox, zkTopY * 0.5 + 0.52, 214);
    railN.rotation.x = zkAngN;
    grp.add(railN);
  });
  const embShapeN = new THREE.Shape();
  embShapeN.moveTo(0, 0);
  embShapeN.lineTo(zkLenN, 0);
  embShapeN.lineTo(0, zkTopY - 0.16);
  embShapeN.closePath();
  const embGeoN = track(new THREE.ExtrudeGeometry(embShapeN, { depth: 7.2, bevelEnabled: false }));
  embGeoN.rotateY(-Math.PI * 0.5);
  const embN = new THREE.Mesh(embGeoN, mats.graniteMat);
  embN.position.set(zkX + 3.6, 0, 192);
  grp.add(embN);
  addLamp(zkX - 3.8, 16.5, 203, 22);
  addLamp(zkX + 3.8, 11.0, 214, 22);
  addLamp(zkX - 3.8, 5.5, 225, 22);
  addLamp(zkX + 3.8, 0.2, 236, 22);

  // Summit overlook deck, campfire, telescope, gazebo & sign
  const zkDeck = new THREE.Mesh(track(new THREE.BoxGeometry(10, 0.45, 16)), mats.warmWoodMat);
  zkDeck.position.set(zkX + 10.5, zkTopY + 0.22, zkZ);
  const zkRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.1, 15.8)), mats.darkIronMat);
  zkRail.position.set(zkX + 15.3, zkTopY + 0.9, zkZ);
  grp.add(zkDeck, zkRail);
  addCampfire(zkX - 1.5, zkTopY, zkZ, 1.2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const log = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.3, 2.8, 8)), darkWoodMat);
    log.rotation.z = Math.PI * 0.5;
    log.rotation.y = a + Math.PI * 0.5;
    log.position.set(zkX - 1.5 + Math.cos(a) * 3.1, zkTopY + 0.28, zkZ + Math.sin(a) * 3.1);
    grp.add(log);
  }
  addGazebo(zkX - 8.5, zkTopY, zkZ - 6.5, 3.2);
  const teleStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.14, 1.35, 6)), darkSteelMat);
  teleStand.position.set(zkX + 14.2, zkTopY + 0.9, zkZ + 2.5);
  const teleTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 1.0, 8)), bronzeMat);
  teleTube.rotation.z = -Math.PI * 0.44;
  teleTube.position.set(zkX + 14.4, zkTopY + 1.62, zkZ + 2.5);
  grp.add(teleStand, teleTube);
  const zkSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.35, 1.6, 9.6)),
    makeSignMat('ЗАМКОВА ГОРА', 'Дороги: Поділ · Андріївський · Зоо', '#0f172a', '#fbbf24', '#f97316', 0.65),
  );
  zkSign.position.set(zkX + 15.6, zkTopY + 4.4, zkZ);
  grp.add(zkSign);
  addLamp(zkX + 10, zkTopY, zkZ - 6.5, 22);
  addLamp(zkX + 10, zkTopY, zkZ + 6.5, 22);
  [[-6, 9], [2, -10], [-10, 4], [4, 10]].forEach(([ox, oz]) => addPine(zkX + ox, zkTopY, zkZ + oz, 1.15));

  // =========================================================================
  // 6. ОСТРІВ МУРОМЕЦЬ (X-PARK) — WIDENED 34m SKI HILL (x: 160..194) WITH
  //    CHAIRLIFT MOUNTED DIRECTLY ON ITS RIGHT SHOULDER (liftX=188.5)!
  // =========================================================================
  const xpX = 190;
  const xpZ = 309;
  const xpGround = new THREE.Mesh(track(new THREE.BoxGeometry(92, 1.2, 92)), mats.snowMat);
  xpGround.position.set(xpX, -0.6, xpZ);
  xpGround.receiveShadow = true;
  grp.add(xpGround);

  const hillTopY = 12.0;
  const hillZTop = 278;
  const hillZBot = 314;
  const hillRunLen = hillZBot - hillZTop;
  const hillSlopeAng = Math.atan2(hillTopY, hillRunLen);
  const hillWidth = 34; // x: 160..194 — encompasses both ski lanes AND the chairlift!
  const hillCenterX = 177;

  // Crisp procedural Alpine Rock + Snow Side Cliff Material (fixes untextured ExtrudeGeometry flanks!)
  const makeHillSideMat = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Stratified granite rock cliff base
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#e2e8f0');
      grad.addColorStop(0.22, '#94a3b8');
      grad.addColorStop(0.55, '#475569');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
      // Rock strata & cracks
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 41, 59, 0.35)' : 'rgba(203, 213, 225, 0.25)';
        ctx.fillRect((i * 47) % 512, 42 + (i * 23) % 200, 38 + (i % 54), 6 + (i % 8));
      }
      // Heavy snow cornice along top lip
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(512, 0);
      for (let x = 512; x >= 0; x -= 32) {
        ctx.lineTo(x, 34 + Math.sin(x * 0.08) * 14);
      }
      ctx.closePath();
      ctx.fill();
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(3, 1);
    tex.anisotropy = 4;
    return makeMat({
      color: 0xffffff,
      map: tex,
      bumpMap: tex,
      bumpScale: 0.14,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
  };
  const makeSnowSlopeMat = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#e8f1fa';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(186,214,242,0.32)';
        ctx.fillRect(0, (i * 19) % 256, 256, 4 + (i % 5));
      }
    }
    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.anisotropy = 4;
    return makeMat({
      color: 0xffffff,
      map: tex,
      bumpMap: tex,
      bumpScale: 0.06,
      roughness: 0.84,
      side: THREE.DoubleSide,
    });
  };
  const hillSideMat = makeHillSideMat();
  const hillSlopeMat = makeSnowSlopeMat();

  const hillShape = new THREE.Shape();
  hillShape.moveTo(0, 0);
  hillShape.lineTo(hillRunLen + 8, 0);
  hillShape.lineTo(8, hillTopY);
  hillShape.lineTo(0, hillTopY);
  hillShape.closePath();
  const hillGeo = track(new THREE.ExtrudeGeometry(hillShape, { depth: hillWidth, bevelEnabled: false }));
  hillGeo.rotateY(-Math.PI * 0.5);
  const hillMesh = new THREE.Mesh(hillGeo, hillSideMat);
  hillMesh.position.set(hillCenterX + hillWidth * 0.5, 0, hillZTop - 8);
  hillMesh.receiveShadow = true;
  hillMesh.castShadow = true;
  grp.add(hillMesh);

  // Explicit crisp snow slope deck covering the ski run & chairlift face
  // Kept slightly inset at the bottom (y >= 0.06) with polygonOffset so it never sinks into xpGround or Z-fights hillMesh
  const slopeLen = Math.hypot(hillRunLen, hillTopY);
  hillSlopeMat.polygonOffset = true;
  hillSlopeMat.polygonOffsetFactor = -1;
  hillSlopeMat.polygonOffsetUnits = -1;
  const slopeOverlay = new THREE.Mesh(
    track(new THREE.PlaneGeometry(hillWidth + 0.1, slopeLen - 0.15)),
    hillSlopeMat,
  );
  slopeOverlay.position.set(hillCenterX, hillTopY * 0.5 + 0.08, (hillZTop + hillZBot) * 0.5);
  slopeOverlay.rotation.x = -Math.PI * 0.5 + hillSlopeAng;
  slopeOverlay.receiveShadow = true;
  grp.add(slopeOverlay);

  // Textured retaining timber & alpine rock flank panels on BOTH sides (x=160 & x=194) + back wall
  const buildTriSide = (px: number, mirrorSign: number) => {
    const triGeo = track(new THREE.BufferGeometry());
    const verts = new Float32Array([
      0, 0, 0,
      hillRunLen + 8, 0, 0,
      8, hillTopY, 0,
      0, 0, 0,
      8, hillTopY, 0,
      0, hillTopY, 0,
    ]);
    const uvs = new Float32Array([
      0, 0,
      1, 0,
      0.18, 1,
      0, 0,
      0.18, 1,
      0, 1,
    ]);
    triGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    triGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    triGeo.computeVertexNormals();
    triGeo.rotateY(-Math.PI * 0.5);
    const m = new THREE.Mesh(triGeo, hillSideMat);
    m.position.set(px + mirrorSign * 0.08, 0, hillZTop - 8);
    m.receiveShadow = true;
    grp.add(m);
  };
  buildTriSide(hillCenterX - hillWidth * 0.5, -1);
  buildTriSide(hillCenterX + hillWidth * 0.5, 1);

  const backCliff = new THREE.Mesh(track(new THREE.BoxGeometry(hillWidth + 0.3, hillTopY, 0.4)), hillSideMat);
  backCliff.position.set(hillCenterX, hillTopY * 0.5, hillZTop - 8.1);
  backCliff.receiveShadow = true;
  grp.add(backCliff);

  // Dual ski/tubing lanes on left & center (x: 161..183), trimmed so bottoms sit flush above xpGround
  [161.2, 172.0, 182.8].forEach((lx, li) => {
    const laneStripe = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.4, 0.22, slopeLen - 0.6)),
      li === 1 ? redPaintMat : neonCyanMat,
    );
    laneStripe.position.set(lx, hillTopY * 0.5 + 0.2, (hillZTop + hillZBot) * 0.5);
    laneStripe.rotation.x = hillSlopeAng;
    grp.add(laneStripe);
  });

  // Summit Wooden Launch Deck spanning full hill width at y = 12.0m (top surface at y = 12.405)
  const launchDeckTopY = hillTopY + 0.405;
  const launchDeck = new THREE.Mesh(track(new THREE.BoxGeometry(hillWidth, 0.45, 7.6)), mats.warmWoodMat);
  launchDeck.position.set(hillCenterX, hillTopY + 0.18, hillZTop - 3.6);
  const launchRail = new THREE.Mesh(track(new THREE.BoxGeometry(hillWidth, 1.1, 0.24)), mats.darkIronMat);
  launchRail.position.set(hillCenterX, hillTopY + 0.9, hillZTop - 7.3);
  grp.add(launchDeck, launchRail);
  addLamp(hillCenterX - 14, hillTopY, hillZTop - 5, 24);
  addLamp(hillCenterX + 14, hillTopY, hillZTop - 5, 24);

  // REAL INCLINED CHAIRLIFT mounted right ON the hill's right flank (liftX = 188.5, well inside 160..194!)
  const liftX = 188.5;
  const liftBotZ = 326;
  const liftTopZ = hillZTop - 2; // 276
  const liftBotPos = new THREE.Vector3(liftX, 4.2, liftBotZ); // cable Y = 5.0
  const liftTopPos = new THREE.Vector3(liftX, hillTopY + 4.4, liftTopZ); // cable Y = 17.2
  const liftCableOffsetY = 0.8;
  const cableYAtZ = (z: number) => {
    const u = (liftBotZ - z) / (liftBotZ - liftTopZ);
    return THREE.MathUtils.lerp(liftBotPos.y + liftCableOffsetY, liftTopPos.y + liftCableOffsetY, u);
  };

  // Bottom boarding platform (low concrete pad with crisp yellow safety border — zero Z-fighting with xpGround!)
  const botPadH = 0.14;
  const botPad = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, botPadH, 6.2)), concreteMat);
  botPad.position.set(liftX, botPadH * 0.5, liftBotZ);
  botPad.receiveShadow = true;
  const botPadBorder = new THREE.Mesh(track(new THREE.BoxGeometry(6.35, 0.06, 6.35)), yellowHazardMat);
  botPadBorder.position.set(liftX, 0.03, liftBotZ);
  grp.add(botPad, botPadBorder);

  const towerSpecs = [
    // Bottom station tower resting cleanly ON TOP of the concrete boarding pad
    { x: liftX, baseY: botPadH, footH: 0.65, footSink: 0.0, z: liftBotZ },
    // Middle slope tower anchored solidly inside the hill slope with a level platform cap above slope surface
    { x: liftX, baseY: 6.55, footH: 2.0, footSink: 1.0, z: 296 },
    // Summit tower resting cleanly ON TOP of launchDeck (no Z-fighting!)
    { x: liftX, baseY: launchDeckTopY, footH: 0.55, footSink: 0.0, z: liftTopZ },
  ];
  towerSpecs.forEach((tw) => {
    const cableY = cableYAtZ(tw.z);
    const barY = cableY - 0.34;
    const footTopY = tw.baseY + (tw.footH - tw.footSink);
    const poleH = Math.max(0.6, barY - footTopY);

    const footing = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, tw.footH, 1.6)), darkConcreteMat);
    footing.position.set(tw.x, tw.baseY + tw.footH * 0.5 - tw.footSink, tw.z);
    footing.castShadow = true;
    footing.receiveShadow = true;

    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.36, poleH, 8)), darkSteelMat);
    pole.position.set(tw.x, footTopY + poleH * 0.5, tw.z);
    pole.castShadow = true;

    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.32, 0.36)), yellowHazardMat);
    bar.position.set(tw.x, barY, tw.z);
    bar.castShadow = true;

    // Twin pulley sheaves mounted flush on top of crossbar centered EXACTLY on the cable height
    [-1.4, 1.4].forEach((ox) => {
      const bracket = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.28, 0.28)), darkSteelMat);
      bracket.position.set(tw.x + ox, barY + 0.24, tw.z);
      const sheave = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12)), pipeSilverMat);
      sheave.rotation.z = Math.PI * 0.5;
      sheave.position.set(tw.x + ox, cableY, tw.z);
      grp.add(bracket, sheave);
    });

    grp.add(footing, pole, bar);
  });

  // Horizontal return bullwheels at bottom & top stations so the cables loop naturally instead of ending in air
  [
    { z: liftBotZ, y: liftBotPos.y + liftCableOffsetY },
    { z: liftTopZ, y: liftTopPos.y + liftCableOffsetY },
  ].forEach((st) => {
    const wheel = new THREE.Mesh(track(new THREE.TorusGeometry(1.4, 0.09, 8, 22)), darkSteelMat);
    wheel.rotation.x = Math.PI * 0.5;
    wheel.position.set(liftX, st.y, st.z);
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 12)), yellowHazardMat);
    hub.position.set(liftX, st.y, st.z);
    grp.add(wheel, hub);
  });

  [-1.4, 1.4].forEach((ox) => {
    const cCurve = new THREE.LineCurve3(
      liftBotPos.clone().add(new THREE.Vector3(ox, liftCableOffsetY, 0)),
      liftTopPos.clone().add(new THREE.Vector3(ox, liftCableOffsetY, 0)),
    );
    const cMesh = new THREE.Mesh(track(new THREE.TubeGeometry(cCurve, 8, 0.06, 6, false)), pipeSilverMat);
    grp.add(cMesh);
  });
  const liftChairs: Array<{ g: THREE.Group; offset: number; side: number }> = [];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const clamp = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.18, 0.26)), yellowHazardMat);
    clamp.position.y = -0.02;
    const hanger = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 5)), darkSteelMat);
    hanger.position.y = -1.0;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.25, 0.8)), i % 2 === 0 ? redPaintMat : blueSteelMat);
    seat.position.y = -2.0;
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.85, 0.16)), i % 2 === 0 ? redPaintMat : blueSteelMat);
    back.position.set(0, -1.58, -0.35);
    cg.add(clamp, hanger, seat, back);
    grp.add(cg);
    liftChairs.push({ g: cg, offset: (i % 3) / 3, side: i < 3 ? -1.4 : 1.4 });
  }

  // Steaming Hot Outdoor Wooden Tub
  const tubX = xpX + 22;
  const tubZ = xpZ + 14;
  const tubPatio = new THREE.Mesh(track(new THREE.CylinderGeometry(5.6, 5.9, 0.25, 18)), mats.graniteMat);
  tubPatio.position.set(tubX, 0.12, tubZ);
  const tubWood = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.1, 1.55, 16)), darkWoodMat);
  tubWood.position.set(tubX, 0.95, tubZ);
  const tubWater = new THREE.Mesh(track(new THREE.CylinderGeometry(2.95, 2.95, 0.2, 16)), waterGlowMat);
  tubWater.position.set(tubX, 1.68, tubZ);
  const tubRim = new THREE.Mesh(track(new THREE.TorusGeometry(3.2, 0.22, 8, 22)), mats.warmWoodMat);
  tubRim.rotation.x = Math.PI * 0.5;
  tubRim.position.set(tubX, 1.75, tubZ);
  const tubFire = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.7, 0.6)), fireMat);
  tubFire.position.set(tubX, 0.45, tubZ + 3.25);
  grp.add(tubPatio, tubWood, tubWater, tubRim, tubFire);
  fireMeshes.push({ mesh: tubFire, phase: 2.3 });
  addSteamEmitter(tubX, 2.2, tubZ, 7, 9.5, 1.6);
  registerLight(tubX, 2.8, tubZ, 0x38bdf8, 3.0, 22, 1.2, 0.8);
  registerLight(tubX, 0.9, tubZ + 3.5, 0xff7b24, 2.4, 14, 1.3, 0.3);

  // 5 Snow-Kiting Foil Sails (shifted south clear of the bottom chairlift station at z=326)
  const kiteColors = [0xf43f5e, 0x0ea5e9, 0xfacc15, 0x10b981, 0xa855f7];
  const snowKites: Array<{ g: THREE.Group; cx: number; cz: number; phase: number }> = [];
  for (let i = 0; i < 5; i++) {
    const kg = new THREE.Group();
    const kMat = makeMat({ color: kiteColors[i], emissive: kiteColors[i], emissiveIntensity: 0.25, side: THREE.DoubleSide, roughness: 0.4 });
    const kArc = new THREE.Mesh(track(new THREE.CylinderGeometry(2.8, 2.8, 1.8, 10, 1, true, 0, Math.PI)), kMat);
    kArc.rotation.z = Math.PI * 0.5;
    kArc.position.y = 10.5;
    const kLine = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 9.5, 4)), whitePaintMat);
    kLine.position.y = 5.4;
    const rider = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.4, 0.35)), darkSteelMat);
    rider.position.y = 0.7;
    kg.add(kArc, kLine, rider);
    grp.add(kg);
    snowKites.push({ g: kg, cx: xpX - 16 + i * 9, cz: xpZ + 36 - (i % 2) * 2, phase: i * 1.15 });
  }

  // X-Park Clubhouse + Sign
  const xpCabin = new THREE.Mesh(track(new THREE.BoxGeometry(14, 5.4, 10)), mats.warmWoodMat);
  xpCabin.position.set(xpX + 22, 2.7, xpZ - 12);
  const xpRoof = new THREE.Mesh(track(new THREE.ConeGeometry(10.8, 3.2, 4)), darkSteelMat);
  xpRoof.rotation.y = Math.PI * 0.25;
  xpRoof.position.set(xpX + 22, 6.8, xpZ - 12);
  const xpSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.2, 1.9, 0.35)),
    makeSignMat('X-PARK · МУРОМЕЦЬ', 'Гірка 12м · Підйомник · Гарячий Чан', '#0f172a', '#a3e635', '#38bdf8', 0.65),
  );
  xpSign.position.set(xpX + 22, 5.9, xpZ - 6.8);
  grp.add(xpCabin, xpRoof, xpSign);
  colliders.push({ minX: xpX + 14.8, maxX: xpX + 29.2, minZ: xpZ - 17.2, maxZ: xpZ - 6.8 });
  addLamp(xpX + 14, 0, xpZ + 4, 24);
  addLamp(xpX + 32, 0, xpZ + 4, 24);
  addPine(xpX - 38, 0, xpZ - 26, 1.25);
  addPine(xpX - 38, 0, xpZ + 24, 1.2);
  addPine(xpX + 38, 0, xpZ - 28, 1.3);
  addPine(xpX + 38, 0, xpZ + 28, 1.15);

  shopZones.push({
    x: xpX + 22,
    y: 0,
    z: xpZ - 3.5,
    radius: 5.5,
    info: {
      shopId: 'xpark_cafe',
      title: 'X-Park · Острів Муромець',
      cashierName: 'Інструктор Денис',
      items: [
        { id: 'xp_chan', name: 'Квиток у гарячий Чан на морозі', price: 180, hpRestore: 65, kind: 'ticket' },
        { id: 'xp_lift', name: 'Скі-пас на підйомник (день)', price: 150, hpRestore: 0, kind: 'ticket' },
        { id: 'xp_tea', name: 'Гарячий чай екстремала', price: 60, hpRestore: 30, kind: 'drink' },
        { id: 'xp_hotdog', name: 'Сніговий хот-дог BBQ', price: 85, hpRestore: 40, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 7. МАМАЄВА СЛОБОДА — MOVED COMPLETELY CLEAR OF SHEVCHENKO/KNU HILL!
  //    New flat open location: msX = -362, msZ = 200 (x: -428..-296, z: 134..266)
  // =========================================================================
  const msX = -362;
  const msZ = 200;
  const msGround = new THREE.Mesh(track(new THREE.BoxGeometry(132, 1.2, 132)), mats.snowMat);
  msGround.position.set(msX, -0.6, msZ);
  msGround.receiveShadow = true;
  grp.add(msGround);

  // Completely open cobblestone road from Mamayeva Sloboda Gate (x=-372..-266) — stops strictly west of Kyiv Zoo!
  const msEntryRoad = new THREE.Mesh(track(new THREE.BoxGeometry(106, 0.14, 12.0)), mats.plazaMat);
  msEntryRoad.position.set(-319, 0.06, msZ);
  msEntryRoad.receiveShadow = true;
  // Crisp dark asphalt city connector running straight to north bypass (x: -312..-268)
  const msAsphaltW = new THREE.Mesh(track(new THREE.BoxGeometry(44, 0.16, 9.6)), darkConcreteMat);
  msAsphaltW.position.set(-290, 0.09, msZ);
  msAsphaltW.receiveShadow = true;
  const msDashW = new THREE.Mesh(track(new THREE.BoxGeometry(40, 0.04, 0.28)), yellowHazardMat);
  msDashW.position.set(-290, 0.19, msZ);
  // Clean bypass road north & east around Kyiv Zoo (x: -266..-182, z: 203..281) — zero clipping or Z-fighting!
  const msBypassNorth = new THREE.Mesh(track(new THREE.BoxGeometry(98, 0.18, 9.6)), darkConcreteMat);
  msBypassNorth.position.set(-219, 0.09, 196.0);
  msBypassNorth.receiveShadow = true;
  const msBypassNorthDash = new THREE.Mesh(track(new THREE.BoxGeometry(92, 0.04, 0.28)), yellowHazardMat);
  msBypassNorthDash.position.set(-219, 0.19, 196.0);
  const msBypassEast = new THREE.Mesh(track(new THREE.BoxGeometry(9.6, 0.18, 52)), darkConcreteMat);
  msBypassEast.position.set(-174.5, 0.06, 222); // top 0.15 vs msBypassNorth 0.18
  msBypassEast.receiveShadow = true;
  const msBypassEastDash = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.04, 44)), yellowHazardMat);
  msBypassEastDash.position.set(-174.5, 0.16, 222);
  // Sidewalks & curb posts + lamps & directional sign «До Києва →»
  const msDirSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.35, 1.5, 8.2)),
    makeSignMat('ДО КИЄВА →', 'Зоопарк · Метро Політехнічна', '#0f172a', '#fde68a', '#38bdf8', 0.65),
  );
  msDirSign.position.set(-274, 3.2, msZ - 6.8);
  grp.add(msEntryRoad, msAsphaltW, msDashW, msBypassNorth, msBypassNorthDash, msBypassEast, msBypassEastDash, msDirSign);
  for (let rx = -284; rx <= -234; rx += 24) {
    addLamp(rx, 0.08, msZ - 6.0, 22);
    addLamp(rx, 0.08, msZ + 6.0, 22);
    addPine(rx + 10, 0.08, msZ - 11, 1.15);
    addPine(rx + 10, 0.08, msZ + 11, 1.1);
  }
  addLamp(-216, 0.08, 191.5, 22);
  addLamp(-192, 0.08, 191.5, 22);
  addLamp(-169.5, 0.08, 212, 22);
  addLamp(-169.5, 0.08, 232, 22);

  // Wooden Palisade (Частокол) perimeter with WIDE 18m CLEAR EAST GATE (z: 191..209)
  const stakeGeo = track(new THREE.CylinderGeometry(0.18, 0.24, 3.6, 6));
  const stakePts: Array<[number, number]> = [];
  for (let x = -422; x <= -302; x += 2.2) {
    stakePts.push([x, 140]);
    stakePts.push([x, 260]);
  }
  for (let z = 142; z <= 258; z += 2.2) {
    stakePts.push([-422, z]);
    if (z < msZ - 9.2 || z > msZ + 9.2) stakePts.push([-302, z]);
  }
  const stakeInst = new THREE.InstancedMesh(stakeGeo, darkWoodMat, stakePts.length);
  const sDummy = new THREE.Object3D();
  stakePts.forEach(([sx, sz], i) => {
    sDummy.position.set(sx, 1.8, sz);
    sDummy.scale.set(1, 0.92 + (i % 4) * 0.06, 1);
    sDummy.updateMatrix();
    stakeInst.setMatrixAt(i, sDummy.matrix);
  });
  stakeInst.instanceMatrix.needsUpdate = true;
  stakeInst.computeBoundingSphere();
  grp.add(stakeInst);

  // Watchtower East Gate Arch («Козацька Брама»)
  [-11.2, 11.2].forEach((oz) => {
    const tower = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 8.2, 3.8)), darkWoodMat);
    tower.position.set(-302, 4.1, msZ + oz);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(3.4, 2.8, 4)), thatchMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.set(-302, 9.6, msZ + oz);
    grp.add(tower, roof);
  });
  const msArchBeam = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.85, 22.8)), darkWoodMat);
  msArchBeam.position.set(-302, 7.6, msZ);
  const msSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.4, 2.2, 14.0)),
    makeSignMat('МАМАЄВА СЛОБОДА', 'Козацька церква · Млин · Корчма', '#27170e', '#fde68a', '#f59e0b', 0.62),
  );
  msSign.position.set(-301.2, 7.6, msZ);
  grp.add(msArchBeam, msSign);

  // 3-Domed Wooden Cossack Church
  const chX = -364;
  const chZ = 170;
  const chMain = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 9.5, 16)), darkWoodMat);
  chMain.position.set(chX, 4.75, chZ);
  chMain.castShadow = true;
  grp.add(chMain);
  [-5.2, 0, 5.2].forEach((dz, di) => {
    const h = di === 1 ? 14.2 : 11.2;
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 2.3, 3.6, 8)), darkWoodMat);
    drum.position.set(chX, h - 2.2, chZ + dz);
    const dome = new THREE.Mesh(track(new THREE.SphereGeometry(2.4, 12, 10)), copperRoofMat);
    dome.position.set(chX, h + 0.3, chZ + dz);
    const cross = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.4, 0.22)), mats.goldMat);
    cross.position.set(chX, h + 3.4, chZ + dz);
    grp.add(drum, dome, cross);
  });
  colliders.push({ minX: chX - 5.5, maxX: chX + 5.5, minZ: chZ - 8.2, maxZ: chZ + 8.2 });

  // 6 Whitewashed Thatched-Roof «Мазанка» Huts
  [
    [-400, 166, 0.15], [-404, 220, 0], [-394, 242, -0.2],
    [-336, 166, -0.2], [-332, 238, 0.1], [-362, 240, 0],
  ].forEach(([hx, hz, rot]) => {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, hz);
    hg.rotation.y = rot;
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(8.2, 3.4, 5.8)), whitePaintMat);
    wall.position.y = 1.7;
    wall.castShadow = true;
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(5.9, 3.6, 4)), thatchMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = 5.1;
    const win = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.0, 0.15)), mats.warmGlassMat);
    win.position.set(-1.6, 1.9, 2.95);
    const win2 = win.clone();
    win2.position.x = 1.6;
    hg.add(wall, roof, win, win2);
    grp.add(hg);
  });

  // Spinning Wooden Windmill («Вітряк»)
  const millX = -396;
  const millZ = 228;
  const millBody = new THREE.Mesh(track(new THREE.CylinderGeometry(2.1, 3.8, 12.2, 8)), darkWoodMat);
  millBody.position.set(millX, 6.1, millZ);
  const millCap = new THREE.Mesh(track(new THREE.ConeGeometry(2.8, 2.8, 8)), thatchMat);
  millCap.position.set(millX, 13.5, millZ);
  const millBlades = new THREE.Group();
  millBlades.position.set(millX + 2.4, 10.6, millZ);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 5.8, 1.4)), mats.warmWoodMat);
    arm.position.set(0, Math.cos(a) * 2.9, Math.sin(a) * 2.9);
    arm.rotation.x = a;
    millBlades.add(arm);
  }
  grp.add(millBody, millCap, millBlades);

  // Cossack Campfire & Tavern
  addCampfire(-358, 0.08, 216, 1.15);
  addBench(-354, 0.08, 216, Math.PI * 0.5);
  addBench(-362, 0.08, 216, Math.PI * 0.5);
  addLamp(-292, 0.08, msZ - 7.5, 22);
  addLamp(-292, 0.08, msZ + 7.5, 22);
  addLamp(-322, 0.08, msZ - 7.5, 22);
  addLamp(-322, 0.08, msZ + 7.5, 22);
  addLamp(-364, 0.08, 186, 24);
  [[-412, 152, 1.2], [-410, 248, 1.25], [-318, 152, 1.15], [-318, 248, 1.2]].forEach(([px, pz, sc]) => addPine(px, 0, pz, sc));

  // === INTERESTING VILLAGE ATTRACTIONS AT MAMAYEVA SLOBODA ===
  // 1) Cossack Village Pond with real rippling blue water, wooden footbridge & 4 swimming ducks!
  const msPondX = -334;
  const msPondZ = 216;
  const msPond = new THREE.Mesh(track(new THREE.CylinderGeometry(10.5, 10.5, 0.18, 22)), poolWaterMat);
  msPond.position.set(msPondX, 0.04, msPondZ);
  const msPondRim = new THREE.Mesh(track(new THREE.TorusGeometry(10.6, 0.32, 7, 26)), mats.graniteMat);
  msPondRim.rotation.x = Math.PI * 0.5;
  msPondRim.position.set(msPondX, 0.14, msPondZ);
  const msBridge = new THREE.Mesh(track(new THREE.BoxGeometry(16, 0.28, 2.8)), mats.warmWoodMat);
  msBridge.position.set(msPondX, 0.55, msPondZ);
  grp.add(msPond, msPondRim, msBridge);
  const msDucks: Array<{ g: THREE.Group; phase: number }> = [];
  for (let i = 0; i < 4; i++) {
    const dg = new THREE.Group();
    const dBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 8, 6)), i % 2 === 0 ? whitePaintMat : bronzeMat);
    dBody.scale.set(0.85, 0.7, 1.3);
    const dHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 7, 5)), copperRoofMat);
    dHead.position.set(0, 0.22, 0.24);
    dg.add(dBody, dHead);
    grp.add(dg);
    msDucks.push({ g: dg, phase: (i / 4) * Math.PI * 2 });
  }

  // 2) Traditional Wooden Village Well («Криниця-журавель»)
  const wellX = -352;
  const wellZ = 188;
  const wellBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.3, 1.4, 1.2, 8)), darkWoodMat);
  wellBase.position.set(wellX, 0.6, wellZ);
  const wellRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.1, 1.5, 4)), thatchMat);
  wellRoof.rotation.y = Math.PI * 0.25;
  wellRoof.position.set(wellX, 3.2, wellZ);
  [-1.0, 1.0].forEach((ox) => {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 6)), darkWoodMat);
    post.position.set(wellX + ox, 1.9, wellZ);
    grp.add(post);
  });
  const wellSweep = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 6)), darkWoodMat);
  wellSweep.rotation.z = 1.15;
  wellSweep.position.set(wellX + 1.4, 3.6, wellZ);
  grp.add(wellBase, wellRoof, wellSweep);

  // 3) Blacksmith Forge («Кузня») with glowing hearth fire, anvil & chimney smoke!
  const forgeX = -384;
  const forgeZ = 184;
  const forgeShed = new THREE.Mesh(track(new THREE.BoxGeometry(8.5, 4.0, 6.2)), darkWoodMat);
  forgeShed.position.set(forgeX, 2.0, forgeZ);
  const forgeRoof = new THREE.Mesh(track(new THREE.ConeGeometry(6.2, 2.8, 4)), darkSteelMat);
  forgeRoof.rotation.y = Math.PI * 0.25;
  forgeRoof.position.set(forgeX, 5.2, forgeZ);
  const forgeChim = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 7.2, 1.4)), darkConcreteMat);
  forgeChim.position.set(forgeX + 3.2, 3.6, forgeZ - 1.5);
  const anvil = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.75, 0.55)), darkSteelMat);
  anvil.position.set(forgeX + 5.2, 0.65, forgeZ + 2.2);
  grp.add(forgeShed, forgeRoof, forgeChim, anvil);
  addCampfire(forgeX + 4.4, 0.12, forgeZ + 0.5, 0.7);
  addSteamEmitter(forgeX + 3.2, 7.4, forgeZ - 1.5, 4, 10.0, 1.1);

  // 4) Horse Paddock, 3 Cossack Horses & Parked Wooden Sleigh («Сани»)
  const padX = -324;
  const padZ = 180;
  [
    [0, -7, 16, 0.2], [0, 7, 16, 0.2], [-8, 0, 0.2, 14], [8, 0, 0.2, 14],
  ].forEach(([ox, oz, w, d]) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.18, d)), mats.warmWoodMat);
    rail.position.set(padX + ox, 0.9, padZ + oz);
    grp.add(rail);
  });
  const msHorses: Array<{ g: THREE.Group; phase: number }> = [];
  const horseColors = [0x6b3e26, 0xf1ede4, 0x3b2416];
  [[-3, -2], [2.5, 1.5], [0, -3.5]].forEach(([ox, oz], hi) => {
    const hg = new THREE.Group();
    hg.position.set(padX + ox, 0, padZ + oz);
    hg.rotation.y = hi * 1.9;
    const hMat = makeMat({ color: horseColors[hi], roughness: 0.85 });
    const hBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.78, 1.85)), hMat);
    hBody.position.y = 1.15;
    const hNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.85, 0.48)), hMat);
    hNeck.position.set(0, 1.65, 0.85);
    hNeck.rotation.x = 0.42;
    const hHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.36, 0.65)), hMat);
    hHead.position.set(0, 1.95, 1.2);
    [[-0.25, 0.68], [0.25, 0.68], [-0.25, -0.68], [0.25, -0.68]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.07, 0.95, 5)), hMat);
      leg.position.set(lx, 0.48, lz);
      hg.add(leg);
    });
    hg.add(hBody, hNeck, hHead);
    grp.add(hg);
    msHorses.push({ g: hg, phase: hi * 1.4 });
  });
  // Decorative wooden sleigh parked beside gate plaza
  const sleigh = new THREE.Group();
  sleigh.position.set(-338, 0.08, 198);
  sleigh.rotation.y = -0.35;
  const slBed = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.75, 3.6)), redPaintMat);
  slBed.position.y = 0.68;
  [-0.85, 0.85].forEach((ox) => {
    const runner = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.14, 4.1)), bronzeMat);
    runner.position.set(ox, 0.14, 0);
    sleigh.add(runner);
  });
  sleigh.add(slBed);
  grp.add(sleigh);

  // 5) Archery Targets & 3 Folk Market Stalls (Honey, Pottery, Pies)
  [0, 1, 2].forEach((ti) => {
    const tx = -384 + ti * 3.4;
    const tz = 212;
    const stand = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.8, 0.16)), darkWoodMat);
    stand.position.set(tx, 0.9, tz);
    const target = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.25, 12)), thatchMat);
    target.rotation.x = Math.PI * 0.5;
    target.position.set(tx, 1.35, tz);
    const bull = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 0.29, 10)), redPaintMat);
    bull.rotation.x = Math.PI * 0.5;
    bull.position.set(tx, 1.35, tz);
    grp.add(stand, target, bull);
  });

  ([
    [-348, 224, redPaintMat],
    [-362, 228, blueSteelMat],
    [-376, 224, neonAmberMat],
  ] as Array<[number, number, THREE.MeshStandardMaterial]>).forEach(([mx, mz, awningMat]) => {
    const stall = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 1.1, 2.2)), mats.warmWoodMat);
    stall.position.set(mx, 0.55, mz);
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.22, 2.8)), awningMat);
    roof.position.set(mx, 2.9, mz);
    [-2.0, 2.0].forEach((ox) => {
      const p = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 6)), darkWoodMat);
      p.position.set(mx + ox, 1.4, mz);
      grp.add(p);
    });
    grp.add(stall, roof);
  });

  // 6) Warm Festive Lantern Garlands across the village square
  for (let gi = 0; gi < 3; gi++) {
    const gx = -372 + gi * 18;
    const pN = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 6.2, 6)), darkWoodMat);
    pN.position.set(gx, 3.1, 184);
    const pS = pN.clone();
    pS.position.z = 216;
    grp.add(pN, pS);
    for (let b = 0; b < 7; b++) {
      const bz = 184 + (b / 6) * 32;
      const sag = Math.sin((b / 6) * Math.PI) * 1.1;
      const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 6, 5)), b % 2 === 0 ? neonAmberMat : redPaintMat);
      bulb.position.set(gx, 6.0 - sag, bz);
      grp.add(bulb);
    }
  }

  // 7) 8 Lively Walking Cossack Villagers
  const msNpcs: Array<{ g: THREE.Group; cx: number; cz: number; r: number; speed: number; phase: number }> = [];
  const cossackCoats = [redPaintMat, blueSteelMat, whitePaintMat, neonAmberMat];
  for (let i = 0; i < 8; i++) {
    const ng = new THREE.Group();
    const coat = new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.86, 0.36)), cossackCoats[i % 4]);
    coat.position.y = 0.96;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 7, 6)), skinMat);
    head.position.y = 1.62;
    const hat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.21, 0.28, 8)), darkSteelMat);
    hat.position.y = 1.82;
    const legs = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.56, 0.24)), redPaintMat);
    legs.position.y = 0.28;
    ng.add(coat, head, hat, legs);
    grp.add(ng);
    msNpcs.push({
      g: ng,
      cx: i < 4 ? -358 : -346,
      cz: i < 4 ? 200 : 218,
      r: 7 + (i % 3) * 3.5,
      speed: 0.32 + (i % 3) * 0.08,
      phase: (i / 8) * Math.PI * 2,
    });
  }

  shopZones.push({
    x: -362,
    y: 0,
    z: 234.5,
    radius: 6.0,
    info: {
      shopId: 'sloboda_korchma',
      title: 'Корчма «Мамаєва Слобода»',
      cashierName: 'Шинкарка Одарка',
      items: [
        { id: 'ms_varenyky', name: 'Вареники з вишнею та сметаною', price: 95, hpRestore: 46, kind: 'food' },
        { id: 'ms_borsch', name: 'Козацький борщ із пампушками', price: 115, hpRestore: 56, kind: 'food' },
        { id: 'ms_uzvar', name: 'Домашній гарячий узвар', price: 45, hpRestore: 24, kind: 'drink' },
        { id: 'ms_wreath', name: 'Український віночок для Насті', price: 225, hpRestore: 0, kind: 'gift', giftId: 'roses' },
      ],
    },
  });

  const _tmpLift = new THREE.Vector3();

  return {
    update: (dt, elapsedSec) => {
      // Animate real rippling blue water on Kyiv Sea, approach filler & village ponds!
      seaWaterTex.offset.x += dt * 0.045;
      seaWaterTex.offset.y += dt * 0.025;
      approachWaterTex.offset.x += dt * 0.032;
      approachWaterTex.offset.y += dt * 0.018;
      poolWaterTex.offset.x -= dt * 0.024;
      poolWaterTex.offset.y += dt * 0.015;

      // Animate Mamayeva Sloboda swimming ducks, nodding horses & walking Cossacks
      for (let i = 0; i < msDucks.length; i++) {
        const d = msDucks[i];
        const a = elapsedSec * 0.45 + d.phase;
        d.g.position.set(msPondX + Math.cos(a) * 5.2, 0.22 + Math.sin(elapsedSec * 3.0 + d.phase) * 0.03, msPondZ + Math.sin(a) * 5.2);
        d.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      }
      for (let i = 0; i < msHorses.length; i++) {
        msHorses[i].g.position.y = Math.abs(Math.sin(elapsedSec * 1.4 + msHorses[i].phase)) * 0.04;
      }
      for (let i = 0; i < msNpcs.length; i++) {
        const n = msNpcs[i];
        const a = elapsedSec * n.speed + n.phase;
        n.g.position.set(n.cx + Math.cos(a) * n.r, Math.abs(Math.sin(elapsedSec * 5.5 + n.phase)) * 0.04, n.cz + Math.sin(a) * n.r);
        n.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      }

      // Gentle buoyancy bobbing for yachts & Mezhyhirya wooden galleon
      for (let i = 0; i < yachts.length; i++) {
        const y = yachts[i];
        y.g.position.y = y.baseY + Math.sin(elapsedSec * 1.4 + y.phase) * 0.14;
        y.g.rotation.z = y.baseRotZ + Math.sin(elapsedSec * 1.1 + y.phase) * 0.04;
      }
      galGrp.position.y = -0.05 + Math.sin(elapsedSec * 1.1) * 0.14;
      galGrp.rotation.z = Math.sin(elapsedSec * 0.85) * 0.022;
      for (let i = 0; i < mezBoats.length; i++) {
        const mb = mezBoats[i];
        mb.g.position.y = -0.02 + Math.sin(elapsedSec * 1.6 + mb.phase) * 0.09;
        mb.g.rotation.z = Math.sin(elapsedSec * 1.3 + mb.phase) * 0.05;
      }
      for (let i = 0; i < jkNpcs.length; i++) {
        const n = jkNpcs[i];
        const segLen = Math.max(1, Math.hypot(n.bx - n.ax, n.bz - n.az));
        const walkSpeed = 1.15 + (i % 4) * 0.14;
        const cyc = (((elapsedSec * walkSpeed) / segLen + n.phase) % 2 + 2) % 2;
        const s = cyc <= 1 ? cyc : 2 - cyc;
        const dir = cyc <= 1 ? 1 : -1;
        n.g.position.set(
          n.ax + (n.bx - n.ax) * s,
          jkY + Math.abs(Math.sin(elapsedSec * walkSpeed * 3.6 + n.phase)) * 0.035,
          n.az + (n.bz - n.az) * s,
        );
        n.g.rotation.y = Math.atan2((n.bx - n.ax) * dir, (n.bz - n.az) * dir);
      }
      for (let i = 0; i < mezNpcs.length; i++) {
        const n = mezNpcs[i];
        const segLen = Math.max(1, Math.hypot(n.bx - n.ax, n.bz - n.az));
        const walkSpeed = 1.15 + (i % 4) * 0.14;
        const cyc = (((elapsedSec * walkSpeed) / segLen + n.phase) % 2 + 2) % 2;
        const s = cyc <= 1 ? cyc : 2 - cyc;
        const dir = cyc <= 1 ? 1 : -1;
        n.g.position.set(
          n.ax + (n.bx - n.ax) * s,
          mezY + Math.abs(Math.sin(elapsedSec * walkSpeed * 3.6 + n.phase)) * 0.035,
          n.az + (n.bz - n.az) * s,
        );
        n.g.rotation.y = Math.atan2((n.bx - n.ax) * dir, (n.bz - n.az) * dir);
      }

      for (let i = 0; i < steamPuffs.length; i++) {
        const sp = steamPuffs[i];
        const t = (elapsedSec * sp.speed + sp.phase) % 1;
        sp.mesh.position.set(
          sp.baseX + Math.sin(t * 4.0 + sp.phase * 9.0) * (1.2 + t * 2.5) + t * 4.2,
          sp.baseY + t * sp.riseH,
          sp.baseZ + Math.cos(t * 3.0 + sp.phase * 6.0) * (0.8 + t * 1.4),
        );
        const s = sp.baseScale * (0.55 + t * 1.65);
        sp.mesh.scale.set(s, s * 0.85, s);
      }
      for (let i = 0; i < fireMeshes.length; i++) {
        const fm = fireMeshes[i];
        const p = 0.86 + Math.sin(elapsedSec * 12.0 + fm.phase) * 0.16;
        fm.mesh.scale.set(0.95 + (p - 0.86) * 0.4, p, 0.95 + (p - 0.86) * 0.4);
      }
      chimBeacon.visible = Math.sin(elapsedSec * 3.2) > -0.2;
      for (let i = 0; i < stageBeams.length; i++) {
        stageBeams[i].rotation.z = Math.sin(elapsedSec * 1.5 + i * 1.3) * 0.42;
        stageBeams[i].rotation.x = Math.cos(elapsedSec * 1.1 + i * 0.9) * 0.25;
      }
      for (let i = 0; i < 8; i++) {
        festNpcs[i].g.position.y = artY + Math.abs(Math.sin(elapsedSec * 5.2 + festNpcs[i].phase)) * 0.14;
      }
      lhBeamPivot.rotation.y += dt * 0.85;
      for (let i = 0; i < swans.length; i++) {
        const sw = swans[i];
        const ang = elapsedSec * sw.speed + sw.phase;
        sw.g.position.set(sw.cx + Math.cos(ang) * sw.r, mezY + 0.3 + Math.sin(elapsedSec * 2.1 + sw.phase) * 0.04, sw.cz + Math.sin(ang) * sw.r);
        sw.g.rotation.y = Math.atan2(-Math.sin(ang), Math.cos(ang));
      }
      for (let i = 0; i < liftChairs.length; i++) {
        const lc = liftChairs[i];
        const rawT = (elapsedSec * 0.09 + lc.offset) % 1;
        const u = lc.side < 0 ? rawT : 1 - rawT;
        _tmpLift.lerpVectors(liftBotPos, liftTopPos, u);
        lc.g.position.set(_tmpLift.x + lc.side, _tmpLift.y + 0.8, _tmpLift.z);
      }
      for (let i = 0; i < snowKites.length; i++) {
        const sk = snowKites[i];
        const t = elapsedSec * 0.55 + sk.phase;
        sk.g.position.set(sk.cx + Math.sin(t) * 14.0, 0, sk.cz + Math.sin(t * 2.0) * 5.5);
        sk.g.rotation.y = Math.cos(t) >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      }
      millBlades.rotation.x += dt * 0.72;
    },
  };
}
