import * as THREE from 'three';

export interface FaceStyleOptions {
  headRadius?: number;
  irisColor?: number;
  browColor?: number;
  lipColor?: number;
  eyeZOffset?: number;
}

export interface FaceControls {
  faceGroup: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  dispose: () => void;
}

// Shared unit geometries & materials across all NPC faces to keep GPU buffers & draw state minimal
let sharedUnitGeos: {
  sphere: THREE.SphereGeometry;
  box: THREE.BoxGeometry;
  cone: THREE.ConeGeometry;
} | null = null;

const sharedColorMats = new Map<string, THREE.Material>();

function getUnitGeos() {
  if (!sharedUnitGeos) {
    sharedUnitGeos = {
      sphere: new THREE.SphereGeometry(1, 8, 6),
      box: new THREE.BoxGeometry(1, 1, 1),
      cone: new THREE.ConeGeometry(1, 1, 6),
    };
    sharedUnitGeos.cone.rotateX(-Math.PI / 2);
  }
  return sharedUnitGeos;
}

function getSharedBasicMat(key: string, params: THREE.MeshBasicMaterialParameters): THREE.MeshBasicMaterial {
  let mat = sharedColorMats.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!mat) {
    mat = new THREE.MeshBasicMaterial(params);
    sharedColorMats.set(key, mat);
  }
  return mat;
}

function getSharedStdMat(key: string, params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  let mat = sharedColorMats.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!mat) {
    mat = new THREE.MeshStandardMaterial(params);
    sharedColorMats.set(key, mat);
  }
  return mat;
}

/**
 * Attaches expressive 3D facial features (sclera, iris, pupil, eyebrows,
 * 3D nose, winter rosy cheeks, and mouth) onto the -Z front of a character head.
 * Uses shared module-level unit geometries & cached materials for high FPS.
 */
export function attachFaceDetails(
  headGroup: THREE.Group,
  opts: FaceStyleOptions = {},
): FaceControls {
  const r = opts.headRadius ?? 0.16;
  const frontZ = -r * 0.88;
  const geos = getUnitGeos();

  const scleraMat = getSharedBasicMat('sclera', { color: 0xf8fafc });
  const irisHex = opts.irisColor ?? 0x3b82f6;
  const irisMat = getSharedBasicMat(`iris_${irisHex}`, { color: irisHex });
  const pupilMat = getSharedBasicMat('pupil', { color: 0x0f172a });
  const browHex = opts.browColor ?? 0x291d16;
  const browMat = getSharedStdMat(`brow_${browHex}`, { color: browHex, roughness: 0.8 });
  const noseMat = getSharedStdMat('nose_skin', { color: 0xe6ac8b, roughness: 0.72 });
  const blushMat = getSharedBasicMat('blush', {
    color: 0xf472b6,
    transparent: true,
    opacity: 0.35,
  });
  const lipHex = opts.lipColor ?? 0xb95c5c;
  const lipMat = getSharedBasicMat(`lip_${lipHex}`, { color: lipHex });

  const faceGroup = new THREE.Group();
  const eyeX = r * 0.33;
  const eyeY = r * 0.13;

  const scleraR = r * 0.145;
  const irisR = r * 0.095;
  const pupilR = r * 0.055;

  [-eyeX, eyeX].forEach((ex) => {
    const sclera = new THREE.Mesh(geos.sphere, scleraMat);
    sclera.scale.set(scleraR, scleraR * 0.85, scleraR * 0.55);
    sclera.position.set(ex, eyeY, frontZ);

    const iris = new THREE.Mesh(geos.sphere, irisMat);
    iris.scale.set(irisR, irisR, irisR * 0.55);
    iris.position.set(ex, eyeY, frontZ - r * 0.045);

    const pupil = new THREE.Mesh(geos.sphere, pupilMat);
    pupil.scale.set(pupilR, pupilR, pupilR * 0.5);
    pupil.position.set(ex, eyeY, frontZ - r * 0.068);

    faceGroup.add(sclera, iris, pupil);
  });

  // Eyebrows (individually returned so fight mode can tilt them angrily!)
  const leftBrow = new THREE.Mesh(geos.box, browMat);
  leftBrow.scale.set(r * 0.32, r * 0.075, r * 0.09);
  leftBrow.position.set(-eyeX, eyeY + r * 0.19, frontZ - r * 0.02);

  const rightBrow = new THREE.Mesh(geos.box, browMat);
  rightBrow.scale.set(r * 0.32, r * 0.075, r * 0.09);
  rightBrow.position.set(eyeX, eyeY + r * 0.19, frontZ - r * 0.02);
  faceGroup.add(leftBrow, rightBrow);

  // 3D Nose
  const nose = new THREE.Mesh(geos.cone, noseMat);
  nose.scale.set(r * 0.11, r * 0.11, r * 0.24);
  nose.position.set(0, -r * 0.04, frontZ - r * 0.08);
  faceGroup.add(nose);

  // Rosy winter cheeks
  const cheekR = r * 0.14;
  [-r * 0.48, r * 0.48].forEach((cx) => {
    const cheek = new THREE.Mesh(geos.sphere, blushMat);
    cheek.scale.set(cheekR * 1.1, cheekR * 0.75, cheekR * 0.35);
    cheek.position.set(cx, -r * 0.14, frontZ + r * 0.03);
    faceGroup.add(cheek);
  });

  // Mouth / Smile
  const mouth = new THREE.Mesh(geos.box, lipMat);
  mouth.scale.set(r * 0.34, r * 0.075, r * 0.08);
  mouth.position.set(0, -r * 0.36, frontZ - r * 0.01);
  faceGroup.add(mouth);

  headGroup.add(faceGroup);

  return {
    faceGroup,
    leftBrow,
    rightBrow,
    dispose: () => {
      // Shared geometries & materials stay cached across NPCs
    },
  };
}

export interface NpcPersonOptions {
  coatColor?: number;
  apronColor?: number;
  hatColor?: number;
  hairColor?: number;
  scarfColor?: number;
  irisColor?: number;
  seated?: boolean;
  yaw?: number;
}

let sharedNpcGeos: {
  leg: THREE.BoxGeometry;
  lap: THREE.BoxGeometry;
  torso: THREE.BoxGeometry;
  arm: THREE.BoxGeometry;
  head: THREE.SphereGeometry;
  hat: THREE.SphereGeometry;
  hairCap: THREE.SphereGeometry;
  backHair: THREE.BoxGeometry;
  scarf: THREE.CylinderGeometry;
  apron: THREE.BoxGeometry;
} | null = null;

function getSharedNpcGeos() {
  if (!sharedNpcGeos) {
    sharedNpcGeos = {
      leg: new THREE.BoxGeometry(0.15, 0.68, 0.15),
      lap: new THREE.BoxGeometry(0.36, 0.16, 0.36),
      torso: new THREE.BoxGeometry(0.44, 0.62, 0.26),
      arm: new THREE.BoxGeometry(0.13, 0.48, 0.13),
      head: new THREE.SphereGeometry(0.155, 10, 8),
      hat: new THREE.SphereGeometry(0.168, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairCap: new THREE.SphereGeometry(0.168, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.65),
      backHair: new THREE.BoxGeometry(0.32, 0.3, 0.15),
      scarf: new THREE.CylinderGeometry(0.145, 0.155, 0.12, 10),
      apron: new THREE.BoxGeometry(0.4, 0.56, 0.04),
    };
  }
  return sharedNpcGeos;
}

export function createNpcPerson(opts: NpcPersonOptions = {}): {
  group: THREE.Group;
  faceGroup: THREE.Group;
  animateWalk: (dt: number, speed: number) => void;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const ng = getSharedNpcGeos();

  const coatHex = opts.coatColor ?? 0x334155;
  const coatMat = getSharedStdMat(`npc_coat_${coatHex}`, { color: coatHex, roughness: 0.85 });
  const pantsMat = getSharedStdMat('npc_pants', { color: 0x1f2937, roughness: 0.9 });
  const skinMat = getSharedStdMat('npc_skin', { color: 0xf1c2a0, roughness: 0.72 });
  const hatHex = opts.hatColor ?? 0xd97706;
  const hatMat = getSharedStdMat(`npc_hat_${hatHex}`, { color: hatHex, roughness: 0.84 });

  const yOffset = opts.seated ? -0.34 : 0;
  let leftLegPivot: THREE.Group | null = null;
  let rightLegPivot: THREE.Group | null = null;

  if (!opts.seated) {
    leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.1, 0.7, 0);
    const lLeg = new THREE.Mesh(ng.leg, pantsMat);
    lLeg.position.set(0, -0.34, 0);
    leftLegPivot.add(lLeg);

    rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.1, 0.7, 0);
    const rLeg = new THREE.Mesh(ng.leg, pantsMat);
    rLeg.position.set(0, -0.34, 0);
    rightLegPivot.add(rLeg);
    group.add(leftLegPivot, rightLegPivot);
  } else {
    const lap = new THREE.Mesh(ng.lap, pantsMat);
    lap.position.set(0, 0.42, -0.14);
    group.add(lap);
  }

  const torso = new THREE.Mesh(ng.torso, coatMat);
  torso.position.set(0, 1.04 + yOffset, 0);
  group.add(torso);

  if (opts.scarfColor !== undefined) {
    const scarfMat = getSharedStdMat(`npc_scarf_${opts.scarfColor}`, {
      color: opts.scarfColor,
      roughness: 0.86,
    });
    const scarf = new THREE.Mesh(ng.scarf, scarfMat);
    scarf.position.set(0, 1.36 + yOffset, 0);
    group.add(scarf);
  }

  if (opts.apronColor !== undefined) {
    const apronMat = getSharedStdMat(`npc_apron_${opts.apronColor}`, {
      color: opts.apronColor,
      roughness: 0.75,
    });
    const apron = new THREE.Mesh(ng.apron, apronMat);
    apron.position.set(0, 0.96 + yOffset, -0.14);
    group.add(apron);
  }

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.29, 1.28 + yOffset, 0);
  const lArm = new THREE.Mesh(ng.arm, coatMat);
  lArm.position.set(0, -0.24, 0);
  leftArmPivot.add(lArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.29, 1.28 + yOffset, 0);
  const rArm = new THREE.Mesh(ng.arm, coatMat);
  rArm.position.set(0, -0.24, 0);
  rightArmPivot.add(rArm);
  group.add(leftArmPivot, rightArmPivot);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.54 + yOffset, 0);
  const head = new THREE.Mesh(ng.head, skinMat);
  headGroup.add(head);

  const face = attachFaceDetails(headGroup, {
    headRadius: 0.155,
    irisColor: opts.irisColor ?? 0x3b82f6,
    lipColor: 0xb05c5c,
  });

  if (opts.hairColor !== undefined) {
    const hairMat = getSharedStdMat(`npc_hair_${opts.hairColor}`, {
      color: opts.hairColor,
      roughness: 0.76,
    });
    const hairCap = new THREE.Mesh(ng.hairCap, hairMat);
    hairCap.position.set(0, 0.02, 0.02);
    const backHair = new THREE.Mesh(ng.backHair, hairMat);
    backHair.position.set(0, -0.09, 0.11);
    headGroup.add(hairCap, backHair);
  } else if (opts.hatColor !== -1) {
    const hat = new THREE.Mesh(ng.hat, hatMat);
    hat.position.y = 0.035;
    headGroup.add(hat);
  }

  group.add(headGroup);
  if (opts.yaw !== undefined) group.rotation.y = opts.yaw;

  let walkPhase = 0;

  return {
    group,
    faceGroup: face.faceGroup,
    animateWalk: (dt: number, speed: number) => {
      if (opts.seated || !leftLegPivot || !rightLegPivot) return;
      if (speed > 0.05) {
        walkPhase += dt * speed * 4.2;
        const swing = Math.sin(walkPhase) * 0.45;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.65;
        rightArmPivot.rotation.x = swing * 0.65;
      } else {
        leftLegPivot.rotation.x = 0;
        rightLegPivot.rotation.x = 0;
        leftArmPivot.rotation.x = 0;
        rightArmPivot.rotation.x = 0;
      }
    },
    dispose: () => {
      face.dispose();
    },
  };
}
