import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { attachFaceDetails } from './faceBuilder';
import { groundHeightAt, resolvePlayerCollisions, type BoxCollider } from './worldTerrain';
import type { NastyaGiftId } from '../types/scene';

export function createNameplateSprite(
  label: string,
  accentHex: string,
): { sprite: THREE.Sprite; dispose: () => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 320, 96);

  const rx = 20;
  const ry = 18;
  const rw = 280;
  const rh = 58;
  const rad = 16;

  ctx.fillStyle = 'rgba(11, 19, 34, 0.86)';
  ctx.beginPath();
  ctx.moveTo(rx + rad, ry);
  ctx.lineTo(rx + rw - rad, ry);
  ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
  ctx.lineTo(rx + rw, ry + rh - rad);
  ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
  ctx.lineTo(rx + rad, ry + rh);
  ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
  ctx.lineTo(rx, ry + rad);
  ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 160, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.65, 0.5, 1);

  return {
    sprite,
    dispose: () => {
      tex.dispose();
      mat.dispose();
    },
  };
}

export interface NastyaNpc {
  group: THREE.Group;
  position: THREE.Vector3;
  getHp: () => number;
  isKnockedOut: () => boolean;
  isFollowing: () => boolean;
  setFollowing: (follow: boolean) => void;
  setPositionImmediate: (x: number, y: number, z: number) => void;
  setGift: (gift: NastyaGiftId | null) => void;
  getGift: () => NastyaGiftId | null;
  setOutfit: (outfitId: string, sunglasses: boolean) => void;
  triggerKiss: () => void;
  startFight: () => void;
  stopFight: () => void;
  takeHit: (attackerPos: THREE.Vector3, damage: number, colliders: BoxCollider[]) => boolean;
  update: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    isNear: boolean,
    fightActive: boolean,
    colliders: BoxCollider[],
    onCounterPunch?: () => void,
    options?: {
      hiddenInCar?: boolean;
      rideSpot?: THREE.Vector3 | null;
      holdingHands?: boolean;
      playerYaw?: number;
      sittingBench?: { x: number; y: number; z: number; yaw: number } | null;
      sittingDinner?: { x: number; y: number; z: number; yaw: number } | null;
      isSkating?: boolean;
      isAirbornePose?: boolean;
      isDancing?: boolean;
    },
  ) => void;
  dispose: () => void;
}

export function getNastyaMoodLabel(
  outfit: string,
  gift: NastyaGiftId | null,
  sunglasses: boolean,
  affection: number,
): string {
  const fav =
    outfit === 'champagne_coat' || outfit === 'ruby_velvet' || outfit === 'ruby'
      ? 'Обожает образ!'
      : outfit === 'emerald'
        ? 'Свежий зимний шик'
        : 'Уютное настроение';
  const gText =
    gift === 'roses'
      ? ' · С розами в руках'
      : gift === 'bear'
        ? ' · С мишкой'
        : gift === 'scarf'
          ? ' · В тёплом шарфе'
          : '';
  const sun = sunglasses ? ' · Очки!' : '';
  return `${fav}${gText}${sun} (${Math.min(100, Math.round(affection))}%)`;
}

export function createNastyaNpc(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): NastyaNpc {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  group.name = 'NastyaNPC';

  const homePos = new THREE.Vector3(14.8, 0, 2.4);
  const position = homePos.clone();
  group.position.copy(position);
  let currentYaw = -Math.PI * 0.65;
  group.rotation.y = currentYaw;

  const coatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1e8dc, roughness: 0.78, metalness: 0.04 }),
  );
  const skirtMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b1d2a, roughness: 0.84 }),
  );
  const scarfMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.88 }),
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf5cbb0, roughness: 0.7 }),
  );
  const darkRedHairMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x6b1426,
      roughness: 0.48,
      metalness: 0.14,
    }),
  );
  const bootMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.52, metalness: 0.15 }),
  );

  const shadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.05, 1.05)),
    track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const bodyPivot = new THREE.Group();

  const legGeo = track(new THREE.CylinderGeometry(0.07, 0.06, 0.66, 8));
  const bootGeo = track(new THREE.BoxGeometry(0.16, 0.18, 0.25));
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.1, 0.75, 0);
  const bladeGeo = track(new THREE.BoxGeometry(0.025, 0.045, 0.34));
  const bladeMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.14 }));
  const lLeg = new THREE.Mesh(legGeo, skirtMat);
  lLeg.position.y = -0.33;
  const lBoot = new THREE.Mesh(bootGeo, bootMat);
  lBoot.position.set(0, -0.66, -0.03);
  const lBlade = new THREE.Mesh(bladeGeo, bladeMat);
  lBlade.position.set(0, -0.77, -0.03);
  lBlade.visible = false;
  leftLegPivot.add(lLeg, lBoot, lBlade);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.1, 0.75, 0);
  const rLeg = new THREE.Mesh(legGeo, skirtMat);
  rLeg.position.y = -0.33;
  const rBoot = new THREE.Mesh(bootGeo, bootMat);
  rBoot.position.set(0, -0.66, -0.03);
  const rBlade = new THREE.Mesh(bladeGeo, bladeMat);
  rBlade.position.set(0, -0.77, -0.03);
  rBlade.visible = false;
  rightLegPivot.add(rLeg, rBoot, rBlade);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  const coatSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.34, 0.56, 12)), coatMat);
  coatSkirt.position.set(0, 0.82, 0);
  coatSkirt.castShadow = true;

  const coatTorso = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.48, 0.26)), coatMat);
  coatTorso.position.set(0, 1.24, 0);
  coatTorso.castShadow = true;

  const scarf = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.13, 12)), scarfMat);
  scarf.position.set(0, 1.48, 0);
  const scarfTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.32, 0.07)), scarfMat);
  scarfTail.position.set(-0.1, 1.32, -0.14);

  const armGeo = track(new THREE.CylinderGeometry(0.065, 0.055, 0.52, 8));
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.28, 1.42, 0);
  const lArm = new THREE.Mesh(armGeo, coatMat);
  lArm.position.set(0, -0.24, 0);
  lArm.castShadow = true;
  leftArmPivot.add(lArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.28, 1.42, 0);
  const rArm = new THREE.Mesh(armGeo, coatMat);
  rArm.position.set(0, -0.24, 0);
  rArm.castShadow = true;
  rightArmPivot.add(rArm);

  // Gift 1: Red Rose Bouquet in Right Hand
  const rosesProp = new THREE.Group();
  const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.7 }));
  const roseMat = track(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 }));
  const wrapMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
  const wrapCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.28, 8)), wrapMat);
  wrapCone.rotation.x = Math.PI;
  wrapCone.position.set(0, -0.05, 0);
  rosesProp.add(wrapCone);
  [[-0.04, 0.04], [0.04, 0.04], [0, -0.04]].forEach(([rx, rz]) => {
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5)), stemMat);
    stem.position.set(rx * 0.5, 0.06, rz * 0.5);
    const bud = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), roseMat);
    bud.position.set(rx, 0.14, rz);
    rosesProp.add(stem, bud);
  });
  rosesProp.position.set(0, -0.48, -0.14);
  rosesProp.rotation.x = -0.35;
  rosesProp.visible = false;
  rightArmPivot.add(rosesProp);

  // Gift 2: Plush Brown Bear in Right Arm
  const bearProp = new THREE.Group();
  const bearMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 }));
  const bearBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 8)), bearMat);
  bearBody.scale.set(1, 1.2, 0.85);
  const bearHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.1, 10, 8)), bearMat);
  bearHead.position.set(0, 0.18, 0);
  const earL = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 6, 6)), bearMat);
  earL.position.set(-0.075, 0.26, 0);
  const earR = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 6, 6)), bearMat);
  earR.position.set(0.075, 0.26, 0);
  bearProp.add(bearBody, bearHead, earL, earR);
  bearProp.position.set(-0.04, -0.46, -0.14);
  bearProp.visible = false;
  rightArmPivot.add(bearProp);

  // Gift 3: Festive Golden Holiday Scarf Accent
  const giftScarf = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.2, 0.055, 8, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 })),
  );
  giftScarf.rotation.x = Math.PI * 0.5;
  giftScarf.position.set(0, 1.5, 0);
  giftScarf.visible = false;
  bodyPivot.add(giftScarf);

  // Head + Expressive 3D Face + Dark-Red Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 16, 14)), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const face = attachFaceDetails(headGroup, {
    headRadius: 0.16,
    irisColor: 0x15803d,
    browColor: 0x4d0e1d,
    lipColor: 0xbe123c,
  });
  disposables.push(face);

  const hairCrown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    darkRedHairMat,
  );
  hairCrown.position.set(0, 0.02, 0.01);
  hairCrown.rotation.x = 0.18;

  const hairBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.46, 0.16)),
    darkRedHairMat,
  );
  hairBack.position.set(0, -0.14, 0.11);
  hairBack.castShadow = true;

  const sideLockGeo = track(new THREE.BoxGeometry(0.07, 0.34, 0.12));
  const leftLock = new THREE.Mesh(sideLockGeo, darkRedHairMat);
  leftLock.position.set(-0.15, -0.09, -0.02);
  const rightLock = new THREE.Mesh(sideLockGeo, darkRedHairMat);
  rightLock.position.set(0.15, -0.09, -0.02);

  const glassesGroup = new THREE.Group();
  const glFrameMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 }));
  const glLensL = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.05, 0.02)), glFrameMat);
  glLensL.position.set(-0.048, 0.024, -0.156);
  const glLensR = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.05, 0.02)), glFrameMat);
  glLensR.position.set(0.048, 0.024, -0.156);
  const glBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.014, 0.02)), glFrameMat);
  glBridge.position.set(0, 0.03, -0.156);
  glassesGroup.add(glLensL, glLensR, glBridge);
  glassesGroup.visible = false;

  headGroup.add(hairCrown, hairBack, leftLock, rightLock, glassesGroup);

  bodyPivot.add(
    coatSkirt,
    coatTorso,
    scarf,
    scarfTail,
    leftArmPivot,
    rightArmPivot,
    headGroup,
  );

  const nameplate = createNameplateSprite('Настя', '#fb7185');
  nameplate.sprite.position.set(0, 2.25, 0);
  disposables.push(nameplate);

  group.add(bodyPivot, nameplate.sprite);
  scene.add(group);

  let hp = 100;
  let following = false;
  let kissTimer = 0;
  let hitRecoilTimer = 0;
  let punchTimer = 0;
  let attackCooldown = 1.1;
  let walkPhase = 0;
  let knockVx = 0;
  let knockVz = 0;
  let currentGift: NastyaGiftId | null = null;

  return {
    group,
    position,
    getHp: () => hp,
    isKnockedOut: () => hp <= 0,
    isFollowing: () => following,
    setFollowing: (follow: boolean) => {
      following = follow;
    },
    setPositionImmediate: (x: number, y: number, z: number) => {
      position.set(x, y, z);
      group.position.copy(position);
    },
    setGift: (gift: NastyaGiftId | null) => {
      currentGift = gift;
      rosesProp.visible = gift === 'roses';
      bearProp.visible = gift === 'bear';
      giftScarf.visible = gift === 'scarf';
    },
    getGift: () => currentGift,
    setOutfit: (outfitId: string, sunglasses: boolean) => {
      glassesGroup.visible = sunglasses;
      if (outfitId === 'champagne_coat' || outfitId === 'violet') {
        coatMat.color.setHex(0xeab308);
        skirtMat.color.setHex(0x1f2937);
        scarfMat.color.setHex(0xfef3c7);
      } else if (outfitId === 'ruby' || outfitId === 'ruby_velvet') {
        coatMat.color.setHex(0x9f1239);
        skirtMat.color.setHex(0x1c1917);
        scarfMat.color.setHex(0xfde047);
      } else if (outfitId === 'emerald') {
        coatMat.color.setHex(0x047857);
        skirtMat.color.setHex(0x1e293b);
        scarfMat.color.setHex(0xfef3c7);
      } else {
        coatMat.color.setHex(0xf1e8dc);
        skirtMat.color.setHex(0x3b1d2a);
        scarfMat.color.setHex(0xbe123c);
      }
    },
    triggerKiss: () => {
      kissTimer = 4.0;
    },
    startFight: () => {
      following = false;
      kissTimer = 0;
      hp = 100;
      attackCooldown = 0.9;
      hitRecoilTimer = 0;
      punchTimer = 0;
    },
    stopFight: () => {
      hp = 100;
      hitRecoilTimer = 0;
      punchTimer = 0;
      knockVx = 0;
      knockVz = 0;
    },
    takeHit: (attackerPos: THREE.Vector3, damage: number, colliders: BoxCollider[]) => {
      if (hp <= 0) return false;
      hp = Math.max(0, hp - damage);
      hitRecoilTimer = 0.32;
      const dx = position.x - attackerPos.x;
      const dz = position.z - attackerPos.z;
      const len = Math.max(0.1, Math.hypot(dx, dz));
      knockVx = (dx / len) * 5.2;
      knockVz = (dz / len) * 5.2;
      const pushed = resolvePlayerCollisions(
        position.x + knockVx * 0.08,
        position.z + knockVz * 0.08,
        position.y,
        colliders,
        0.55,
      );
      position.x = pushed.x;
      position.z = pushed.z;
      return hp <= 0;
    },
    update: (
      dt: number,
      elapsed: number,
      playerPos: THREE.Vector3,
      isNear: boolean,
      fightActive: boolean,
      colliders: BoxCollider[],
      onCounterPunch?: () => void,
      options?: {
        hiddenInCar?: boolean;
        rideSpot?: THREE.Vector3 | null;
        holdingHands?: boolean;
        playerYaw?: number;
        sittingBench?: { x: number; y: number; z: number; yaw: number } | null;
        sittingDinner?: { x: number; y: number; z: number; yaw: number } | null;
        isSkating?: boolean;
        isAirbornePose?: boolean;
        isDancing?: boolean;
      },
    ) => {
      if (options?.hiddenInCar) {
        group.visible = false;
        position.copy(playerPos);
        return;
      }
      group.visible = true;
      const skatingActive = Boolean(options?.isSkating);
      lBlade.visible = skatingActive;
      rBlade.visible = skatingActive;

      if (kissTimer > 0) {
        kissTimer = Math.max(0, kissTimer - dt);
      }

      if (options?.sittingDinner) {
        const sd = options.sittingDinner;
        position.set(sd.x, sd.y, sd.z);
        currentYaw = sd.yaw;
        group.position.copy(position);
        group.rotation.y = currentYaw;
        bodyPivot.position.y = -0.32;
        leftLegPivot.position.set(-0.11, 0.72, -0.05);
        rightLegPivot.position.set(0.11, 0.72, -0.05);
        leftLegPivot.rotation.x = -1.42;
        rightLegPivot.rotation.x = -1.42;
        leftArmPivot.rotation.x = -0.65 + Math.sin(elapsed * 2.4) * 0.08;
        rightArmPivot.rotation.x = -0.72 - Math.sin(elapsed * 2.4) * 0.08;
        headGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.08;
        return;
      }

      if (options?.sittingBench) {
        const sb = options.sittingBench;
        position.set(sb.x, sb.y, sb.z);
        currentYaw = sb.yaw;
        group.position.copy(position);
        group.rotation.y = currentYaw;
        bodyPivot.position.y = -0.32;
        leftLegPivot.position.set(-0.11, 0.72, -0.05);
        rightLegPivot.position.set(0.11, 0.72, -0.05);
        leftLegPivot.rotation.x = -1.4;
        rightLegPivot.rotation.x = -1.4;
        leftArmPivot.rotation.x = -0.25;
        rightArmPivot.rotation.x = -0.25;
        return;
      }
      bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, 0, 12, dt);
      leftLegPivot.position.set(-0.1, 0.75, 0);
      rightLegPivot.position.set(0.1, 0.75, 0);

      if (options?.rideSpot) {
        position.copy(options.rideSpot);
        group.position.copy(position);
        if (options.isAirbornePose) {
          currentYaw = options.playerYaw ?? currentYaw;
          group.rotation.y = currentYaw;
          leftLegPivot.rotation.x = -0.55;
          rightLegPivot.rotation.x = -0.45;
          leftArmPivot.rotation.x = -2.45;
          rightArmPivot.rotation.x = -2.45;
          return;
        }
        const dx = playerPos.x - position.x;
        const dz = playerPos.z - position.z;
        if (Math.hypot(dx, dz) > 0.05) {
          currentYaw = Math.atan2(-dx, -dz);
        }
        group.rotation.y = currentYaw;
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
        return;
      }

      // Apply knockback decay
      if (Math.hypot(knockVx, knockVz) > 0.08) {
        const res = resolvePlayerCollisions(
          position.x + knockVx * dt,
          position.z + knockVz * dt,
          position.y,
          colliders,
          0.55,
        );
        position.x = res.x;
        position.z = res.z;
        knockVx = THREE.MathUtils.damp(knockVx, 0, 8, dt);
        knockVz = THREE.MathUtils.damp(knockVz, 0, 8, dt);
      }

      let moveSpeed = 0;

      if (fightActive) {
        if (hp <= 0) {
          bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, -0.45, 8, dt);
          bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, 0.35, 8, dt);
          headGroup.rotation.z = Math.sin(elapsed * 6) * 0.14;
          rightArmPivot.rotation.x = 0.2;
          leftArmPivot.rotation.x = 0.2;
        } else {
          bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, 0, 10, dt);
          headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, 10, dt);

          const dx = playerPos.x - position.x;
          const dz = playerPos.z - position.z;
          const dist = Math.hypot(dx, dz);
          const targetYaw = Math.atan2(-dx, -dz);
          let diff = targetYaw - currentYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          currentYaw += diff * Math.min(1, dt * 8);

          if (dist > 1.75 && dist < 16) {
            const step = 2.6;
            moveSpeed = step;
            const res = resolvePlayerCollisions(
              position.x + (dx / dist) * step * dt,
              position.z + (dz / dist) * step * dt,
              position.y,
              colliders,
              0.55,
            );
            position.x = res.x;
            position.z = res.z;
          }

          attackCooldown -= dt;
          if (dist < 2.6 && Math.abs(playerPos.y - position.y) < 1.5 && attackCooldown <= 0) {
            punchTimer = 0.3;
            attackCooldown = 1.35 + Math.random() * 0.45;
            onCounterPunch?.();
          }
        }
      } else if (following) {
        bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, 0, 10, dt);
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, kissTimer > 0 ? 0.16 : 0, 10, dt);

        const holding = Boolean(options?.holdingHands);
        const pYaw = options?.playerYaw ?? currentYaw;
        const sideOffsetX = holding ? Math.cos(pYaw) * 0.6 : 0;
        const sideOffsetZ = holding ? -Math.sin(pYaw) * 0.6 : 0;
        const targetX = playerPos.x + sideOffsetX;
        const targetZ = playerPos.z + sideOffsetZ;

        const dx = targetX - position.x;
        const dz = targetZ - position.z;
        const dist2D = Math.hypot(dx, dz);
        const dist3D = Math.hypot(dx, playerPos.y - position.y, dz);

        // If player teleported or took metro far ahead, appear right next to Nikita
        if (dist3D > 26 || Math.abs(playerPos.y - position.y) > 7.5) {
          const placed = resolvePlayerCollisions(
            targetX + (holding ? 0 : 1.15),
            targetZ + (holding ? 0 : 0.65),
            playerPos.y,
            colliders,
            0.42,
          );
          position.set(placed.x, playerPos.y, placed.z);
        } else if (holding) {
          if (dist2D > 0.08) {
            const step = Math.min(dist2D / Math.max(0.016, dt), dist2D > 3.5 ? 7.8 : 5.4);
            moveSpeed = dist2D > 0.22 ? step : 0;
            const res = resolvePlayerCollisions(
              position.x + (dx / dist2D) * Math.min(dist2D, step * dt),
              position.z + (dz / dist2D) * Math.min(dist2D, step * dt),
              playerPos.y,
              colliders,
              0.38,
            );
            position.x = res.x;
            position.z = res.z;
          }
          let targetYaw = pYaw;
          if (dist2D > 1.35) {
            targetYaw = Math.atan2(-dx, -dz);
          }
          let diff = targetYaw - currentYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          currentYaw += diff * Math.min(1, dt * 10);
        } else {
          if (dist2D > 1.45) {
            const step = dist2D > 5.5 ? 7.6 : 4.6;
            moveSpeed = step;
            const res = resolvePlayerCollisions(
              position.x + (dx / dist2D) * step * dt,
              position.z + (dz / dist2D) * step * dt,
              position.y,
              colliders,
              0.42,
            );
            position.x = res.x;
            position.z = res.z;
          }
          if (dist2D > 0.1) {
            const targetYaw = Math.atan2(-dx, -dz);
            let diff = targetYaw - currentYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            currentYaw += diff * Math.min(1, dt * 8);
          }
        }
        rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0.08, 6, dt);
      } else {
        bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, 0, 10, dt);
        headGroup.rotation.z = THREE.MathUtils.damp(headGroup.rotation.z, 0, 10, dt);

        // Return calmly toward homePos on Poshtova Ploshcha if moved during spar
        const hdx = homePos.x - position.x;
        const hdz = homePos.z - position.z;
        const hDist = Math.hypot(hdx, hdz);
        if (hDist > 0.2 && position.y < 1.5) {
          moveSpeed = 1.6;
          position.x += (hdx / hDist) * moveSpeed * dt;
          position.z += (hdz / hDist) * moveSpeed * dt;
        }

        if (isNear) {
          const dx = playerPos.x - position.x;
          const dz = playerPos.z - position.z;
          const targetYaw = Math.atan2(-dx, -dz);
          let diff = targetYaw - currentYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          currentYaw += diff * Math.min(1, dt * 6);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(
            rightArmPivot.rotation.z,
            0.65 + Math.sin(elapsed * 5.2) * 0.18,
            10,
            dt,
          );
        } else {
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0.08, 6, dt);
        }
      }

      // Track vertical surface (stairs, 2nd floor, rooftop, metro)
      const targetGroundY = groundHeightAt(position.x, position.z, position.y);
      position.y = THREE.MathUtils.damp(position.y, targetGroundY, 14, dt);

      // Leg & arm animations
      if (moveSpeed > 0.1) {
        if (skatingActive) {
          walkPhase += dt * moveSpeed * 1.45;
          const glide = Math.sin(walkPhase) * 0.52;
          leftLegPivot.rotation.x = glide;
          rightLegPivot.rotation.x = -glide;
          bodyPivot.rotation.z = Math.sin(walkPhase) * 0.07;
        } else {
          walkPhase += dt * moveSpeed * 2.6;
          const swing = Math.sin(walkPhase) * 0.45;
          leftLegPivot.rotation.x = swing;
          rightLegPivot.rotation.x = -swing;
        }
      } else {
        leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
        rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
      }

      const isLinkingHands = Boolean(options?.holdingHands && following && !fightActive && kissTimer <= 0);
      const isDancingNow = Boolean(options?.isDancing && following && !fightActive && kissTimer <= 0 && moveSpeed < 0.25);
      if (kissTimer > 0) {
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.75, 10, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -0.75, 10, dt);
      } else if (isDancingNow) {
        const dWave = elapsed * 7.2;
        bodyPivot.position.y = Math.abs(Math.sin(dWave)) * 0.07;
        bodyPivot.rotation.z = Math.sin(dWave * 0.5) * 0.08;
        leftArmPivot.rotation.x = -1.05 + Math.sin(dWave) * 0.42;
        rightArmPivot.rotation.x = -1.05 - Math.sin(dWave) * 0.42;
        leftLegPivot.rotation.x = Math.sin(dWave) * 0.22;
        rightLegPivot.rotation.x = -Math.sin(dWave) * 0.22;
      } else if (punchTimer > 0) {
        punchTimer = Math.max(0, punchTimer - dt);
        const p = Math.sin((punchTimer / 0.3) * Math.PI);
        rightArmPivot.rotation.x = -p * 1.95;
        leftArmPivot.rotation.x = -0.85;
      } else if (fightActive && hp > 0) {
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.95, 10, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -0.95, 10, dt);
        rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0.08, 10, dt);
      } else if (isLinkingHands) {
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, 0.26, 12, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0, 10, dt);
      } else {
        bodyPivot.rotation.z = THREE.MathUtils.damp(bodyPivot.rotation.z, 0, 10, dt);
        leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, 0, 10, dt);
        rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0, 10, dt);
      }

      if (hitRecoilTimer > 0) {
        hitRecoilTimer = Math.max(0, hitRecoilTimer - dt);
        bodyPivot.rotation.x = Math.sin((hitRecoilTimer / 0.32) * Math.PI) * 0.32;
      } else if (kissTimer > 0) {
        bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, -0.16, 10, dt);
      } else if (hp > 0) {
        bodyPivot.rotation.x = THREE.MathUtils.damp(bodyPivot.rotation.x, 0, 12, dt);
      }

      const browTilt = fightActive ? 0.28 : 0;
      face.leftBrow.rotation.z = THREE.MathUtils.damp(face.leftBrow.rotation.z, -browTilt, 10, dt);
      face.rightBrow.rotation.z = THREE.MathUtils.damp(face.rightBrow.rotation.z, browTilt, 10, dt);

      headGroup.position.y = 1.66 + Math.sin(elapsed * 2.1) * 0.012;
      leftArmPivot.rotation.z = THREE.MathUtils.damp(
        leftArmPivot.rotation.z,
        isLinkingHands ? -0.34 : -0.08,
        12,
        dt,
      );
      group.position.copy(position);
      group.rotation.y = currentYaw;
    },
    dispose: () => {
      scene.remove(group);
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface HeartParticlesSystem {
  spawnBurst: (origin: THREE.Vector3) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

interface HeartUnit {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  baseScale: number;
}

export function createHeartParticles(scene: THREE.Scene): HeartParticlesSystem {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  ctx.save();
  ctx.translate(64, 68);
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(-48, 4, -52, -38, -22, -44);
  ctx.bezierCurveTo(-6, -46, 0, -28, 0, -24);
  ctx.bezierCurveTo(0, -28, 6, -46, 22, -44);
  ctx.bezierCurveTo(52, -38, 48, 4, 0, 34);
  ctx.closePath();

  const grad = ctx.createRadialGradient(0, -10, 4, 0, -4, 52);
  grad.addColorStop(0, '#ff85a1');
  grad.addColorStop(0.55, '#f43f5e');
  grad.addColorStop(1, '#be123c');
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(244, 63, 94, 0.85)';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.restore();

  const heartTex = new THREE.CanvasTexture(canvas);
  heartTex.colorSpace = THREE.SRGBColorSpace;
  heartTex.needsUpdate = true;

  const hearts: HeartUnit[] = [];

  const spawnBurst = (origin: THREE.Vector3) => {
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.SpriteMaterial({
        map: heartTex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / 24) * Math.PI * 2 + Math.random() * 0.4;
      const rad = 0.25 + Math.random() * 0.9;
      sprite.position.set(
        origin.x + Math.cos(angle) * rad,
        origin.y + 1.2 + Math.random() * 0.8,
        origin.z + Math.sin(angle) * rad,
      );
      const scale = 0.34 + Math.random() * 0.32;
      sprite.scale.set(scale, scale, 1);
      scene.add(sprite);
      hearts.push({
        sprite,
        vx: Math.cos(angle) * (0.35 + Math.random() * 0.45),
        vy: 1.05 + Math.random() * 1.15,
        vz: Math.sin(angle) * (0.35 + Math.random() * 0.45),
        age: -Math.random() * 1.4,
        life: 3.2 + Math.random() * 1.5,
        baseScale: scale,
      });
    }
  };

  const update = (dt: number) => {
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.age += dt;
      if (h.age < 0) {
        h.sprite.visible = false;
        continue;
      }
      h.sprite.visible = true;
      if (h.age >= h.life) {
        scene.remove(h.sprite);
        (h.sprite.material as THREE.SpriteMaterial).dispose();
        hearts.splice(i, 1);
        continue;
      }
      const p = h.age / h.life;
      h.sprite.position.x += h.vx * dt + Math.sin(h.age * 4) * dt * 0.25;
      h.sprite.position.y += h.vy * dt;
      h.sprite.position.z += h.vz * dt;
      const s = h.baseScale * (0.85 + Math.sin(p * Math.PI) * 0.45);
      h.sprite.scale.set(s, s, 1);
      (h.sprite.material as THREE.SpriteMaterial).opacity =
        p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);
    }
  };

  const dispose = () => {
    hearts.forEach((h) => {
      scene.remove(h.sprite);
      (h.sprite.material as THREE.SpriteMaterial).dispose();
    });
    hearts.length = 0;
    heartTex.dispose();
  };

  return { spawnBurst, update, dispose };
}

export function createImpactParticles(scene: THREE.Scene): HeartParticlesSystem {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.4, '#fde047');
  g.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  const sparkTex = new THREE.CanvasTexture(canvas);
  sparkTex.colorSpace = THREE.SRGBColorSpace;
  sparkTex.needsUpdate = true;

  const sparks: HeartUnit[] = [];

  const spawnBurst = (origin: THREE.Vector3) => {
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.SpriteMaterial({
        map: sparkTex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(origin.x, origin.y + 1.25, origin.z);
      const scale = 0.26 + Math.random() * 0.24;
      sprite.scale.set(scale, scale, 1);
      scene.add(sprite);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      sparks.push({
        sprite,
        vx: Math.cos(a) * spd,
        vy: 0.6 + Math.random() * 1.8,
        vz: Math.sin(a) * spd,
        age: 0,
        life: 0.42 + Math.random() * 0.2,
        baseScale: scale,
      });
    }
  };

  const update = (dt: number) => {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        scene.remove(s.sprite);
        (s.sprite.material as THREE.SpriteMaterial).dispose();
        sparks.splice(i, 1);
        continue;
      }
      const p = s.age / s.life;
      s.sprite.position.x += s.vx * dt;
      s.sprite.position.y += s.vy * dt;
      s.sprite.position.z += s.vz * dt;
      s.vy -= 4.5 * dt;
      (s.sprite.material as THREE.SpriteMaterial).opacity = 1 - p;
    }
  };

  const dispose = () => {
    sparks.forEach((s) => {
      scene.remove(s.sprite);
      (s.sprite.material as THREE.SpriteMaterial).dispose();
    });
    sparks.length = 0;
    sparkTex.dispose();
  };

  return { spawnBurst, update, dispose };
}
