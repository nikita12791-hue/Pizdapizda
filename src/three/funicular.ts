import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { FunicularPhase } from '../types/scene';
import { createNpcPerson } from './faceBuilder';

const TRACK_START_X = -17.5;
const TRACK_END_X = -72.5;
const TRACK_START_Y = 0.28;
const TRACK_END_Y = 26.28;
const TRACK_CENTER_Z = -4.0;
const PASSING_LOOP_OFFSET = 1.55;

const SLOPE_DX = TRACK_END_X - TRACK_START_X; // -55
const SLOPE_DY = TRACK_END_Y - TRACK_START_Y; // +26
const SLOPE_ANGLE = Math.atan2(SLOPE_DY, Math.abs(SLOPE_DX)); // ~0.441 rad (~25.3 deg)

export function getTrackPosition(t: number, sideSign: 1 | -1, out: THREE.Vector3): THREE.Vector3 {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const x = THREE.MathUtils.lerp(TRACK_START_X, TRACK_END_X, clamped);
  const y = THREE.MathUtils.lerp(TRACK_START_Y, TRACK_END_Y, clamped);
  // Passing loop widens smoothly in the middle (t = 0.5) so cars pass safely and dock centered at stations
  const loop = Math.sin(Math.PI * clamped);
  const z = TRACK_CENTER_Z + sideSign * PASSING_LOOP_OFFSET * loop * loop;
  return out.set(x, y, z);
}

export interface FunicularSystem {
  phase: FunicularPhase;
  t: number; // 0..1 for Car A (Car B is 1 - t)
  speedFactor: number;
  dwellTimer: number;
  triggerDeparture: () => boolean; // returns true if departure started
  update: (dt: number) => { departed: boolean; arrived: boolean };
  getCarPosition: (carIndex: 0 | 1, out: THREE.Vector3) => THREE.Vector3;
  getRiderStandPosition: (carIndex: 0 | 1, out: THREE.Vector3) => THREE.Vector3;
  getNearestCarAtStation: (px: number, py: number, pz: number) => 0 | 1 | null;
  dispose: () => void;
}

export function buildKyivFunicular(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
  colliders: BoxCollider[],
): FunicularSystem {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivFunicular';

  const creamMat = track(
    new THREE.MeshStandardMaterial({ map: textures.facadeCream, color: 0xefe8dc, roughness: 0.78 }),
  );
  const brickMat = track(
    new THREE.MeshStandardMaterial({ map: textures.terracottaBrick, color: 0xc28a7a, roughness: 0.84 }),
  );
  const snowMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f6fc, roughness: 0.9 }));
  const steelMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0x94a3b8,
      roughness: 0.35,
      metalness: 0.82,
    }),
  );
  const darkIronMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 }),
  );
  const sleeperMat = track(
    new THREE.MeshStandardMaterial({ map: textures.woodTimber, color: 0x8c6d56, roughness: 0.9 }),
  );
  const warmGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
  );
  const signMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.funicularSign,
      emissiveMap: textures.funicularSign,
      emissive: 0xffffff,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    }),
  );

  // ==========================================================
  // 1. LOWER FUNICULAR STATION (x: -14.5, y: 0, z: -4)
  // ==========================================================
  const buildStation = (
    sx: number,
    sy: number,
    sz: number,
    facingEast: boolean,
  ) => {
    const st = new THREE.Group();
    st.position.set(sx, sy, sz);

    // Side walls leaving central corridor open for walking & boarding
    const sideWallGeo = track(new THREE.BoxGeometry(7.2, 4.6, 1.1));
    const northWall = new THREE.Mesh(sideWallGeo, creamMat);
    northWall.position.set(0, 2.3, -3.55);
    northWall.castShadow = true;
    northWall.receiveShadow = true;

    const southWall = new THREE.Mesh(sideWallGeo, creamMat);
    southWall.position.set(0, 2.3, 3.55);
    southWall.castShadow = true;
    southWall.receiveShadow = true;

    // Brick base trim
    const trimGeo = track(new THREE.BoxGeometry(7.35, 1.1, 1.2));
    const northTrim = new THREE.Mesh(trimGeo, brickMat);
    northTrim.position.set(0, 0.55, -3.55);
    const southTrim = new THREE.Mesh(trimGeo, brickMat);
    southTrim.position.set(0, 0.55, 3.55);

    // Boarding platforms inside station (north & south sides beside car)
    const platGeo = track(new THREE.BoxGeometry(6.8, 0.42, 1.55));
    const platN = new THREE.Mesh(platGeo, creamMat);
    platN.position.set(0, 0.21, -2.25);
    platN.receiveShadow = true;
    const platS = new THREE.Mesh(platGeo, creamMat);
    platS.position.set(0, 0.21, 2.25);
    platS.receiveShadow = true;

    // Arched roof + snow
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(7.8, 0.65, 8.4)), brickMat);
    roof.position.set(0, 4.92, 0);
    roof.castShadow = true;
    const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(7.9, 0.22, 8.5)), snowMat);
    roofSnow.position.set(0, 5.34, 0);

    // Illuminated Funicular sign on outer facade
    const signX = facingEast ? 3.72 : -3.72;
    const signMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.15, 4.8)), signMat);
    signMesh.position.set(signX, 4.55, 0);

    // Warm interior ceiling glow strip (avoids permanent global PointLight shader cost)
    const bulb = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.12, 0.8)), warmGlowMat);
    bulb.position.set(0, 4.54, 0);

    st.add(
      northWall,
      southWall,
      northTrim,
      southTrim,
      platN,
      platS,
      roof,
      roofSnow,
      signMesh,
      bulb,
    );
    root.add(st);

    // Colliders only on station side walls so player can walk freely through the central portal
    colliders.push({
      minX: sx - 3.6,
      maxX: sx + 3.6,
      minZ: sz - 4.15,
      maxZ: sz - 2.95,
      minY: sy - 0.5,
      maxY: sy + 6,
    });
    colliders.push({
      minX: sx - 3.6,
      maxX: sx + 3.6,
      minZ: sz + 2.95,
      maxZ: sz + 4.15,
      minY: sy - 0.5,
      maxY: sy + 6,
    });
  };

  buildStation(-14.2, 0, TRACK_CENTER_Z, true);
  buildStation(-75.8, 26, TRACK_CENTER_Z, false);

  // ==========================================================
  // 2. INCLINED VIADUCT, SLEEPERS, PASSING-LOOP RAILS & CABLES
  // ==========================================================
  const viaductLen = Math.hypot(SLOPE_DX, SLOPE_DY);
  const viaductBed = new THREE.Mesh(
    track(new THREE.BoxGeometry(viaductLen + 2, 0.9, 5.6)),
    creamMat,
  );
  viaductBed.position.set(
    (TRACK_START_X + TRACK_END_X) * 0.5,
    (TRACK_START_Y + TRACK_END_Y) * 0.5 - 0.65,
    TRACK_CENTER_Z,
  );
  viaductBed.rotation.z = -SLOPE_ANGLE;
  viaductBed.receiveShadow = true;
  root.add(viaductBed);

  // Steel rails along both passing-loop paths using TubeGeometry
  const buildRailPath = (sideSign: 1 | -1, railOffsetZ: number) => {
    const pts: THREE.Vector3[] = [];
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = new THREE.Vector3();
      getTrackPosition(t, sideSign, p);
      p.z += railOffsetZ;
      p.y += 0.05;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 48, 0.055, 6, false)), steelMat);
    root.add(tube);
  };

  buildRailPath(1, -0.58);
  buildRailPath(1, 0.58);
  buildRailPath(-1, -0.58);
  buildRailPath(-1, 0.58);

  // Haulage cables & catenary poles
  const buildCablePath = (sideSign: 1 | -1, yOffset: number, radius: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const p = new THREE.Vector3();
      getTrackPosition(i / 24, sideSign, p);
      p.y += yOffset;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, 32, radius, 5, false)),
      darkIronMat,
    );
    root.add(wire);
  };
  buildCablePath(1, 0.04, 0.025);
  buildCablePath(-1, 0.04, 0.025);
  buildCablePath(1, 3.65, 0.02);
  buildCablePath(-1, 3.65, 0.02);

  // Track sleepers (InstancedMesh)
  const sleeperCount = 64;
  const sleeperGeo = track(new THREE.BoxGeometry(0.28, 0.14, 4.4));
  const sleepers = new THREE.InstancedMesh(sleeperGeo, sleeperMat, sleeperCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    const t = i / (sleeperCount - 1);
    const x = THREE.MathUtils.lerp(TRACK_START_X, TRACK_END_X, t);
    const y = THREE.MathUtils.lerp(TRACK_START_Y, TRACK_END_Y, t) - 0.12;
    dummy.position.set(x, y, TRACK_CENTER_Z);
    dummy.rotation.set(0, 0, -SLOPE_ANGLE);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.instanceMatrix.needsUpdate = true;
  sleepers.computeBoundingSphere();
  root.add(sleepers);

  // Overhead catenary support masts along the funicular slope
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const mx = THREE.MathUtils.lerp(TRACK_START_X, TRACK_END_X, t);
    const my = THREE.MathUtils.lerp(TRACK_START_Y, TRACK_END_Y, t);
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8)), darkIronMat);
    mast.position.set(mx, my + 2.1, TRACK_CENTER_Z - 2.95);
    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.1, 5.9)), darkIronMat);
    arm.position.set(mx, my + 4.15, TRACK_CENTER_Z);
    root.add(mast, arm);
  }

  // ==========================================================
  // 3. COMPOSITE 10-PART KYIV FUNICULAR CARS (BLUE & YELLOW)
  // ==========================================================
  const carBlueMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brushedTitanium,
      color: 0x2563eb,
      roughness: 0.36,
      metalness: 0.28,
    }),
  );
  const carYellowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.2 }),
  );
  const carGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    }),
  );
  const headlightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff3b0,
      emissiveIntensity: 2.4,
    }),
  );
  const taillightMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
    }),
  );

  const wheelsPerCar: THREE.Mesh[][] = [[], []];

  const createFunicularCar = (carIdx: 0 | 1): THREE.Group => {
    const car = new THREE.Group();

    // Part 1: Sloped Steel Bogie Frame aligned with hill gradient
    const bogie = new THREE.Group();
    bogie.rotation.z = -SLOPE_ANGLE;
    const chassisBeam = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.28, 1.85)), darkIronMat);
    chassisBeam.position.set(0, 0.22, 0);
    bogie.add(chassisBeam);

    // Part 2: Four Flanged Steel Wheels
    const wheelGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14));
    wheelGeo.rotateX(Math.PI / 2);
    const wheelOffsets: [number, number][] = [
      [-1.9, -0.62],
      [-1.9, 0.62],
      [1.9, -0.62],
      [1.9, 0.62],
    ];
    wheelOffsets.forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, steelMat);
      w.position.set(wx, 0.24, wz);
      bogie.add(w);
      wheelsPerCar[carIdx].push(w);
    });
    car.add(bogie);

    // Part 3: Level Horizontal Cabin Floor (always 0° tilt so riders stand upright!)
    const cabin = new THREE.Group();
    cabin.position.set(0, 0.72, 0);

    const floor = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.18, 2.15)), darkIronMat);
    floor.castShadow = true;
    floor.receiveShadow = true;
    cabin.add(floor);

    // Part 4: Lower Blue Body Skirts (with wide door openings on north & south sides)
    const lowerSideGeo = track(new THREE.BoxGeometry(1.5, 0.85, 0.12));
    [
      [-1.8, -1.0],
      [1.8, -1.0],
      [-1.8, 1.0],
      [1.8, 1.0],
    ].forEach(([px, pz]) => {
      const panel = new THREE.Mesh(lowerSideGeo, carBlueMat);
      panel.position.set(px, 0.5, pz);
      panel.castShadow = true;
      cabin.add(panel);
    });

    // End bulkheads (east/west ends)
    const endWallGeo = track(new THREE.BoxGeometry(0.14, 0.92, 2.1));
    [-2.54, 2.54].forEach((ex) => {
      const wall = new THREE.Mesh(endWallGeo, carBlueMat);
      wall.position.set(ex, 0.52, 0);
      cabin.add(wall);
    });

    // Part 5: Iconic Kyiv Yellow Waistband Accent
    const stripeGeo = track(new THREE.BoxGeometry(5.24, 0.18, 2.18));
    const yellowBand = new THREE.Mesh(stripeGeo, carYellowMat);
    yellowBand.position.set(0, 0.96, 0);
    cabin.add(yellowBand);

    // Part 6: Window Pillars
    const pillarGeo = track(new THREE.BoxGeometry(0.16, 1.38, 0.14));
    [-2.52, -0.95, 0.95, 2.52].forEach((px) => {
      [-1.0, 1.0].forEach((pz) => {
        const pillar = new THREE.Mesh(pillarGeo, creamMat);
        pillar.position.set(px, 1.72, pz);
        cabin.add(pillar);
      });
    });

    // Part 7: Panoramic Glass Windows (renderOrder 2, depthWrite false)
    const sideGlassGeo = track(new THREE.BoxGeometry(4.85, 1.25, 0.04));
    [-1.0, 1.0].forEach((pz) => {
      const g = new THREE.Mesh(sideGlassGeo, carGlassMat);
      g.position.set(0, 1.72, pz);
      g.renderOrder = 2;
      cabin.add(g);
    });
    const endGlassGeo = track(new THREE.BoxGeometry(0.04, 1.25, 1.85));
    [-2.52, 2.52].forEach((ex) => {
      const g = new THREE.Mesh(endGlassGeo, carGlassMat);
      g.position.set(ex, 1.72, 0);
      g.renderOrder = 2;
      cabin.add(g);
    });

    // Part 8: Interior Wooden Benches & Warm Ceiling Strip
    const benchGeo = track(new THREE.BoxGeometry(1.3, 0.1, 0.45));
    [
      [-1.7, -0.72],
      [1.7, -0.72],
      [-1.7, 0.72],
      [1.7, 0.72],
    ].forEach(([bx, bz]) => {
      const bench = new THREE.Mesh(benchGeo, sleeperMat);
      bench.position.set(bx, 0.48, bz);
      cabin.add(bench);
    });
    const ceilingStrip = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 0.08, 0.45)), warmGlowMat);
    ceilingStrip.position.set(0, 2.38, 0);
    cabin.add(ceilingStrip);

    // Funicular passengers riding inside the heated cabin
    const passengerSlots: [number, number, number, number, number][] = [
      [-1.7, 0.12, -0.66, 0, 0x7c2d12],
      [1.7, 0.12, -0.66, 0, 0x1e3a5f],
      [-1.55, 0.12, 0.66, Math.PI, 0x3f6212],
      [1.55, 0.12, 0.66, Math.PI, 0x581c87],
    ];
    passengerSlots.forEach(([px, py, pz, pyaw, pCoat], pIdx) => {
      const rider = createNpcPerson({
        coatColor: pCoat,
        hatColor: (carIdx + pIdx) % 2 === 0 ? 0xf59e0b : 0xbe123c,
        seated: true,
        yaw: pyaw,
      });
      rider.group.position.set(px, py, pz);
      cabin.add(rider.group);
      disposables.push(rider);
    });

    // Part 9: Cabin Roof + Snow Dusting + Pantograph
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(5.35, 0.22, 2.25)), creamMat);
    roof.position.set(0, 2.5, 0);
    roof.castShadow = true;
    const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(5.15, 0.1, 2.05)), snowMat);
    roofSnow.position.set(0, 2.65, 0);
    const pantoArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.55, 0.08)), darkIronMat);
    pantoArm.position.set(0, 2.86, 0);
    cabin.add(roof, roofSnow, pantoArm);

    // Part 10: Headlights & Taillights
    const lampGeo = track(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10));
    lampGeo.rotateZ(Math.PI / 2);
    [-0.62, 0.62].forEach((lz) => {
      const head = new THREE.Mesh(lampGeo, headlightMat);
      head.position.set(-2.62, 0.75, lz);
      const tail = new THREE.Mesh(lampGeo, taillightMat);
      tail.position.set(2.62, 0.75, lz);
      cabin.add(head, tail);
    });

    car.add(cabin);
    root.add(car);
    return car;
  };

  const carA = createFunicularCar(0);
  const carB = createFunicularCar(1);

  scene.add(root);

  // ==========================================================
  // 4. FUNICULAR STATE MACHINE & SMOOTH KINEMATICS
  // ==========================================================
  let phase: FunicularPhase = 'at_lower';
  let t = 0; // Car A position 0..1
  let tripProgress = 0; // 0..1 linear trip timer
  let dwellTimer = 6.0;
  let speedFactor = 0;
  const TRIP_DURATION = 13.5; // scenic 13.5s ride
  const DWELL_DURATION = 6.5;

  const tmpPos = new THREE.Vector3();

  const updateCarVisuals = (dt: number, signedVel: number) => {
    getTrackPosition(t, 1, tmpPos);
    carA.position.copy(tmpPos);

    getTrackPosition(1 - t, -1, tmpPos);
    carB.position.copy(tmpPos);

    const spin = signedVel * dt * 22;
    wheelsPerCar[0].forEach((w) => {
      w.rotation.z += spin;
    });
    wheelsPerCar[1].forEach((w) => {
      w.rotation.z -= spin;
    });
  };

  updateCarVisuals(0, 0);

  const system: FunicularSystem = {
    get phase() {
      return phase;
    },
    get t() {
      return t;
    },
    get speedFactor() {
      return speedFactor;
    },
    get dwellTimer() {
      return dwellTimer;
    },
    triggerDeparture: () => {
      if (phase === 'at_lower') {
        phase = 'ascending';
        tripProgress = 0;
        return true;
      }
      if (phase === 'at_upper') {
        phase = 'descending';
        tripProgress = 0;
        return true;
      }
      return false;
    },
    update: (dt: number) => {
      let departed = false;
      let arrived = false;
      let signedVel = 0;

      if (phase === 'at_lower' || phase === 'at_upper') {
        speedFactor = 0;
        dwellTimer -= dt;
        if (dwellTimer <= 0) {
          phase = phase === 'at_lower' ? 'ascending' : 'descending';
          tripProgress = 0;
          departed = true;
        }
      } else {
        tripProgress = Math.min(1, tripProgress + dt / TRIP_DURATION);
        // Smooth S-curve (cosine ease in/out)
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * tripProgress);
        speedFactor = Math.sin(Math.PI * tripProgress);

        if (phase === 'ascending') {
          t = eased;
          signedVel = speedFactor;
        } else {
          t = 1 - eased;
          signedVel = -speedFactor;
        }

        if (tripProgress >= 1) {
          t = phase === 'ascending' ? 1 : 0;
          phase = phase === 'ascending' ? 'at_upper' : 'at_lower';
          dwellTimer = DWELL_DURATION;
          speedFactor = 0;
          arrived = true;
        }
      }

      updateCarVisuals(dt, signedVel);
      return { departed, arrived };
    },
    getCarPosition: (carIndex: 0 | 1, out: THREE.Vector3) => {
      const carT = carIndex === 0 ? t : 1 - t;
      const side: 1 | -1 = carIndex === 0 ? 1 : -1;
      return getTrackPosition(carT, side, out);
    },
    getRiderStandPosition: (carIndex: 0 | 1, out: THREE.Vector3) => {
      system.getCarPosition(carIndex, out);
      out.y += 0.85; // Cabin floor top surface
      return out;
    },
    getNearestCarAtStation: (px: number, py: number, pz: number): 0 | 1 | null => {
      if (phase !== 'at_lower' && phase !== 'at_upper') return null;
      const checkPos = new THREE.Vector3();
      for (const idx of [0, 1] as const) {
        system.getCarPosition(idx, checkPos);
        const dx = px - checkPos.x;
        const dy = py - checkPos.y;
        const dz = pz - checkPos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 64) {
          // within 8m of docked car
          return idx;
        }
      }
      return null;
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };

  return system;
}
