import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';

export interface CityPropsParams {
  grp: THREE.Group;
  disposables: { dispose: () => void }[];
  textures: KyivTextureLibrary;
  mats: {
    graniteMat: THREE.Material;
    darkIronMat: THREE.Material;
    warmWoodMat: THREE.Material;
    lampBulbMat: THREE.Material;
    snowMat: THREE.Material;
  };
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    intensity: number,
    distance: number,
    decay?: number,
    phase?: number,
  ) => void;
  addPine: (x: number, y: number, z: number, scale?: number) => void;
  addLamp: (x: number, y: number, z: number, dist?: number) => void;
  addBench: (x: number, y: number, z: number, rotY?: number) => void;
}

export interface CityPropsHandle {
  update: (elapsedSec: number) => void;
}

interface TrafficLightEntry {
  red: THREE.MeshStandardMaterial;
  yellow: THREE.MeshStandardMaterial;
  green: THREE.MeshStandardMaterial;
  phaseOffset: number;
}

export function buildKyivCityProps(params: CityPropsParams): CityPropsHandle {
  const { grp, disposables, textures, mats, registerLight, addPine, addLamp, addBench } = params;
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const makeMat = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

  const poleMat = makeMat({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 });
  const housingMat = makeMat({ color: 0x0f172a, roughness: 0.6, metalness: 0.4 });
  const zebraMat = makeMat({
    color: 0xf1f5f9,
    roughness: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const shrubMat = makeMat({ map: textures.tropicalLeaf, color: 0x1f6f4a, roughness: 0.85 });
  const shrubDarkMat = makeMat({ map: textures.tropicalLeaf, color: 0x14532d, roughness: 0.88 });
  const soilMat = makeMat({ color: 0x3b2f2f, roughness: 0.96 });
  const bollardGlowMat = makeMat({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.6, roughness: 0.25 });

  const trafficLights: TrafficLightEntry[] = [];

  // Shared geometries for fast instancing/low memory footprint
  const poleGeo = track(new THREE.CylinderGeometry(0.09, 0.13, 5.2, 8));
  const armGeo = track(new THREE.BoxGeometry(2.2, 0.12, 0.12));
  const headGeo = track(new THREE.BoxGeometry(0.46, 1.24, 0.42));
  const lensGeo = track(new THREE.CircleGeometry(0.145, 12));
  const bollardPostGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.92, 8));
  const bollardCapGeo = track(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 8));
  const planterGeo = track(new THREE.BoxGeometry(2.6, 0.65, 1.4));
  const soilGeo = track(new THREE.BoxGeometry(2.3, 0.12, 1.1));
  const bushGeo = track(new THREE.IcosahedronGeometry(0.55, 1));
  const zebraGeo = track(new THREE.PlaneGeometry(0.55, 2.8));

  const addTrafficLight = (x: number, y: number, z: number, rotY: number, phaseOffset = 0, addCrosswalk = false) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 2.6;
    pole.castShadow = true;
    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(1.0, 5.05, 0);
    const head = new THREE.Mesh(headGeo, housingMat);
    head.position.set(2.0, 4.45, 0);

    const red = makeMat({ color: 0x7f1d1d, emissive: 0xef4444, emissiveIntensity: 0.15, roughness: 0.25 });
    const yellow = makeMat({ color: 0x78350f, emissive: 0xfacc15, emissiveIntensity: 0.1, roughness: 0.25 });
    const green = makeMat({ color: 0x14532d, emissive: 0x22c55e, emissiveIntensity: 0.15, roughness: 0.25 });

    const rF = new THREE.Mesh(lensGeo, red);
    rF.position.set(2.0, 4.82, 0.215);
    const yF = new THREE.Mesh(lensGeo, yellow);
    yF.position.set(2.0, 4.45, 0.215);
    const gF = new THREE.Mesh(lensGeo, green);
    gF.position.set(2.0, 4.08, 0.215);

    // Opposite-side lenses so both road directions see the signal!
    const rB = rF.clone();
    rB.rotation.y = Math.PI;
    rB.position.z = -0.215;
    const yB = yF.clone();
    yB.rotation.y = Math.PI;
    yB.position.z = -0.215;
    const gB = gF.clone();
    gB.rotation.y = Math.PI;
    gB.position.z = -0.215;

    // Lower pedestrian signal box on pole
    const pedHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.6, 0.28)), housingMat);
    pedHead.position.set(0, 2.75, 0.22);
    const pedGreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.18, 0.2)), green);
    pedGreen.position.set(0, 2.6, 0.365);
    const pedRed = new THREE.Mesh(track(new THREE.PlaneGeometry(0.18, 0.2)), red);
    pedRed.position.set(0, 2.9, 0.365);

    g.add(pole, arm, head, rF, yF, gF, rB, yB, gB, pedHead, pedGreen, pedRed);
    grp.add(g);
    trafficLights.push({ red, yellow, green, phaseOffset });

    if (addCrosswalk) {
      for (let i = 0; i < 6; i++) {
        const stripe = new THREE.Mesh(zebraGeo, zebraMat);
        stripe.rotation.x = -Math.PI * 0.5;
        stripe.position.set(x + 1.8 + i * 1.15 * Math.cos(rotY), y + 0.04, z + 1.8 + i * 1.15 * Math.sin(rotY));
        grp.add(stripe);
      }
    }
  };

  // =========================================================================
  // 1. WORKING TRAFFIC LIGHTS ACROSS KEY KYIV INTERSECTIONS
  // =========================================================================
  const lightSpecs: Array<[number, number, number, number, number, boolean]> = [
    // Khreshchatyk / Maidan
    [18.5, 0.0, -146, 0, 0.0, true],
    [35.5, 0.0, -158, Math.PI, 0.5, false],
    // Khreshchatyk / Teatralna / Bohdana Khmelnytskoho
    [18.5, 0.0, -234, 0, 0.25, true],
    [-51.0, 0.12, -232, Math.PI * 0.5, 0.75, false],
    // Bessarabska / Arena
    [-35.0, 0.0, -288, Math.PI * 0.5, 0.4, false],
    [18.5, 0.0, -296, 0, 0.9, true],
    // Podil / Kontraktova / Poshtova
    [18.5, 0.0, 160, 0, 0.15, true],
    [-11.0, 0.0, 160, Math.PI, 0.65, false],
    [34.0, 0.0, 24, Math.PI, 0.35, false],
    // Vokzalna Plaza
    [-188.0, 0.0, -162, Math.PI * 0.5, 0.2, false],
    // Ocean Plaza Boulevard
    [-51.0, 0.14, -556, Math.PI, 0.0, true],
    [-51.0, 0.14, -646, Math.PI, 0.5, true],
    // Obolon / Natalka Avenue
    [38.0, 0.0, 462, 0, 0.3, false],
    // Botanical <-> TEC-5 Avenue
    [258.0, 0.14, -536, Math.PI * 0.5, 0.6, true],
  ];
  lightSpecs.forEach(([x, y, z, rot, ph, cw]) => addTrafficLight(x, y, z, rot, ph, cw));

  // =========================================================================
  // 2. GRANITE GREEN PLANTERS & WINTER SHRUBS
  // =========================================================================
  const addPlanter = (x: number, y: number, z: number, rotY = 0, withSnow = true) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const box = new THREE.Mesh(planterGeo, mats.graniteMat);
    box.position.y = 0.325;
    box.castShadow = true;
    box.receiveShadow = true;
    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = 0.66;
    g.add(box, soil);
    [-0.65, 0, 0.65].forEach((ox, bi) => {
      const bush = new THREE.Mesh(bushGeo, bi === 1 ? shrubMat : shrubDarkMat);
      bush.scale.set(0.95, bi === 1 ? 1.15 : 0.9, 0.85);
      bush.position.set(ox, 0.95, 0);
      g.add(bush);
      if (withSnow) {
        const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.48)), mats.snowMat);
        cap.position.set(ox, 1.32, 0);
        g.add(cap);
      }
    });
    grp.add(g);
  };

  const addBollard = (x: number, y: number, z: number) => {
    const post = new THREE.Mesh(bollardPostGeo, mats.darkIronMat);
    post.position.set(x, y + 0.46, z);
    const cap = new THREE.Mesh(bollardCapGeo, bollardGlowMat);
    cap.position.set(x, y + 0.98, z);
    grp.add(post, cap);
  };

  // =========================================================================
  // 3. CITY-WIDE GREENERY, TREES, PLANTERS, BENCHES & WORKING STREETLAMPS
  // =========================================================================
  // Khreshchatyk & Maidan pedestrian green boulevard
  [-120, -165, -195, -225, -260].forEach((z, idx) => {
    addPlanter(14.5, 0.0, z, Math.PI * 0.5);
    addBench(11.5, 0.0, z + 6, Math.PI * 0.5);
    addLamp(16.2, 0.0, z - 8, 28);
    if (idx % 2 === 0) addPine(8.5, 0.0, z + 2, 1.15);
  });

  // Podil & Kontraktova square cozy winter grove
  [65, 102, 140, 178, 212].forEach((z) => {
    addPlanter(14.0, 0.0, z, Math.PI * 0.5);
    addBench(10.5, 0.0, z + 5, Math.PI * 0.5);
    addLamp(15.5, 0.0, z - 6, 26);
    addPine(6.8, 0.0, z - 2, 1.05);
  });

  // Poshtova River Promenade bollards & planters
  [-24, 0, 26, 52].forEach((z) => {
    addBollard(32.5, 0.0, z);
    addBench(28.5, 0.0, z + 6, -Math.PI * 0.5);
  });

  // National Opera Square greenery & benches
  [
    [-88, -230], [-88, -258], [-104, -228], [-104, -260],
  ].forEach(([px, pz]) => {
    addPlanter(px, 0.14, pz, 0);
    addBollard(px + 2.2, 0.14, pz);
  });
  addBench(-92, 0.14, -234, Math.PI * 0.5);
  addBench(-92, 0.14, -254, -Math.PI * 0.5);
  addPine(-138, 0.14, -228, 1.25);
  addPine(-138, 0.14, -260, 1.2);
  addLamp(-90, 0.14, -244, 28);

  // St. Nicholas Cathedral Square avenue of evergreens, benches & lamps!
  [-432, -442, -456, -468].forEach((sz) => {
    addPine(-102, 0.08, sz, 1.18);
    addPine(-70, 0.08, sz, 1.18);
    addLamp(-96, 0.08, sz + 3, 24);
    addLamp(-76, 0.08, sz + 3, 24);
  });
  addPlanter(-93, 0.08, -433, 0);
  addPlanter(-79, 0.08, -433, 0);
  addBench(-96, 0.08, -438, Math.PI * 0.5);
  addBench(-76, 0.08, -438, -Math.PI * 0.5);

  // Arsenal / Kyiv Food Market courtyard planters & warm bollards
  [
    [136, -259], [152, -259], [134, -278], [154, -278],
  ].forEach(([ax, az]) => {
    addPlanter(ax, 18.0, az, 0);
    addBollard(ax + 1.8, 18.0, az);
  });
  addBench(132, 18.0, -266, Math.PI * 0.5);
  addBench(158, 18.0, -266, -Math.PI * 0.5);

  // Ocean Plaza Boulevard lush winter avenue (trees, planters, benches & bollards!)
  [-562, -586, -610, -634].forEach((bz) => {
    addPlanter(-68.5, 0.14, bz, Math.PI * 0.5);
    addPlanter(-51.5, 0.14, bz, Math.PI * 0.5);
    addBench(-68.5, 0.14, bz + 8, Math.PI * 0.5);
    addPine(-44.0, 0.04, bz, 1.25);
    addBollard(-53.0, 0.14, bz + 4);
    addBollard(-67.0, 0.14, bz + 4);
  });
  // Ocean Plaza outdoor plaza greenery corners
  addPlanter(-96, 0.14, -648, 0);
  addPlanter(-68, 0.14, -648, 0);
  addPine(-60, 0.14, -654, 1.4);
  addPine(-108, 0.14, -646, 1.35);

  // Botanical Garden <-> TEC-5 extra cozy benches, bollards & winter shrubs
  [214, 232, 266, 284].forEach((tx) => {
    addPlanter(tx, 0.14, -534.5, 0);
    addBench(tx + 4, 0.14, -533.0, 0);
    addBollard(tx - 2, 0.14, -537.0);
  });

  // Obolon / Park Natalka promenade greenery & warm lamps
  [448, 470, 502, 524].forEach((oz) => {
    addBench(118, 0.05, oz, -Math.PI * 0.5);
    addPlanter(114, 0.05, oz + 4, Math.PI * 0.5);
    addPine(106, 0.0, oz - 2, 1.2);
    addLamp(120, 0.05, oz + 6, 24);
  });

  // Extra street light fill glow on main Khreshchatyk & Cathedral plazas
  registerLight(18.5, 6.2, -195, 0xfef3c7, 2.2, 34, 1.2, 0.2);
  registerLight(14.0, 6.2, 140, 0xfef3c7, 2.2, 34, 1.2, 0.6);

  return {
    update: (elapsedSec) => {
      // Smooth realistic 12-second Kyiv traffic light cycle:
      // 0..5s Green, 5..6.5s Yellow, 6.5..11s Red, 11..12s Red+Yellow
      const cycle = 12.0;
      for (let i = 0; i < trafficLights.length; i++) {
        const tl = trafficLights[i];
        const t = ((elapsedSec + tl.phaseOffset * cycle) % cycle + cycle) % cycle;
        if (t < 5.0) {
          tl.green.emissiveIntensity = 2.6;
          tl.yellow.emissiveIntensity = 0.08;
          tl.red.emissiveIntensity = 0.08;
        } else if (t < 6.5) {
          tl.green.emissiveIntensity = 0.08;
          tl.yellow.emissiveIntensity = 2.4;
          tl.red.emissiveIntensity = 0.08;
        } else if (t < 11.0) {
          tl.green.emissiveIntensity = 0.08;
          tl.yellow.emissiveIntensity = 0.08;
          tl.red.emissiveIntensity = 2.6;
        } else {
          tl.green.emissiveIntensity = 0.08;
          tl.yellow.emissiveIntensity = 2.2;
          tl.red.emissiveIntensity = 2.2;
        }
      }
    },
  };
}
