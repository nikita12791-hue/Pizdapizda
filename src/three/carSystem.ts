import * as THREE from 'three';
import { groundHeightAt, resolvePlayerCollisions, type BoxCollider } from './worldTerrain';
import type { KyivTextureLibrary } from './textures';
import { createNpcPerson } from './faceBuilder';

import type { CarModelId, CarTuningState, NeonColorId } from '../types/scene';

export interface DrivableCar {
  group: THREE.Group;
  position: THREE.Vector3;
  heading: number; // 0 = -Z, PI = +Z
  speed: number; // m/s
  cycleHeadlights: () => 0 | 1 | 2;
  getHeadlightMode: () => 0 | 1 | 2;
  getFuelPct: () => number;
  refuelFull: () => void;
  setPaintColor: (paintId: string, hex: number) => void;
  getPaintId: () => string;
  setCarModel: (model: CarModelId) => void;
  getCarModel: () => CarModelId;
  setTuning: (next: CarTuningState) => void;
  getTuning: () => CarTuningState;
  spawnAt: (x: number, z: number, newHeading: number, yHint?: number) => void;
  setCompanionVisible: (visible: boolean) => void;
  update: (
    dt: number,
    throttle: number,
    steer: number,
    handbrake: boolean,
    colliders: BoxCollider[],
    blizzardDrift?: boolean,
    speedMult?: number,
    handlingMode?: 'arcade' | 'drift',
  ) => void;
  resetToPlaza: () => void;
  dispose: () => void;
}

export function createDrivableCar(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): DrivableCar {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  group.name = 'KyivWinterSedan';

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    }),
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.35 }),
  );
  const rimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: 0.76,
    }),
  );
  const snowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf0f6fc, roughness: 0.9 }),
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
      emissive: 0xb91c1c,
      emissiveIntensity: 1.5,
    }),
  );

  // Soft ground contact shadow
  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 5.1)),
    track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.6,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  group.add(shadow);

  // Part 1: Lower Chassis & Bumpers
  const chassis = new THREE.Mesh(track(new THREE.BoxGeometry(1.92, 0.56, 4.35)), bodyMat);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  const lowerSkirt = new THREE.Mesh(track(new THREE.BoxGeometry(1.96, 0.16, 4.44)), trimMat);
  lowerSkirt.position.set(0, 0.28, 0);
  group.add(lowerSkirt);

  // Part 2: Hood & Trunk Slope Accents + Snow Dusting
  const hoodSnow = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 0.05, 1.15)), snowMat);
  hoodSnow.position.set(0, 0.86, -1.4);
  group.add(hoodSnow);

  // Part 3: Cabin Greenhouse & Roof
  const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.54, 2.05)), glassMat);
  cabin.position.set(0, 1.1, 0.15);
  cabin.castShadow = true;
  group.add(cabin);

  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.08, 1.85)), bodyMat);
  roof.position.set(0, 1.38, 0.18);
  const roofSnow = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.06, 1.65)), snowMat);
  roofSnow.position.set(0, 1.44, 0.18);
  group.add(roof, roofSnow);

  // Sport Coupe GT Rear Wing Spoiler
  const spoilerGroup = new THREE.Group();
  const sPostL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.24, 0.14)), trimMat);
  sPostL.position.set(-0.55, 0.94, 1.98);
  const sPostR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.24, 0.14)), trimMat);
  sPostR.position.set(0.55, 0.94, 1.98);
  const sWing = new THREE.Mesh(track(new THREE.BoxGeometry(1.86, 0.06, 0.34)), trimMat);
  sWing.position.set(0, 1.07, 2.02);
  spoilerGroup.add(sPostL, sPostR, sWing);
  spoilerGroup.visible = false;
  group.add(spoilerGroup);

  // SUV 4x4 Expedition Roof Rack & Spare Wheel
  const suvRackGroup = new THREE.Group();
  const rackRailL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.1, 2.2)), trimMat);
  rackRailL.position.set(-0.62, 1.68, 0.25);
  const rackRailR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.1, 2.2)), trimMat);
  rackRailR.position.set(0.62, 1.68, 0.25);
  const spareWheel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 12)), trimMat);
  spareWheel.rotation.x = Math.PI * 0.5;
  spareWheel.position.set(0, 0.94, 2.26);
  suvRackGroup.add(rackRailL, rackRailR, spareWheel);
  suvRackGroup.visible = false;
  group.add(suvRackGroup);

  // Underbody Neon Glow Rails ("СТО Поділ")
  const neonMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const neonGroup = new THREE.Group();
  const neonSideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.04, 3.6)), neonMat);
  neonSideL.position.set(-0.96, 0.14, 0);
  const neonSideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.04, 3.6)), neonMat);
  neonSideR.position.set(0.96, 0.14, 0);
  const neonFront = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.04, 0.08)), neonMat);
  neonFront.position.set(0, 0.14, -2.14);
  const neonBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.04, 0.08)), neonMat);
  neonBack.position.set(0, 0.14, 2.14);
  const neonGlowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 4.9)),
    track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        color: 0x38bdf8,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.55,
      }),
    ),
  );
  neonGlowPlane.rotation.x = -Math.PI / 2;
  neonGlowPlane.position.y = 0.05;
  neonGroup.add(neonSideL, neonSideR, neonFront, neonBack, neonGlowPlane);
  neonGroup.visible = false;
  group.add(neonGroup);

  // Roof Festive Christmas Tree Ornament
  const roofTreeGroup = new THREE.Group();
  const treeFoliageMat = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78 }));
  const treeStarMat = track(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const treeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 6)), trimMat);
  treeTrunk.position.set(0, 0.08, 0);
  const treeTier1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.45, 7)), treeFoliageMat);
  treeTier1.position.set(0, 0.34, 0);
  const treeTier2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.38, 7)), treeFoliageMat);
  treeTier2.position.set(0, 0.62, 0);
  const treeStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.08, 0)), treeStarMat);
  treeStar.position.set(0, 0.86, 0);
  roofTreeGroup.add(treeTrunk, treeTier1, treeTier2, treeStar);
  roofTreeGroup.position.set(0, 1.44, 0.18);
  roofTreeGroup.rotation.x = Math.PI * 0.02;
  roofTreeGroup.visible = false;
  group.add(roofTreeGroup);

  // Part 4: Side Mirrors & Door Pillars
  const mirrorGeo = track(new THREE.BoxGeometry(0.22, 0.12, 0.14));
  [-0.95, 0.95].forEach((mx) => {
    const mirror = new THREE.Mesh(mirrorGeo, bodyMat);
    mirror.position.set(mx, 0.95, -0.58);
    group.add(mirror);
  });

  // Part 5: Headlights (front -Z) & Taillights (rear +Z)
  const lightGeo = track(new THREE.BoxGeometry(0.38, 0.16, 0.08));
  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(lightGeo, headlightMat);
    hl.position.set(lx, 0.62, -2.18);
    const tl = new THREE.Mesh(lightGeo, taillightMat);
    tl.position.set(lx, 0.64, 2.18);
    group.add(hl, tl);
  });

  // Seated Nastya passenger visible inside the cabin when she rides with Nikita
  const passengerNastya = createNpcPerson({
    coatColor: 0xf1e8dc,
    scarfColor: 0xbe123c,
    hatColor: -1,
    hairColor: 0x6b1426,
    seated: true,
    yaw: 0,
  });
  passengerNastya.group.position.set(0.42, 0.34, 0.12);
  passengerNastya.group.scale.setScalar(0.76);
  passengerNastya.group.visible = false;
  disposables.push(passengerNastya);
  group.add(passengerNastya.group);

  // Front Headlight SpotLight casting warm beam onto snowy Podil street
  const headBeam = new THREE.SpotLight(0xfff1c9, 14, 38, Math.PI / 5, 0.52, 1.35);
  headBeam.position.set(0, 0.85, -2.1);
  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(0, 0.1, -16);
  group.add(headBeam, beamTarget);
  headBeam.target = beamTarget;

  // Part 6: Four Steerable & Spinning Alloy Wheels
  const tireGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16));
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = track(new THREE.CylinderGeometry(0.21, 0.21, 0.25, 12));
  rimGeo.rotateZ(Math.PI / 2);

  const wheelSteerPivots: THREE.Group[] = [];
  const wheelSpinMeshes: THREE.Group[] = [];

  const wheelCoords: [number, number, boolean][] = [
    [-0.94, -1.35, true],
    [0.94, -1.35, true],
    [-0.94, 1.35, false],
    [0.94, 1.35, false],
  ];

  wheelCoords.forEach(([wx, wz, isFront]) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, 0.34, wz);

    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, trimMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    spinGroup.add(tire, rim);

    steerPivot.add(spinGroup);
    group.add(steerPivot);

    if (isFront) wheelSteerPivots.push(steerPivot);
    wheelSpinMeshes.push(spinGroup);
  });

  // Spawn parked at the entrance to Sahaidachnoho Street, clear of Metro & Poshtova pedestrian plaza
  const position = new THREE.Vector3(-4.8, 0, 25.0);
  let heading = Math.PI; // Facing +Z down Sahaidachnoho Street
  let speed = 0;
  let steerVisual = 0;
  let headlightMode: 0 | 1 | 2 = 1; // 0=Off, 1=Low beam, 2=High beam
  let fuelPct = 100;
  let paintId = 'navy';
  let carModel: CarModelId = 'sedan';
  let tuning: CarTuningState = {
    neonColor: 'none',
    tintedWindows: false,
    sportRims: false,
    roofTree: false,
    engineLevel: 1,
    winterTires: false,
    driftMode: false,
  };

  const NEON_HEX: Record<NeonColorId, number> = {
    none: 0x000000,
    cyan: 0x38bdf8,
    rose: 0xf43f5e,
    amber: 0xf59e0b,
    emerald: 0x10b981,
  };

  const applyTuning = (next: CarTuningState) => {
    tuning = { ...next };
    if (tuning.neonColor === 'none') {
      neonGroup.visible = false;
    } else {
      neonGroup.visible = true;
      const hex = NEON_HEX[tuning.neonColor];
      neonMat.color.setHex(hex);
      (neonGlowPlane.material as THREE.MeshBasicMaterial).color.setHex(hex);
    }
    if (tuning.tintedWindows) {
      glassMat.color.setHex(0x020617);
      glassMat.opacity = 0.96;
    } else {
      glassMat.color.setHex(0x1e293b);
      glassMat.opacity = 0.76;
    }
    if (tuning.sportRims) {
      rimMat.color.setHex(0xfbbf24);
      rimMat.roughness = 0.14;
      rimMat.metalness = 0.95;
    } else {
      rimMat.color.setHex(0xcbd5e1);
      rimMat.roughness = 0.22;
      rimMat.metalness = 0.9;
    }
    roofTreeGroup.visible = tuning.roofTree;
    roofTreeGroup.position.y = carModel === 'sport' ? 1.26 : carModel === 'suv' ? 1.7 : 1.44;
    roofTreeGroup.position.z = carModel === 'sport' ? 0.24 : carModel === 'suv' ? 0.28 : 0.18;
  };

  const applyCarModel = (model: CarModelId) => {
    carModel = model;
    spoilerGroup.visible = model === 'sport';
    suvRackGroup.visible = model === 'suv';
    if (model === 'sport') {
      chassis.scale.set(1.04, 0.86, 1.04);
      chassis.position.y = 0.5;
      cabin.scale.set(0.95, 0.85, 0.88);
      cabin.position.set(0, 0.96, 0.22);
      roof.position.set(0, 1.2, 0.24);
      roofSnow.position.set(0, 1.25, 0.24);
      wheelSteerPivots.forEach((p) => { p.scale.setScalar(1.0); });
    } else if (model === 'suv') {
      chassis.scale.set(1.06, 1.28, 1.02);
      chassis.position.y = 0.68;
      cabin.scale.set(1.05, 1.18, 1.24);
      cabin.position.set(0, 1.32, 0.28);
      roof.position.set(0, 1.62, 0.28);
      roofSnow.position.set(0, 1.68, 0.28);
      wheelSteerPivots.forEach((p) => { p.scale.setScalar(1.18); });
    } else {
      chassis.scale.set(1, 1, 1);
      chassis.position.y = 0.56;
      cabin.scale.set(1, 1, 1);
      cabin.position.set(0, 1.1, 0.15);
      roof.position.set(0, 1.38, 0.18);
      roofSnow.position.set(0, 1.44, 0.18);
      wheelSteerPivots.forEach((p) => { p.scale.setScalar(1.0); });
    }
    applyTuning(tuning);
  };

  const applyHeadlightMode = () => {
    if (headlightMode === 0) {
      headBeam.intensity = 0;
      headlightMat.emissiveIntensity = 0.2;
    } else if (headlightMode === 1) {
      headBeam.intensity = 14;
      headBeam.distance = 36;
      headBeam.angle = Math.PI / 5;
      beamTarget.position.set(0, 0.1, -16);
      headlightMat.emissiveIntensity = 2.2;
    } else {
      headBeam.intensity = 34;
      headBeam.distance = 62;
      headBeam.angle = Math.PI / 3.8;
      beamTarget.position.set(0, 0.35, -28);
      headlightMat.emissiveIntensity = 4.5;
    }
  };
  applyHeadlightMode();

  group.position.copy(position);
  group.rotation.y = heading;
  scene.add(group);

  return {
    group,
    position,
    get heading() {
      return heading;
    },
    get speed() {
      return speed;
    },
    cycleHeadlights: () => {
      headlightMode = ((headlightMode + 1) % 3) as 0 | 1 | 2;
      applyHeadlightMode();
      return headlightMode;
    },
    getHeadlightMode: () => headlightMode,
    getFuelPct: () => fuelPct,
    refuelFull: () => {
      fuelPct = 100;
    },
    setPaintColor: (id: string, hex: number) => {
      paintId = id;
      bodyMat.color.setHex(hex);
    },
    getPaintId: () => paintId,
    setCarModel: (model: CarModelId) => {
      applyCarModel(model);
    },
    getCarModel: () => carModel,
    setTuning: (next: CarTuningState) => {
      applyTuning(next);
    },
    getTuning: () => ({ ...tuning }),
    spawnAt: (x: number, z: number, newHeading: number, yHint = 0) => {
      const gy = groundHeightAt(x, z, yHint);
      position.set(x, gy, z);
      heading = newHeading;
      speed = 0;
      group.position.copy(position);
      group.rotation.y = heading;
    },
    setCompanionVisible: (visible: boolean) => {
      passengerNastya.group.visible = visible;
    },
    resetToPlaza: () => {
      position.set(-4.8, 0, 25.0);
      heading = Math.PI;
      speed = 0;
      group.position.copy(position);
      group.rotation.y = heading;
    },
    update: (
      dt: number,
      throttle: number,
      steer: number,
      handbrake: boolean,
      colliders: BoxCollider[],
      blizzardDrift = false,
      speedMult = 1.0,
      handlingMode: 'arcade' | 'drift' = 'arcade',
    ) => {
      const stageBoost = tuning.engineLevel === 3 ? 1.28 : tuning.engineLevel === 2 ? 1.14 : 1.0;
      const baseAccel = carModel === 'sport' ? 15.5 : carModel === 'suv' ? 12.2 : 11.5;
      const accelRate = baseAccel * stageBoost * speedMult;
      const brakeRate = tuning.winterTires ? 22.0 : 18.0;
      const lowFuel = fuelPct <= 0.5;
      const baseTopSpeed = carModel === 'sport' ? 24.5 : carModel === 'suv' ? 19.5 : 17.5;
      const topSpeed = baseTopSpeed * stageBoost * speedMult;
      const maxForward = lowFuel ? 6.0 : topSpeed;
      const maxReverse = -7.0;

      if (Math.abs(throttle) > 0.08 && !handbrake && fuelPct > 0) {
        fuelPct = Math.max(0, fuelPct - dt * 0.42);
      }

      const onFrozenIce = position.y < -1.1;
      const isDriftActive = tuning.driftMode || handlingMode === 'drift';
      const tireGripBonus = tuning.winterTires ? 0.25 : 0;
      const grip = Math.min(1.15, (onFrozenIce ? 0.55 : blizzardDrift ? 0.72 : 1.0) + tireGripBonus);

      if (handbrake) {
        speed = THREE.MathUtils.damp(speed, 0, 6.5 * grip, dt);
      } else if (throttle > 0.05) {
        if (speed < 0) speed += brakeRate * dt;
        else speed = Math.min(maxForward, speed + throttle * accelRate * dt);
      } else if (throttle < -0.05) {
        if (speed > 0.5) speed -= brakeRate * dt;
        else speed = Math.max(maxReverse, speed + throttle * accelRate * 0.7 * dt);
      } else {
        // Winter rolling resistance
        speed = THREE.MathUtils.damp(speed, 0, 1.8 * grip, dt);
      }

      // Taillight glow flares under braking
      taillightMat.emissiveIntensity =
        handbrake || (throttle < -0.05 && speed > 0) ? 3.2 : 1.4;

      // Steering (front wheel visual + yaw rate proportional to speed)
      steerVisual = THREE.MathUtils.damp(steerVisual, steer * 0.48, 12, dt);
      wheelSteerPivots.forEach((p) => {
        p.rotation.y = steerVisual;
      });

      if (Math.abs(speed) > 0.15) {
        const turnFactor = Math.min(1, Math.abs(speed) / 4.5);
        const dirSign = speed >= 0 ? 1 : -1;
        const turnRate = isDriftActive ? 2.38 : onFrozenIce ? 2.15 : 1.95;
        heading += steer * turnRate * turnFactor * dirSign * dt;
      }

      // Advance along road/ice/ramp plane with collisions
      const fx = -Math.sin(heading);
      const fz = -Math.cos(heading);
      const driftSlide =
        (onFrozenIce || blizzardDrift || isDriftActive) && Math.abs(speed) > 6.0
          ? steer * (speed * 0.085) * (isDriftActive ? 1.55 : onFrozenIce ? 1.45 : 0.9) * (tuning.winterTires && !isDriftActive ? 0.65 : 1.0)
          : 0;
      const rx = Math.cos(heading);
      const rz = -Math.sin(heading);
      const nextX = position.x + (fx * speed + rx * driftSlide) * dt;
      const nextZ = position.z + (fz * speed + rz * driftSlide) * dt;

      const resolved = resolvePlayerCollisions(nextX, nextZ, position.y, colliders, 1.55, true);
      position.x = resolved.x;
      position.z = resolved.z;
      const targetY = groundHeightAt(position.x, position.z, position.y);
      position.y = THREE.MathUtils.damp(position.y, targetY, 14, dt);
      if (resolved.hit) {
        speed *= 0.45;
      }

      group.position.copy(position);
      group.rotation.y = heading;

      // Spin all 4 wheels
      const wheelSpinDelta = (speed / 0.34) * dt;
      wheelSpinMeshes.forEach((w) => {
        w.rotation.x -= wheelSpinDelta;
      });
    },
    dispose: () => {
      scene.remove(group);
      disposables.forEach((d) => d.dispose());
    },
  };
}
