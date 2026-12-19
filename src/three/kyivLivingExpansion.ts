import * as THREE from 'three';
import { markDynamic } from './sceneOptimizer';
import { groundHeightAt } from './worldTerrain';

export interface GiftBoxDef {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  reward: number;
}

export const KYIV_SECRET_GIFTS: GiftBoxDef[] = [
  { id: 'gift_rainbow_courtyard', label: 'Тайный подарок у ёлки ЖК «Веселка»', x: -130.5, y: 0.08, z: -804.0, reward: 250 },
  { id: 'gift_nastya_apt', label: 'Сюрприз на балконе у Насти (15 эт.)', x: -119.5, y: 39.0, z: -830.5, reward: 300 },
  { id: 'gift_vasylkivska', label: 'Подарок у метро «Васильківська»', x: -72.5, y: 0.08, z: -790.0, reward: 250 },
  { id: 'gift_ocean_plaza', label: 'Секрет у фонтана Ocean Plaza', x: -64.0, y: 0.14, z: -618.0, reward: 250 },
  { id: 'gift_maidan', label: 'Подарок под аркой на Майдане', x: -8.0, y: 0.08, z: -215.0, reward: 250 },
  { id: 'gift_poshtova', label: 'Зимний сюрприз на Почтовой площади', x: 26.0, y: 0.08, z: -12.0, reward: 250 },
  { id: 'gift_trukhaniv', label: 'Клад на Трухановом острове', x: 184.0, y: 0.08, z: 22.0, reward: 300 },
  { id: 'gift_podil_sky', label: 'Подарок во дворе ЖК «Поділ Sky»', x: -24.0, y: 0.08, z: 368.0, reward: 250 },
];

export interface LivingExpansionCallbacks {
  onGoalScored?: (goals: number) => void;
  onGiftFound?: (gift: GiftBoxDef, foundCount: number) => void;
  onGuardGreet?: () => void;
  onBallKick?: () => void;
}

export interface LivingExpansionRig {
  update: (
    dt: number,
    elapsedSec: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
    playerSpeed: number,
    nastyaPos: THREE.Vector3,
    isNightOrDusk: boolean,
    isBlizzard: boolean,
    isLiftMoving: boolean,
    callbacks: LivingExpansionCallbacks,
  ) => void;
  toggleDogFollow: () => boolean;
  isNearDog: (pos: THREE.Vector3) => boolean;
  isDogFollowing: () => boolean;
  setDogPosition: (x: number, y: number, z: number) => void;
  getDogPosition: () => THREE.Vector3;
  isNearFootballCourt: (pos: THREE.Vector3) => boolean;
  kickFootball: (playerPos: THREE.Vector3, playerYaw: number) => boolean;
  getFootballGoals: () => number;
  getNearbyGift: (pos: THREE.Vector3) => GiftBoxDef | null;
  collectGift: (id: string) => GiftBoxDef | null;
  getCollectedGiftIds: () => string[];
  setCollectedGiftIds: (ids: string[]) => void;
  isSantaVisible: () => boolean;
  getSantaPosition: () => THREE.Vector3;
  dispose: () => void;
}

interface PigeonUnit {
  mesh: THREE.Group;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
  homeX: number;
  homeY: number;
  homeZ: number;
  state: 'idle' | 'flying' | 'returning';
  vel: THREE.Vector3;
  timer: number;
  phase: number;
}

interface SimpleNpc {
  group: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  waypoints: [number, number][];
  wpIdx: number;
  speed: number;
  phase: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface BreathPuff {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
  vel: THREE.Vector3;
}

function makeSimplePerson(
  coatColor: number,
  pantsColor: number,
  hatColor: number,
  scale: number,
  track: <T extends { dispose: () => void }>(d: T) => T,
): { group: THREE.Group; legL: THREE.Mesh; legR: THREE.Mesh; armL: THREE.Mesh; armR: THREE.Mesh } {
  const g = new THREE.Group();
  const coatMat = track(new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 }));
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.65 }));
  const hatMat = track(new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.75 }));

  const legGeo = track(new THREE.BoxGeometry(0.16, 0.65, 0.16));
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.11, 0.325, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.11, 0.325, 0);

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.62, 0.28)), coatMat);
  torso.position.set(0, 0.94, 0);

  const armGeo = track(new THREE.BoxGeometry(0.13, 0.54, 0.13));
  const armL = new THREE.Mesh(armGeo, coatMat);
  armL.position.set(-0.3, 0.92, 0);
  const armR = new THREE.Mesh(armGeo, coatMat);
  armR.position.set(0.3, 0.92, 0);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 10, 8)), skinMat);
  head.position.set(0, 1.42, 0);

  const hat = new THREE.Mesh(track(new THREE.ConeGeometry(0.19, 0.24, 10)), hatMat);
  hat.position.set(0, 1.58, 0);

  g.add(legL, legR, torso, armL, armR, head, hat);
  g.scale.setScalar(scale);
  return { group: g, legL, legR, armL, armR };
}

function createBreathTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(241, 245, 249, 0.65)');
  grad.addColorStop(0.5, 'rgba(226, 232, 240, 0.28)');
  grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createKyivLivingExpansion(scene: THREE.Scene): LivingExpansionRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const root = new THREE.Group();
  root.name = 'KyivLivingExpansion';

  // =========================================================================
  // 1. PIGEON FLOCKS (Poshtova Ploshcha, Maidan, JK «Веселка» courtyard)
  // =========================================================================
  const pigeonBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }));
  const pigeonWingMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 }));
  const pigeonBodyGeo = track(new THREE.BoxGeometry(0.14, 0.12, 0.26));
  const pigeonWingGeo = track(new THREE.BoxGeometry(0.24, 0.03, 0.15));

  const flockCenters: [number, number, number, number][] = [
    [-123.5, 0.14, -798.5, 6], // JK «Веселка» courtyard near Christmas tree
    [-8.0, 0.14, -206.0, 7],   // Maidan Nezalezhnosti
    [14.0, 0.14, 14.0, 6],     // Poshtova Ploshcha
  ];
  const pigeons: PigeonUnit[] = [];
  flockCenters.forEach(([fx, fy, fz, count], fi) => {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + fi;
      const rad = 1.2 + (i % 3) * 0.9;
      const hx = fx + Math.cos(ang) * rad;
      const hz = fz + Math.sin(ang) * rad;
      const pg = new THREE.Group();
      const body = new THREE.Mesh(pigeonBodyGeo, pigeonBodyMat);
      const wingL = new THREE.Mesh(pigeonWingGeo, pigeonWingMat);
      wingL.position.set(-0.14, 0.03, 0);
      const wingR = new THREE.Mesh(pigeonWingGeo, pigeonWingMat);
      wingR.position.set(0.14, 0.03, 0);
      pg.add(body, wingL, wingR);
      pg.position.set(hx, fy, hz);
      pg.rotation.y = ang;
      markDynamic(pg);
      root.add(pg);
      pigeons.push({
        mesh: pg,
        wingL,
        wingR,
        homeX: hx,
        homeY: fy,
        homeZ: hz,
        state: 'idle',
        vel: new THREE.Vector3(),
        timer: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  });

  // =========================================================================
  // 2. FROSTY BREATH VAPOR PUFFS (Player + Nastya)
  // =========================================================================
  const breathTex = track(createBreathTexture());
  const breathMat = track(
    new THREE.SpriteMaterial({
      map: breathTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  const breathPuffs: BreathPuff[] = [];
  for (let i = 0; i < 10; i++) {
    const sp = new THREE.Sprite(breathMat.clone());
    track(sp.material);
    sp.visible = false;
    sp.scale.set(0.28, 0.28, 1);
    markDynamic(sp);
    root.add(sp);
    breathPuffs.push({
      sprite: sp,
      life: 0,
      maxLife: 1.2,
      vel: new THREE.Vector3(),
    });
  }
  let breathCooldown = 0;
  let nextBreathIdx = 0;
  const spawnBreath = (x: number, y: number, z: number, yaw: number) => {
    const bp = breathPuffs[nextBreathIdx];
    nextBreathIdx = (nextBreathIdx + 1) % breathPuffs.length;
    bp.sprite.position.set(x - Math.sin(yaw) * 0.22, y + 1.56, z - Math.cos(yaw) * 0.22);
    bp.sprite.scale.set(0.18, 0.18, 1);
    bp.sprite.visible = true;
    (bp.sprite.material as THREE.SpriteMaterial).opacity = 0.52;
    bp.vel.set(-Math.sin(yaw) * 0.45 + (Math.random() - 0.5) * 0.12, 0.26, -Math.cos(yaw) * 0.45 + (Math.random() - 0.5) * 0.12);
    bp.life = 1.05;
    bp.maxLife = 1.05;
  };

  // =========================================================================
  // 3. LIVE JK «ВЕСЕЛКА» RESIDENTS: KPP GUARD, NEIGHBORS, KIDS
  // =========================================================================
  const guard = makeSimplePerson(0x1e3a5f, 0x0f172a, 0x1d4ed8, 1.0, track);
  guard.group.position.set(-134.5, 0.08, -762.8);
  guard.group.rotation.y = 0;
  markDynamic(guard.group);
  root.add(guard.group);
  let guardGreeted = false;
  let guardWaveTimer = 0;

  const residents: SimpleNpc[] = [];
  const resConfigs: Array<{ coat: number; pants: number; hat: number; scale: number; speed: number; pts: [number, number][] }> = [
    {
      coat: 0x9333ea, pants: 0x1e293b, hat: 0xf5d0fe, scale: 0.96, speed: 1.4,
      pts: [[-134, -812], [-118, -812], [-118, -794], [-134, -794]],
    },
    {
      coat: 0xea580c, pants: 0x334155, hat: 0xfacc15, scale: 0.62, speed: 2.2,
      pts: [[-129, -808], [-122, -807], [-122, -800], [-129, -800]],
    },
    {
      coat: 0x0284c7, pants: 0x0f172a, hat: 0x7dd3fc, scale: 0.64, speed: 2.0,
      pts: [[-121, -799], [-128, -798], [-131, -805], [-123, -809]],
    },
  ];
  resConfigs.forEach((cfg, i) => {
    const p = makeSimplePerson(cfg.coat, cfg.pants, cfg.hat, cfg.scale, track);
    p.group.position.set(cfg.pts[0][0], 0.08, cfg.pts[0][1]);
    markDynamic(p.group);
    root.add(p.group);
    residents.push({
      ...p,
      waypoints: cfg.pts,
      wpIdx: 1,
      speed: cfg.speed,
      phase: i * 1.7,
    });
  });

  // =========================================================================
  // 4. PLAYABLE PET DOG «СНЕЖОК» (Winter Corgi/Spitz)
  // =========================================================================
  const dogGroup = new THREE.Group();
  const furCreamMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }));
  const furGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.76 }));
  const noseMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
  const collarMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));

  const dBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.28, 0.62)), furGoldMat);
  dBody.position.set(0, 0.34, 0);
  const dChest = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.22, 0.2)), furCreamMat);
  dChest.position.set(0, 0.31, -0.26);
  const dCollar = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.06, 0.1)), collarMat);
  dCollar.position.set(0, 0.44, -0.24);
  const dHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.26, 0.26)), furCreamMat);
  dHead.position.set(0, 0.52, -0.34);
  const dSnout = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.11, 0.14)), furCreamMat);
  dSnout.position.set(0, 0.48, -0.5);
  const dNose = new THREE.Mesh(track(new THREE.SphereGeometry(0.035, 6, 6)), noseMat);
  dNose.position.set(0, 0.5, -0.57);
  const earGeo = track(new THREE.ConeGeometry(0.065, 0.14, 6));
  const earL = new THREE.Mesh(earGeo, furGoldMat);
  earL.position.set(-0.09, 0.69, -0.3);
  const earR = new THREE.Mesh(earGeo, furGoldMat);
  earR.position.set(0.09, 0.69, -0.3);
  const dTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.22, 0.09)), furCreamMat);
  dTail.position.set(0, 0.49, 0.34);
  dTail.rotation.x = 0.45;
  const pawGeo = track(new THREE.BoxGeometry(0.1, 0.22, 0.1));
  const pawFL = new THREE.Mesh(pawGeo, furCreamMat);
  pawFL.position.set(-0.11, 0.11, -0.2);
  const pawFR = new THREE.Mesh(pawGeo, furCreamMat);
  pawFR.position.set(0.11, 0.11, -0.2);
  const pawBL = new THREE.Mesh(pawGeo, furCreamMat);
  pawBL.position.set(-0.11, 0.11, 0.2);
  const pawBR = new THREE.Mesh(pawGeo, furCreamMat);
  pawBR.position.set(0.11, 0.11, 0.2);

  dogGroup.add(dBody, dChest, dCollar, dHead, dSnout, dNose, earL, earR, dTail, pawFL, pawFR, pawBL, pawBR);
  const dogPos = new THREE.Vector3(-124.2, 0.08, -824.5);
  dogGroup.position.copy(dogPos);
  markDynamic(dogGroup);
  root.add(dogGroup);
  let dogFollowing = false;
  let dogPhase = 0;

  // =========================================================================
  // 5. JK «ВЕСЕЛКА» COURTYARD FOOTBALL MINI-GAME (Court: -126, -782, 16x10m)
  // =========================================================================
  const COURT_CX = -126;
  const COURT_CZ = -782;
  const COURT_HALF_W = 7.7;
  const COURT_HALF_D = 4.7;
  const postMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.3 }));
  const netMat = track(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.45 }));

  // White court markings
  const lineMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const midLine = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.03, 9.6)), lineMat);
  midLine.position.set(COURT_CX, 0.17, COURT_CZ);
  const centerCircle = new THREE.Mesh(track(new THREE.RingGeometry(1.15, 1.3, 24)), lineMat);
  centerCircle.rotation.x = -Math.PI * 0.5;
  centerCircle.position.set(COURT_CX, 0.18, COURT_CZ);
  root.add(midLine, centerCircle);

  [-1, 1].forEach((side) => {
    const gx = COURT_CX + side * 7.8;
    const postL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 8)), postMat);
    postL.position.set(gx, 1.15, COURT_CZ - 1.7);
    const postR = postL.clone();
    postR.position.z = COURT_CZ + 1.7;
    const bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 3.5, 8)), postMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(gx, 2.2, COURT_CZ);
    const net = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 2.05, 3.4)), netMat);
    net.position.set(gx + side * 0.42, 1.15, COURT_CZ);
    root.add(postL, postR, bar, net);
  });

  const ballMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x334155, emissiveIntensity: 0.12, roughness: 0.35 }),
  );
  const ball = new THREE.Mesh(track(new THREE.SphereGeometry(0.28, 14, 12)), ballMat);
  const ballPos = new THREE.Vector3(COURT_CX, 0.44, COURT_CZ);
  const ballVel = new THREE.Vector3();
  ball.position.copy(ballPos);
  markDynamic(ball);
  root.add(ball);
  let footballGoals = 0;
  let goalCooldown = 0;

  // =========================================================================
  // 6. HIDDEN WINTER GIFT BOXES (8 collectible secrets around Kyiv)
  // =========================================================================
  const giftRedMat = track(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.45, roughness: 0.35 }));
  const giftGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.28, metalness: 0.55 }));
  const giftGroups = new Map<string, THREE.Group>();
  const collectedGifts = new Set<string>();

  KYIV_SECRET_GIFTS.forEach((def) => {
    const gg = new THREE.Group();
    const box = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.68, 0.76)), giftRedMat);
    box.position.y = 0.38;
    const ribA = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.72, 0.16)), giftGoldMat);
    ribA.position.y = 0.38;
    const ribB = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.72, 0.8)), giftGoldMat);
    ribB.position.y = 0.38;
    const bow = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), giftGoldMat);
    bow.position.y = 0.84;
    const glowRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.55, 0.75, 20)),
      track(new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })),
    );
    glowRing.rotation.x = -Math.PI * 0.5;
    glowRing.position.y = 0.08;
    gg.add(box, ribA, ribB, bow, glowRing);
    gg.position.set(def.x, def.y, def.z);
    markDynamic(gg);
    root.add(gg);
    giftGroups.set(def.id, gg);
  });

  // =========================================================================
  // 7. FLYING SANTA SLEIGH EASTER EGG (visible dusk & night over Kyiv)
  // =========================================================================
  const santaGrp = new THREE.Group();
  const sleighMat = track(new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.55, roughness: 0.4 }));
  const deerMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 }));
  const rudolphMat = track(new THREE.MeshBasicMaterial({ color: 0xff2244 }));
  const sleighBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.1, 3.6)), sleighMat);
  const sleighGold = new THREE.Mesh(track(new THREE.BoxGeometry(2.05, 0.18, 4.1)), giftGoldMat);
  sleighGold.position.y = -0.62;
  const santaHat = new THREE.Mesh(track(new THREE.ConeGeometry(0.42, 0.85, 8)), sleighMat);
  santaHat.position.set(0, 1.25, 0.4);
  santaGrp.add(sleighBody, sleighGold, santaHat);

  // 3 reindeer pulling sleigh forward along -Z
  [0, 1, 2].forEach((ri) => {
    const dz = -4.2 - ri * 2.8;
    const deer = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.65, 1.3)), deerMat);
    deer.position.set(ri === 2 ? 0 : (ri === 0 ? -0.55 : 0.55), 0.1, dz);
    santaGrp.add(deer);
    if (ri === 2) {
      const rudNose = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 8, 8)), rudolphMat);
      rudNose.position.set(0, 0.25, dz - 0.78);
      santaGrp.add(rudNose);
    }
  });
  const santaLight = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.42, 8, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  santaLight.position.set(0, 0.8, 1.9);
  santaGrp.add(santaLight);
  santaGrp.scale.setScalar(1.9);
  santaGrp.visible = false;
  markDynamic(santaGrp);
  root.add(santaGrp);
  let santaAngle = 0.6;
  const santaPos = new THREE.Vector3();

  // =========================================================================
  // 8. CELEBRATION SPARKS (goals, gifts, auto night Dnieper fireworks)
  // =========================================================================
  const sparkGeo = track(new THREE.SphereGeometry(0.18, 6, 6));
  const sparkColors = [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80, 0xfb923c, 0xc084fc];
  const sparks: SparkParticle[] = [];
  for (let i = 0; i < 48; i++) {
    const mat = track(new THREE.MeshBasicMaterial({ color: sparkColors[i % sparkColors.length] }));
    const m = new THREE.Mesh(sparkGeo, mat);
    m.visible = false;
    markDynamic(m);
    root.add(m);
    sparks.push({ mesh: m, vel: new THREE.Vector3(), life: 0, maxLife: 1 });
  }
  let nextSparkIdx = 0;
  const spawnBurst = (x: number, y: number, z: number, count: number, power: number) => {
    for (let i = 0; i < count; i++) {
      const sp = sparks[nextSparkIdx];
      nextSparkIdx = (nextSparkIdx + 1) % sparks.length;
      sp.mesh.position.set(x, y, z);
      sp.mesh.visible = true;
      sp.mesh.scale.setScalar(power > 8 ? 2.4 : 1.0);
      const a = Math.random() * Math.PI * 2;
      const elev = (Math.random() * 0.75 + 0.15) * Math.PI * 0.5;
      const spd = power * (0.55 + Math.random() * 0.6);
      sp.vel.set(Math.cos(a) * Math.cos(elev) * spd, Math.sin(elev) * spd, Math.sin(a) * Math.cos(elev) * spd);
      sp.maxLife = power > 8 ? 2.1 : 1.1;
      sp.life = sp.maxLife;
    }
  };
  let autoFireworkTimer = 10.0;

  // =========================================================================
  // 9. SWEEPING SKY SEARCHLIGHTS (dusk/night atmosphere over Maidan & Stadium)
  // =========================================================================
  const beamGeo = track(new THREE.ConeGeometry(16, 130, 12, 1, true));
  beamGeo.translate(0, 65, 0);
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const beam1 = new THREE.Mesh(beamGeo, beamMat);
  beam1.position.set(-8, 0.5, -210);
  const beam2 = new THREE.Mesh(beamGeo, beamMat);
  beam2.position.set(-9, 0.5, -345);
  beam1.visible = false;
  beam2.visible = false;
  markDynamic(beam1, beam2);
  root.add(beam1, beam2);

  scene.add(root);

  const syncGiftVisibility = () => {
    giftGroups.forEach((gg, id) => {
      gg.visible = !collectedGifts.has(id);
    });
  };

  return {
    update: (
      dt,
      elapsedSec,
      playerPos,
      playerYaw,
      playerSpeed,
      nastyaPos,
      isNightOrDusk,
      isBlizzard,
      isLiftMoving,
      callbacks,
    ) => {
      // 1. Pigeons
      for (let i = 0; i < pigeons.length; i++) {
        const p = pigeons[i];
        const dx = p.mesh.position.x - playerPos.x;
        const dz = p.mesh.position.z - playerPos.z;
        const distSq = dx * dx + dz * dz;
        if (p.state === 'idle') {
          if (distSq < 42 && Math.abs(p.mesh.position.y - playerPos.y) < 3.5) {
            p.state = 'flying';
            p.timer = 4.2 + Math.random() * 2.5;
            const outA = Math.atan2(dz, dx) + (Math.random() - 0.5) * 0.9;
            p.vel.set(Math.cos(outA) * (5.2 + Math.random() * 2.2), 3.4 + Math.random() * 1.8, Math.sin(outA) * (5.2 + Math.random() * 2.2));
          } else if (distSq < 1800) {
            // Subtle pecking bob
            p.mesh.position.y = p.homeY + Math.max(0, Math.sin(elapsedSec * 5.0 + p.phase)) * 0.04;
            p.wingL.rotation.z = 0;
            p.wingR.rotation.z = 0;
          }
        } else if (p.state === 'flying') {
          p.timer -= dt;
          p.mesh.position.addScaledVector(p.vel, dt);
          p.vel.y = THREE.MathUtils.damp(p.vel.y, 0.35, 1.5, dt);
          p.mesh.rotation.y = Math.atan2(-p.vel.x, -p.vel.z);
          const flap = Math.sin(elapsedSec * 22 + p.phase) * 0.72;
          p.wingL.rotation.z = flap;
          p.wingR.rotation.z = -flap;
          if (p.timer <= 0) {
            p.state = 'returning';
          }
        } else {
          const rx = p.homeX - p.mesh.position.x;
          const ry = p.homeY - p.mesh.position.y;
          const rz = p.homeZ - p.mesh.position.z;
          const d = Math.hypot(rx, ry, rz);
          if (d < 0.35) {
            p.state = 'idle';
            p.mesh.position.set(p.homeX, p.homeY, p.homeZ);
          } else {
            const spd = Math.min(d / Math.max(0.016, dt), 5.0);
            p.mesh.position.x += (rx / d) * spd * dt;
            p.mesh.position.y += (ry / d) * spd * dt;
            p.mesh.position.z += (rz / d) * spd * dt;
            p.mesh.rotation.y = Math.atan2(-rx, -rz);
            const flap = Math.sin(elapsedSec * 16 + p.phase) * 0.55;
            p.wingL.rotation.z = flap;
            p.wingR.rotation.z = -flap;
          }
        }
      }

      // 2. Frosty breath vapor
      breathCooldown -= dt;
      if (breathCooldown <= 0 && playerPos.y < 120) {
        breathCooldown = isBlizzard ? 1.1 : 2.1;
        spawnBreath(playerPos.x, playerPos.y, playerPos.z, playerYaw);
        if (playerPos.distanceToSquared(nastyaPos) < 196 && Math.random() > 0.35) {
          spawnBreath(nastyaPos.x, nastyaPos.y, nastyaPos.z, playerYaw + Math.PI);
        }
      }
      for (let i = 0; i < breathPuffs.length; i++) {
        const bp = breathPuffs[i];
        if (bp.life <= 0) continue;
        bp.life -= dt;
        if (bp.life <= 0) {
          bp.sprite.visible = false;
          continue;
        }
        const t = 1 - bp.life / bp.maxLife;
        bp.sprite.position.addScaledVector(bp.vel, dt);
        const s = 0.16 + t * 0.42;
        bp.sprite.scale.set(s, s, 1);
        (bp.sprite.material as THREE.SpriteMaterial).opacity = (1 - t) * 0.44;
      }

      // 3. KPP Guard & JK «Веселка» residents (only animated when near)
      const nearJk = Math.hypot(playerPos.x + 126, playerPos.z + 804) < 140;
      if (nearJk) {
        const distGuard = Math.hypot(playerPos.x + 134.5, playerPos.z + 762.8);
        if (distGuard < 11.5 && playerPos.y < 4.5) {
          guard.group.rotation.y = Math.atan2(-(playerPos.x + 134.5), -(playerPos.z + 762.8));
          guardWaveTimer = 1.8;
          if (!guardGreeted && distGuard < 7.5) {
            guardGreeted = true;
            callbacks.onGuardGreet?.();
          }
        } else if (distGuard > 22) {
          guardGreeted = false;
        }
        if (guardWaveTimer > 0) {
          guardWaveTimer = Math.max(0, guardWaveTimer - dt);
          guard.armR.rotation.z = -2.35 + Math.sin(elapsedSec * 9.0) * 0.35;
        } else {
          guard.armR.rotation.z = THREE.MathUtils.damp(guard.armR.rotation.z, 0, 6, dt);
        }

        for (let i = 0; i < residents.length; i++) {
          const r = residents[i];
          const [tx, tz] = r.waypoints[r.wpIdx];
          const dx = tx - r.group.position.x;
          const dz = tz - r.group.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.35) {
            r.wpIdx = (r.wpIdx + 1) % r.waypoints.length;
          } else {
            r.group.position.x += (dx / d) * r.speed * dt;
            r.group.position.z += (dz / d) * r.speed * dt;
            r.group.rotation.y = Math.atan2(-dx, -dz);
            const swing = Math.sin(elapsedSec * r.speed * 4.5 + r.phase) * 0.45;
            r.legL.rotation.x = swing;
            r.legR.rotation.x = -swing;
            r.armL.rotation.x = -swing * 0.7;
            r.armR.rotation.x = swing * 0.7;
          }
        }
      }

      // 4. Pet Dog «Снежок»
      dogPhase += dt;
      if (dogFollowing) {
        if (isLiftMoving) {
          dogPos.set(playerPos.x + 0.65, playerPos.y, playerPos.z + 0.55);
          dogGroup.position.copy(dogPos);
        } else {
          const targetX = playerPos.x - Math.cos(playerYaw) * 1.1;
          const targetZ = playerPos.z + Math.sin(playerYaw) * 1.1;
          const dx = targetX - dogPos.x;
          const dz = targetZ - dogPos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 26 || Math.abs(playerPos.y - dogPos.y) > 7.5) {
            dogPos.set(targetX, playerPos.y, targetZ);
          } else if (dist > 0.75) {
            const spd = Math.min(dist > 4 ? 7.8 : Math.max(4.4, playerSpeed + 1.0), dist / Math.max(0.016, dt));
            dogPos.x += (dx / dist) * spd * dt;
            dogPos.z += (dz / dist) * spd * dt;
            dogPos.y = THREE.MathUtils.damp(dogPos.y, groundHeightAt(dogPos.x, dogPos.z, playerPos.y), 12, dt);
            dogGroup.rotation.y = Math.atan2(-dx, -dz);
            const trot = Math.sin(dogPhase * 15) * 0.55;
            pawFL.rotation.x = trot;
            pawBR.rotation.x = trot;
            pawFR.rotation.x = -trot;
            pawBL.rotation.x = -trot;
          } else {
            pawFL.rotation.x = THREE.MathUtils.damp(pawFL.rotation.x, 0, 10, dt);
            pawFR.rotation.x = THREE.MathUtils.damp(pawFR.rotation.x, 0, 10, dt);
            pawBL.rotation.x = THREE.MathUtils.damp(pawBL.rotation.x, 0, 10, dt);
            pawBR.rotation.x = THREE.MathUtils.damp(pawBR.rotation.x, 0, 10, dt);
          }
          dogGroup.position.copy(dogPos);
        }
      }
      dTail.rotation.z = Math.sin(dogPhase * (dogFollowing ? 14 : 6)) * 0.45;

      // 5. Football physics inside JK «Веселка» court
      if (goalCooldown > 0) goalCooldown = Math.max(0, goalCooldown - dt);
      if (nearJk) {
        const pdx = ballPos.x - playerPos.x;
        const pdz = ballPos.z - playerPos.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist < 0.92 && Math.abs(playerPos.y - 0.08) < 1.5 && pDist > 0.001) {
          const kickStr = Math.max(4.5, playerSpeed * 1.65);
          ballVel.x = (pdx / pDist) * kickStr;
          ballVel.z = (pdz / pDist) * kickStr;
          ballVel.y = Math.min(3.2, 1.4 + playerSpeed * 0.25);
          callbacks.onBallKick?.();
        }
        ballPos.addScaledVector(ballVel, dt);
        ballVel.y -= 14.5 * dt;
        if (ballPos.y <= 0.44) {
          ballPos.y = 0.44;
          if (Math.abs(ballVel.y) > 0.8) ballVel.y = -ballVel.y * 0.45;
          else ballVel.y = 0;
          ballVel.x *= Math.exp(-1.9 * dt);
          ballVel.z *= Math.exp(-1.9 * dt);
        }
        // Check goals
        if (
          goalCooldown <= 0 &&
          Math.abs(ballPos.x - COURT_CX) > COURT_HALF_W &&
          Math.abs(ballPos.z - COURT_CZ) < 1.75 &&
          ballPos.y < 2.25
        ) {
          goalCooldown = 2.0;
          footballGoals += 1;
          spawnBurst(ballPos.x, 1.8, ballPos.z, 18, 6.5);
          callbacks.onGoalScored?.(footballGoals);
          ballPos.set(COURT_CX, 0.7, COURT_CZ);
          ballVel.set(0, 0, 0);
        } else {
          // Bounce off court borders
          if (ballPos.x < COURT_CX - COURT_HALF_W) {
            ballPos.x = COURT_CX - COURT_HALF_W;
            ballVel.x = Math.abs(ballVel.x) * 0.68;
          } else if (ballPos.x > COURT_CX + COURT_HALF_W) {
            ballPos.x = COURT_CX + COURT_HALF_W;
            ballVel.x = -Math.abs(ballVel.x) * 0.68;
          }
          if (ballPos.z < COURT_CZ - COURT_HALF_D) {
            ballPos.z = COURT_CZ - COURT_HALF_D;
            ballVel.z = Math.abs(ballVel.z) * 0.68;
          } else if (ballPos.z > COURT_CZ + COURT_HALF_D) {
            ballPos.z = COURT_CZ + COURT_HALF_D;
            ballVel.z = -Math.abs(ballVel.z) * 0.68;
          }
        }
        ball.position.copy(ballPos);
        ball.rotation.x += ballVel.z * dt * 2.2;
        ball.rotation.z -= ballVel.x * dt * 2.2;
      }

      // 6. Spin uncollected gift boxes
      giftGroups.forEach((gg, id) => {
        if (collectedGifts.has(id)) return;
        gg.rotation.y += dt * 1.4;
      });

      // 7. Flying Santa Sleigh at dusk/night
      santaGrp.visible = isNightOrDusk;
      if (isNightOrDusk) {
        santaAngle += dt * 0.055;
        const sx = Math.cos(santaAngle) * 260;
        const sz = -220 + Math.sin(santaAngle) * 380;
        const sy = 96 + Math.sin(elapsedSec * 0.9) * 8;
        const nextX = Math.cos(santaAngle + 0.05) * 260;
        const nextZ = -220 + Math.sin(santaAngle + 0.05) * 380;
        santaPos.set(sx, sy, sz);
        santaGrp.position.copy(santaPos);
        santaGrp.rotation.y = Math.atan2(-(nextX - sx), -(nextZ - sz));
        if (Math.random() < dt * 8) {
          spawnBurst(sx, sy - 0.5, sz, 1, 1.8);
        }
      }

      // 8. Night auto-fireworks over Dnieper & sweeping sky searchlights
      beam1.visible = isNightOrDusk;
      beam2.visible = isNightOrDusk;
      if (isNightOrDusk) {
        beam1.rotation.z = Math.sin(elapsedSec * 0.42) * 0.48;
        beam1.rotation.x = Math.cos(elapsedSec * 0.31) * 0.25;
        beam2.rotation.z = Math.sin(elapsedSec * 0.36 + 1.8) * 0.52;
        beam2.rotation.x = Math.cos(elapsedSec * 0.28 + 1.2) * 0.28;

        autoFireworkTimer -= dt;
        if (autoFireworkTimer <= 0) {
          autoFireworkTimer = 11.0 + Math.random() * 6.0;
          spawnBurst(85 + (Math.random() - 0.5) * 70, 58 + Math.random() * 24, -120 + (Math.random() - 0.5) * 220, 14, 10.5);
        }
      }

      // Update sparks
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        if (sp.life <= 0) continue;
        sp.life -= dt;
        if (sp.life <= 0) {
          sp.mesh.visible = false;
          continue;
        }
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.vel.y -= 9.5 * dt;
      }
    },
    toggleDogFollow: () => {
      dogFollowing = !dogFollowing;
      return dogFollowing;
    },
    isNearDog: (pos) =>
      Math.hypot(pos.x - dogPos.x, pos.z - dogPos.z) < 3.6 && Math.abs(pos.y - dogPos.y) < 2.2,
    isDogFollowing: () => dogFollowing,
    setDogPosition: (x, y, z) => {
      dogPos.set(x, y, z);
      dogGroup.position.copy(dogPos);
    },
    getDogPosition: () => dogPos,
    isNearFootballCourt: (pos) =>
      Math.abs(pos.x - COURT_CX) <= 10.5 && Math.abs(pos.z - COURT_CZ) <= 7.5 && Math.abs(pos.y - 0.08) < 2.2,
    kickFootball: (playerPos, playerYaw) => {
      if (Math.hypot(playerPos.x - ballPos.x, playerPos.z - ballPos.z) > 2.6) return false;
      ballVel.x = -Math.sin(playerYaw) * 11.5;
      ballVel.z = -Math.cos(playerYaw) * 11.5;
      ballVel.y = 3.2;
      return true;
    },
    getFootballGoals: () => footballGoals,
    getNearbyGift: (pos) => {
      for (let i = 0; i < KYIV_SECRET_GIFTS.length; i++) {
        const g = KYIV_SECRET_GIFTS[i];
        if (collectedGifts.has(g.id)) continue;
        if (Math.hypot(pos.x - g.x, pos.z - g.z) < 2.8 && Math.abs(pos.y - g.y) < 2.5) {
          return g;
        }
      }
      return null;
    },
    collectGift: (id) => {
      if (collectedGifts.has(id)) return null;
      const g = KYIV_SECRET_GIFTS.find((it) => it.id === id);
      if (!g) return null;
      collectedGifts.add(id);
      syncGiftVisibility();
      spawnBurst(g.x, g.y + 1.0, g.z, 20, 6.2);
      return g;
    },
    getCollectedGiftIds: () => Array.from(collectedGifts),
    setCollectedGiftIds: (ids) => {
      collectedGifts.clear();
      ids.forEach((id) => collectedGifts.add(id));
      syncGiftVisibility();
    },
    isSantaVisible: () => santaGrp.visible,
    getSantaPosition: () => santaPos,
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
