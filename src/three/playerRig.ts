import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { createNameplateSprite } from './nastyaNpc';
import { attachFaceDetails } from './faceBuilder';
import type { WeatherMode } from '../types/scene';

export interface PlayerAvatarRig {
  group: THREE.Group;
  setOutfit: (outfitId: string, sunglasses: boolean) => void;
  triggerPunch: () => void;
  triggerHitRecoil: () => void;
  triggerKiss: () => void;
  triggerConsume: (kind: 'food' | 'drink') => void;
  updateWalkAnimation: (
    dt: number,
    speed: number,
    yaw: number,
    isFighting?: boolean,
    isSkating?: boolean,
    isFishing?: boolean,
    isRidingBike?: boolean,
    holdingHands?: boolean,
    isSlidingTube?: boolean,
    isSittingSwing?: boolean,
    isSittingBench?: boolean,
    isRidingSnowmobile?: boolean,
    isDancing?: boolean,
    isAirbornePose?: boolean,
    skiGear?: 'none' | 'snowboard' | 'ski',
  ) => void;
  dispose: () => void;
}

export function createPlayerAvatar(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): PlayerAvatarRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  group.name = 'WinterWalkerAvatar';

  const coatMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.82, metalness: 0.05 }),
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.88, metalness: 0.05 }),
  );
  const scarfMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.9 }),
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1c2a0, roughness: 0.72 }),
  );
  const hatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 }),
  );
  const bootMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.15 }),
  );

  // Soft radial contact shadow on snow
  const shadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.1, 1.1)),
    track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    ),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  // Legs (pivoted at hip y = 0.78)
  const legGeo = track(new THREE.BoxGeometry(0.18, 0.68, 0.18));
  const bootGeo = track(new THREE.BoxGeometry(0.2, 0.16, 0.28));

  const skateBladeGeo = track(new THREE.BoxGeometry(0.035, 0.05, 0.34));
  const skateBladeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.92 }),
  );

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, 0.78, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(0, -0.34, 0);
  leftLeg.castShadow = true;
  const leftBoot = new THREE.Mesh(bootGeo, bootMat);
  leftBoot.position.set(0, -0.7, -0.04);
  const leftBlade = new THREE.Mesh(skateBladeGeo, skateBladeMat);
  leftBlade.position.set(0, -0.79, -0.04);
  leftBlade.visible = false;
  leftLegPivot.add(leftLeg, leftBoot, leftBlade);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, 0.78, 0);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0, -0.34, 0);
  rightLeg.castShadow = true;
  const rightBoot = new THREE.Mesh(bootGeo, bootMat);
  rightBoot.position.set(0, -0.7, -0.04);
  const rightBlade = new THREE.Mesh(skateBladeGeo, skateBladeMat);
  rightBlade.position.set(0, -0.79, -0.04);
  rightBlade.visible = false;
  rightLegPivot.add(rightLeg, rightBoot, rightBlade);

  // Upper Body Group (tilts on punch / hit recoil)
  const upperBody = new THREE.Group();

  // Winter Coat Torso
  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.68, 0.3)), coatMat);
  torso.position.set(0, 1.12, 0);
  torso.castShadow = true;

  // Knit Scarf
  const scarf = new THREE.Mesh(track(new THREE.CylinderGeometry(0.19, 0.21, 0.14, 12)), scarfMat);
  scarf.position.set(0, 1.48, 0);
  const scarfTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.34, 0.08)), scarfMat);
  scarfTail.position.set(0.12, 1.32, -0.14);

  // Arms (pivoted at shoulders y = 1.4)
  const armGeo = track(new THREE.BoxGeometry(0.15, 0.56, 0.15));
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 1.4, 0);
  const leftArm = new THREE.Mesh(armGeo, coatMat);
  leftArm.position.set(0, -0.26, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.34, 1.4, 0);
  const rightArm = new THREE.Mesh(armGeo, coatMat);
  rightArm.position.set(0, -0.26, 0);
  rightArm.castShadow = true;

  // Handheld Drink Cup
  const drinkProp = new THREE.Group();
  const cupBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.068, 0.052, 0.17, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })),
  );
  const cupSleeve = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.071, 0.064, 0.07, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 })),
  );
  const cupLid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.073, 0.073, 0.025, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })),
  );
  cupLid.position.y = 0.095;
  drinkProp.add(cupBody, cupSleeve, cupLid);
  drinkProp.position.set(0, -0.54, -0.08);
  drinkProp.visible = false;

  // Handheld Pastry / Food Snack
  const foodProp = new THREE.Group();
  const pastryMesh = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.065, 0.032, 8, 12, Math.PI * 1.45)),
    track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 })),
  );
  pastryMesh.rotation.x = Math.PI * 0.4;
  foodProp.add(pastryMesh);
  foodProp.position.set(0, -0.54, -0.09);
  foodProp.visible = false;

  // Handheld Fishing Rod + Line + Red Bobber (shown during Trukhaniv fishing)
  const fishingRodProp = new THREE.Group();
  const rodShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.015, 0.028, 2.35, 6)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })),
  );
  rodShaft.rotation.x = -Math.PI * 0.36;
  rodShaft.position.set(0, 0.48, -1.0);
  const rodLine = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.005, 0.005, 2.2, 4)),
    track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })),
  );
  rodLine.position.set(0, -0.06, -2.02);
  const rodBobber = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.065, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xef4444 })),
  );
  rodBobber.position.set(0, -1.16, -2.02);
  fishingRodProp.add(rodShaft, rodLine, rodBobber);
  fishingRodProp.position.set(0, -0.5, -0.06);
  fishingRodProp.visible = false;

  rightArmPivot.add(rightArm, drinkProp, foodProp, fishingRodProp);

  // Head + Expressive 3D Face + Beanie Hat
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.65, 0);
  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 14, 12)), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const face = attachFaceDetails(headGroup, {
    headRadius: 0.17,
    irisColor: 0x3b82f6,
    browColor: 0x2b1e16,
    lipColor: 0xb95c5c,
  });
  disposables.push(face);

  const hat = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hatMat,
  );
  hat.position.set(0, 0.04, 0);
  const pom = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 8, 8)), scarfMat);
  pom.position.set(0, 0.24, 0);

  // Stylish Winter Sunglasses (toggled via Globus Boutique)
  const glassesGroup = new THREE.Group();
  const glFrameMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 }));
  const glLensL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.055, 0.02)), glFrameMat);
  glLensL.position.set(-0.052, 0.025, -0.165);
  const glLensR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.055, 0.02)), glFrameMat);
  glLensR.position.set(0.052, 0.025, -0.165);
  const glBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.015, 0.02)), glFrameMat);
  glBridge.position.set(0, 0.032, -0.165);
  glassesGroup.add(glLensL, glLensR, glBridge);
  glassesGroup.visible = false;

  headGroup.add(hat, pom, glassesGroup);

  upperBody.add(torso, scarf, scarfTail, leftArmPivot, rightArmPivot, headGroup);

  // Rideable Trukhaniv Cruiser Bicycle (visible under Nikita when isRidingBike = true)
  const bikeGroup = new THREE.Group();
  const bikeFrameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.65 }),
  );
  const bikeTireMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 }),
  );
  const bikeRimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 }),
  );
  const bTireGeo = track(new THREE.TorusGeometry(0.32, 0.045, 8, 16));
  const bSpokeGeo = track(new THREE.BoxGeometry(0.02, 0.6, 0.02));
  const makeWheel = () => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(bTireGeo, bikeTireMat);
    tire.rotation.y = Math.PI * 0.5;
    w.add(tire);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(bSpokeGeo, bikeRimMat);
      sp.rotation.x = (s * Math.PI) / 3;
      w.add(sp);
    }
    return w;
  };
  const bikeFrontWheel = makeWheel();
  bikeFrontWheel.position.set(0, 0.34, -0.58);
  const bikeRearWheel = makeWheel();
  bikeRearWheel.position.set(0, 0.34, 0.58);
  const bikeTubeGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.74, 6));
  const bTopTube = new THREE.Mesh(bikeTubeGeo, bikeFrameMat);
  bTopTube.position.set(0, 0.74, 0);
  bTopTube.rotation.x = Math.PI * 0.5;
  const bDownTube = new THREE.Mesh(bikeTubeGeo, bikeFrameMat);
  bDownTube.position.set(0, 0.52, -0.2);
  bDownTube.rotation.x = -0.82;
  const bFork = new THREE.Mesh(bikeTubeGeo, bikeFrameMat);
  bFork.position.set(0, 0.62, -0.46);
  bFork.rotation.x = 0.24;
  const bBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.045, 0.045)), bikeTireMat);
  bBar.position.set(0, 1.0, -0.42);
  const bLamp = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.07, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  bLamp.position.set(0, 0.96, -0.49);
  bikeGroup.add(bikeFrontWheel, bikeRearWheel, bTopTube, bDownTube, bFork, bBar, bLamp);
  bikeGroup.visible = false;

  // Inflatable Snow Tube (visible under Nikita while sliding down the Fair tubing slide)
  const snowTubeMesh = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.56, 0.24, 10, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, metalness: 0.1 })),
  );
  snowTubeMesh.rotation.x = Math.PI * 0.5;
  snowTubeMesh.position.set(0, 0.26, 0.05);
  snowTubeMesh.visible = false;

  // 3D Freestyle Snowboard Deck & Bindings
  const snowboardGroup = new THREE.Group();
  const boardDeckMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.35, clearcoat: 0.9 }),
  );
  const boardStripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.25 }),
  );
  const boardDeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.04, 1.56)), boardDeckMat);
  boardDeck.position.y = 0.03;
  const boardStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.045, 1.1)), boardStripeMat);
  boardStripe.position.y = 0.034;
  const boardTipF = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.04, 0.22)), boardDeckMat);
  boardTipF.position.set(0, 0.075, -0.86);
  boardTipF.rotation.x = 0.38;
  const boardTipB = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.04, 0.22)), boardDeckMat);
  boardTipB.position.set(0, 0.075, 0.86);
  boardTipB.rotation.x = -0.38;
  snowboardGroup.add(boardDeck, boardStripe, boardTipF, boardTipB);
  snowboardGroup.rotation.y = 0.35;
  snowboardGroup.visible = false;

  // 3D Alpine Skis + Poles
  const skiGroup = new THREE.Group();
  const skiMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.35, clearcoat: 0.9 }),
  );
  const poleMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.85 }));
  [-0.14, 0.14].forEach((sx) => {
    const ski = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.035, 1.72)), skiMat);
    ski.position.set(sx, 0.025, -0.08);
    const tip = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.035, 0.18)), skiMat);
    tip.position.set(sx, 0.065, -1.0);
    tip.rotation.x = 0.42;
    skiGroup.add(ski, tip);
  });
  const skiPoleL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.012, 1.08, 6)), poleMat);
  skiPoleL.position.set(-0.42, 0.62, -0.18);
  skiPoleL.rotation.x = 0.35;
  const skiPoleR = skiPoleL.clone();
  skiPoleR.position.x = 0.42;
  skiGroup.add(skiPoleL, skiPoleR);
  skiGroup.visible = false;

  // Floating "Никита" nameplate above head
  const nameplate = createNameplateSprite('Никита', '#60a5fa');
  nameplate.sprite.position.set(0, 2.32, 0);
  disposables.push(nameplate);

  group.add(
    leftLegPivot,
    rightLegPivot,
    upperBody,
    bikeGroup,
    snowTubeMesh,
    snowboardGroup,
    skiGroup,
    nameplate.sprite,
  );

  scene.add(group);

  let walkPhase = 0;
  let fishPhase = 0;
  let punchTimer = 0;
  let punchHand: 1 | -1 = 1;
  let recoilTimer = 0;
  let kissTimer = 0;
  let consumeTimer = 0;
  let consumeKind: 'food' | 'drink' = 'drink';

  let dancePhase = 0;

  return {
    group,
    setOutfit: (outfitId: string, sunglasses: boolean) => {
      glassesGroup.visible = sunglasses;
      if (outfitId === 'emerald' || outfitId === 'emerald_parka') {
        coatMat.color.setHex(0x047857);
        hatMat.color.setHex(0xfef3c7);
        scarfMat.color.setHex(0xf59e0b);
      } else if (outfitId === 'burgundy' || outfitId === 'festive_crimson') {
        coatMat.color.setHex(0x7f1d1d);
        hatMat.color.setHex(0x0f172a);
        scarfMat.color.setHex(0xfde047);
      } else if (outfitId === 'gold_parka') {
        coatMat.color.setHex(0xb45309);
        hatMat.color.setHex(0x1e293b);
        scarfMat.color.setHex(0xfef3c7);
      } else {
        coatMat.color.setHex(0x1e3a5f);
        hatMat.color.setHex(0xf59e0b);
        scarfMat.color.setHex(0xb91c1c);
      }
    },
    triggerPunch: () => {
      punchTimer = 0.28;
      punchHand = punchHand === 1 ? -1 : 1;
    },
    triggerHitRecoil: () => {
      recoilTimer = 0.24;
    },
    triggerKiss: () => {
      kissTimer = 4.0;
    },
    triggerConsume: (kind: 'food' | 'drink') => {
      consumeKind = kind;
      consumeTimer = 2.6;
    },
    updateWalkAnimation: (
      dt: number,
      speed: number,
      yaw: number,
      isFighting = false,
      isSkating = false,
      isFishing = false,
      isRidingBike = false,
      holdingHands = false,
      isSlidingTube = false,
      isSittingSwing = false,
      isSittingBench = false,
      isRidingSnowmobile = false,
      isDancing = false,
      isAirbornePose = false,
      skiGear: 'none' | 'snowboard' | 'ski' = 'none',
    ) => {
      group.rotation.y = yaw;
      leftBlade.visible = isSkating && !isRidingBike && !isSlidingTube && !isSittingSwing && !isSittingBench && !isRidingSnowmobile && !isAirbornePose && skiGear === 'none';
      rightBlade.visible = isSkating && !isRidingBike && !isSlidingTube && !isSittingSwing && !isSittingBench && !isRidingSnowmobile && !isAirbornePose && skiGear === 'none';
      bikeGroup.visible = isRidingBike;
      snowTubeMesh.visible = isSlidingTube;
      fishingRodProp.visible = isFishing;
      snowboardGroup.visible = skiGear === 'snowboard' && !isRidingBike && !isSlidingTube;
      skiGroup.visible = skiGear === 'ski' && !isRidingBike && !isSlidingTube;
      const ridingBoardOrSki = skiGear === 'snowboard' || skiGear === 'ski';

      if (ridingBoardOrSki) {
        if (skiGear === 'snowboard') {
          upperBody.position.set(0, -0.05, 0);
          upperBody.rotation.y = 0.48;
          upperBody.rotation.z = Math.sin(walkPhase * 1.4) * 0.06;
          leftLegPivot.position.set(-0.1, 0.75, -0.14);
          rightLegPivot.position.set(0.1, 0.75, 0.14);
          leftLegPivot.rotation.x = -0.26;
          rightLegPivot.rotation.x = 0.22;
          leftLegPivot.rotation.z = -0.08;
          rightLegPivot.rotation.z = 0.08;
          leftArmPivot.rotation.x = -0.35;
          rightArmPivot.rotation.x = 0.25;
          leftArmPivot.rotation.z = -0.58;
          rightArmPivot.rotation.z = 0.58;
        } else {
          upperBody.position.set(0, -0.06, 0.05);
          upperBody.rotation.y = 0;
          upperBody.rotation.z = 0;
          upperBody.rotation.x = 0.2;
          leftLegPivot.position.set(-0.14, 0.75, 0);
          rightLegPivot.position.set(0.14, 0.75, 0);
          leftLegPivot.rotation.x = -0.24;
          rightLegPivot.rotation.x = -0.24;
          leftLegPivot.rotation.z = 0;
          rightLegPivot.rotation.z = 0;
          leftArmPivot.rotation.x = 0.65;
          rightArmPivot.rotation.x = 0.65;
          leftArmPivot.rotation.z = -0.22;
          rightArmPivot.rotation.z = 0.22;
        }
        walkPhase += dt * Math.max(1, speed * 0.5);
      } else if (isAirbornePose) {
        upperBody.position.set(0, 0, 0);
        upperBody.rotation.x = 0.16;
        leftLegPivot.position.set(-0.12, 0.78, 0);
        rightLegPivot.position.set(0.12, 0.78, 0);
        leftLegPivot.rotation.x = -0.38;
        rightLegPivot.rotation.x = -0.22;
        leftLegPivot.rotation.z = -0.08;
        rightLegPivot.rotation.z = 0.08;
        leftArmPivot.rotation.x = -2.35;
        rightArmPivot.rotation.x = -2.35;
        leftArmPivot.rotation.z = -0.25;
        rightArmPivot.rotation.z = 0.25;
      } else if (isDancing && speed < 0.2) {
        dancePhase += dt * 7.2;
        upperBody.position.set(0, Math.abs(Math.sin(dancePhase)) * 0.07, 0);
        upperBody.rotation.z = Math.sin(dancePhase * 0.5) * 0.08;
        leftLegPivot.position.set(-0.12, 0.78, 0);
        rightLegPivot.position.set(0.12, 0.78, 0);
        leftLegPivot.rotation.x = Math.sin(dancePhase) * 0.25;
        rightLegPivot.rotation.x = -Math.sin(dancePhase) * 0.25;
        leftLegPivot.rotation.z = -0.08;
        rightLegPivot.rotation.z = 0.08;
        leftArmPivot.rotation.x = -1.1 + Math.sin(dancePhase) * 0.45;
        rightArmPivot.rotation.x = -1.1 - Math.sin(dancePhase) * 0.45;
        leftArmPivot.rotation.z = -0.38;
        rightArmPivot.rotation.z = 0.38;
      } else if (isSittingBench) {
        upperBody.position.set(0, -0.32, 0.04);
        upperBody.rotation.x = -0.06;
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.14, 0.46, -0.06);
        rightLegPivot.position.set(0.14, 0.46, -0.06);
        leftLegPivot.rotation.x = -1.42;
        rightLegPivot.rotation.x = -1.42;
        leftLegPivot.rotation.z = -0.04;
        rightLegPivot.rotation.z = 0.04;
        leftArmPivot.rotation.x = -0.25;
        rightArmPivot.rotation.x = -0.25;
        leftArmPivot.rotation.z = -0.14;
        rightArmPivot.rotation.z = 0.14;
      } else if (isRidingSnowmobile) {
        upperBody.position.set(0, 0.02, 0.1);
        upperBody.rotation.x = 0.24;
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.18, 0.78, 0.08);
        rightLegPivot.position.set(0.18, 0.78, 0.08);
        leftLegPivot.rotation.x = -0.92;
        rightLegPivot.rotation.x = -0.92;
        leftLegPivot.rotation.z = -0.22;
        rightLegPivot.rotation.z = 0.22;
        leftArmPivot.rotation.x = 0.88;
        rightArmPivot.rotation.x = 0.88;
        leftArmPivot.rotation.z = -0.16;
        rightArmPivot.rotation.z = 0.16;
      } else if (isSittingSwing) {
        upperBody.position.set(0, -0.34, 0.04);
        upperBody.rotation.x = 0.08;
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.14, 0.44, -0.06);
        rightLegPivot.position.set(0.14, 0.44, -0.06);
        leftLegPivot.rotation.x = -1.24;
        rightLegPivot.rotation.x = -1.24;
        leftLegPivot.rotation.z = -0.06;
        rightLegPivot.rotation.z = 0.06;
        leftArmPivot.rotation.x = -0.82;
        rightArmPivot.rotation.x = -0.82;
        leftArmPivot.rotation.z = -0.26;
        rightArmPivot.rotation.z = 0.26;
      } else if (isSlidingTube) {
        upperBody.position.set(0, -0.32, 0.08);
        upperBody.rotation.x = -0.2;
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.15, 0.45, -0.05);
        rightLegPivot.position.set(0.15, 0.45, -0.05);
        leftLegPivot.rotation.x = -1.25;
        rightLegPivot.rotation.x = -1.25;
        leftLegPivot.rotation.z = -0.15;
        rightLegPivot.rotation.z = 0.15;
        leftArmPivot.rotation.x = -0.85;
        rightArmPivot.rotation.x = -0.85;
        leftArmPivot.rotation.z = -0.45;
        rightArmPivot.rotation.z = 0.45;
      } else if (isRidingBike) {
        upperBody.position.set(0, 0.14, 0.12);
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.15, 0.92, 0.14);
        rightLegPivot.position.set(0.15, 0.92, 0.14);
        walkPhase += dt * Math.max(0.4, speed) * 1.9;
        leftLegPivot.rotation.x = 0.35 + Math.sin(walkPhase) * 0.55;
        rightLegPivot.rotation.x = 0.35 + Math.sin(walkPhase + Math.PI) * 0.55;
        leftLegPivot.rotation.z = 0;
        rightLegPivot.rotation.z = 0;
        leftArmPivot.rotation.x = 0.92;
        rightArmPivot.rotation.x = 0.92;
        leftArmPivot.rotation.z = -0.15;
        rightArmPivot.rotation.z = 0.15;
        upperBody.rotation.x = 0.26;
        const spin = (speed / 0.34) * dt;
        bikeFrontWheel.rotation.x -= spin;
        bikeRearWheel.rotation.x -= spin;
      } else {
        upperBody.position.set(0, 0, 0);
        upperBody.rotation.z = 0;
        leftLegPivot.position.set(-0.12, 0.78, 0);
        rightLegPivot.position.set(0.12, 0.78, 0);

        if (speed > 0.15) {
          if (isSkating) {
            walkPhase += dt * speed * 1.25;
            const glide = Math.sin(walkPhase);
            leftLegPivot.rotation.x = glide * 0.44;
            rightLegPivot.rotation.x = -glide * 0.44;
            leftLegPivot.rotation.z = Math.max(0, glide) * 0.18;
            rightLegPivot.rotation.z = -Math.max(0, -glide) * 0.18;
            leftArmPivot.rotation.x = -glide * 0.45;
            rightArmPivot.rotation.x = glide * 0.45;
            leftArmPivot.rotation.z = -0.28;
          } else {
            walkPhase += dt * speed * 2.1;
            const swing = Math.sin(walkPhase) * 0.52;
            leftLegPivot.rotation.x = swing;
            rightLegPivot.rotation.x = -swing;
            leftLegPivot.rotation.z = 0;
            rightLegPivot.rotation.z = 0;
            leftArmPivot.rotation.x = -swing * 0.75;
            rightArmPivot.rotation.x = swing * 0.75;
            leftArmPivot.rotation.z = 0;
          }
        } else {
          leftLegPivot.rotation.x = THREE.MathUtils.damp(leftLegPivot.rotation.x, 0, 10, dt);
          rightLegPivot.rotation.x = THREE.MathUtils.damp(rightLegPivot.rotation.x, 0, 10, dt);
          leftLegPivot.rotation.z = THREE.MathUtils.damp(leftLegPivot.rotation.z, 0, 10, dt);
          rightLegPivot.rotation.z = THREE.MathUtils.damp(rightLegPivot.rotation.z, 0, 10, dt);
          leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, 0, 10, dt);
          rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0, 10, dt);
          leftArmPivot.rotation.z = THREE.MathUtils.damp(leftArmPivot.rotation.z, 0, 10, dt);
        }
      }

      if (kissTimer > 0) kissTimer = Math.max(0, kissTimer - dt);
      if (consumeTimer > 0) consumeTimer = Math.max(0, consumeTimer - dt);

      const ridingBoardOrSkiPose = skiGear === 'snowboard' || skiGear === 'ski';
      drinkProp.visible = consumeTimer > 0 && consumeKind === 'drink' && !isFishing && !isSlidingTube && !isSittingSwing && !isSittingBench && !isRidingSnowmobile && !isAirbornePose && !ridingBoardOrSkiPose;
      foodProp.visible = consumeTimer > 0 && consumeKind === 'food' && !isFishing && !isSlidingTube && !isSittingSwing && !isSittingBench && !isRidingSnowmobile && !isAirbornePose && !ridingBoardOrSkiPose;

      if (isSlidingTube || isSittingSwing || isSittingBench || isRidingSnowmobile || isAirbornePose || ridingBoardOrSkiPose || (isDancing && speed < 0.2)) {
        // Pose handled above
      } else if (isFishing) {
        fishPhase += dt * 3.5;
        rightArmPivot.rotation.x = -0.95 + Math.sin(fishPhase) * 0.08;
        rightArmPivot.rotation.z = 0.08;
        rodBobber.position.y = -1.16 + Math.sin(fishPhase * 1.8) * 0.06;
      } else if (!isRidingBike) {
        if (kissTimer > 0) {
          leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.75, 10, dt);
          rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -0.75, 10, dt);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, 10, dt);
          upperBody.rotation.y = THREE.MathUtils.damp(upperBody.rotation.y, 0, 10, dt);
        } else if (consumeTimer > 0) {
          const elapsedEat = 2.6 - consumeTimer;
          const sipWave = Math.sin(elapsedEat * 4.8);
          const liftTarget = consumeKind === 'drink' ? -1.45 - Math.max(0, sipWave) * 0.35 : -1.35 - Math.abs(sipWave) * 0.42;
          rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, liftTarget, 12, dt);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0.32, 12, dt);
          headGroup.rotation.x = THREE.MathUtils.damp(
            headGroup.rotation.x,
            consumeKind === 'drink' ? Math.max(0, sipWave) * 0.22 : -Math.abs(sipWave) * 0.14,
            10,
            dt,
          );
        } else if (punchTimer > 0) {
          punchTimer = Math.max(0, punchTimer - dt);
          const p = Math.sin((punchTimer / 0.28) * Math.PI);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, 10, dt);
          if (punchHand === 1) {
            rightArmPivot.rotation.x = -p * 1.95;
            leftArmPivot.rotation.x = -0.85;
            upperBody.rotation.y = p * 0.35;
          } else {
            leftArmPivot.rotation.x = -p * 1.95;
            rightArmPivot.rotation.x = -0.85;
            upperBody.rotation.y = -p * 0.35;
          }
        } else if (isFighting) {
          leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.95, 10, dt);
          rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, -0.95, 10, dt);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, 10, dt);
          upperBody.rotation.y = THREE.MathUtils.damp(upperBody.rotation.y, 0, 10, dt);
        } else if (holdingHands) {
          rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0.26, 12, dt);
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0.34, 12, dt);
          headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0, 10, dt);
          upperBody.rotation.y = THREE.MathUtils.damp(upperBody.rotation.y, 0, 10, dt);
        } else {
          rightArmPivot.rotation.z = THREE.MathUtils.damp(rightArmPivot.rotation.z, 0, 10, dt);
          headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0, 10, dt);
          upperBody.rotation.y = THREE.MathUtils.damp(upperBody.rotation.y, 0, 10, dt);
        }

        if (recoilTimer > 0) {
          recoilTimer = Math.max(0, recoilTimer - dt);
          upperBody.rotation.x = Math.sin((recoilTimer / 0.24) * Math.PI) * 0.28;
        } else if (kissTimer > 0) {
          upperBody.rotation.x = THREE.MathUtils.damp(upperBody.rotation.x, 0.14, 10, dt);
        } else {
          upperBody.rotation.x = THREE.MathUtils.damp(upperBody.rotation.x, 0, 12, dt);
        }
      }

      const browTilt = isFighting ? 0.25 : 0;
      face.leftBrow.rotation.z = THREE.MathUtils.damp(face.leftBrow.rotation.z, -browTilt, 10, dt);
      face.rightBrow.rotation.z = THREE.MathUtils.damp(face.rightBrow.rotation.z, browTilt, 10, dt);
    },
    dispose: () => {
      scene.remove(group);
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface SnowfallSystem {
  setWeather: (mode: WeatherMode) => void;
  setDensityFactor: (factor: number) => void;
  update: (dt: number, centerPos: THREE.Vector3) => void;
  dispose: () => void;
}

export function createSnowfall(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): SnowfallSystem {
  const count = 900;
  const area = 76;
  const height = 42;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * area;
    positions[i * 3 + 1] = Math.random() * height;
    positions[i * 3 + 2] = (Math.random() - 0.5) * area;
    speeds[i] = 1.6 + Math.random() * 2.1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.48,
    map: textures.snowflake,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // Soft feathered procedural gradient Aurora curtains (edges fade smoothly to zero alpha so no rectangular sky bars appear)
  const createAuroraCurtainTex = (cMain: string, cAlt: string): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 512, 128);
      for (let s = 0; s < 14; s++) {
        const cx = 64 + ((s * 31) % 384);
        const rx = 28 + (s % 4) * 14;
        const grad = ctx.createRadialGradient(cx, 78, 4, cx, 78, rx * 1.9);
        grad.addColorStop(0, s % 2 === 0 ? cMain : cAlt);
        grad.addColorStop(0.55, s % 3 === 0 ? cAlt : 'rgba(16,185,129,0.14)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - rx * 2, 0, rx * 4, 128);
      }
      // Edge alpha feathering vignette along all 4 boundaries
      ctx.globalCompositeOperation = 'destination-in';
      const vMask = ctx.createLinearGradient(0, 0, 0, 128);
      vMask.addColorStop(0, 'rgba(0,0,0,0)');
      vMask.addColorStop(0.28, 'rgba(0,0,0,0.85)');
      vMask.addColorStop(0.75, 'rgba(0,0,0,0.9)');
      vMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = vMask;
      ctx.fillRect(0, 0, 512, 128);

      const hMask = ctx.createLinearGradient(0, 0, 512, 0);
      hMask.addColorStop(0, 'rgba(0,0,0,0)');
      hMask.addColorStop(0.18, 'rgba(0,0,0,1)');
      hMask.addColorStop(0.82, 'rgba(0,0,0,1)');
      hMask.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hMask;
      ctx.fillRect(0, 0, 512, 128);
      ctx.globalCompositeOperation = 'source-over';
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const auroraTexA = createAuroraCurtainTex('rgba(52,211,153,0.48)', 'rgba(56,189,248,0.28)');
  const auroraTexB = createAuroraCurtainTex('rgba(56,189,248,0.42)', 'rgba(167,139,250,0.28)');
  const auroraGroup = new THREE.Group();
  auroraGroup.visible = false;
  const auroraGeoA = new THREE.CylinderGeometry(185, 195, 58, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56);
  const auroraGeoB = new THREE.CylinderGeometry(165, 178, 52, 24, 1, true, Math.PI * 0.65, Math.PI * 0.62);
  const auroraMatA = new THREE.MeshBasicMaterial({
    map: auroraTexA,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const auroraMatB = new THREE.MeshBasicMaterial({
    map: auroraTexB,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const auroraA = new THREE.Mesh(auroraGeoA, auroraMatA);
  auroraA.position.set(0, 96, 0);
  const auroraB = new THREE.Mesh(auroraGeoB, auroraMatB);
  auroraB.position.set(22, 108, -12);
  auroraGroup.add(auroraA, auroraB);
  scene.add(auroraGroup);

  let elapsed = 0;
  let weatherMode: WeatherMode = 'snowfall';
  let densityFactor = 1.0;

  return {
    setWeather: (mode: WeatherMode) => {
      weatherMode = mode;
      auroraGroup.visible = mode === 'aurora';
      points.visible = mode !== 'calm' && densityFactor > 0.01;
      if (mode === 'blizzard') {
        mat.opacity = 0.94;
        mat.size = 0.62;
      } else if (mode === 'aurora') {
        mat.opacity = 0.45;
        mat.size = 0.42;
      } else {
        mat.opacity = 0.8;
        mat.size = 0.48;
      }
    },
    setDensityFactor: (factor: number) => {
      densityFactor = Math.max(0, Math.min(1.5, factor));
      points.visible = weatherMode !== 'calm' && densityFactor > 0.01;
    },
    update: (dt: number, centerPos: THREE.Vector3) => {
      elapsed += dt;
      if (auroraGroup.visible) {
        auroraGroup.position.set(centerPos.x, 0, centerPos.z);
        auroraMatA.opacity = 0.62 + Math.sin(elapsed * 0.7) * 0.16;
        auroraMatB.opacity = 0.5 + Math.cos(elapsed * 0.55) * 0.14;
        auroraA.rotation.y = Math.sin(elapsed * 0.2) * 0.1;
        auroraB.rotation.y = -Math.cos(elapsed * 0.18) * 0.12;
      }
      if (!points.visible) return;
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const half = area * 0.5;
      const minY = Math.max(-2, centerPos.y - 10);
      const maxY = centerPos.y + 30;
      const baseCount = weatherMode === 'blizzard' ? count : 680;
      const activeCount = Math.min(count, Math.floor(baseCount * densityFactor));
      const windX = weatherMode === 'blizzard' ? 6.8 : 0.35;
      const fallMul = weatherMode === 'blizzard' ? 2.1 : 1.0;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        if (i >= activeCount) {
          arr[idx + 1] = -999;
          continue;
        }
        arr[idx] += Math.sin(elapsed * 0.8 + i) * dt * (weatherMode === 'blizzard' ? 1.8 : 0.55) + dt * windX;
        arr[idx + 1] -= speeds[i] * fallMul * dt;
        arr[idx + 2] += Math.cos(elapsed * 0.65 + i) * dt * (weatherMode === 'blizzard' ? 1.5 : 0.45);

        if (arr[idx + 1] < minY) arr[idx + 1] = maxY;
        if (arr[idx + 1] > maxY + 6) arr[idx + 1] = minY + Math.random() * 25;

        if (arr[idx] < centerPos.x - half) arr[idx] += area;
        else if (arr[idx] > centerPos.x + half) arr[idx] -= area;

        if (arr[idx + 2] < centerPos.z - half) arr[idx + 2] += area;
        else if (arr[idx + 2] > centerPos.z + half) arr[idx + 2] -= area;
      }
      posAttr.needsUpdate = true;
    },
    dispose: () => {
      scene.remove(points);
      scene.remove(auroraGroup);
      geo.dispose();
      mat.dispose();
      auroraTexA.dispose();
      auroraTexB.dispose();
      auroraGeoA.dispose();
      auroraGeoB.dispose();
      auroraMatA.dispose();
      auroraMatB.dispose();
    },
  };
}
