import * as THREE from 'three';
import { KingdomId, VillagerActivityState, VillagerJobId } from '../types/duplicator';

export type ThrowState = 'idle' | 'windup' | 'release' | 'recover';

export type MobKind =
  | 'villager'
  | 'iron_golem'
  | 'gray_raider'
  | 'zombie'
  | 'skeleton'
  | 'creeper'
  | 'spider'
  | 'enderman'
  | 'herobrine'
  | 'sheep'
  | 'cow'
  | 'pig'
  | 'chicken'
  | 'wolf'
  | 'king'
  | 'evil_tribe'
  | 'soldier'
  | 'tank';

export interface MobEntity {
  id: number;
  kind: MobKind;
  nameEn: string;
  nameFa: string;
  professionEn: string;
  professionFa: string;
  health: number;
  maxHealth: number;
  hurtFlash: number;
  lavaDamageTimer: number;
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  torso: THREE.Object3D | null;
  head: THREE.Object3D;
  heldBomb: THREE.Object3D | null;
  hpBarBg: THREE.Mesh | null;
  hpBarFill: THREE.Mesh | null;
  homeX: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  vy: number;
  yaw: number;
  speed: number;
  walkPhase: number;
  targetX: number;
  targetZ: number;
  waitTimer: number;
  panicTimer: number;
  // Combat & long-range throwing fields
  attackCooldown: number;
  throwState: ThrowState;
  throwTimer: number;
  aimX: number;
  aimY: number;
  aimZ: number;
  meleeSwingTimer: number;
  hitMeshes: THREE.Mesh[];
  // Villager realistic job & daily schedule fields
  job?: VillagerJobId;
  activity?: VillagerActivityState;
  taskProgress?: number; // 0..100
  workDoneCount?: number;
  workCycleTimer?: number;
  workAnimTimer?: number;
  workTargetX?: number;
  workTargetZ?: number;
  robeMat?: THREE.MeshStandardMaterial;
  jobHatGroup?: THREE.Group;
  jobToolGroup?: THREE.Group;
  sleepBadge?: THREE.Group;
  // Kingdom affiliation fields (for Villagers, Iron Golems & King)
  kingdom?: KingdomId;
  kingdomCrestMat?: THREE.MeshStandardMaterial;
  // Creeper fuse & visual flash fields
  creeperFuse?: number;
  creeperIgnited?: boolean;
  creeperMat?: THREE.MeshStandardMaterial;
  // Spider leg array
  spiderLegs?: THREE.Object3D[];
  // Respect / voice command reaction timers
  bowTimer?: number;
  cheerTimer?: number;
  isKing?: boolean;
  // Creatures, Enderman & Herobrine fields
  abilityTimer?: number;
  teleportTimer?: number;
  fleeTimer?: number;
  hoverPhase?: number;
  animalLegs?: THREE.Object3D[];
  auraGroup?: THREE.Group;
  tailPivot?: THREE.Object3D;
  // Military unit fields (Soldiers & Tanks)
  turret?: THREE.Object3D;
  cannon?: THREE.Object3D;
  energyMats?: THREE.MeshStandardMaterial[];
  techTier?: number;
  wheelMeshes?: THREE.Object3D[];
}

export interface LightningBoltEffect {
  group: THREE.Group;
  elapsed: number;
  duration: number;
}

export interface ProjectileEntity {
  id: number;
  kind:
    | 'raider_bomb'
    | 'golem_boulder'
    | 'villager_stone'
    | 'skeleton_arrow'
    | 'bullet'
    | 'plasma_bolt'
    | 'tank_shell';
  ownerId: number;
  ownerKingdom?: KingdomId;
  group: THREE.Group;
  targetRing: THREE.Mesh | null;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
}

export interface AtomicTntEntity {
  id: number;
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  z: number;
  vy?: number;
  fuse: number;
  maxFuse: number;
  lastTick: number;
  nuclear?: boolean;
  blastRadius?: number;
}

export interface MissileEntity {
  id: number;
  kind: 'water' | 'lava' | 'nuclear';
  group: THREE.Group;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  elapsed: number;
  duration: number;
  blastRadius?: number;
  targetRing?: THREE.Mesh;
}

export interface MushroomCloudEffect {
  group: THREE.Group;
  elapsed: number;
  duration: number;
  scaleFactor: number;
}

export interface AirplaneEntity {
  group: THREE.Group;
  propeller: THREE.Object3D;
  hitMeshes: THREE.Mesh[];
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  flying: boolean;
  faction: KingdomId;
  hp: number;
  maxHp: number;
  underFireTimer: number;
}

export interface MilitaryJetEntity {
  id: number;
  kingdom: KingdomId;
  group: THREE.Group;
  afterburnerMat: THREE.MeshStandardMaterial;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  targetX: number;
  targetZ: number;
  hp: number;
  maxHp: number;
  bombsLeft: number;
  dropCooldown: number;
  useNuclear: boolean;
  returning: boolean;
  age: number;
}

export interface AaTowerEntity {
  id: number;
  kingdom: KingdomId;
  group: THREE.Group;
  turretPivot: THREE.Object3D;
  barrelPivot: THREE.Object3D;
  cameraLensMat: THREE.MeshStandardMaterial;
  radarDish: THREE.Object3D;
  laserBeam: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  cooldown: number;
  lockedTargetId: number | null;
  alerted: boolean;
  scanPhase: number;
  range: number;
}

export interface FlakTracerEntity {
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  kingdom: KingdomId;
  targetType: 'jet' | 'player';
  targetId: number;
  life: number;
  damage: number;
}

export interface ShockwaveEffect {
  mesh: THREE.Mesh;
  elapsed: number;
  duration: number;
  maxScale: number;
}

export interface VillagerJobMeta {
  id: VillagerJobId;
  titleEn: string;
  titleFa: string;
  robeColor: string;
  trimColor: string;
  unitEn: string;
  unitFa: string;
  workCycleSec: number;
}

export const VILLAGER_JOB_META: Record<VillagerJobId, VillagerJobMeta> = {
  farmer: {
    id: 'farmer',
    titleEn: 'Farmer',
    titleFa: 'کشاورز',
    robeColor: '#6d5432',
    trimColor: '#4e7c33',
    unitEn: 'wheat harvested',
    unitFa: 'گندم برداشت‌شده',
    workCycleSec: 3.4,
  },
  blacksmith: {
    id: 'blacksmith',
    titleEn: 'Blacksmith',
    titleFa: 'آهنگر',
    robeColor: '#3d3c42',
    trimColor: '#b45309',
    unitEn: 'tools forged',
    unitFa: 'ابزار ساخته‌شده',
    workCycleSec: 3.0,
  },
  butcher: {
    id: 'butcher',
    titleEn: 'Butcher',
    titleFa: 'قصاب',
    robeColor: '#e7e5e4',
    trimColor: '#9f1239',
    unitEn: 'meals prepared',
    unitFa: 'غذای آماده‌شده',
    workCycleSec: 3.2,
  },
  fisherman: {
    id: 'fisherman',
    titleEn: 'Fisherman',
    titleFa: 'ماهیگیر',
    robeColor: '#36586b',
    trimColor: '#0e7490',
    unitEn: 'fish caught',
    unitFa: 'ماهی صیدشده',
    workCycleSec: 3.8,
  },
  builder: {
    id: 'builder',
    titleEn: 'Builder',
    titleFa: 'بنا',
    robeColor: '#8c6239',
    trimColor: '#d97706',
    unitEn: 'blocks built',
    unitFa: 'بلوک ساخته‌شده',
    workCycleSec: 2.8,
  },
};

export const VILLAGER_PROFILES: ReadonlyArray<{
  nameEn: string;
  nameFa: string;
  job: VillagerJobId;
  professionEn: string;
  professionFa: string;
}> = [
  { nameEn: 'Alder', nameFa: 'آلدر', job: 'farmer', professionEn: 'Farmer', professionFa: 'کشاورز' },
  { nameEn: 'Bram', nameFa: 'برام', job: 'blacksmith', professionEn: 'Blacksmith', professionFa: 'آهنگر' },
  { nameEn: 'Nadia', nameFa: 'نادیا', job: 'butcher', professionEn: 'Butcher', professionFa: 'قصاب' },
  { nameEn: 'Kian', nameFa: 'کیان', job: 'fisherman', professionEn: 'Fisherman', professionFa: 'ماهیگیر' },
  { nameEn: 'Soren', nameFa: 'سورن', job: 'builder', professionEn: 'Builder', professionFa: 'بنا' },
  { nameEn: 'Mira', nameFa: 'میرا', job: 'farmer', professionEn: 'Farmer', professionFa: 'کشاورز' },
];

export const SAPPHIRE_VILLAGER_PROFILES: ReadonlyArray<{
  nameEn: string;
  nameFa: string;
  job: VillagerJobId;
  professionEn: string;
  professionFa: string;
}> = [
  { nameEn: 'Caelum', nameFa: 'کائلوم', job: 'farmer', professionEn: 'Farmer', professionFa: 'کشاورز' },
  { nameEn: 'Darius', nameFa: 'داریوش', job: 'blacksmith', professionEn: 'Blacksmith', professionFa: 'آهنگر' },
  { nameEn: 'Lina', nameFa: 'لینا', job: 'butcher', professionEn: 'Butcher', professionFa: 'قصاب' },
  { nameEn: 'Tariq', nameFa: 'طارق', job: 'fisherman', professionEn: 'Fisherman', professionFa: 'ماهیگیر' },
  { nameEn: 'Eira', nameFa: 'آیرا', job: 'builder', professionEn: 'Builder', professionFa: 'بنا' },
  { nameEn: 'Navid', nameFa: 'نوید', job: 'farmer', professionEn: 'Farmer', professionFa: 'کشاورز' },
];

export const KINGDOM_COLORS: Record<KingdomId, { primary: string; trim: string; banner: string }> = {
  emerald: { primary: '#10b981', trim: '#047857', banner: '#34d399' },
  sapphire: { primary: '#2563eb', trim: '#1d4ed8', banner: '#60a5fa' },
};

export const RAIDER_PROFILES = [
  { nameEn: 'Gray Bombardier', nameFa: 'بمب‌انداز خاکستری', professionEn: 'Raider', professionFa: 'مهاجم' },
  { nameEn: 'Ash Grenadier', nameFa: 'نارنجک‌انداز خاکستر', professionEn: 'Raider', professionFa: 'مهاجم' },
  { nameEn: 'Iron Stalker', nameFa: 'شکارچی آهنی', professionEn: 'Raider', professionFa: 'مهاجم' },
] as const;

function makeMat(color: string, roughness = 0.85, metalness = 0.0, emissive?: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
    emissiveIntensity: emissive ? 0.85 : 0,
  });
}

function attachHealthBar(group: THREE.Group, yOffset: number): { bg: THREE.Mesh; fill: THREE.Mesh } {
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x111512, side: THREE.DoubleSide }),
  );
  bg.position.set(0, yOffset, 0);
  group.add(bg);

  const fillGeo = new THREE.PlaneGeometry(0.84, 0.085);
  fillGeo.translate(0.42, 0, 0); // pivot from left edge for crisp scale.x
  const fill = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide }),
  );
  fill.position.set(-0.42, yOffset, 0.008);
  group.add(fill);
  return { bg, fill };
}

export function buildVillagerModel(): Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const skinMat = makeMat('#bd8f73', 0.88);
  const robeMat = makeMat('#6e482b', 0.94);
  const trimMat = makeMat('#4e321d', 0.96);
  const browMat = makeMat('#3a2515', 0.96);
  const eyeWhiteMat = makeMat('#f5f5f4', 0.6);
  const eyeGreenMat = makeMat('#22a047', 0.5);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, 0.55, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.22), trimMat);
  leftLegMesh.position.y = -0.275;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, 0.55, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.22), trimMat);
  rightLegMesh.position.y = -0.275;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.78, 0.36), robeMat);
  torso.position.y = 0.86;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.38), trimMat);
  belt.position.y = 0.7;
  group.add(belt);

  // Kingdom shoulder sash & emblem badge (tinted by applyKingdomVisual)
  const kingdomCrestMat = makeMat(KINGDOM_COLORS.emerald.primary, 0.45, 0.2);
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.4), kingdomCrestMat);
  sash.position.set(0, 1.14, 0);
  group.add(sash);
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.05), kingdomCrestMat);
  cape.position.set(0, 0.92, -0.205);
  group.add(cape);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 1.18, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), robeMat);
  leftArmMesh.position.y = -0.22;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  group.add(leftArmPivot);
  hitMeshes.push(leftArmMesh);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.34, 1.18, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), robeMat);
  rightArmMesh.position.y = -0.22;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  const jobToolGroup = new THREE.Group();
  jobToolGroup.position.set(0, -0.45, 0.1);
  rightArmPivot.add(jobToolGroup);
  group.add(rightArmPivot);
  hitMeshes.push(rightArmMesh);

  const head = new THREE.Group();
  head.position.set(0, 1.25, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.48), skinMat);
  skull.position.y = 0.29;
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.055, 0.04), browMat);
  brow.position.set(0, 0.35, 0.245);
  head.add(brow);

  [-0.1, 0.1].forEach((ex) => {
    const white = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.03), eyeWhiteMat);
    white.position.set(ex, 0.285, 0.242);
    head.add(white);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.035), eyeGreenMat);
    pupil.position.set(ex, 0.285, 0.245);
    head.add(pupil);
  });

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.23, 0.14), skinMat);
  nose.position.set(0, 0.17, 0.29);
  nose.castShadow = true;
  head.add(nose);

  const jobHatGroup = new THREE.Group();
  head.add(jobHatGroup);
  group.add(head);

  // Subtle floating blue sleep marker visible only at night while sleeping
  const sleepBadge = new THREE.Group();
  sleepBadge.position.set(0.34, 2.02, 0);
  const zMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
  const zDot1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), zMat);
  const zDot2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), zMat);
  zDot2.position.set(0.14, 0.18, 0);
  sleepBadge.add(zDot1, zDot2);
  sleepBadge.visible = false;
  group.add(sleepBadge);

  const hpBar = attachHealthBar(group, 2.18);

  return {
    kind: 'villager',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    robeMat,
    jobHatGroup,
    jobToolGroup,
    sleepBadge,
    kingdomCrestMat,
  };
}

function clearGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

/** Update a Villager's robe color, hat/headband, and held profession tool in 3D */
export function applyVillagerJobVisual(mob: MobEntity, job: VillagerJobId): void {
  if (mob.kind !== 'villager') return;
  const meta = VILLAGER_JOB_META[job];
  if (mob.robeMat) {
    mob.robeMat.color.set(meta.robeColor);
  }
  if (mob.jobHatGroup) {
    clearGroupChildren(mob.jobHatGroup);
    if (job === 'farmer') {
      // Wide straw sun hat
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.76), makeMat('#e0b956', 0.94));
      brim.position.set(0, 0.54, 0);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), makeMat('#caa03e', 0.94));
      top.position.set(0, 0.63, 0);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.52), makeMat('#4e7c33', 0.9));
      band.position.set(0, 0.59, 0);
      mob.jobHatGroup.add(brim, top, band);
    } else if (job === 'blacksmith') {
      // Dark smith visor bandana + amber buckle
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.52), makeMat('#26262a', 0.85));
      band.position.set(0, 0.5, 0);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), makeMat('#f59e0b', 0.35, 0.75));
      buckle.position.set(0, 0.5, 0.27);
      mob.jobHatGroup.add(band, buckle);
    } else if (job === 'butcher') {
      // Crisp butcher headband
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.52), makeMat('#b91c1c', 0.8));
      band.position.set(0, 0.5, 0);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.1, 0.49), makeMat('#f5f5f4', 0.9));
      cap.position.set(0, 0.58, 0);
      mob.jobHatGroup.add(band, cap);
    } else if (job === 'fisherman') {
      // Teal-blue coastal bucket hat
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.68), makeMat('#1d4ed8', 0.88));
      brim.position.set(0, 0.53, 0);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), makeMat('#1e3a5f', 0.88));
      crown.position.set(0, 0.64, 0);
      mob.jobHatGroup.add(brim, crown);
    } else {
      // Builder ochre hard hat
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.64), makeMat('#eab308', 0.42, 0.12));
      brim.position.set(0, 0.54, 0.03);
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.19, 0.48), makeMat('#ca8a04', 0.42, 0.12));
      dome.position.set(0, 0.66, 0);
      mob.jobHatGroup.add(brim, dome);
    }
  }

  if (mob.jobToolGroup) {
    clearGroupChildren(mob.jobToolGroup);
    const woodMat = makeMat('#7c5330', 0.92);
    const ironMat = makeMat('#cbd5e1', 0.3, 0.78);
    if (job === 'farmer') {
      // Voxel Hoe
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.72), woodMat);
      shaft.position.set(0, 0, 0.24);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.14), ironMat);
      blade.position.set(0, -0.09, 0.58);
      mob.jobToolGroup.add(shaft, blade);
    } else if (job === 'blacksmith') {
      // Heavy Forge Hammer
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.58), woodMat);
      shaft.position.set(0, 0, 0.18);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.2), makeMat('#475569', 0.38, 0.8));
      head.position.set(0, 0, 0.46);
      mob.jobToolGroup.add(shaft, head);
    } else if (job === 'butcher') {
      // Butcher Cleaver
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.24), woodMat);
      handle.position.set(0, 0, 0.06);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.36), makeMat('#e2e8f0', 0.24, 0.88));
      blade.position.set(0, 0.05, 0.32);
      mob.jobToolGroup.add(handle, blade);
    } else if (job === 'fisherman') {
      // Fishing Rod angled forward
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 1.05), woodMat);
      rod.position.set(0, 0.16, 0.46);
      rod.rotation.x = -0.35;
      mob.jobToolGroup.add(rod);
    } else {
      // Builder Mallet
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.56), woodMat);
      shaft.position.set(0, 0, 0.18);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.18), makeMat('#b45309', 0.8));
      head.position.set(0, 0, 0.44);
      mob.jobToolGroup.add(shaft, head);
    }
  }
}

export function buildIronGolemModel(): Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const ironMat = makeMat('#d5d1cc', 0.42, 0.58);
  const darkIronMat = makeMat('#9c9892', 0.55, 0.48);
  const vineMat = makeMat('#4f8f34', 0.9, 0.0);
  const eyeMat = makeMat('#d9462f', 0.35, 0.1, '#ef4444');

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.28, 0.92, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.32), darkIronMat);
  leftLegMesh.position.y = -0.46;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.28, 0.92, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.32), darkIronMat);
  rightLegMesh.position.y = -0.46;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.4), darkIronMat);
  waist.position.y = 1.05;
  waist.castShadow = true;
  group.add(waist);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.78, 0.66), ironMat);
  torso.position.y = 1.56;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const vine1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.45, 0.06), vineMat);
  vine1.position.set(-0.32, 1.72, 0.34);
  group.add(vine1);
  const vine2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.06), vineMat);
  vine2.position.set(0.38, 1.48, -0.34);
  group.add(vine2);

  // Kingdom shoulder crest & banner plate so Emerald vs Sapphire Golems stand out in battle
  const kingdomCrestMat = makeMat(KINGDOM_COLORS.emerald.primary, 0.38, 0.35);
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.08), kingdomCrestMat);
  chestPlate.position.set(0.18, 1.62, 0.34);
  group.add(chestPlate);
  const backBanner = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.08), kingdomCrestMat);
  backBanner.position.set(0, 1.65, -0.35);
  group.add(backBanner);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.72, 1.9, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.52, 0.34), ironMat);
  leftArmMesh.position.y = -0.68;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  group.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.72, 1.9, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.52, 0.34), ironMat);
  rightArmMesh.position.y = -0.68;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  group.add(rightArmPivot);

  const head = new THREE.Group();
  head.position.set(0, 1.95, 0.08);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.5), ironMat);
  skull.position.y = 0.28;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.05), darkIronMat);
  brow.position.set(0, 0.36, 0.26);
  head.add(brow);

  [-0.13, 0.13].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.04), eyeMat);
    eye.position.set(ex, 0.29, 0.255);
    head.add(eye);
  });

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.14), darkIronMat);
  nose.position.set(0, 0.16, 0.31);
  nose.castShadow = true;
  head.add(nose);
  group.add(head);

  const hpBar = attachHealthBar(group, 2.75);

  return {
    kind: 'iron_golem',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    kingdomCrestMat,
  };
}

/** Apply Emerald or Sapphire kingdom emblem colors to a Villager or Iron Golem */
export function applyKingdomVisual(mob: MobEntity, kingdom: KingdomId): void {
  mob.kingdom = kingdom;
  const col = KINGDOM_COLORS[kingdom];
  if (mob.kingdomCrestMat) {
    mob.kingdomCrestMat.color.set(col.primary);
    mob.kingdomCrestMat.emissive.set(col.trim);
    mob.kingdomCrestMat.emissiveIntensity = 0.22;
  }
  if (
    mob.hpBarFill &&
    (mob.kind === 'villager' || mob.kind === 'iron_golem' || mob.kind === 'soldier' || mob.kind === 'tank')
  ) {
    (mob.hpBarFill.material as THREE.MeshBasicMaterial).color.set(col.primary);
  }
}

export function buildBombModel(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 0.46),
    makeMat('#27272a', 0.55, 0.45),
  );
  body.castShadow = true;
  group.add(body);

  const band = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.14, 0.5),
    makeMat('#dc2626', 0.45, 0.25, '#b91c1c'),
  );
  group.add(band);

  const fuse = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.18, 0.1),
    makeMat('#fde047', 0.3, 0.1, '#f97316'),
  );
  fuse.position.y = 0.3;
  group.add(fuse);

  group.scale.setScalar(scale);
  return group;
}

export function buildBoulderModel(): THREE.Group {
  const group = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.55, 0.55),
    makeMat('#9ca3af', 0.85, 0.15),
  );
  rock.castShadow = true;
  group.add(rock);
  return group;
}

export function buildStonePebbleModel(): THREE.Group {
  const group = new THREE.Group();
  const pebble = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    makeMat('#cbd5e1', 0.8, 0.08),
  );
  group.add(pebble);
  return group;
}

export function buildGrayRaiderModel(): Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const armorMat = makeMat('#52525b', 0.52, 0.45);
  const darkCloakMat = makeMat('#27272a', 0.9, 0.1);
  const skinMat = makeMat('#7f8c8d', 0.86, 0.04);
  const accentRedMat = makeMat('#991b1b', 0.65, 0.15);
  const eyeMat = makeMat('#ef4444', 0.25, 0.1, '#ff3b30');
  const browMat = makeMat('#18181b', 0.95);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.58, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), darkCloakMat);
  leftLegMesh.position.y = -0.29;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.58, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), darkCloakMat);
  rightLegMesh.position.y = -0.29;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.38), armorMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  // Crimson war sash & belt
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.4), accentRedMat);
  sash.position.y = 0.78;
  group.add(sash);

  // Heavy steel shoulder pauldrons
  [-0.36, 0.36].forEach((sx) => {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.36), armorMat);
    pauldron.position.set(sx, 1.28, 0);
    pauldron.castShadow = true;
    group.add(pauldron);
  });

  // Left arm
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 1.24, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.22), darkCloakMat);
  leftArmMesh.position.y = -0.28;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  group.add(leftArmPivot);
  hitMeshes.push(leftArmMesh);

  // Right throwing arm with held bomb slot
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.24, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.68, 0.22), darkCloakMat);
  rightArmMesh.position.y = -0.28;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);

  const heldBomb = buildBombModel(0.88);
  heldBomb.position.set(0, -0.58, 0.22);
  heldBomb.visible = false;
  rightArmPivot.add(heldBomb);

  group.add(rightArmPivot);
  hitMeshes.push(rightArmMesh);

  // Helmeted head with glowing red eyes
  const head = new THREE.Group();
  head.position.set(0, 1.34, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.54, 0.5), skinMat);
  skull.position.y = 0.27;
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), darkCloakMat);
  helm.position.y = 0.45;
  helm.castShadow = true;
  head.add(helm);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.05), browMat);
  brow.position.set(0, 0.34, 0.26);
  head.add(brow);

  [-0.12, 0.12].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.04), eyeMat);
    eye.position.set(ex, 0.27, 0.258);
    head.add(eye);
  });

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.12), skinMat);
  nose.position.set(0, 0.17, 0.29);
  head.add(nose);
  group.add(head);

  const hpBar = attachHealthBar(group, 2.15);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#ef4444');

  return {
    kind: 'gray_raider',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

export function buildArrowModel(): THREE.Group {
  const group = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, 0.85),
    makeMat('#9c6b3d', 0.85),
  );
  group.add(shaft);
  const tip = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.14),
    makeMat('#4b5563', 0.45, 0.65),
  );
  tip.position.z = 0.46;
  group.add(tip);
  const fletch = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.16, 0.14),
    makeMat('#f3f4f6', 0.7),
  );
  fletch.position.z = -0.38;
  group.add(fletch);
  return group;
}

export function buildZombieModel(): Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const skinMat = makeMat('#4d7c43', 0.9, 0.02);
  const shirtMat = makeMat('#1f7a8c', 0.88, 0.02);
  const pantsMat = makeMat('#3b3a6d', 0.92, 0.0);
  const eyeMat = makeMat('#111827', 0.5);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, 0.56, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.22), pantsMat);
  leftLegMesh.position.y = -0.28;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, 0.56, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.22), pantsMat);
  rightLegMesh.position.y = -0.28;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.74, 0.34), shirtMat);
  torso.position.y = 0.93;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  // Outstretched zombie arms facing +Z
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 1.2, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.62, 0.2), skinMat);
  leftArmMesh.position.y = -0.28;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);
  leftArmPivot.rotation.x = -1.45;
  group.add(leftArmPivot);
  hitMeshes.push(leftArmMesh);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 1.2, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.62, 0.2), skinMat);
  rightArmMesh.position.y = -0.28;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  rightArmPivot.rotation.x = -1.45;
  group.add(rightArmPivot);
  hitMeshes.push(rightArmMesh);

  const head = new THREE.Group();
  head.position.set(0, 1.32, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
  skull.position.y = 0.24;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.04), eyeMat);
    eye.position.set(ex, 0.26, 0.242);
    head.add(eye);
  });
  group.add(head);

  const hpBar = attachHealthBar(group, 2.02);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#84cc16');

  return {
    kind: 'zombie',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

export function buildSkeletonModel(): Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const boneMat = makeMat('#e5e3dc', 0.78, 0.05);
  const darkBoneMat = makeMat('#1f2421', 0.8);
  const bowWoodMat = makeMat('#784c24', 0.85, 0.05);
  const bowStringMat = makeMat('#e5e7eb', 0.5);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.11, 0.62, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), boneMat);
  leftLegMesh.position.y = -0.31;
  leftLegMesh.castShadow = true;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.11, 0.62, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), boneMat);
  rightLegMesh.position.y = -0.31;
  rightLegMesh.castShadow = true;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  const torso = new THREE.Group();
  torso.position.y = 0.96;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.66, 0.24), boneMat);
  spine.castShadow = true;
  torso.add(spine);
  hitMeshes.push(spine);
  for (let i = -1; i <= 1; i++) {
    const gap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.26), darkBoneMat);
    gap.position.y = i * 0.16;
    torso.add(gap);
  }
  group.add(torso);

  // Left arm holding Bow
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.3, 1.24, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.6, 0.11), boneMat);
  leftArmMesh.position.y = -0.28;
  leftArmMesh.castShadow = true;
  leftArmPivot.add(leftArmMesh);

  const bow = new THREE.Group();
  bow.position.set(0, -0.52, 0.22);
  const bowArc = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.12), bowWoodMat);
  bow.add(bowArc);
  const bowString = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.03), bowStringMat);
  bowString.position.z = -0.09;
  bow.add(bowString);
  leftArmPivot.add(bow);
  leftArmPivot.rotation.x = -1.25;
  group.add(leftArmPivot);
  hitMeshes.push(leftArmMesh);

  // Right arm holding drawn arrow during windup
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.3, 1.24, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.6, 0.11), boneMat);
  rightArmMesh.position.y = -0.28;
  rightArmMesh.castShadow = true;
  rightArmPivot.add(rightArmMesh);
  const heldArrow = buildArrowModel();
  heldArrow.position.set(-0.15, -0.52, 0.2);
  heldArrow.visible = false;
  rightArmPivot.add(heldArrow);
  rightArmPivot.rotation.x = -1.25;
  group.add(rightArmPivot);
  hitMeshes.push(rightArmMesh);

  const head = new THREE.Group();
  head.position.set(0, 1.32, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), boneMat);
  skull.position.y = 0.23;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  [-0.1, 0.1].forEach((ex) => {
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.04), darkBoneMat);
    socket.position.set(ex, 0.25, 0.235);
    head.add(socket);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.04), darkBoneMat);
  mouth.position.set(0, 0.11, 0.235);
  head.add(mouth);
  group.add(head);

  const hpBar = attachHealthBar(group, 2.02);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#e5e7eb');

  return {
    kind: 'skeleton',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb: heldArrow,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

/** Composite flickering voxel flame cluster placed over burning blocks */
export function buildFireGroup(): THREE.Group {
  const group = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xff5a1f,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  const mainFlame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.24), outerMat);
  mainFlame.position.y = 0.45;
  group.add(mainFlame);

  const crossFlame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.86, 0.76), outerMat);
  crossFlame.position.y = 0.42;
  group.add(crossFlame);

  const coreFlame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.42), innerMat);
  coreFlame.position.y = 0.28;
  group.add(coreFlame);

  return group;
}

export function buildAtomicTntModel(): { group: THREE.Group; coreMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();

  const coreMat = makeMat('#b91c1c', 0.42, 0.2, '#f97316');
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), coreMat);
  core.castShadow = true;
  group.add(core);

  const band = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.26, 1.02),
    makeMat('#facc15', 0.5, 0.15, '#eab308'),
  );
  group.add(band);

  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.12, 0.72),
    makeMat('#1f2937', 0.6, 0.45),
  );
  topCap.position.y = 0.52;
  group.add(topCap);

  const coreOrb = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.32),
    makeMat('#38bdf8', 0.2, 0.1, '#38bdf8'),
  );
  coreOrb.position.y = 0.64;
  group.add(coreOrb);

  return { group, coreMat };
}

/** Composite voxel Airplane (bottom wheels sit flush at y = 0) */
export function buildAirplaneModel(): {
  group: THREE.Group;
  propeller: THREE.Object3D;
  hitMeshes: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const bodyMat = makeMat('#e5e7eb', 0.35, 0.45);
  const accentMat = makeMat('#dc2626', 0.4, 0.2);
  const woodMat = makeMat('#8b5a2b', 0.78, 0.05);
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.65,
  });
  const wheelMat = makeMat('#1f2937', 0.9, 0.1);

  // Main fuselage
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 3.8), bodyMat);
  fuselage.position.set(0, 0.95, 0);
  fuselage.castShadow = true;
  fuselage.receiveShadow = true;
  group.add(fuselage);
  hitMeshes.push(fuselage);

  // Red stripe along body
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.22, 3.84), accentMat);
  stripe.position.set(0, 0.95, 0);
  group.add(stripe);

  // Nose cowl
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.7), accentMat);
  nose.position.set(0, 0.95, 2.15);
  nose.castShadow = true;
  group.add(nose);

  // Cockpit windshield & open seat
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.48, 0.72), glassMat);
  windshield.position.set(0, 1.56, 0.38);
  group.add(windshield);
  hitMeshes.push(windshield);

  // Main high wing
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 1.25), bodyMat);
  mainWing.position.set(0, 1.46, 0.45);
  mainWing.castShadow = true;
  group.add(mainWing);
  hitMeshes.push(mainWing);

  // Wingtip accent stripes
  [-2.6, 2.6].forEach((wx) => {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 1.28), accentMat);
    tip.position.set(wx, 1.46, 0.45);
    group.add(tip);
  });

  // Tail stabilizer & vertical fin
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.72), bodyMat);
  tailWing.position.set(0, 1.2, -1.7);
  tailWing.castShadow = true;
  group.add(tailWing);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.76), accentMat);
  tailFin.position.set(0, 1.65, -1.72);
  tailFin.castShadow = true;
  group.add(tailFin);

  // Landing gear struts + wheels flush at y=0
  [-0.75, 0.75].forEach((lx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.14), wheelMat);
    strut.position.set(lx, 0.48, 0.65);
    group.add(strut);
    const wheel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.42), wheelMat);
    wheel.position.set(lx, 0.21, 0.65);
    wheel.castShadow = true;
    group.add(wheel);
  });
  const tailWheel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.24), wheelMat);
  tailWheel.position.set(0, 0.12, -1.65);
  group.add(tailWheel);

  // Spinning wooden propeller at nose
  const propeller = new THREE.Group();
  propeller.position.set(0, 0.95, 2.58);
  const hub = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.16), wheelMat);
  propeller.add(hub);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 0.08), woodMat);
  propeller.add(blade);
  group.add(propeller);

  return { group, propeller, hitMeshes };
}

/** Composite Water, Lava, or Nuclear ICBM Missile oriented along +Z */
export function buildMissileModel(kind: 'water' | 'lava' | 'nuclear'): THREE.Group {
  const group = new THREE.Group();
  if (kind === 'nuclear') {
    const steelMat = makeMat('#1f2937', 0.35, 0.72);
    const hazardMat = makeMat('#facc15', 0.42, 0.2, '#eab308');
    const coreMat = makeMat('#ef4444', 0.2, 0.2, '#dc2626');
    const tipMat = makeMat('#fef08a', 0.2, 0.1, '#f97316');

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 2.55), steelMat);
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.32), hazardMat);
    stripe1.position.z = 0.55;
    const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.28), coreMat);
    stripe2.position.z = -0.35;
    const warhead = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.85), coreMat);
    warhead.position.z = 1.6;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.42), tipMat);
    tip.position.z = 2.15;
    const finV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 0.72), hazardMat);
    finV.position.z = -0.95;
    const finH = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.72), hazardMat);
    finH.position.z = -0.95;
    const thruster = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.45), tipMat);
    thruster.position.z = -1.45;
    group.add(body, stripe1, stripe2, warhead, tip, finV, finH, thruster);
    return group;
  }

  const isWater = kind === 'water';

  const bodyMat = makeMat(isWater ? '#0284c7' : '#b91c1c', 0.32, 0.35, isWater ? '#38bdf8' : '#f97316');
  const tipMat = makeMat(isWater ? '#e0f2fe' : '#fef08a', 0.25, 0.15, isWater ? '#7dd3fc' : '#facc15');
  const finMat = makeMat('#1f2937', 0.6, 0.5);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 1.35), bodyMat);
  group.add(body);

  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.48), tipMat);
  tip.position.z = 0.86;
  group.add(tip);

  const finV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.42), finMat);
  finV.position.z = -0.52;
  group.add(finV);

  const finH = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.42), finMat);
  finH.position.z = -0.52;
  group.add(finH);

  return group;
}

/** Towering blocky 3D Nuclear Mushroom Cloud */
export function buildMushroomCloudGroup(x: number, y: number, z: number, blastRadius: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const stemMat = new THREE.MeshBasicMaterial({
    color: '#fb923c',
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const capMat = new THREE.MeshBasicMaterial({
    color: '#f97316',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: '#fef08a',
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#e5e7eb',
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });

  const s = blastRadius / 14;
  const stem = new THREE.Mesh(new THREE.BoxGeometry(2.8 * s, 11.5 * s, 2.8 * s), stemMat);
  stem.position.y = 5.5 * s;
  const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(6.8 * s, 2.0 * s, 6.8 * s), coreMat);
  baseGlow.position.y = 1.0 * s;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(10.5 * s, 4.2 * s, 10.5 * s), capMat);
  cap.position.y = 11.8 * s;
  const capTop = new THREE.Mesh(new THREE.BoxGeometry(7.2 * s, 2.8 * s, 7.2 * s), coreMat);
  capTop.position.y = 14.5 * s;
  const collar = new THREE.Mesh(new THREE.BoxGeometry(6.6 * s, 1.3 * s, 6.6 * s), ringMat);
  collar.position.y = 7.4 * s;
  const blastLight = new THREE.PointLight('#fdba74', 36, Math.max(40, blastRadius * 4.5), 1.4);
  blastLight.position.y = 8 * s;

  group.add(stem, baseGlow, cap, capTop, collar, blastLight);
  return group;
}

export interface CropPlotEntity {
  x: number;
  z: number;
  stage: number; // 0=seeds, 1=sprouts, 2=tall green, 3=ripe golden wheat
  growthTimer: number;
  group: THREE.Group;
  stalks: THREE.Mesh[];
  mat: THREE.MeshStandardMaterial;
}

/** Growing wheat crop cluster grounded at y=0 (top of soil block) */
export function buildCropClump(x: number, z: number, initialStage = 1): CropPlotEntity {
  const group = new THREE.Group();
  const mat = makeMat('#84cc16', 0.92);
  const stalks: THREE.Mesh[] = [];
  const offsets: Array<[number, number]> = [
    [-0.24, -0.22],
    [0.04, -0.25],
    [0.26, -0.1],
    [-0.18, 0.16],
    [0.12, 0.22],
  ];
  offsets.forEach(([ox, oz]) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.14), mat);
    stalk.position.set(ox, 0.5, oz);
    stalk.castShadow = true;
    group.add(stalk);
    stalks.push(stalk);
  });
  group.position.set(x, 0.5, z);
  const entity: CropPlotEntity = { x, z, stage: initialStage, growthTimer: 2 + Math.random() * 2, group, stalks, mat };
  updateCropVisual(entity);
  return entity;
}

export function updateCropVisual(crop: CropPlotEntity): void {
  const heights = [0.14, 0.36, 0.62, 0.88];
  const colors = ['#78532a', '#65a30d', '#4d7c0f', '#eab308'];
  const h = heights[Math.max(0, Math.min(3, crop.stage))];
  crop.mat.color.set(colors[Math.max(0, Math.min(3, crop.stage))]);
  crop.stalks.forEach((s, idx) => {
    const jitter = 0.88 + (idx % 3) * 0.11;
    s.scale.y = h * jitter;
    s.position.y = (h * jitter) * 0.5;
  });
}

/** Blacksmith anvil + glowing heated iron bar + weapon/tool rack */
export function buildAnvilStation(): { group: THREE.Group; ingotMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const ironDark = makeMat('#27272a', 0.42, 0.82);
  const ironMid = makeMat('#3f3f46', 0.36, 0.86);
  const woodMat = makeMat('#784e2b', 0.92);
  const ingotMat = makeMat('#f97316', 0.38, 0.65, '#ff5a1f');

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.56), ironDark);
  base.position.y = 0.11;
  base.castShadow = true;
  group.add(base);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.32), ironDark);
  waist.position.y = 0.39;
  waist.castShadow = true;
  group.add(waist);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.52), ironMid);
  top.position.y = 0.68;
  top.castShadow = true;
  group.add(top);

  const ingot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.18), ingotMat);
  ingot.position.set(0, 0.85, 0);
  group.add(ingot);

  // Small tool rack beside the anvil
  const rackPostL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), woodMat);
  rackPostL.position.set(-0.35, 0.525, -0.58);
  const rackPostR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), woodMat);
  rackPostR.position.set(0.35, 0.525, -0.58);
  const rackBar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.1), woodMat);
  rackBar.position.set(0, 0.92, -0.58);
  const swordBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.05), makeMat('#cbd5e1', 0.22, 0.9));
  swordBlade.position.set(-0.14, 0.58, -0.54);
  const pickHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.06), makeMat('#38bdf8', 0.22, 0.72));
  pickHead.position.set(0.16, 0.82, -0.54);
  const pickHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.05), woodMat);
  pickHandle.position.set(0.16, 0.58, -0.54);
  group.add(rackPostL, rackPostR, rackBar, swordBlade, pickHead, pickHandle);

  return { group, ingotMat };
}

/** Butcher counter table with red-striped awning, chopping block, and prepared food tray */
export function buildButcherStall(): { group: THREE.Group; meatMeshes: THREE.Mesh[] } {
  const group = new THREE.Group();
  const woodDark = makeMat('#6d4c2f', 0.92);
  const woodTop = makeMat('#b88b58', 0.88);
  const redAwning = makeMat('#b91c1c', 0.82);
  const whiteAwning = makeMat('#f5f5f4', 0.85);
  const meatMat = makeMat('#dc2626', 0.55);
  const meatCookedMat = makeMat('#92400e', 0.62);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.78), woodDark);
  counter.position.y = 0.36;
  counter.castShadow = true;
  group.add(counter);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.88), woodTop);
  top.position.y = 0.76;
  top.castShadow = true;
  group.add(top);

  // Awning posts + striped canopy
  [-0.55, 0.55].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.1), woodDark);
    post.position.set(px, 1.48, -0.34);
    post.castShadow = true;
    group.add(post);
  });
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.33, 0.12, 1.05),
      i % 2 === 0 ? redAwning : whiteAwning,
    );
    stripe.position.set(-0.495 + i * 0.33, 2.22, 0.05);
    stripe.rotation.x = 0.18;
    stripe.castShadow = true;
    group.add(stripe);
  }

  // Prepared steaks displayed on the table as the Butcher works
  const meatMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const steak = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.22), i === 0 ? meatMat : meatCookedMat);
    steak.position.set(-0.3 + i * 0.3, 0.87, 0.05);
    steak.visible = i === 0;
    group.add(steak);
    meatMeshes.push(steak);
  }

  return { group, meatMeshes };
}

export interface LivestockEntity {
  kind: 'pig' | 'sheep';
  group: THREE.Group;
  head: THREE.Object3D;
  legs: THREE.Object3D[];
  x: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  walkPhase: number;
  waitTimer: number;
}

/** Composite voxel Pig or Sheep wandering inside the Butcher's paddock */
export function buildAnimalModel(kind: 'pig' | 'sheep'): {
  group: THREE.Group;
  head: THREE.Object3D;
  legs: THREE.Object3D[];
} {
  const group = new THREE.Group();
  const isPig = kind === 'pig';
  const bodyMat = makeMat(isPig ? '#f49cb2' : '#f5f5f4', isPig ? 0.86 : 0.96);
  const accentMat = makeMat(isPig ? '#e07a96' : '#d6d3d1', 0.9);
  const legMat = makeMat(isPig ? '#e88ba2' : '#78716c', 0.9);
  const eyeMat = makeMat('#18181b', 0.5);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.48, 0.82), bodyMat);
  body.position.y = 0.52;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Group();
  head.position.set(0, 0.64, 0.44);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.4), bodyMat);
  skull.castShadow = true;
  head.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.1), accentMat);
  snout.position.set(0, -0.05, 0.23);
  head.add(snout);

  [-0.12, 0.12].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), eyeMat);
    eye.position.set(ex, 0.06, 0.205);
    head.add(eye);
  });
  group.add(head);

  const legs: THREE.Object3D[] = [];
  [
    [-0.18, 0.26],
    [0.18, 0.26],
    [-0.18, -0.26],
    [0.18, -0.26],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.16), legMat);
    leg.position.set(lx, 0.15, lz);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });

  return { group, head, legs };
}

/** Wooden dock lantern post + fish crate + floating red/white fishing bobber */
export function buildFishingProps(): {
  dockProp: THREE.Group;
  bobber: THREE.Group;
  line: THREE.Line;
} {
  const dockProp = new THREE.Group();
  const woodMat = makeMat('#6d4c2f', 0.92);
  const crateMat = makeMat('#a37b4b', 0.88);
  const fishMat = makeMat('#7dd3fc', 0.38, 0.28);
  const glowMat = makeMat('#fde68a', 0.5, 0.0, '#f59e0b');

  // Crate with fresh silver fish
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.56), crateMat);
  crate.position.set(0, 0.21, 0.65);
  crate.castShadow = true;
  const fish1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), fishMat);
  fish1.position.set(-0.04, 0.46, 0.62);
  const fish2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.12), fishMat);
  fish2.position.set(0.08, 0.46, 0.72);
  fish2.rotation.y = 0.4;

  // Dock lantern post
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), woodMat);
  post.position.set(0, 0.7, -0.55);
  post.castShadow = true;
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), glowMat);
  lantern.position.set(0, 1.45, -0.55);
  dockProp.add(crate, fish1, fish2, post, lantern);

  // Red & white fishing bobber floating on the pond
  const bobber = new THREE.Group();
  const bBottom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.16), makeMat('#ef4444', 0.4));
  bBottom.position.y = 0.02;
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.16), makeMat('#f8fafc', 0.4));
  bTop.position.y = 0.11;
  bobber.add(bBottom, bTop);

  // Fishing line connecting rod tip to bobber
  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, 0),
  ]);
  const line = new THREE.Line(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.78 }),
  );
  line.frustumCulled = false;

  return { dockProp, bobber, line };
}

/** Wooden corner stakes marking the Builder's active construction site */
export function buildSiteMarkerGroup(minX: number, maxX: number, minZ: number, maxZ: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = makeMat('#a16207', 0.9);
  const flagMat = makeMat('#facc15', 0.55);
  [
    [minX - 0.35, minZ - 0.35],
    [maxX + 0.35, minZ - 0.35],
    [minX - 0.35, maxZ + 0.35],
    [maxX + 0.35, maxZ + 0.35],
  ].forEach(([cx, cz]) => {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), woodMat);
    stake.position.set(cx, 0.5, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.2), flagMat);
    cap.position.set(cx, 1.02, cz);
    group.add(stake, cap);
  });
  return group;
}

/** Low wooden fence rails around a rectangular farm or animal paddock */
export function buildLowFenceGroup(minX: number, maxX: number, minZ: number, maxZ: number): THREE.Group {
  const group = new THREE.Group();
  const woodMat = makeMat('#7c5330', 0.92);
  const posts: Array<[number, number]> = [
    [minX - 0.48, minZ - 0.48],
    [maxX + 0.48, minZ - 0.48],
    [minX - 0.48, maxZ + 0.48],
    [maxX + 0.48, maxZ + 0.48],
  ];
  posts.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), woodMat);
    p.position.set(px, 0.36, pz);
    p.castShadow = true;
    group.add(p);
  });
  const w = maxX - minX + 0.96;
  const d = maxZ - minZ + 0.96;
  const midX = (minX + maxX) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;
  // Back & side rails (keep front +Z slightly open for villager access)
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.08), woodMat);
  backRail.position.set(midX, 0.48, minZ - 0.48);
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, d), woodMat);
  leftRail.position.set(minX - 0.48, 0.48, midZ);
  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, d), woodMat);
  rightRail.position.set(maxX + 0.48, 0.48, midZ);
  group.add(backRail, leftRail, rightRail);
  return group;
}

export interface PlayerModelParts {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  toolSlot: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
}

/** Build a crisp voxel Minecraft tool (pickaxe, sword, or torch) */
export function buildToolModel(
  kind: 'hand' | 'pickaxe' | 'sword' | 'torch',
  headColor: string,
): THREE.Group {
  const group = new THREE.Group();
  const handleMat = makeMat('#6b4423', 0.88);
  const headMat = makeMat(headColor, kind === 'sword' ? 0.25 : 0.45, kind === 'sword' ? 0.65 : 0.35);

  if (kind === 'hand') return group;

  if (kind === 'torch') {
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.1), handleMat);
    stick.position.y = 0.22;
    const flame = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.15, 0.13),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    );
    flame.position.y = 0.55;
    group.add(stick, flame);
    return group;
  }

  if (kind === 'pickaxe') {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), handleMat);
    shaft.position.y = 0.34;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.1), headMat);
    bar.position.y = 0.68;
    const leftTip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.1), headMat);
    leftTip.position.set(-0.28, 0.58, 0);
    const rightTip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.1), headMat);
    rightTip.position.set(0.28, 0.58, 0);
    group.add(shaft, bar, leftTip, rightTip);
    return group;
  }

  // Classic voxel Minecraft Sword
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), handleMat);
  hilt.position.y = 0.08;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), makeMat('#4b5563', 0.45, 0.6));
  guard.position.y = 0.2;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.05), headMat);
  blade.position.y = 0.54;
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.05), headMat);
  tip.position.y = 0.88;
  group.add(hilt, guard, blade, tip);
  return group;
}

/** Articulated classic Steve-inspired voxel player model (bottom-center pivot at y=0) */
export function buildPlayerModel(): PlayerModelParts {
  const group = new THREE.Group();
  const skinMat = makeMat('#c9956b', 0.9, 0.0);
  const hairMat = makeMat('#442c1a', 0.94, 0.0);
  const shirtMat = makeMat('#0ea5a4', 0.86, 0.02);
  const pantsMat = makeMat('#2f4496', 0.9, 0.0);
  const shoeMat = makeMat('#3f3f46', 0.9, 0.04);
  const eyeWhiteMat = makeMat('#f8fafc', 0.5);
  const eyeIrisMat = makeMat('#312e81', 0.4);
  const smileMat = makeMat('#7c4d32', 0.9);

  // Legs (pivot at hip y=0.72)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.13, 0.72, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), pantsMat);
  lLegMesh.position.y = -0.29;
  lLegMesh.castShadow = true;
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.26), shoeMat);
  lShoe.position.set(0, -0.65, 0.01);
  lShoe.castShadow = true;
  leftLeg.add(lLegMesh, lShoe);
  group.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.13, 0.72, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), pantsMat);
  rLegMesh.position.y = -0.29;
  rLegMesh.castShadow = true;
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.26), shoeMat);
  rShoe.position.set(0, -0.65, 0.01);
  rShoe.castShadow = true;
  rightLeg.add(rLegMesh, rShoe);
  group.add(rightLeg);

  // Torso (cyan shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.26), shirtMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);

  // Belt accent
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.08, 0.27), shoeMat);
  belt.position.y = 0.74;
  group.add(belt);

  // Arms (pivot at shoulder y=1.36)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 1.36, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), shirtMat);
  lSleeve.position.y = -0.1;
  lSleeve.castShadow = true;
  const lForearm = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.46, 0.21), skinMat);
  lForearm.position.y = -0.42;
  lForearm.castShadow = true;
  leftArm.add(lSleeve, lForearm);
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 1.36, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), shirtMat);
  rSleeve.position.y = -0.1;
  rSleeve.castShadow = true;
  const rForearm = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.46, 0.21), skinMat);
  rForearm.position.y = -0.42;
  rForearm.castShadow = true;
  rightArm.add(rSleeve, rForearm);

  const toolSlot = new THREE.Group();
  toolSlot.position.set(0, -0.58, 0.16);
  toolSlot.rotation.x = -0.65;
  rightArm.add(toolSlot);
  group.add(rightArm);

  // Head (pivot at neck y=1.4)
  const head = new THREE.Group();
  head.position.set(0, 1.4, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat);
  skull.position.y = 0.24;
  skull.castShadow = true;
  head.add(skull);

  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), hairMat);
  hairTop.position.y = 0.44;
  head.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.12), hairMat);
  hairBack.position.set(0, 0.28, -0.2);
  head.add(hairBack);

  [-0.12, 0.12].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), eyeWhiteMat);
    ew.position.set(ex, 0.24, 0.24);
    const ei = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.035), eyeIrisMat);
    ei.position.set(ex + (ex < 0 ? 0.02 : -0.02), 0.24, 0.242);
    head.add(ew, ei);
  });

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), makeMat('#a8724b', 0.9));
  nose.position.set(0, 0.17, 0.245);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.03), smileMat);
  mouth.position.set(0, 0.1, 0.242);
  head.add(nose, mouth);
  group.add(head);

  return { group, head, leftArm, rightArm, leftLeg, rightLeg, toolSlot, shirtMat };
}

/** Tall voxel kingdom banner pole marking territory borders, town plazas & raised victory flags */
export function buildKingdomBannerGroup(
  primaryHex: string,
  trimHex: string,
  heightScale = 1,
): THREE.Group {
  const group = new THREE.Group();
  const poleMat = makeMat('#5c4028', 0.9);
  const clothMat = makeMat(primaryHex, 0.65, 0.08, primaryHex);
  clothMat.emissiveIntensity = 0.14;
  const trimMat = makeMat(trimHex, 0.4, 0.35);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.66), makeMat('#57534e', 0.88));
  plinth.position.y = 0.17;
  plinth.castShadow = true;
  group.add(plinth);

  const poleH = 4.0 * heightScale;
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, poleH, 0.18), poleMat);
  pole.position.y = 0.34 + poleH * 0.5;
  pole.castShadow = true;
  group.add(pole);

  // Horizontal waving flag banner attached near the top of the flagpole
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0.08, 0.34 + poleH - 0.55 * heightScale, 0);
  flagPivot.userData.isFlagPivot = true;

  const flagW = 1.35 * Math.min(1.45, Math.max(0.95, heightScale * 0.82));
  const flagH = 0.92 * Math.min(1.4, Math.max(0.95, heightScale * 0.78));
  const flag = new THREE.Mesh(new THREE.BoxGeometry(flagW, flagH, 0.1), clothMat);
  flag.position.set(flagW * 0.5, 0, 0);
  flag.castShadow = true;
  flagPivot.add(flag);

  const emblem = new THREE.Mesh(new THREE.BoxGeometry(flagW * 0.34, flagH * 0.46, 0.12), trimMat);
  emblem.position.set(flagW * 0.5, 0, 0);
  flagPivot.add(emblem);
  group.add(flagPivot);

  const finial = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), trimMat);
  finial.position.y = 0.34 + poleH + 0.16;
  group.add(finial);

  return group;
}

/** Hostile Evil Tribe Warlord warrior: obsidian armor, crimson war cape, horned helmet, glowing eyes & battle axe */
export function buildEvilTribeModel(): Omit<
  MobEntity,
  | 'id' | 'nameEn' | 'nameFa' | 'professionEn' | 'professionFa'
  | 'health' | 'maxHealth' | 'hurtFlash' | 'lavaDamageTimer'
  | 'homeX' | 'homeZ' | 'x' | 'y' | 'z' | 'vy' | 'yaw'
  | 'speed' | 'walkPhase' | 'targetX' | 'targetZ' | 'waitTimer'
  | 'panicTimer' | 'attackCooldown' | 'throwState' | 'throwTimer'
  | 'aimX' | 'aimY' | 'aimZ' | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const obsidianMat = makeMat('#18131d', 0.48, 0.52);
  const crimsonMat = makeMat('#991b1b', 0.62, 0.15, '#7f1d1d');
  const brightRedMat = makeMat('#ef4444', 0.25, 0.1, '#ef4444');
  const skinMat = makeMat('#5c4a54', 0.85, 0.05);
  const hornMat = makeMat('#d6d3d1', 0.55, 0.15);
  const bladeMat = makeMat('#dc2626', 0.28, 0.68, '#991b1b');

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.6, 0);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 0.25), obsidianMat);
  leftLeg.position.y = -0.3;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.6, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 0.25), obsidianMat);
  rightLeg.position.y = -0.3;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  group.add(rightLegPivot);

  // Armored chest + crimson tribal sash
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.82, 0.42), obsidianMat);
  torso.position.y = 0.98;
  torso.castShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.18, 0.44), crimsonMat);
  chestStripe.position.y = 0.96;
  group.add(chestStripe);

  // Sweeping crimson war cape on the back
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.08), crimsonMat);
  cape.position.set(0, 0.86, -0.25);
  cape.castShadow = true;
  group.add(cape);

  // Spiked pauldrons
  [-0.4, 0.4].forEach((sx) => {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.4), obsidianMat);
    pauldron.position.set(sx, 1.32, 0);
    group.add(pauldron);
    const spike = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), hornMat);
    spike.position.set(sx * 1.15, 1.48, 0);
    group.add(spike);
  });

  // Left arm
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.44, 1.28, 0);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), obsidianMat);
  leftArm.position.y = -0.3;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  group.add(leftArmPivot);
  hitMeshes.push(leftArm);

  // Right arm holding obsidian-crimson battle axe + hidden bomb slot for siege throws
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.44, 1.28, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), obsidianMat);
  rightArm.position.y = -0.3;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  const axeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), makeMat('#44403c', 0.85));
  axeHandle.position.set(0, -0.58, 0.3);
  axeHandle.rotation.x = Math.PI * 0.28;
  rightArmPivot.add(axeHandle);
  const axeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.32), bladeMat);
  axeBlade.position.set(0, -0.45, 0.62);
  axeBlade.rotation.x = Math.PI * 0.28;
  rightArmPivot.add(axeBlade);

  const heldBomb = buildBombModel(0.9);
  heldBomb.position.set(0, -0.6, 0.22);
  heldBomb.visible = false;
  rightArmPivot.add(heldBomb);

  group.add(rightArmPivot);
  hitMeshes.push(rightArm);

  // Horned Warlord Head with glowing red eyes
  const head = new THREE.Group();
  head.position.set(0, 1.4, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.54), skinMat);
  skull.position.y = 0.28;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const warHelm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.58), obsidianMat);
  warHelm.position.y = 0.48;
  head.add(warHelm);

  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.08), crimsonMat);
  mask.position.set(0, 0.15, 0.26);
  head.add(mask);

  [-0.28, 0.28].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.11), hornMat);
    horn.position.set(hx, 0.66, 0.02);
    horn.rotation.z = hx < 0 ? 0.35 : -0.35;
    head.add(horn);
  });

  [-0.13, 0.13].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), brightRedMat);
    eye.position.set(ex, 0.29, 0.275);
    head.add(eye);
  });
  group.add(head);

  const hpBar = attachHealthBar(group, 2.45);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#dc2626');

  return {
    kind: 'evil_tribe',
    group,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    torso,
    head,
    heldBomb,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

/** Iconic green spotted Minecraft Creeper model with flashing material and 4 stubby legs */
export function buildCreeperModel(): Omit<
  MobEntity,
  | 'id' | 'nameEn' | 'nameFa' | 'professionEn' | 'professionFa'
  | 'health' | 'maxHealth' | 'hurtFlash' | 'lavaDamageTimer'
  | 'homeX' | 'homeZ' | 'x' | 'y' | 'z' | 'vy' | 'yaw'
  | 'speed' | 'walkPhase' | 'targetX' | 'targetZ' | 'waitTimer'
  | 'panicTimer' | 'attackCooldown' | 'throwState' | 'throwTimer'
  | 'aimX' | 'aimY' | 'aimZ' | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const creeperMat = makeMat('#42a33a', 0.88, 0.02);
  const spotMat = makeMat('#2b7325', 0.92, 0.0);
  const faceMat = makeMat('#111711', 0.95, 0.0);

  const makeFoot = (fx: number, fz: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(fx, 0.44, fz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.24), creeperMat);
    mesh.position.y = -0.22;
    mesh.castShadow = true;
    pivot.add(mesh);
    hitMeshes.push(mesh);
    group.add(pivot);
    return pivot;
  };
  const leftLeg = makeFoot(-0.14, 0.16);
  const rightLeg = makeFoot(0.14, 0.16);
  const backL = makeFoot(-0.14, -0.16);
  const backR = makeFoot(0.14, -0.16);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.9, 0.28), creeperMat);
  torso.position.y = 0.89;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  [
    [-0.14, 1.05, 0.145],
    [0.12, 0.72, 0.145],
    [0.08, 1.15, -0.145],
  ].forEach(([sx, sy, sz]) => {
    const spot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.02), spotMat);
    spot.position.set(sx, sy, sz);
    group.add(spot);
  });

  const head = new THREE.Group();
  head.position.set(0, 1.34, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), creeperMat);
  skull.position.y = 0.26;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  [-0.12, 0.12].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), faceMat);
    eye.position.set(ex, 0.34, 0.262);
    head.add(eye);
  });
  const mouthMid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.03), faceMat);
  mouthMid.position.set(0, 0.21, 0.262);
  const mouthL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.03), faceMat);
  mouthL.position.set(-0.1, 0.15, 0.262);
  const mouthR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.03), faceMat);
  mouthR.position.set(0.1, 0.15, 0.262);
  head.add(mouthMid, mouthL, mouthR);
  group.add(head);

  const hpBar = attachHealthBar(group, 2.08);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#22c55e');

  return {
    kind: 'creeper',
    group,
    leftLeg,
    rightLeg,
    leftArm: backL,
    rightArm: backR,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    creeperFuse: 0,
    creeperIgnited: false,
    creeperMat,
  };
}

/** Charcoal voxel Minecraft Spider with glowing red eyes and 8 articulated legs */
export function buildSpiderModel(): Omit<
  MobEntity,
  | 'id' | 'nameEn' | 'nameFa' | 'professionEn' | 'professionFa'
  | 'health' | 'maxHealth' | 'hurtFlash' | 'lavaDamageTimer'
  | 'homeX' | 'homeZ' | 'x' | 'y' | 'z' | 'vy' | 'yaw'
  | 'speed' | 'walkPhase' | 'targetX' | 'targetZ' | 'waitTimer'
  | 'panicTimer' | 'attackCooldown' | 'throwState' | 'throwTimer'
  | 'aimX' | 'aimY' | 'aimZ' | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const bodyMat = makeMat('#242024', 0.85, 0.08);
  const stripeMat = makeMat('#3a313a', 0.9, 0.05);
  const eyeMat = makeMat('#ef4444', 0.2, 0.0, '#ff1f1f');

  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 0.88), bodyMat);
  abdomen.position.set(0, 0.44, -0.34);
  abdomen.castShadow = true;
  group.add(abdomen);
  hitMeshes.push(abdomen);

  const thorax = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.44), stripeMat);
  thorax.position.set(0, 0.4, 0.2);
  thorax.castShadow = true;
  group.add(thorax);

  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.48);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.38), bodyMat);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  [-0.12, -0.04, 0.04, 0.12].forEach((ex, i) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), eyeMat);
    eye.position.set(ex, i % 2 === 0 ? 0.05 : -0.02, 0.195);
    head.add(eye);
  });
  group.add(head);

  const spiderLegs: THREE.Object3D[] = [];
  const zOffsets = [0.22, 0.06, -0.1, -0.26];
  zOffsets.forEach((lz) => {
    [-1, 1].forEach((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.28, 0.38, lz);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.11), bodyMat);
      legMesh.position.set(side * 0.3, -0.14, 0);
      legMesh.rotation.z = side * -0.45;
      legMesh.castShadow = true;
      pivot.add(legMesh);
      group.add(pivot);
      spiderLegs.push(pivot);
    });
  });

  const hpBar = attachHealthBar(group, 1.15);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#dc2626');

  return {
    kind: 'spider',
    group,
    leftLeg: spiderLegs[0],
    rightLeg: spiderLegs[1],
    leftArm: spiderLegs[2],
    rightArm: spiderLegs[3],
    torso: abdomen,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    spiderLegs,
  };
}

/** Wealthy, majestic Castle Ruler (King) wearing gold crown, crimson royal cape & diamond scepter */
export function buildKingModel(): Omit<
  MobEntity,
  | 'id' | 'nameEn' | 'nameFa' | 'professionEn' | 'professionFa'
  | 'health' | 'maxHealth' | 'hurtFlash' | 'lavaDamageTimer'
  | 'homeX' | 'homeZ' | 'x' | 'y' | 'z' | 'vy' | 'yaw'
  | 'speed' | 'walkPhase' | 'targetX' | 'targetZ' | 'waitTimer'
  | 'panicTimer' | 'attackCooldown' | 'throwState' | 'throwTimer'
  | 'aimX' | 'aimY' | 'aimZ' | 'meleeSwingTimer'
> {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const skinMat = makeMat('#d4a373', 0.86);
  const goldMat = makeMat('#fbbf24', 0.2, 0.9, '#d97706');
  const velvetMat = makeMat('#9f1239', 0.72, 0.08);
  const ermineMat = makeMat('#f8fafc', 0.85, 0.02);
  const diamondMat = makeMat('#22d3ee', 0.16, 0.75, '#06b6d4');
  const emeraldMat = makeMat('#10b981', 0.2, 0.7, '#059669');
  const eyeWhiteMat = makeMat('#f8fafc', 0.5);
  const eyeMat = makeMat('#1e3a8a', 0.4);
  const beardMat = makeMat('#e5e7eb', 0.9);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.65, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.65, 0.26), makeMat('#1f2937', 0.78, 0.15));
  lLegMesh.position.y = -0.325;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  group.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.65, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.65, 0.26), makeMat('#1f2937', 0.78, 0.15));
  rLegMesh.position.y = -0.325;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  group.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.92, 0.42), velvetMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.46), ermineMat);
  trim.position.y = 1.52;
  const goldBelt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.45), goldMat);
  goldBelt.position.y = 0.85;
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.08), velvetMat);
  cape.position.set(0, 1.0, -0.24);
  cape.castShadow = true;
  group.add(trim, goldBelt, cape);

  [-0.44, 0.44].forEach((px) => {
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.4), goldMat);
    pauldron.position.set(px, 1.52, 0);
    pauldron.castShadow = true;
    group.add(pauldron);
  });

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 1.44, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.22), velvetMat);
  lArmMesh.position.y = -0.28;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 1.44, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.22), velvetMat);
  rArmMesh.position.y = -0.28;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);

  const scepter = new THREE.Group();
  scepter.position.set(0, -0.58, 0.18);
  scepter.rotation.x = -0.55;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), goldMat);
  shaft.position.y = 0.28;
  const orb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), diamondMat);
  orb.position.y = 0.86;
  scepter.add(shaft, orb);
  rightArm.add(scepter);
  group.add(rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.54), skinMat);
  skull.position.y = 0.28;
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), beardMat);
  beard.position.set(0, 0.06, 0.26);
  head.add(beard);

  [-0.12, 0.12].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), eyeWhiteMat);
    ew.position.set(ex, 0.32, 0.272);
    const ei = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.035), eyeMat);
    ei.position.set(ex, 0.32, 0.275);
    head.add(ew, ei);
  });

  const crownBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.6), goldMat);
  crownBase.position.y = 0.58;
  head.add(crownBase);
  [-0.22, 0, 0.22].forEach((cx, i) => {
    const spike = new THREE.Mesh(new THREE.BoxGeometry(0.12, i === 1 ? 0.22 : 0.15, 0.12), goldMat);
    spike.position.set(cx, 0.72, 0.22);
    const jewel = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.09, 0.05),
      i === 1 ? diamondMat : emeraldMat,
    );
    jewel.position.set(cx, 0.59, 0.31);
    head.add(spike, jewel);
  });
  group.add(head);

  const hpBar = attachHealthBar(group, 2.65);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#fbbf24');

  return {
    kind: 'king',
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    isKing: true,
    kingdomCrestMat: goldMat,
  };
}

/** Helper for 4-legged blocky Minecraft creatures (sheep, cow, pig, wolf) */
function makeQuadLeg(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  hoofMat?: THREE.Material,
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  leg.position.y = -h * 0.5;
  leg.castShadow = true;
  pivot.add(leg);
  if (hoofMat) {
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, h * 0.24, d + 0.01), hoofMat);
    hoof.position.y = -h + h * 0.12;
    pivot.add(hoof);
  }
  return pivot;
}

export function buildSheepMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const woolColors = ['#f5f5f4', '#e7e5e4', '#fafaf9', '#d6d3d1', '#cbd5e1'];
  const woolMat = new THREE.MeshStandardMaterial({
    color: woolColors[Math.floor(Math.random() * woolColors.length)],
    roughness: 0.96,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#d8b4a0', roughness: 0.9 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: '#786256', roughness: 0.95 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
  const eyeWMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 1.02), woolMat);
  body.position.set(0, 0.68, 0);
  body.castShadow = true;
  group.add(body);
  hitMeshes.push(body);

  const fl = makeQuadLeg(-0.22, 0.42, 0.32, 0.18, 0.42, 0.18, skinMat, hoofMat);
  const fr = makeQuadLeg(0.22, 0.42, 0.32, 0.18, 0.42, 0.18, skinMat, hoofMat);
  const bl = makeQuadLeg(-0.22, 0.42, -0.32, 0.18, 0.42, 0.18, skinMat, hoofMat);
  const br = makeQuadLeg(0.22, 0.42, -0.32, 0.18, 0.42, 0.18, skinMat, hoofMat);
  group.add(fl, fr, bl, br);

  const head = new THREE.Group();
  head.position.set(0, 0.86, 0.56);
  const woolCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.48), woolMat);
  woolCap.position.set(0, 0.04, -0.02);
  woolCap.castShadow = true;
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.2), skinMat);
  face.position.set(0, -0.02, 0.22);
  head.add(woolCap, face);
  hitMeshes.push(woolCap, face);
  [-0.11, 0.11].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.03), eyeWMat);
    ew.position.set(ex, 0.05, 0.325);
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.035), eyeMat);
    ep.position.set(ex + (ex < 0 ? 0.02 : -0.02), 0.05, 0.33);
    head.add(ew, ep);
  });
  group.add(head);

  const hpBar = attachHealthBar(group, 1.38);
  return {
    kind: 'sheep' as MobKind,
    group,
    leftLeg: fl,
    rightLeg: fr,
    leftArm: bl,
    rightArm: br,
    torso: body,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    animalLegs: [fl, fr, bl, br],
  };
}

export function buildCowMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const hideMat = new THREE.MeshStandardMaterial({ color: '#4c382c', roughness: 0.94 });
  const patchMat = new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.94 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: '#b59c90', roughness: 0.92 });
  const hornMat = new THREE.MeshStandardMaterial({ color: '#d1d5db', roughness: 0.78 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 1.24), hideMat);
  body.position.set(0, 0.82, 0);
  body.castShadow = true;
  group.add(body);
  hitMeshes.push(body);

  // Characteristic white cow patches
  const patch1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.32, 0.42), patchMat);
  patch1.position.set(0, 0.94, 0.16);
  const patch2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.34), patchMat);
  patch2.position.set(0, 0.7, -0.32);
  group.add(patch1, patch2);

  const fl = makeQuadLeg(-0.26, 0.52, 0.42, 0.22, 0.52, 0.22, hideMat);
  const fr = makeQuadLeg(0.26, 0.52, 0.42, 0.22, 0.52, 0.22, hideMat);
  const bl = makeQuadLeg(-0.26, 0.52, -0.42, 0.22, 0.52, 0.22, hideMat);
  const br = makeQuadLeg(0.26, 0.52, -0.42, 0.22, 0.52, 0.22, hideMat);
  group.add(fl, fr, bl, br);

  const head = new THREE.Group();
  head.position.set(0, 1.06, 0.7);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.42), hideMat);
  skull.castShadow = true;
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.14), snoutMat);
  snout.position.set(0, -0.14, 0.25);
  const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), hornMat);
  hornL.position.set(-0.28, 0.26, 0.02);
  const hornR = hornL.clone();
  hornR.position.x = 0.28;
  [-0.17, 0.17].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
    e.position.set(ex, 0.06, 0.22);
    head.add(e);
  });
  head.add(skull, snout, hornL, hornR);
  hitMeshes.push(skull);
  group.add(head);

  const hpBar = attachHealthBar(group, 1.62);
  return {
    kind: 'cow' as MobKind,
    group,
    leftLeg: fl,
    rightLeg: fr,
    leftArm: bl,
    rightArm: br,
    torso: body,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    animalLegs: [fl, fr, bl, br],
  };
}

export function buildPigMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#f39ca3', roughness: 0.9 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: '#e67d88', roughness: 0.9 });
  const eyeWMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.5, 0.98), pinkMat);
  body.position.set(0, 0.52, 0);
  body.castShadow = true;
  group.add(body);
  hitMeshes.push(body);

  const fl = makeQuadLeg(-0.21, 0.3, 0.32, 0.18, 0.3, 0.18, pinkMat);
  const fr = makeQuadLeg(0.21, 0.3, 0.32, 0.18, 0.3, 0.18, pinkMat);
  const bl = makeQuadLeg(-0.21, 0.3, -0.32, 0.18, 0.3, 0.18, pinkMat);
  const br = makeQuadLeg(0.21, 0.3, -0.32, 0.18, 0.3, 0.18, pinkMat);
  group.add(fl, fr, bl, br);

  const head = new THREE.Group();
  head.position.set(0, 0.64, 0.58);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), pinkMat);
  skull.castShadow = true;
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.12), snoutMat);
  snout.position.set(0, -0.08, 0.25);
  [-0.14, 0.14].forEach((ex) => {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.03), eyeWMat);
    ew.position.set(ex, 0.06, 0.225);
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.035), eyeMat);
    ep.position.set(ex + (ex < 0 ? -0.02 : 0.02), 0.06, 0.23);
    head.add(ew, ep);
  });
  head.add(skull, snout);
  hitMeshes.push(skull);
  group.add(head);

  const hpBar = attachHealthBar(group, 1.18);
  return {
    kind: 'pig' as MobKind,
    group,
    leftLeg: fl,
    rightLeg: fr,
    leftArm: bl,
    rightArm: br,
    torso: body,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    animalLegs: [fl, fr, bl, br],
  };
}

export function buildChickenMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const featherMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.92 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.85 });
  const combMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.88 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.5), featherMat);
  body.position.set(0, 0.4, 0);
  body.castShadow = true;
  group.add(body);
  hitMeshes.push(body);

  const leftLeg = makeQuadLeg(-0.1, 0.24, 0.02, 0.06, 0.24, 0.06, beakMat);
  const rightLeg = makeQuadLeg(0.1, 0.24, 0.02, 0.06, 0.24, 0.06, beakMat);
  group.add(leftLeg, rightLeg);

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.24, 0.48, 0);
  const lwMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.34), featherMat);
  lwMesh.position.y = -0.1;
  leftWing.add(lwMesh);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.24, 0.48, 0);
  const rwMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.34), featherMat);
  rwMesh.position.y = -0.1;
  rightWing.add(rwMesh);
  group.add(leftWing, rightWing);

  const head = new THREE.Group();
  head.position.set(0, 0.68, 0.22);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.26), featherMat);
  skull.castShadow = true;
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.14), beakMat);
  beak.position.set(0, -0.02, 0.18);
  const wattle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.08), combMat);
  wattle.position.set(0, -0.12, 0.16);
  [-0.08, 0.08].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), eyeMat);
    e.position.set(ex, 0.05, 0.135);
    head.add(e);
  });
  head.add(skull, beak, wattle);
  hitMeshes.push(skull);
  group.add(head);

  const hpBar = attachHealthBar(group, 1.05);
  return {
    kind: 'chicken' as MobKind,
    group,
    leftLeg,
    rightLeg,
    leftArm: leftWing,
    rightArm: rightWing,
    torso: body,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

export function buildWolfMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const furMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.92 });
  const maneMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.94 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.65 });
  const noseMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.72), furMat);
  body.position.set(0, 0.56, -0.12);
  body.castShadow = true;
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.42), maneMat);
  mane.position.set(0, 0.58, 0.3);
  mane.castShadow = true;
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.14), collarMat);
  collar.position.set(0, 0.6, 0.48);
  group.add(body, mane, collar);
  hitMeshes.push(body, mane);

  const fl = makeQuadLeg(-0.16, 0.4, 0.32, 0.14, 0.4, 0.14, furMat);
  const fr = makeQuadLeg(0.16, 0.4, 0.32, 0.14, 0.4, 0.14, furMat);
  const bl = makeQuadLeg(-0.16, 0.4, -0.34, 0.14, 0.4, 0.14, furMat);
  const br = makeQuadLeg(0.16, 0.4, -0.34, 0.14, 0.4, 0.14, furMat);
  group.add(fl, fr, bl, br);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.62, -0.48);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.48), maneMat);
  tail.position.set(0, 0.08, -0.22);
  tail.rotation.x = 0.45;
  tailPivot.add(tail);
  group.add(tailPivot);

  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.62);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.38), furMat);
  skull.castShadow = true;
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.24), furMat);
  snout.position.set(0, -0.07, 0.26);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.05), noseMat);
  nose.position.set(0, -0.02, 0.39);
  const earL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.08), maneMat);
  earL.position.set(-0.14, 0.24, 0.02);
  const earR = earL.clone();
  earR.position.x = 0.14;
  [-0.12, 0.12].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.03), eyeMat);
    e.position.set(ex, 0.05, 0.195);
    head.add(e);
  });
  head.add(skull, snout, nose, earL, earR);
  hitMeshes.push(skull);
  group.add(head);

  const hpBar = attachHealthBar(group, 1.25);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#38bdf8');
  return {
    kind: 'wolf' as MobKind,
    group,
    leftLeg: fl,
    rightLeg: fr,
    leftArm: bl,
    rightArm: br,
    torso: body,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    animalLegs: [fl, fr, bl, br],
    tailPivot,
  };
}

export function buildEndermanMobModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const obsidianMat = new THREE.MeshStandardMaterial({ color: '#111018', roughness: 0.82 });
  const eyeOuterMat = new THREE.MeshBasicMaterial({ color: '#e9d5ff' });
  const eyeInnerMat = new THREE.MeshBasicMaterial({ color: '#d946ef' });

  const leftLeg = makeQuadLeg(-0.16, 1.25, 0, 0.12, 1.25, 0.12, obsidianMat);
  const rightLeg = makeQuadLeg(0.16, 1.25, 0, 0.12, 1.25, 0.12, obsidianMat);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.24), obsidianMat);
  torso.position.set(0, 1.62, 0);
  torso.castShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const leftArm = makeQuadLeg(-0.32, 1.92, 0, 0.12, 1.38, 0.12, obsidianMat);
  const rightArm = makeQuadLeg(0.32, 1.92, 0, 0.12, 1.38, 0.12, obsidianMat);
  group.add(leftArm, rightArm);

  const head = new THREE.Group();
  head.position.set(0, 2.24, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), obsidianMat);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  [-0.13, 0.13].forEach((ex) => {
    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.03), eyeOuterMat);
    outer.position.set(ex, 0.02, 0.245);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.035), eyeInnerMat);
    pupil.position.set(ex, 0.02, 0.25);
    head.add(outer, pupil);
  });
  group.add(head);

  const hpBar = attachHealthBar(group, 2.86);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#c026d3');
  return {
    kind: 'enderman' as MobKind,
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
  };
}

/** Iconic Herobrine boss model with piercing glowing pure-white eyes and eerie dark aura */
export function buildHerobrineModel() {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const skinMat = new THREE.MeshStandardMaterial({ color: '#b88463', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2b1b12', roughness: 0.92 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#0e8795', roughness: 0.84 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#2a3478', roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#33363f', roughness: 0.9 });
  const eyeGlowMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const auraMat = new THREE.MeshBasicMaterial({
    color: '#ef4444',
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.78, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), pantsMat);
  lLegMesh.position.y = -0.39;
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.26), shoeMat);
  lShoe.position.y = -0.71;
  leftLeg.add(lLegMesh, lShoe);
  lLegMesh.castShadow = true;

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.78, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), pantsMat);
  rLegMesh.position.y = -0.39;
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.26), shoeMat);
  rShoe.position.y = -0.71;
  rightLeg.add(rLegMesh, rShoe);
  rLegMesh.castShadow = true;
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.76, 0.28), shirtMat);
  torso.position.set(0, 1.16, 0);
  torso.castShadow = true;
  group.add(torso);
  hitMeshes.push(torso);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.4, 1.48, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), shirtMat);
  lSleeve.position.y = -0.13;
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), skinMat);
  lArm.position.y = -0.48;
  lArm.castShadow = true;
  leftArm.add(lSleeve, lArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.4, 1.48, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), shirtMat);
  rSleeve.position.y = -0.13;
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.22), skinMat);
  rArm.position.y = -0.48;
  rArm.castShadow = true;
  rightArm.add(rSleeve, rArm);
  group.add(leftArm, rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.56, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), skinMat);
  skull.position.y = 0.26;
  skull.castShadow = true;
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), hairMat);
  hairTop.position.y = 0.48;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.14), hairMat);
  hairBack.position.set(0, 0.32, -0.22);
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.04), hairMat);
  beard.position.set(0, 0.08, 0.265);
  head.add(skull, hairTop, hairBack, beard);
  hitMeshes.push(skull);

  // Iconic piercing blank pure-white eyes + soft halo glow
  [-0.125, 0.125].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.04), eyeGlowMat);
    eye.position.set(ex, 0.28, 0.265);
    const halo = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.14, 0.02),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.42, depthWrite: false }),
    );
    halo.position.set(ex, 0.28, 0.28);
    head.add(eye, halo);
  });

  // Subtle eerie crimson aura ring beneath Herobrine + floating shadow shards
  const auraGroup = new THREE.Group();
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.92, 16), auraMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.08;
  auraGroup.add(auraRing);
  const shardMat = new THREE.MeshBasicMaterial({ color: '#7f1d1d', transparent: true, opacity: 0.72 });
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), shardMat);
    shard.position.set(Math.cos(ang) * 0.82, 1.15 + (i % 2) * 0.35, Math.sin(ang) * 0.82);
    auraGroup.add(shard);
  }
  group.add(head, auraGroup);

  const eyeLight = new THREE.PointLight('#ffffff', 2.4, 10, 2);
  eyeLight.position.set(0, 1.9, 0.55);
  group.add(eyeLight);

  const hpBar = attachHealthBar(group, 2.55);
  (hpBar.fill.material as THREE.MeshBasicMaterial).color.set('#ef4444');

  return {
    kind: 'herobrine' as MobKind,
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    auraGroup,
  };
}

/** Dramatic jagged vertical 3D lightning bolt descending from the sky */
export function buildLightningBoltGroup(
  x: number,
  groundY: number,
  z: number,
  skyY = 34,
): THREE.Group {
  const group = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#93c5fd',
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const segments = 9;
  const totalH = Math.max(12, skyY - groundY);
  const segH = totalH / segments;
  let curX = x;
  let curZ = z;
  for (let i = 0; i < segments; i++) {
    const t = i / segments;
    const nextX = i === segments - 1 ? x : x + (Math.random() - 0.5) * (2.8 * (1 - t * 0.45));
    const nextZ = i === segments - 1 ? z : z + (Math.random() - 0.5) * (2.8 * (1 - t * 0.45));
    const y0 = skyY - i * segH;
    const y1 = skyY - (i + 1) * segH;
    const dx = nextX - curX;
    const dy = y1 - y0;
    const dz = nextZ - curZ;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.28, len + 0.35, 0.28), coreMat);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.85, len + 0.45, 0.85), glowMat);
    const mid = new THREE.Vector3((curX + nextX) * 0.5, (y0 + y1) * 0.5, (curZ + nextZ) * 0.5);
    core.position.copy(mid);
    glow.position.copy(mid);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    core.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    glow.quaternion.copy(core.quaternion);
    group.add(glow, core);
    curX = nextX;
    curZ = nextZ;
  }

  // Ground scorch flash ring
  const flashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 2.4, 16),
    new THREE.MeshBasicMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  flashRing.rotation.x = -Math.PI / 2;
  flashRing.position.set(x, groundY + 0.14, z);
  group.add(flashRing);

  const boltLight = new THREE.PointLight('#dbeafe', 28, 36, 1.5);
  boltLight.position.set(x, groundY + 4, z);
  group.add(boltLight);

  return group;
}

/**
 * Blocky Minecraft-style Soldier (evolves across military tiers 1..4).
 * Tier 1 (2026+): helmet, tactical vest, rifle
 * Tier 2 (2055+): heavy shoulder armor, scope
 * Tier 3 (2090+): glowing cyber visor & plasma rifle
 * Tier 4 (2150):  elite missile-era backpack fins & glowing energy trim
 */
type BuiltMobParts = Omit<
  MobEntity,
  | 'id'
  | 'nameEn'
  | 'nameFa'
  | 'professionEn'
  | 'professionFa'
  | 'health'
  | 'maxHealth'
  | 'hurtFlash'
  | 'lavaDamageTimer'
  | 'homeX'
  | 'homeZ'
  | 'x'
  | 'y'
  | 'z'
  | 'vy'
  | 'yaw'
  | 'speed'
  | 'walkPhase'
  | 'targetX'
  | 'targetZ'
  | 'waitTimer'
  | 'panicTimer'
  | 'attackCooldown'
  | 'throwState'
  | 'throwTimer'
  | 'aimX'
  | 'aimY'
  | 'aimZ'
  | 'meleeSwingTimer'
>;

export function buildSoldierModel(techTier = 1): BuiltMobParts {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const energyMats: THREE.MeshStandardMaterial[] = [];

  const isHeavy = techTier >= 2;
  const isPlasma = techTier >= 3;
  const isElite = techTier >= 4;

  const kingdomCrestMat = makeMat('#10b981', 0.45, 0.25, '#059669');
  const uniformMat = makeMat(isElite ? '#1f2937' : isHeavy ? '#334155' : '#3f4f3c', 0.78, 0.12);
  const vestMat = makeMat(isHeavy ? '#1e293b' : '#4b5563', 0.55, 0.35);
  const bootMat = makeMat('#1c1917', 0.85, 0.1);
  const skinMat = makeMat('#d6a57a', 0.75, 0.04);
  const gunMetal = makeMat('#27272a', 0.35, 0.72);
  const plasmaGlow = makeMat('#38bdf8', 0.2, 0.15, '#0ea5e9');
  if (isPlasma) energyMats.push(plasmaGlow);

  const register = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    m.receiveShadow = true;
    hitMeshes.push(m);
    return m;
  };

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.72, 0);
  const lLegMesh = register(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), uniformMat));
  lLegMesh.position.y = -0.28;
  const lBoot = register(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.28), bootMat));
  lBoot.position.set(0, -0.63, 0.02);
  leftLeg.add(lLegMesh, lBoot);
  group.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.72, 0);
  const rLegMesh = register(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), uniformMat));
  rLegMesh.position.y = -0.28;
  const rBoot = register(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.28), bootMat));
  rBoot.position.set(0, -0.63, 0.02);
  rightLeg.add(rLegMesh, rBoot);
  group.add(rightLeg);

  // Torso + tactical vest + kingdom shoulder stripe
  const torso = register(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.32), uniformMat));
  torso.position.y = 1.08;
  const vest = register(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.38), vestMat));
  vest.position.y = 1.1;
  const crestBadge = register(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.06), kingdomCrestMat));
  crestBadge.position.set(0, 1.22, 0.2);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.4), bootMat);
  belt.position.y = 0.79;
  group.add(torso, vest, crestBadge, belt);

  // Backpack (tier 4 gets sleek missile-era twin fins)
  const pack = register(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.16), vestMat));
  pack.position.set(0, 1.14, -0.24);
  group.add(pack);
  if (isElite) {
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.06), plasmaGlow);
    core.position.set(0, 1.16, -0.33);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.14), kingdomCrestMat);
    finL.position.set(-0.22, 1.38, -0.26);
    const finR = finL.clone();
    finR.position.x = 0.22;
    group.add(core, finL, finR);
  }

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.39, 1.36, 0);
  const lArmMesh = register(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), uniformMat));
  lArmMesh.position.y = -0.26;
  leftArm.add(lArmMesh);
  if (isHeavy) {
    const lPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), kingdomCrestMat);
    lPad.position.y = 0.02;
    leftArm.add(lPad);
  }
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.39, 1.36, 0);
  const rArmMesh = register(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.22), uniformMat));
  rArmMesh.position.y = -0.26;
  rightArm.add(rArmMesh);
  if (isHeavy) {
    const rPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), kingdomCrestMat);
    rPad.position.y = 0.02;
    rightArm.add(rPad);
  }

  // Rifle (held forward on right arm; upgrades to glowing plasma rifle in tier 3+)
  const rifle = new THREE.Group();
  rifle.position.set(-0.04, -0.34, 0.26);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.24), gunMetal);
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.36), vestMat);
  receiver.position.z = 0.22;
  const barrel = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.06, isHeavy ? 0.56 : 0.44),
    isPlasma ? plasmaGlow : gunMetal,
  );
  barrel.position.set(0, 0.02, isHeavy ? 0.56 : 0.5);
  rifle.add(stock, receiver, barrel);
  if (isHeavy) {
    const scope = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.18), isPlasma ? plasmaGlow : kingdomCrestMat);
    scope.position.set(0, 0.11, 0.22);
    rifle.add(scope);
  }
  rightArm.add(rifle);
  rightArm.rotation.x = -0.55;
  group.add(rightArm);

  // Head + Kingdom Helmet + Visor
  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  const skull = register(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), skinMat));
  skull.position.y = 0.24;
  const helmet = register(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.54), kingdomCrestMat));
  helmet.position.y = 0.4;
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.14), vestMat);
  brim.position.set(0, 0.32, 0.26);
  head.add(skull, helmet, brim);

  if (isPlasma) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.06), plasmaGlow);
    visor.position.set(0, 0.24, 0.24);
    head.add(visor);
  } else {
    const eyeMat = makeMat('#0f172a', 0.4, 0.1);
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.03), eyeMat);
    lEye.position.set(-0.11, 0.24, 0.24);
    const rEye = lEye.clone();
    rEye.position.x = 0.11;
    head.add(lEye, rEye);
  }
  group.add(head);

  const hpBar = attachHealthBar(group, 2.38);

  return {
    kind: 'soldier',
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    kingdomCrestMat,
    energyMats,
    techTier,
  };
}

/**
 * Blocky Minecraft-style Battle Tank (evolves across military tiers 1..4).
 * Tier 1 (2026+): armored treads, rotating turret, single cannon
 * Tier 2 (2055+): heavy reactive side skirts + twin cannon barrels
 * Tier 3 (2090+): glowing plasma hover strips & plasma rail cannon
 * Tier 4 (2150):  turret-mounted missile pod launcher
 */
export function buildTankModel(techTier = 1): BuiltMobParts {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const energyMats: THREE.MeshStandardMaterial[] = [];
  const wheelMeshes: THREE.Object3D[] = [];

  const isHeavy = techTier >= 2;
  const isPlasma = techTier >= 3;
  const isMissile = techTier >= 4;

  const kingdomCrestMat = makeMat('#10b981', 0.42, 0.35, '#059669');
  const armorDark = makeMat('#27272a', 0.65, 0.42);
  const treadMat = makeMat('#18181b', 0.9, 0.08);
  const barrelMat = makeMat(isPlasma ? '#38bdf8' : '#3f3f46', isPlasma ? 0.2 : 0.35, 0.72, isPlasma ? '#0ea5e9' : undefined);
  const glowTrim = makeMat('#38bdf8', 0.2, 0.15, '#0ea5e9');
  if (isPlasma) energyMats.push(glowTrim);

  const register = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    m.receiveShadow = true;
    hitMeshes.push(m);
    return m;
  };

  // Left & Right armored tracks
  [-0.95, 0.95].forEach((sideX) => {
    const track = register(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 2.75), treadMat));
    track.position.set(sideX, 0.3, 0);
    group.add(track);

    // Blocky road wheels
    [-0.95, -0.32, 0.32, 0.95].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.3), armorDark);
      wheel.position.set(sideX, 0.24, wz);
      wheelMeshes.push(wheel);
      group.add(wheel);
    });

    if (isHeavy) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 2.45), kingdomCrestMat);
      skirt.position.set(sideX + (sideX < 0 ? -0.24 : 0.24), 0.54, 0);
      group.add(skirt);
    }
    if (isPlasma) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 2.2), glowTrim);
      strip.position.set(sideX + (sideX < 0 ? -0.25 : 0.25), 0.18, 0);
      group.add(strip);
    }
  });

  // Main hull body
  const hull = register(new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.62, 2.55), kingdomCrestMat));
  hull.position.set(0, 0.62, 0);
  const glacis = register(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.38, 0.65), armorDark));
  glacis.position.set(0, 0.52, 1.32);
  glacis.rotation.x = 0.28;
  // Front headlights
  const lampMat = makeMat('#fef08a', 0.2, 0.1, '#facc15');
  [-0.56, 0.56].forEach((lx) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), lampMat);
    lamp.position.set(lx, 0.72, 1.29);
    group.add(lamp);
  });
  group.add(hull, glacis);

  // Rotating Turret + Cannon group
  const turret = new THREE.Group();
  turret.position.set(0, 1.15, -0.05);
  const turretBox = register(new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.56, 1.48), kingdomCrestMat));
  turretBox.position.y = 0.12;
  const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.54), armorDark);
  cupola.position.set(0.18, 0.46, -0.15);
  const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.85, 0.05), armorDark);
  antenna.position.set(-0.46, 0.76, -0.58);
  turret.add(turretBox, cupola, antenna);

  const cannon = new THREE.Group();
  cannon.position.set(0, 0.14, 0.7);
  if (isHeavy) {
    // Twin cannon barrels on tier 2+
    [-0.18, 0.18].forEach((bx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.85), barrelMat);
      b.position.set(bx, 0, 0.92);
      const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.22), isPlasma ? glowTrim : armorDark);
      muzzle.position.set(bx, 0, 1.82);
      cannon.add(b, muzzle);
    });
  } else {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 1.78), barrelMat);
    b.position.set(0, 0, 0.88);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.24), armorDark);
    muzzle.position.set(0, 0, 1.76);
    cannon.add(b, muzzle);
  }
  turret.add(cannon);

  // Tier 4 Missile Pod rack mounted on turret side
  if (isMissile) {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.78), armorDark);
    pod.position.set(-0.82, 0.26, -0.1);
    const warheadMat = makeMat('#ef4444', 0.25, 0.2, '#b91c1c');
    [-0.1, 0.1].forEach((ox) => {
      [-0.08, 0.08].forEach((oy) => {
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.14), warheadMat);
        tip.position.set(-0.82 + ox, 0.26 + oy, 0.32);
        turret.add(tip);
      });
    });
    turret.add(pod);
  }

  group.add(turret);

  // Dummy limb pivots so generic mob loop remains safe
  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  const head = new THREE.Group();
  head.position.set(0, 1.4, 0);
  group.add(leftLeg, rightLeg, leftArm, rightArm, head);

  const hpBar = attachHealthBar(group, 2.38);

  return {
    kind: 'tank',
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso: hull,
    head,
    heldBomb: null,
    hpBarBg: hpBar.bg,
    hpBarFill: hpBar.fill,
    hitMeshes,
    kingdomCrestMat,
    turret,
    cannon,
    energyMats,
    techTier,
    wheelMeshes,
  };
}

/** Fast tracer bullet or glowing plasma bolt fired by Soldiers */
export function buildBulletModel(isPlasma = false): THREE.Group {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(isPlasma ? 0.12 : 0.09, isPlasma ? 0.12 : 0.09, isPlasma ? 0.56 : 0.38),
    makeMat(isPlasma ? '#38bdf8' : '#fde047', 0.15, 0.1, isPlasma ? '#0ea5e9' : '#f59e0b'),
  );
  group.add(mesh);
  return group;
}

/** Heavy explosive artillery shell fired by Tanks */
export function buildTankShellModel(): THREE.Group {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.52),
    makeMat('#f97316', 0.25, 0.35, '#ea580c'),
  );
  const tip = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.18),
    makeMat('#fef08a', 0.2, 0.1, '#facc15'),
  );
  tip.position.z = 0.28;
  group.add(shell, tip);
  return group;
}

/** Heavy hazard-striped Nuclear Bomb (placeable on ground OR dropped from military aircraft) */
export function buildNuclearBombModel(): {
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const shellMat = makeMat('#facc15', 0.32, 0.55);
  const darkMat = makeMat('#1f2937', 0.5, 0.6);
  const coreMat = makeMat('#4ade80', 0.15, 0.1, '#22c55e');

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.08, 0.76), shellMat);
  body.position.y = 0.58;
  body.castShadow = true;
  const bandTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 0.82), darkMat);
  bandTop.position.y = 0.88;
  const bandBot = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 0.82), darkMat);
  bandBot.position.y = 0.28;
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.28), coreMat);
  core.position.y = 0.58;
  const coreZ = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.84), coreMat);
  coreZ.position.y = 0.58;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.56), darkMat);
  cap.position.y = 1.18;
  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), makeMat('#ef4444', 0.1, 0.1, '#dc2626'));
  beacon.position.y = 1.36;

  // Stabilizer tail fins
  [
    [-0.42, 0],
    [0.42, 0],
    [0, -0.42],
    [0, 0.42],
  ].forEach(([fx, fz]) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(fx !== 0 ? 0.12 : 0.34, 0.36, fz !== 0 ? 0.12 : 0.34), darkMat);
    fin.position.set(fx, 0.22, fz);
    group.add(fin);
  });

  group.add(body, bandTop, bandBot, core, coreZ, cap, beacon);
  return { group, coreMat };
}

/** Armed Military Bomber Jet with faction livery, swept wings, canopy, bomb pylons & twin afterburners */
export function buildMilitaryJetModel(kingdom: KingdomId): {
  group: THREE.Group;
  afterburnerMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const isEm = kingdom === 'emerald';
  const hullMat = makeMat(isEm ? '#334155' : '#cbd5e1', 0.32, 0.65);
  const accentMat = makeMat(isEm ? '#10b981' : '#2563eb', 0.28, 0.45, isEm ? '#065f46' : '#1e3a8a');
  const darkMat = makeMat('#0f172a', 0.4, 0.7);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.3,
    transparent: true,
    opacity: 0.78,
  });
  const afterburnerMat = makeMat('#f97316', 0.1, 0.1, '#fb923c');

  // Sleek fuselage (+Z forward)
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.76, 4.6), hullMat);
  fuselage.position.set(0, 0.7, 0);
  fuselage.castShadow = true;
  group.add(fuselage);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.52, 1.3), accentMat);
  nose.position.set(0, 0.65, 2.8);
  nose.castShadow = true;
  group.add(nose);

  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.7), darkMat);
  noseTip.position.set(0, 0.6, 3.65);
  group.add(noseTip);

  // Cockpit canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.48, 1.45), canopyMat);
  canopy.position.set(0, 1.24, 1.15);
  group.add(canopy);

  // Swept delta wings
  const innerWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.0), hullMat);
  innerWing.position.set(0, 0.65, -0.35);
  innerWing.castShadow = true;
  const outerWing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 1.2), accentMat);
  outerWing.position.set(0, 0.62, -0.85);
  outerWing.castShadow = true;
  group.add(innerWing, outerWing);

  // Under-wing munitions pylons (visible bombs!)
  [-1.9, 1.9].forEach((px) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.55), darkMat);
    pylon.position.set(px, 0.42, -0.5);
    const bomb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 1.05), makeMat('#facc15', 0.3, 0.5));
    bomb.position.set(px, 0.2, -0.5);
    group.add(pylon, bomb);
  });

  // Twin canted tail fins
  [-0.56, 0.56].forEach((tx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 1.05), accentMat);
    fin.position.set(tx, 1.32, -1.9);
    fin.rotation.z = tx < 0 ? 0.22 : -0.22;
    fin.castShadow = true;
    group.add(fin);
  });

  // Twin jet engines + glowing afterburners
  [-0.42, 0.42].forEach((ex) => {
    const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.55), darkMat);
    exhaust.position.set(ex, 0.68, -2.45);
    const flame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.65), afterburnerMat);
    flame.position.set(ex, 0.68, -2.95);
    group.add(exhaust, flame);
  });

  return { group, afterburnerMat };
}

/** Camera-Equipped Anti-Aircraft Defense Tower with rotating optical camera lens, radar dish, twin flak barrels & red target laser */
export function buildAaTowerModel(kingdom: KingdomId): {
  group: THREE.Group;
  turretPivot: THREE.Object3D;
  barrelPivot: THREE.Object3D;
  cameraLensMat: THREE.MeshStandardMaterial;
  radarDish: THREE.Object3D;
  laserBeam: THREE.Mesh;
} {
  const group = new THREE.Group();
  const isEm = kingdom === 'emerald';
  const concreteMat = makeMat('#64748b', 0.85, 0.12);
  const darkSteelMat = makeMat('#1e293b', 0.42, 0.72);
  const trimMat = makeMat(isEm ? '#10b981' : '#3b82f6', 0.35, 0.35, isEm ? '#047857' : '#1d4ed8');
  const whiteMat = makeMat('#e2e8f0', 0.45, 0.2);
  const cameraLensMat = makeMat('#22d3ee', 0.08, 0.15, '#06b6d4');

  // Reinforced concrete foundation base flush at y=0
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 2.6), concreteMat);
  base.position.y = 0.3;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.26, 2.3), trimMat);
  trimBand.position.y = 0.73;
  group.add(trimBand);

  // Armored tower shaft
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.9, 1.35), concreteMat);
  shaft.position.y = 2.3;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Corner steel reinforcement struts
  [
    [-0.68, -0.68],
    [0.68, -0.68],
    [-0.68, 0.68],
    [0.68, 0.68],
  ].forEach(([sx, sz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 0.22), darkSteelMat);
    post.position.set(sx, 2.35, sz);
    group.add(post);
  });

  // Upper turret platform collar
  const collar = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.38, 1.95), darkSteelMat);
  collar.position.y = 3.92;
  collar.castShadow = true;
  group.add(collar);

  // Rotating turret head (rotates yaw toward detected enemy aircraft)
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 4.12, 0);
  group.add(turretPivot);

  const turretBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 1.45), whiteMat);
  turretBody.position.set(0, 0.44, -0.05);
  turretBody.castShadow = true;
  turretPivot.add(turretBody);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 1.5), trimMat);
  stripe.position.set(0, 0.44, -0.05);
  turretPivot.add(stripe);

  // Prominent surveillance/targeting CAMERA head mounted on top-front (+Z forward)
  const cameraHousing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.66, 0.96), darkSteelMat);
  cameraHousing.position.set(0, 1.12, 0.28);
  cameraHousing.castShadow = true;
  turretPivot.add(cameraHousing);

  const cameraHood = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.34), whiteMat);
  cameraHood.position.set(0, 1.46, 0.72);
  turretPivot.add(cameraHood);

  const lensRing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.16), concreteMat);
  lensRing.position.set(0, 1.12, 0.8);
  turretPivot.add(lensRing);

  const lensEye = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.14), cameraLensMat);
  lensEye.position.set(0, 1.12, 0.87);
  turretPivot.add(lensEye);

  // Spinning mini radar dish on rear of turret
  const radarDish = new THREE.Group();
  radarDish.position.set(0, 1.58, -0.45);
  const dishMast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 0.14), darkSteelMat);
  const dishPlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.12), whiteMat);
  dishPlate.position.y = 0.24;
  radarDish.add(dishMast, dishPlate);
  turretPivot.add(radarDish);

  // Twin AA flak/SAM barrels that pitch up toward aircraft
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.52, 0.42);
  turretPivot.add(barrelPivot);
  [-0.58, 0.58].forEach((bx) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.85), darkSteelMat);
    pod.position.set(bx, 0, 0.25);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.35), concreteMat);
    tube.position.set(bx, 0, 0.95);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.18), trimMat);
    muzzle.position.set(bx, 0, 1.62);
    barrelPivot.add(pod, tube, muzzle);
  });

  // Targeting lock-on laser beam (unit length along +Z, scaled to target distance when locked!)
  const laserGeo = new THREE.BoxGeometry(0.08, 0.08, 1);
  laserGeo.translate(0, 0, 0.5);
  const laserMat = new THREE.MeshBasicMaterial({
    color: '#ef4444',
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const laserBeam = new THREE.Mesh(laserGeo, laserMat);
  laserBeam.position.set(0, 1.12, 0.9);
  laserBeam.visible = false;
  turretPivot.add(laserBeam);

  return { group, turretPivot, barrelPivot, cameraLensMat, radarDish, laserBeam };
}

/** Glowing anti-aircraft flak tracer projectile */
export function buildFlakTracerModel(): THREE.Group {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.95),
    makeMat('#fef08a', 0.1, 0.1, '#f97316'),
  );
  group.add(core);
  return group;
}

