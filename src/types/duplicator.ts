export const HARD_MAX_BLOCKS = 1000;
export const WORLD_MIN_X = -80;
export const WORLD_MAX_X = 80;
export const WORLD_MIN_Z = -80;
export const WORLD_MAX_Z = 80;
export const WORLD_MIN_Y = 0;
export const WORLD_MAX_Y = 28;

export type BlockId =
  | 'dirt'
  | 'grass'
  | 'cobblestone'
  | 'stone'
  | 'stone_bricks'
  | 'granite'
  | 'diorite'
  | 'andesite'
  | 'deepslate'
  | 'oak_planks'
  | 'oak_log'
  | 'oak_leaves'
  | 'sand'
  | 'bricks'
  | 'glass'
  | 'obsidian'
  | 'diamond_block'
  | 'gold_block'
  | 'glowstone'
  | 'quartz'
  | 'water'
  | 'lava';

export interface BlockDefinition {
  id: BlockId;
  name: string;
  swatch: string;
  roughness: number;
  metalness: number;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  isFluid?: boolean;
  inHotbar?: boolean;
}

export const BLOCK_CATALOG: readonly BlockDefinition[] = [
  { id: 'dirt', name: 'Dirt', swatch: '#866043', roughness: 0.96, metalness: 0.0, inHotbar: true },
  { id: 'grass', name: 'Grass Block', swatch: '#5e9d3b', roughness: 0.94, metalness: 0.0, inHotbar: true },
  { id: 'stone', name: 'Stone', swatch: '#8d8f90', roughness: 0.88, metalness: 0.02, inHotbar: true },
  { id: 'cobblestone', name: 'Cobblestone', swatch: '#7e7e7e', roughness: 0.9, metalness: 0.02, inHotbar: true },
  { id: 'stone_bricks', name: 'Stone Bricks', swatch: '#7a7d7e', roughness: 0.86, metalness: 0.02 },
  { id: 'granite', name: 'Granite', swatch: '#9a6b58', roughness: 0.88, metalness: 0.02 },
  { id: 'diorite', name: 'Diorite', swatch: '#c6c5c2', roughness: 0.84, metalness: 0.02 },
  { id: 'andesite', name: 'Andesite', swatch: '#838787', roughness: 0.86, metalness: 0.02 },
  { id: 'deepslate', name: 'Deepslate', swatch: '#4a4c52', roughness: 0.82, metalness: 0.08 },
  { id: 'oak_planks', name: 'Oak Planks', swatch: '#b6905b', roughness: 0.85, metalness: 0.0, inHotbar: true },
  { id: 'oak_log', name: 'Oak Log', swatch: '#6d5533', roughness: 0.92, metalness: 0.0 },
  { id: 'oak_leaves', name: 'Oak Leaves', swatch: '#437c2d', roughness: 0.9, metalness: 0.0 },
  { id: 'sand', name: 'Sand', swatch: '#dccb95', roughness: 0.96, metalness: 0.0 },
  { id: 'bricks', name: 'Bricks', swatch: '#9c5240', roughness: 0.86, metalness: 0.02, inHotbar: true },
  { id: 'glass', name: 'Glass', swatch: '#bae6fd', roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.45 },
  { id: 'obsidian', name: 'Obsidian', swatch: '#281e3b', roughness: 0.34, metalness: 0.22 },
  { id: 'gold_block', name: 'Gold Block', swatch: '#e5b93a', roughness: 0.24, metalness: 0.88 },
  { id: 'diamond_block', name: 'Diamond Block', swatch: '#4ddbd6', roughness: 0.18, metalness: 0.65, inHotbar: true },
  { id: 'glowstone', name: 'Glowstone', swatch: '#f6d275', roughness: 0.55, metalness: 0.0, emissive: '#f5b841', emissiveIntensity: 0.9 },
  { id: 'quartz', name: 'Quartz Block', swatch: '#eae5de', roughness: 0.42, metalness: 0.04 },
  { id: 'water', name: 'Water', swatch: '#38bdf8', roughness: 0.12, metalness: 0.06, transparent: true, opacity: 0.68, isFluid: true, inHotbar: true },
  { id: 'lava', name: 'Lava', swatch: '#f97316', roughness: 0.38, metalness: 0.0, emissive: '#ff5a1f', emissiveIntensity: 1.15, isFluid: true, inHotbar: true },
] as const;

export const BLOCK_MAP: Record<BlockId, BlockDefinition> = Object.fromEntries(
  BLOCK_CATALOG.map((b) => [b.id, b]),
) as Record<BlockId, BlockDefinition>;

export const HOTBAR_BLOCKS: BlockId[] = [
  'dirt',
  'grass',
  'stone',
  'cobblestone',
  'oak_planks',
  'bricks',
  'diamond_block',
  'water',
  'lava',
];

export type PlacementPattern =
  | 'flood'
  | 'line'
  | 'wall'
  | 'platform'
  | 'cube'
  | 'spiral'
  | 'ring'
  | 'dome';

export interface PatternOption {
  id: PlacementPattern;
  name: string;
  summary: string;
}

export const PATTERN_OPTIONS: readonly PatternOption[] = [
  { id: 'flood', name: 'Flood Fill', summary: 'Spreads organically around obstacles' },
  { id: 'line', name: 'Line / Bridge', summary: 'Extends straight, reroutes if blocked' },
  { id: 'wall', name: 'Wall', summary: 'Builds upright along your facing axis' },
  { id: 'platform', name: 'Platform', summary: 'Lays a flat horizontal floor layer' },
  { id: 'cube', name: 'Solid Cube', summary: 'Packs blocks into a compact 3D block' },
  { id: 'spiral', name: 'Spiral', summary: 'Winds outward on the same elevation' },
  { id: 'ring', name: 'Hollow Ring', summary: 'Traces an open square perimeter' },
  { id: 'dome', name: 'Dome', summary: 'Shapes a rounded arched mound' },
] as const;

export type PlacementDirection = 'auto' | 'px' | 'nx' | 'pz' | 'nz' | 'py' | 'ny';

export interface DirectionOption {
  id: PlacementDirection;
  label: string;
  shortLabel: string;
  vector: [number, number, number] | null;
}

export const DIRECTION_OPTIONS: readonly DirectionOption[] = [
  { id: 'auto', label: 'Auto (Surface)', shortLabel: 'Auto', vector: null },
  { id: 'px', label: 'East (+X)', shortLabel: '+X', vector: [1, 0, 0] },
  { id: 'nx', label: 'West (-X)', shortLabel: '-X', vector: [-1, 0, 0] },
  { id: 'pz', label: 'South (+Z)', shortLabel: '+Z', vector: [0, 0, 1] },
  { id: 'nz', label: 'North (-Z)', shortLabel: '-Z', vector: [0, 0, -1] },
  { id: 'py', label: 'Up (+Y)', shortLabel: '+Y', vector: [0, 1, 0] },
  { id: 'ny', label: 'Down (-Y)', shortLabel: '-Y', vector: [0, -1, 0] },
] as const;

export type InteractionMode =
  | 'duplicate'
  | 'place'
  | 'break'
  | 'talk'
  | 'flint_steel'
  | 'atomic_tnt'
  | 'nuclear_bomb'
  | 'water_missile'
  | 'lava_missile'
  | 'nuclear_missile'
  | 'villager'
  | 'iron_golem'
  | 'soldier_emerald'
  | 'soldier_sapphire'
  | 'aa_tower'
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
  | 'airplane'
  | 'eye_of_ender';

export const FLAMMABLE_BLOCKS: ReadonlySet<BlockId> = new Set<BlockId>([
  'oak_planks',
  'oak_log',
  'oak_leaves',
]);

export type TimePhase = 'day' | 'sunset' | 'night' | 'dawn';

export interface DayNightTelemetry {
  phase: TimePhase;
  dayTime: number; // 0..1 where 0.25=noon, 0.5=sunset, 0.75=midnight, 0.0=dawn
  clockLabel: string;
  paused: boolean;
}

export type AnimationSpeed = 'instant' | 'wave';

export type WorldPresetId = 'meadow' | 'maze' | 'fortress' | 'flat';

export interface WorldPresetOption {
  id: WorldPresetId;
  name: string;
  summary: string;
}

export const WORLD_PRESET_OPTIONS: readonly WorldPresetOption[] = [
  { id: 'meadow', name: 'Village Meadow', summary: 'Houses, well, forge, trees, and villagers' },
  { id: 'maze', name: 'Obstacle Maze', summary: 'Tight corridors for overflow routing tests' },
  { id: 'fortress', name: 'Stone Courtyard', summary: 'Walled enclosure with towers and pillars' },
  { id: 'flat', name: 'Open Flat', summary: 'Unobstructed canvas for large builds' },
] as const;

export const AMOUNT_PRESETS = [5, 10, 25, 50, 100, 250, 500, 1000] as const;

export const WORLD_SIZE_OPTIONS = [
  { id: 'small', halfSize: 28, label: '57×57' },
  { id: 'medium', halfSize: 38, label: '77×77' },
  { id: 'large', halfSize: 46, label: '93×93' },
  { id: 'huge', halfSize: 54, label: '109×109' },
] as const;

export const WORLD_MAX_SCALE_BLOCKS = 80_000_000_000;
export const WORLD_SCALE_PRESETS = [
  { value: 1_000_000, label: '1M' },
  { value: 100_000_000, label: '100M' },
  { value: 1_000_000_000, label: '1B' },
  { value: 10_000_000_000, label: '10B' },
  { value: 80_000_000_000, label: '80B' },
] as const;

export type DimensionId = 'overworld' | 'nether' | 'end';

export interface HiddenStructureInfo {
  id: 'stronghold' | 'pyramid_vault' | 'mountain_bunker';
  nameEn: string;
  nameFa: string;
  x: number;
  y: number;
  z: number;
  discovered: boolean;
}

export interface WorldRegionLandmark {
  id: string;
  nameEn: string;
  nameFa: string;
  countryEn: string;
  countryFa: string;
  x: number;
  z: number;
  color: string;
}

export interface EyeOfEnderTelemetry {
  active: boolean;
  targetNameEn: string;
  targetNameFa: string;
  distanceBlocks: number;
  directionEn: string;
  directionFa: string;
  discoveredCount: number;
  totalCount: number;
}

export const WORLD_YEAR_MIN = 1800;
export const WORLD_YEAR_MAX = 2150;
export const YEAR_PRESETS = [1900, 1950, 2026, 2075, 2150] as const;

export type CityEraId = 'historic' | 'industrial' | 'modern' | 'futuristic';

export type CityStyleId = 'auto' | 'classic' | 'brick' | 'modern_glass' | 'futuristic';

export type CityHeightId = 'auto' | 'low' | 'medium' | 'tall' | 'skyscraper';

export type DockSection = 'blocks' | 'bombs' | 'mobs' | 'world';

export interface HorrorState {
  enabled: boolean;
  herobrineActive: boolean;
  herobrineCount: number;
}

export interface CreatureCounts {
  sheep: number;
  cows: number;
  pigs: number;
  chickens: number;
  wolves: number;
  endermen: number;
  herobrine: number;
}

export function getEraForYear(year: number): CityEraId {
  if (year < 1945) return 'historic';
  if (year < 1995) return 'industrial';
  if (year < 2045) return 'modern';
  return 'futuristic';
}

export type MilitaryTier = 0 | 1 | 2 | 3 | 4;

export const POPULATION_TICK_SECONDS = 20;

export function getMilitaryTierForYear(year: number): MilitaryTier {
  if (year < 2026) return 0; // Medieval Guards (Villagers + Golems)
  if (year < 2055) return 1; // Modern Army (Soldiers + Tanks)
  if (year < 2090) return 2; // Armored Tech (Heavy Soldiers + Twin-Barrel Tanks)
  if (year < WORLD_YEAR_MAX) return 3; // Cyber/Plasma Era (Plasma Soldiers + Hover/Plasma Tanks)
  return 4; // Final Year 2150: Full Strategic Missiles Era
}

export function getMilitaryTierMeta(tier: MilitaryTier): {
  id: 'medieval' | 'modern' | 'armored' | 'cyber' | 'missile';
  soldierHp: number;
  soldierDmg: number;
  tankHp: number;
  tankDmg: number;
  autonomousMissiles: boolean;
  isPlasma: boolean;
} {
  switch (tier) {
    case 0:
      return { id: 'medieval', soldierHp: 10, soldierDmg: 2, tankHp: 28, tankDmg: 6, autonomousMissiles: false, isPlasma: false };
    case 1:
      return { id: 'modern', soldierHp: 14, soldierDmg: 3, tankHp: 34, tankDmg: 8, autonomousMissiles: false, isPlasma: false };
    case 2:
      return { id: 'armored', soldierHp: 18, soldierDmg: 4, tankHp: 44, tankDmg: 10, autonomousMissiles: false, isPlasma: false };
    case 3:
      return { id: 'cyber', soldierHp: 22, soldierDmg: 5, tankHp: 54, tankDmg: 13, autonomousMissiles: false, isPlasma: true };
    case 4:
      return { id: 'missile', soldierHp: 26, soldierDmg: 6, tankHp: 64, tankDmg: 16, autonomousMissiles: true, isPlasma: true };
  }
}

export interface CountryDesignConfig {
  level: number; // 1..5 development level
  style: CityStyleId;
  height: CityHeightId;
  wins: number;
  territoryShare: number; // 0..100 percentage of map
  annexed: boolean;
  generation?: number; // Increments when a defeated village is replaced by a new emergent village
}

export interface WarVictoryEvent {
  winner: KingdomId;
  loser: KingdomId;
  newLevel: number;
  territoryShare: number;
  newYear: number;
  newVillageNameEn?: string;
  newVillageNameFa?: string;
  newGeneration?: number;
  nuclearUnlocked?: boolean;
  permanentlyDestroyed?: boolean;
}

export type NuclearTargetPreset = 'emerald' | 'sapphire' | 'evil_tribe' | 'center';

export interface WarTelemetry {
  relation: KingdomRelation;
  emeraldShare: number;
  sapphireShare: number;
  emeraldPower: number;
  sapphirePower: number;
  nuclearUnlocked: boolean;
  nuclearBlastRadius: number;
  emeraldNameEn: string;
  emeraldNameFa: string;
  sapphireNameEn: string;
  sapphireNameFa: string;
  worldYear: number;
  militaryTier: MilitaryTier;
  emeraldPopulation: number;
  sapphirePopulation: number;
  emeraldLastPopGain: number;
  sapphireLastPopGain: number;
  emeraldLosing: boolean;
  sapphireLosing: boolean;
  populationCountdown: number;
  emeraldSoldiers: number;
  emeraldTanks: number;
  sapphireSoldiers: number;
  sapphireTanks: number;
  emeraldDestroyed?: boolean;
  sapphireDestroyed?: boolean;
}

export function getCountryDisplayName(
  id: KingdomId,
  generation: number | undefined,
  lang: 'en' | 'fa',
): string {
  const gen = Math.max(1, generation ?? 1);
  if (id === 'emerald') {
    if (gen === 1) return lang === 'fa' ? 'زمرد' : 'Emerald';
    if (gen === 2) return lang === 'fa' ? 'زمرد نو' : 'New Emerald';
    return lang === 'fa' ? `زمرد ${gen}` : `Emerald ${gen}`;
  }
  if (gen === 1) return lang === 'fa' ? 'یاقوت' : 'Sapphire';
  if (gen === 2) return lang === 'fa' ? 'یاقوت نو' : 'New Sapphire';
  return lang === 'fa' ? `یاقوت ${gen}` : `Sapphire ${gen}`;
}

export function isNuclearUnlocked(config: {
  worldYear: number;
  countries: Record<KingdomId, CountryDesignConfig>;
}): boolean {
  const em = config.countries.emerald;
  const sa = config.countries.sapphire;
  return (
    em.level >= 3 ||
    sa.level >= 3 ||
    em.wins >= 1 ||
    sa.wins >= 1 ||
    em.territoryShare >= 70 ||
    sa.territoryShare >= 70 ||
    config.worldYear >= 2035
  );
}

export const DEFAULT_COUNTRY_DESIGNS: Record<KingdomId, CountryDesignConfig> = {
  emerald: {
    level: 2,
    style: 'auto',
    height: 'auto',
    wins: 0,
    territoryShare: 50,
    annexed: false,
    generation: 1,
  },
  sapphire: {
    level: 2,
    style: 'auto',
    height: 'auto',
    wins: 0,
    territoryShare: 50,
    annexed: false,
    generation: 1,
  },
};

export interface DuplicatorConfig {
  selectedBlock: BlockId;
  matchTargetBlock: boolean;
  count: number;
  maxLimit: number;
  pattern: PlacementPattern;
  direction: PlacementDirection;
  autoOverflow: boolean;
  animationSpeed: AnimationSpeed;
  worldHalfSize: number;
  worldScaleBlocks: number;
  blockDensity: number;
  villageHouses: number;
  worldYear: number;
  autoAdvanceYear: boolean;
  nuclearBlastRadius: number;
  countries: Record<KingdomId, CountryDesignConfig>;
}

export const DEFAULT_CONFIG: DuplicatorConfig = {
  selectedBlock: 'dirt',
  matchTargetBlock: true,
  count: 25,
  maxLimit: HARD_MAX_BLOCKS,
  pattern: 'flood',
  direction: 'auto',
  autoOverflow: true,
  animationSpeed: 'wave',
  worldHalfSize: 54,
  worldScaleBlocks: 100_000_000,
  blockDensity: 100,
  villageHouses: 6,
  worldYear: 2026,
  autoAdvanceYear: true,
  nuclearBlastRadius: 14,
  countries: {
    emerald: { ...DEFAULT_COUNTRY_DESIGNS.emerald },
    sapphire: { ...DEFAULT_COUNTRY_DESIGNS.sapphire },
  },
};

export interface VoxelCoord {
  x: number;
  y: number;
  z: number;
}

export interface PlannedPlacement {
  x: number;
  y: number;
  z: number;
  rerouted: boolean;
}

export interface DuplicationPlan {
  blockId: BlockId;
  requested: number;
  cappedCount: number;
  placements: PlannedPlacement[];
  reroutedCount: number;
  blockedOut: boolean;
  hitLimit: boolean;
}

export interface LastOperationSummary {
  blockId: BlockId;
  placed: number;
  requested: number;
  rerouted: number;
  pattern: PlacementPattern;
  durationMs: number;
}

export type VillagerJobId = 'farmer' | 'blacksmith' | 'butcher' | 'fisherman' | 'builder';

export const VILLAGER_JOBS: readonly VillagerJobId[] = [
  'farmer',
  'blacksmith',
  'butcher',
  'fisherman',
  'builder',
] as const;

export type VillagerActivityState =
  | 'working'
  | 'going_to_work'
  | 'going_home'
  | 'sleeping'
  | 'fleeing'
  | 'defending'
  | 'wandering';

export type KingdomId = 'emerald' | 'sapphire';

export type KingdomRelation = 'peace' | 'war';

export interface KingdomCounts {
  emeraldVillagers: number;
  emeraldGolems: number;
  emeraldSoldiers: number;
  emeraldTanks: number;
  emeraldAaTowers?: number;
  sapphireVillagers: number;
  sapphireGolems: number;
  sapphireSoldiers: number;
  sapphireTanks: number;
  sapphireAaTowers?: number;
  activeAircraft?: number;
  evilTribe: number;
}

export type TerritoryOwner = KingdomId | 'evil_tribe';

export interface TerritoryRegionSnapshot {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  width: number;
  depth: number;
  area: number;
  share: number;
  level: number;
  wins: number;
  flagOwner: TerritoryOwner;
  destroyed?: boolean;
}

export interface TerritoryBordersSnapshot {
  visible: boolean;
  worldHalfSize: number;
  worldWidth: number;
  worldScaleBlocks?: number;
  landmarks?: WorldRegionLandmark[];
  structures?: HiddenStructureInfo[];
  dimension?: DimensionId;
  emerald: TerritoryRegionSnapshot;
  sapphire: TerritoryRegionSnapshot;
  evil: {
    active: boolean;
    count: number;
    share: number;
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    width: number;
    depth: number;
    area: number;
  };
  borderLineX: number;
}

export type VillagerBroadcastOrder =
  | 'gather_castle'
  | 'bow_king'
  | 'cheer'
  | 'work'
  | 'defend';

export interface VoiceBroadcastMessage {
  id: string;
  speaker: 'player' | 'king' | 'villager' | 'system';
  speakerName: string;
  text: string;
}

export interface VillagerSnapshot {
  id: number;
  nameEn: string;
  nameFa: string;
  professionEn: string;
  professionFa: string;
  job: VillagerJobId;
  kingdom: KingdomId;
  isKing?: boolean;
  activity: VillagerActivityState;
  taskProgress: number; // 0..100
  workDoneCount: number;
  inventoryLabelEn: string;
  inventoryLabelFa: string;
  health: number;
  maxHealth: number;
  x: number;
  y: number;
  z: number;
}

export interface FlightTelemetry {
  active: boolean;
  speed: number;
  altitude: number;
  faction?: KingdomId;
  hp?: number;
  maxHp?: number;
  underFire?: boolean;
}

export interface AirDefenseEvent {
  kind:
    | 'jet_launched'
    | 'jet_shot_down'
    | 'bomb_dropped'
    | 'nuke_dropped'
    | 'aa_placed'
    | 'soldier_placed'
    | 'player_shot_down';
  kingdom: KingdomId;
  x?: number;
  z?: number;
}

export type CameraViewMode = 'orbit' | 'first_person' | 'third_person';

export type HeldToolId =
  | 'hand'
  | 'wood_pickaxe'
  | 'stone_pickaxe'
  | 'iron_sword'
  | 'diamond_sword'
  | 'torch';

export type SurvivalItemId =
  | 'oak_log'
  | 'oak_planks'
  | 'stick'
  | 'cobblestone'
  | 'stone'
  | 'stone_bricks'
  | 'dirt'
  | 'sand'
  | 'glass'
  | 'bricks'
  | 'gold_block'
  | 'diamond_block'
  | 'glowstone'
  | 'iron_ingot'
  | 'wheat'
  | 'bread'
  | 'beef'
  | 'torch'
  | 'wood_pickaxe'
  | 'stone_pickaxe'
  | 'iron_sword'
  | 'diamond_sword';

export interface CraftingRecipe {
  id: string;
  output: SurvivalItemId;
  outputCount: number;
  ingredients: Array<{ item: SurvivalItemId; count: number }>;
  category: 'materials' | 'tools' | 'food' | 'blocks';
  gridPattern: (SurvivalItemId | null)[]; // 9 slots (3x3) for visual crafting preview
}

export const INITIAL_INVENTORY: Record<SurvivalItemId, number> = {
  oak_log: 6,
  oak_planks: 8,
  stick: 4,
  cobblestone: 6,
  stone: 4,
  stone_bricks: 0,
  dirt: 12,
  sand: 4,
  glass: 2,
  bricks: 0,
  gold_block: 2,
  diamond_block: 2,
  glowstone: 0,
  iron_ingot: 4,
  wheat: 6,
  bread: 2,
  beef: 1,
  torch: 4,
  wood_pickaxe: 1,
  stone_pickaxe: 0,
  iron_sword: 0,
  diamond_sword: 0,
};

export const TOOL_STATS: Record<HeldToolId, { damage: number; miningSpeed: number; color: string; kind: 'hand' | 'pickaxe' | 'sword' | 'torch' }> = {
  hand: { damage: 2, miningSpeed: 1, color: '#c68b5e', kind: 'hand' },
  wood_pickaxe: { damage: 3, miningSpeed: 1.8, color: '#b6905b', kind: 'pickaxe' },
  stone_pickaxe: { damage: 4, miningSpeed: 2.8, color: '#9ca3af', kind: 'pickaxe' },
  iron_sword: { damage: 6, miningSpeed: 1.4, color: '#e5e7eb', kind: 'sword' },
  diamond_sword: { damage: 10, miningSpeed: 1.6, color: '#22d3ee', kind: 'sword' },
  torch: { damage: 2, miningSpeed: 1.0, color: '#fbbf24', kind: 'torch' },
};

export const CRAFTING_RECIPES: readonly CraftingRecipe[] = [
  {
    id: 'planks',
    output: 'oak_planks',
    outputCount: 4,
    ingredients: [{ item: 'oak_log', count: 1 }],
    category: 'materials',
    gridPattern: [null, null, null, null, 'oak_log', null, null, null, null],
  },
  {
    id: 'sticks',
    output: 'stick',
    outputCount: 4,
    ingredients: [{ item: 'oak_planks', count: 2 }],
    category: 'materials',
    gridPattern: [null, null, null, null, 'oak_planks', null, null, 'oak_planks', null],
  },
  {
    id: 'torches',
    output: 'torch',
    outputCount: 4,
    ingredients: [
      { item: 'oak_planks', count: 1 },
      { item: 'stick', count: 1 },
    ],
    category: 'materials',
    gridPattern: [null, null, null, null, 'oak_planks', null, null, 'stick', null],
  },
  {
    id: 'wood_pickaxe',
    output: 'wood_pickaxe',
    outputCount: 1,
    ingredients: [
      { item: 'oak_planks', count: 3 },
      { item: 'stick', count: 2 },
    ],
    category: 'tools',
    gridPattern: ['oak_planks', 'oak_planks', 'oak_planks', null, 'stick', null, null, 'stick', null],
  },
  {
    id: 'stone_pickaxe',
    output: 'stone_pickaxe',
    outputCount: 1,
    ingredients: [
      { item: 'cobblestone', count: 3 },
      { item: 'stick', count: 2 },
    ],
    category: 'tools',
    gridPattern: ['cobblestone', 'cobblestone', 'cobblestone', null, 'stick', null, null, 'stick', null],
  },
  {
    id: 'iron_sword',
    output: 'iron_sword',
    outputCount: 1,
    ingredients: [
      { item: 'iron_ingot', count: 2 },
      { item: 'stick', count: 1 },
    ],
    category: 'tools',
    gridPattern: [null, 'iron_ingot', null, null, 'iron_ingot', null, null, 'stick', null],
  },
  {
    id: 'diamond_sword',
    output: 'diamond_sword',
    outputCount: 1,
    ingredients: [
      { item: 'diamond_block', count: 2 },
      { item: 'stick', count: 1 },
    ],
    category: 'tools',
    gridPattern: [null, 'diamond_block', null, null, 'diamond_block', null, null, 'stick', null],
  },
  {
    id: 'bread',
    output: 'bread',
    outputCount: 1,
    ingredients: [{ item: 'wheat', count: 3 }],
    category: 'food',
    gridPattern: [null, null, null, 'wheat', 'wheat', 'wheat', null, null, null],
  },
  {
    id: 'stone_bricks',
    output: 'stone_bricks',
    outputCount: 4,
    ingredients: [{ item: 'stone', count: 4 }],
    category: 'blocks',
    gridPattern: ['stone', 'stone', null, 'stone', 'stone', null, null, null, null],
  },
  {
    id: 'glass',
    output: 'glass',
    outputCount: 2,
    ingredients: [{ item: 'sand', count: 2 }],
    category: 'blocks',
    gridPattern: [null, null, null, 'sand', 'sand', null, null, null, null],
  },
  {
    id: 'bricks',
    output: 'bricks',
    outputCount: 4,
    ingredients: [
      { item: 'dirt', count: 4 },
      { item: 'sand', count: 1 },
    ],
    category: 'blocks',
    gridPattern: ['dirt', 'dirt', null, 'dirt', 'dirt', null, null, 'sand', null],
  },
  {
    id: 'glowstone',
    output: 'glowstone',
    outputCount: 2,
    ingredients: [
      { item: 'gold_block', count: 2 },
      { item: 'glass', count: 1 },
    ],
    category: 'blocks',
    gridPattern: [null, 'gold_block', null, 'gold_block', 'glass', null, null, null, null],
  },
] as const;

export interface PlayerTelemetry {
  cameraMode: CameraViewMode;
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  xp: number;
  level: number;
  flying: boolean;
  sprinting: boolean;
  pointerLocked: boolean;
  dead: boolean;
  heldTool: HeldToolId;
  x: number;
  y: number;
  z: number;
}

export interface HoverInfo {
  blockId: BlockId;
  coord: VoxelCoord;
  placeCoord: VoxelCoord;
  normal: [number, number, number];
  previewCount: number;
  reroutedCount: number;
  blockedOut: boolean;
  effectiveBlock: BlockId;
}

export function voxelKey(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

export function parseVoxelKey(key: string): VoxelCoord {
  const parts = key.split(',');
  return {
    x: Number(parts[0]),
    y: Number(parts[1]),
    z: Number(parts[2]),
  };
}

export function isInsideWorld(x: number, y: number, z: number): boolean {
  return (
    x >= WORLD_MIN_X &&
    x <= WORLD_MAX_X &&
    y >= WORLD_MIN_Y &&
    y <= WORLD_MAX_Y &&
    z >= WORLD_MIN_Z &&
    z <= WORLD_MAX_Z
  );
}

function clampCountry(
  raw: Partial<CountryDesignConfig> | undefined,
  fallback: CountryDesignConfig,
): CountryDesignConfig {
  const validStyles: CityStyleId[] = ['auto', 'classic', 'brick', 'modern_glass', 'futuristic'];
  const validHeights: CityHeightId[] = ['auto', 'low', 'medium', 'tall', 'skyscraper'];
  const annexed = typeof raw?.annexed === 'boolean' ? raw.annexed : fallback.annexed;
  const level = Math.max(1, Math.min(5, Math.round(Number(raw?.level ?? fallback.level) || fallback.level)));
  const wins = annexed ? 0 : Math.max(0, Math.min(99, Math.round(Number(raw?.wins ?? fallback.wins) || 0)));
  const rawShare = Number(raw?.territoryShare);
  const territoryShare = annexed
    ? 0
    : Number.isFinite(rawShare)
      ? Math.max(0, Math.min(100, Math.round(rawShare)))
      : fallback.territoryShare;
  return {
    level,
    style: raw?.style && validStyles.includes(raw.style) ? raw.style : fallback.style,
    height: raw?.height && validHeights.includes(raw.height) ? raw.height : fallback.height,
    wins,
    territoryShare,
    annexed,
    generation: Math.max(1, Math.min(99, Math.round(Number(raw?.generation ?? fallback.generation ?? 1) || 1))),
  };
}

export function clampConfig(raw: Partial<DuplicatorConfig>): DuplicatorConfig {
  const maxLimit = Math.max(
    1,
    Math.min(HARD_MAX_BLOCKS, Math.round(Number(raw.maxLimit ?? DEFAULT_CONFIG.maxLimit) || HARD_MAX_BLOCKS)),
  );
  const count = Math.max(
    1,
    Math.min(maxLimit, Math.round(Number(raw.count ?? DEFAULT_CONFIG.count) || 1)),
  );
  const worldHalfSize = Math.max(
    28,
    Math.min(54, Math.round(Number(raw.worldHalfSize ?? DEFAULT_CONFIG.worldHalfSize) || DEFAULT_CONFIG.worldHalfSize)),
  );
  const blockDensity = Math.max(
    15,
    Math.min(100, Math.round(Number(raw.blockDensity ?? DEFAULT_CONFIG.blockDensity) || 100)),
  );
  const villageHouses = Math.max(
    0,
    Math.min(8, Math.round(Number(raw.villageHouses ?? DEFAULT_CONFIG.villageHouses) ?? 6)),
  );
  const worldYear = Math.max(
    WORLD_YEAR_MIN,
    Math.min(WORLD_YEAR_MAX, Math.round(Number(raw.worldYear ?? DEFAULT_CONFIG.worldYear) || DEFAULT_CONFIG.worldYear)),
  );
  return {
    selectedBlock: raw.selectedBlock && raw.selectedBlock in BLOCK_MAP ? raw.selectedBlock : DEFAULT_CONFIG.selectedBlock,
    matchTargetBlock: typeof raw.matchTargetBlock === 'boolean' ? raw.matchTargetBlock : DEFAULT_CONFIG.matchTargetBlock,
    count,
    maxLimit,
    pattern: raw.pattern && PATTERN_OPTIONS.some((p) => p.id === raw.pattern) ? raw.pattern : DEFAULT_CONFIG.pattern,
    direction: raw.direction && DIRECTION_OPTIONS.some((d) => d.id === raw.direction) ? raw.direction : DEFAULT_CONFIG.direction,
    autoOverflow: typeof raw.autoOverflow === 'boolean' ? raw.autoOverflow : DEFAULT_CONFIG.autoOverflow,
    animationSpeed: raw.animationSpeed === 'instant' || raw.animationSpeed === 'wave' ? raw.animationSpeed : DEFAULT_CONFIG.animationSpeed,
    worldHalfSize,
    worldScaleBlocks: Math.max(
      100,
      Math.min(
        WORLD_MAX_SCALE_BLOCKS,
        Math.round(Number(raw.worldScaleBlocks ?? DEFAULT_CONFIG.worldScaleBlocks) || DEFAULT_CONFIG.worldScaleBlocks),
      ),
    ),
    blockDensity,
    villageHouses,
    worldYear,
    autoAdvanceYear:
      typeof raw.autoAdvanceYear === 'boolean' ? raw.autoAdvanceYear : DEFAULT_CONFIG.autoAdvanceYear,
    nuclearBlastRadius: Math.max(
      10,
      Math.min(20, Math.round(Number(raw.nuclearBlastRadius ?? DEFAULT_CONFIG.nuclearBlastRadius) || 14)),
    ),
    countries: {
      emerald: clampCountry(raw.countries?.emerald, DEFAULT_COUNTRY_DESIGNS.emerald),
      sapphire: clampCountry(raw.countries?.sapphire, DEFAULT_COUNTRY_DESIGNS.sapphire),
    },
  };
}

export function formatCompactBlocks(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(value % 1_000_000_000 === 0 ? 0 : 1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value % 1_000 === 0 ? 0 : 1)}K`;
  return String(Math.round(value));
}
