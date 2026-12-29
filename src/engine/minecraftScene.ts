import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AirDefenseEvent,
  BLOCK_CATALOG,
  BLOCK_MAP,
  BlockId,
  CameraViewMode,
  CreatureCounts,
  DEFAULT_COUNTRY_DESIGNS,
  DayNightTelemetry,
  DimensionId,
  DuplicatorConfig,
  EyeOfEnderTelemetry,
  FLAMMABLE_BLOCKS,
  FlightTelemetry,
  HARD_MAX_BLOCKS,
  HeldToolId,
  HiddenStructureInfo,
  HorrorState,
  HoverInfo,
  InteractionMode,
  KingdomCounts,
  KingdomId,
  KingdomRelation,
  LastOperationSummary,
  NuclearTargetPreset,
  POPULATION_TICK_SECONDS,
  PlayerTelemetry,
  TOOL_STATS,
  TerritoryBordersSnapshot,
  TerritoryOwner,
  TimePhase,
  VILLAGER_JOBS,
  VillagerBroadcastOrder,
  VillagerJobId,
  VillagerSnapshot,
  VoxelCoord,
  WORLD_YEAR_MAX,
  WarTelemetry,
  WarVictoryEvent,
  WorldPresetId,
  WorldRegionLandmark,
  clampConfig,
  getCountryDisplayName,
  getMilitaryTierForYear,
  getMilitaryTierMeta,
  isNuclearUnlocked,
  parseVoxelKey,
  voxelKey,
} from '../types/duplicator';
import { soundEngine } from './audio';
import { planDuplication } from './duplicator';
import {
  AaTowerEntity,
  AirplaneEntity,
  AtomicTntEntity,
  CropPlotEntity,
  FlakTracerEntity,
  LightningBoltEffect,
  LivestockEntity,
  MilitaryJetEntity,
  MissileEntity,
  MobEntity,
  MobKind,
  MushroomCloudEffect,
  PlayerModelParts,
  KINGDOM_COLORS,
  ProjectileEntity,
  RAIDER_PROFILES,
  SAPPHIRE_VILLAGER_PROFILES,
  ShockwaveEffect,
  VILLAGER_JOB_META,
  VILLAGER_PROFILES,
  applyKingdomVisual,
  applyVillagerJobVisual,
  buildAaTowerModel,
  buildAirplaneModel,
  buildAnimalModel,
  buildAnvilStation,
  buildArrowModel,
  buildAtomicTntModel,
  buildBombModel,
  buildBoulderModel,
  buildBulletModel,
  buildButcherStall,
  buildChickenMobModel,
  buildCowMobModel,
  buildCreeperModel,
  buildCropClump,
  buildEndermanMobModel,
  buildEvilTribeModel,
  buildFireGroup,
  buildFishingProps,
  buildFlakTracerModel,
  buildGrayRaiderModel,
  buildHerobrineModel,
  buildIronGolemModel,
  buildKingModel,
  buildKingdomBannerGroup,
  buildLightningBoltGroup,
  buildLowFenceGroup,
  buildMilitaryJetModel,
  buildMissileModel,
  buildMushroomCloudGroup,
  buildNuclearBombModel,
  buildPigMobModel,
  buildPlayerModel,
  buildSheepMobModel,
  buildSiteMarkerGroup,
  buildSkeletonModel,
  buildSoldierModel,
  buildSpiderModel,
  buildStonePebbleModel,
  buildTankModel,
  buildTankShellModel,
  buildToolModel,
  buildVillagerModel,
  buildWolfMobModel,
  buildZombieModel,
  updateCropVisual,
} from './entities';
import { createBlockMaterials, createGrassSkirtTexture } from './textures';
import { KingdomTerritory, VillageHouseAnchor, WorkplaceAnchor, generateWorldPreset } from './worldPresets';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _color = new THREE.Color();
const _lookTarget = new THREE.Vector3();

const MAX_INSTANCES_PER_BLOCK = 18000;
const DEFAULT_CAM_POS = new THREE.Vector3(0, 48, 92);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.5, 0);

interface PopAnim {
  key: string;
  blockId: BlockId;
  x: number;
  y: number;
  z: number;
  delay: number;
  elapsed: number;
  duration: number;
}

interface DustParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

interface UndoEntry {
  kind: 'add' | 'remove';
  items: Array<{ key: string; blockId: BlockId }>;
}

interface FluidNode {
  x: number;
  y: number;
  z: number;
  type: 'water' | 'lava';
  depth: number;
}

interface ActiveFire {
  key: string;
  x: number;
  y: number;
  z: number;
  group: THREE.Group;
  age: number;
  burnDuration: number;
  spreadTimer: number;
  smokeTimer: number;
  onFlammable: boolean;
}

const MAX_ACTIVE_FIRES = 85;
const DAY_CYCLE_SECONDS = 96; // Full realistic day+night cycle (~1m 36s)

export interface SceneCallbacks {
  onHoverChange: (info: HoverInfo | null) => void;
  onOperationComplete: (summary: LastOperationSummary) => void;
  onBlocked: (reasonCode: 'no_space' | 'bedrock') => void;
  onShiftActivate: (clickedBlock: BlockId | null) => void;
  onUndoDepthChange: (depth: number) => void;
  onBlockCountChange: (count: number) => void;
  onEntityCountChange: (
    villagers: number,
    golems: number,
    raiders: number,
    zombies: number,
    skeletons: number,
    creepers: number,
    spiders: number,
  ) => void;
  onTntArmed: () => void;
  onTntDetonated: (removed: number) => void;
  onMobSpawned: (kind: MobKind) => void;
  onRaidLaunched: (raiderCount: number) => void;
  onRaiderDefeated: () => void;
  onBombExploded: (blocksRemoved: number) => void;
  onCreeperExploded?: (blocksRemoved: number) => void;
  onFireCountChange: (count: number) => void;
  onFireIgnited: (flammable: boolean) => void;
  onFireExtinguished: () => void;
  onTimeChange: (telemetry: DayNightTelemetry) => void;
  onNightfall: () => void;
  onVillagerSelect: (snapshot: VillagerSnapshot) => void;
  onVillagerHurt: (snapshot: VillagerSnapshot) => void;
  onVillagerDied: (snapshot: VillagerSnapshot) => void;
  onMissileLaunched: (kind: 'water' | 'lava' | 'nuclear') => void;
  onMissileImpact: (kind: 'water' | 'lava' | 'nuclear', blocksCreated: number) => void;
  onFlightChange: (telemetry: FlightTelemetry) => void;
  onPlayerTelemetry: (telemetry: PlayerTelemetry) => void;
  onPlayerMineDrop: (blockId: BlockId) => void;
  onPlayerMobKill: (kind: MobKind) => void;
  onPlayerDied: () => void;
  onKingdomRelationChange: (relation: KingdomRelation) => void;
  onKingdomCountsChange: (counts: KingdomCounts) => void;
  onWarVictory?: (event: WarVictoryEvent) => void;
  onWarTelemetry?: (telemetry: WarTelemetry) => void;
  onNuclearLocked?: () => void;
  onConfigSync?: (config: DuplicatorConfig) => void;
  onBordersChange?: (snapshot: TerritoryBordersSnapshot) => void;
  onEvilTribeWave?: (count: number) => void;
  onCreatureCountsChange?: (counts: CreatureCounts) => void;
  onHorrorChange?: (state: HorrorState) => void;
  onLightningStrike?: () => void;
  onHerobrineSummoned?: () => void;
  onHerobrineDefeated?: () => void;
  onStructureDiscovered?: (structure: HiddenStructureInfo) => void;
  onEyeTelemetry?: (telemetry: EyeOfEnderTelemetry) => void;
  onDimensionChange?: (dimension: DimensionId) => void;
  onGameRestarted?: () => void;
  onAirDefenseEvent?: (event: AirDefenseEvent) => void;
  onPickBlock: (blockId: BlockId) => void;
  onContextLost: (lost: boolean) => void;
}

interface InstanceMeta {
  key: string;
  x: number;
  y: number;
  z: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class MinecraftSceneController {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private blockGeo: THREE.BoxGeometry;
  private blockMaterials: Record<BlockId, THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[]>;
  private texturesToDispose: THREE.Texture[] = [];
  private instancedMeshes = new Map<BlockId, THREE.InstancedMesh>();
  private instanceMeta = new Map<BlockId, InstanceMeta[]>();
  private keyToIndex = new Map<string, { blockId: BlockId; index: number }>();

  private voxels = new Map<string, BlockId>();
  private houseAnchors: VillageHouseAnchor[] = [];
  private kingdoms: Record<KingdomId, KingdomTerritory> | null = null;
  private kingdomRelation: KingdomRelation = 'peace';
  private borderGroup = new THREE.Group();
  private territoryOverlayGroup = new THREE.Group();
  private worldBorderGroup = new THREE.Group();
  private worldBorderMat: THREE.MeshBasicMaterial | null = null;
  private worldBorderTex: THREE.CanvasTexture | null = null;
  private dimension: DimensionId = 'overworld';
  private landmarks: WorldRegionLandmark[] = [];
  private hiddenStructures: HiddenStructureInfo[] = [];
  private eyeOrbs: Array<{
    group: THREE.Group;
    startX: number;
    startY: number;
    startZ: number;
    targetX: number;
    targetY: number;
    targetZ: number;
    elapsed: number;
    duration: number;
    structureId: string;
  }> = [];
  private showBorders = false;
  private evilTerritoryShare = 0;
  private borderLineMesh: THREE.Mesh | null = null;
  private borderLineX = 0;
  private currentPreset: WorldPresetId = 'meadow';
  private workplaces: Record<VillagerJobId, WorkplaceAnchor> | null = null;
  private workplaceGroup = new THREE.Group();
  private crops: CropPlotEntity[] = [];
  private livestock: LivestockEntity[] = [];
  private anvilIngotMat: THREE.MeshStandardMaterial | null = null;
  private butcherMeatMeshes: THREE.Mesh[] = [];
  private fishingBobber: THREE.Group | null = null;
  private fishingLine: THREE.Line | null = null;
  private fishingDipTimer = 0;
  private builderBlueprint: Array<{ x: number; y: number; z: number; blockId: BlockId }> = [];
  private worldHalfSize = 32;
  private undoStack: UndoEntry[] = [];
  private popAnims = new Map<string, PopAnim>();

  // Flowing water & lava queue
  private fluidQueue: FluidNode[] = [];
  private fluidTimer = 0;
  private lavaEmberTimer = 0;

  private selectOutline: THREE.LineSegments;
  private faceHighlight: THREE.Mesh;
  private previewMesh: THREE.InstancedMesh;
  private previewCount = 0;

  private particleMesh: THREE.InstancedMesh;
  private particles: DustParticle[] = [];
  private readonly maxParticles = 220;

  // Entities
  private cloudsGroup: THREE.Group;
  private cloudMat!: THREE.MeshBasicMaterial;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private skyDomeMat!: THREE.MeshBasicMaterial;
  private sunOrb!: THREE.Mesh;
  private moonOrb!: THREE.Mesh;
  private starField!: THREE.Points;

  private dayTime = 0.22; // Start bright mid-morning
  private dayCyclePaused = false;
  private lastTimePhase: TimePhase = 'day';
  private timeEmitTimer = 0;
  private nightSpawnTimer = 0;
  private sunBurnTimer = 0;

  private activeFires = new Map<string, ActiveFire>();
  private fireLavaCheckTimer = 0;

  private mobs: MobEntity[] = [];
  private castleThrone = { x: -25, z: -18 };
  private kingEntityId: number | null = null;
  private activeBroadcastOrder: { order: VillagerBroadcastOrder; timer: number } | null = null;
  private activeTnts: AtomicTntEntity[] = [];
  private missiles: MissileEntity[] = [];
  private mushroomClouds: MushroomCloudEffect[] = [];
  private warShareEmerald = 50;
  private warTelemetryTimer = 0;
  private warOverlayTimer = 0;
  private warMomentumPhase = 0;
  private emeraldPopulation = 20;
  private sapphirePopulation = 20;
  private emeraldLastPopGain = 0;
  private sapphireLastPopGain = 0;
  private populationTimer = POPULATION_TICK_SECONDS;
  private autoWarMissileTimer = 10;
  private autoWarJetTimer = 14;
  private aaTowers: AaTowerEntity[] = [];
  private militaryJets: MilitaryJetEntity[] = [];
  private flakTracers: FlakTracerEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private shockwaves: ShockwaveEffect[] = [];
  private lightningBolts: LightningBoltEffect[] = [];
  private horrorMode = false;
  private lightningFlash = 0;
  private horrorStormTimer = 5.5;
  private horrorDroneTimer = 7.0;
  private lastHerobrineCount = 0;
  private savedDayTimeBeforeHerobrine: number | null = null;
  private airplane: AirplaneEntity;
  private cameraMode: CameraViewMode = 'orbit';
  private playerParts: PlayerModelParts;
  private fpHandGroup: THREE.Group;
  private fpItemSlot: THREE.Group;
  private fpArmMesh: THREE.Mesh;
  private pointerLocked = false;
  private fpDragActive = false;
  private lastSpaceTapTime = 0;
  private lastWTapTime = 0;
  private playerTelemetryTimer = 0;
  private player = {
    x: 0,
    y: 0.5,
    z: 6,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: Math.PI, // face toward village center (-Z)
    pitch: -0.06,
    onGround: true,
    sprinting: false,
    flying: false,
    health: 20,
    maxHealth: 20,
    hunger: 20,
    maxHunger: 20,
    xp: 0,
    level: 1,
    dead: false,
    heldTool: 'wood_pickaxe' as HeldToolId,
    hurtCooldown: 0,
    bobPhase: 0,
    swingTimer: 0,
    stepTimer: 0,
    hungerTimer: 0,
    regenTimer: 0,
    lavaTimer: 0,
  };
  private nextEntityId = 1;
  private shakeIntensity = 0;
  private flightTelemetryTimer = 0;
  private raidCoordinatorTimer = 0;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0, button: 0, shift: false };
  private isPointerDown = false;
  private lastRaycastTime = 0;
  private keys = new Set<string>();

  private currentHit: {
    blockId: BlockId;
    coord: VoxelCoord;
    normal: [number, number, number];
    placeCoord: VoxelCoord;
  } | null = null;

  private static readonly ELIMINATED_STORAGE_KEY = 'block-duplicator-eliminated-v1';
  private eliminatedKingdoms = new Set<KingdomId>();

  private config: DuplicatorConfig;
  private mode: InteractionMode = 'duplicate';
  private shiftHeld = false;

  private resettingCamera = false;
  private camGoalPos = new THREE.Vector3();
  private camGoalTarget = new THREE.Vector3();

  private frameId = 0;
  private lastTime = performance.now();
  private disposed = false;

  private resizeObserver: ResizeObserver;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onContextMenuBound: (e: MouseEvent) => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onPointerLeaveBound: () => void;
  private onPointerLockChangeBound: () => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  constructor(
    container: HTMLElement,
    initialConfig: DuplicatorConfig,
    initialPreset: WorldPresetId,
    callbacks: SceneCallbacks,
  ) {
    this.container = container;
    this.loadEliminatedKingdoms();
    if (initialConfig.countries.emerald.annexed) this.eliminatedKingdoms.add('emerald');
    if (initialConfig.countries.sapphire.annexed) this.eliminatedKingdoms.add('sapphire');
    if (this.eliminatedKingdoms.size > 0) this.persistEliminatedKingdoms();
    this.config = this.lockEliminatedCountries(initialConfig);
    this.worldHalfSize = this.config.worldHalfSize;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#9fd3f7');
    this.scene.fog = new THREE.Fog('#b9dcf5', 90, 290);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 650);
    this.camera.position.copy(DEFAULT_CAM_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 210;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    this.controls.addEventListener('start', () => {
      this.resettingCamera = false;
    });
    this.controls.update();

    const hemi = new THREE.HemisphereLight('#c4e5ff', '#6c5a44', 0.92);
    hemi.position.set(0, 45, 0);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff2d6', 2.05);
    sun.position.set(28, 42, 22);
    sun.castShadow = !this.isSoftwareGl;
    if (sun.castShadow) {
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      const d = 68;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.camera.near = 4;
      sun.shadow.camera.far = 210;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.025;
    }
    this.sunLight = sun;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight('#a8d4ff', 0.55);
    rim.position.set(-24, 18, -26);
    this.rimLight = rim;
    this.scene.add(rim);

    // Sky dome gradient (tinted smoothly by day/night cycle)
    const skyGeo = new THREE.SphereGeometry(190, 24, 16);
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 8;
    skyCanvas.height = 128;
    const sctx = skyCanvas.getContext('2d')!;
    const grad = sctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, '#7ab4f5');
    grad.addColorStop(0.45, '#b8dbfc');
    grad.addColorStop(0.56, '#f0f7ff');
    grad.addColorStop(1.0, '#f0f7ff');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 8, 128);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    this.texturesToDispose.push(skyTex);
    this.skyDomeMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyDomeMat));

    // Blocky Sun & Moon orbiting opposite each other
    this.sunOrb = new THREE.Mesh(
      new THREE.BoxGeometry(9, 9, 9),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false }),
    );
    this.scene.add(this.sunOrb);

    this.moonOrb = new THREE.Mesh(
      new THREE.BoxGeometry(7, 7, 7),
      new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false }),
    );
    this.scene.add(this.moonOrb);

    // Night sky star field
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.15 + Math.random() * 0.85);
      const r = 155;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPositions[i * 3 + 1] = Math.cos(phi) * r;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }),
    );
    this.scene.add(this.starField);

    // Vast grass horizon skirt
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const skirtTex = createGrassSkirtTexture(maxAniso);
    this.texturesToDispose.push(skirtTex);
    const skirtGeo = new THREE.PlaneGeometry(900, 900);
    skirtGeo.rotateX(-Math.PI / 2);
    const skirtMesh = new THREE.Mesh(
      skirtGeo,
      new THREE.MeshStandardMaterial({ map: skirtTex, roughness: 0.96, metalness: 0.0 }),
    );
    skirtMesh.position.y = -0.52;
    skirtMesh.receiveShadow = !this.isSoftwareGl;
    this.scene.add(skirtMesh);

    this.cloudsGroup = this.buildClouds();
    this.scene.add(this.cloudsGroup);

    // Build flyable Airplane
    const builtPlane = buildAirplaneModel();
    this.airplane = {
      ...builtPlane,
      x: 0,
      y: 0.5,
      z: 9,
      yaw: Math.PI * 0.5,
      pitch: 0,
      roll: 0,
      speed: 0,
      flying: false,
      faction: 'emerald',
      hp: 100,
      maxHp: 100,
      underFireTimer: 0,
    };
    this.airplane.group.position.set(this.airplane.x, this.airplane.y, this.airplane.z);
    this.airplane.group.rotation.y = this.airplane.yaw;
    this.scene.add(this.airplane.group);

    // Build articulated Steve-style voxel player model (shown in Third-Person view)
    this.playerParts = buildPlayerModel();
    this.playerParts.group.visible = false;
    this.scene.add(this.playerParts.group);

    // Build First-Person held hand/tool viewmodel attached to camera
    this.fpHandGroup = new THREE.Group();
    this.fpHandGroup.position.set(0.46, -0.38, -0.68);
    this.fpHandGroup.visible = false;
    const fpArmMat = new THREE.MeshStandardMaterial({ color: '#c9956b', roughness: 0.9, metalness: 0.0 });
    this.fpArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.18), fpArmMat);
    this.fpArmMesh.position.set(0.08, -0.1, 0.04);
    this.fpArmMesh.rotation.set(0.45, -0.3, 0.25);
    this.fpHandGroup.add(this.fpArmMesh);

    this.fpItemSlot = new THREE.Group();
    this.fpItemSlot.position.set(-0.04, 0.04, -0.08);
    this.fpItemSlot.rotation.set(0.12, -0.5, -0.12);
    this.fpHandGroup.add(this.fpItemSlot);
    this.camera.add(this.fpHandGroup);
    this.scene.add(this.camera);
    this.rebuildHeldToolVisuals();

    this.blockGeo = new THREE.BoxGeometry(1, 1, 1);
    const bundle = createBlockMaterials(maxAniso);
    this.blockMaterials = bundle.materials;
    this.texturesToDispose.push(...bundle.textures);

    for (const def of BLOCK_CATALOG) {
      const mat = this.blockMaterials[def.id];
      const mesh = new THREE.InstancedMesh(this.blockGeo, mat, MAX_INSTANCES_PER_BLOCK);
      mesh.count = 0;
      mesh.castShadow = !this.isSoftwareGl && !def.transparent;
      mesh.receiveShadow = !this.isSoftwareGl;
      mesh.frustumCulled = false;
      mesh.userData.blockId = def.id;
      this.scene.add(mesh);
      this.instancedMeshes.set(def.id, mesh);
      this.instanceMeta.set(def.id, []);
    }

    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.018, 1.018, 1.018));
    this.selectOutline = new THREE.LineSegments(
      edgeGeo,
      new THREE.LineBasicMaterial({ color: 0x111512, transparent: true, opacity: 0.88 }),
    );
    this.selectOutline.visible = false;
    this.scene.add(this.selectOutline);

    this.faceHighlight = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.96),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    this.faceHighlight.visible = false;
    this.scene.add(this.faceHighlight);

    this.previewMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.94, 0.94, 0.94),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false }),
      HARD_MAX_BLOCKS,
    );
    this.previewMesh.count = 0;
    this.previewMesh.frustumCulled = false;
    this.previewMesh.renderOrder = 5;
    this.scene.add(this.previewMesh);

    this.particleMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.0 }),
      this.maxParticles,
    );
    this.particleMesh.count = 0;
    this.particleMesh.frustumCulled = false;
    this.scene.add(this.particleMesh);

    this.loadPreset(initialPreset);
    this.applyDayNightVisuals(0);
    this.emitTimeTelemetry(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onContextMenuBound = (e: MouseEvent) => e.preventDefault();
    this.onPointerLeaveBound = () => {
      this.currentHit = null;
      this.selectOutline.visible = false;
      this.faceHighlight.visible = false;
      this.previewMesh.count = 0;
      this.previewCount = 0;
      this.callbacks.onHoverChange(null);
    };
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onPointerLockChangeBound = () => {
      this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
      this.emitPlayerTelemetry(true);
    };
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost(true);
    };
    this.onContextRestoredBound = () => {
      this.callbacks.onContextLost(false);
    };

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.onPointerMoveBound);
    dom.addEventListener('pointerdown', this.onPointerDownBound);
    dom.addEventListener('pointerup', this.onPointerUpBound);
    dom.addEventListener('pointerleave', this.onPointerLeaveBound);
    dom.addEventListener('contextmenu', this.onContextMenuBound);
    dom.addEventListener('webglcontextlost', this.onContextLostBound);
    dom.addEventListener('webglcontextrestored', this.onContextRestoredBound);
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastTime = performance.now();
    this.tick();
  }

  private buildClouds(): THREE.Group {
    const group = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, fog: true });
    this.cloudMat = cloudMat;
    const parts: Array<[number, number, number, number, number]> = [
      [-28, 25, -24, 12, 5],
      [-22, 25, -20, 6, 4],
      [10, 27, -32, 16, 6],
      [28, 24, -10, 11, 5],
      [-10, 28, 18, 13, 5],
      [22, 26, 24, 10, 4],
    ];
    for (const [x, y, z, w, d] of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, d), cloudMat);
      m.position.set(x, y, z);
      group.add(m);
    }
    return group;
  }

  private loadEliminatedKingdoms(): void {
    try {
      const raw = window.localStorage.getItem(MinecraftSceneController.ELIMINATED_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item === 'emerald' || item === 'sapphire') {
            this.eliminatedKingdoms.add(item);
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private persistEliminatedKingdoms(): void {
    try {
      window.localStorage.setItem(
        MinecraftSceneController.ELIMINATED_STORAGE_KEY,
        JSON.stringify(Array.from(this.eliminatedKingdoms)),
      );
    } catch {
      // ignore storage errors
    }
  }

  private isKingdomEliminated(kid: KingdomId): boolean {
    return this.eliminatedKingdoms.has(kid) || Boolean(this.config.countries[kid].annexed);
  }

  private lockEliminatedCountries(cfg: DuplicatorConfig): DuplicatorConfig {
    const emDead = this.eliminatedKingdoms.has('emerald') || Boolean(cfg.countries.emerald.annexed);
    const saDead = this.eliminatedKingdoms.has('sapphire') || Boolean(cfg.countries.sapphire.annexed);
    if (!emDead && !saDead) return clampConfig(cfg);
    if (emDead) this.eliminatedKingdoms.add('emerald');
    if (saDead) this.eliminatedKingdoms.add('sapphire');
    return clampConfig({
      ...cfg,
      countries: {
        emerald: {
          ...cfg.countries.emerald,
          annexed: emDead,
          territoryShare: emDead ? 0 : saDead ? 100 : cfg.countries.emerald.territoryShare,
          wins: emDead ? 0 : cfg.countries.emerald.wins,
          level: emDead ? 1 : cfg.countries.emerald.level,
        },
        sapphire: {
          ...cfg.countries.sapphire,
          annexed: saDead,
          territoryShare: saDead ? 0 : emDead ? 100 : cfg.countries.sapphire.territoryShare,
          wins: saDead ? 0 : cfg.countries.sapphire.wins,
          level: saDead ? 1 : cfg.countries.sapphire.level,
        },
      },
    });
  }

  public updateConfig(next: DuplicatorConfig): void {
    const scaleChanged = this.config.worldScaleBlocks !== next.worldScaleBlocks;
    this.config = this.lockEliminatedCountries(next);
    this.refreshPreview();
    if (scaleChanged) {
      this.callbacks.onBordersChange?.(this.getBordersSnapshot());
    }
  }

  public setMode(mode: InteractionMode): void {
    this.mode = mode;
    this.refreshPreview();
  }

  public setShiftHeld(held: boolean): void {
    this.shiftHeld = held;
    this.updateOutlineColor();
  }

  public getCameraMode(): CameraViewMode {
    return this.cameraMode;
  }

  public setCameraMode(mode: CameraViewMode): void {
    if (this.cameraMode === mode) return;
    this.cameraMode = mode;
    if (mode === 'orbit') {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
      this.controls.enabled = !this.airplane.flying;
      this.playerParts.group.visible = false;
      this.fpHandGroup.visible = false;
      this.camera.fov = 48;
      this.camera.updateProjectionMatrix();
      this.resetCamera();
    } else {
      this.controls.enabled = false;
      this.resettingCamera = false;
      // Place player cleanly on village ground if switching from orbit
      this.player.y = Math.max(this.player.y, this.groundHeightAt(Math.round(this.player.x), Math.round(this.player.z)));
      this.playerParts.group.visible = mode === 'third_person';
      this.fpHandGroup.visible = mode === 'first_person';
      this.camera.fov = 70;
      this.camera.updateProjectionMatrix();
      this.pointer.set(0, 0);
      this.currentHit = this.raycastWorld();
    }
    this.emitPlayerTelemetry(true);
  }

  public cycleCameraPerspective(): CameraViewMode {
    const next: CameraViewMode =
      this.cameraMode === 'orbit'
        ? 'first_person'
        : this.cameraMode === 'first_person'
          ? 'third_person'
          : 'orbit';
    this.setCameraMode(next);
    return next;
  }

  public setHeldTool(toolId: HeldToolId): void {
    this.player.heldTool = toolId;
    this.rebuildHeldToolVisuals();
    this.emitPlayerTelemetry(true);
  }

  public togglePlayerFlight(): void {
    if (this.cameraMode === 'orbit') return;
    this.player.flying = !this.player.flying;
    if (this.player.flying) this.player.vy = 0;
    this.emitPlayerTelemetry(true);
  }

  public respawnPlayer(): void {
    this.player.dead = false;
    this.player.health = this.player.maxHealth;
    this.player.hunger = this.player.maxHunger;
    this.player.x = 0;
    this.player.z = 5;
    this.player.y = Math.max(0.5, this.groundHeightAt(0, 5));
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.vz = 0;
    this.player.yaw = Math.PI;
    this.player.pitch = -0.05;
    this.emitPlayerTelemetry(true);
  }

  public feedPlayer(hungerGain: number, healthGain = 2): void {
    this.player.hunger = Math.min(this.player.maxHunger, this.player.hunger + hungerGain);
    this.player.health = Math.min(this.player.maxHealth, this.player.health + healthGain);
    soundEngine.playEat();
    this.emitPlayerTelemetry(true);
  }

  public damagePlayer(amount: number): void {
    if (this.player.dead || this.cameraMode === 'orbit' || this.player.flying || this.player.hurtCooldown > 0) return;
    this.player.health = Math.max(0, this.player.health - amount);
    this.player.hurtCooldown = 0.65;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.55);
    soundEngine.playHurt();
    if (this.player.health <= 0) {
      this.player.dead = true;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
      this.callbacks.onPlayerDied();
    }
    this.emitPlayerTelemetry(true);
  }

  public grantPlayerXp(amount: number): void {
    this.player.xp += amount;
    const needed = 10 + this.player.level * 5;
    if (this.player.xp >= needed) {
      this.player.xp -= needed;
      this.player.level += 1;
      soundEngine.playLevelUp();
    }
    this.emitPlayerTelemetry(true);
  }

  private rebuildHeldToolVisuals(): void {
    const clearSlot = (slot: THREE.Group) => {
      while (slot.children.length > 0) {
        const ch = slot.children[0];
        slot.remove(ch);
      }
    };
    clearSlot(this.playerParts.toolSlot);
    clearSlot(this.fpItemSlot);
    const stats = TOOL_STATS[this.player.heldTool];
    if (stats.kind === 'hand') {
      this.fpArmMesh.visible = true;
      return;
    }
    this.fpArmMesh.visible = stats.kind !== 'torch';
    const thirdTool = buildToolModel(stats.kind, stats.color);
    thirdTool.scale.setScalar(0.85);
    this.playerParts.toolSlot.add(thirdTool);

    const fpTool = buildToolModel(stats.kind, stats.color);
    fpTool.scale.setScalar(0.75);
    this.fpItemSlot.add(fpTool);
  }

  private emitPlayerTelemetry(force = false): void {
    if (!force && this.playerTelemetryTimer < 0.14) return;
    this.playerTelemetryTimer = 0;
    this.callbacks.onPlayerTelemetry({
      cameraMode: this.cameraMode,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      hunger: this.player.hunger,
      maxHunger: this.player.maxHunger,
      xp: this.player.xp,
      level: this.player.level,
      flying: this.player.flying,
      sprinting: this.player.sprinting,
      pointerLocked: this.pointerLocked,
      dead: this.player.dead,
      heldTool: this.player.heldTool,
      x: this.player.x,
      y: this.player.y,
      z: this.player.z,
    });
  }

  public toggleFlight(force?: boolean): void {
    const next = force !== undefined ? force : !this.airplane.flying;
    if (this.airplane.flying === next) return;
    this.airplane.flying = next;
    this.controls.enabled = !next;
    if (next) {
      if (this.isKingdomEliminated(this.airplane.faction)) {
        const other: KingdomId = this.airplane.faction === 'emerald' ? 'sapphire' : 'emerald';
        if (!this.isKingdomEliminated(other)) this.airplane.faction = other;
      }
      if (this.airplane.hp <= 0) this.airplane.hp = this.airplane.maxHp;
      this.airplane.underFireTimer = 0;
      soundEngine.playPlaneBoard();
      this.airplane.y = Math.max(this.groundHeightAt(this.airplane.x, this.airplane.z) + 0.05, this.airplane.y);
      this.airplane.speed = 6.5;
      this.previewMesh.count = 0;
      this.selectOutline.visible = false;
      this.faceHighlight.visible = false;
    } else {
      // Gently land plane back on ground level below it
      this.airplane.speed = 0;
      this.airplane.pitch = 0;
      this.airplane.roll = 0;
      this.airplane.underFireTimer = 0;
      this.airplane.y = Math.max(0.5, this.groundHeightAt(this.airplane.x, this.airplane.z));
      this.airplane.group.position.set(this.airplane.x, this.airplane.y, this.airplane.z);
      this.airplane.group.rotation.set(0, this.airplane.yaw, 0);
      this.controls.target.set(this.airplane.x, this.airplane.y + 1, this.airplane.z);
      this.controls.update();
    }
    this.callbacks.onFlightChange({
      active: next,
      speed: Math.round(this.airplane.speed * 10) / 10,
      altitude: Math.max(0, Math.round((this.airplane.y - 0.5) * 10) / 10),
      faction: this.airplane.faction,
      hp: Math.round(this.airplane.hp),
      maxHp: this.airplane.maxHp,
      underFire: this.airplane.underFireTimer > 0,
    });
  }

  public getKingdomRelation(): KingdomRelation {
    return this.kingdomRelation;
  }

  public setKingdomRelation(relation: KingdomRelation): void {
    if (relation === 'war' && this.eliminatedKingdoms.size > 0) {
      this.kingdomRelation = 'peace';
      this.callbacks.onKingdomRelationChange('peace');
      this.emitWarTelemetry(true);
      return;
    }
    const changed = this.kingdomRelation !== relation;
    this.kingdomRelation = relation;
    this.updateBorderVisualColor();

    if (relation === 'peace') {
      // Immediately halt all fighting between the two kingdoms and send everyone home!
      for (const m of this.mobs) {
        if (m.kind !== 'villager' && m.kind !== 'iron_golem' && m.kind !== 'soldier' && m.kind !== 'tank') continue;
        m.throwState = 'idle';
        m.throwTimer = 0;
        m.attackCooldown = Math.max(m.attackCooldown, 0.5);
        m.panicTimer = 0;
        if (m.heldBomb) m.heldBomb.visible = false;
        const terr = this.kingdoms?.[m.kingdom ?? 'emerald'];
        if (terr) {
          m.targetX = THREE.MathUtils.clamp(m.homeX, terr.minX + 1, terr.maxX - 1);
          m.targetZ = THREE.MathUtils.clamp(m.homeZ, terr.minZ + 1, terr.maxZ - 1);
        }
        if (m.kind === 'villager') {
          m.activity = m.kingdom === 'emerald' ? 'going_to_work' : 'wandering';
        }
      }
      // Clear active kingdom-vs-kingdom projectiles in mid-air for instant ceasefire
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        if (
          (p.kind === 'golem_boulder' ||
            p.kind === 'villager_stone' ||
            p.kind === 'bullet' ||
            p.kind === 'plasma_bolt' ||
            p.kind === 'tank_shell') &&
          p.ownerKingdom
        ) {
          const nearMonster = this.mobs.some(
            (m) => (m.kind === 'gray_raider' || m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'evil_tribe') &&
              Math.hypot(m.x - p.targetX, m.z - p.targetZ) < 4.5,
          );
          if (!nearMonster) {
            this.scene.remove(p.group);
            if (p.targetRing) {
              this.scene.remove(p.targetRing);
              p.targetRing.geometry.dispose();
              (p.targetRing.material as THREE.Material).dispose();
            }
            this.projectiles.splice(i, 1);
          }
        }
      }
      if (changed) soundEngine.playClick(true);
    } else if (changed) {
      this.warShareEmerald = this.config.countries.emerald.territoryShare;
      this.warTelemetryTimer = 0;
      this.warOverlayTimer = 0;
      this.warMomentumPhase = Math.random() * Math.PI * 2;
      this.autoWarMissileTimer = 8.5;
      soundEngine.playTntFuse(true);
      // In 2026+, both countries automatically mobilize Soldiers & Tanks scaled by territory size
      if (this.config.worldYear >= 2026) {
        this.deployWarMilitary();
      }
    }
    this.callbacks.onKingdomRelationChange(relation);
    this.emitWarTelemetry(true);
  }

  private clearTerritoryOverlay(): void {
    this.scene.remove(this.territoryOverlayGroup);
    this.territoryOverlayGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else (obj.material as THREE.Material).dispose();
      } else if (obj instanceof THREE.Sprite) {
        obj.material.map?.dispose();
        obj.material.dispose();
      }
    });
    this.territoryOverlayGroup = new THREE.Group();
  }

  private makeTerritoryLabelSprite(
    title: string,
    subtitle: string,
    bgHex: string,
    borderHex: string,
  ): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(8, 8, 496, 144);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 144);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 58);
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '600 30px monospace';
      ctx.fillText(subtitle, 256, 112);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(16, 5, 1);
    return sprite;
  }

  public getBordersSnapshot(): TerritoryBordersSnapshot {
    const hs = this.worldHalfSize;
    const worldWidth = hs * 2 + 1;
    const minZ = -hs + 1;
    const maxZ = hs - 1;
    const depth = maxZ - minZ;

    const evilCount = this.mobs.filter((m) => m.kind === 'evil_tribe').length;
    const evilActive = this.evilTerritoryShare > 0 || evilCount > 0;
    const evilShare = Math.max(0, Math.min(40, this.evilTerritoryShare));
    const evilHalfW = evilActive ? Math.max(5, Math.round((evilShare / 100) * hs)) : 0;
    const evilMinX = this.borderLineX - evilHalfW;
    const evilMaxX = this.borderLineX + evilHalfW;
    const evilW = evilActive ? evilMaxX - evilMinX : 0;
    const evilD = evilActive ? Math.min(depth, Math.max(14, Math.round(depth * 0.42))) : 0;
    const evilMinZ = -Math.floor(evilD / 2);
    const evilMaxZ = Math.floor(evilD / 2);

    const emDestroyed = this.isKingdomEliminated('emerald');
    const saDestroyed = this.isKingdomEliminated('sapphire');

    const emMinX = emDestroyed ? -hs + 1 : -hs + 1;
    const emMaxX = emDestroyed ? -hs + 1 : saDestroyed ? hs - 1 : Math.max(emMinX + 4, this.borderLineX);
    const saMinX = saDestroyed ? hs - 1 : emDestroyed ? -hs + 1 : Math.min(hs - 5, this.borderLineX);
    const saMaxX = hs - 1;

    const emShareCfg = emDestroyed
      ? 0
      : saDestroyed
        ? 100
        : this.kingdomRelation === 'war'
          ? Math.round(Math.max(0, Math.min(100, this.warShareEmerald)))
          : this.config.countries.emerald.territoryShare;
    const saShareCfg = saDestroyed ? 0 : emDestroyed ? 100 : 100 - emShareCfg;
    const dominantWinner: KingdomId | null = saDestroyed
      ? 'emerald'
      : emDestroyed
        ? 'sapphire'
        : emShareCfg >= 75
          ? 'emerald'
          : saShareCfg >= 75
            ? 'sapphire'
            : null;

    const emFlag: TerritoryOwner =
      evilShare >= 30 && !emDestroyed ? 'evil_tribe' : dominantWinner ?? 'emerald';
    const saFlag: TerritoryOwner =
      evilShare >= 30 && !saDestroyed ? 'evil_tribe' : dominantWinner ?? 'sapphire';

    const emW = emDestroyed ? 0 : Math.max(1, emMaxX - emMinX);
    const saW = saDestroyed ? 0 : Math.max(1, saMaxX - saMinX);

    return {
      visible: this.showBorders,
      worldHalfSize: hs,
      worldWidth,
      worldScaleBlocks: this.config.worldScaleBlocks,
      landmarks: this.landmarks.map((l) => ({ ...l })),
      structures: this.hiddenStructures.map((s) => ({ ...s })),
      dimension: this.dimension,
      borderLineX: this.borderLineX,
      emerald: {
        minX: emMinX,
        maxX: emMaxX,
        minZ,
        maxZ,
        width: emW,
        depth: emDestroyed ? 0 : depth,
        area: emDestroyed ? 0 : emW * depth,
        share: emShareCfg,
        level: emDestroyed ? 1 : this.config.countries.emerald.level,
        wins: emDestroyed ? 0 : this.config.countries.emerald.wins,
        flagOwner: emFlag,
        destroyed: emDestroyed,
      },
      sapphire: {
        minX: saMinX,
        maxX: saMaxX,
        minZ,
        maxZ,
        width: saW,
        depth: saDestroyed ? 0 : depth,
        area: saDestroyed ? 0 : saW * depth,
        share: saShareCfg,
        level: saDestroyed ? 1 : this.config.countries.sapphire.level,
        wins: saDestroyed ? 0 : this.config.countries.sapphire.wins,
        flagOwner: saFlag,
        destroyed: saDestroyed,
      },
      evil: {
        active: evilActive,
        count: evilCount,
        share: evilShare,
        minX: evilMinX,
        maxX: evilMaxX,
        minZ: evilMinZ,
        maxZ: evilMaxZ,
        width: evilW,
        depth: evilD,
        area: evilW * evilD,
      },
    };
  }

  public setShowBorders(show: boolean): void {
    this.showBorders = show;
    this.rebuildTerritoryOverlay();
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
  }

  public toggleShowBorders(): boolean {
    this.setShowBorders(!this.showBorders);
    return this.showBorders;
  }

  private addBorderBoxVisual(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    fillHex: number,
    lineHex: number,
    title: string,
    subtitle: string,
    labelBg: string,
    labelBorder: string,
    fillOpacity = 0.16,
    yLevel = 0.56,
  ): void {
    const w = Math.max(1, maxX - minX);
    const d = Math.max(1, maxZ - minZ);
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;

    // Translucent ground territory shade
    const fill = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        color: fillHex,
        transparent: true,
        opacity: fillOpacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    fill.rotation.x = -Math.PI * 0.5;
    fill.position.set(cx, yLevel, cz);
    this.territoryOverlayGroup.add(fill);

    // Distinct glowing perimeter border walls (4 edges)
    const edgeMat = new THREE.MeshBasicMaterial({
      color: lineHex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const edgeH = 1.6;
    const edgeT = 0.45;
    const north = new THREE.Mesh(new THREE.BoxGeometry(w, edgeH, edgeT), edgeMat);
    north.position.set(cx, yLevel + edgeH * 0.5, minZ);
    const south = new THREE.Mesh(new THREE.BoxGeometry(w, edgeH, edgeT), edgeMat.clone());
    south.position.set(cx, yLevel + edgeH * 0.5, maxZ);
    const west = new THREE.Mesh(new THREE.BoxGeometry(edgeT, edgeH, d), edgeMat.clone());
    west.position.set(minX, yLevel + edgeH * 0.5, cz);
    const east = new THREE.Mesh(new THREE.BoxGeometry(edgeT, edgeH, d), edgeMat.clone());
    east.position.set(maxX, yLevel + edgeH * 0.5, cz);
    this.territoryOverlayGroup.add(north, south, west, east);

    // Tall corner border beacon pillars
    const pillarMat = new THREE.MeshBasicMaterial({
      color: lineHex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const pillarH = 10;
    [
      [minX, minZ],
      [maxX, minZ],
      [minX, maxZ],
      [maxX, maxZ],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.65, pillarH, 0.65), pillarMat.clone());
      p.position.set(px, yLevel + pillarH * 0.5, pz);
      this.territoryOverlayGroup.add(p);
    });

    // Floating 3D territory info sign
    const sprite = this.makeTerritoryLabelSprite(title, subtitle, labelBg, labelBorder);
    sprite.position.set(cx, 15.5, cz);
    this.territoryOverlayGroup.add(sprite);
  }

  private rebuildTerritoryOverlay(): void {
    this.clearTerritoryOverlay();
    if (!this.showBorders) return;
    const snap = this.getBordersSnapshot();
    const emName = getCountryDisplayName('emerald', this.config.countries.emerald.generation ?? 1, 'en').toUpperCase();
    const saName = getCountryDisplayName('sapphire', this.config.countries.sapphire.generation ?? 1, 'en').toUpperCase();
    if (!snap.emerald.destroyed) {
      this.addBorderBoxVisual(
        snap.emerald.minX,
        snap.emerald.maxX,
        snap.emerald.minZ,
        snap.emerald.maxZ,
        0x10b981,
        0x34d399,
        `${emName}  ${snap.emerald.share}%`,
        `${snap.emerald.width}×${snap.emerald.depth} (${snap.emerald.area})`,
        'rgba(6, 46, 30, 0.88)',
        '#34d399',
        0.16,
        0.56,
      );
    }
    if (!snap.sapphire.destroyed) {
      this.addBorderBoxVisual(
        snap.sapphire.minX,
        snap.sapphire.maxX,
        snap.sapphire.minZ,
        snap.sapphire.maxZ,
        0x3b82f6,
        0x60a5fa,
        `${saName}  ${snap.sapphire.share}%`,
        `${snap.sapphire.width}×${snap.sapphire.depth} (${snap.sapphire.area})`,
        'rgba(15, 30, 62, 0.88)',
        '#60a5fa',
        0.16,
        0.57,
      );
    }
    if (snap.evil.active) {
      this.addBorderBoxVisual(
        snap.evil.minX,
        snap.evil.maxX,
        snap.evil.minZ,
        snap.evil.maxZ,
        0xdc2626,
        0xef4444,
        `EVIL TRIBE  ${snap.evil.share}%`,
        `${snap.evil.width}×${snap.evil.depth} (${snap.evil.count})`,
        'rgba(60, 12, 16, 0.9)',
        '#ef4444',
        0.24,
        0.64,
      );
    }
    this.scene.add(this.territoryOverlayGroup);
  }

  private clearKingdomBorders(): void {
    this.scene.remove(this.borderGroup);
    this.borderGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else (obj.material as THREE.Material).dispose();
      }
    });
    this.borderGroup = new THREE.Group();
    this.borderLineMesh = null;
  }

  private getFlagPalette(owner: TerritoryOwner): { primary: string; trim: string } {
    if (owner === 'evil_tribe') return { primary: '#991b1b', trim: '#ef4444' };
    return { primary: KINGDOM_COLORS[owner].primary, trim: KINGDOM_COLORS[owner].banner };
  }

  private rebuildKingdomBorders(): void {
    this.clearKingdomBorders();
    if (!this.kingdoms) return;

    const emDestroyed = this.isKingdomEliminated('emerald');
    const saDestroyed = this.isKingdomEliminated('sapphire');
    const emeraldShare = this.config.countries.emerald.territoryShare;
    const sapphireShare = this.config.countries.sapphire.territoryShare;
    const winner: KingdomId | null = saDestroyed
      ? 'emerald'
      : emDestroyed
        ? 'sapphire'
        : emeraldShare >= 75
          ? 'emerald'
          : sapphireShare >= 75
            ? 'sapphire'
            : null;

    (['emerald', 'sapphire'] as const).forEach((kid) => {
      const destroyed = kid === 'emerald' ? emDestroyed : saDestroyed;
      const owner: TerritoryOwner = winner ?? kid;
      const col = this.getFlagPalette(owner);
      const isCaptured = destroyed || (winner !== null && winner !== kid);
      if (!destroyed) {
        for (const spot of this.kingdoms![kid].bannerSpots) {
          const banner = buildKingdomBannerGroup(col.primary, col.trim, isCaptured ? 1.75 : 1.05);
          const by = Math.max(0.5, this.groundHeightAt(spot.x, spot.z));
          banner.position.set(spot.x, by, spot.z);
          this.borderGroup.add(banner);
        }
      }
      // When a country is captured or permanently destroyed, raise the victor's GIANT conquest flagpole over the ruined site!
      if (isCaptured && winner && winner !== kid) {
        const terr = this.kingdoms![kid];
        const winCol = this.getFlagPalette(winner);
        const victoryPole = buildKingdomBannerGroup(winCol.primary, winCol.trim, 2.35);
        const cx = terr.castleAnchor?.x ?? terr.centerX;
        const cz = (terr.castleAnchor?.z ?? terr.centerZ) + 2;
        const vy = Math.max(0.5, this.groundHeightAt(cx, cz));
        victoryPole.position.set(cx, vy, cz);
        this.borderGroup.add(victoryPole);
      }
    });

    // If Evil Tribe has occupied land, raise crimson Evil Tribe war banners in the disputed center!
    if (this.evilTerritoryShare >= 10) {
      const evilPal = this.getFlagPalette('evil_tribe');
      [
        { x: this.borderLineX - 3, z: -2 },
        { x: this.borderLineX + 3, z: 2 },
      ].forEach((spot) => {
        const b = buildKingdomBannerGroup(evilPal.primary, evilPal.trim, 1.55);
        const by = Math.max(0.5, this.groundHeightAt(spot.x, spot.z));
        b.position.set(spot.x, by, spot.z);
        this.borderGroup.add(b);
      });
    }

    // Subtle glowing frontier divider strip showing shifted border, Peace/War, or dominant Conqueror
    const len = Math.max(18, Math.min(this.worldHalfSize * 1.65, 86));
    const stripColor =
      this.kingdomRelation === 'war'
        ? 0xef4444
        : emeraldShare >= 75
          ? 0x10b981
          : sapphireShare >= 75
            ? 0x3b82f6
            : 0x38bdf8;
    const lineMat = new THREE.MeshBasicMaterial({
      color: stripColor,
      transparent: true,
      opacity: this.kingdomRelation === 'war' ? 0.62 : 0.4,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, len), lineMat);
    strip.position.set(this.borderLineX, 0.56, 0);
    this.borderGroup.add(strip);
    this.borderLineMesh = strip;

    this.scene.add(this.borderGroup);
    if (this.showBorders) {
      this.rebuildTerritoryOverlay();
    }
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
  }

  private updateBorderVisualColor(): void {
    if (!this.borderLineMesh) return;
    const mat = this.borderLineMesh.material as THREE.MeshBasicMaterial;
    if (this.kingdomRelation === 'war') {
      mat.color.setHex(0xef4444);
      mat.opacity = 0.65;
    } else {
      const emeraldShare = this.config.countries.emerald.territoryShare;
      const sapphireShare = this.config.countries.sapphire.territoryShare;
      mat.color.setHex(emeraldShare >= 75 ? 0x10b981 : sapphireShare >= 75 ? 0x3b82f6 : 0x38bdf8);
      mat.opacity = 0.4;
    }
  }

  private computeKingdomPower(kid: KingdomId): number {
    if (this.isKingdomEliminated(kid)) return 0;
    const cfg = this.config.countries[kid];
    const tier = getMilitaryTierForYear(this.config.worldYear);
    let villagers = 0;
    let golems = 0;
    let soldiers = 0;
    let tanks = 0;
    let kings = 0;
    for (const m of this.mobs) {
      const mKid = m.kingdom ?? 'emerald';
      if (mKid !== kid) continue;
      if (m.kind === 'villager') villagers++;
      else if (m.kind === 'iron_golem') golems++;
      else if (m.kind === 'soldier') soldiers++;
      else if (m.kind === 'tank') tanks++;
      else if (m.kind === 'king') kings++;
    }
    const aaCount = this.aaTowers.filter((t) => t.kingdom === kid).length;
    const shareBonus = (kid === 'emerald' ? this.warShareEmerald : 100 - this.warShareEmerald) * 0.16;
    const pop = kid === 'emerald' ? this.emeraldPopulation : this.sapphirePopulation;
    return Math.round(
      villagers * 2.2 +
        golems * 8.0 +
        soldiers * (4.5 + tier * 1.4) +
        tanks * (13.0 + tier * 3.5) +
        aaCount * 6.5 +
        kings * 6.0 +
        cfg.level * 5.0 +
        cfg.wins * 3.5 +
        pop * 0.14 +
        shareBonus,
    );
  }

  private isCountryLosing(kid: KingdomId): boolean {
    if (this.kingdomRelation !== 'war') return false;
    const myShare = kid === 'emerald' ? this.warShareEmerald : 100 - this.warShareEmerald;
    const myPower = this.computeKingdomPower(kid);
    const otherPower = this.computeKingdomPower(kid === 'emerald' ? 'sapphire' : 'emerald');
    return myShare < 46 || myPower < otherPower * 0.9;
  }

  public getWarTelemetry(): WarTelemetry {
    const emDestroyed = this.isKingdomEliminated('emerald');
    const saDestroyed = this.isKingdomEliminated('sapphire');
    const emShare = emDestroyed
      ? 0
      : saDestroyed
        ? 100
        : this.kingdomRelation === 'war'
          ? Math.round(Math.max(0, Math.min(100, this.warShareEmerald)))
          : this.config.countries.emerald.territoryShare;
    const saShare = saDestroyed ? 0 : emDestroyed ? 100 : 100 - emShare;
    const emPower = emDestroyed ? 0 : this.computeKingdomPower('emerald');
    const saPower = saDestroyed ? 0 : this.computeKingdomPower('sapphire');
    const emGen = this.config.countries.emerald.generation ?? 1;
    const saGen = this.config.countries.sapphire.generation ?? 1;
    let emeraldSoldiers = 0;
    let emeraldTanks = 0;
    let sapphireSoldiers = 0;
    let sapphireTanks = 0;
    for (const m of this.mobs) {
      const k = m.kingdom ?? 'emerald';
      if (m.kind === 'soldier') {
        if (k === 'sapphire') sapphireSoldiers++;
        else emeraldSoldiers++;
      } else if (m.kind === 'tank') {
        if (k === 'sapphire') sapphireTanks++;
        else emeraldTanks++;
      }
    }
    return {
      relation: this.kingdomRelation,
      emeraldShare: emShare,
      sapphireShare: saShare,
      emeraldPower: emPower,
      sapphirePower: saPower,
      nuclearUnlocked: isNuclearUnlocked(this.config),
      nuclearBlastRadius: this.config.nuclearBlastRadius,
      emeraldNameEn: getCountryDisplayName('emerald', emGen, 'en'),
      emeraldNameFa: getCountryDisplayName('emerald', emGen, 'fa'),
      sapphireNameEn: getCountryDisplayName('sapphire', saGen, 'en'),
      sapphireNameFa: getCountryDisplayName('sapphire', saGen, 'fa'),
      worldYear: this.config.worldYear,
      militaryTier: getMilitaryTierForYear(this.config.worldYear),
      emeraldPopulation: emDestroyed ? 0 : this.emeraldPopulation,
      sapphirePopulation: saDestroyed ? 0 : this.sapphirePopulation,
      emeraldLastPopGain: emDestroyed ? 0 : this.emeraldLastPopGain,
      sapphireLastPopGain: saDestroyed ? 0 : this.sapphireLastPopGain,
      emeraldLosing: emDestroyed ? false : this.isCountryLosing('emerald'),
      sapphireLosing: saDestroyed ? false : this.isCountryLosing('sapphire'),
      emeraldDestroyed: emDestroyed,
      sapphireDestroyed: saDestroyed,
      populationCountdown: Math.max(0, Math.ceil(this.populationTimer)),
      emeraldSoldiers: emDestroyed ? 0 : emeraldSoldiers,
      emeraldTanks: emDestroyed ? 0 : emeraldTanks,
      sapphireSoldiers: saDestroyed ? 0 : sapphireSoldiers,
      sapphireTanks: saDestroyed ? 0 : sapphireTanks,
    };
  }

  private emitWarTelemetry(force = false): void {
    if (!force && this.warTelemetryTimer < 0.25) return;
    this.warTelemetryTimer = 0;
    this.callbacks.onWarTelemetry?.(this.getWarTelemetry());
  }

  private updateDynamicWar(dt: number): void {
    this.warTelemetryTimer += dt;
    if (this.eliminatedKingdoms.size > 0) {
      if (this.kingdomRelation === 'war') {
        this.kingdomRelation = 'peace';
        this.callbacks.onKingdomRelationChange('peace');
      }
      this.emitWarTelemetry(false);
      return;
    }
    if (this.kingdomRelation !== 'war') {
      this.emitWarTelemetry(false);
      return;
    }

    this.warMomentumPhase += dt * 0.7;
    const emPower = this.computeKingdomPower('emerald');
    const saPower = this.computeKingdomPower('sapphire');
    const totalPower = Math.max(10, emPower + saPower);
    const powerDiff = (emPower - saPower) / totalPower;

    // Slight live battle swing so evenly matched armies still tug the border back and forth dynamically
    const tide = Math.sin(this.warMomentumPhase) * 0.14;
    const drift = powerDiff + tide;
    // Scale speed so a decisive battle resolves cleanly in ~18-30 seconds with visible shifting border
    const deltaShare = drift * 6.2 * dt;
    this.warShareEmerald = THREE.MathUtils.clamp(this.warShareEmerald + deltaShare, 0, 100);

    // Move 3D border line smoothly across the playable world width
    const usableMinX = -this.worldHalfSize + 4;
    const usableMaxX = this.worldHalfSize - 4;
    const targetBorderX = THREE.MathUtils.lerp(usableMinX, usableMaxX, this.warShareEmerald / 100);
    this.borderLineX = THREE.MathUtils.damp(this.borderLineX, targetBorderX, 6, dt);
    if (this.borderLineMesh) {
      this.borderLineMesh.position.x = this.borderLineX;
    }

    const roundedEm = Math.round(this.warShareEmerald);
    const roundedSa = 100 - roundedEm;
    this.config.countries.emerald.territoryShare = roundedEm;
    this.config.countries.sapphire.territoryShare = roundedSa;

    this.warOverlayTimer += dt;
    if (this.warOverlayTimer >= 0.35) {
      this.warOverlayTimer = 0;
      if (this.showBorders) this.rebuildTerritoryOverlay();
      this.callbacks.onBordersChange?.(this.getBordersSnapshot());
    }

    this.emitWarTelemetry(false);

    if (this.warShareEmerald >= 100) {
      this.triggerWarVictory('emerald');
    } else if (this.warShareEmerald <= 0) {
      this.triggerWarVictory('sapphire');
    }
  }

  /** Automatically deploy Soldiers & Tanks for both countries proportional to territory share (Year 2026+) */
  private deployWarMilitary(): void {
    const emShare = this.config.countries.emerald.territoryShare;
    const saShare = this.config.countries.sapphire.territoryShare;
    (['emerald', 'sapphire'] as const).forEach((kid) => {
      if (this.isKingdomEliminated(kid)) return;
      const share = kid === 'emerald' ? emShare : saShare;
      const desiredSoldiers = Math.max(2, Math.min(8, Math.round(share / 11)));
      const desiredTanks = Math.max(1, Math.min(4, Math.round(share / 24)));
      const currentSoldiers = this.mobs.filter((m) => m.kind === 'soldier' && (m.kingdom ?? 'emerald') === kid).length;
      const currentTanks = this.mobs.filter((m) => m.kind === 'tank' && (m.kingdom ?? 'emerald') === kid).length;
      const terr = this.kingdoms?.[kid];
      for (let i = currentSoldiers; i < desiredSoldiers; i++) {
        this.spawnKingdomEntity(kid, 'soldier');
      }
      for (let i = currentTanks; i < desiredTanks; i++) {
        this.spawnKingdomEntity(kid, 'tank');
      }
      if (terr && (desiredSoldiers > currentSoldiers || desiredTanks > currentTanks)) {
        this.spawnDust(terr.centerX, 2.2, terr.centerZ, kid === 'emerald' ? 'oak_leaves' : 'water', 14);
      }
    });
  }

  /** Continuous 20s population & military production + autonomous Tier-4 (2150) war missiles */
  private updatePopulationAndMilitary(dt: number): void {
    this.populationTimer -= dt;
    if (this.populationTimer <= 0) {
      this.populationTimer = POPULATION_TICK_SECONDS;
      const tier = getMilitaryTierForYear(this.config.worldYear);

      (['emerald', 'sapphire'] as const).forEach((kid) => {
        if (this.isKingdomEliminated(kid)) {
          if (kid === 'emerald') {
            this.emeraldPopulation = 0;
            this.emeraldLastPopGain = 0;
          } else {
            this.sapphirePopulation = 0;
            this.sapphireLastPopGain = 0;
          }
          return;
        }
        const share =
          this.kingdomRelation === 'war'
            ? kid === 'emerald'
              ? this.warShareEmerald
              : 100 - this.warShareEmerald
            : this.config.countries[kid].territoryShare;
        const losing = this.isCountryLosing(kid);
        // Normal countries: 5 to 10 people every 20s (scaled by territory share)
        // Losing countries in war: 2 to 3 people every 20s
        const gain = losing
          ? 2 + Math.floor(Math.random() * 2)
          : Math.max(5, Math.min(10, Math.round(5 + (share / 100) * 4.6 + Math.random() * 0.8)));

        if (kid === 'emerald') {
          this.emeraldPopulation += gain;
          this.emeraldLastPopGain = gain;
        } else {
          this.sapphirePopulation += gain;
          this.sapphireLastPopGain = gain;
        }

        // Visible 3D unit growth capped safely for WebGL performance & scaled by territory share
        const villagerCap = Math.max(5, Math.round(5 + (share / 100) * 8));
        const curVillagers = this.mobs.filter((m) => m.kind === 'villager' && (m.kingdom ?? 'emerald') === kid).length;
        if (curVillagers < villagerCap) {
          const spawnV = losing ? 1 : share >= 60 && curVillagers + 1 < villagerCap ? 2 : 1;
          for (let i = 0; i < spawnV; i++) this.spawnKingdomEntity(kid, 'villager');
        }

        if (tier >= 1) {
          const soldierCap = Math.max(2, Math.round(2 + (share / 100) * 8));
          const tankCap = Math.max(1, Math.round((share / 100) * 4));
          const curSoldiers = this.mobs.filter((m) => m.kind === 'soldier' && (m.kingdom ?? 'emerald') === kid).length;
          const curTanks = this.mobs.filter((m) => m.kind === 'tank' && (m.kingdom ?? 'emerald') === kid).length;
          if (curSoldiers < soldierCap) {
            const addS = !losing && share >= 55 && curSoldiers + 1 < soldierCap ? 2 : 1;
            for (let i = 0; i < addS; i++) this.spawnKingdomEntity(kid, 'soldier');
          }
          if (curTanks < tankCap && (!losing || Math.random() < 0.45)) {
            this.spawnKingdomEntity(kid, 'tank');
          }
        }

        const terr = this.kingdoms?.[kid];
        if (terr) {
          this.spawnDust(
            terr.centerX,
            2.4,
            terr.centerZ,
            kid === 'emerald' ? 'gold_block' : 'diamond_block',
            losing ? 6 : 12,
          );
        }
      });

      this.emitEntityCounts();
      this.emitWarTelemetry(true);
    }

    // Final Year (2150, Tier 4): countries autonomously launch strategic missiles during war!
    if (this.eliminatedKingdoms.size === 0 && this.kingdomRelation === 'war' && getMilitaryTierForYear(this.config.worldYear) >= 4) {
      this.autoWarMissileTimer -= dt;
      if (this.autoWarMissileTimer <= 0) {
        this.autoWarMissileTimer = 9.5 + Math.random() * 4.5;
        const emPower = this.computeKingdomPower('emerald');
        const saPower = this.computeKingdomPower('sapphire');
        const attacker: KingdomId = emPower >= saPower ? (Math.random() < 0.65 ? 'emerald' : 'sapphire') : (Math.random() < 0.65 ? 'sapphire' : 'emerald');
        const defender: KingdomId = attacker === 'emerald' ? 'sapphire' : 'emerald';
        const dTerr = this.kingdoms?.[defender];
        const tx = dTerr ? THREE.MathUtils.lerp(this.borderLineX, dTerr.centerX, 0.35) : (defender === 'emerald' ? -10 : 10);
        const tz = (Math.random() - 0.5) * 14;
        this.launchMissile(attacker === 'emerald' ? 'water' : 'lava', Math.round(tx), Math.max(1, Math.round(this.groundHeightAt(tx, tz))), Math.round(tz));
      }
    }

    // Wartime air raids: surviving countries with modern tech periodically scramble military bomber jets!
    if (this.eliminatedKingdoms.size === 0 && this.kingdomRelation === 'war' && this.config.worldYear >= 2026) {
      this.autoWarJetTimer -= dt;
      if (this.autoWarJetTimer <= 0) {
        this.autoWarJetTimer = 14 + Math.random() * 8;
        if (this.militaryJets.length < 4) {
          const attacker: KingdomId = Math.random() < 0.5 ? 'emerald' : 'sapphire';
          if (!this.isKingdomEliminated(attacker)) {
            this.deployMilitaryJet(attacker, this.config.worldYear >= 2075 && Math.random() < 0.35);
          }
        }
      }
    }
  }

  public triggerWarVictory(winner: KingdomId): void {
    const loser: KingdomId = winner === 'emerald' ? 'sapphire' : 'emerald';
    if (this.isKingdomEliminated(winner) || this.isKingdomEliminated(loser)) return;

    const curWin = this.config.countries[winner];
    const curLose = this.config.countries[loser];
    const nextLevel = Math.min(5, curWin.level + 1);
    const nextYear = Math.min(WORLD_YEAR_MAX, this.config.worldYear + 12);

    // Permanently record the loser as destroyed and eliminated — it can NEVER return or rebuild
    this.eliminatedKingdoms.add(loser);
    this.persistEliminatedKingdoms();

    this.config = this.lockEliminatedCountries({
      ...this.config,
      worldYear: nextYear,
      countries: {
        ...this.config.countries,
        [winner]: {
          ...curWin,
          wins: curWin.wins + 1,
          level: nextLevel,
          territoryShare: 100,
          annexed: false,
        },
        [loser]: {
          ...curLose,
          wins: 0,
          level: 1,
          territoryShare: 0,
          annexed: true,
        },
      },
    });

    if (loser === 'emerald') {
      this.emeraldPopulation = 0;
      this.emeraldLastPopGain = 0;
    } else {
      this.sapphirePopulation = 0;
      this.sapphireLastPopGain = 0;
    }

    this.warShareEmerald = winner === 'emerald' ? 100 : 0;
    this.kingdomRelation = 'peace';
    if (this.airplane.flying && this.airplane.faction === loser) {
      this.toggleFlight(false);
    }
    this.loadPreset(this.currentPreset);

    // Reward the victorious empire with stronger armies (2 bonus Iron Golems + modern armor if 2026+)
    this.spawnKingdomEntity(winner, 'iron_golem');
    this.spawnKingdomEntity(winner, 'iron_golem');
    if (nextYear >= 2026) {
      this.spawnKingdomEntity(winner, 'tank');
      this.spawnKingdomEntity(winner, 'soldier');
    }

    const winTerr = this.kingdoms?.[winner];
    if (winTerr) {
      this.spawnDust(winTerr.centerX, 3.2, winTerr.centerZ - 4, 'gold_block', 34);
    }
    const loseTerr = this.kingdoms?.[loser];
    if (loseTerr) {
      this.spawnDust(loseTerr.centerX, 3.0, loseTerr.centerZ, 'obsidian', 40);
      this.spawnDust(loseTerr.centerX, 2.2, loseTerr.centerZ, 'cobblestone', 28);
    }

    const nuclearUnlocked = isNuclearUnlocked(this.config);
    soundEngine.playPeaceTreaty();
    this.callbacks.onConfigSync?.(this.config);
    this.callbacks.onKingdomRelationChange('peace');
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
    this.emitWarTelemetry(true);
    this.callbacks.onWarVictory?.({
      winner,
      loser,
      newLevel: nextLevel,
      territoryShare: 100,
      newYear: nextYear,
      nuclearUnlocked,
      permanentlyDestroyed: true,
    });
  }

  public spawnKingdomEntity(kingdom: KingdomId, kind: 'villager' | 'iron_golem' | 'soldier' | 'tank'): void {
    if (this.isKingdomEliminated(kingdom)) return;
    const terr = this.kingdoms?.[kingdom];
    const cx = terr ? terr.centerX : kingdom === 'emerald' ? -14 : 14;
    const cz = terr ? terr.centerZ : 0;
    const spread = kind === 'tank' ? 12 : 8;
    const x = terr
      ? THREE.MathUtils.clamp(cx + (Math.random() - 0.5) * spread, terr.minX + 2, terr.maxX - 2)
      : cx + (Math.random() - 0.5) * spread;
    const z = terr
      ? THREE.MathUtils.clamp(cz + (Math.random() - 0.5) * spread, terr.minZ + 2, terr.maxZ - 2)
      : cz + (Math.random() - 0.5) * spread;
    const mob = this.spawnMobAt(kind, x, z, false, undefined, kingdom);
    if (terr && terr.houseAnchors.length > 0) {
      const h = terr.houseAnchors[Math.floor(Math.random() * terr.houseAnchors.length)];
      mob.homeX = h.x;
      mob.homeZ = h.z;
    } else if (terr) {
      mob.homeX = terr.centerX;
      mob.homeZ = terr.centerZ;
    }
  }

  public loadPreset(preset: WorldPresetId): void {
    this.currentPreset = preset;
    const generated = generateWorldPreset(preset, {
      halfSize: this.config.worldHalfSize,
      density: this.config.blockDensity,
      villageHouses: this.config.villageHouses,
      worldYear: this.config.worldYear,
      countries: this.config.countries,
    });
    this.voxels = generated.voxels;
    this.houseAnchors = generated.houseAnchors;
    this.kingdoms = generated.kingdoms;
    this.landmarks = generated.landmarks.map((l) => ({ ...l }));
    this.hiddenStructures = generated.hiddenStructures.map((s) => ({ ...s }));
    this.borderLineX = generated.borderLineX;
    const emDead = this.isKingdomEliminated('emerald');
    const saDead = this.isKingdomEliminated('sapphire');
    this.warShareEmerald = emDead ? 0 : saDead ? 100 : this.config.countries.emerald.territoryShare;
    this.emeraldPopulation = emDead ? 0 : Math.max(12, Math.round(this.config.countries.emerald.territoryShare * 0.45));
    this.sapphirePopulation = saDead ? 0 : Math.max(12, Math.round(this.config.countries.sapphire.territoryShare * 0.45));
    this.emeraldLastPopGain = 0;
    this.sapphireLastPopGain = 0;
    this.populationTimer = POPULATION_TICK_SECONDS;
    this.autoWarMissileTimer = 10;
    this.workplaces = generated.workplaces;
    this.worldHalfSize = generated.halfSize;
    this.castleThrone = { x: generated.castleAnchor.throneX, z: generated.castleAnchor.throneZ };
    this.kingEntityId = null;
    this.activeBroadcastOrder = null;
    this.kingdomRelation = 'peace'; // Player always controls peace & war — never auto-start war!
    this.undoStack = [];
    this.popAnims.clear();
    this.fluidQueue = [];
    this.clearEntities(true);
    this.rebuildAllInstances();
    this.rebuildWorkplaceProps();
    this.rebuildKingdomBorders();
    this.buildWorldBorderWall();
    this.callbacks.onKingdomRelationChange('peace');
    this.emitWarTelemetry(true);

    // Park Airplane cleanly in the open southern neutral meadow between the two kingdoms
    this.airplane.flying = false;
    this.controls.enabled = this.cameraMode === 'orbit';
    const planeZ = Math.min(this.worldHalfSize - 5, 16);
    const planeX = 0;
    this.airplane.x = planeX;
    this.airplane.z = planeZ;
    this.airplane.y = Math.max(0.5, this.groundHeightAt(planeX, planeZ));
    this.airplane.yaw = Math.PI * 0.5;
    this.airplane.pitch = 0;
    this.airplane.roll = 0;
    this.airplane.speed = 0;
    this.airplane.hp = this.airplane.maxHp;
    this.airplane.underFireTimer = 0;
    this.airplane.faction = emDead && !saDead ? 'sapphire' : 'emerald';
    this.airplane.group.position.set(this.airplane.x, this.airplane.y, this.airplane.z);
    this.airplane.group.rotation.set(0, this.airplane.yaw, 0);
    this.callbacks.onFlightChange({
      active: false,
      speed: 0,
      altitude: 0,
      faction: this.airplane.faction,
      hp: this.airplane.hp,
      maxHp: this.airplane.maxHp,
      underFire: false,
    });

    // Place player on the central royal highway overlooking both Emerald Valley and Sapphire Citadel
    this.player.x = 0;
    this.player.z = 5;
    this.player.y = Math.max(0.5, this.groundHeightAt(0, 5));
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.vz = 0;
    this.player.onGround = true;
    this.emitPlayerTelemetry(true);

    const west = this.kingdoms.emerald;
    const east = this.kingdoms.sapphire;
    const allJobs: VillagerJobId[] = ['farmer', 'blacksmith', 'butcher', 'fisherman', 'builder'];

    if (preset === 'meadow') {
      if (!emDead) {
        // Kingdom 1: Emerald Valley (West) — 5 real working villagers + 2 Iron Golems
        allJobs.forEach((job, i) => {
          const a = west.houseAnchors[i % Math.max(1, west.houseAnchors.length)] ?? { x: west.centerX, z: 4 };
          const wp = this.workplaces?.[job];
          const spawnX = wp ? wp.standX : a.x;
          const spawnZ = wp ? wp.standZ : a.z;
          const mob = this.spawnMobAt('villager', spawnX, spawnZ, true, job, 'emerald');
          mob.homeX = a.x;
          mob.homeZ = a.z;
        });
        this.spawnMobAt('iron_golem', west.borderX - 2.5, -1.5, true, undefined, 'emerald');
        this.spawnMobAt('iron_golem', west.centerX + 2.5, 4.5, true, undefined, 'emerald');
      }

      if (!saDead) {
        // Kingdom 2: Sapphire Citadel (East) — 5 independent villagers + 2 Sapphire Iron Golems
        allJobs.forEach((job, i) => {
          const a = east.houseAnchors[i % Math.max(1, east.houseAnchors.length)] ?? { x: east.centerX, z: 4 };
          const angle = (i / allJobs.length) * Math.PI * 2;
          const spawnX = east.centerX + Math.cos(angle) * 4.5;
          const spawnZ = east.centerZ + Math.sin(angle) * 4.5;
          const mob = this.spawnMobAt('villager', spawnX, spawnZ, true, job, 'sapphire');
          mob.homeX = a.x;
          mob.homeZ = a.z;
        });
        this.spawnMobAt('iron_golem', east.borderX + 2.5, -1.5, true, undefined, 'sapphire');
        this.spawnMobAt('iron_golem', east.centerX - 2.5, 4.5, true, undefined, 'sapphire');
      }
    } else if (preset === 'fortress') {
      if (!emDead) {
        this.spawnMobAt('villager', west.centerX - 2, 2, true, 'blacksmith', 'emerald');
        this.spawnMobAt('villager', west.centerX + 2, 3, true, 'farmer', 'emerald');
        this.spawnMobAt('iron_golem', west.centerX + 3, 0, true, undefined, 'emerald');
      }
      if (!saDead) {
        this.spawnMobAt('villager', east.centerX - 2, 2, true, 'builder', 'sapphire');
        this.spawnMobAt('villager', east.centerX + 2, 3, true, 'blacksmith', 'sapphire');
        this.spawnMobAt('iron_golem', east.centerX - 3, 0, true, undefined, 'sapphire');
      }
    } else {
      if (!emDead) {
        this.spawnMobAt('villager', west.centerX, 2, true, 'farmer', 'emerald');
        this.spawnMobAt('iron_golem', west.centerX + 3, 0, true, undefined, 'emerald');
      }
      if (!saDead) {
        this.spawnMobAt('villager', east.centerX, 2, true, 'builder', 'sapphire');
        this.spawnMobAt('iron_golem', east.centerX - 3, 0, true, undefined, 'sapphire');
      }
    }

    // Spawn the Wealthy, Powerful Ruler (King) inside the Emerald Royal Castle if not destroyed
    if (!emDead && west.castleAnchor) {
      const emeraldKing = this.spawnMobAt(
        'king',
        west.castleAnchor.throneX,
        west.castleAnchor.throneZ,
        true,
        undefined,
        'emerald',
      );
      emeraldKing.homeX = west.castleAnchor.throneX;
      emeraldKing.homeZ = west.castleAnchor.throneZ;
      this.kingEntityId = emeraldKing.id;
    }

    // Also place a Sovereign inside Sapphire Citadel's Royal Castle if present and not destroyed
    if (!saDead && east.castleAnchor) {
      const sapphireKing = this.spawnMobAt(
        'king',
        east.castleAnchor.throneX,
        east.castleAnchor.throneZ,
        true,
        undefined,
        'sapphire',
      );
      sapphireKing.homeX = east.castleAnchor.throneX;
      sapphireKing.homeZ = east.castleAnchor.throneZ;
      if (this.kingEntityId === null) this.kingEntityId = sapphireKing.id;
    }

    // Spawn starting military garrison (Soldiers & Tanks) when world year >= 2026
    if (this.config.worldYear >= 2026) {
      if (!emDead) {
        const emSoldiers = Math.max(1, Math.min(4, Math.round(this.config.countries.emerald.territoryShare / 24)));
        for (let i = 0; i < emSoldiers; i++) {
          this.spawnMobAt('soldier', west.borderX - 3 - i * 1.4, -2 + i * 2.2, true, undefined, 'emerald');
        }
        this.spawnMobAt('tank', west.borderX - 5.5, 1.5, true, undefined, 'emerald');
      }
      if (!saDead) {
        const saSoldiers = Math.max(1, Math.min(4, Math.round(this.config.countries.sapphire.territoryShare / 24)));
        for (let i = 0; i < saSoldiers; i++) {
          this.spawnMobAt('soldier', east.borderX + 3 + i * 1.4, -2 + i * 2.2, true, undefined, 'sapphire');
        }
        this.spawnMobAt('tank', east.borderX + 5.5, 1.5, true, undefined, 'sapphire');
      }
    }

    // Place wandering Creepers & a Spider far in the outer wilderness so players can discover them safely
    const wildEdge = Math.max(20, this.worldHalfSize - 7);
    this.spawnMobAt('creeper', -wildEdge + 3, wildEdge - 5, true);
    this.spawnMobAt('creeper', wildEdge - 3, -wildEdge + 5, true);
    this.spawnMobAt('spider', 4, wildEdge - 6, true);

    this.callbacks.onUndoDepthChange(0);
    this.callbacks.onBlockCountChange(this.voxels.size);
    this.emitEntityCounts();
    this.emitWarTelemetry(true);
    this.refreshPreview();
  }

  private clearWorkplaceProps(): void {
    this.scene.remove(this.workplaceGroup);
    this.workplaceGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else (obj.material as THREE.Material).dispose();
      }
    });
    this.workplaceGroup = new THREE.Group();
    this.crops = [];
    this.livestock = [];
    this.anvilIngotMat = null;
    this.butcherMeatMeshes = [];
    this.fishingBobber = null;
    this.fishingLine = null;
    this.builderBlueprint = [];
  }

  private rebuildWorkplaceProps(): void {
    this.clearWorkplaceProps();
    if (!this.workplaces || this.isKingdomEliminated('emerald')) return;

    // 1. Farmer's Wheat Farm Plot (growing wheat crops + low wooden fence)
    const farm = this.workplaces.farmer;
    if (farm.areaMinX !== undefined && farm.areaMaxX !== undefined && farm.areaMinZ !== undefined && farm.areaMaxZ !== undefined) {
      this.workplaceGroup.add(buildLowFenceGroup(farm.areaMinX, farm.areaMaxX, farm.areaMinZ, farm.areaMaxZ));
      const waterX = Math.round((farm.areaMinX + farm.areaMaxX) * 0.5);
      const waterZ = Math.round((farm.areaMinZ + farm.areaMaxZ) * 0.5);
      for (let x = farm.areaMinX; x <= farm.areaMaxX; x++) {
        for (let z = farm.areaMinZ; z <= farm.areaMaxZ; z++) {
          if (x === waterX && z === waterZ) continue;
          const stage = (Math.abs(x * 3 + z) % 4);
          const crop = buildCropClump(x, z, stage);
          this.workplaceGroup.add(crop.group);
          this.crops.push(crop);
        }
      }
    }

    // 2. Blacksmith's Anvil & Tool Rack
    const smith = this.workplaces.blacksmith;
    const anvil = buildAnvilStation();
    anvil.group.position.set(smith.focusX, 0.5, smith.focusZ);
    anvil.group.rotation.y = Math.PI * 0.5;
    this.workplaceGroup.add(anvil.group);
    this.anvilIngotMat = anvil.ingotMat;

    // 3. Butcher's Stall & Livestock Pen with animated Pig & Sheep
    const butcher = this.workplaces.butcher;
    const stall = buildButcherStall();
    stall.group.position.set(butcher.focusX, 0.5, butcher.focusZ - 1.15);
    this.workplaceGroup.add(stall.group);
    this.butcherMeatMeshes = stall.meatMeshes;
    if (butcher.areaMinX !== undefined && butcher.areaMaxX !== undefined && butcher.areaMinZ !== undefined && butcher.areaMaxZ !== undefined) {
      this.workplaceGroup.add(buildLowFenceGroup(butcher.areaMinX, butcher.areaMaxX, butcher.areaMinZ, butcher.areaMaxZ));
      (['pig', 'sheep'] as const).forEach((ak, idx) => {
        const model = buildAnimalModel(ak);
        const ax = butcher.areaMinX! + 0.5 + idx * 1.1;
        const az = butcher.areaMinZ! + 0.6 + idx * 0.9;
        model.group.position.set(ax, 0.5, az);
        this.workplaceGroup.add(model.group);
        this.livestock.push({
          kind: ak,
          ...model,
          x: ax,
          z: az,
          yaw: idx * 2.2,
          targetX: ax,
          targetZ: az,
          minX: butcher.areaMinX! + 0.15,
          maxX: butcher.areaMaxX! - 0.15,
          minZ: butcher.areaMinZ! + 0.15,
          maxZ: butcher.areaMaxZ! - 0.15,
          walkPhase: idx * Math.PI,
          waitTimer: 0.6 + idx,
        });
      });
    }

    // 4. Fisherman's Dock Lantern, Fish Crate, Bobber & Fishing Line
    const fish = this.workplaces.fisherman;
    const fp = buildFishingProps();
    fp.dockProp.position.set(fish.standX + 0.75, 0.5, fish.standZ);
    this.workplaceGroup.add(fp.dockProp);
    fp.bobber.position.set(fish.focusX, 0.36, fish.focusZ);
    this.workplaceGroup.add(fp.bobber);
    this.workplaceGroup.add(fp.line);
    this.fishingBobber = fp.bobber;
    this.fishingLine = fp.line;

    // 5. Builder's Active Construction Site Stakes & Mini Shelter Blueprint
    const builder = this.workplaces.builder;
    if (builder.areaMinX !== undefined && builder.areaMaxX !== undefined && builder.areaMinZ !== undefined && builder.areaMaxZ !== undefined) {
      this.workplaceGroup.add(
        buildSiteMarkerGroup(builder.areaMinX, builder.areaMaxX, builder.areaMinZ, builder.areaMaxZ),
      );
      const bx0 = builder.areaMinX;
      const bx1 = builder.areaMaxX;
      const bz0 = builder.areaMinZ;
      const bz1 = builder.areaMaxZ;
      // 3-layer cozy workshop / watch-shelter built live block-by-block by the Builder!
      for (let y = 1; y <= 3; y++) {
        for (let x = bx0; x <= bx1; x++) {
          for (let z = bz0; z <= bz1; z++) {
            const onEdge = x === bx0 || x === bx1 || z === bz0 || z === bz1;
            if (!onEdge) continue;
            // Door opening facing south (+Z)
            if (z === bz1 && x === bx0 + 1 && y <= 2) continue;
            const isCorner = (x === bx0 || x === bx1) && (z === bz0 || z === bz1);
            const blockId: BlockId = isCorner
              ? 'oak_log'
              : y === 1
                ? 'stone_bricks'
                : y === 2 && ((x === bx0 && z === bz0 + 1) || (z === bz0 && x === bx0 + 1))
                  ? 'glass'
                  : 'oak_planks';
            this.builderBlueprint.push({ x, y, z, blockId });
          }
        }
      }
      // Roof layer
      for (let x = bx0; x <= bx1; x++) {
        for (let z = bz0; z <= bz1; z++) {
          this.builderBlueprint.push({ x, y: 4, z, blockId: 'oak_planks' });
        }
      }
    }

    this.scene.add(this.workplaceGroup);
  }

  private emitEntityCounts(): void {
    let villagers = 0;
    let golems = 0;
    let raiders = 0;
    let zombies = 0;
    let skeletons = 0;
    let creepers = 0;
    let spiders = 0;
    let emeraldVillagers = 0;
    let emeraldGolems = 0;
    let emeraldSoldiers = 0;
    let emeraldTanks = 0;
    let sapphireVillagers = 0;
    let sapphireGolems = 0;
    let sapphireSoldiers = 0;
    let sapphireTanks = 0;
    let evilTribe = 0;
    let sheep = 0;
    let cows = 0;
    let pigs = 0;
    let chickens = 0;
    let wolves = 0;
    let endermen = 0;
    let herobrine = 0;
    for (const m of this.mobs) {
      if (m.kind === 'villager') {
        villagers++;
        if (m.kingdom === 'sapphire') sapphireVillagers++;
        else emeraldVillagers++;
      } else if (m.kind === 'iron_golem') {
        golems++;
        if (m.kingdom === 'sapphire') sapphireGolems++;
        else emeraldGolems++;
      } else if (m.kind === 'soldier') {
        if (m.kingdom === 'sapphire') sapphireSoldiers++;
        else emeraldSoldiers++;
      } else if (m.kind === 'tank') {
        if (m.kingdom === 'sapphire') sapphireTanks++;
        else emeraldTanks++;
      } else if (m.kind === 'gray_raider') raiders++;
      else if (m.kind === 'evil_tribe') evilTribe++;
      else if (m.kind === 'zombie') zombies++;
      else if (m.kind === 'skeleton') skeletons++;
      else if (m.kind === 'creeper') creepers++;
      else if (m.kind === 'spider') spiders++;
      else if (m.kind === 'sheep') sheep++;
      else if (m.kind === 'cow') cows++;
      else if (m.kind === 'pig') pigs++;
      else if (m.kind === 'chicken') chickens++;
      else if (m.kind === 'wolf') wolves++;
      else if (m.kind === 'enderman') endermen++;
      else if (m.kind === 'herobrine') herobrine++;
    }
    const emeraldAaTowers = this.aaTowers.filter((t) => t.kingdom === 'emerald').length;
    const sapphireAaTowers = this.aaTowers.filter((t) => t.kingdom === 'sapphire').length;
    const activeAircraft = this.militaryJets.length + (this.airplane.flying ? 1 : 0);
    this.callbacks.onEntityCountChange(villagers, golems, raiders, zombies, skeletons, creepers, spiders);
    this.callbacks.onKingdomCountsChange({
      emeraldVillagers,
      emeraldGolems,
      emeraldSoldiers,
      emeraldTanks,
      emeraldAaTowers,
      sapphireVillagers,
      sapphireGolems,
      sapphireSoldiers,
      sapphireTanks,
      sapphireAaTowers,
      activeAircraft,
      evilTribe,
    });
    this.callbacks.onCreatureCountsChange?.({
      sheep,
      cows,
      pigs,
      chickens,
      wolves,
      endermen,
      herobrine,
    });
    if (herobrine !== this.lastHerobrineCount) {
      this.lastHerobrineCount = herobrine;
      if (herobrine === 0 && !this.horrorMode && this.savedDayTimeBeforeHerobrine !== null) {
        this.dayTime = this.savedDayTimeBeforeHerobrine;
        this.savedDayTimeBeforeHerobrine = null;
        this.emitTimeTelemetry(true);
      }
    }
    this.callbacks.onHorrorChange?.({
      enabled: this.horrorMode,
      herobrineActive: herobrine > 0,
      herobrineCount: herobrine,
    });
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
  }

  public setHorrorMode(enabled: boolean): void {
    this.horrorMode = enabled;
    if (enabled) {
      if (this.savedDayTimeBeforeHerobrine === null) {
        this.savedDayTimeBeforeHerobrine = this.dayTime;
      }
      this.dayTime = 0.78;
      this.horrorStormTimer = 1.6;
      this.horrorDroneTimer = 3.2;
      soundEngine.playHerobrineSpawn();
      this.strikeLightningAt(
        THREE.MathUtils.clamp((Math.random() - 0.5) * 16, -this.worldHalfSize + 4, this.worldHalfSize - 4),
        THREE.MathUtils.clamp((Math.random() - 0.5) * 16, -this.worldHalfSize + 4, this.worldHalfSize - 4),
        false,
      );
    } else if (this.lastHerobrineCount === 0 && this.savedDayTimeBeforeHerobrine !== null) {
      this.dayTime = this.savedDayTimeBeforeHerobrine;
      this.savedDayTimeBeforeHerobrine = null;
    }
    this.applyDayNightVisuals(0);
    this.emitTimeTelemetry(true);
    this.callbacks.onHorrorChange?.({
      enabled: this.horrorMode,
      herobrineActive: this.lastHerobrineCount > 0,
      herobrineCount: this.lastHerobrineCount,
    });
  }

  public toggleHorrorMode(): boolean {
    this.setHorrorMode(!this.horrorMode);
    return this.horrorMode;
  }

  public strikeLightningAt(x: number, z: number, igniteAndBlast = true): void {
    const cx = THREE.MathUtils.clamp(Math.round(x), -this.worldHalfSize + 2, this.worldHalfSize - 2);
    const cz = THREE.MathUtils.clamp(Math.round(z), -this.worldHalfSize + 2, this.worldHalfSize - 2);
    const groundY = this.groundHeightAt(cx, cz);
    const boltGroup = buildLightningBoltGroup(cx, groundY, cz, Math.max(30, groundY + 28));
    this.scene.add(boltGroup);
    this.lightningBolts.push({
      group: boltGroup,
      elapsed: 0,
      duration: 0.48,
    });
    this.lightningFlash = 1.0;
    this.shakeIntensity = Math.max(this.shakeIntensity, igniteAndBlast ? 0.95 : 0.45);
    soundEngine.playThunder();
    this.spawnShockwave(cx, groundY + 0.15, cz, '#dbeafe', igniteAndBlast ? 5.5 : 3.2, 0.45);
    this.spawnDust(cx, groundY + 0.6, cz, 'glowstone', igniteAndBlast ? 14 : 6);
    this.callbacks.onLightningStrike?.();

    if (igniteAndBlast) {
      // Ignite nearby wood / place scorch fire and damage nearby mobs (except Herobrine)
      this.igniteBlock(cx, Math.max(0, Math.round(groundY - 0.5)), cz, false);
      let removedAny = false;
      const toRemove: string[] = [];
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            const by = Math.round(groundY) + dy;
            if (by <= 0) continue;
            if (Math.hypot(dx, dy, dz) > 1.35) continue;
            const k = voxelKey(cx + dx, by, cz + dz);
            const blk = this.voxels.get(k);
            if (blk && blk !== 'obsidian' && blk !== 'water' && blk !== 'lava') {
              toRemove.push(k);
            }
          }
        }
      }
      if (toRemove.length > 0) {
        for (const k of toRemove) {
          this.voxels.delete(k);
          removedAny = true;
        }
        if (removedAny) this.rebuildAllInstances();
      }
      for (const m of [...this.mobs]) {
        if (m.kind === 'herobrine') continue;
        const d = Math.hypot(m.x - cx, m.z - cz);
        if (d < 3.6) this.damageMob(m, 4);
      }
      if (this.cameraMode !== 'orbit' && !this.player.dead && Math.hypot(this.player.x - cx, this.player.z - cz) < 3.4) {
        this.damagePlayer(3);
      }
    }
  }

  public summonHerobrine(): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 5 + Math.random() * 5;
    const x = THREE.MathUtils.clamp(Math.cos(angle) * dist, -this.worldHalfSize + 4, this.worldHalfSize - 4);
    const z = THREE.MathUtils.clamp(Math.sin(angle) * dist, -this.worldHalfSize + 4, this.worldHalfSize - 4);
    this.spawnMobAt('herobrine', x, z, false);
  }

  private spawnShockwave(
    x: number,
    y: number,
    z: number,
    color: string,
    maxScale: number,
    duration: number,
  ): void {
    const ringGeo = new THREE.RingGeometry(0.45, 1.0, 20);
    const ringMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(ringGeo, ringMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, elapsed: 0, duration, maxScale });
  }

  private updateLightningBolts(dt: number): void {
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.4);
    }
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const bolt = this.lightningBolts[i];
      bolt.elapsed += dt;
      const t = Math.min(1, bolt.elapsed / bolt.duration);
      bolt.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.opacity = (1 - t) * (obj.material.color.getHex() === 0xffffff ? 0.98 : 0.55);
        } else if (obj instanceof THREE.PointLight) {
          obj.intensity = (1 - t) * 28;
        }
      });
      if (t >= 1) {
        this.scene.remove(bolt.group);
        bolt.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            (obj.material as THREE.Material).dispose();
          }
        });
        this.lightningBolts.splice(i, 1);
      }
    }
  }

  public setTimeOfDay(preset: 'day' | 'sunset' | 'night'): void {
    this.dayTime = preset === 'day' ? 0.25 : preset === 'sunset' ? 0.5 : 0.78;
    this.applyDayNightVisuals(0);
    this.emitTimeTelemetry(true);
    if (preset === 'night') {
      this.spawnNightWave(2);
    }
  }

  public toggleDayCyclePaused(): void {
    this.dayCyclePaused = !this.dayCyclePaused;
    this.emitTimeTelemetry(true);
  }

  private getTimePhase(t: number): TimePhase {
    if (t >= 0.08 && t < 0.44) return 'day';
    if (t >= 0.44 && t < 0.58) return 'sunset';
    if (t >= 0.58 && t < 0.92) return 'night';
    return 'dawn';
  }

  private emitTimeTelemetry(force = false): void {
    const phase = this.getTimePhase(this.dayTime);
    if (force || phase !== this.lastTimePhase || this.timeEmitTimer <= 0) {
      const totalHours = (this.dayTime * 24 + 6) % 24;
      const hh = String(Math.floor(totalHours)).padStart(2, '0');
      const mm = String(Math.floor((totalHours % 1) * 60)).padStart(2, '0');
      const prevPhase = this.lastTimePhase;
      this.lastTimePhase = phase;
      this.timeEmitTimer = 0.5;
      this.callbacks.onTimeChange({
        phase,
        dayTime: this.dayTime,
        clockLabel: `${hh}:${mm}`,
        paused: this.dayCyclePaused,
      });
      if (prevPhase !== 'night' && phase === 'night') {
        this.callbacks.onNightfall();
        this.spawnNightWave(2);
      }
    }
  }

  private spawnNightWave(countPerSide = 2): void {
    const existingHostiles = this.mobs.filter(
      (m) => m.kind === 'zombie' || m.kind === 'skeleton' || m.kind === 'creeper' || m.kind === 'spider',
    ).length;
    if (existingHostiles >= 12) return;
    const dist = Math.max(18, this.worldHalfSize - 5);
    const waveKinds: MobKind[] = ['zombie', 'skeleton', 'creeper', 'spider'];
    for (let i = 0; i < countPerSide + 2; i++) {
      const kind: MobKind = waveKinds[i % waveKinds.length];
      const angle = Math.random() * Math.PI * 2;
      this.spawnMobAt(kind, Math.cos(angle) * dist, Math.sin(angle) * dist, true);
    }
    soundEngine.playZombieGroan();
    this.emitEntityCounts();
  }

  public igniteBlock(x: number, y: number, z: number, playAudio = true): boolean {
    if (this.activeFires.size >= MAX_ACTIVE_FIRES) return false;
    const bx = Math.round(x);
    const by = Math.round(y);
    const bz = Math.round(z);
    if (Math.abs(bx) > this.worldHalfSize || Math.abs(bz) > this.worldHalfSize || by < 0 || by > 24) return false;

    const targetKey = voxelKey(bx, by, bz);
    const targetBlock = this.voxels.get(targetKey);
    const isFlammable = Boolean(targetBlock && FLAMMABLE_BLOCKS.has(targetBlock));
    if (targetBlock === 'water') return false;

    // Place fire on top of the block (or inside target slot if open)
    const fireKey = targetKey;
    if (this.activeFires.has(fireKey)) return false;

    const group = buildFireGroup();
    group.position.set(bx, by + (targetBlock ? 0.5 : -0.45), bz);
    this.scene.add(group);

    this.activeFires.set(fireKey, {
      key: fireKey,
      x: bx,
      y: by,
      z: bz,
      group,
      age: 0,
      burnDuration: isFlammable ? 8.5 + Math.random() * 5.0 : 12 + Math.random() * 5,
      spreadTimer: 2.0 + Math.random() * 1.4,
      smokeTimer: 0.1 + Math.random() * 0.25,
      onFlammable: isFlammable,
    });

    if (playAudio) {
      soundEngine.playFlintStrike();
      this.spawnDust(bx, by + 0.75, bz, 'glowstone', 8);
      this.callbacks.onFireIgnited(isFlammable);
    }
    this.callbacks.onFireCountChange(this.activeFires.size);
    return true;
  }

  public extinguishAllFires(silent = false): void {
    if (this.activeFires.size === 0) return;
    for (const fire of this.activeFires.values()) {
      this.scene.remove(fire.group);
      fire.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.activeFires.clear();
    this.callbacks.onFireCountChange(0);
    if (!silent) {
      soundEngine.playExtinguish();
      this.callbacks.onFireExtinguished();
    }
  }

  private removeSingleFire(fireKey: string, steam = false): void {
    const fire = this.activeFires.get(fireKey);
    if (!fire) return;
    if (steam) {
      this.spawnDust(fire.x, fire.y + 0.75, fire.z, 'quartz', 6);
      soundEngine.playExtinguish();
    }
    this.scene.remove(fire.group);
    fire.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        (obj.material as THREE.Material).dispose();
      }
    });
    this.activeFires.delete(fireKey);
    this.callbacks.onFireCountChange(this.activeFires.size);
  }

  private groundHeightAt(wx: number, wz: number): number {
    const gx = Math.round(wx);
    const gz = Math.round(wz);
    for (let y = 28; y >= 0; y--) {
      const id = this.voxels.get(voxelKey(gx, y, gz));
      if (id && id !== 'water' && id !== 'lava') {
        return y + 0.5;
      }
    }
    return -0.5;
  }

  private toSnapshot(m: MobEntity): VillagerSnapshot {
    if (m.kind === 'king') {
      return {
        id: m.id,
        nameEn: m.nameEn,
        nameFa: m.nameFa,
        professionEn: m.professionEn,
        professionFa: m.professionFa,
        job: 'builder',
        kingdom: m.kingdom ?? 'emerald',
        activity: 'wandering',
        taskProgress: 100,
        workDoneCount: 9999,
        inventoryLabelEn: 'Royal Treasury',
        inventoryLabelFa: 'خزانه سلطنتی',
        health: m.health,
        maxHealth: m.maxHealth,
        x: Math.round(m.x),
        y: Math.round(m.y),
        z: Math.round(m.z),
        isKing: true,
      };
    }
    const job: VillagerJobId = m.job ?? 'farmer';
    const meta = VILLAGER_JOB_META[job];
    const done = m.workDoneCount ?? 0;
    return {
      id: m.id,
      nameEn: m.nameEn,
      nameFa: m.nameFa,
      professionEn: meta.titleEn,
      professionFa: meta.titleFa,
      job,
      kingdom: m.kingdom ?? 'emerald',
      activity: m.activity ?? 'wandering',
      taskProgress: Math.round(THREE.MathUtils.clamp(m.taskProgress ?? 0, 0, 100)),
      workDoneCount: done,
      inventoryLabelEn: `${done} ${meta.unitEn}`,
      inventoryLabelFa: `${done.toLocaleString('fa-IR')} ${meta.unitFa}`,
      health: m.health,
      maxHealth: m.maxHealth,
      x: Math.round(m.x),
      y: Math.round(m.y),
      z: Math.round(m.z),
    };
  }

  public getKingSnapshot(): VillagerSnapshot | null {
    const k =
      this.mobs.find((m) => m.id === this.kingEntityId && m.kind === 'king') ??
      this.mobs.find((m) => m.kind === 'king');
    return k ? this.toSnapshot(k) : null;
  }

  public getFirstVillagerSnapshot(): VillagerSnapshot | null {
    const v = this.mobs.find((m) => m.kind === 'villager');
    return v ? this.toSnapshot(v) : null;
  }

  public getVillagerSnapshotById(id: number): VillagerSnapshot | null {
    const v = this.mobs.find((m) => m.id === id && (m.kind === 'villager' || m.kind === 'king'));
    return v ? this.toSnapshot(v) : null;
  }

  public issueVillagerBroadcastOrder(order: VillagerBroadcastOrder): {
    villagersHeard: number;
    hasKing: boolean;
  } {
    const villagers = this.mobs.filter((m) => m.kind === 'villager' && m.health > 0);
    const kings = this.mobs.filter((m) => m.kind === 'king' && m.health > 0);
    this.activeBroadcastOrder = { order, timer: order === 'work' ? 0 : 12 };

    if (order === 'gather_castle') {
      soundEngine.playRoyalFanfare();
      villagers.forEach((v, idx) => {
        const angle = (idx / Math.max(1, villagers.length)) * Math.PI * 2;
        const r = 3.2 + (idx % 2) * 1.4;
        v.targetX = THREE.MathUtils.clamp(this.castleThrone.x + Math.cos(angle) * r, -this.worldHalfSize + 2, this.worldHalfSize - 2);
        v.targetZ = THREE.MathUtils.clamp(this.castleThrone.z + 2.5 + Math.sin(angle) * r, -this.worldHalfSize + 2, this.worldHalfSize - 2);
        v.waitTimer = 0;
        v.bowTimer = 2.6;
      });
    } else if (order === 'bow_king') {
      soundEngine.playRoyalFanfare();
      villagers.forEach((v) => {
        v.bowTimer = 4.2;
        v.waitTimer = 3.5;
      });
    } else if (order === 'cheer') {
      soundEngine.playRoyalFanfare();
      villagers.forEach((v) => {
        v.cheerTimer = 3.6;
        v.vy = Math.max(v.vy, 3.8 + Math.random() * 1.2);
      });
      kings.forEach((k) => {
        k.cheerTimer = 2.8;
      });
    } else if (order === 'work') {
      this.activeBroadcastOrder = null;
      villagers.forEach((v) => {
        v.bowTimer = 0;
        v.cheerTimer = 0;
        v.waitTimer = 0;
      });
    } else if (order === 'defend') {
      soundEngine.playGolem();
      const golems = this.mobs.filter((m) => m.kind === 'iron_golem');
      golems.forEach((g) => {
        g.targetX = this.castleThrone.x + (Math.random() - 0.5) * 8;
        g.targetZ = this.castleThrone.z + 4 + (Math.random() - 0.5) * 4;
        g.waitTimer = 0;
      });
      villagers.forEach((v) => {
        v.cheerTimer = 1.6;
        v.waitTimer = 0;
      });
    }
    return { villagersHeard: villagers.length, hasKing: kings.length > 0 };
  }

  public setVillagerJob(id: number, job: VillagerJobId): VillagerSnapshot | null {
    const mob = this.mobs.find((m) => m.id === id && m.kind === 'villager');
    if (!mob) return null;
    const meta = VILLAGER_JOB_META[job];
    mob.job = job;
    mob.professionEn = meta.titleEn;
    mob.professionFa = meta.titleFa;
    mob.workCycleTimer = 0;
    mob.taskProgress = 0;
    applyVillagerJobVisual(mob, job);
    soundEngine.playClick(true);
    this.spawnDust(mob.x, mob.y + 1.0, mob.z, 'glowstone', 8);
    return this.toSnapshot(mob);
  }

  public spawnVillagerWithJob(job: VillagerJobId): VillagerSnapshot {
    const wp = this.workplaces?.[job];
    const x = wp ? wp.standX : (Math.random() - 0.5) * 6;
    const z = wp ? wp.standZ : (Math.random() - 0.5) * 6;
    const mob = this.spawnMobAt('villager', x, z, false, job);
    return this.toSnapshot(mob);
  }

  public spawnMobAt(
    kind: MobKind,
    x: number,
    z: number,
    silent = false,
    forcedJob?: VillagerJobId,
    kingdom: KingdomId = 'emerald',
  ): MobEntity {
    if (this.mobs.length >= 64) {
      const removableIdx = this.mobs.findIndex((m) => m.kind !== 'king');
      if (removableIdx >= 0) {
        const [oldest] = this.mobs.splice(removableIdx, 1);
        this.scene.remove(oldest.group);
      }
    }
    const clampedX = THREE.MathUtils.clamp(x, -this.worldHalfSize + 1, this.worldHalfSize - 1);
    const clampedZ = THREE.MathUtils.clamp(z, -this.worldHalfSize + 1, this.worldHalfSize - 1);
    const y = this.groundHeightAt(clampedX, clampedZ);
    const techTier = getMilitaryTierForYear(this.config.worldYear);
    const tierMeta = getMilitaryTierMeta(techTier);
    const built =
      kind === 'villager'
        ? buildVillagerModel()
        : kind === 'iron_golem'
          ? buildIronGolemModel()
          : kind === 'soldier'
            ? buildSoldierModel(Math.max(1, techTier))
            : kind === 'tank'
              ? buildTankModel(Math.max(1, techTier))
              : kind === 'gray_raider'
                ? buildGrayRaiderModel()
                : kind === 'zombie'
                  ? buildZombieModel()
                  : kind === 'creeper'
                    ? buildCreeperModel()
                    : kind === 'spider'
                      ? buildSpiderModel()
                      : kind === 'enderman'
                        ? buildEndermanMobModel()
                        : kind === 'herobrine'
                          ? buildHerobrineModel()
                          : kind === 'sheep'
                            ? buildSheepMobModel()
                            : kind === 'cow'
                              ? buildCowMobModel()
                              : kind === 'pig'
                                ? buildPigMobModel()
                                : kind === 'chicken'
                                  ? buildChickenMobModel()
                                  : kind === 'wolf'
                                    ? buildWolfMobModel()
                                    : kind === 'king'
                                      ? buildKingModel()
                                      : kind === 'evil_tribe'
                                        ? buildEvilTribeModel()
                                        : buildSkeletonModel();
    built.group.position.set(clampedX, y, clampedZ);
    const id = this.nextEntityId++;
    const profilePool = kingdom === 'sapphire' ? SAPPHIRE_VILLAGER_PROFILES : VILLAGER_PROFILES;
    const vProfile = profilePool[(id - 1) % profilePool.length];
    const rProfile = RAIDER_PROFILES[(id - 1) % RAIDER_PROFILES.length];
    const assignedJob: VillagerJobId =
      forcedJob ?? VILLAGER_JOBS[(id - 1) % VILLAGER_JOBS.length];
    const jobMeta = VILLAGER_JOB_META[assignedJob];
    built.hitMeshes.forEach((mesh) => {
      mesh.userData.mobId = id;
    });
    this.scene.add(built.group);

    const maxHealth =
      kind === 'villager'
        ? 8
        : kind === 'iron_golem'
          ? 40
          : kind === 'soldier'
            ? tierMeta.soldierHp
            : kind === 'tank'
              ? tierMeta.tankHp
              : kind === 'king'
                ? 100
                : kind === 'herobrine'
                  ? 85
                  : kind === 'enderman'
                    ? 28
                    : kind === 'wolf'
                      ? 18
                      : kind === 'cow'
                        ? 10
                        : kind === 'sheep' || kind === 'pig'
                          ? 8
                          : kind === 'chicken'
                            ? 4
                            : kind === 'evil_tribe'
                              ? 22
                              : kind === 'creeper'
                                ? 16
                                : kind === 'spider'
                                  ? 14
                                  : kind === 'gray_raider' || kind === 'zombie'
                                    ? 14
                                    : 12;
    const nameEn =
      kind === 'villager'
        ? vProfile.nameEn
        : kind === 'iron_golem'
          ? 'Iron Golem'
          : kind === 'soldier'
            ? techTier >= 3
              ? 'Cyber Soldier'
              : 'Soldier'
            : kind === 'tank'
              ? techTier >= 4
                ? 'Missile Tank'
                : techTier >= 3
                  ? 'Plasma Tank'
                  : 'Battle Tank'
              : kind === 'king'
                ? kingdom === 'sapphire'
                  ? 'King Cassian'
                  : 'King Aurelian'
                : kind === 'herobrine'
                  ? 'Herobrine'
                  : kind === 'enderman'
                    ? 'Enderman'
                    : kind === 'sheep'
                      ? 'Sheep'
                      : kind === 'cow'
                        ? 'Cow'
                        : kind === 'pig'
                          ? 'Pig'
                          : kind === 'chicken'
                            ? 'Chicken'
                            : kind === 'wolf'
                              ? 'Wolf'
                              : kind === 'evil_tribe'
                                ? 'Evil Tribe Warrior'
                                : kind === 'creeper'
                                  ? 'Creeper'
                                  : kind === 'spider'
                                    ? 'Spider'
                                    : kind === 'gray_raider'
                                      ? rProfile.nameEn
                                      : kind === 'zombie'
                                        ? 'Zombie'
                                        : 'Skeleton';
    const nameFa =
      kind === 'villager'
        ? vProfile.nameFa
        : kind === 'iron_golem'
          ? 'گولم آهنی'
          : kind === 'soldier'
            ? techTier >= 3
              ? 'سرباز سایبری'
              : 'سرباز'
            : kind === 'tank'
              ? techTier >= 4
                ? 'تانک موشکی'
                : techTier >= 3
                  ? 'تانک پلاسما'
                  : 'تانک جنگی'
              : kind === 'king'
                ? kingdom === 'sapphire'
                  ? 'پادشاه کاسیان'
                  : 'پادشاه آرلیان'
                : kind === 'herobrine'
                  ? 'هیروبراین'
                  : kind === 'enderman'
                    ? 'اندرمن'
                    : kind === 'sheep'
                      ? 'گوسفند'
                      : kind === 'cow'
                        ? 'گاو'
                        : kind === 'pig'
                          ? 'خوک'
                          : kind === 'chicken'
                            ? 'مرغ'
                            : kind === 'wolf'
                              ? 'گرگ'
                              : kind === 'evil_tribe'
                                ? 'جنگجوی قبیله شرور'
                                : kind === 'creeper'
                                  ? 'کریپر'
                                  : kind === 'spider'
                                    ? 'عنکبوت'
                                    : kind === 'gray_raider'
                                      ? rProfile.nameFa
                                      : kind === 'zombie'
                                        ? 'زامبی'
                                        : 'اسکلت';
    const professionEn =
      kind === 'villager'
        ? jobMeta.titleEn
        : kind === 'iron_golem'
          ? 'Guardian'
          : kind === 'soldier'
            ? 'Infantry'
            : kind === 'tank'
              ? 'Heavy Armor'
              : kind === 'king'
                ? 'Supreme Ruler'
                : kind === 'herobrine'
                  ? 'Shadow Myth'
                  : kind === 'wolf'
                    ? 'Loyal Guard'
                    : kind === 'sheep' || kind === 'cow' || kind === 'pig' || kind === 'chicken'
                      ? 'Peaceful Mob'
                      : kind === 'evil_tribe'
                        ? 'Evil Tribe'
                        : kind === 'gray_raider'
                          ? rProfile.professionEn
                          : 'Hostile Mob';
    const professionFa =
      kind === 'villager'
        ? jobMeta.titleFa
        : kind === 'iron_golem'
          ? 'نگهبان'
          : kind === 'soldier'
            ? 'پیاده‌نظام'
            : kind === 'tank'
              ? 'زرهی سنگین'
              : kind === 'king'
                ? 'حاکم اعظم'
                : kind === 'herobrine'
                  ? 'افسانه تاریکی'
                  : kind === 'wolf'
                    ? 'نگهبان وفادار'
                    : kind === 'sheep' || kind === 'cow' || kind === 'pig' || kind === 'chicken'
                      ? 'موجود آرام'
                      : kind === 'evil_tribe'
                        ? 'قبیله شرور'
                        : kind === 'gray_raider'
                          ? rProfile.professionFa
                          : 'هیولای شب';

    const mob: MobEntity = {
      id,
      ...built,
      nameEn,
      nameFa,
      professionEn,
      professionFa,
      health: maxHealth,
      maxHealth,
      hurtFlash: 0,
      lavaDamageTimer: 0,
      homeX: clampedX,
      homeZ: clampedZ,
      x: clampedX,
      y,
      z: clampedZ,
      vy: 0,
      yaw: Math.atan2(-clampedX, -clampedZ),
      speed:
        kind === 'villager'
          ? 1.6 + Math.random() * 0.35
          : kind === 'iron_golem'
            ? 1.15 + Math.random() * 0.25
            : kind === 'soldier'
              ? 2.15 + Math.random() * 0.3
              : kind === 'tank'
                ? 1.45 + Math.random() * 0.2
                : kind === 'king'
                  ? 1.05
                  : kind === 'herobrine'
                    ? 2.35
                    : kind === 'enderman'
                      ? 2.1 + Math.random() * 0.35
                      : kind === 'wolf'
                        ? 2.5 + Math.random() * 0.3
                        : kind === 'sheep' || kind === 'pig' || kind === 'cow'
                          ? 1.15 + Math.random() * 0.25
                          : kind === 'chicken'
                            ? 1.35 + Math.random() * 0.3
                            : kind === 'evil_tribe'
                              ? 2.0 + Math.random() * 0.3
                              : kind === 'spider'
                                ? 2.25 + Math.random() * 0.3
                                : kind === 'creeper'
                                  ? 1.45 + Math.random() * 0.2
                                  : kind === 'zombie'
                                    ? 1.38 + Math.random() * 0.25
                                    : kind === 'skeleton'
                                      ? 1.55 + Math.random() * 0.25
                                      : 1.7 + Math.random() * 0.35,
      walkPhase: Math.random() * Math.PI * 2,
      targetX: clampedX + (Math.random() - 0.5) * 2,
      targetZ: clampedZ + (Math.random() - 0.5) * 2,
      waitTimer: 0.4 + Math.random() * 1.2,
      panicTimer: 0,
      attackCooldown: kind === 'gray_raider' || kind === 'skeleton' ? 0.8 + Math.random() * 0.8 : 0.4,
      throwState: 'idle',
      throwTimer: 0,
      aimX: 0,
      aimY: 1,
      aimZ: 0,
      meleeSwingTimer: 0,
      creeperFuse: 0,
      creeperIgnited: false,
      bowTimer: 0,
      cheerTimer: 0,
      abilityTimer: kind === 'herobrine' ? 2.6 : 0,
      teleportTimer: kind === 'herobrine' ? 5.2 : kind === 'enderman' ? 4.5 + Math.random() * 4 : 0,
      fleeTimer: 0,
      hoverPhase: Math.random() * Math.PI * 2,
      kingdom,
      isKing: kind === 'king',
      ...(kind === 'villager'
        ? {
            job: assignedJob,
            activity: 'going_to_work' as const,
            taskProgress: 0,
            workDoneCount: 0,
            workCycleTimer: 0.6 + Math.random() * 0.8,
            workAnimTimer: 0,
          }
        : {}),
    };
    if (kind === 'villager') {
      applyVillagerJobVisual(mob, assignedJob);
    }
    if (kind === 'villager' || kind === 'iron_golem' || kind === 'soldier' || kind === 'tank') {
      applyKingdomVisual(mob, kingdom);
    }
    this.mobs.push(mob);

    if (kind === 'herobrine') {
      if (this.savedDayTimeBeforeHerobrine === null) {
        this.savedDayTimeBeforeHerobrine = this.dayTime;
      }
      this.dayTime = 0.78;
      this.strikeLightningAt(clampedX, clampedZ, false);
      soundEngine.playHerobrineSpawn();
      this.callbacks.onHerobrineSummoned?.();
      this.emitTimeTelemetry(true);
    }

    if (!silent) {
      if (kind === 'villager') soundEngine.playVillager();
      else if (kind === 'iron_golem') soundEngine.playGolem();
      else if (kind === 'king') soundEngine.playRoyalFanfare();
      else if (kind === 'herobrine') soundEngine.playHerobrineSpawn();
      else if (kind === 'enderman') soundEngine.playEndermanTeleport();
      else if (kind === 'sheep' || kind === 'cow' || kind === 'pig' || kind === 'chicken' || kind === 'wolf') {
        soundEngine.playAnimalSound(kind);
      } else if (kind === 'creeper') soundEngine.playCreeperHiss();
      else if (kind === 'spider') soundEngine.playSpiderHiss();
      else if (kind === 'zombie') soundEngine.playZombieGroan();
      else if (kind === 'skeleton') soundEngine.playBowShoot();
      else soundEngine.playBombThrow();
      this.spawnDust(
        clampedX,
        y + 0.8,
        clampedZ,
        kind === 'king'
          ? 'gold_block'
          : kind === 'herobrine'
            ? 'obsidian'
            : kind === 'enderman'
              ? 'obsidian'
              : kind === 'sheep'
                ? 'quartz'
                : kind === 'cow'
                  ? 'oak_log'
                  : kind === 'pig'
                    ? 'bricks'
                    : kind === 'chicken'
                      ? 'quartz'
                      : kind === 'wolf'
                        ? 'stone'
                        : kind === 'creeper'
                          ? 'grass'
                          : kind === 'spider'
                            ? 'deepslate'
                            : kind === 'villager'
                              ? 'dirt'
                              : kind === 'iron_golem'
                                ? 'stone'
                                : kind === 'zombie'
                                  ? 'oak_leaves'
                                  : kind === 'skeleton'
                                    ? 'quartz'
                                    : 'deepslate',
        kind === 'herobrine' ? 22 : 12,
      );
      this.callbacks.onMobSpawned(kind);
    }
    this.emitEntityCounts();
    return mob;
  }

  public spawnMobNearCenter(kind: MobKind): void {
    if (kind === 'herobrine') {
      this.summonHerobrine();
      return;
    }
    if (kind === 'gray_raider' || kind === 'zombie' || kind === 'skeleton') {
      const dist = Math.max(9, this.worldHalfSize - 2);
      const angle = Math.random() * Math.PI * 2;
      this.spawnMobAt(kind, Math.cos(angle) * dist, Math.sin(angle) * dist, false);
      return;
    }
    if (kind === 'evil_tribe') {
      const x = this.borderLineX + (Math.random() - 0.5) * 10;
      const z = (Math.random() - 0.5) * 12;
      this.spawnMobAt('evil_tribe', x, z, false);
      this.evilTerritoryShare = Math.min(40, Math.max(this.evilTerritoryShare + 4, 12));
      this.rebuildKingdomBorders();
      return;
    }
    const x = (Math.random() - 0.5) * 8;
    const z = (Math.random() - 0.5) * 8;
    this.spawnMobAt(kind, x, z, false);
  }

  public spawnEvilTribeWave(count = 4): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / Math.max(1, count)) * Math.PI * 2;
      const x = this.borderLineX + Math.cos(angle) * 6;
      const z = Math.sin(angle) * 8;
      const w = this.spawnMobAt('evil_tribe', x, z, true);
      if (i % 2 === 0 && this.kingdoms) {
        const tgt = i === 0 ? this.kingdoms.emerald : this.kingdoms.sapphire;
        this.beginMobThrow(w, tgt.centerX, 1, tgt.centerZ, i * 0.25);
      }
    }
    this.evilTerritoryShare = Math.min(40, Math.max(this.evilTerritoryShare + 10, 20));
    soundEngine.playTntFuse(true);
    this.rebuildKingdomBorders();
    this.emitEntityCounts();
    this.callbacks.onEvilTribeWave?.(count);
  }

  public launchCoordinatedRaid(squadSize = 3): void {
    const dist = Math.max(10, this.worldHalfSize - 2);
    const baseAngle = Math.random() * Math.PI * 2;
    const spawned: MobEntity[] = [];
    for (let i = 0; i < squadSize; i++) {
      const spread = (i - (squadSize - 1) / 2) * 0.42;
      const rx = Math.cos(baseAngle + spread) * dist;
      const rz = Math.sin(baseAngle + spread) * dist;
      const r = this.spawnMobAt('gray_raider', rx, rz, true);
      spawned.push(r);
    }
    // Synchronize the squad so they wind up and hurl a coordinated volley together
    const target = this.pickVillageBombTarget();
    spawned.forEach((raider, i) => {
      const offsetAngle = (i / Math.max(1, spawned.length)) * Math.PI * 2;
      const aimX = THREE.MathUtils.clamp(target.x + Math.cos(offsetAngle) * 2.2, -this.worldHalfSize + 2, this.worldHalfSize - 2);
      const aimZ = THREE.MathUtils.clamp(target.z + Math.sin(offsetAngle) * 2.2, -this.worldHalfSize + 2, this.worldHalfSize - 2);
      const aimY = Math.max(1, this.groundHeightAt(aimX, aimZ));
      this.beginMobThrow(raider, aimX, aimY, aimZ, i * 0.14);
    });
    this.raidCoordinatorTimer = 5.2;
    soundEngine.playTntFuse(true);
    this.emitEntityCounts();
    this.callbacks.onRaidLaunched(spawned.length);
  }

  private pickVillageBombTarget(): { x: number; y: number; z: number } {
    const villagers = this.mobs.filter((m) => m.kind === 'villager');
    const golems = this.mobs.filter((m) => m.kind === 'iron_golem');
    const roll = Math.random();

    if (villagers.length > 0 && (roll < 0.55 || this.houseAnchors.length === 0)) {
      const v = villagers[Math.floor(Math.random() * villagers.length)];
      return { x: v.x, y: Math.max(1, v.y), z: v.z };
    }
    if (this.houseAnchors.length > 0 && roll < 0.88) {
      const h = this.houseAnchors[Math.floor(Math.random() * this.houseAnchors.length)];
      return { x: h.x, y: Math.max(1, this.groundHeightAt(h.x, h.z)), z: h.z };
    }
    if (golems.length > 0) {
      const g = golems[Math.floor(Math.random() * golems.length)];
      return { x: g.x, y: Math.max(1, g.y), z: g.z };
    }
    return { x: (Math.random() - 0.5) * 6, y: Math.max(1, this.groundHeightAt(0, 0)), z: (Math.random() - 0.5) * 6 };
  }

  private beginMobThrow(mob: MobEntity, aimX: number, aimY: number, aimZ: number, extraDelay = 0): void {
    mob.aimX = aimX;
    mob.aimY = aimY;
    mob.aimZ = aimZ;
    mob.throwState = 'windup';
    mob.throwTimer = 0.58 + extraDelay;
    if (mob.heldBomb) mob.heldBomb.visible = true;
  }

  private updateHealthBarVisual(mob: MobEntity): void {
    if (!mob.hpBarFill) return;
    const ratio = Math.max(0.001, mob.health / mob.maxHealth);
    mob.hpBarFill.scale.x = ratio;
    const mat = mob.hpBarFill.material as THREE.MeshBasicMaterial;
    if (mob.kind === 'gray_raider' || mob.kind === 'zombie' || mob.kind === 'skeleton') {
      mat.color.set(ratio > 0.5 ? '#ef4444' : '#f97316');
    } else if (ratio > 0.55) {
      mat.color.set(mob.kingdom === 'sapphire' ? '#3b82f6' : '#22c55e');
    } else {
      mat.color.set(ratio > 0.25 ? '#f59e0b' : '#ef4444');
    }
  }

  private damageMob(mob: MobEntity, amount: number): void {
    if (mob.health <= 0) return;
    mob.health = Math.max(0, mob.health - amount);
    mob.hurtFlash = 0.28;
    if (mob.kind === 'villager') mob.panicTimer = Math.max(mob.panicTimer, 2.2);
    if (mob.kind === 'sheep' || mob.kind === 'cow' || mob.kind === 'pig' || mob.kind === 'chicken') {
      mob.fleeTimer = 3.2;
      const fleeAng = Math.random() * Math.PI * 2;
      mob.targetX = THREE.MathUtils.clamp(mob.x + Math.cos(fleeAng) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
      mob.targetZ = THREE.MathUtils.clamp(mob.z + Math.sin(fleeAng) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
    }
    mob.vy = Math.max(mob.vy, mob.kind === 'iron_golem' || mob.kind === 'herobrine' ? 1.8 : 3.2);
    soundEngine.playHurt();
    this.updateHealthBarVisual(mob);

    const snap = this.toSnapshot(mob);
    if (mob.health <= 0) {
      this.spawnDust(
        mob.x,
        mob.y + 0.8,
        mob.z,
        mob.kind === 'herobrine'
          ? 'diamond_block'
          : mob.kind === 'enderman'
            ? 'obsidian'
            : mob.kind === 'gray_raider'
              ? 'deepslate'
              : mob.kind === 'iron_golem'
                ? 'stone'
                : mob.kind === 'zombie'
                  ? 'grass'
                  : 'quartz',
        mob.kind === 'herobrine' ? 32 : 18,
      );
      this.scene.remove(mob.group);
      this.mobs = this.mobs.filter((m) => m.id !== mob.id);
      this.emitEntityCounts();
      if (mob.kind === 'villager') {
        this.callbacks.onVillagerDied(snap);
      } else if (mob.kind === 'herobrine') {
        this.spawnShockwave(mob.x, mob.y + 0.4, mob.z, '#ef4444', 10, 0.75);
        this.strikeLightningAt(mob.x, mob.z, false);
        this.grantPlayerXp(30);
        this.callbacks.onPlayerMineDrop('diamond_block');
        this.callbacks.onPlayerMobKill(mob.kind);
        this.callbacks.onHerobrineDefeated?.();
      } else if (mob.kind === 'gray_raider') {
        this.callbacks.onRaiderDefeated();
        this.grantPlayerXp(6);
        this.callbacks.onPlayerMobKill(mob.kind);
      } else if (mob.kind === 'evil_tribe') {
        this.grantPlayerXp(8);
        this.callbacks.onPlayerMobKill(mob.kind);
        this.evilTerritoryShare = Math.max(0, this.evilTerritoryShare - 6);
        this.rebuildKingdomBorders();
      } else if (
        mob.kind === 'zombie' ||
        mob.kind === 'skeleton' ||
        mob.kind === 'creeper' ||
        mob.kind === 'spider' ||
        mob.kind === 'enderman'
      ) {
        this.grantPlayerXp(mob.kind === 'enderman' ? 10 : mob.kind === 'creeper' ? 6 : 4);
        this.callbacks.onPlayerMobKill(mob.kind);
      }

      // Dynamic territory swing on battle casualties & auto-resolve when 0%/100% or defenders fall
      if (
        this.kingdomRelation === 'war' &&
        (mob.kind === 'villager' || mob.kind === 'iron_golem' || mob.kind === 'soldier' || mob.kind === 'tank')
      ) {
        const fallenKingdom: KingdomId = mob.kingdom === 'sapphire' ? 'sapphire' : 'emerald';
        const swing =
          mob.kind === 'tank'
            ? 14
            : mob.kind === 'iron_golem'
              ? 9
              : mob.kind === 'soldier'
                ? 6
                : 4;
        this.warShareEmerald = THREE.MathUtils.clamp(
          this.warShareEmerald + (fallenKingdom === 'sapphire' ? swing : -swing),
          0,
          100,
        );
        this.emitWarTelemetry(true);

        const isUnit = (m: MobEntity) =>
          m.kind === 'villager' || m.kind === 'iron_golem' || m.kind === 'soldier' || m.kind === 'tank';
        const emeraldAlive = this.mobs.filter((m) => isUnit(m) && (m.kingdom ?? 'emerald') === 'emerald').length;
        const sapphireAlive = this.mobs.filter((m) => isUnit(m) && m.kingdom === 'sapphire').length;
        if (emeraldAlive === 0 && sapphireAlive > 0) {
          this.triggerWarVictory('sapphire');
        } else if (sapphireAlive === 0 && emeraldAlive > 0) {
          this.triggerWarVictory('emerald');
        } else if (this.warShareEmerald >= 100) {
          this.triggerWarVictory('emerald');
        } else if (this.warShareEmerald <= 0) {
          this.triggerWarVictory('sapphire');
        }
      }
    } else if (mob.kind === 'villager' || mob.kind === 'king') {
      this.callbacks.onVillagerHurt(snap);
    }
  }

  private detonateCreeper(creeper: MobEntity): void {
    const cx = Math.round(creeper.x);
    const cy = Math.max(1, Math.round(creeper.y));
    const cz = Math.round(creeper.z);
    const radius = 3.1;
    const removedItems: Array<{ key: string; blockId: BlockId }> = [];

    for (let dx = -Math.ceil(radius); dx <= Math.ceil(radius); dx++) {
      for (let dy = -Math.ceil(radius); dy <= Math.ceil(radius); dy++) {
        for (let dz = -Math.ceil(radius); dz <= Math.ceil(radius); dz++) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > radius) continue;
          const x = cx + dx;
          const y = cy + dy;
          const z = cz + dz;
          if (y <= 0) continue; // Keep bedrock floor intact
          const k = voxelKey(x, y, z);
          const id = this.voxels.get(k);
          if (!id || id === 'obsidian') continue;
          removedItems.push({ key: k, blockId: id });
          this.voxels.delete(k);
          this.popAnims.delete(k);
        }
      }
    }

    if (removedItems.length > 0) {
      this.undoStack.push({ kind: 'remove', items: removedItems });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
    }

    // Green & white explosive shockwave
    const ringGeo = new THREE.RingGeometry(0.4, 1.35, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(creeper.x, creeper.y + 0.3, creeper.z);
    this.scene.add(ring);
    this.shockwaves.push({
      mesh: ring,
      elapsed: 0,
      duration: 0.65,
      maxScale: 5.5,
    });

    this.spawnDust(creeper.x, creeper.y + 0.8, creeper.z, 'grass', 28);
    this.spawnDust(creeper.x, creeper.y + 1.1, creeper.z, 'quartz', 18);
    soundEngine.playBombExplosion();

    // Remove the Creeper itself
    this.scene.remove(creeper.group);
    this.mobs = this.mobs.filter((m) => m.id !== creeper.id);

    // Damage nearby non-undead mobs (Creepers do NOT blow up Zombies or Skeletons!)
    for (const m of [...this.mobs]) {
      if (m.kind === 'zombie' || m.kind === 'skeleton') continue;
      const d = Math.hypot(m.x - creeper.x, m.z - creeper.z);
      if (d <= 4.4) {
        const dmg = m.kind === 'king' ? 4 : Math.max(2, Math.round(9 * (1 - d / 5)));
        this.damageMob(m, dmg);
      }
    }

    // Damage player if nearby in 1st/3rd person
    if (this.cameraMode !== 'orbit' && !this.player.dead) {
      const pd = Math.hypot(this.player.x - creeper.x, this.player.z - creeper.z);
      if (pd <= 4.5) {
        this.damagePlayer(Math.max(2, Math.round(8 * (1 - pd / 5))));
      }
    }

    this.emitEntityCounts();
    this.callbacks.onCreeperExploded?.(removedItems.length);
  }

  public clearEntities(silent = false): void {
    for (const m of this.mobs) this.scene.remove(m.group);
    this.mobs.length = 0;
    for (const t of this.activeTnts) this.scene.remove(t.group);
    this.activeTnts.length = 0;
    for (const ms of this.missiles) {
      this.scene.remove(ms.group);
      if (ms.targetRing) {
        this.scene.remove(ms.targetRing);
        ms.targetRing.geometry.dispose();
        (ms.targetRing.material as THREE.Material).dispose();
      }
    }
    this.missiles.length = 0;
    for (const mc of this.mushroomClouds) {
      this.scene.remove(mc.group);
      mc.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.mushroomClouds.length = 0;
    for (const aa of this.aaTowers) {
      this.scene.remove(aa.group);
    }
    this.aaTowers.length = 0;
    for (const jet of this.militaryJets) {
      this.scene.remove(jet.group);
    }
    this.militaryJets.length = 0;
    for (const tr of this.flakTracers) {
      this.scene.remove(tr.group);
    }
    this.flakTracers.length = 0;
    for (const p of this.projectiles) {
      this.scene.remove(p.group);
      if (p.targetRing) {
        this.scene.remove(p.targetRing);
        p.targetRing.geometry.dispose();
        (p.targetRing.material as THREE.Material).dispose();
      }
    }
    this.projectiles.length = 0;
    for (const bolt of this.lightningBolts) {
      this.scene.remove(bolt.group);
      bolt.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.lightningBolts.length = 0;
    this.clearEyeOrbs();
    this.evilTerritoryShare = 0;
    this.extinguishAllFires(true);
    if (!silent) {
      soundEngine.playBreak();
      this.rebuildKingdomBorders();
      this.emitEntityCounts();
    }
  }

  public setNuclearBlastRadius(radius: number): void {
    this.config = clampConfig({ ...this.config, nuclearBlastRadius: radius });
  }

  public launchNuclearAtPreset(preset: NuclearTargetPreset, radius?: number): void {
    let tx = 0;
    let tz = 0;
    if (preset === 'emerald') {
      tx = this.kingdoms?.emerald.centerX ?? -Math.round(this.worldHalfSize * 0.45);
      tz = this.kingdoms?.emerald.centerZ ?? 0;
    } else if (preset === 'sapphire') {
      tx = this.kingdoms?.sapphire.centerX ?? Math.round(this.worldHalfSize * 0.45);
      tz = this.kingdoms?.sapphire.centerZ ?? 0;
    } else if (preset === 'evil_tribe') {
      const evilMob = this.mobs.find((m) => m.kind === 'evil_tribe');
      tx = evilMob ? Math.round(evilMob.x) : Math.round(this.borderLineX);
      tz = evilMob ? Math.round(evilMob.z) : 0;
    } else {
      tx = Math.round(this.borderLineX);
      tz = 0;
    }
    this.launchNuclearMissile(tx, tz, radius);
  }

  public launchNuclearMissile(tx?: number, tz?: number, radius?: number): void {
    if (!isNuclearUnlocked(this.config)) {
      soundEngine.playBlocked();
      this.callbacks.onNuclearLocked?.();
      return;
    }
    const targetX = tx ?? this.currentHit?.placeCoord.x ?? (this.airplane.flying ? Math.round(this.airplane.x) : 0);
    const targetZ = tz ?? this.currentHit?.placeCoord.z ?? (this.airplane.flying ? Math.round(this.airplane.z) : 0);
    const targetY = Math.max(1, Math.round(this.groundHeightAt(targetX, targetZ)));
    const blastRadius = Math.max(10, Math.min(20, Math.round(radius ?? this.config.nuclearBlastRadius)));

    const startX = targetX + (targetX >= 0 ? -18 : 18);
    const startY = 38;
    const startZ = targetZ - 14;

    const group = buildMissileModel('nuclear');
    group.position.set(startX, startY, startZ);
    this.scene.add(group);

    // Pulsing ground warning ring showing exact blast radius (10–20 blocks)
    const ringGeo = new THREE.RingGeometry(Math.max(1, blastRadius - 0.8), blastRadius, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const targetRing = new THREE.Mesh(ringGeo, ringMat);
    targetRing.position.set(targetX, targetY + 0.35, targetZ);
    this.scene.add(targetRing);

    this.missiles.push({
      id: this.nextEntityId++,
      kind: 'nuclear',
      group,
      startX,
      startY,
      startZ,
      targetX,
      targetY,
      targetZ,
      elapsed: 0,
      duration: 2.0,
      blastRadius,
      targetRing,
    });
    soundEngine.playNuclearSiren();
    this.callbacks.onMissileLaunched('nuclear');
  }

  public launchMissile(kind: 'water' | 'lava', tx?: number, ty?: number, tz?: number): void {
    const targetX = tx ?? this.currentHit?.placeCoord.x ?? (this.airplane.flying ? Math.round(this.airplane.x) : 0);
    const targetZ = tz ?? this.currentHit?.placeCoord.z ?? (this.airplane.flying ? Math.round(this.airplane.z) : 0);
    const targetY = ty ?? Math.max(1, Math.round(this.groundHeightAt(targetX, targetZ)));

    const startX = this.airplane.flying ? this.airplane.x : targetX - 8;
    const startY = this.airplane.flying ? Math.max(targetY + 2, this.airplane.y - 0.5) : 18;
    const startZ = this.airplane.flying ? this.airplane.z : targetZ - 6;

    const group = buildMissileModel(kind);
    group.position.set(startX, startY, startZ);
    this.scene.add(group);

    this.missiles.push({
      id: this.nextEntityId++,
      kind,
      group,
      startX,
      startY,
      startZ,
      targetX,
      targetY,
      targetZ,
      elapsed: 0,
      duration: this.airplane.flying ? 0.58 : 0.85,
    });
    soundEngine.playMissileLaunch();
    this.callbacks.onMissileLaunched(kind);
  }

  private detonateNuclearMissile(missile: MissileEntity): void {
    this.scene.remove(missile.group);
    if (missile.targetRing) {
      this.scene.remove(missile.targetRing);
      missile.targetRing.geometry.dispose();
      (missile.targetRing.material as THREE.Material).dispose();
    }

    const cx = Math.round(missile.targetX);
    const cz = Math.round(missile.targetZ);
    const cy = Math.max(1, Math.round(this.groundHeightAt(cx, cz)));
    const blastRadius = Math.max(10, Math.min(20, Math.round(missile.blastRadius ?? this.config.nuclearBlastRadius)));

    soundEngine.playNuclearBlast();
    this.lightningFlash = 1.6;
    this.shakeIntensity = Math.min(1.6, this.shakeIntensity + 1.35);

    // Double nuclear shockwave rings
    this.spawnShockwave(cx, cy + 0.5, cz, '#fef08a', blastRadius * 1.45, 1.35);
    this.spawnShockwave(cx, cy + 0.8, cz, '#f97316', blastRadius * 1.15, 1.0);

    // Rising procedural mushroom cloud
    const cloudGroup = buildMushroomCloudGroup(cx, cy, cz, blastRadius);
    this.scene.add(cloudGroup);
    this.mushroomClouds.push({
      group: cloudGroup,
      elapsed: 0,
      duration: 5.5,
      scaleFactor: blastRadius / 14,
    });

    // Vaporize non-bedrock blocks inside exact blastRadius (10–20 blocks)
    const removedItems: Array<{ key: string; blockId: BlockId }> = [];
    const rCeil = Math.ceil(blastRadius);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const hDist = Math.hypot(dx, dz);
        if (hDist > blastRadius) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (Math.abs(x) > this.worldHalfSize || Math.abs(z) > this.worldHalfSize) continue;
        for (let y = 1; y <= 36; y++) {
          const dy = y - cy;
          const dist = Math.hypot(dx, dy * 0.72, dz);
          if (dist > blastRadius) continue;
          const key = voxelKey(x, y, z);
          const id = this.voxels.get(key);
          if (!id || id === 'obsidian') continue;
          removedItems.push({ key, blockId: id });
          this.voxels.delete(key);
          this.popAnims.delete(key);
        }
      }
    }

    if (removedItems.length > 0) {
      this.undoStack.push({ kind: 'remove', items: removedItems });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
    }

    // Ignite wooden blocks on the outer scorched rim
    let ignited = 0;
    for (const [key, blockId] of this.voxels.entries()) {
      if (ignited >= 14 || !FLAMMABLE_BLOCKS.has(blockId)) continue;
      const c = parseVoxelKey(key);
      const d = Math.hypot(c.x - cx, c.z - cz);
      if (d >= blastRadius * 0.65 && d <= blastRadius + 3.5) {
        this.igniteBlock(c.x, c.y, c.z, false);
        ignited++;
      }
    }

    this.spawnDust(cx, cy + 2.5, cz, 'glowstone', 38);
    this.spawnDust(cx, cy + 1.5, cz, 'lava', 32);

    // Massive blast damage & knockback to mobs inside radius
    for (const m of [...this.mobs]) {
      const d = Math.hypot(m.x - cx, m.z - cz);
      if (d <= blastRadius + 2) {
        const pushX = d > 0.01 ? (m.x - cx) / d : 1;
        const pushZ = d > 0.01 ? (m.z - cz) / d : 0;
        m.x = THREE.MathUtils.clamp(m.x + pushX * 5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
        m.z = THREE.MathUtils.clamp(m.z + pushZ * 5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
        m.vy = Math.max(m.vy, 7.5);
        const dmg = m.kind === 'king' ? 6 : Math.max(5, Math.round(28 * (1 - d / (blastRadius + 4))));
        this.damageMob(m, dmg);
      }
    }

    // Push player if nearby in survival camera mode
    if (this.cameraMode !== 'orbit' && !this.player.dead) {
      const pd = Math.hypot(this.player.x - cx, this.player.z - cz);
      if (pd <= blastRadius + 1) {
        this.damagePlayer(Math.max(3, Math.round(14 * (1 - pd / (blastRadius + 3)))));
      }
    }

    // Dramatic war territory swing if missile strikes a country's territory during war
    if (this.kingdomRelation === 'war') {
      if (cx < this.borderLineX - 4) {
        this.warShareEmerald = THREE.MathUtils.clamp(this.warShareEmerald - 18, 0, 100);
      } else if (cx > this.borderLineX + 4) {
        this.warShareEmerald = THREE.MathUtils.clamp(this.warShareEmerald + 18, 0, 100);
      }
      this.emitWarTelemetry(true);
      if (this.warShareEmerald >= 100) this.triggerWarVictory('emerald');
      else if (this.warShareEmerald <= 0) this.triggerWarVictory('sapphire');
    }

    this.callbacks.onMissileImpact('nuclear', removedItems.length);
    this.refreshPreview();
  }

  private detonateMissile(missile: MissileEntity): void {
    if (missile.kind === 'nuclear') {
      this.detonateNuclearMissile(missile);
      return;
    }
    this.scene.remove(missile.group);
    const isWater = missile.kind === 'water';
    if (isWater) soundEngine.playWaterSplash();
    else soundEngine.playLavaHiss();

    this.shakeIntensity = Math.min(0.6, this.shakeIntensity + (isWater ? 0.25 : 0.42));

    const waveMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 12),
      new THREE.MeshBasicMaterial({
        color: isWater ? 0x38bdf8 : 0xff6b1a,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    );
    waveMesh.position.set(missile.targetX, missile.targetY, missile.targetZ);
    this.scene.add(waveMesh);
    this.shockwaves.push({
      mesh: waveMesh,
      elapsed: 0,
      duration: 0.6,
      maxScale: 5.5,
    });

    const added: Array<{ key: string; blockId: BlockId }> = [];
    const radius = 2.6;
    const cx = Math.round(missile.targetX);
    const cz = Math.round(missile.targetZ);
    const baseY = Math.max(1, Math.round(this.groundHeightAt(cx, cz)));

    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > radius) continue;
        const x = cx + dx;
        const z = cz + dz;
        if (Math.abs(x) > this.worldHalfSize || Math.abs(z) > this.worldHalfSize) continue;
        const y = Math.max(1, Math.min(20, Math.round(this.groundHeightAt(x, z))));
        const key = voxelKey(x, y, z);
        const existing = this.voxels.get(key);
        const blockId: BlockId = isWater ? 'water' : 'lava';

        // Water & Lava meet -> Obsidian / Cobblestone reaction!
        if (existing === 'lava' && isWater) {
          this.voxels.set(key, 'obsidian');
          continue;
        }
        if (existing === 'water' && !isWater) {
          this.voxels.set(key, 'cobblestone');
          continue;
        }
        if (existing && existing !== blockId) continue;

        this.voxels.set(key, blockId);
        added.push({ key, blockId });
        this.fluidQueue.push({ x, y, z, type: blockId, depth: 0 });
      }
    }

    // Also add one elevated center splash block for dramatic flow
    const centerKey = voxelKey(cx, baseY + 1, cz);
    if (!this.voxels.has(centerKey)) {
      const bId: BlockId = isWater ? 'water' : 'lava';
      this.voxels.set(centerKey, bId);
      added.push({ key: centerKey, blockId: bId });
      this.fluidQueue.push({ x: cx, y: baseY + 1, z: cz, type: bId, depth: 0 });
    }

    if (added.length > 0) {
      this.undoStack.push({ kind: 'add', items: added });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
    }

    this.spawnDust(cx, baseY + 0.8, cz, isWater ? 'water' : 'lava', 30);
    if (isWater) {
      // Water missile extinguishes fires near impact!
      for (const [key, fire] of [...this.activeFires.entries()]) {
        if (Math.hypot(fire.x - cx, fire.z - cz) <= 4.5) {
          this.removeSingleFire(key, true);
        }
      }
    } else {
      this.spawnDust(cx, baseY + 1.2, cz, 'glowstone', 18);
      // Lava missile ignites nearby flammable wooden blocks!
      for (const [key, blockId] of this.voxels.entries()) {
        if (!FLAMMABLE_BLOCKS.has(blockId)) continue;
        const c = parseVoxelKey(key);
        if (Math.hypot(c.x - cx, c.z - cz) <= 4.0) {
          this.igniteBlock(c.x, c.y, c.z, false);
        }
      }
      for (const m of [...this.mobs]) {
        if (Math.hypot(m.x - cx, m.z - cz) < 4.2) {
          this.damageMob(m, 3);
        }
      }
    }
    this.callbacks.onMissileImpact(missile.kind, added.length);
    this.refreshPreview();
  }

  private stepFluidSimulation(): void {
    if (this.fluidQueue.length === 0) return;
    let processed = 0;
    let dirty = false;
    const dirs: Array<[number, number, number]> = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];

    while (this.fluidQueue.length > 0 && processed < 16) {
      const node = this.fluidQueue.shift()!;
      processed++;
      const maxDepth = node.type === 'water' ? 5 : 4;
      if (node.depth >= maxDepth) continue;

      // Fall straight down first if open
      const downY = node.y - 1;
      if (downY >= 1) {
        const downKey = voxelKey(node.x, downY, node.z);
        const downExisting = this.voxels.get(downKey);
        if (!downExisting) {
          this.voxels.set(downKey, node.type);
          this.fluidQueue.push({ x: node.x, y: downY, z: node.z, type: node.type, depth: node.depth + 1 });
          dirty = true;
          continue;
        }
        if ((downExisting === 'water' && node.type === 'lava') || (downExisting === 'lava' && node.type === 'water')) {
          this.voxels.set(downKey, 'cobblestone');
          dirty = true;
          continue;
        }
      }

      // Otherwise flow outward across flat terrain
      for (const [dx, , dz] of dirs) {
        const nx = node.x + dx;
        const nz = node.z + dz;
        if (Math.abs(nx) > this.worldHalfSize || Math.abs(nz) > this.worldHalfSize) continue;
        const nk = voxelKey(nx, node.y, nz);
        const existing = this.voxels.get(nk);
        if (!existing) {
          this.voxels.set(nk, node.type);
          this.fluidQueue.push({ x: nx, y: node.y, z: nz, type: node.type, depth: node.depth + 1 });
          dirty = true;
        } else if (
          (existing === 'water' && node.type === 'lava') ||
          (existing === 'lava' && node.type === 'water')
        ) {
          this.voxels.set(nk, node.type === 'water' ? 'obsidian' : 'cobblestone');
          dirty = true;
        }
      }
    }

    if (dirty) {
      this.rebuildAllInstances();
      this.callbacks.onBlockCountChange(this.voxels.size);
    }
  }

  public dropAtomicTntAt(x: number, y: number, z: number, falling = false): void {
    const { group, coreMat } = buildAtomicTntModel();
    group.position.set(x, y, z);
    this.scene.add(group);
    this.activeTnts.push({
      id: this.nextEntityId++,
      group,
      coreMat,
      x,
      y,
      z,
      vy: falling ? -1.5 : 0,
      fuse: falling ? 3.5 : 2.2,
      maxFuse: falling ? 3.5 : 2.2,
      lastTick: falling ? 3.5 : 2.2,
      nuclear: false,
    });
    soundEngine.playTntFuse(false);
    this.callbacks.onTntArmed();
    for (const m of this.mobs) {
      const dist = Math.hypot(m.x - x, m.z - z);
      if (dist < 9) {
        m.panicTimer = 2.6;
        const angle = Math.atan2(m.x - x, m.z - z);
        m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(angle) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
        m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(angle) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
      }
    }
  }

  public dropAtomicTntNearCenter(): void {
    const target = this.currentHit?.placeCoord ?? { x: 0, y: 1, z: 0 };
    this.dropAtomicTntAt(target.x, Math.max(1, target.y), target.z);
  }

  /** Place or air-drop a heavy hazard-striped Nuclear Bomb (mushroom cloud + double shockwave + crater!) */
  public dropNuclearBombAt(x: number, y: number, z: number, falling = false, radius?: number): void {
    const { group, coreMat } = buildNuclearBombModel();
    group.position.set(x, y, z);
    this.scene.add(group);
    const blastRadius = Math.max(10, Math.min(20, Math.round(radius ?? this.config.nuclearBlastRadius)));
    this.activeTnts.push({
      id: this.nextEntityId++,
      group,
      coreMat,
      x,
      y,
      z,
      vy: falling ? -2.0 : 0,
      fuse: falling ? 4.2 : 2.6,
      maxFuse: falling ? 4.2 : 2.6,
      lastTick: falling ? 4.2 : 2.6,
      nuclear: true,
      blastRadius,
    });
    soundEngine.playNuclearSiren();
    this.callbacks.onTntArmed();
    this.callbacks.onAirDefenseEvent?.({
      kind: 'nuke_dropped',
      kingdom: x < this.borderLineX ? 'emerald' : 'sapphire',
      x: Math.round(x),
      z: Math.round(z),
    });
  }

  /** Manually place a Soldier for a specific country at (x, z) to directly boost its military strength */
  public placeSoldierAt(kingdom: KingdomId, x: number, z: number): void {
    if (this.isKingdomEliminated(kingdom)) return;
    const mob = this.spawnMobAt('soldier', x, z, false, undefined, kingdom);
    const terr = this.kingdoms?.[kingdom];
    mob.homeX = x;
    mob.homeZ = z;
    this.spawnDust(x, Math.max(1, this.groundHeightAt(x, z)) + 0.6, z, kingdom === 'emerald' ? 'oak_leaves' : 'water', 10);
    soundEngine.playClick(true);
    this.emitEntityCounts();
    this.emitWarTelemetry(true);
    this.callbacks.onAirDefenseEvent?.({
      kind: 'soldier_placed',
      kingdom,
      x: Math.round(x),
      z: Math.round(z),
    });
    if (terr && this.showBorders) this.rebuildTerritoryOverlay();
  }

  /** Place a camera-equipped Anti-Aircraft Defense Tower anywhere on the map */
  public placeAaTowerAt(x: number, z: number, forceKingdom?: KingdomId): void {
    const inferred: KingdomId = x < this.borderLineX ? 'emerald' : 'sapphire';
    let owner: KingdomId = forceKingdom ?? inferred;
    if (this.isKingdomEliminated(owner)) {
      const other: KingdomId = owner === 'emerald' ? 'sapphire' : 'emerald';
      if (this.isKingdomEliminated(other)) return;
      owner = other;
    }
    const gy = Math.max(0.5, this.groundHeightAt(x, z));
    const built = buildAaTowerModel(owner);
    built.group.position.set(x, gy, z);
    this.scene.add(built.group);
    this.aaTowers.push({
      id: this.nextEntityId++,
      kingdom: owner,
      ...built,
      x,
      y: gy,
      z,
      yaw: 0,
      pitch: 0.25,
      cooldown: 0,
      lockedTargetId: null,
      alerted: false,
      scanPhase: Math.random() * Math.PI * 2,
      range: 44,
    });
    this.spawnDust(x, gy + 1.0, z, owner === 'emerald' ? 'oak_leaves' : 'diamond_block', 14);
    soundEngine.playGolem();
    this.emitEntityCounts();
    this.emitWarTelemetry(true);
    this.callbacks.onAirDefenseEvent?.({
      kind: 'aa_placed',
      kingdom: owner,
      x: Math.round(x),
      z: Math.round(z),
    });
  }

  /** Launch an armed AI military bomber jet from a country that flies over enemy territory and drops bombs / nuclear bombs */
  public deployMilitaryJet(kingdom: KingdomId, useNuclear = false): void {
    if (this.isKingdomEliminated(kingdom)) return;
    const enemy: KingdomId = kingdom === 'emerald' ? 'sapphire' : 'emerald';
    const homeTerr = this.kingdoms?.[kingdom];
    const enemyTerr = this.kingdoms?.[enemy];
    const startX = homeTerr ? homeTerr.centerX + (kingdom === 'emerald' ? -14 : 14) : kingdom === 'emerald' ? -28 : 28;
    const startZ = (Math.random() - 0.5) * 18;
    const altitude = 15.5 + Math.random() * 3.5;
    const targetX = enemyTerr
      ? enemyTerr.centerX + (Math.random() - 0.5) * 12
      : enemy === 'emerald'
        ? -14
        : 14;
    const targetZ = enemyTerr
      ? enemyTerr.centerZ + (Math.random() - 0.5) * 12
      : (Math.random() - 0.5) * 10;

    const { group, afterburnerMat } = buildMilitaryJetModel(kingdom);
    const yaw = Math.atan2(targetX - startX, targetZ - startZ);
    group.position.set(startX, altitude, startZ);
    group.rotation.set(0, yaw, 0);
    this.scene.add(group);

    this.militaryJets.push({
      id: this.nextEntityId++,
      kingdom,
      group,
      afterburnerMat,
      x: startX,
      y: altitude,
      z: startZ,
      yaw,
      speed: 14.5,
      targetX,
      targetZ,
      hp: 60,
      maxHp: 60,
      bombsLeft: useNuclear ? 1 : 3,
      dropCooldown: 0.4,
      useNuclear,
      returning: false,
      age: 0,
    });
    soundEngine.playJetWhoosh();
    this.emitEntityCounts();
    this.callbacks.onAirDefenseEvent?.({
      kind: 'jet_launched',
      kingdom,
      x: Math.round(targetX),
      z: Math.round(targetZ),
    });
  }

  /** Put the player in direct control of an armed military aircraft for the chosen country */
  public pilotMilitaryJet(kingdom: KingdomId): void {
    if (this.isKingdomEliminated(kingdom)) return;
    this.airplane.faction = kingdom;
    this.airplane.hp = this.airplane.maxHp;
    this.airplane.underFireTimer = 0;
    const homeTerr = this.kingdoms?.[kingdom];
    this.airplane.x = homeTerr ? homeTerr.centerX : kingdom === 'emerald' ? -16 : 16;
    this.airplane.z = 8;
    this.airplane.y = 14.5;
    this.airplane.yaw = kingdom === 'emerald' ? Math.PI * 0.5 : -Math.PI * 0.5;
    this.airplane.pitch = 0;
    this.airplane.roll = 0;
    this.airplane.speed = 11.5;
    this.toggleFlight(true);
    soundEngine.playJetWhoosh();
    this.callbacks.onFlightChange({
      active: true,
      speed: Math.round(this.airplane.speed * 10) / 10,
      altitude: Math.max(0, Math.round((this.airplane.y - 0.5) * 10) / 10),
      faction: this.airplane.faction,
      hp: this.airplane.hp,
      maxHp: this.airplane.maxHp,
      underFire: false,
    });
  }

  /** Drop a regular Atomic Bomb or a Nuclear Bomb directly from the player's flying aircraft */
  public dropBombFromPlayerAircraft(nuclear = false): void {
    if (!this.airplane.flying) return;
    const bx = Math.round(this.airplane.x);
    const bz = Math.round(this.airplane.z);
    const by = Math.max(2, this.airplane.y - 1.2);
    if (nuclear) {
      this.dropNuclearBombAt(bx, by, bz, true);
    } else {
      this.dropAtomicTntAt(bx, by, bz, true);
      this.callbacks.onAirDefenseEvent?.({
        kind: 'bomb_dropped',
        kingdom: this.airplane.faction,
        x: bx,
        z: bz,
      });
    }
  }

  private detonateAtomicTnt(tnt: AtomicTntEntity): void {
    this.scene.remove(tnt.group);
    soundEngine.playAtomicBoom();
    this.shakeIntensity = Math.min(1.0, this.shakeIntensity + 0.72);

    const waveMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xffaa33, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    waveMesh.position.set(tnt.x, tnt.y, tnt.z);
    this.scene.add(waveMesh);
    this.shockwaves.push({ mesh: waveMesh, elapsed: 0, duration: 0.75, maxScale: 7.5 });

    const radius = 4.1;
    const removed: Array<{ key: string; blockId: BlockId }> = [];
    for (const [key, blockId] of this.voxels.entries()) {
      const c = parseVoxelKey(key);
      if (c.y <= 0) continue;
      if (Math.hypot(c.x - tnt.x, c.y - tnt.y, c.z - tnt.z) <= radius) {
        removed.push({ key, blockId });
      }
    }

    for (const item of removed) {
      this.voxels.delete(item.key);
      this.popAnims.delete(item.key);
    }

    if (removed.length > 0) {
      this.undoStack.push({ kind: 'remove', items: removed });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
    }

    this.spawnDust(tnt.x, tnt.y + 0.4, tnt.z, 'cobblestone', 28);
    this.spawnDust(tnt.x, tnt.y + 0.8, tnt.z, 'glowstone', 22);
    this.spawnDust(tnt.x, tnt.y + 0.5, tnt.z, 'bricks', 18);

    for (const m of [...this.mobs]) {
      const d = Math.hypot(m.x - tnt.x, m.z - tnt.z);
      if (d < 7.5) {
        m.vy = 5.5 + Math.random() * 2.5;
        const dmg = d < 3 ? 8 : d < 5 ? 5 : 2;
        this.damageMob(m, dmg);
      }
    }

    this.callbacks.onTntDetonated(removed.length);
    this.currentHit = this.raycastWorld();
    this.refreshPreview();
  }

  public duplicateFromVoice(): void {
    const fallbackHit = this.currentHit ?? {
      blockId: this.config.selectedBlock,
      coord: { x: 0, y: 1, z: 0 },
      normal: [0, 1, 0] as [number, number, number],
      placeCoord: { x: 0, y: 1, z: 0 },
    };
    this.executeAction(fallbackHit, true);
  }

  public clearPlacedAboveGround(): void {
    const removed: Array<{ key: string; blockId: BlockId }> = [];
    for (const [key, id] of this.voxels.entries()) {
      const c = parseVoxelKey(key);
      if (c.y > 0) removed.push({ key, blockId: id });
    }
    if (removed.length === 0) return;
    for (const item of removed) this.voxels.delete(item.key);
    this.undoStack.push({ kind: 'remove', items: removed });
    this.popAnims.clear();
    this.fluidQueue = [];
    this.extinguishAllFires(true);
    this.rebuildAllInstances();
    this.callbacks.onUndoDepthChange(this.undoStack.length);
    this.callbacks.onBlockCountChange(this.voxels.size);
    this.refreshPreview();
    soundEngine.playBreak();
  }

  public resetCamera(): void {
    if (this.airplane.flying) {
      this.toggleFlight(false);
    }
    this.camGoalPos.copy(DEFAULT_CAM_POS);
    this.camGoalTarget.copy(DEFAULT_TARGET);
    this.resettingCamera = true;
  }

  public undo(): boolean {
    const entry = this.undoStack.pop();
    if (!entry) return false;
    if (entry.kind === 'add') {
      for (const item of entry.items) {
        this.voxels.delete(item.key);
        this.popAnims.delete(item.key);
      }
    } else {
      for (const item of entry.items) this.voxels.set(item.key, item.blockId);
    }
    this.rebuildAllInstances();
    this.callbacks.onUndoDepthChange(this.undoStack.length);
    this.callbacks.onBlockCountChange(this.voxels.size);
    this.refreshPreview();
    soundEngine.playBreak();
    return true;
  }

  private updateOutlineColor(): void {
    const lineMat = this.selectOutline.material as THREE.LineBasicMaterial;
    const faceMat = this.faceHighlight.material as THREE.MeshBasicMaterial;
    if (this.shiftHeld) {
      lineMat.color.set('#38bdf8');
      faceMat.color.set('#38bdf8');
    } else if (this.mode === 'break' || this.mode === 'atomic_tnt' || this.mode === 'lava_missile' || this.mode === 'nuclear_missile' || this.mode === 'flint_steel') {
      lineMat.color.set(this.mode === 'nuclear_missile' ? '#facc15' : this.mode === 'flint_steel' ? '#fb923c' : '#f87171');
      faceMat.color.set(this.mode === 'nuclear_missile' ? '#ef4444' : this.mode === 'flint_steel' ? '#facc15' : '#f87171');
    } else if (this.mode === 'water_missile' || this.mode === 'talk') {
      lineMat.color.set('#38bdf8');
      faceMat.color.set('#38bdf8');
    } else if (this.mode === 'eye_of_ender') {
      lineMat.color.set('#14b8a6');
      faceMat.color.set('#2dd4bf');
    } else if (this.mode === 'villager') {
      lineMat.color.set('#fbbf24');
      faceMat.color.set('#fbbf24');
    } else if (this.mode === 'gray_raider' || this.mode === 'zombie' || this.mode === 'skeleton') {
      lineMat.color.set(this.mode === 'zombie' ? '#84cc16' : this.mode === 'skeleton' ? '#e5e7eb' : '#a1a1aa');
      faceMat.color.set(this.mode === 'zombie' ? '#65a30d' : this.mode === 'skeleton' ? '#f5f5f4' : '#ef4444');
    } else if (this.mode === 'iron_golem' || this.mode === 'airplane') {
      lineMat.color.set('#e5e7eb');
      faceMat.color.set('#e5e7eb');
    } else if (this.mode === 'place') {
      lineMat.color.set('#34d399');
      faceMat.color.set('#34d399');
    } else {
      lineMat.color.set('#141a15');
      faceMat.color.set('#ffffff');
    }
  }

  private rebuildAllInstances(): void {
    this.keyToIndex.clear();
    for (const def of BLOCK_CATALOG) {
      this.instanceMeta.get(def.id)!.length = 0;
    }

    for (const [key, blockId] of this.voxels.entries()) {
      const meta = this.instanceMeta.get(blockId);
      const mesh = this.instancedMeshes.get(blockId);
      if (!meta || !mesh || meta.length >= MAX_INSTANCES_PER_BLOCK) continue;
      const { x, y, z } = parseVoxelKey(key);
      const idx = meta.length;
      meta.push({ key, x, y, z });
      this.keyToIndex.set(key, { blockId, index: idx });
      _mat4.makeTranslation(x, y, z);
      mesh.setMatrixAt(idx, _mat4);
    }

    for (const def of BLOCK_CATALOG) {
      const mesh = this.instancedMeshes.get(def.id)!;
      const meta = this.instanceMeta.get(def.id)!;
      mesh.count = meta.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }

  private appendInstance(key: string, blockId: BlockId, x: number, y: number, z: number, scale = 1): boolean {
    const mesh = this.instancedMeshes.get(blockId);
    const meta = this.instanceMeta.get(blockId);
    if (!mesh || !meta || meta.length >= MAX_INSTANCES_PER_BLOCK) return false;
    const idx = meta.length;
    meta.push({ key, x, y, z });
    this.keyToIndex.set(key, { blockId, index: idx });
    _pos.set(x, y, z);
    _quat.identity();
    _scale.setScalar(scale);
    _mat4.compose(_pos, _quat, _scale);
    mesh.setMatrixAt(idx, _mat4);
    mesh.count = meta.length;
    mesh.instanceMatrix.needsUpdate = true;
    return true;
  }

  private spawnDust(x: number, y: number, z: number, blockId: BlockId, count = 10): void {
    const hex = BLOCK_MAP[blockId]?.swatch ?? '#9e8569';
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 0.7,
        y: y + (Math.random() - 0.5) * 0.7,
        z: z + (Math.random() - 0.5) * 0.7,
        vx: (Math.random() - 0.5) * 3.8,
        vy: 1.5 + Math.random() * 3.4,
        vz: (Math.random() - 0.5) * 3.8,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.28,
        size: 0.08 + Math.random() * 0.11,
        color: new THREE.Color(hex).offsetHSL(0, 0, (Math.random() - 0.5) * 0.14),
      });
    }
  }

  private getCameraHorizontalDir(): [number, number, number] {
    this.camera.getWorldDirection(_camDir);
    _camDir.y = 0;
    if (_camDir.lengthSq() < 1e-4) return [0, 0, -1];
    _camDir.normalize();
    return [_camDir.x, 0, _camDir.z];
  }

  private raycastEntityClick(): { type: 'mob'; mob: MobEntity } | { type: 'airplane' } | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const planeHits = this.raycaster.intersectObjects(this.airplane.hitMeshes, false);
    if (planeHits.length > 0 && !this.airplane.flying) {
      return { type: 'airplane' };
    }

    const mobMeshes = this.mobs.flatMap((m) => m.hitMeshes);
    if (mobMeshes.length > 0) {
      const mobHits = this.raycaster.intersectObjects(mobMeshes, false);
      if (mobHits.length > 0) {
        const mobId = mobHits[0].object.userData.mobId as number;
        const found = this.mobs.find((m) => m.id === mobId);
        if (found) {
          return { type: 'mob', mob: found };
        }
      }
    }
    return null;
  }

  private raycastWorld(): typeof this.currentHit {
    const meshes = Array.from(this.instancedMeshes.values()).filter((m) => m.count > 0);
    if (meshes.length === 0) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;

    const hit = hits[0];
    if (hit.instanceId === undefined || !hit.face) return null;
    const blockId = hit.object.userData.blockId as BlockId;
    const meta = this.instanceMeta.get(blockId)?.[hit.instanceId];
    if (!meta) return null;

    const n = hit.face.normal;
    const nx = Math.round(n.x);
    const ny = Math.round(n.y);
    const nz = Math.round(n.z);

    return {
      blockId,
      coord: { x: meta.x, y: meta.y, z: meta.z },
      normal: [nx, ny, nz],
      placeCoord: { x: meta.x + nx, y: meta.y + ny, z: meta.z + nz },
    };
  }

  private getEffectiveBlock(hitBlock: BlockId): BlockId {
    if (this.mode === 'place') return this.config.selectedBlock;
    return this.config.matchTargetBlock ? hitBlock : this.config.selectedBlock;
  }

  private refreshPreview(): void {
    const hit = this.currentHit;
    if (!hit || this.airplane.flying) {
      this.selectOutline.visible = false;
      this.faceHighlight.visible = false;
      this.previewMesh.count = 0;
      this.previewCount = 0;
      this.callbacks.onHoverChange(null);
      return;
    }

    this.selectOutline.visible = true;
    this.selectOutline.position.set(hit.coord.x, hit.coord.y, hit.coord.z);

    this.faceHighlight.visible = true;
    this.faceHighlight.position.set(
      hit.coord.x + hit.normal[0] * 0.506,
      hit.coord.y + hit.normal[1] * 0.506,
      hit.coord.z + hit.normal[2] * 0.506,
    );
    this.faceHighlight.lookAt(
      this.faceHighlight.position.x + hit.normal[0],
      this.faceHighlight.position.y + hit.normal[1],
      this.faceHighlight.position.z + hit.normal[2],
    );

    this.updateOutlineColor();

    if (this.mode !== 'duplicate' && this.mode !== 'place') {
      this.previewMesh.count = 0;
      this.previewCount = 0;
      this.callbacks.onHoverChange({
        blockId: hit.blockId,
        coord: hit.coord,
        placeCoord: hit.placeCoord,
        normal: hit.normal,
        previewCount: 0,
        reroutedCount: 0,
        blockedOut: false,
        effectiveBlock: hit.blockId,
      });
      return;
    }

    const effectiveBlock = this.getEffectiveBlock(hit.blockId);
    const plan = planDuplication({
      anchor: this.mode === 'place' ? hit.placeCoord : hit.coord,
      faceNormal: hit.normal,
      occupied: this.voxels,
      blockId: effectiveBlock,
      config: this.config,
      cameraDir: this.getCameraHorizontalDir(),
      includeAnchor: this.mode === 'place',
    });

    const limit = Math.min(plan.placements.length, HARD_MAX_BLOCKS);
    for (let i = 0; i < limit; i++) {
      const p = plan.placements[i];
      _mat4.makeTranslation(p.x, p.y, p.z);
      this.previewMesh.setMatrixAt(i, _mat4);
      _color.set(p.rerouted ? '#fbbf24' : '#34d399');
      this.previewMesh.setColorAt(i, _color);
    }
    this.previewMesh.count = limit;
    this.previewCount = limit;
    this.previewMesh.instanceMatrix.needsUpdate = true;
    if (this.previewMesh.instanceColor) this.previewMesh.instanceColor.needsUpdate = true;

    this.callbacks.onHoverChange({
      blockId: hit.blockId,
      coord: hit.coord,
      placeCoord: hit.placeCoord,
      normal: hit.normal,
      previewCount: plan.placements.length,
      reroutedCount: plan.reroutedCount,
      blockedOut: plan.blockedOut,
      effectiveBlock,
    });
  }

  private executeAction(hit: NonNullable<typeof this.currentHit>, forcePlace = false): void {
    const activeMode: InteractionMode = forcePlace ? 'place' : this.mode;

    if (activeMode === 'airplane') {
      this.toggleFlight(true);
      return;
    }
    if (activeMode === 'eye_of_ender') {
      this.launchEyeOfEnder(hit.placeCoord.x, hit.placeCoord.y + 1.4, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'water_missile') {
      this.launchMissile('water', hit.placeCoord.x, hit.placeCoord.y, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'lava_missile') {
      this.launchMissile('lava', hit.placeCoord.x, hit.placeCoord.y, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'nuclear_missile') {
      this.launchNuclearMissile(hit.placeCoord.x, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'nuclear_bomb') {
      this.dropNuclearBombAt(hit.placeCoord.x, Math.max(1, hit.placeCoord.y), hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'atomic_tnt') {
      this.dropAtomicTntAt(hit.placeCoord.x, Math.max(1, hit.placeCoord.y), hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'soldier_emerald') {
      this.placeSoldierAt('emerald', hit.placeCoord.x, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'soldier_sapphire') {
      this.placeSoldierAt('sapphire', hit.placeCoord.x, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'aa_tower') {
      this.placeAaTowerAt(hit.placeCoord.x, hit.placeCoord.z);
      return;
    }
    if (activeMode === 'villager') {
      this.spawnMobAt('villager', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'iron_golem') {
      this.spawnMobAt('iron_golem', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'flint_steel') {
      this.igniteBlock(hit.coord.x, hit.coord.y, hit.coord.z, true);
      return;
    }
    if (activeMode === 'gray_raider') {
      this.spawnMobAt('gray_raider', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'zombie') {
      this.spawnMobAt('zombie', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'skeleton') {
      this.spawnMobAt('skeleton', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'creeper') {
      this.spawnMobAt('creeper', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'spider') {
      this.spawnMobAt('spider', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'enderman') {
      this.spawnMobAt('enderman', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'herobrine') {
      this.spawnMobAt('herobrine', hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'sheep' || activeMode === 'cow' || activeMode === 'pig' || activeMode === 'chicken' || activeMode === 'wolf') {
      this.spawnMobAt(activeMode, hit.placeCoord.x, hit.placeCoord.z, false);
      return;
    }
    if (activeMode === 'evil_tribe') {
      this.spawnMobAt('evil_tribe', hit.placeCoord.x, hit.placeCoord.z, false);
      this.evilTerritoryShare = Math.min(40, Math.max(this.evilTerritoryShare + 4, 12));
      this.rebuildKingdomBorders();
      return;
    }
    if (activeMode === 'king') {
      const king = this.spawnMobAt('king', hit.placeCoord.x, hit.placeCoord.z, false, undefined, 'emerald');
      this.kingEntityId = king.id;
      return;
    }
    if (activeMode === 'talk') {
      const nearest = this.getFirstVillagerSnapshot() ?? this.getKingSnapshot();
      if (nearest) this.callbacks.onVillagerSelect(nearest);
      return;
    }

    if (activeMode === 'break') {
      if (hit.coord.y === 0) {
        soundEngine.playBlocked();
        this.callbacks.onBlocked('bedrock');
        return;
      }
      const key = voxelKey(hit.coord.x, hit.coord.y, hit.coord.z);
      const existing = this.voxels.get(key);
      if (!existing) return;
      this.voxels.delete(key);
      this.popAnims.delete(key);
      this.undoStack.push({ kind: 'remove', items: [{ key, blockId: existing }] });
      this.spawnDust(hit.coord.x, hit.coord.y, hit.coord.z, existing, 12);
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
      this.callbacks.onPlayerMineDrop(existing);
      this.grantPlayerXp(1);
      soundEngine.playBreak();
      this.currentHit = this.raycastWorld();
      this.refreshPreview();
      return;
    }

    const startTime = performance.now();
    const effectiveBlock = activeMode === 'place' ? this.config.selectedBlock : this.getEffectiveBlock(hit.blockId);

    const plan = planDuplication({
      anchor: activeMode === 'place' ? hit.placeCoord : hit.coord,
      faceNormal: hit.normal,
      occupied: this.voxels,
      blockId: effectiveBlock,
      config: this.config,
      cameraDir: this.getCameraHorizontalDir(),
      includeAnchor: activeMode === 'place',
    });

    if (plan.placements.length === 0) {
      soundEngine.playBlocked();
      this.callbacks.onBlocked('no_space');
      return;
    }

    const addedItems: Array<{ key: string; blockId: BlockId }> = [];
    const total = plan.placements.length;
    const isWave = this.config.animationSpeed === 'wave' && !this.isSoftwareGl;
    const waveSpread = Math.min(0.55, total * 0.008);

    for (let i = 0; i < total; i++) {
      const p = plan.placements[i];
      const key = voxelKey(p.x, p.y, p.z);
      if (this.voxels.has(key)) continue;
      this.voxels.set(key, effectiveBlock);
      if (effectiveBlock === 'water' || effectiveBlock === 'lava') {
        this.fluidQueue.push({ x: p.x, y: p.y, z: p.z, type: effectiveBlock, depth: 0 });
      }
      const initialScale = isWave ? 0.05 : 1;
      const ok = this.appendInstance(key, effectiveBlock, p.x, p.y, p.z, initialScale);
      if (!ok) continue;
      addedItems.push({ key, blockId: effectiveBlock });
      if (isWave) {
        this.popAnims.set(key, {
          key,
          blockId: effectiveBlock,
          x: p.x,
          y: p.y,
          z: p.z,
          delay: (i / Math.max(1, total)) * waveSpread,
          elapsed: 0,
          duration: 0.16,
        });
      }
    }

    const mesh = this.instancedMeshes.get(effectiveBlock);
    if (mesh) mesh.computeBoundingSphere();

    if (addedItems.length > 0) {
      this.undoStack.push({ kind: 'add', items: addedItems });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.spawnDust(hit.coord.x, hit.coord.y + 0.35, hit.coord.z, effectiveBlock, Math.min(18, 6 + Math.floor(total / 12)));
      soundEngine.playDuplicateBurst(addedItems.length, plan.reroutedCount);
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
      this.callbacks.onOperationComplete({
        blockId: effectiveBlock,
        placed: addedItems.length,
        requested: plan.requested,
        rerouted: plan.reroutedCount,
        pattern: this.config.pattern,
        durationMs: Math.max(1, Math.round(performance.now() - startTime)),
      });
    }

    this.currentHit = this.raycastWorld();
    this.refreshPreview();
  }

  private handlePointerMove(e: PointerEvent): void {
    // Authentic First-Person / Third-Person mouse look (Pointer Lock OR drag fallback)
    if (this.cameraMode !== 'orbit' && !this.airplane.flying && !this.player.dead) {
      if (this.pointerLocked || this.fpDragActive) {
        const sens = this.pointerLocked ? 0.0024 : 0.0052;
        this.player.yaw -= e.movementX * sens;
        this.player.pitch = THREE.MathUtils.clamp(
          this.player.pitch - e.movementY * sens,
          -1.42,
          1.42,
        );
      }
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    if (this.cameraMode === 'first_person') {
      this.pointer.set(0, 0);
    } else {
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    if (this.shiftHeld !== e.shiftKey) this.shiftHeld = e.shiftKey;

    const now = performance.now();
    if (now - this.lastRaycastTime < 28) return;
    this.lastRaycastTime = now;

    this.currentHit = this.raycastWorld();
    this.refreshPreview();
  }

  private handlePointerDown(e: PointerEvent): void {
    this.isPointerDown = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey };
    if (this.cameraMode !== 'orbit' && !this.airplane.flying && !this.player.dead) {
      this.fpDragActive = true;
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (this.cameraMode === 'first_person') {
      this.pointer.set(0, 0);
    } else {
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }
    this.currentHit = this.raycastWorld();
  }

  private handlePointerUp(e: PointerEvent): void {
    this.fpDragActive = false;
    if (!this.isPointerDown) return;
    this.isPointerDown = false;
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (moved > 8) return;

    // Engage optional pointer lock smoothly in First-Person when clicking canvas
    if (
      this.cameraMode === 'first_person' &&
      !this.pointerLocked &&
      !this.airplane.flying &&
      !this.player.dead &&
      e.button === 0 &&
      !e.shiftKey
    ) {
      try {
        this.renderer.domElement.requestPointerLock?.();
      } catch {
        // Fallback drag-to-look stays active if iframe disallows pointer lock
      }
    }

    if (e.button === 1 && this.currentHit) {
      this.callbacks.onPickBlock(this.currentHit.blockId);
      soundEngine.playClick(true);
      return;
    }

    if (e.shiftKey || this.pointerDownPos.shift) {
      soundEngine.playClick(true);
      this.callbacks.onShiftActivate(this.currentHit ? this.currentHit.blockId : null);
      return;
    }

    // Swing animation in player views
    if (this.cameraMode !== 'orbit' && !this.player.dead) {
      this.player.swingTimer = 0.24;
      soundEngine.playSwordSwing();
    }

    // While flying, left-click fires active missile or drops bomb/nuke
    if (this.airplane.flying) {
      if (this.mode === 'lava_missile') this.launchMissile('lava');
      else if (this.mode === 'water_missile') this.launchMissile('water');
      else if (this.mode === 'nuclear_missile') this.launchNuclearMissile(Math.round(this.airplane.x), Math.round(this.airplane.z));
      else if (this.mode === 'nuclear_bomb') this.dropBombFromPlayerAircraft(true);
      else this.dropBombFromPlayerAircraft(false);
      return;
    }

    // Check direct click on Villager, Hostile Mob, or parked Airplane first
    const entityHit = this.raycastEntityClick();
    if (entityHit && e.button === 0) {
      if (entityHit.type === 'airplane' && (this.mode === 'airplane' || this.mode === 'duplicate')) {
        this.toggleFlight(true);
        return;
      }
      if (entityHit.type === 'mob') {
        const mob = entityHit.mob;
        const toolDmg = TOOL_STATS[this.player.heldTool].damage;
        if (this.mode === 'break' || (this.cameraMode !== 'orbit' && mob.kind !== 'villager' && mob.kind !== 'king')) {
          this.damageMob(mob, mob.kind === 'villager' || mob.kind === 'king' ? 2 : toolDmg);
          return;
        }
        if (this.mode === 'flint_steel') {
          this.igniteBlock(Math.round(mob.x), Math.max(0, Math.round(mob.y - 0.5)), Math.round(mob.z), true);
          this.damageMob(mob, 2);
          return;
        }
        if ((mob.kind === 'villager' || mob.kind === 'king') && (this.mode === 'talk' || this.mode === 'duplicate')) {
          if (mob.kind === 'king') soundEngine.playRoyalFanfare();
          else soundEngine.playVillager();
          this.callbacks.onVillagerSelect(this.toSnapshot(mob));
          return;
        }
      }
    }

    if (!this.currentHit) return;

    if (e.button === 2) {
      this.executeAction(this.currentHit, true);
    } else if (e.button === 0) {
      this.executeAction(this.currentHit, false);
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const now = performance.now();
    // Double-tap Space to toggle Minecraft Creative Flight in 1st/3rd person
    if (e.code === 'Space' && !e.repeat && this.cameraMode !== 'orbit' && !this.airplane.flying) {
      if (now - this.lastSpaceTapTime < 300) {
        this.togglePlayerFlight();
        this.lastSpaceTapTime = 0;
      } else {
        this.lastSpaceTapTime = now;
      }
    }
    // Double-tap W to Sprint
    if (e.code === 'KeyW' && !e.repeat && this.cameraMode !== 'orbit') {
      if (now - this.lastWTapTime < 280) {
        this.player.sprinting = true;
      }
      this.lastWTapTime = now;
    }
    this.keys.add(e.code);
    if (this.airplane.flying && !e.repeat) {
      if (e.code === 'KeyB') this.dropBombFromPlayerAircraft(false);
      else if (e.code === 'KeyN') this.dropBombFromPlayerAircraft(true);
    }
    if (e.key === 'Shift') {
      this.setShiftHeld(true);
      this.refreshPreview();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
    if (e.code === 'KeyW') this.player.sprinting = false;
    if (e.key === 'Shift') {
      this.setShiftHeld(false);
      this.refreshPreview();
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private updateFlight(dt: number): void {
    const p = this.airplane;
    p.propeller.rotation.z += dt * (p.flying ? 28 : 2.5);
    if (!p.flying) return;

    // Throttle W/S
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
      p.speed = Math.min(18, p.speed + dt * 12);
    } else if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
      p.speed = Math.max(3, p.speed - dt * 12);
    } else {
      p.speed = THREE.MathUtils.damp(p.speed, 9.5, 1.5, dt);
    }

    // Steering A/D
    let turn = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) turn += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) turn -= 1;
    p.yaw += turn * dt * 1.9;
    p.roll = THREE.MathUtils.damp(p.roll, -turn * 0.42, 6, dt);

    // Climb / descend Space/Shift
    let climb = 0;
    if (this.keys.has('Space')) climb += 1;
    if (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) climb -= 1;
    p.y += climb * dt * 8.5;
    p.pitch = THREE.MathUtils.damp(p.pitch, -climb * 0.28, 6, dt);

    const floorY = this.groundHeightAt(p.x, p.z) + 0.5;
    p.y = THREE.MathUtils.clamp(p.y, Math.max(1.2, floorY), 32);

    p.x += Math.sin(p.yaw) * p.speed * dt;
    p.z += Math.cos(p.yaw) * p.speed * dt;
    const bound = Math.max(24, this.worldHalfSize + 14);
    p.x = THREE.MathUtils.clamp(p.x, -bound, bound);
    p.z = THREE.MathUtils.clamp(p.z, -bound, bound);

    p.group.position.set(p.x, p.y, p.z);
    p.group.rotation.order = 'YXZ';
    p.group.rotation.set(p.pitch, p.yaw, p.roll);

    // Smooth chase camera behind airplane
    const dist = 10.5;
    const goalCamX = p.x - Math.sin(p.yaw) * dist;
    const goalCamZ = p.z - Math.cos(p.yaw) * dist;
    const goalCamY = p.y + 4.4;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, goalCamX, 5.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, goalCamY, 5.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, goalCamZ, 5.5, dt);
    _lookTarget.set(p.x + Math.sin(p.yaw) * 4, p.y + 0.8, p.z + Math.cos(p.yaw) * 4);
    this.camera.lookAt(_lookTarget);

    p.underFireTimer = Math.max(0, p.underFireTimer - dt);
    this.flightTelemetryTimer += dt;
    if (this.flightTelemetryTimer > 0.16) {
      this.flightTelemetryTimer = 0;
      this.callbacks.onFlightChange({
        active: true,
        speed: Math.round(p.speed * 10) / 10,
        altitude: Math.max(0, Math.round((p.y - 0.5) * 10) / 10),
        faction: p.faction,
        hp: p.hp,
        maxHp: p.maxHp,
        underFire: p.underFireTimer > 0,
      });
    }
  }

  private isSolidVoxelAt(x: number, y: number, z: number): boolean {
    const id = this.voxels.get(voxelKey(Math.round(x), Math.round(y), Math.round(z)));
    return Boolean(id && id !== 'water' && id !== 'lava');
  }

  private updatePlayer(dt: number): void {
    if (this.cameraMode === 'orbit' || this.airplane.flying) return;
    const p = this.player;
    this.playerTelemetryTimer += dt;
    if (p.hurtCooldown > 0) p.hurtCooldown = Math.max(0, p.hurtCooldown - dt);
    if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);

    if (!p.dead) {
      const fwdInput =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
      const sideInput =
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);

      const sprinting = p.sprinting || this.keys.has('ControlLeft') || this.keys.has('ControlRight');
      const isMoving = fwdInput !== 0 || sideInput !== 0;

      // Forward direction from player yaw (yaw=0 looks toward -Z)
      const sinY = Math.sin(p.yaw);
      const cosY = Math.cos(p.yaw);
      let mx = -sinY * fwdInput + cosY * sideInput;
      let mz = -cosY * fwdInput - sinY * sideInput;
      const mLen = Math.hypot(mx, mz);
      if (mLen > 1e-4) {
        mx /= mLen;
        mz /= mLen;
      }

      const feetBlock = this.voxels.get(voxelKey(Math.round(p.x), Math.floor(p.y + 0.1), Math.round(p.z)));
      const inWater = feetBlock === 'water';
      const inLava = feetBlock === 'lava';

      const baseSpeed = p.flying ? 9.5 : inWater ? 2.8 : sprinting && isMoving ? 6.8 : 4.6;
      const targetVx = mx * baseSpeed;
      const targetVz = mz * baseSpeed;
      p.vx = THREE.MathUtils.damp(p.vx, targetVx, p.flying ? 8 : 14, dt);
      p.vz = THREE.MathUtils.damp(p.vz, targetVz, p.flying ? 8 : 14, dt);

      if (p.flying) {
        const flyY = (this.keys.has('Space') ? 1 : 0) - (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 1 : 0);
        p.vy = THREE.MathUtils.damp(p.vy, flyY * 7.2, 8, dt);
      } else {
        if (inWater) {
          p.vy -= 9.5 * dt;
          if (this.keys.has('Space')) p.vy = 3.8;
          else p.vy = Math.max(-3.0, p.vy);
        } else {
          p.vy -= 24 * dt;
          if (this.keys.has('Space') && p.onGround) {
            p.vy = 8.4;
            p.onGround = false;
            soundEngine.playPlace(0.7);
          }
        }
      }

      // Horizontal move with step-safe voxel collision
      const nextX = THREE.MathUtils.clamp(p.x + p.vx * dt, -this.worldHalfSize + 0.5, this.worldHalfSize - 0.5);
      const blockedX = this.isSolidVoxelAt(nextX, p.y + 0.5, p.z) || this.isSolidVoxelAt(nextX, p.y + 1.45, p.z);
      if (!blockedX) p.x = nextX;
      else p.vx = 0;

      const nextZ = THREE.MathUtils.clamp(p.z + p.vz * dt, -this.worldHalfSize + 0.5, this.worldHalfSize - 0.5);
      const blockedZ = this.isSolidVoxelAt(p.x, p.y + 0.5, nextZ) || this.isSolidVoxelAt(p.x, p.y + 1.45, nextZ);
      if (!blockedZ) p.z = nextZ;
      else p.vz = 0;

      // Vertical physics + landing on voxel tops
      const groundY = Math.max(0.5, this.groundHeightAt(Math.round(p.x), Math.round(p.z)));
      p.y += p.vy * dt;
      if (!p.flying && p.y <= groundY) {
        p.y = groundY;
        p.vy = 0;
        p.onGround = true;
      } else if (p.flying && p.y < 0.5) {
        p.y = 0.5;
        p.vy = 0;
      } else if (p.y > 26) {
        p.y = 26;
        p.vy = 0;
      } else if (!p.flying && p.y > groundY + 0.08) {
        p.onGround = false;
      }

      // Lava hazard damage
      if (inLava) {
        p.lavaTimer += dt;
        if (p.lavaTimer >= 0.7) {
          p.lavaTimer = 0;
          this.damagePlayer(3);
        }
      } else {
        p.lavaTimer = 0;
      }

      // Survival hunger drain & natural health regeneration
      if (!p.flying && isMoving) {
        p.hungerTimer += dt * (sprinting ? 1.8 : 0.7);
        if (p.hungerTimer >= 18) {
          p.hungerTimer = 0;
          p.hunger = Math.max(0, p.hunger - 1);
        }
      }
      if (!p.flying && p.hunger >= 14 && p.health < p.maxHealth) {
        p.regenTimer += dt;
        if (p.regenTimer >= 4.2) {
          p.regenTimer = 0;
          p.health = Math.min(p.maxHealth, p.health + 1);
        }
      } else {
        p.regenTimer = 0;
      }

      // Walk bobbing + footsteps
      const hSpeed = Math.hypot(p.vx, p.vz);
      if (hSpeed > 0.35 && (p.onGround || p.flying)) {
        p.bobPhase += dt * (sprinting ? 13 : 9.5);
        if (p.onGround && !p.flying) {
          p.stepTimer += dt * (sprinting ? 1.45 : 1);
          if (p.stepTimer >= 0.42) {
            p.stepTimer = 0;
            const under = this.voxels.get(voxelKey(Math.round(p.x), Math.max(0, Math.round(p.y - 0.8)), Math.round(p.z)));
            const onStone = under === 'stone' || under === 'cobblestone' || under === 'stone_bricks' || under === 'deepslate';
            soundEngine.playStep(onStone);
          }
        }
      } else {
        p.bobPhase = THREE.MathUtils.damp(p.bobPhase, 0, 8, dt);
      }

      // Smooth FOV sprint boost (classic Minecraft feel)
      const targetFov = sprinting && isMoving ? 78 : 70;
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 9, dt);
        this.camera.updateProjectionMatrix();
      }
    }

    // Update Camera & Avatar transforms
    const eyeY = p.y + 1.62;
    const bobOffset = p.onGround && !p.flying ? Math.sin(p.bobPhase * 2) * 0.04 : 0;

    if (this.cameraMode === 'first_person') {
      this.playerParts.group.visible = false;
      this.fpHandGroup.visible = true;
      this.camera.position.set(p.x, eyeY + bobOffset, p.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.set(p.pitch, p.yaw, 0);

      // First-person held item / arm bob & crisp swing animation
      const swingP = p.swingTimer > 0 ? Math.sin((p.swingTimer / 0.24) * Math.PI) : 0;
      this.fpHandGroup.position.set(
        0.46 + Math.cos(p.bobPhase) * 0.025 - swingP * 0.14,
        -0.38 + Math.abs(Math.sin(p.bobPhase)) * 0.028 - swingP * 0.1,
        -0.68 - swingP * 0.08,
      );
      this.fpHandGroup.rotation.set(-swingP * 0.85, swingP * 0.35, -swingP * 0.25);
    } else {
      // Third-person chase camera behind articulated Steve model
      this.playerParts.group.visible = true;
      this.fpHandGroup.visible = false;
      const pp = this.playerParts;
      pp.group.position.set(p.x, p.y, p.z);
      pp.group.rotation.y = p.yaw + Math.PI; // Model faces +Z, player looks along -Z
      const hSpeed = Math.hypot(p.vx, p.vz);
      const legSwing = hSpeed > 0.3 && !p.flying ? Math.sin(p.bobPhase) * 0.72 : 0;
      const armSwing = p.swingTimer > 0 ? -Math.sin((p.swingTimer / 0.24) * Math.PI) * 1.45 : -legSwing * 0.75;
      pp.leftLeg.rotation.x = legSwing;
      pp.rightLeg.rotation.x = -legSwing;
      pp.leftArm.rotation.x = legSwing * 0.75;
      pp.rightArm.rotation.x = armSwing;
      pp.head.rotation.x = -p.pitch * 0.65;

      const camDist = 5.4;
      const backX = Math.sin(p.yaw) * Math.cos(p.pitch) * camDist;
      const backZ = Math.cos(p.yaw) * Math.cos(p.pitch) * camDist;
      const backY = -Math.sin(p.pitch) * camDist + 1.5;
      const cx = THREE.MathUtils.clamp(p.x + backX, -this.worldHalfSize + 0.5, this.worldHalfSize + 3);
      const cz = THREE.MathUtils.clamp(p.z + backZ, -this.worldHalfSize + 0.5, this.worldHalfSize + 3);
      const cy = Math.max(this.groundHeightAt(Math.round(cx), Math.round(cz)) + 1.2, eyeY + backY);
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(p.x, eyeY - 0.15, p.z);
    }

    // Hurt tint flash on player shirt
    this.playerParts.shirtMat.emissive.set(p.hurtCooldown > 0.42 ? '#dc2626' : '#000000');
    this.playerParts.shirtMat.emissiveIntensity = p.hurtCooldown > 0.42 ? 0.65 : 0;

    this.emitPlayerTelemetry(false);
  }

  private updateKeyboardPan(dt: number): void {
    if (this.airplane.flying || this.cameraMode !== 'orbit') return;
    const moveSpeed = 13 * dt;
    let fwd = 0;
    let side = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) side += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) side -= 1;
    if (fwd === 0 && side === 0) return;

    this.resettingCamera = false;
    this.camera.getWorldDirection(_forward);
    _forward.y = 0;
    if (_forward.lengthSq() < 1e-4) _forward.set(0, 0, -1);
    _forward.normalize();
    _right.crossVectors(_forward, THREE.Object3D.DEFAULT_UP).normalize();

    _pos.set(0, 0, 0);
    _pos.addScaledVector(_forward, fwd * moveSpeed);
    _pos.addScaledVector(_right, side * moveSpeed);
    this.camera.position.add(_pos);
    this.controls.target.add(_pos);
  }

  private updatePopAnimations(dt: number): void {
    if (this.popAnims.size === 0) return;
    const dirtyMeshes = new Set<BlockId>();

    for (const [key, anim] of this.popAnims.entries()) {
      const ref = this.keyToIndex.get(key);
      if (!ref) {
        this.popAnims.delete(key);
        continue;
      }
      if (anim.delay > 0) {
        anim.delay -= dt;
        continue;
      }
      anim.elapsed += dt;
      const t = Math.min(1, anim.elapsed / anim.duration);
      const s = t < 1 ? 0.15 + 0.92 * (1 - Math.pow(1 - t, 3)) + Math.sin(t * Math.PI) * 0.08 : 1;
      const mesh = this.instancedMeshes.get(ref.blockId);
      if (mesh) {
        _pos.set(anim.x, anim.y, anim.z);
        _quat.identity();
        _scale.setScalar(s);
        _mat4.compose(_pos, _quat, _scale);
        mesh.setMatrixAt(ref.index, _mat4);
        dirtyMeshes.add(ref.blockId);
      }
      if (t >= 1) this.popAnims.delete(key);
    }

    for (const blockId of dirtyMeshes) {
      const mesh = this.instancedMeshes.get(blockId);
      if (mesh) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateParticles(dt: number): void {
    if (this.particles.length === 0) {
      if (this.particleMesh.count !== 0) this.particleMesh.count = 0;
      return;
    }
    let write = 0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;
      p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.52) {
        p.y = 0.52;
        p.vy *= -0.25;
      }
      const shrink = 1 - p.life / p.maxLife;
      _pos.set(p.x, p.y, p.z);
      _quat.identity();
      _scale.setScalar(p.size * shrink);
      _mat4.compose(_pos, _quat, _scale);
      this.particleMesh.setMatrixAt(write, _mat4);
      this.particleMesh.setColorAt(write, p.color);
      this.particles[write] = p;
      write++;
    }
    this.particles.length = write;
    this.particleMesh.count = write;
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
  }

  private launchProjectile(
    kind: ProjectileEntity['kind'],
    owner: MobEntity,
    targetX: number,
    targetY: number,
    targetZ: number,
  ): void {
    const startX = owner.x + Math.sin(owner.yaw) * (kind === 'tank_shell' ? 2.1 : 0.55);
    const startY =
      owner.y +
      (kind === 'golem_boulder' ? 2.1 : kind === 'tank_shell' ? 1.35 : kind === 'bullet' || kind === 'plasma_bolt' ? 1.25 : 1.55);
    const startZ = owner.z + Math.cos(owner.yaw) * (kind === 'tank_shell' ? 2.1 : 0.55);
    const dist = Math.hypot(targetX - startX, targetZ - startZ);

    const group =
      kind === 'raider_bomb'
        ? buildBombModel(1.0)
        : kind === 'golem_boulder'
          ? buildBoulderModel()
          : kind === 'skeleton_arrow'
            ? buildArrowModel()
            : kind === 'bullet'
              ? buildBulletModel(false)
              : kind === 'plasma_bolt'
                ? buildBulletModel(true)
                : kind === 'tank_shell'
                  ? buildTankShellModel()
                  : buildStonePebbleModel();
    group.position.set(startX, startY, startZ);
    this.scene.add(group);

    let targetRing: THREE.Mesh | null = null;
    if (kind === 'raider_bomb') {
      targetRing = new THREE.Mesh(
        new THREE.RingGeometry(1.15, 1.55, 24),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      targetRing.rotation.x = -Math.PI / 2;
      targetRing.position.set(targetX, Math.max(0.54, targetY + 0.06), targetZ);
      this.scene.add(targetRing);
      soundEngine.playBombThrow();
    } else if (kind === 'skeleton_arrow') {
      soundEngine.playBowShoot();
    } else if (kind === 'bullet' || kind === 'plasma_bolt') {
      soundEngine.playRifleShot(kind === 'plasma_bolt');
    } else if (kind === 'tank_shell') {
      soundEngine.playTankCannon();
      this.spawnDust(startX, startY, startZ, 'glowstone', 5);
    } else {
      soundEngine.playStoneThrow();
    }

    const duration =
      kind === 'raider_bomb'
        ? THREE.MathUtils.clamp(0.75 + dist * 0.048, 0.85, 1.95)
        : kind === 'bullet' || kind === 'plasma_bolt'
          ? THREE.MathUtils.clamp(0.14 + dist * 0.016, 0.16, 0.48)
          : kind === 'tank_shell'
            ? THREE.MathUtils.clamp(0.28 + dist * 0.022, 0.3, 0.72)
            : kind === 'skeleton_arrow'
              ? THREE.MathUtils.clamp(0.26 + dist * 0.025, 0.28, 0.82)
              : kind === 'golem_boulder'
                ? THREE.MathUtils.clamp(0.45 + dist * 0.032, 0.5, 1.2)
                : THREE.MathUtils.clamp(0.38 + dist * 0.028, 0.4, 0.95);

    this.projectiles.push({
      id: this.nextEntityId++,
      kind,
      ownerId: owner.id,
      ownerKingdom: owner.kingdom,
      group,
      targetRing,
      startX,
      startY,
      startZ,
      targetX,
      targetY,
      targetZ,
      elapsed: 0,
      duration,
      arcHeight:
        kind === 'raider_bomb'
          ? THREE.MathUtils.clamp(3.6 + dist * 0.28, 4.0, 11.5)
          : kind === 'bullet' || kind === 'plasma_bolt'
            ? 0.15
            : kind === 'tank_shell'
              ? THREE.MathUtils.clamp(0.65 + dist * 0.045, 0.7, 1.9)
              : kind === 'skeleton_arrow'
                ? THREE.MathUtils.clamp(0.95 + dist * 0.075, 1.1, 3.0)
                : THREE.MathUtils.clamp(1.8 + dist * 0.14, 2.0, 6.0),
    });
  }

  private detonateRaiderBomb(p: ProjectileEntity): void {
    soundEngine.playBombExplosion();
    this.shakeIntensity = Math.min(0.85, this.shakeIntensity + 0.36);

    const waveMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0xff6b1a,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    );
    waveMesh.position.set(p.targetX, p.targetY + 0.2, p.targetZ);
    this.scene.add(waveMesh);
    this.shockwaves.push({
      mesh: waveMesh,
      elapsed: 0,
      duration: 0.52,
      maxScale: 4.4,
    });

    // Destroy nearby non-bedrock blocks (recorded on undoStack so players can restore anytime!)
    const radius = 2.35;
    const removed: Array<{ key: string; blockId: BlockId }> = [];
    for (const [key, blockId] of this.voxels.entries()) {
      const c = parseVoxelKey(key);
      if (c.y <= 0) continue;
      if (Math.hypot(c.x - p.targetX, c.y - p.targetY, c.z - p.targetZ) <= radius) {
        removed.push({ key, blockId });
      }
    }
    for (const item of removed) {
      this.voxels.delete(item.key);
      this.popAnims.delete(item.key);
    }
    if (removed.length > 0) {
      this.undoStack.push({ kind: 'remove', items: removed });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
      this.refreshPreview();
    }

    this.spawnDust(p.targetX, p.targetY + 0.4, p.targetZ, 'cobblestone', 16);
    this.spawnDust(p.targetX, p.targetY + 0.6, p.targetZ, 'glowstone', 12);
    this.spawnDust(p.targetX, p.targetY + 0.4, p.targetZ, 'lava', 8);

    // Blast damage against Villagers & Iron Golems (minimal friendly fire)
    for (const m of [...this.mobs]) {
      const d = Math.hypot(m.x - p.targetX, m.z - p.targetZ);
      if (d < 4.5) {
        if (m.kind === 'gray_raider') continue;
        m.vy = 4.2 + Math.random() * 1.6;
        const dmg = d < 1.9 ? 3 : d < 3.2 ? 2 : 1;
        this.damageMob(m, m.kind === 'iron_golem' ? Math.max(1, dmg) : dmg);
      }
    }
    this.callbacks.onBombExploded(removed.length);
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      const t = Math.min(1, p.elapsed / p.duration);
      const x = THREE.MathUtils.lerp(p.startX, p.targetX, t);
      const z = THREE.MathUtils.lerp(p.startZ, p.targetZ, t);
      const y = THREE.MathUtils.lerp(p.startY, p.targetY, t) + Math.sin(t * Math.PI) * p.arcHeight;

      const prevX = p.group.position.x;
      const prevY = p.group.position.y;
      const prevZ = p.group.position.z;
      p.group.position.set(x, y, z);
      if (
        p.kind === 'skeleton_arrow' ||
        p.kind === 'bullet' ||
        p.kind === 'plasma_bolt' ||
        p.kind === 'tank_shell'
      ) {
        const dx = x - prevX;
        const dy = y - prevY;
        const dz = z - prevZ;
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.0001) {
          p.group.lookAt(x + dx, y + dy, z + dz);
        }
      } else {
        p.group.rotation.x += dt * (p.kind === 'raider_bomb' ? 11 : 7);
        p.group.rotation.z += dt * 6;
      }

      if ((p.kind === 'raider_bomb' || p.kind === 'tank_shell') && Math.random() < 0.65) {
        this.spawnDust(x, y + 0.2, z, Math.random() < 0.5 ? 'lava' : 'cobblestone', 1);
      }

      if (p.targetRing) {
        const pulse = 0.85 + Math.sin(performance.now() * 0.02) * 0.16;
        p.targetRing.scale.setScalar(pulse * (0.65 + t * 0.45));
        (p.targetRing.material as THREE.MeshBasicMaterial).opacity = 0.25 + t * 0.55;
      }

      if (t >= 1) {
        this.scene.remove(p.group);
        if (p.targetRing) {
          this.scene.remove(p.targetRing);
          p.targetRing.geometry.dispose();
          (p.targetRing.material as THREE.Material).dispose();
        }
        this.projectiles.splice(i, 1);

        if (p.kind === 'raider_bomb') {
          this.detonateRaiderBomb(p);
        } else if (p.kind === 'skeleton_arrow') {
          // Skeleton arrow hits Villagers, Soldiers, Tanks & Iron Golems
          this.spawnDust(p.targetX, p.targetY + 0.6, p.targetZ, 'quartz', 5);
          for (const m of [...this.mobs]) {
            if (m.kind !== 'villager' && m.kind !== 'iron_golem' && m.kind !== 'soldier' && m.kind !== 'tank') continue;
            if (Math.hypot(m.x - p.targetX, m.z - p.targetZ) <= 1.85) {
              const pushAngle = Math.atan2(m.x - p.startX, m.z - p.startZ);
              m.x = THREE.MathUtils.clamp(m.x + Math.sin(pushAngle) * 0.35, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              m.z = THREE.MathUtils.clamp(m.z + Math.cos(pushAngle) * 0.35, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              this.damageMob(m, 2);
              break;
            }
          }
        } else if (p.kind === 'bullet' || p.kind === 'plasma_bolt' || p.kind === 'tank_shell') {
          const tierMeta = getMilitaryTierMeta(getMilitaryTierForYear(this.config.worldYear));
          const isTankShell = p.kind === 'tank_shell';
          const hitRadius = isTankShell ? 3.4 : 1.75;
          const dmg = isTankShell ? tierMeta.tankDmg : tierMeta.soldierDmg;
          if (isTankShell) {
            soundEngine.playBombExplosion();
            this.shakeIntensity = Math.min(0.65, this.shakeIntensity + 0.22);
            this.spawnShockwave(p.targetX, p.targetY + 0.3, p.targetZ, '#f97316', 3.6, 0.42);
            this.spawnDust(p.targetX, p.targetY + 0.5, p.targetZ, 'lava', 8);
            this.spawnDust(p.targetX, p.targetY + 0.5, p.targetZ, 'cobblestone', 10);
          } else {
            this.spawnDust(
              p.targetX,
              p.targetY + 0.65,
              p.targetZ,
              p.kind === 'plasma_bolt' ? 'diamond_block' : 'gold_block',
              4,
            );
          }
          for (const m of [...this.mobs]) {
            const isMonster =
              m.kind === 'gray_raider' ||
              m.kind === 'evil_tribe' ||
              m.kind === 'zombie' ||
              m.kind === 'skeleton' ||
              m.kind === 'creeper' ||
              m.kind === 'spider' ||
              m.kind === 'enderman' ||
              m.kind === 'herobrine';
            const isRivalKingdom =
              this.kingdomRelation === 'war' &&
              (m.kind === 'villager' || m.kind === 'iron_golem' || m.kind === 'soldier' || m.kind === 'tank') &&
              p.ownerKingdom !== undefined &&
              m.kingdom !== p.ownerKingdom;
            if (!isMonster && !isRivalKingdom) continue;
            if (Math.hypot(m.x - p.targetX, m.z - p.targetZ) <= hitRadius) {
              this.damageMob(m, dmg);
              if (!isTankShell) break;
            }
          }
        } else {
          // Defender boulder / pebble impact against hostile monsters AND rival kingdom (only when AT WAR!)
          this.spawnDust(p.targetX, p.targetY + 0.6, p.targetZ, 'stone', p.kind === 'golem_boulder' ? 12 : 6);
          const hitRadius = p.kind === 'golem_boulder' ? 2.4 : 1.75;
          const dmg = p.kind === 'golem_boulder' ? 5 : 2;
          for (const m of [...this.mobs]) {
            const isMonster =
              m.kind === 'gray_raider' ||
              m.kind === 'evil_tribe' ||
              m.kind === 'zombie' ||
              m.kind === 'skeleton';
            const isRivalKingdom =
              this.kingdomRelation === 'war' &&
              (m.kind === 'villager' || m.kind === 'iron_golem' || m.kind === 'soldier' || m.kind === 'tank') &&
              p.ownerKingdom !== undefined &&
              m.kingdom !== p.ownerKingdom;
            if (!isMonster && !isRivalKingdom) continue;
            if (Math.hypot(m.x - p.targetX, m.z - p.targetZ) <= hitRadius) {
              const pushAngle = Math.atan2(m.x - p.startX, m.z - p.startZ);
              m.x = THREE.MathUtils.clamp(m.x + Math.sin(pushAngle) * 0.65, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              m.z = THREE.MathUtils.clamp(m.z + Math.cos(pushAngle) * 0.65, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              this.damageMob(m, dmg);
            }
          }
        }
      }
    }
  }

  private updateMobs(dt: number): void {
    if (this.activeBroadcastOrder) {
      this.activeBroadcastOrder.timer -= dt;
      if (this.activeBroadcastOrder.timer <= 0) this.activeBroadcastOrder = null;
    }

    const raiders = this.mobs.filter((m) => m.kind === 'gray_raider');
    const hostiles = this.mobs.filter(
      (m) =>
        m.kind === 'gray_raider' ||
        m.kind === 'evil_tribe' ||
        m.kind === 'zombie' ||
        m.kind === 'skeleton' ||
        m.kind === 'creeper' ||
        m.kind === 'spider' ||
        m.kind === 'enderman' ||
        m.kind === 'herobrine',
    );
    const defenders = this.mobs.filter(
      (m) =>
        m.kind === 'villager' ||
        m.kind === 'iron_golem' ||
        m.kind === 'soldier' ||
        m.kind === 'tank' ||
        m.kind === 'king' ||
        m.kind === 'wolf',
    );
    const golems = this.mobs.filter((m) => m.kind === 'iron_golem');
    const kings = this.mobs.filter((m) => m.kind === 'king' && m.health > 0);
    const isBrightDay = this.dayTime >= 0.12 && this.dayTime <= 0.42;

    // Coordinated squad volley timer: periodically sync idle Raiders for dramatic barrages
    if (raiders.length > 0) {
      this.raidCoordinatorTimer -= dt;
      if (this.raidCoordinatorTimer <= 0) {
        this.raidCoordinatorTimer = 5.6 + Math.random() * 2.2;
        const volleyTarget = this.pickVillageBombTarget();
        const readyRaiders = raiders.filter((r) => r.throwState === 'idle');
        readyRaiders.forEach((r, idx) => {
          const offsetAngle = (idx / Math.max(1, readyRaiders.length)) * Math.PI * 2;
          const spread = readyRaiders.length > 1 ? 2.0 : 0.4;
          const aimX = THREE.MathUtils.clamp(volleyTarget.x + Math.cos(offsetAngle) * spread, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          const aimZ = THREE.MathUtils.clamp(volleyTarget.z + Math.sin(offsetAngle) * spread, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          this.beginMobThrow(r, aimX, Math.max(1, this.groundHeightAt(aimX, aimZ)), aimZ, idx * 0.16);
        });
      }
    }

    for (const m of [...this.mobs]) {
      const isHostile =
        m.kind === 'gray_raider' ||
        m.kind === 'evil_tribe' ||
        m.kind === 'zombie' ||
        m.kind === 'skeleton' ||
        m.kind === 'creeper' ||
        m.kind === 'spider' ||
        m.kind === 'enderman' ||
        m.kind === 'herobrine';
      const isUndead = m.kind === 'zombie' || m.kind === 'skeleton';

      if (m.panicTimer > 0) m.panicTimer -= dt;
      if (m.attackCooldown > 0) m.attackCooldown -= dt;
      if (m.meleeSwingTimer > 0) m.meleeSwingTimer -= dt;
      if (m.bowTimer && m.bowTimer > 0) m.bowTimer -= dt;
      if (m.cheerTimer && m.cheerTimer > 0) m.cheerTimer -= dt;
      if (m.fleeTimer && m.fleeTimer > 0) m.fleeTimer -= dt;

      if (m.kind === 'creeper' && m.creeperIgnited) {
        // Creeper fuse swelling & rapid white flash managed in Creeper AI below
      } else if (m.hurtFlash > 0) {
        m.hurtFlash -= dt;
        m.group.scale.setScalar(1 + Math.sin(m.hurtFlash * 24) * 0.08);
      } else {
        m.group.scale.setScalar(1);
      }

      // Billboard floating HP bar toward camera
      if (m.hpBarBg && m.hpBarFill) {
        m.hpBarBg.quaternion.copy(this.camera.quaternion);
        m.hpBarFill.quaternion.copy(this.camera.quaternion);
        const show =
          isHostile ||
          m.kind === 'king' ||
          this.kingdomRelation === 'war' ||
          m.health < m.maxHealth ||
          this.mode === 'talk' ||
          this.mode === 'break' ||
          (hostiles.length > 0 && m.kind === 'iron_golem');
        m.hpBarBg.visible = show;
        m.hpBarFill.visible = show;
      }

      // Lava / active fire / undead sunlight burn hazards
      const feetKey = voxelKey(Math.round(m.x), Math.max(1, Math.round(m.y)), Math.round(m.z));
      const belowKey = voxelKey(Math.round(m.x), Math.max(0, Math.round(m.y) - 1), Math.round(m.z));
      const inLava = this.voxels.get(feetKey) === 'lava';
      const inFire = this.activeFires.has(feetKey) || this.activeFires.has(belowKey);
      const inSunlight = isUndead && isBrightDay;

      if (inLava || inFire || inSunlight) {
        m.lavaDamageTimer += dt;
        if (inSunlight && Math.random() < dt * 3.5) {
          this.spawnDust(m.x, m.y + 1.4, m.z, Math.random() < 0.6 ? 'glowstone' : 'lava', 1);
        } else if (inFire && Math.random() < dt * 3.0) {
          this.spawnDust(m.x, m.y + 0.9, m.z, 'lava', 1);
        }
        const interval = inLava ? 1.0 : inFire ? 1.2 : 1.5;
        if (m.lavaDamageTimer >= interval) {
          m.lavaDamageTimer = 0;
          this.damageMob(m, 1);
          if (m.health <= 0) continue;
        }
      } else {
        m.lavaDamageTimer = 0;
      }

      // Multi-phase realistic throwing / bow-draw animation state machine
      if (m.throwState !== 'idle') {
        m.throwTimer -= dt;
        const aimYaw = Math.atan2(m.aimX - m.x, m.aimZ - m.z);
        let dYaw = aimYaw - m.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        m.yaw += dYaw * Math.min(1, dt * 10);

        if (m.throwState === 'windup') {
          if (m.kind === 'skeleton') {
            // Bow draw pose: left arm raised holding bow, right arm pulled back
            m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, -1.55, 12, dt);
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, -1.25, 12, dt);
            if (m.torso) m.torso.rotation.y = THREE.MathUtils.damp(m.torso.rotation.y, 0.28, 10, dt);
          } else {
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, -2.55, 11, dt);
            m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, 0.55, 10, dt);
            if (m.torso) m.torso.rotation.y = THREE.MathUtils.damp(m.torso.rotation.y, -0.28, 9, dt);
            if (m.kind === 'gray_raider' && Math.random() < 0.35) {
              this.spawnDust(m.x, m.y + 1.9, m.z, 'glowstone', 1);
            }
          }
          if (m.throwTimer <= 0) {
            m.throwState = 'release';
            m.throwTimer = 0.14;
            if (m.heldBomb) m.heldBomb.visible = false;
            const projKind: ProjectileEntity['kind'] =
              m.kind === 'gray_raider'
                ? 'raider_bomb'
                : m.kind === 'skeleton'
                  ? 'skeleton_arrow'
                  : m.kind === 'iron_golem'
                    ? 'golem_boulder'
                    : 'villager_stone';
            this.launchProjectile(projKind, m, m.aimX, m.aimY, m.aimZ);
          }
        } else if (m.throwState === 'release') {
          if (m.kind === 'skeleton') {
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, -1.65, 22, dt);
          } else {
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, 1.15, 22, dt);
            if (m.torso) m.torso.rotation.y = THREE.MathUtils.damp(m.torso.rotation.y, 0.32, 18, dt);
          }
          if (m.throwTimer <= 0) {
            m.throwState = 'recover';
            m.throwTimer = 0.28;
          }
        } else if (m.throwState === 'recover') {
          m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, 0, 10, dt);
          m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, 0, 10, dt);
          if (m.torso) m.torso.rotation.y = THREE.MathUtils.damp(m.torso.rotation.y, 0, 10, dt);
          if (m.throwTimer <= 0) {
            m.throwState = 'idle';
            m.attackCooldown =
              m.kind === 'gray_raider'
                ? 3.2 + Math.random() * 1.4
                : m.kind === 'skeleton'
                  ? 2.2 + Math.random() * 0.9
                  : m.kind === 'iron_golem'
                    ? 2.4
                    : 2.9;
          }
        }
      }

      // Faction-specific AI decision making
      let moveSpeed = m.speed;
      if (m.kind === 'gray_raider') {
        // Stay at long range (10–22 blocks) and bombard the village relentlessly!
        const nearestGolem = golems.reduce<MobEntity | null>(
          (best, g) => (!best || Math.hypot(g.x - m.x, g.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? g : best),
          null,
        );
        const golemDist = nearestGolem ? Math.hypot(nearestGolem.x - m.x, nearestGolem.z - m.z) : Infinity;

        if (nearestGolem && golemDist < 7.5) {
          const awayAngle = Math.atan2(m.x - nearestGolem.x, m.z - nearestGolem.z);
          m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(awayAngle) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(awayAngle) * 7, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          moveSpeed = m.speed * 1.25;
        } else {
          const centerDist = Math.hypot(m.x, m.z);
          if (centerDist < 9) {
            const outAngle = Math.atan2(m.x, m.z);
            m.targetX = THREE.MathUtils.clamp(Math.sin(outAngle) * 12, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            m.targetZ = THREE.MathUtils.clamp(Math.cos(outAngle) * 12, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8) {
            const curAngle = Math.atan2(m.z, m.x) + (Math.random() > 0.5 ? 0.55 : -0.55);
            const radius = Math.min(this.worldHalfSize - 1.5, Math.max(11, centerDist));
            m.targetX = THREE.MathUtils.clamp(Math.cos(curAngle) * radius, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            m.targetZ = THREE.MathUtils.clamp(Math.sin(curAngle) * radius, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          }
        }

        if (m.throwState === 'idle' && m.attackCooldown <= 0) {
          const aim = this.pickVillageBombTarget();
          this.beginMobThrow(m, aim.x, aim.y, aim.z, 0);
        }
      } else if (m.kind === 'zombie') {
        // Zombies chase player (in 1st/3rd person) or nearest Villager / Iron Golem and melee attack
        const playerActive = this.cameraMode !== 'orbit' && !this.player.dead && !this.player.flying;
        const playerDist = playerActive ? Math.hypot(this.player.x - m.x, this.player.z - m.z) : Infinity;
        if (playerActive && playerDist < 9.5) {
          m.targetX = this.player.x;
          m.targetZ = this.player.z;
          moveSpeed = m.speed * 1.18;
          if (playerDist < 1.55 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.25;
            m.meleeSwingTimer = 0.28;
            soundEngine.playZombieGroan();
            this.damagePlayer(2);
          }
        } else if (defenders.length > 0) {
          const target = defenders.reduce<MobEntity>(
            (best, d) => (Math.hypot(d.x - m.x, d.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? d : best),
            defenders[0],
          );
          const td = Math.hypot(target.x - m.x, target.z - m.z);
          m.targetX = target.x;
          m.targetZ = target.z;
          moveSpeed = m.speed * 1.15;
          if (td < 1.55 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.25;
            m.meleeSwingTimer = 0.28;
            soundEngine.playZombieGroan();
            this.damageMob(target, 2);
          }
        } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8) {
          m.targetX = THREE.MathUtils.clamp((Math.random() - 0.5) * this.worldHalfSize * 1.2, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          m.targetZ = THREE.MathUtils.clamp((Math.random() - 0.5) * this.worldHalfSize * 1.2, -this.worldHalfSize + 1, this.worldHalfSize - 1);
        }
      } else if (m.kind === 'skeleton') {
        // Skeletons strafe at medium range (6–16 blocks) and shoot arrows at Villagers & Iron Golems
        const nearestGolem = golems.reduce<MobEntity | null>(
          (best, g) => (!best || Math.hypot(g.x - m.x, g.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? g : best),
          null,
        );
        const golemDist = nearestGolem ? Math.hypot(nearestGolem.x - m.x, nearestGolem.z - m.z) : Infinity;

        if (nearestGolem && golemDist < 5.5) {
          const away = Math.atan2(m.x - nearestGolem.x, m.z - nearestGolem.z);
          m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(away) * 5.5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(away) * 5.5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          moveSpeed = m.speed * 1.25;
        } else if (defenders.length > 0) {
          const target = defenders.reduce<MobEntity>(
            (best, d) => (Math.hypot(d.x - m.x, d.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? d : best),
            defenders[0],
          );
          const td = Math.hypot(target.x - m.x, target.z - m.z);
          if (td > 15) {
            m.targetX = target.x;
            m.targetZ = target.z;
          } else if (td < 6.2) {
            const away = Math.atan2(m.x - target.x, m.z - target.z);
            m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(away) * 4, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(away) * 4, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          }
          if (td <= 20 && m.throwState === 'idle' && m.attackCooldown <= 0) {
            this.beginMobThrow(m, target.x, Math.max(1, target.y) + 0.7, target.z, 0);
          }
        }
      } else if (m.kind === 'creeper') {
        // CREEPERS: approach players, villagers, golems, raiders, spiders, or king — hiss, swell, flash & EXPLODE!
        // STRICT RULE: Creepers MUST NOT target or explode when approaching Skeletons or Zombies!
        const creeperTargets = this.mobs.filter(
          (o) =>
            o.id !== m.id &&
            o.health > 0 &&
            o.kind !== 'skeleton' &&
            o.kind !== 'zombie' &&
            o.kind !== 'creeper',
        );
        const playerDist =
          this.cameraMode !== 'orbit' && !this.player.dead
            ? Math.hypot(this.player.x - m.x, this.player.z - m.z)
            : Infinity;

        let closestDist = playerDist;
        let tx = this.player.x;
        let tz = this.player.z;
        for (const o of creeperTargets) {
          const d = Math.hypot(o.x - m.x, o.z - m.z);
          if (d < closestDist) {
            closestDist = d;
            tx = o.x;
            tz = o.z;
          }
        }

        if (closestDist < 18) {
          m.targetX = tx;
          m.targetZ = tz;
          moveSpeed = m.speed * 1.1;
        } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8) {
          m.targetX = THREE.MathUtils.clamp(m.homeX + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.targetZ = THREE.MathUtils.clamp(m.homeZ + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
        }

        if (closestDist <= 3.2) {
          if (!m.creeperIgnited) {
            m.creeperIgnited = true;
            soundEngine.playCreeperHiss();
          }
          m.creeperFuse = (m.creeperFuse ?? 0) + dt;
          const progress = Math.min(1, m.creeperFuse / 1.5);
          const swell = 1 + progress * 0.28 + Math.sin(progress * 26) * 0.04;
          m.group.scale.set(swell, 1 + progress * 0.16, swell);
          if (m.creeperMat) {
            const flash = Math.sin(performance.now() * (0.02 + progress * 0.06)) > 0;
            m.creeperMat.emissive.setHex(flash ? 0xffffff : 0x16a34a);
            m.creeperMat.emissiveIntensity = flash ? 0.9 : 0.2;
          }
          moveSpeed *= 0.25;
          if (m.creeperFuse >= 1.5) {
            this.detonateCreeper(m);
            continue;
          }
        } else if (m.creeperIgnited && closestDist > 5.4) {
          m.creeperIgnited = false;
          m.creeperFuse = Math.max(0, (m.creeperFuse ?? 0) - dt * 2.2);
          m.group.scale.setScalar(1);
          if (m.creeperMat) {
            m.creeperMat.emissive.setHex(0x000000);
            m.creeperMat.emissiveIntensity = 0;
          }
        } else if (!m.creeperIgnited && (m.creeperFuse ?? 0) > 0) {
          m.creeperFuse = Math.max(0, (m.creeperFuse ?? 0) - dt * 1.5);
        }
      } else if (m.kind === 'spider') {
        const playerDist =
          this.cameraMode !== 'orbit' && !this.player.dead
            ? Math.hypot(this.player.x - m.x, this.player.z - m.z)
            : Infinity;
        if (playerDist < 14) {
          m.targetX = this.player.x;
          m.targetZ = this.player.z;
          moveSpeed = m.speed * 1.15;
          if (playerDist < 1.6 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.15;
            soundEngine.playSpiderHiss();
            this.damagePlayer(2);
          }
        } else if (defenders.length > 0) {
          const target = defenders.reduce<MobEntity>(
            (best, d) => (Math.hypot(d.x - m.x, d.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? d : best),
            defenders[0],
          );
          const td = Math.hypot(target.x - m.x, target.z - m.z);
          if (td < 18) {
            m.targetX = target.x;
            m.targetZ = target.z;
            moveSpeed = m.speed * 1.1;
            if (td < 1.7 && m.attackCooldown <= 0) {
              m.attackCooldown = 1.2;
              soundEngine.playSpiderHiss();
              this.damageMob(target, 2);
            }
          } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.9) {
            m.targetX = THREE.MathUtils.clamp(m.homeX + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
            m.targetZ = THREE.MathUtils.clamp(m.homeZ + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          }
        }
      } else if (m.kind === 'evil_tribe') {
        // Evil Tribe actively attacks BOTH Emerald & Sapphire countries, Kings, Villagers, Golems & Player!
        const playerDist =
          this.cameraMode !== 'orbit' && !this.player.dead
            ? Math.hypot(this.player.x - m.x, this.player.z - m.z)
            : Infinity;
        if (playerDist < 12) {
          m.targetX = this.player.x;
          m.targetZ = this.player.z;
          moveSpeed = m.speed * 1.18;
          if (playerDist < 1.8 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.05;
            m.meleeSwingTimer = 0.3;
            soundEngine.playHurt();
            this.damagePlayer(3);
          }
        } else if (defenders.length > 0) {
          const target = defenders.reduce<MobEntity>(
            (best, d) => (Math.hypot(d.x - m.x, d.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? d : best),
            defenders[0],
          );
          const td = Math.hypot(target.x - m.x, target.z - m.z);
          m.targetX = target.x;
          m.targetZ = target.z;
          moveSpeed = m.speed * 1.15;
          // Heavy axe melee up close
          if (td < 2.0 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.15;
            m.meleeSwingTimer = 0.32;
            const prevHp = target.health;
            this.damageMob(target, 3);
            if (prevHp > 0 && target.health <= 0) {
              this.evilTerritoryShare = Math.min(40, this.evilTerritoryShare + 5);
              this.rebuildKingdomBorders();
            }
          } else if (td >= 6 && td <= 22 && m.throwState === 'idle' && m.attackCooldown <= 0) {
            // Hurl a siege bomb toward enemy village defenders to destroy structures & conquer land
            this.beginMobThrow(m, target.x, Math.max(1, target.y), target.z, 0.1);
            m.attackCooldown = 4.6 + Math.random() * 2.0;
          }
        } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.9) {
          m.targetX = THREE.MathUtils.clamp((Math.random() - 0.5) * this.worldHalfSize * 1.4, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.targetZ = THREE.MathUtils.clamp((Math.random() - 0.5) * this.worldHalfSize * 1.2, -this.worldHalfSize + 2, this.worldHalfSize - 2);
        }
      } else if (m.kind === 'herobrine') {
        // Herobrine: forces night darkness, teleports with obsidian bursts, drops TNT & strikes lightning!
        if (m.auraGroup) {
          m.auraGroup.rotation.y += dt * 1.9;
        }
        m.teleportTimer = (m.teleportTimer ?? 5.5) - dt;
        m.abilityTimer = (m.abilityTimer ?? 2.8) - dt;
        const playerDist =
          this.cameraMode !== 'orbit' && !this.player.dead
            ? Math.hypot(this.player.x - m.x, this.player.z - m.z)
            : Infinity;
        const nonHerobrineTargets = defenders.filter((d) => d.health > 0);
        const target =
          nonHerobrineTargets.length > 0
            ? nonHerobrineTargets.reduce<MobEntity>(
                (best, d) => (Math.hypot(d.x - m.x, d.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? d : best),
                nonHerobrineTargets[0],
              )
            : null;

        if (playerDist < 16) {
          m.targetX = this.player.x;
          m.targetZ = this.player.z;
          moveSpeed = m.speed * 1.2;
          if (playerDist < 2.2 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.1;
            soundEngine.playHurt();
            this.damagePlayer(4);
          }
        } else if (target) {
          m.targetX = target.x;
          m.targetZ = target.z;
          moveSpeed = m.speed * 1.1;
          if (Math.hypot(target.x - m.x, target.z - m.z) < 2.4 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.15;
            this.damageMob(target, 5);
          }
        } else if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 1.2) {
          m.targetX = (Math.random() - 0.5) * 18;
          m.targetZ = (Math.random() - 0.5) * 18;
        }

        // Teleportation with eerie obsidian burst
        if (m.teleportTimer <= 0) {
          m.teleportTimer = 5.4 + Math.random() * 2.8;
          this.spawnDust(m.x, m.y + 1.1, m.z, 'obsidian', 14);
          const anchorX = target ? target.x : this.cameraMode !== 'orbit' ? this.player.x : 0;
          const anchorZ = target ? target.z : this.cameraMode !== 'orbit' ? this.player.z : 0;
          const ang = Math.random() * Math.PI * 2;
          const radius = 5 + Math.random() * 5;
          m.x = THREE.MathUtils.clamp(anchorX + Math.cos(ang) * radius, -this.worldHalfSize + 3, this.worldHalfSize - 3);
          m.z = THREE.MathUtils.clamp(anchorZ + Math.sin(ang) * radius, -this.worldHalfSize + 3, this.worldHalfSize - 3);
          m.y = this.groundHeightAt(m.x, m.z);
          this.spawnDust(m.x, m.y + 1.1, m.z, 'obsidian', 14);
          soundEngine.playEndermanTeleport();
        }

        // Destructive Herobrine Powers: 3D Lightning Bolts & TNT drops
        if (m.abilityTimer <= 0) {
          m.abilityTimer = 3.8 + Math.random() * 2.2;
          const strikeTarget =
            target
              ? { x: target.x, z: target.z }
              : this.pickVillageBombTarget();
          if (Math.random() < 0.62) {
            this.strikeLightningAt(
              strikeTarget.x + (Math.random() - 0.5) * 2.5,
              strikeTarget.z + (Math.random() - 0.5) * 2.5,
              true,
            );
          } else {
            const tx = Math.round(strikeTarget.x + (Math.random() - 0.5) * 2);
            const tz = Math.round(strikeTarget.z + (Math.random() - 0.5) * 2);
            const ty = Math.max(1, Math.round(this.groundHeightAt(tx, tz)));
            this.dropAtomicTntAt(tx, ty, tz);
          }
        }
        if (Math.random() < dt * 4.5) {
          this.spawnDust(
            m.x + (Math.random() - 0.5) * 0.9,
            m.y + 0.6 + Math.random() * 1.4,
            m.z + (Math.random() - 0.5) * 0.9,
            Math.random() < 0.65 ? 'obsidian' : 'lava',
            1,
          );
        }
      } else if (m.kind === 'enderman') {
        m.teleportTimer = (m.teleportTimer ?? 5.0) - dt;
        const playerDist =
          this.cameraMode !== 'orbit' && !this.player.dead
            ? Math.hypot(this.player.x - m.x, this.player.z - m.z)
            : Infinity;
        if (playerDist < 9 || m.health < m.maxHealth) {
          if (playerDist < 12) {
            m.targetX = this.player.x;
            m.targetZ = this.player.z;
            moveSpeed = m.speed * 1.55;
            if (playerDist < 2.0 && m.attackCooldown <= 0) {
              m.attackCooldown = 1.0;
              soundEngine.playHurt();
              this.damagePlayer(3);
            }
          } else if (defenders.length > 0) {
            const target = defenders[0];
            m.targetX = target.x;
            m.targetZ = target.z;
            moveSpeed = m.speed * 1.35;
            if (Math.hypot(target.x - m.x, target.z - m.z) < 2.0 && m.attackCooldown <= 0) {
              m.attackCooldown = 1.1;
              this.damageMob(target, 3);
            }
          }
        } else if (m.waitTimer <= 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.9) {
          m.targetX = THREE.MathUtils.clamp(m.x + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.targetZ = THREE.MathUtils.clamp(m.z + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.waitTimer = 1.4 + Math.random() * 2.2;
        }
        if (m.teleportTimer <= 0) {
          m.teleportTimer = 5.5 + Math.random() * 5.0;
          this.spawnDust(m.x, m.y + 1.2, m.z, 'obsidian', 10);
          m.x = THREE.MathUtils.clamp(m.x + (Math.random() - 0.5) * 12, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.z = THREE.MathUtils.clamp(m.z + (Math.random() - 0.5) * 12, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.y = this.groundHeightAt(m.x, m.z);
          this.spawnDust(m.x, m.y + 1.2, m.z, 'obsidian', 10);
          soundEngine.playEndermanTeleport();
        }
      } else if (m.kind === 'wolf') {
        // Loyal Wolf guards villagers & player by chasing nearby hostiles!
        if (m.tailPivot) {
          m.tailPivot.rotation.y = Math.sin(performance.now() * 0.012 + m.id) * 0.35;
        }
        if (hostiles.length > 0) {
          const nearest = hostiles.reduce<MobEntity>(
            (best, r) => (Math.hypot(r.x - m.x, r.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? r : best),
            hostiles[0],
          );
          const d = Math.hypot(nearest.x - m.x, nearest.z - m.z);
          m.targetX = nearest.x;
          m.targetZ = nearest.z;
          moveSpeed = m.speed * 1.45;
          if (d < 1.85 && m.attackCooldown <= 0) {
            m.attackCooldown = 0.85;
            soundEngine.playAnimalSound('wolf');
            this.damageMob(nearest, 4);
          }
        } else if (m.waitTimer <= 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8) {
          m.targetX = THREE.MathUtils.clamp(m.homeX + (Math.random() - 0.5) * 12, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.targetZ = THREE.MathUtils.clamp(m.homeZ + (Math.random() - 0.5) * 12, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.waitTimer = 1.6 + Math.random() * 2.4;
        }
      } else if (m.kind === 'sheep' || m.kind === 'cow' || m.kind === 'pig' || m.kind === 'chicken') {
        // Peaceful farm creatures graze and wander (and flee briefly when hurt!)
        if (m.fleeTimer && m.fleeTimer > 0) {
          moveSpeed = m.speed * 2.1;
        } else if (m.waitTimer <= 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.7) {
          m.targetX = THREE.MathUtils.clamp(m.homeX + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.targetZ = THREE.MathUtils.clamp(m.homeZ + (Math.random() - 0.5) * 14, -this.worldHalfSize + 2, this.worldHalfSize - 2);
          m.waitTimer = 2.0 + Math.random() * 3.8;
        }
      } else if (m.kind === 'king') {
        // Wealthy Royal Ruler serenely patrols inside his castle courtyard & throne room
        const phase = this.getTimePhase(this.dayTime);
        if (phase === 'night') {
          m.targetX = m.homeX;
          m.targetZ = m.homeZ - 2.2;
        } else if (m.waitTimer <= 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.6) {
          m.targetX = m.homeX + (Math.random() - 0.5) * 4.2;
          m.targetZ = m.homeZ + (Math.random() - 0.5) * 3.6;
          m.waitTimer = 2.4 + Math.random() * 2.5;
        }
        // Subtle regal shimmer particles around the Ruler
        if (Math.random() < dt * 1.2) {
          this.spawnDust(m.x + (Math.random() - 0.5) * 0.8, m.y + 1.8, m.z + (Math.random() - 0.5) * 0.8, 'gold_block', 1);
        }
      } else if (m.kind === 'soldier' || m.kind === 'tank') {
        const myKingdom: KingdomId = m.kingdom ?? 'emerald';
        const isTank = m.kind === 'tank';
        const rivalTargets =
          this.kingdomRelation === 'war'
            ? this.mobs.filter(
                (o) =>
                  (o.kind === 'villager' || o.kind === 'iron_golem' || o.kind === 'soldier' || o.kind === 'tank') &&
                  (o.kingdom ?? 'emerald') !== myKingdom &&
                  o.health > 0,
              )
            : [];
        const allEnemies = hostiles.length > 0 || rivalTargets.length > 0 ? [...hostiles, ...rivalTargets] : [];
        const tier = getMilitaryTierForYear(this.config.worldYear);

        if (allEnemies.length > 0) {
          const nearest = allEnemies.reduce<MobEntity>(
            (best, r) => (Math.hypot(r.x - m.x, r.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? r : best),
            allEnemies[0],
          );
          const d = Math.hypot(nearest.x - m.x, nearest.z - m.z);
          const preferRange = isTank ? 15 : 10;
          if (d > preferRange) {
            m.targetX = nearest.x;
            m.targetZ = nearest.z;
            moveSpeed = m.speed * (this.kingdomRelation === 'war' ? 1.35 : 1.15);
          } else {
            m.targetX = m.x;
            m.targetZ = m.z;
          }

          // Smoothly rotate tank turret toward current enemy
          const aimYaw = Math.atan2(nearest.x - m.x, nearest.z - m.z);
          if (isTank && m.turret) {
            let localYaw = aimYaw - m.yaw;
            while (localYaw > Math.PI) localYaw -= Math.PI * 2;
            while (localYaw < -Math.PI) localYaw += Math.PI * 2;
            m.turret.rotation.y = THREE.MathUtils.damp(m.turret.rotation.y, localYaw, 7, dt);
          } else {
            m.yaw = THREE.MathUtils.damp(m.yaw, aimYaw, 8, dt);
          }

          const fireRange = isTank ? 30 : 22;
          if (d <= fireRange && m.attackCooldown <= 0) {
            if (isTank) {
              m.attackCooldown = tier >= 3 ? 2.2 : 2.9;
              this.launchProjectile('tank_shell', m, nearest.x, Math.max(0.8, nearest.y + 0.6), nearest.z);
            } else {
              m.attackCooldown = tier >= 3 ? 0.68 : 0.95;
              this.launchProjectile(
                tier >= 3 ? 'plasma_bolt' : 'bullet',
                m,
                nearest.x,
                Math.max(0.9, nearest.y + 0.8),
                nearest.z,
              );
            }
          }
        } else {
          // Patrol peacefully inside kingdom borders during peacetime
          if (isTank && m.turret) {
            m.turret.rotation.y = THREE.MathUtils.damp(m.turret.rotation.y, 0, 3, dt);
          }
          if (m.waitTimer <= 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8) {
            const terr = this.kingdoms?.[myKingdom];
            if (terr) {
              m.targetX = THREE.MathUtils.clamp(terr.centerX + (Math.random() - 0.5) * 18, terr.minX + 2, terr.maxX - 2);
              m.targetZ = THREE.MathUtils.clamp(terr.centerZ + (Math.random() - 0.5) * 18, terr.minZ + 2, terr.maxZ - 2);
            }
            m.waitTimer = 1.6 + Math.random() * 2.4;
          }
        }
      } else if (m.kind === 'iron_golem') {
        // Iron Golems fight hostile monsters AND rival kingdom units (strictly when player declares WAR)
        const golemKingdom: KingdomId = m.kingdom ?? 'emerald';
        const rivalTargets =
          this.kingdomRelation === 'war'
            ? this.mobs.filter(
                (o) =>
                  (o.kind === 'villager' || o.kind === 'iron_golem' || o.kind === 'soldier' || o.kind === 'tank') &&
                  (o.kingdom ?? 'emerald') !== golemKingdom &&
                  o.health > 0,
              )
            : [];
        const allEnemies = hostiles.length > 0 || rivalTargets.length > 0 ? [...hostiles, ...rivalTargets] : [];

        if (allEnemies.length > 0) {
          const nearest = allEnemies.reduce<MobEntity>(
            (best, r) => (Math.hypot(r.x - m.x, r.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? r : best),
            allEnemies[0],
          );
          const d = Math.hypot(nearest.x - m.x, nearest.z - m.z);
          m.targetX = nearest.x;
          m.targetZ = nearest.z;
          moveSpeed = m.speed * 1.85;

          if (d < 2.35 && m.attackCooldown <= 0) {
            m.attackCooldown = 1.05;
            m.meleeSwingTimer = 0.35;
            const knock = Math.atan2(nearest.x - m.x, nearest.z - m.z);
            nearest.x = THREE.MathUtils.clamp(nearest.x + Math.sin(knock) * 1.1, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            nearest.z = THREE.MathUtils.clamp(nearest.z + Math.cos(knock) * 1.1, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            this.damageMob(nearest, 6);
          } else if (d >= 5.5 && d <= 34 && m.throwState === 'idle' && m.attackCooldown <= 0) {
            this.beginMobThrow(m, nearest.x, Math.max(1, nearest.y), nearest.z, 0);
          }
        }
      } else if (m.kind === 'villager') {
        const myKingdom: KingdomId = m.kingdom ?? 'emerald';
        const rivalTargets =
          this.kingdomRelation === 'war'
            ? this.mobs.filter(
                (o) =>
                  (o.kind === 'villager' || o.kind === 'iron_golem' || o.kind === 'soldier' || o.kind === 'tank') &&
                  (o.kingdom ?? 'emerald') !== myKingdom &&
                  o.health > 0,
              )
            : [];
        const allEnemies = hostiles.length > 0 || rivalTargets.length > 0 ? [...hostiles, ...rivalTargets] : [];

        if (allEnemies.length > 0) {
          // Villagers dodge incoming bombs and follow kingdom orders against monsters & rival kingdom (when at war)
          if (m.sleepBadge) m.sleepBadge.visible = false;
          const incomingBomb = this.projectiles.find(
            (p) => p.kind === 'raider_bomb' && Math.hypot(p.targetX - m.x, p.targetZ - m.z) < 4.5,
          );
          if (incomingBomb) {
            m.activity = 'fleeing';
            const flee = Math.atan2(m.x - incomingBomb.targetX, m.z - incomingBomb.targetZ);
            m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(flee) * 6, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(flee) * 6, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            moveSpeed = m.speed * 1.65;
          } else {
            m.activity = 'defending';
            const nearestEnemy = allEnemies.reduce<MobEntity>(
              (best, r) => (Math.hypot(r.x - m.x, r.z - m.z) < Math.hypot(best.x - m.x, best.z - m.z) ? r : best),
              allEnemies[0],
            );
            const hd = Math.hypot(nearestEnemy.x - m.x, nearestEnemy.z - m.z);
            if (hd < 4.0 && nearestEnemy.kind === 'zombie') {
              m.activity = 'fleeing';
              const away = Math.atan2(m.x - nearestEnemy.x, m.z - nearestEnemy.z);
              m.targetX = THREE.MathUtils.clamp(m.x + Math.sin(away) * 5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              m.targetZ = THREE.MathUtils.clamp(m.z + Math.cos(away) * 5, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              moveSpeed = m.speed * 1.35;
            } else if (this.kingdomRelation === 'war' && hd > 10 && rivalTargets.length > 0) {
              // March forward toward the rival kingdom border to fight!
              m.targetX = nearestEnemy.x;
              m.targetZ = nearestEnemy.z;
              moveSpeed = m.speed * 1.3;
            }
            if (hd <= 17 && m.throwState === 'idle' && m.attackCooldown <= 0) {
              this.beginMobThrow(m, nearestEnemy.x, Math.max(1, nearestEnemy.y), nearestEnemy.z, 0);
            }
            const allyGolems = golems.filter((g) => (g.kingdom ?? 'emerald') === myKingdom);
            if (allyGolems.length > 0 && Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 1.2) {
              const g = allyGolems[0];
              m.targetX = THREE.MathUtils.clamp(g.x + (Math.random() - 0.5) * 4, -this.worldHalfSize + 1, this.worldHalfSize - 1);
              m.targetZ = THREE.MathUtils.clamp(g.z + (Math.random() - 0.5) * 4, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            }
          }
        } else if (myKingdom === 'emerald' && this.workplaces) {
          // Emerald Kingdom Daily Schedule: real profession work at stations during Day/Dawn, sleep at Night
          const phase = this.getTimePhase(this.dayTime);
          const job: VillagerJobId = m.job ?? 'farmer';
          const wp = this.workplaces[job];
          const meta = VILLAGER_JOB_META[job];

          if (phase === 'night' || phase === 'sunset') {
            m.targetX = m.homeX;
            m.targetZ = m.homeZ;
            const distHome = Math.hypot(m.homeX - m.x, m.homeZ - m.z);
            if (distHome < 0.75 && phase === 'night') {
              m.activity = 'sleeping';
              if (m.sleepBadge) {
                m.sleepBadge.visible = true;
                m.sleepBadge.position.y = 2.02 + Math.sin(performance.now() * 0.003 + m.id) * 0.1;
                m.sleepBadge.quaternion.copy(this.camera.quaternion);
              }
            } else {
              m.activity = 'going_home';
              if (m.sleepBadge) m.sleepBadge.visible = false;
            }
          } else {
            if (m.sleepBadge) m.sleepBadge.visible = false;
            const distWork = Math.hypot(wp.standX - m.x, wp.standZ - m.z);
            m.targetX = wp.standX;
            m.targetZ = wp.standZ;
            if (distWork < 0.75) {
              m.activity = 'working';
              const faceYaw = Math.atan2(wp.focusX - m.x, wp.focusZ - m.z);
              let dYaw = faceYaw - m.yaw;
              while (dYaw > Math.PI) dYaw -= Math.PI * 2;
              while (dYaw < -Math.PI) dYaw += Math.PI * 2;
              m.yaw += dYaw * Math.min(1, dt * 7);

              m.workCycleTimer = (m.workCycleTimer ?? meta.workCycleSec) - dt;
              m.workAnimTimer = (m.workAnimTimer ?? 0) + dt;
              m.taskProgress = THREE.MathUtils.clamp(
                (1 - Math.max(0, m.workCycleTimer) / meta.workCycleSec) * 100,
                0,
                100,
              );
              if (m.workCycleTimer <= 0) {
                m.workCycleTimer = meta.workCycleSec * (0.88 + Math.random() * 0.24);
                m.workDoneCount = (m.workDoneCount ?? 0) + 1;
                this.performVillagerJobAction(m, job, wp);
              }
            } else {
              m.activity = 'going_to_work';
            }
          }
        } else {
          // Sapphire Kingdom independent peaceful daily life inside East territory!
          const phase = this.getTimePhase(this.dayTime);
          const terr = this.kingdoms?.sapphire;
          if (phase === 'night' || phase === 'sunset') {
            m.targetX = m.homeX;
            m.targetZ = m.homeZ;
            if (Math.hypot(m.homeX - m.x, m.homeZ - m.z) < 0.85 && phase === 'night') {
              m.activity = 'sleeping';
              if (m.sleepBadge) {
                m.sleepBadge.visible = true;
                m.sleepBadge.position.y = 2.02 + Math.sin(performance.now() * 0.003 + m.id) * 0.1;
                m.sleepBadge.quaternion.copy(this.camera.quaternion);
              }
            } else {
              m.activity = 'going_home';
              if (m.sleepBadge) m.sleepBadge.visible = false;
            }
          } else {
            if (m.sleepBadge) m.sleepBadge.visible = false;
            m.activity = 'wandering';
            if (Math.hypot(m.targetX - m.x, m.targetZ - m.z) < 0.8 && m.waitTimer <= 0) {
              const cx = terr ? terr.centerX : 14;
              const cz = terr ? terr.centerZ : 0;
              m.targetX = terr
                ? THREE.MathUtils.clamp(cx + (Math.random() - 0.5) * 14, terr.minX + 1.5, terr.maxX - 1.5)
                : cx + (Math.random() - 0.5) * 10;
              m.targetZ = terr
                ? THREE.MathUtils.clamp(cz + (Math.random() - 0.5) * 18, terr.minZ + 1.5, terr.maxZ - 1.5)
                : cz + (Math.random() - 0.5) * 10;
              m.waitTimer = 1.6 + Math.random() * 2.2;
            }
          }
        }
      } else if (m.panicTimer > 0) {
        moveSpeed = m.speed * 1.7;
      }

      const dx = m.targetX - m.x;
      const dz = m.targetZ - m.z;
      const dist = Math.hypot(dx, dz);
      const pauseForThrow = m.throwState === 'windup' || m.throwState === 'release';
      const isWorkingVillager = m.kind === 'villager' && m.activity === 'working';
      const isSleepingVillager = m.kind === 'villager' && m.activity === 'sleeping';

      if (dist < 0.35 || pauseForThrow || isWorkingVillager || isSleepingVillager) {
        if (!pauseForThrow && !isWorkingVillager && !isSleepingVillager) m.waitTimer -= dt;
        m.leftLeg.rotation.x = THREE.MathUtils.damp(m.leftLeg.rotation.x, 0, 8, dt);
        m.rightLeg.rotation.x = THREE.MathUtils.damp(m.rightLeg.rotation.x, 0, 8, dt);

        if (isWorkingVillager) {
          const wt = m.workAnimTimer ?? 0;
          const job = m.job ?? 'farmer';
          if (job === 'fisherman') {
            // Calm rod hold with occasional gentle tug
            m.rightArm.rotation.x = -1.05 + Math.sin(wt * 1.4) * 0.08 - (this.fishingDipTimer > 0 ? 0.38 : 0);
            m.leftArm.rotation.x = -0.35;
          } else if (job === 'blacksmith') {
            // Crisp rhythmic anvil hammer strikes
            const strike = Math.pow(Math.abs(Math.sin(wt * 4.2)), 1.6);
            m.rightArm.rotation.x = -0.4 - strike * 1.45;
            m.leftArm.rotation.x = -0.5;
          } else if (job === 'farmer') {
            // Tilling / harvesting hoe sweeps
            m.rightArm.rotation.x = -0.65 - Math.abs(Math.sin(wt * 3.1)) * 0.95;
            m.leftArm.rotation.x = -0.45;
          } else if (job === 'butcher') {
            // Rapid cleaver chopping rhythm
            m.rightArm.rotation.x = -0.7 - Math.abs(Math.sin(wt * 5.2)) * 0.85;
            m.leftArm.rotation.x = -0.5;
          } else {
            // Builder mallet placing strokes
            m.rightArm.rotation.x = -0.9 - Math.abs(Math.sin(wt * 3.6)) * 0.95;
            m.leftArm.rotation.x = -0.4;
          }
          m.head.rotation.y = Math.sin(wt * 1.6) * 0.14;
        } else if (isSleepingVillager) {
          m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, 0.15, 6, dt);
          m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, 0.15, 6, dt);
          m.head.rotation.x = THREE.MathUtils.damp(m.head.rotation.x, 0.38, 6, dt);
        } else if (m.throwState === 'idle' && m.meleeSwingTimer <= 0) {
          if (m.kind === 'zombie') {
            m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, -1.45, 8, dt);
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, -1.45, 8, dt);
          } else {
            m.leftArm.rotation.x = THREE.MathUtils.damp(m.leftArm.rotation.x, 0, 8, dt);
            m.rightArm.rotation.x = THREE.MathUtils.damp(m.rightArm.rotation.x, 0, 8, dt);
          }
          m.head.rotation.x = THREE.MathUtils.damp(m.head.rotation.x, 0, 8, dt);
        }
        if (!isWorkingVillager && !isSleepingVillager) {
          m.head.rotation.y = Math.sin(performance.now() * 0.0012 + m.id) * 0.28;
        }
        if (!pauseForThrow && m.waitTimer <= 0 && m.kind === 'iron_golem' && hostiles.length === 0 && this.kingdomRelation === 'peace') {
          const terr = this.kingdoms?.[m.kingdom ?? 'emerald'];
          if (terr) {
            m.targetX = THREE.MathUtils.clamp(
              terr.centerX + (Math.random() - 0.5) * (terr.maxX - terr.minX) * 0.75,
              terr.minX + 1.5,
              terr.maxX - 1.5,
            );
            m.targetZ = THREE.MathUtils.clamp(
              terr.centerZ + (Math.random() - 0.5) * (terr.maxZ - terr.minZ) * 0.65,
              terr.minZ + 1.5,
              terr.maxZ - 1.5,
            );
          } else {
            const radius = this.worldHalfSize * 0.55;
            m.targetX = THREE.MathUtils.clamp(m.homeX + (Math.random() - 0.5) * radius * 2, -this.worldHalfSize + 1, this.worldHalfSize - 1);
            m.targetZ = THREE.MathUtils.clamp(m.homeZ + (Math.random() - 0.5) * radius * 2, -this.worldHalfSize + 1, this.worldHalfSize - 1);
          }
          m.waitTimer = 1.4 + Math.random() * 2.5;
        }
      } else {
        if (m.throwState === 'idle') {
          const targetYaw = Math.atan2(dx, dz);
          let deltaYaw = targetYaw - m.yaw;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          m.yaw += deltaYaw * Math.min(1, dt * 6);
        }

        const step = Math.min(dist, moveSpeed * dt);
        const nx = m.x + (dx / dist) * step;
        const nz = m.z + (dz / dist) * step;
        const nextGround = this.groundHeightAt(nx, nz);
        if (nextGround - m.y <= 1.25) {
          m.x = THREE.MathUtils.clamp(nx, -this.worldHalfSize + 0.8, this.worldHalfSize - 0.8);
          m.z = THREE.MathUtils.clamp(nz, -this.worldHalfSize + 0.8, this.worldHalfSize - 0.8);
        } else {
          m.targetX = m.homeX + (Math.random() - 0.5) * 4;
          m.targetZ = m.homeZ + (Math.random() - 0.5) * 4;
        }

        m.walkPhase += dt * moveSpeed * 5.2;
        if (m.kind === 'tank' && m.wheelMeshes) {
          m.wheelMeshes.forEach((w) => {
            w.rotation.x += dt * moveSpeed * 3.5;
          });
        }
        const swing = Math.sin(m.walkPhase) * (m.kind === 'villager' ? 0.48 : 0.4);
        if (m.animalLegs && m.animalLegs.length === 4) {
          m.animalLegs[0].rotation.x = swing;
          m.animalLegs[1].rotation.x = -swing;
          m.animalLegs[2].rotation.x = -swing;
          m.animalLegs[3].rotation.x = swing;
        } else {
          m.leftLeg.rotation.x = swing;
          m.rightLeg.rotation.x = -swing;
        }
        if (m.kind === 'spider' && m.spiderLegs) {
          m.spiderLegs.forEach((leg, idx) => {
            leg.rotation.z = (idx % 2 === 0 ? 1 : -1) * (0.28 + Math.sin(m.walkPhase * 1.8 + idx) * 0.16);
            leg.rotation.y = Math.cos(m.walkPhase * 1.8 + idx) * 0.14;
          });
        }
        if (m.kind === 'chicken') {
          m.leftArm.rotation.z = -0.15 - Math.abs(Math.sin(m.walkPhase * 1.8)) * 0.45;
          m.rightArm.rotation.z = 0.15 + Math.abs(Math.sin(m.walkPhase * 1.8)) * 0.45;
        } else if (m.throwState === 'idle' && m.meleeSwingTimer <= 0 && !m.animalLegs) {
          if (m.kind === 'zombie') {
            m.leftArm.rotation.x = -1.45 + Math.sin(m.walkPhase * 0.7) * 0.12;
            m.rightArm.rotation.x = -1.45 - Math.sin(m.walkPhase * 0.7) * 0.12;
          } else if (m.kind === 'herobrine') {
            m.leftArm.rotation.x = -0.25 + Math.sin(performance.now() * 0.005 + m.id) * 0.1;
            m.rightArm.rotation.x = -0.25 - Math.sin(performance.now() * 0.005 + m.id) * 0.1;
          } else if (m.cheerTimer && m.cheerTimer > 0) {
            m.leftArm.rotation.x = -2.4 + Math.sin(performance.now() * 0.015) * 0.35;
            m.rightArm.rotation.x = -2.4 - Math.sin(performance.now() * 0.015) * 0.35;
          } else {
            m.leftArm.rotation.x = -swing * 0.75;
            m.rightArm.rotation.x = swing * 0.75;
          }
        }
        m.head.rotation.x = THREE.MathUtils.damp(m.head.rotation.x, 0, 6, dt);
        m.head.rotation.y = THREE.MathUtils.damp(m.head.rotation.y, 0, 6, dt);
      }

      // Villagers respect and bow to the Castle Ruler whenever nearby (or when ordered by voice!)
      if (m.kind === 'villager' && m.activity !== 'fleeing' && m.activity !== 'defending') {
        const nearKing = kings.find((k) => (k.kingdom ?? 'emerald') === (m.kingdom ?? 'emerald') && Math.hypot(k.x - m.x, k.z - m.z) < 6.5);
        if (nearKing || (m.bowTimer && m.bowTimer > 0)) {
          m.head.rotation.x = THREE.MathUtils.damp(m.head.rotation.x, 0.48, 8, dt);
          if (nearKing && dist <= 0.5) {
            m.yaw = THREE.MathUtils.damp(m.yaw, Math.atan2(nearKing.x - m.x, nearKing.z - m.z), 6, dt);
          }
        }
      }
      if (m.cheerTimer && m.cheerTimer > 0) {
        m.leftArm.rotation.x = -2.4 + Math.sin(performance.now() * 0.018 + m.id) * 0.35;
        m.rightArm.rotation.x = -2.4 - Math.sin(performance.now() * 0.018 + m.id) * 0.35;
      }

      if (m.meleeSwingTimer > 0 && (m.kind === 'iron_golem' || m.kind === 'zombie')) {
        m.leftArm.rotation.x = -1.95;
        m.rightArm.rotation.x = -1.95;
      }

      const groundY = this.groundHeightAt(m.x, m.z);
      if (m.y > groundY + 0.02 || m.vy > 0) {
        m.vy -= 18 * dt;
        m.y += m.vy * dt;
        if (m.y <= groundY) {
          m.y = groundY;
          m.vy = 0;
        }
      } else {
        m.y = THREE.MathUtils.damp(m.y, groundY, 10, dt);
      }
      const hoverOffset =
        m.kind === 'herobrine'
          ? 0.42 + Math.sin(performance.now() * 0.004 + (m.hoverPhase ?? 0)) * 0.22
          : 0;
      m.group.position.set(m.x, m.y + hoverOffset, m.z);
      m.group.rotation.y = m.yaw;
    }
  }

  private updateMissiles(dt: number): void {
    const now = performance.now() * 0.001;
    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const m = this.missiles[i];
      m.elapsed += dt;
      const t = Math.min(1, m.elapsed / m.duration);
      const x = THREE.MathUtils.lerp(m.startX, m.targetX, t);
      const z = THREE.MathUtils.lerp(m.startZ, m.targetZ, t);
      const arc = Math.sin(t * Math.PI) * (m.kind === 'nuclear' ? 22 : 7.5);
      const y = THREE.MathUtils.lerp(m.startY, m.targetY, t) + arc;

      const prevX = m.group.position.x;
      const prevY = m.group.position.y;
      const prevZ = m.group.position.z;
      m.group.position.set(x, y, z);
      m.group.lookAt(x + (x - prevX), y + (y - prevY), z + (z - prevZ));

      if (m.targetRing) {
        const pulse = 0.55 + Math.sin(now * 16) * 0.35;
        const rMat = m.targetRing.material as THREE.MeshBasicMaterial;
        rMat.opacity = pulse;
        rMat.color.setHex(Math.sin(now * 16) > 0 ? 0xef4444 : 0xfacc15);
      }

      if (Math.random() < (m.kind === 'nuclear' ? 0.95 : 0.7)) {
        this.spawnDust(
          x,
          y,
          z,
          m.kind === 'water' ? 'water' : m.kind === 'nuclear' ? (Math.random() < 0.5 ? 'cobblestone' : 'glowstone') : 'lava',
          m.kind === 'nuclear' ? 2 : 1,
        );
      }

      if (t >= 1) {
        this.missiles.splice(i, 1);
        this.detonateMissile(m);
      }
    }
  }

  private updateMushroomClouds(dt: number): void {
    for (let i = this.mushroomClouds.length - 1; i >= 0; i--) {
      const mc = this.mushroomClouds[i];
      mc.elapsed += dt;
      const t = Math.min(1, mc.elapsed / mc.duration);
      const rise = 1 - Math.pow(1 - t, 2.2);
      const grow = 0.35 + rise * 1.15;
      mc.group.scale.set(
        mc.scaleFactor * (0.65 + rise * 0.6),
        mc.scaleFactor * grow,
        mc.scaleFactor * (0.65 + rise * 0.6),
      );
      mc.group.rotation.y += dt * 0.14;
      const fade = t < 0.65 ? 0.92 : Math.max(0, ((1 - t) / 0.35) * 0.92);
      mc.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
          obj.material.opacity = fade;
        }
      });
      if (t >= 1) {
        this.scene.remove(mc.group);
        mc.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else (obj.material as THREE.Material).dispose();
          }
        });
        this.mushroomClouds.splice(i, 1);
      }
    }
  }

  private updateAtomicTnts(dt: number): void {
    for (let i = this.activeTnts.length - 1; i >= 0; i--) {
      const tnt = this.activeTnts[i];
      // Air-dropped bombs and nuclear bombs fall smoothly under gravity and detonate on ground impact!
      if (tnt.vy !== undefined && tnt.vy !== 0) {
        tnt.vy -= 18 * dt;
        tnt.y += tnt.vy * dt;
        const gy = Math.max(0.5, this.groundHeightAt(tnt.x, tnt.z));
        if (tnt.y <= gy) {
          tnt.y = gy;
          tnt.vy = 0;
          tnt.fuse = Math.min(tnt.fuse, 0.05);
        }
        tnt.group.position.set(tnt.x, tnt.y, tnt.z);
      }

      tnt.fuse -= dt;
      const ratio = 1 - Math.max(0, tnt.fuse / tnt.maxFuse);
      const flash = Math.sin(performance.now() * (0.015 + ratio * 0.055)) > 0;
      tnt.coreMat.emissive.set(tnt.nuclear ? (flash ? '#fef08a' : '#22c55e') : flash ? '#ffffff' : '#f97316');
      tnt.coreMat.emissiveIntensity = flash ? 1.5 : 0.75;
      tnt.group.scale.setScalar(1 + Math.sin(performance.now() * 0.028) * (0.05 + ratio * 0.14));
      if (tnt.lastTick - tnt.fuse > (tnt.fuse < 0.8 ? 0.2 : 0.45)) {
        tnt.lastTick = tnt.fuse;
        soundEngine.playTntFuse(tnt.fuse < 0.8);
      }
      if (tnt.fuse <= 0) {
        this.activeTnts.splice(i, 1);
        if (tnt.nuclear) {
          this.scene.remove(tnt.group);
          this.detonateNuclearMissile({
            id: tnt.id,
            kind: 'nuclear',
            group: new THREE.Group(),
            startX: tnt.x,
            startY: tnt.y,
            startZ: tnt.z,
            targetX: tnt.x,
            targetY: tnt.y,
            targetZ: tnt.z,
            elapsed: 1,
            duration: 1,
            blastRadius: tnt.blastRadius ?? this.config.nuclearBlastRadius,
          });
        } else {
          this.detonateAtomicTnt(tnt);
        }
      }
    }
  }

  private updateMilitaryJets(dt: number): void {
    for (let i = this.militaryJets.length - 1; i >= 0; i--) {
      const jet = this.militaryJets[i];
      jet.age += dt;
      jet.dropCooldown = Math.max(0, jet.dropCooldown - dt);
      jet.afterburnerMat.emissiveIntensity = 0.85 + Math.sin(performance.now() * 0.03 + jet.id) * 0.3;

      const distToTarget = Math.hypot(jet.targetX - jet.x, jet.targetZ - jet.z);
      const desiredYaw = jet.returning
        ? jet.yaw
        : Math.atan2(jet.targetX - jet.x, jet.targetZ - jet.z);

      if (!jet.returning) {
        let diff = desiredYaw - jet.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        jet.yaw += THREE.MathUtils.clamp(diff, -2.1 * dt, 2.1 * dt);
      }

      jet.x += Math.sin(jet.yaw) * jet.speed * dt;
      jet.z += Math.cos(jet.yaw) * jet.speed * dt;
      jet.group.position.set(jet.x, jet.y, jet.z);
      jet.group.rotation.order = 'YXZ';
      jet.group.rotation.set(0, jet.yaw, jet.returning ? 0 : Math.sin(jet.age * 2.5) * 0.08);

      // Smoke trail from damaged jet
      if (jet.hp < jet.maxHp * 0.65 && Math.random() < dt * 12) {
        this.spawnDust(jet.x, jet.y, jet.z, jet.hp < jet.maxHp * 0.3 ? 'lava' : 'cobblestone', 2);
      }

      // Drop bombs / nuclear bomb while flying over the target zone!
      if (!jet.returning && jet.bombsLeft > 0 && distToTarget < 11 && jet.dropCooldown <= 0) {
        jet.bombsLeft--;
        jet.dropCooldown = 0.65;
        if (jet.useNuclear) {
          this.dropNuclearBombAt(jet.x, jet.y - 1.2, jet.z, true);
        } else {
          this.dropAtomicTntAt(jet.x, jet.y - 1.0, jet.z, true);
          this.callbacks.onAirDefenseEvent?.({
            kind: 'bomb_dropped',
            kingdom: jet.kingdom,
            x: Math.round(jet.x),
            z: Math.round(jet.z),
          });
        }
        if (jet.bombsLeft <= 0) jet.returning = true;
      }

      const outBound = this.worldHalfSize + 24;
      if (jet.age > 35 || Math.abs(jet.x) > outBound || Math.abs(jet.z) > outBound) {
        this.scene.remove(jet.group);
        this.militaryJets.splice(i, 1);
        this.emitEntityCounts();
      }
    }
  }

  private updateAaTowers(dt: number): void {
    const isWar = this.kingdomRelation === 'war';
    for (const aa of this.aaTowers) {
      aa.radarDish.rotation.y += dt * 3.2;
      aa.cooldown = Math.max(0, aa.cooldown - dt);

      // Find nearest intruding enemy aircraft within airspace range (opposing AI jets or player during war)
      let target: {
        type: 'jet' | 'player';
        id: number;
        x: number;
        y: number;
        z: number;
        vx: number;
        vy: number;
        vz: number;
        dist: number;
      } | null = null;

      for (const jet of this.militaryJets) {
        if (jet.kingdom === aa.kingdom) continue;
        const d = Math.hypot(jet.x - aa.x, jet.y - (aa.y + 4.5), jet.z - aa.z);
        if (d <= aa.range && (!target || d < target.dist)) {
          target = {
            type: 'jet',
            id: jet.id,
            x: jet.x,
            y: jet.y,
            z: jet.z,
            vx: Math.sin(jet.yaw) * jet.speed,
            vy: 0,
            vz: Math.cos(jet.yaw) * jet.speed,
            dist: d,
          };
        }
      }

      // Also target the player's armed aircraft if they fly into opposing airspace during wartime!
      if (isWar && this.airplane.flying && this.airplane.faction !== aa.kingdom) {
        const pd = Math.hypot(this.airplane.x - aa.x, this.airplane.y - (aa.y + 4.5), this.airplane.z - aa.z);
        if (pd <= aa.range && (!target || pd < target.dist)) {
          target = {
            type: 'player',
            id: -1,
            x: this.airplane.x,
            y: this.airplane.y,
            z: this.airplane.z,
            vx: Math.sin(this.airplane.yaw) * Math.cos(this.airplane.pitch) * this.airplane.speed,
            vy: Math.sin(this.airplane.pitch) * this.airplane.speed,
            vz: Math.cos(this.airplane.yaw) * Math.cos(this.airplane.pitch) * this.airplane.speed,
            dist: pd,
          };
        }
      }

      if (!target) {
        // Peaceful patrol scan sweep with cyan surveillance camera eye
        aa.scanPhase += dt * 1.1;
        aa.yaw = Math.sin(aa.scanPhase) * 1.1;
        aa.turretPivot.rotation.y = aa.yaw;
        aa.barrelPivot.rotation.x = THREE.MathUtils.damp(aa.barrelPivot.rotation.x, -0.25, 4, dt);
        aa.cameraLensMat.color.set('#22d3ee');
        aa.cameraLensMat.emissive.set('#06b6d4');
        aa.cameraLensMat.emissiveIntensity = 0.7;
        aa.laserBeam.visible = false;
        aa.lockedTargetId = null;
        aa.alerted = false;
        continue;
      }

      // Lock on with crimson camera optic eye + red targeting laser beam!
      if (!aa.alerted) {
        aa.alerted = true;
        soundEngine.playAirDefenseAlert();
      }
      aa.cameraLensMat.color.set('#ef4444');
      aa.cameraLensMat.emissive.set('#dc2626');
      aa.cameraLensMat.emissiveIntensity = 1.5;

      const dx = target.x - aa.x;
      const dy = target.y - (aa.y + 5.2);
      const dz = target.z - aa.z;
      const horiz = Math.max(0.01, Math.hypot(dx, dz));
      const targetYaw = Math.atan2(dx, dz);
      const targetPitch = -Math.atan2(dy, horiz);

      aa.turretPivot.rotation.y = targetYaw;
      aa.barrelPivot.rotation.x = THREE.MathUtils.clamp(targetPitch, -1.25, 0.25);

      // Aim red laser beam from camera lens straight at the aircraft
      aa.laserBeam.visible = true;
      aa.laserBeam.rotation.x = targetPitch;
      aa.laserBeam.scale.set(1, 1, Math.hypot(dx, dy, dz));

      // Fire rapid flak tracers with predictive lead targeting to shoot down enemy aircraft!
      if (aa.cooldown <= 0) {
        aa.cooldown = 0.26;
        soundEngine.playFlakShot();
        const muzzleX = aa.x + Math.sin(targetYaw) * 1.6;
        const muzzleY = aa.y + 4.7;
        const muzzleZ = aa.z + Math.cos(targetYaw) * 1.6;
        const spd = 48;
        const rawDist = Math.hypot(target.x - muzzleX, target.y - muzzleY, target.z - muzzleZ);
        const leadTime = Math.min(0.65, rawDist / spd);
        const aimX = target.x + target.vx * leadTime;
        const aimY = target.y + target.vy * leadTime;
        const aimZ = target.z + target.vz * leadTime;
        const len = Math.max(0.01, Math.hypot(aimX - muzzleX, aimY - muzzleY, aimZ - muzzleZ));
        const tracerGroup = buildFlakTracerModel();
        tracerGroup.position.set(muzzleX, muzzleY, muzzleZ);
        tracerGroup.lookAt(aimX, aimY, aimZ);
        this.scene.add(tracerGroup);
        this.flakTracers.push({
          group: tracerGroup,
          x: muzzleX,
          y: muzzleY,
          z: muzzleZ,
          vx: ((aimX - muzzleX) / len) * spd,
          vy: ((aimY - muzzleY) / len) * spd,
          vz: ((aimZ - muzzleZ) / len) * spd,
          kingdom: aa.kingdom,
          targetType: target.type,
          targetId: target.id,
          life: 1.15,
          damage: 20,
        });
      }
    }
  }

  private updateFlakTracers(dt: number): void {
    for (let i = this.flakTracers.length - 1; i >= 0; i--) {
      const tr = this.flakTracers[i];
      tr.life -= dt;
      tr.x += tr.vx * dt;
      tr.y += tr.vy * dt;
      tr.z += tr.vz * dt;
      tr.group.position.set(tr.x, tr.y, tr.z);

      let hit = false;
      if (tr.targetType === 'jet') {
        const idx = this.militaryJets.findIndex((j) => j.id === tr.targetId);
        if (idx >= 0) {
          const jet = this.militaryJets[idx];
          if (Math.hypot(jet.x - tr.x, jet.y - tr.y, jet.z - tr.z) < 2.8) {
            hit = true;
            jet.hp -= tr.damage;
            this.spawnDust(tr.x, tr.y, tr.z, 'glowstone', 6);
            if (jet.hp <= 0) {
              // Shoot down the enemy military aircraft in flames & explosion!
              this.spawnDust(jet.x, jet.y, jet.z, 'lava', 24);
              this.spawnDust(jet.x, jet.y, jet.z, 'cobblestone', 20);
              this.spawnShockwave(jet.x, jet.y, jet.z, '#f97316', 6.5, 0.7);
              soundEngine.playBombExplosion();
              this.shakeIntensity = Math.min(0.9, this.shakeIntensity + 0.35);
              this.scene.remove(jet.group);
              this.militaryJets.splice(idx, 1);
              this.emitEntityCounts();
              this.callbacks.onAirDefenseEvent?.({
                kind: 'jet_shot_down',
                kingdom: jet.kingdom,
                x: Math.round(jet.x),
                z: Math.round(jet.z),
              });
            }
          }
        }
      } else if (tr.targetType === 'player' && this.airplane.flying) {
        if (Math.hypot(this.airplane.x - tr.x, this.airplane.y - tr.y, this.airplane.z - tr.z) < 2.8) {
          hit = true;
          this.airplane.hp = Math.max(0, this.airplane.hp - tr.damage);
          this.airplane.underFireTimer = 1.4;
          this.spawnDust(tr.x, tr.y, tr.z, 'glowstone', 6);
          if (this.airplane.hp <= 0) {
            this.spawnDust(this.airplane.x, this.airplane.y, this.airplane.z, 'lava', 24);
            this.spawnShockwave(this.airplane.x, this.airplane.y, this.airplane.z, '#ef4444', 6.5, 0.7);
            soundEngine.playBombExplosion();
            this.airplane.hp = this.airplane.maxHp;
            this.airplane.underFireTimer = 0;
            const victim = this.airplane.faction;
            this.toggleFlight(false);
            this.callbacks.onAirDefenseEvent?.({
              kind: 'player_shot_down',
              kingdom: victim,
            });
          }
        }
      }

      if (hit || tr.life <= 0) {
        this.scene.remove(tr.group);
        this.flakTracers.splice(i, 1);
      }
    }
  }

  private updateShockwaves(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.elapsed += dt;
      const t = Math.min(1, sw.elapsed / sw.duration);
      sw.mesh.scale.setScalar(0.6 + t * sw.maxScale);
      const mat = sw.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.62;
      if (t >= 1) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        mat.dispose();
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) this.frameId = window.setTimeout(poll, 5);
      else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private applyDayNightVisuals(dt: number): void {
    if (!this.dayCyclePaused && dt > 0) {
      this.dayTime = (this.dayTime + dt / DAY_CYCLE_SECONDS) % 1;
    }
    const isHorrorActive = this.horrorMode || this.lastHerobrineCount > 0;
    if (isHorrorActive && dt > 0) {
      // Herobrine & Horror Mode lock the world in ominous crimson storm darkness
      this.dayTime = 0.78;
      this.horrorStormTimer -= dt;
      if (this.horrorStormTimer <= 0) {
        this.horrorStormTimer = 6.5 + Math.random() * 6.5;
        const lx = (Math.random() - 0.5) * this.worldHalfSize * 1.1;
        const lz = (Math.random() - 0.5) * this.worldHalfSize * 1.1;
        this.strikeLightningAt(lx, lz, false);
      }
      this.horrorDroneTimer -= dt;
      if (this.horrorDroneTimer <= 0) {
        this.horrorDroneTimer = 9.0 + Math.random() * 6.0;
        soundEngine.playHorrorPulse();
      }
    }

    const angle = this.dayTime * Math.PI * 2;
    const sunSin = Math.sin(angle);
    const sunCos = Math.cos(angle);
    const radius = 58;

    this.sunOrb.position.set(sunCos * radius, sunSin * radius, -16);
    this.moonOrb.position.set(-sunCos * radius, -sunSin * radius, -16);
    this.sunOrb.visible = sunSin > -0.18 && !isHorrorActive;
    this.moonOrb.visible = sunSin < 0.18 || isHorrorActive;

    const daylight = isHorrorActive ? 0.04 : THREE.MathUtils.clamp((sunSin + 0.15) / 0.85, 0, 1);
    const twilight = isHorrorActive ? 0 : Math.pow(1 - Math.abs(THREE.MathUtils.clamp(sunSin, -1, 1)), 3.2);

    const daySky = new THREE.Color('#9cd1f7');
    const sunsetSky = new THREE.Color('#d97d54');
    const nightSky = new THREE.Color('#0c1428');
    const horrorSky = new THREE.Color('#14080d');
    const netherSky = new THREE.Color('#3b0c0c');
    const endSky = new THREE.Color('#0b0416');
    const flashColor = new THREE.Color('#dbeafe');
    const targetSky = isHorrorActive
      ? horrorSky.clone()
      : this.dimension === 'nether'
        ? netherSky.clone()
        : this.dimension === 'end'
          ? endSky.clone()
          : nightSky.clone().lerp(daySky, daylight).lerp(sunsetSky, twilight * 0.62);
    if (this.lightningFlash > 0.01) targetSky.lerp(flashColor, this.lightningFlash * 0.68);

    const dayFog = new THREE.Color('#cbe6fb');
    const nightFog = new THREE.Color('#131b31');
    const horrorFog = new THREE.Color('#1d0c13');
    const netherFog = new THREE.Color('#5a140e');
    const endFog = new THREE.Color('#160a2b');
    const targetFog = isHorrorActive
      ? horrorFog.clone()
      : this.dimension === 'nether'
        ? netherFog.clone()
        : this.dimension === 'end'
          ? endFog.clone()
          : nightFog.clone().lerp(dayFog, daylight).lerp(sunsetSky, twilight * 0.45);
    if (this.lightningFlash > 0.01) targetFog.lerp(flashColor, this.lightningFlash * 0.45);

    this.scene.background = targetSky;
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(targetFog);
      this.scene.fog.near = isHorrorActive ? 22 : this.dimension === 'nether' ? 28 : this.dimension === 'end' ? 36 : 52;
      this.scene.fog.far = isHorrorActive ? 92 : this.dimension === 'nether' ? 115 : this.dimension === 'end' ? 140 : 168;
    }
    this.skyDomeMat.color.copy(
      this.dimension === 'overworld'
        ? targetSky.clone().lerp(new THREE.Color('#ffffff'), 0.18 * daylight)
        : targetSky.clone(),
    );
    this.cloudsGroup.visible = this.dimension === 'overworld';
    this.cloudMat.color.copy(
      isHorrorActive
        ? new THREE.Color('#2a121b').lerp(flashColor, this.lightningFlash * 0.6)
        : new THREE.Color('#394661').lerp(new THREE.Color('#ffffff'), daylight).lerp(new THREE.Color('#ffb58a'), twilight * 0.5),
    );
    this.cloudMat.opacity = isHorrorActive ? 0.62 : 0.35 + daylight * 0.45;

    this.sunLight.position.set(
      sunSin > 0 ? sunCos * 26 : -sunCos * 22,
      Math.max(8, Math.abs(sunSin) * 34),
      sunSin > 0 ? 18 : -16,
    );
    this.sunLight.intensity = isHorrorActive
      ? 0.34 + this.lightningFlash * 2.8
      : this.dimension === 'nether'
        ? 0.85 + this.lightningFlash * 1.4
        : this.dimension === 'end'
          ? 0.72 + this.lightningFlash * 1.4
          : 0.45 + daylight * 1.15 + this.lightningFlash * 2.0;
    this.sunLight.color.copy(
      isHorrorActive
        ? new THREE.Color('#b91c1c').lerp(flashColor, this.lightningFlash * 0.9)
        : this.dimension === 'nether'
          ? new THREE.Color('#ff7b4a')
          : this.dimension === 'end'
            ? new THREE.Color('#d8b4fe')
            : new THREE.Color('#9db4ff')
                .lerp(new THREE.Color('#fff5e4'), daylight)
                .lerp(new THREE.Color('#ff9d5c'), twilight * 0.55),
    );
    this.hemiLight.intensity = isHorrorActive
      ? 0.24 + this.lightningFlash * 1.2
      : this.dimension === 'nether'
        ? 0.55
        : this.dimension === 'end'
          ? 0.48
          : 0.32 + daylight * 0.65;
    this.hemiLight.color.copy(
      isHorrorActive
        ? new THREE.Color('#4c1d2e').lerp(flashColor, this.lightningFlash * 0.7)
        : this.dimension === 'nether'
          ? new THREE.Color('#9a2a14')
          : this.dimension === 'end'
            ? new THREE.Color('#7c3aed')
            : new THREE.Color('#2d3e6d').lerp(new THREE.Color('#d8eeff'), daylight),
    );
    this.rimLight.intensity = isHorrorActive ? 0.65 : this.dimension === 'end' ? 0.75 : 0.25 + (1 - daylight) * 0.4;

    if (this.dimension !== 'overworld') {
      this.sunOrb.visible = false;
      this.moonOrb.visible = this.dimension === 'end';
    }

    const starMat = this.starField.material as THREE.PointsMaterial;
    starMat.opacity =
      this.dimension === 'end'
        ? 0.95
        : this.dimension === 'nether'
          ? 0
          : isHorrorActive
            ? 0.58
            : THREE.MathUtils.clamp(1 - daylight * 1.6, 0, 0.92);
    this.starField.visible = starMat.opacity > 0.03;

    this.timeEmitTimer -= dt;
    this.emitTimeTelemetry(false);

    if (this.getTimePhase(this.dayTime) === 'night') {
      this.nightSpawnTimer += dt;
      if (this.nightSpawnTimer >= 14) {
        this.nightSpawnTimer = 0;
        this.spawnNightWave(1);
      }
    } else {
      this.nightSpawnTimer = 0;
    }
  }

  private updateFires(dt: number): void {
    // Periodically let lava ignite neighboring flammable wood blocks naturally
    this.fireLavaCheckTimer += dt;
    if (this.fireLavaCheckTimer >= 2.1 && this.activeFires.size < MAX_ACTIVE_FIRES) {
      this.fireLavaCheckTimer = 0;
      const lavaMeta = this.instanceMeta.get('lava');
      if (lavaMeta && lavaMeta.length > 0) {
        const sample = lavaMeta[Math.floor(Math.random() * lavaMeta.length)];
        const dirs = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 0, 1],
          [0, 0, -1],
          [0, 1, 0],
          [1, 1, 0],
          [-1, 1, 0],
          [0, 1, 1],
          [0, 1, -1],
        ];
        for (const [dx, dy, dz] of dirs) {
          const id = this.voxels.get(voxelKey(sample.x + dx, sample.y + dy, sample.z + dz));
          if (id && FLAMMABLE_BLOCKS.has(id)) {
            this.igniteBlock(sample.x + dx, sample.y + dy, sample.z + dz, false);
            break;
          }
        }
      }
    }

    if (this.activeFires.size === 0) return;

    const burnedOut: Array<{ key: string; blockId: BlockId }> = [];
    const now = performance.now() * 0.001;

    for (const [fireKey, fire] of [...this.activeFires.entries()]) {
      fire.age += dt;
      fire.spreadTimer -= dt;
      fire.smokeTimer -= dt;

      // Flicker flame cluster realistically
      const f = 0.86 + Math.sin(now * 16 + fire.x * 1.7 + fire.z * 2.3) * 0.16;
      const tall = 0.88 + Math.cos(now * 21 + fire.y * 3.1) * 0.22;
      fire.group.scale.set(f, tall, f);
      fire.group.rotation.y = Math.sin(now * 6 + fire.x) * 0.18;

      if (fire.smokeTimer <= 0) {
        fire.smokeTimer = 0.22 + Math.random() * 0.25;
        this.spawnDust(fire.x, fire.y + 0.95, fire.z, Math.random() < 0.6 ? 'cobblestone' : 'glowstone', 1);
      }

      // Water extinguishes fire immediately
      const hasWater =
        this.voxels.get(voxelKey(fire.x, fire.y + 1, fire.z)) === 'water' ||
        this.voxels.get(voxelKey(fire.x + 1, fire.y, fire.z)) === 'water' ||
        this.voxels.get(voxelKey(fire.x - 1, fire.y, fire.z)) === 'water' ||
        this.voxels.get(voxelKey(fire.x, fire.y, fire.z + 1)) === 'water' ||
        this.voxels.get(voxelKey(fire.x, fire.y, fire.z - 1)) === 'water';
      if (hasWater) {
        this.removeSingleFire(fireKey, true);
        continue;
      }

      // Spread naturally to nearby flammable wood blocks
      if (fire.spreadTimer <= 0 && this.activeFires.size < MAX_ACTIVE_FIRES) {
        fire.spreadTimer = 2.2 + Math.random() * 1.8;
        const spreadDirs = [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 0, 1],
          [0, 0, -1],
          [0, 1, 0],
          [0, -1, 0],
          [1, 1, 0],
          [-1, 1, 0],
          [0, 1, 1],
          [0, 1, -1],
        ];
        const shuffled = spreadDirs.sort(() => Math.random() - 0.5);
        for (const [dx, dy, dz] of shuffled) {
          const nk = voxelKey(fire.x + dx, fire.y + dy, fire.z + dz);
          const id = this.voxels.get(nk);
          if (id && FLAMMABLE_BLOCKS.has(id) && !this.activeFires.has(nk)) {
            this.igniteBlock(fire.x + dx, fire.y + dy, fire.z + dz, false);
            break;
          }
        }
      }

      // Burn down wood block or extinguish naturally
      if (fire.age >= fire.burnDuration) {
        const blockId = this.voxels.get(fireKey);
        if (fire.onFlammable && blockId && FLAMMABLE_BLOCKS.has(blockId) && fire.y > 0) {
          burnedOut.push({ key: fireKey, blockId });
          this.voxels.delete(fireKey);
          this.popAnims.delete(fireKey);
          this.spawnDust(fire.x, fire.y + 0.3, fire.z, 'cobblestone', 8);
        }
        this.removeSingleFire(fireKey, false);
      }
    }

    if (burnedOut.length > 0) {
      this.undoStack.push({ kind: 'remove', items: burnedOut });
      if (this.undoStack.length > 40) this.undoStack.shift();
      this.rebuildAllInstances();
      this.callbacks.onUndoDepthChange(this.undoStack.length);
      this.callbacks.onBlockCountChange(this.voxels.size);
      this.refreshPreview();
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    this.cloudsGroup.position.x += dt * 0.42;
    if (this.cloudsGroup.position.x > 34) this.cloudsGroup.position.x = -34;

    this.applyDayNightVisuals(dt);
    this.updateFlight(dt);
    this.updatePlayer(dt);
    this.updateKeyboardPan(dt);

    if (!this.airplane.flying && this.cameraMode === 'orbit' && this.resettingCamera) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camGoalPos.x, 7, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camGoalPos.y, 7, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camGoalPos.z, 7, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camGoalTarget.x, 7, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camGoalTarget.y, 7, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camGoalTarget.z, 7, dt);
      if (this.camera.position.distanceTo(this.camGoalPos) < 0.04) this.resettingCamera = false;
    }

    if (this.previewCount > 0) {
      (this.previewMesh.material as THREE.MeshBasicMaterial).opacity = 0.34 + Math.sin(now * 0.005) * 0.08;
    }

    // Natural fluid flow tick every ~0.35s
    this.fluidTimer += dt;
    if (this.fluidTimer > 0.35) {
      this.fluidTimer = 0;
      this.stepFluidSimulation();
    }

    // Ambient lava ember sparks
    this.lavaEmberTimer += dt;
    if (this.lavaEmberTimer > 0.25) {
      this.lavaEmberTimer = 0;
      const lavaMeta = this.instanceMeta.get('lava');
      if (lavaMeta && lavaMeta.length > 0) {
        const pick = lavaMeta[Math.floor(Math.random() * lavaMeta.length)];
        this.spawnDust(pick.x, pick.y + 0.55, pick.z, 'glowstone', 1);
      }
    }

    this.updatePopAnimations(dt);
    this.updateParticles(dt);
    this.updateFires(dt);
    this.updateWorkplaces(dt);
    this.updateDynamicWar(dt);
    this.updatePopulationAndMilitary(dt);
    this.updateMobs(dt);
    this.updateProjectiles(dt);
    this.updateMissiles(dt);
    this.updateMilitaryJets(dt);
    this.updateAaTowers(dt);
    this.updateFlakTracers(dt);
    this.updateMushroomClouds(dt);
    this.updateAtomicTnts(dt);
    this.updateShockwaves(dt);
    this.updateLightningBolts(dt);
    this.updateEyeOrbsAndDiscovery(dt);

    // Animate scrolling Minecraft world boundary barrier
    if (this.worldBorderTex) {
      this.worldBorderTex.offset.x = (this.worldBorderTex.offset.x + dt * 0.08) % 1;
      this.worldBorderTex.offset.y = (this.worldBorderTex.offset.y + dt * 0.14) % 1;
    }

    // Gentle wind wave animation on all kingdom & victory flagpoles
    const waveT = performance.now() * 0.0032;
    this.borderGroup.traverse((obj) => {
      if (obj.userData.isFlagPivot) {
        obj.rotation.y = Math.sin(waveT + obj.position.y * 0.6) * 0.24;
      }
    });

    if (!this.airplane.flying && this.cameraMode === 'orbit') this.controls.update();

    if (this.shakeIntensity > 0.005) {
      const s = this.shakeIntensity * 0.42;
      this.camera.position.x += (Math.random() - 0.5) * s;
      this.camera.position.y += (Math.random() - 0.5) * s;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.9);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) this.afterDraw(this.tick);
    else this.frameId = requestAnimationFrame(this.tick);
  };

  private performVillagerJobAction(mob: MobEntity, job: VillagerJobId, wp: WorkplaceAnchor): void {
    if (job === 'farmer') {
      // Tend soil, accelerate growth, and harvest ripe golden wheat back to seeds!
      const ripe = this.crops.find((c) => c.stage >= 3);
      if (ripe) {
        ripe.stage = 0;
        updateCropVisual(ripe);
        this.spawnDust(ripe.x, 0.9, ripe.z, 'gold_block', 8);
        soundEngine.playCropHarvest();
      } else {
        const unripe = this.crops.filter((c) => c.stage < 3);
        if (unripe.length > 0) {
          const pick = unripe[Math.floor(Math.random() * unripe.length)];
          pick.stage = Math.min(3, pick.stage + 1);
          updateCropVisual(pick);
          this.spawnDust(pick.x, 0.75, pick.z, 'oak_leaves', 5);
        }
      }
    } else if (job === 'blacksmith') {
      // Hammer glowing ingot on anvil with bright spark burst & metallic ring
      this.spawnDust(wp.focusX, 1.38, wp.focusZ, 'glowstone', 8);
      this.spawnDust(wp.focusX, 1.3, wp.focusZ, 'lava', 4);
      soundEngine.playAnvilClink();
    } else if (job === 'butcher') {
      // Prepare food on chopping counter & cycle visible steaks on display
      this.spawnDust(wp.focusX, 1.28, wp.focusZ - 1.15, 'bricks', 5);
      soundEngine.playChop();
      const showCount = 1 + ((mob.workDoneCount ?? 1) % 3);
      this.butcherMeatMeshes.forEach((mesh, idx) => {
        mesh.visible = idx < showCount;
      });
    } else if (job === 'fisherman') {
      // Reel in a catch with bobber dip & sparkling water splash
      this.fishingDipTimer = 0.6;
      this.spawnDust(wp.focusX, 0.55, wp.focusZ, 'water', 10);
      soundEngine.playFishSplash();
    } else if (job === 'builder') {
      // Actually place a real block onto the village construction blueprint!
      const nextSlot = this.builderBlueprint.find((b) => !this.voxels.has(voxelKey(b.x, b.y, b.z)));
      if (nextSlot) {
        const key = voxelKey(nextSlot.x, nextSlot.y, nextSlot.z);
        this.voxels.set(key, nextSlot.blockId);
        this.popAnims.set(key, {
          key,
          blockId: nextSlot.blockId,
          x: nextSlot.x,
          y: nextSlot.y,
          z: nextSlot.z,
          delay: 0,
          elapsed: 0,
          duration: 0.28,
        });
        this.rebuildAllInstances();
        this.callbacks.onBlockCountChange(this.voxels.size);
        this.spawnDust(nextSlot.x, nextSlot.y + 0.5, nextSlot.z, nextSlot.blockId, 7);
        soundEngine.playPlace(1.1);
      } else {
        // Structure complete — perform maintenance dust burst!
        this.spawnDust(wp.focusX, 1.6, wp.focusZ, 'oak_planks', 6);
      }
    }
  }

  private updateWorkplaces(dt: number): void {
    const now = performance.now() * 0.001;

    // Natural crop growth over time during daylight
    const isDay = this.getTimePhase(this.dayTime) !== 'night';
    if (isDay) {
      for (const crop of this.crops) {
        if (crop.stage < 3) {
          crop.growthTimer -= dt;
          if (crop.growthTimer <= 0) {
            crop.growthTimer = 9 + Math.random() * 6;
            crop.stage = Math.min(3, crop.stage + 1);
            updateCropVisual(crop);
          }
        }
      }
    }

    // Pulsing glowing heated iron ingot on Blacksmith's anvil
    if (this.anvilIngotMat) {
      this.anvilIngotMat.emissiveIntensity = 0.6 + Math.sin(now * 4.5) * 0.25;
    }

    // Animate Pig & Sheep livestock inside the Butcher's fenced pen
    for (const animal of this.livestock) {
      const dx = animal.targetX - animal.x;
      const dz = animal.targetZ - animal.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.22) {
        animal.waitTimer -= dt;
        animal.head.rotation.x = 0.22 + Math.sin(now * 3 + animal.walkPhase) * 0.14;
        animal.legs.forEach((l) => {
          l.rotation.x = THREE.MathUtils.damp(l.rotation.x, 0, 8, dt);
        });
        if (animal.waitTimer <= 0) {
          animal.waitTimer = 1.8 + Math.random() * 2.8;
          animal.targetX = animal.minX + Math.random() * Math.max(0.2, animal.maxX - animal.minX);
          animal.targetZ = animal.minZ + Math.random() * Math.max(0.2, animal.maxZ - animal.minZ);
        }
      } else {
        const yaw = Math.atan2(dx, dz);
        let dYaw = yaw - animal.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        animal.yaw += dYaw * Math.min(1, dt * 5);
        const step = Math.min(dist, dt * 0.62);
        animal.x += (dx / dist) * step;
        animal.z += (dz / dist) * step;
        animal.walkPhase += dt * 5.2;
        const swing = Math.sin(animal.walkPhase) * 0.42;
        animal.legs[0].rotation.x = swing;
        animal.legs[1].rotation.x = -swing;
        animal.legs[2].rotation.x = -swing;
        animal.legs[3].rotation.x = swing;
        animal.head.rotation.x = 0;
      }
      animal.group.position.set(animal.x, 0.5, animal.z);
      animal.group.rotation.y = animal.yaw;
    }

    // Animate Fisherman's bobber & fishing line to active fisherman
    if (this.fishingDipTimer > 0) this.fishingDipTimer -= dt;
    if (this.fishingBobber && this.fishingLine && this.workplaces) {
      const fisherman = this.mobs.find(
        (m) => m.kind === 'villager' && m.job === 'fisherman' && m.activity === 'working',
      );
      const visible = Boolean(fisherman);
      this.fishingBobber.visible = visible;
      this.fishingLine.visible = visible;
      if (fisherman) {
        const fwp = this.workplaces.fisherman;
        const dip = this.fishingDipTimer > 0 ? Math.sin(this.fishingDipTimer * 18) * 0.22 : 0;
        const by = 0.36 + Math.sin(now * 2.8) * 0.045 - Math.abs(dip);
        this.fishingBobber.position.set(fwp.focusX, by, fwp.focusZ);
        const posAttr = this.fishingLine.geometry.getAttribute('position') as THREE.BufferAttribute;
        const rodTipX = fisherman.x + Math.sin(fisherman.yaw) * 1.1;
        const rodTipY = fisherman.y + 1.55;
        const rodTipZ = fisherman.z + Math.cos(fisherman.yaw) * 1.1;
        posAttr.setXYZ(0, rodTipX, rodTipY, rodTipZ);
        posAttr.setXYZ(1, fwp.focusX, by + 0.08, fwp.focusZ);
        posAttr.needsUpdate = true;
      }
    }
  }

  private getDimensionBorderHex(): number {
    if (this.dimension === 'nether') return 0xef4444;
    if (this.dimension === 'end') return 0xa855f7;
    return 0x38bdf8;
  }

  private clearWorldBorderWall(): void {
    this.scene.remove(this.worldBorderGroup);
    this.worldBorderGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else (obj.material as THREE.Material).dispose();
      }
    });
    this.worldBorderGroup = new THREE.Group();
    if (this.worldBorderTex) {
      this.worldBorderTex.dispose();
      this.worldBorderTex = null;
    }
    this.worldBorderMat = null;
  }

  private buildWorldBorderWall(): void {
    this.clearWorldBorderWall();
    const edge = this.worldHalfSize + 0.5;
    const span = edge * 2;
    const wallH = 32;

    // Procedural Minecraft-style diagonal-striped translucent barrier texture
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 64, 64);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 6;
      for (let i = -64; i <= 128; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 64, 64);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 62, 62);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(8, Math.round(span / 4)), Math.max(4, Math.round(wallH / 4)));
    this.worldBorderTex = tex;

    const mat = new THREE.MeshBasicMaterial({
      color: this.getDimensionBorderHex(),
      map: tex,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.worldBorderMat = mat;

    const planes: Array<[number, number, number, number]> = [
      [0, -edge, 0, span],
      [0, edge, 0, span],
      [-edge, 0, Math.PI * 0.5, span],
      [edge, 0, Math.PI * 0.5, span],
    ];
    for (const [px, pz, rotY, width] of planes) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(width, wallH), mat);
      m.position.set(px, wallH * 0.5 - 0.5, pz);
      m.rotation.y = rotY;
      this.worldBorderGroup.add(m);
    }

    // Subtle crisp corner pillars so the boundary wall edge is unmistakable
    const postMat = new THREE.MeshBasicMaterial({
      color: this.getDimensionBorderHex(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const postGeo = new THREE.BoxGeometry(0.55, wallH, 0.55);
    for (const [cx, cz] of [
      [-edge, -edge],
      [edge, -edge],
      [-edge, edge],
      [edge, edge],
    ]) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(cx, wallH * 0.5 - 0.5, cz);
      this.worldBorderGroup.add(post);
    }

    this.scene.add(this.worldBorderGroup);
  }

  public setDimension(dim: DimensionId): void {
    this.dimension = dim;
    if (this.worldBorderMat) {
      this.worldBorderMat.color.setHex(this.getDimensionBorderHex());
    }
    this.worldBorderGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshBasicMaterial) {
        obj.material.color.setHex(this.getDimensionBorderHex());
      }
    });
    soundEngine.playDimensionShift();
    this.applyDayNightVisuals(0);
    this.callbacks.onDimensionChange?.(dim);
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
  }

  public getDimension(): DimensionId {
    return this.dimension;
  }

  private clearEyeOrbs(): void {
    for (const orb of this.eyeOrbs) {
      this.scene.remove(orb.group);
      orb.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.eyeOrbs.length = 0;
  }

  private compassDirection(dx: number, dz: number): { en: string; fa: string } {
    const angle = Math.atan2(dx, -dz) * (180 / Math.PI); // 0 = North (-Z), 90 = East (+X)
    if (angle >= -22.5 && angle < 22.5) return { en: 'North', fa: 'شمال' };
    if (angle >= 22.5 && angle < 67.5) return { en: 'Northeast', fa: 'شمال‌شرق' };
    if (angle >= 67.5 && angle < 112.5) return { en: 'East', fa: 'شرق' };
    if (angle >= 112.5 && angle < 157.5) return { en: 'Southeast', fa: 'جنوب‌شرق' };
    if (angle >= -67.5 && angle < -22.5) return { en: 'Northwest', fa: 'شمال‌غرب' };
    if (angle >= -112.5 && angle < -67.5) return { en: 'West', fa: 'غرب' };
    if (angle >= -157.5 && angle < -112.5) return { en: 'Southwest', fa: 'جنوب‌غرب' };
    return { en: 'South', fa: 'جنوب' };
  }

  public launchEyeOfEnder(originX?: number, originY?: number, originZ?: number): void {
    const ox = originX ?? this.player.x;
    const oy = originY ?? Math.max(1.8, this.player.y + 1.8);
    const oz = originZ ?? this.player.z;

    if (this.hiddenStructures.length === 0) return;

    const undiscovered = this.hiddenStructures.filter((s) => !s.discovered);
    const pool = undiscovered.length > 0 ? undiscovered : this.hiddenStructures;
    let target = pool[0];
    let bestDist = Infinity;
    for (const s of pool) {
      const d = Math.hypot(s.x - ox, s.z - oz);
      if (d < bestDist) {
        bestDist = d;
        target = s;
      }
    }

    const dx = target.x - ox;
    const dz = target.z - oz;
    const dist = Math.hypot(dx, dz);
    const dir = this.compassDirection(dx, dz);

    // Travel up to 16 blocks toward the hidden structure in a floating arc
    const travel = Math.min(Math.max(4, dist), 16);
    const nx = dist > 0.01 ? dx / dist : 0;
    const nz = dist > 0.01 ? dz / dist : -1;
    const tx = ox + nx * travel;
    const tz = oz + nz * travel;
    const ty = Math.max(oy + 4.5, target.y + 5.5);

    const group = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf }),
    );
    const pupil = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.34, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x042f2e }),
    );
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.06, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.78 }),
    );
    halo.rotation.x = Math.PI * 0.5;
    group.add(core, pupil, halo);
    group.position.set(ox, oy, oz);
    this.scene.add(group);

    this.eyeOrbs.push({
      group,
      startX: ox,
      startY: oy,
      startZ: oz,
      targetX: tx,
      targetY: ty,
      targetZ: tz,
      elapsed: 0,
      duration: 2.6,
      structureId: target.id,
    });

    soundEngine.playEyeLaunch();
    this.spawnDust(ox, oy, oz, 'diamond_block', 8);

    const discoveredCount = this.hiddenStructures.filter((s) => s.discovered).length;
    this.callbacks.onEyeTelemetry?.({
      active: true,
      targetNameEn: target.nameEn,
      targetNameFa: target.nameFa,
      distanceBlocks: Math.round(dist),
      directionEn: dir.en,
      directionFa: dir.fa,
      discoveredCount,
      totalCount: this.hiddenStructures.length,
    });
  }

  private updateEyeOrbsAndDiscovery(dt: number): void {
    // Animate thrown Eye of Ender tracking orbs
    for (let i = this.eyeOrbs.length - 1; i >= 0; i--) {
      const orb = this.eyeOrbs[i];
      orb.elapsed += dt;
      const t = Math.min(1, orb.elapsed / orb.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const x = THREE.MathUtils.lerp(orb.startX, orb.targetX, ease);
      const z = THREE.MathUtils.lerp(orb.startZ, orb.targetZ, ease);
      const arc = Math.sin(t * Math.PI) * 3.8;
      const y = THREE.MathUtils.lerp(orb.startY, orb.targetY, ease) + arc;
      orb.group.position.set(x, y, z);
      orb.group.rotation.y += dt * 4.5;
      orb.group.rotation.z = Math.sin(orb.elapsed * 6) * 0.25;

      if (Math.random() < dt * 10) {
        this.spawnDust(x, y, z, 'diamond_block', 1);
      }

      if (t >= 1) {
        // Check if orb arrived close enough to discover the hidden structure
        const st = this.hiddenStructures.find((s) => s.id === orb.structureId);
        if (st && !st.discovered && Math.hypot(st.x - x, st.z - z) < 7.5) {
          this.markStructureDiscovered(st);
        }
        this.spawnDust(x, y, z, 'glowstone', 12);
        this.scene.remove(orb.group);
        orb.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else (obj.material as THREE.Material).dispose();
          }
        });
        this.eyeOrbs.splice(i, 1);
      }
    }

    // Proximity discovery when the player walks near a hidden underground structure
    for (const s of this.hiddenStructures) {
      if (s.discovered) continue;
      if (Math.hypot(this.player.x - s.x, this.player.z - s.z) < 8) {
        this.markStructureDiscovered(s);
      }
    }
  }

  private markStructureDiscovered(s: HiddenStructureInfo): void {
    if (s.discovered) return;
    s.discovered = true;
    soundEngine.playStructureFound();
    this.grantPlayerXp(25);
    this.spawnDust(s.x, s.y + 3, s.z, 'gold_block', 20);
    this.callbacks.onStructureDiscovered?.({ ...s });
    const discoveredCount = this.hiddenStructures.filter((item) => item.discovered).length;
    this.callbacks.onEyeTelemetry?.({
      active: discoveredCount < this.hiddenStructures.length,
      targetNameEn: s.nameEn,
      targetNameFa: s.nameFa,
      distanceBlocks: 0,
      directionEn: 'Here',
      directionFa: 'اینجا',
      discoveredCount,
      totalCount: this.hiddenStructures.length,
    });
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
  }

  public restartGame(): void {
    // Full new-game reset: clear permanently eliminated villages, restore all original 50/50 borders & recreate both countries
    this.eliminatedKingdoms.clear();
    try {
      window.localStorage.removeItem(MinecraftSceneController.ELIMINATED_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    this.config = clampConfig({
      ...this.config,
      worldYear: 2026,
      countries: {
        emerald: { ...DEFAULT_COUNTRY_DESIGNS.emerald },
        sapphire: { ...DEFAULT_COUNTRY_DESIGNS.sapphire },
      },
    });
    this.dimension = 'overworld';
    this.evilTerritoryShare = 0;
    this.warShareEmerald = 50;
    this.emeraldPopulation = 20;
    this.sapphirePopulation = 20;
    this.emeraldLastPopGain = 0;
    this.sapphireLastPopGain = 0;
    this.populationTimer = POPULATION_TICK_SECONDS;
    this.autoWarMissileTimer = 10;
    this.autoWarJetTimer = 14;
    this.horrorMode = false;
    this.lastHerobrineCount = 0;
    this.savedDayTimeBeforeHerobrine = null;
    this.dayTime = 0.22;
    this.airplane.faction = 'emerald';
    this.airplane.hp = this.airplane.maxHp;
    this.airplane.underFireTimer = 0;
    this.clearEyeOrbs();
    this.loadPreset(this.currentPreset);
    this.applyDayNightVisuals(0);
    this.callbacks.onConfigSync?.(this.config);
    this.callbacks.onDimensionChange?.('overworld');
    this.callbacks.onKingdomRelationChange('peace');
    this.callbacks.onHorrorChange?.({ enabled: false, herobrineActive: false, herobrineCount: 0 });
    this.callbacks.onBordersChange?.(this.getBordersSnapshot());
    this.emitWarTelemetry(true);
    this.callbacks.onGameRestarted?.();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.clearWorkplaceProps();
    this.clearKingdomBorders();
    this.clearTerritoryOverlay();
    this.clearWorldBorderWall();
    this.clearEyeOrbs();
    for (const ms of this.missiles) {
      this.scene.remove(ms.group);
      if (ms.targetRing) {
        this.scene.remove(ms.targetRing);
        ms.targetRing.geometry.dispose();
        (ms.targetRing.material as THREE.Material).dispose();
      }
    }
    this.missiles.length = 0;
    for (const mc of this.mushroomClouds) {
      this.scene.remove(mc.group);
      mc.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.mushroomClouds.length = 0;
    for (const aa of this.aaTowers) {
      this.scene.remove(aa.group);
    }
    this.aaTowers.length = 0;
    for (const jet of this.militaryJets) {
      this.scene.remove(jet.group);
    }
    this.militaryJets.length = 0;
    for (const tr of this.flakTracers) {
      this.scene.remove(tr.group);
    }
    this.flakTracers.length = 0;
    for (const bolt of this.lightningBolts) {
      this.scene.remove(bolt.group);
      bolt.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });
    }
    this.lightningBolts.length = 0;

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMoveBound);
    dom.removeEventListener('pointerdown', this.onPointerDownBound);
    dom.removeEventListener('pointerup', this.onPointerUpBound);
    dom.removeEventListener('pointerleave', this.onPointerLeaveBound);
    dom.removeEventListener('contextmenu', this.onContextMenuBound);
    dom.removeEventListener('webglcontextlost', this.onContextLostBound);
    dom.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);

    this.scene.remove(this.playerParts.group);
    this.camera.remove(this.fpHandGroup);
    this.scene.remove(this.camera);

    this.controls.dispose();
    this.blockGeo.dispose();
    this.previewMesh.geometry.dispose();
    (this.previewMesh.material as THREE.Material).dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.selectOutline.geometry.dispose();
    (this.selectOutline.material as THREE.Material).dispose();
    this.faceHighlight.geometry.dispose();
    (this.faceHighlight.material as THREE.Material).dispose();

    for (const tex of this.texturesToDispose) tex.dispose();
    for (const mat of Object.values(this.blockMaterials)) {
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat.dispose();
    }
    this.renderer.dispose();
    if (dom.parentElement === this.container) this.container.removeChild(dom);
  }
}
