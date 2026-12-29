import {
  BlockId,
  CameraViewMode,
  CityEraId,
  CityHeightId,
  CityStyleId,
  DimensionId,
  DockSection,
  HeldToolId,
  InteractionMode,
  PlacementDirection,
  PlacementPattern,
  SurvivalItemId,
  VillagerActivityState,
  VillagerJobId,
  WorldPresetId,
} from '../types/duplicator';

export type Language = 'en' | 'fa';

export interface Translations {
  appTitle: string;
  metaDescription: string;
  subtitleClickDuplicate: string;
  subtitleClickPlace: string;
  subtitleClickBreak: string;
  subtitleClickTalk: string;
  subtitleClickTnt: string;
  subtitleClickWaterMissile: string;
  subtitleClickLavaMissile: string;
  subtitleClickNuclear: string;
  subtitleClickVillager: string;
  subtitleClickGolem: string;
  subtitleClickRaider: string;
  subtitleClickZombie: string;
  subtitleClickSkeleton: string;
  subtitleClickCreeper: string;
  subtitleClickSpider: string;
  subtitleClickEnderman: string;
  subtitleClickHerobrine: string;
  subtitleClickSheep: string;
  subtitleClickCow: string;
  subtitleClickPig: string;
  subtitleClickChicken: string;
  subtitleClickWolf: string;
  subtitleClickKing: string;
  subtitleClickEvilTribe: string;
  subtitleClickFlintSteel: string;
  subtitleClickAirplane: string;
  subtitleClickEyeOfEnder: string;
  subtitleRightClick: string;
  subtitleShiftConfig: string;
  languageLabel: string;
  english: string;
  persian: string;
  showControls: string;
  hideControls: string;
  hideControlsTitle: string;
  shiftHeldBanner: string;
  modes: Record<InteractionMode, { label: string; title: string }>;
  blocksLabel: string;
  maxLabel: string;
  undo: string;
  undoTitle: string;
  resetCameraTitle: string;
  muteTitle: string;
  unmuteTitle: string;
  configure: string;
  configureTitle: string;
  voice: string;
  voiceListening: string;
  voiceTitle: string;
  voicePanelTitle: string;
  voicePlaceholder: string;
  voiceRun: string;
  voiceMicStart: string;
  voiceMicStop: string;
  voiceUnsupported: string;
  voiceDenied: string;
  voiceExamplesTitle: string;
  voiceExamples: string[];
  voiceHeardVillagers: string;
  voiceHeardKing: string;
  voiceAutoOn: string;
  voiceAutoOff: string;
  voiceAutoOpenTitle: string;
  voiceBroadcastEmpty: string;
  voiceSpeakerYou: string;
  voiceSpeakerKing: string;
  voiceSpeakerVillagers: string;
  voiceSpeakerSystem: string;
  voiceKingReplies: {
    gather_castle: string;
    bow_king: string;
    cheer: string;
    work: string;
    defend: string;
    general: string;
  };
  voiceVillagerReplies: {
    gather_castle: string;
    bow_king: string;
    cheer: string;
    work: string;
    defend: string;
    general: string;
  };
  worldStats: (
    blocks: string,
    villagers: number,
    golems: number,
    raiders: number,
    zombies: number,
    skeletons: number,
    fires: number,
    creepers?: number,
    spiders?: number,
  ) => string;
  controlsHint: string;
  noOpenSpace: string;
  bedrockProtected: string;
  rerouted: (count: number) => string;
  configTitle: string;
  configSubtitleShift: string;
  configSubtitleNormal: string;
  closeLabel: string;
  blockTypeSection: string;
  matchClickedBlock: string;
  blocksToGenerate: string;
  blocksToGenerateAria: string;
  maxLimitLabel: string;
  maxLimitCap: (cap: string) => string;
  maxLimitAria: string;
  maxLimitHelp: string;
  patternSection: string;
  directionSection: string;
  overflowTitle: string;
  overflowDesc: string;
  placementSpeed: string;
  speedWave: string;
  speedInstant: string;
  worldSettingsSection: string;
  worldSizeLabel: string;
  blockDensityLabel: string;
  reduceBlocksBtn: string;
  villageHousesLabel: string;
  saveSnapshotBtn: string;
  restoreSnapshotBtn: string;
  snapshotSavedHint: string;
  worldSettingsHelp: string;
  worldArenaSection: string;
  clearAboveGround: string;
  entitiesSection: string;
  spawnVillager: string;
  spawnGolem: string;
  spawnRaider: string;
  spawnZombie: string;
  spawnSkeleton: string;
  spawnCreeper: string;
  spawnSpider: string;
  spawnKing: string;
  talkKing: string;
  flintSteelAction: string;
  extinguishFires: string;
  dayNightSection: string;
  setDay: string;
  setSunset: string;
  setNight: string;
  pauseCycle: string;
  resumeCycle: string;
  timePhases: Record<'day' | 'sunset' | 'night' | 'dawn', string>;
  toggleTimeTitle: string;
  launchRaid: string;
  spawnEvilTribe: string;
  evilTribeWave: string;
  bordersBtn: string;
  bordersHideBtn: string;
  bordersTitle: string;
  bordersPanel: {
    title: string;
    emerald: string;
    sapphire: string;
    evil: string;
    evilShort: string;
    size: string;
    area: string;
    flagBy: string;
    noEvil: string;
  };
  dropAtomicTnt: string;
  launchWaterMissile: string;
  launchLavaMissile: string;
  flyAirplane: string;
  talkVillager: string;
  clearEntities: string;
  shiftTipPrefix: string;
  shiftTipKey: string;
  shiftTipSuffix: string;
  done: string;
  contextLostTitle: string;
  contextLostBody: string;
  flightTitle: string;
  flightSpeed: string;
  flightAltitude: string;
  flightControlsHint: string;
  flightExit: string;
  fireWaterMissile: string;
  fireLavaMissile: string;
  villagerChatTitle: string;
  villagerHpLabel: (hp: number, max: number) => string;
  villagerLowHp: string;
  villagerDefeated: string;
  villagerGreeting: (name: string, profession: string) => string;
  villagerInputPlaceholder: string;
  villagerSend: string;
  villagerThinking: string;
  villagerMicStart: string;
  villagerMicStop: string;
  villagerMicUnsupported: string;
  villagerMicDenied: string;
  villagerErrorMissingKey: string;
  villagerErrorGeneric: string;
  villagerQuickPrompts: string[];
  villagerJobs: Record<VillagerJobId, string>;
  villagerActivities: Record<VillagerActivityState, string>;
  villagerJobSection: string;
  villagerWorkOutput: string;
  spawnByJobSection: string;
  cameraModeTitle: string;
  cameraModes: Record<CameraViewMode, string>;
  craftingBtn: string;
  craftingTitle: string;
  craftingGridLabel: string;
  recipesLabel: string;
  craftBtn: string;
  equipToolLabel: string;
  inventoryLabel: string;
  eatBreadBtn: string;
  eatBeefBtn: string;
  playerControlsHint: string;
  playerFlyingLabel: string;
  playerHpAria: (hp: number, max: number) => string;
  playerHungerAria: (h: number, max: number) => string;
  youDiedTitle: string;
  youDiedSubtitle: (level: string) => string;
  respawnBtn: string;
  heldTools: Record<HeldToolId, string>;
  survivalItems: Record<SurvivalItemId, string>;
  blocks: Record<BlockId, string>;
  patterns: Record<PlacementPattern, { name: string; summary: string }>;
  directions: Record<PlacementDirection, string>;
  presets: Record<WorldPresetId, { name: string; summary: string }>;
  toasts: {
    placed: (count: number, block: string, pattern: string) => string;
    placedRerouted: (count: number, block: string, pattern: string, rerouted: number) => string;
    placedLimited: (count: number, requested: number, block: string) => string;
    loadedPreset: (presetName: string) => string;
    clearedBlocks: string;
    undid: string;
    selectedBlock: (block: string) => string;
    spawnedVillager: string;
    spawnedJobToast: (job: string) => string;
    jobChangedToast: (name: string, job: string) => string;
    spawnedGolem: string;
    spawnedRaider: string;
    spawnedZombie: string;
    spawnedSkeleton: string;
    spawnedCreeper: string;
    spawnedSpider: string;
    spawnedKing: string;
    creeperExploded: (removed: number) => string;
    raidLaunched: (count: number) => string;
    raiderDefeated: string;
    bombExploded: (removed: number) => string;
    fireIgnited: string;
    fireNonFlammable: string;
    firesExtinguished: string;
    nightfall: string;
    timeChanged: (phase: string) => string;
    clearedEntities: string;
    tntArmed: string;
    tntDetonated: (removed: number) => string;
    villagerHurt: (name: string, hp: number, max: number) => string;
    villagerDied: (name: string) => string;
    noVillagerFound: string;
    missileLaunchedWater: string;
    missileLaunchedLava: string;
    missileLaunchedNuclear: string;
    missileImpactWater: (count: number) => string;
    missileImpactLava: (count: number) => string;
    missileImpactNuclear: (count: number) => string;
    nuclearLocked: string;
    nuclearRadiusSet: (radius: number) => string;
    flightStarted: string;
    flightEnded: string;
    worldSizeSet: (label: string) => string;
    blocksReduced: (density: number) => string;
    snapshotSaved: string;
    settingsRestored: string;
    noSnapshot: string;
    languageChanged: string;
    voiceExecuted: (action: string) => string;
    voiceUnknown: (transcript: string) => string;
    voiceCountSet: (count: number) => string;
    voicePatternSet: (pattern: string) => string;
    voiceDirectionSet: (direction: string) => string;
    voiceModeSet: (mode: string) => string;
    voiceResetCam: string;
    voiceConfigOpened: string;
    cameraSwitched: (mode: string) => string;
    craftedToast: (count: number, item: string) => string;
    equippedToolToast: (tool: string) => string;
    ateFoodToast: (food: string) => string;
    minedDropToast: (block: string) => string;
    mobLootToast: (item: string) => string;
    peaceDeclared: string;
    warDeclared: string;
    spawnedEvilTribe: string;
    evilTribeWave: (count: number) => string;
    bordersShown: string;
    bordersHidden: string;
    herobrineSummoned: string;
    herobrineDefeated: string;
    horrorEnabledToast: string;
    horrorDisabledToast: string;
    lightningStruck: string;
  };
  kingdoms: {
    emeraldName: string;
    sapphireName: string;
    emeraldShort: string;
    sapphireShort: string;
    statusPeace: string;
    statusWar: string;
    peaceBtn: string;
    warBtn: string;
    relationAria: string;
    sectionTitle: string;
    sectionSub: string;
    spawnVillagerShort: string;
    spawnGolemShort: string;
    spawnSoldierShort: string;
    spawnTankShort: string;
    villagersShort: string;
    golemsShort: string;
    soldiersShort: string;
    tanksShort: string;
    popShort: string;
  };
  military: {
    tierLabel: string;
    tiers: Record<'medieval' | 'modern' | 'armored' | 'cyber' | 'missile', string>;
    popProductionLabel: string;
    popNormalRate: string;
    popLosingRate: string;
    lastGainPrefix: string;
    nextWaveSec: (sec: number) => string;
    missileEraBadge: string;
  };
  dockSections: Record<DockSection, string>;
  mobsSectionTitle: string;
  mobsFriendlyLabel: string;
  mobsHostileLabel: string;
  summonHerobrine: string;
  horrorModeOn: string;
  horrorModeOff: string;
  horrorModeTitle: string;
  strikeLightning: string;
  herobrineBanner: string;
  horrorBanner: string;
  bombsSectionTitle: string;
  bombsSectionSub: string;
  eraSectionTitle: string;
  eraSectionSub: string;
  eraYearLabel: string;
  autoAdvanceYearLabel: string;
  eras: Record<CityEraId, string>;
  cityStyles: Record<CityStyleId, string>;
  cityHeights: Record<CityHeightId, string>;
  countryLevelLabel: string;
  countryStyleLabel: string;
  countryHeightLabel: string;
  countryTerritory: string;
  countryWins: string;
  countryAnnexed: string;
  countryDestroyed: string;
  claimVictoryBtn: string;
  warVictoryToast: (winner: string, level: number, share: number, year: number) => string;
  yearChangedToast: (year: number, era: string) => string;
  countryUpgradedToast: (country: string, level: number) => string;
  cannotWarEliminatedToast: string;
  cannotSpawnEliminatedToast: (country: string) => string;
  warPowerLabel: string;
  nuclear: {
    title: string;
    lockedShort: string;
    lockedHint: string;
    unlockedBadge: string;
    radiusLabel: string;
    radiusShort: string;
    targetLabel: string;
    launchBtn: string;
    pickTargetBtn: string;
    targets: {
      emerald: string;
      sapphire: string;
      evil_tribe: string;
      center: string;
    };
  };
  treatyBanner: {
    title: string;
    victory: (winner: string, share: number, level: number) => string;
    newVillage: (newName: string) => string;
    destroyed: (name: string) => string;
    peaceSigned: string;
    nuclearUnlocked: string;
    dismiss: string;
  };
  worldScaleLabel: string;
  worldScaleSub: string;
  worldBoundaryLabel: string;
  dimensionLabel: string;
  dimensions: Record<DimensionId, string>;
  eyeThrowBtn: string;
  eyeLaunchedToast: (name: string, dist: number, dir: string) => string;
  eyeFoundAll: string;
  structureFoundToast: (name: string) => string;
  landmarksTitle: string;
  structuresTitle: string;
  discoveredLabel: string;
  hiddenLabel: string;
  restartBtn: string;
  restartTitle: string;
  restartDesc: string;
  restartConfirm: string;
  restartCancel: string;
  restartedToast: string;
  airDefense: {
    aaShort: string;
    sendEmeraldJet: string;
    sendSapphireJet: string;
    flyBomber: string;
    dropBombBtn: string;
    dropNukeBtn: string;
    underFire: string;
    hullLabel: string;
    spawnSoldierShort: string;
    sendJetShort: string;
    jetLaunchedToast: (country: string) => string;
    jetShotDownToast: (country: string) => string;
    playerShotDownToast: string;
    aaPlacedToast: (country: string) => string;
    soldierPlacedToast: (country: string) => string;
    nukeDroppedToast: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'Block Duplicator',
    metaDescription:
      'Interactive 3D Minecraft Block Duplicator sandbox with villages, flyable airplane, talking villagers with 8 HP, water and lava missiles, world settings, and full English & Persian support.',
    subtitleClickDuplicate: 'Click to hit & duplicate',
    subtitleClickPlace: 'Click to place batch',
    subtitleClickBreak: 'Click to break',
    subtitleClickTalk: 'Click a Villager to chat',
    subtitleClickTnt: 'Click to arm Atomic TNT',
    subtitleClickWaterMissile: 'Click to launch Water Missile',
    subtitleClickLavaMissile: 'Click to launch Lava Missile',
    subtitleClickNuclear: 'Click target to launch Nuclear Missile',
    subtitleClickVillager: 'Click to spawn Villager',
    subtitleClickGolem: 'Click to spawn Iron Golem',
    subtitleClickRaider: 'Click to deploy Gray Raider',
    subtitleClickZombie: 'Click to spawn Zombie',
    subtitleClickSkeleton: 'Click to spawn Skeleton',
    subtitleClickCreeper: 'Click to spawn Creeper',
    subtitleClickSpider: 'Click to spawn Spider',
    subtitleClickEnderman: 'Click to spawn Enderman',
    subtitleClickHerobrine: 'Click to summon Herobrine',
    subtitleClickSheep: 'Click to spawn Sheep',
    subtitleClickCow: 'Click to spawn Cow',
    subtitleClickPig: 'Click to spawn Pig',
    subtitleClickChicken: 'Click to spawn Chicken',
    subtitleClickWolf: 'Click to spawn Wolf',
    subtitleClickKing: 'Click to place Royal Ruler',
    subtitleClickEvilTribe: 'Click to deploy Evil Tribe warrior',
    subtitleClickFlintSteel: 'Click wood to ignite fire',
    subtitleClickAirplane: 'Click plane to fly (or F)',
    subtitleClickEyeOfEnder: 'Click to throw Eye of Ender toward hidden structures',
    subtitleRightClick: 'Right-click to place',
    subtitleShiftConfig: 'Shift + Click to configure',
    languageLabel: 'Language',
    english: 'English',
    persian: 'فارسی',
    showControls: 'Show Controls',
    hideControls: 'Hide Controls',
    hideControlsTitle: 'Hide or show controls (H)',
    shiftHeldBanner: 'Shift held — click any block to open Duplicator settings',
    modes: {
      duplicate: { label: 'Hit & Duplicate', title: 'Left-click an existing block to duplicate it' },
      place: { label: 'Place', title: 'Left-click a face to place and duplicate outward' },
      break: { label: 'Break', title: 'Left-click to break blocks or damage Villagers' },
      talk: { label: 'Talk', title: 'Click a Villager to start a voice or text chat' },
      atomic_tnt: { label: 'Atomic TNT', title: 'Click anywhere to drop an Atomic TNT blast' },
      nuclear_bomb: { label: 'Nuclear Bomb', title: 'Place a Nuclear Bomb or drop it from a flying aircraft (massive mushroom cloud)' },
      water_missile: { label: 'Water Missile', title: 'Launch a missile that floods the target with flowing water' },
      lava_missile: { label: 'Lava Missile', title: 'Launch a missile that releases flowing lava on impact' },
      nuclear_missile: { label: 'Nuclear Missile', title: 'Unlockable heavy missile with configurable 10–20 block blast radius' },
      villager: { label: 'Villager', title: 'Click the ground to spawn a Villager (8 HP)' },
      iron_golem: { label: 'Iron Golem', title: 'Click the ground to spawn a guardian Iron Golem' },
      soldier_emerald: { label: 'Emerald Soldier', title: 'Click anywhere to place an Emerald Soldier and boost Emerald power' },
      soldier_sapphire: { label: 'Sapphire Soldier', title: 'Click anywhere to place a Sapphire Soldier and boost Sapphire power' },
      aa_tower: { label: 'AA Camera Tower', title: 'Place a camera-equipped anti-aircraft tower that detects & shoots down enemy planes' },
      gray_raider: { label: 'Gray Raider', title: 'Deploy a Gray Raider that throws bombs from a distance' },
      zombie: { label: 'Zombie', title: 'Spawn a Zombie that attacks Villagers and Golems' },
      skeleton: { label: 'Skeleton', title: 'Spawn a Skeleton archer with bow and arrows' },
      creeper: { label: 'Creeper', title: 'Spawn a green Creeper (explodes near players/villagers, never undead)' },
      spider: { label: 'Spider', title: 'Spawn a fast night Spider with glowing red eyes' },
      enderman: { label: 'Enderman', title: 'Spawn a tall dark Enderman that teleports with purple eyes' },
      herobrine: { label: 'Herobrine', title: 'Summon Herobrine — glowing white eyes, lightning, TNT & darkness' },
      sheep: { label: 'Sheep', title: 'Spawn a peaceful woolly Sheep' },
      cow: { label: 'Cow', title: 'Spawn a peaceful spotted Cow' },
      pig: { label: 'Pig', title: 'Spawn a peaceful pink Pig' },
      chicken: { label: 'Chicken', title: 'Spawn a peaceful flapping Chicken' },
      wolf: { label: 'Wolf', title: 'Spawn a loyal Wolf that guards the village' },
      king: { label: 'King', title: 'Place a wealthy Castle Ruler respected by all villagers' },
      evil_tribe: { label: 'Evil Tribe', title: 'Deploy a hostile Evil Tribe warrior that attacks BOTH countries with axe & bombs' },
      flint_steel: { label: 'Flint & Steel', title: 'Strike blocks to start fires — wood burns and spreads' },
      airplane: { label: 'Fly Plane', title: 'Board the village airplane and fly around the world (F)' },
      eye_of_ender: { label: 'Eye of Ender', title: 'Throw a glowing Eye of Ender to track hidden underground structures' },
    },
    blocksLabel: 'blocks',
    maxLabel: 'Max',
    undo: 'Undo',
    undoTitle: 'Undo last operation (Ctrl+Z)',
    resetCameraTitle: 'Reset camera view (R)',
    muteTitle: 'Mute sound effects',
    unmuteTitle: 'Unmute sound effects',
    configure: 'Configure',
    configureTitle: 'Configure Block Duplicator & World Settings (Shift + Click or E)',
    voice: 'Voice',
    voiceListening: 'Listening',
    voiceTitle: 'Open Voice Control (V)',
    voicePanelTitle: 'Villager & King Voice Chat',
    voicePlaceholder: 'Speak or type anything — villagers & the Ruler hear you!',
    voiceRun: 'Send',
    voiceMicStart: 'Speak',
    voiceMicStop: 'Stop Mic',
    voiceUnsupported: 'Live microphone is unavailable in this browser — type or click a command below.',
    voiceDenied: 'Microphone permission was denied. You can still type or click commands below.',
    voiceExamplesTitle: 'Try speaking or clicking',
    voiceExamples: [
      'Year 1900',
      'Year 2026',
      'Year 2075',
      'Show borders',
      'Evil Tribe attack',
      'Open bombs',
      'Open blocks',
      'Upgrade Emerald',
      'Gather at castle',
      'Bow to king',
      'Declare war',
      'Make peace',
      'Duplicate 50 diamond blocks',
      'Water missile',
      'Lava missile',
      'Switch to Persian',
    ],
    voiceHeardVillagers: 'villagers listening',
    voiceHeardKing: 'Ruler listening',
    voiceAutoOn: 'Auto-Mic ON',
    voiceAutoOff: 'Auto-Mic',
    voiceAutoOpenTitle: 'Keep microphone active so this chat window opens automatically when you speak',
    voiceBroadcastEmpty: 'Start speaking or type a message — every villager and the Castle Ruler can hear your voice.',
    voiceSpeakerYou: 'You (Voice)',
    voiceSpeakerKing: 'King Aurelian',
    voiceSpeakerVillagers: 'Villagers',
    voiceSpeakerSystem: 'Kingdom',
    voiceKingReplies: {
      gather_castle: 'Hear me, citizens! Assemble inside the grand castle courtyard at once!',
      bow_king: 'Rise, faithful villagers. Your respect honors the crown and our royal treasury.',
      cheer: 'Let trumpets sound across the valley! Today our kingdom rejoices!',
      work: 'Return to your stations with pride. Prosperous hands build a great realm.',
      defend: 'Guards and Golems, shield the castle walls! Protect our people!',
      general: 'I heard your voice from my throne hall. Speak your command and the village shall obey.',
    },
    voiceVillagerReplies: {
      gather_castle: 'Right away! Heading to the castle courtyard!',
      bow_king: 'Long live King Aurelian! We bow with deep respect.',
      cheer: 'Hurrah! Long live the kingdom!',
      work: 'Yes! Returning to our farms, forges, and workshops now.',
      defend: 'We stand ready beside the Iron Golems!',
      general: 'We hear you clearly! Tell us if we should gather at the castle, cheer, or work.',
    },
    worldStats: (blocks, villagers, golems, raiders, zombies, skeletons, fires, creepers = 0, spiders = 0) =>
      `${blocks} blocks · ${villagers} villagers · ${golems} golems · ${raiders + zombies + skeletons + creepers + spiders} hostiles${fires > 0 ? ` · ${fires} fire` : ''}`,
    controlsHint: 'Drag to orbit · WASD pan · F fly',
    noOpenSpace: 'No open space available around this block.',
    bedrockProtected: 'Ground bedrock layer cannot be removed.',
    rerouted: (count) => `${count} rerouted`,
    configTitle: 'Block Duplicator & World Settings',
    configSubtitleShift: 'Opened with Shift + Click · Changes preview immediately in the world',
    configSubtitleNormal: 'Customize block types, patterns, world size, block density, villages, and saved presets',
    closeLabel: 'Close configuration menu',
    blockTypeSection: 'Block Type (Includes 7 Stone Types, Water & Lava)',
    matchClickedBlock: 'Match clicked block when hitting',
    blocksToGenerate: 'Blocks to Generate',
    blocksToGenerateAria: 'Blocks to generate slider',
    maxLimitLabel: 'Maximum Limit',
    maxLimitCap: (cap) => `Cap ${cap}`,
    maxLimitAria: 'Maximum limit slider',
    maxLimitHelp: 'Hard cap prevents more than 1,000 blocks per operation and skips occupied spaces.',
    patternSection: 'Placement Pattern',
    directionSection: 'Primary Direction',
    overflowTitle: 'Overflow into open directions',
    overflowDesc: 'When blocked by walls or solid blocks, reroute automatically (previewed in amber).',
    placementSpeed: 'Placement speed',
    speedWave: 'Wave',
    speedInstant: 'Instant',
    worldSettingsSection: 'World & Gameplay Settings',
    worldSizeLabel: 'World Size',
    blockDensityLabel: 'Block & Object Density',
    reduceBlocksBtn: 'Reduce Blocks (-30%)',
    villageHousesLabel: 'Village Houses',
    saveSnapshotBtn: 'Save Snapshot',
    restoreSnapshotBtn: 'Restore Previous Settings',
    snapshotSavedHint: 'Previous configuration saved automatically whenever you resize or reduce the world.',
    worldSettingsHelp: 'Changing world size, density, or village houses rebuilds the terrain immediately.',
    worldArenaSection: 'World Preset',
    clearAboveGround: 'Clear above ground',
    entitiesSection: 'Villages, Missiles, Aircraft & TNT',
    spawnVillager: 'Spawn Villager',
    spawnGolem: 'Spawn Iron Golem',
    spawnRaider: 'Spawn Gray Raider',
    spawnZombie: 'Spawn Zombie',
    spawnSkeleton: 'Spawn Skeleton',
    spawnCreeper: 'Spawn Creeper',
    spawnSpider: 'Spawn Spider',
    spawnKing: 'Spawn King',
    talkKing: 'Audience with King',
    flintSteelAction: 'Flint & Steel',
    extinguishFires: 'Extinguish Fires',
    dayNightSection: 'Day & Night Cycle',
    setDay: 'Day',
    setSunset: 'Sunset',
    setNight: 'Night',
    pauseCycle: 'Pause Cycle',
    resumeCycle: 'Resume Cycle',
    timePhases: {
      day: 'Day',
      sunset: 'Sunset',
      night: 'Night',
      dawn: 'Dawn',
    },
    toggleTimeTitle: 'Click to toggle Day / Night',
    launchRaid: 'Coordinated Raid (3×)',
    spawnEvilTribe: 'Evil Tribe Warrior',
    evilTribeWave: 'Evil Tribe Attack (4×)',
    bordersBtn: 'Borders',
    bordersHideBtn: 'Hide Borders',
    bordersTitle: 'Toggle exact country territory borders, size, and live map (M)',
    bordersPanel: {
      title: 'Territory & Borders Map',
      emerald: 'Emerald Valley',
      sapphire: 'Sapphire Citadel',
      evil: 'Evil Tribe Zone',
      evilShort: 'Evil Tribe',
      size: 'Size',
      area: 'Area',
      flagBy: 'Raised flag',
      noEvil: 'Clear',
    },
    talkVillager: 'Talk to Villager',
    flyAirplane: 'Fly Airplane',
    launchWaterMissile: 'Launch Water Missile',
    launchLavaMissile: 'Launch Lava Missile',
    dropAtomicTnt: 'Drop Atomic TNT',
    clearEntities: 'Clear mobs',
    shiftTipPrefix: 'Tip: Hold',
    shiftTipKey: 'Shift',
    shiftTipSuffix: 'and click any block to reopen this menu.',
    done: 'Done',
    contextLostTitle: '3D viewport paused',
    contextLostBody: 'Graphics context was temporarily lost. Restoring automatically, or reload the page to resume.',
    flightTitle: 'Flight Mode',
    flightSpeed: 'Speed',
    flightAltitude: 'Altitude',
    flightControlsHint: 'W/S Throttle · A/D Turn · Space/Shift Climb · B Drop Bomb · N Drop Nuke · Click Drop · F Exit',
    flightExit: 'Exit Plane (F)',
    fireWaterMissile: 'Water Missile',
    fireLavaMissile: 'Lava Missile',
    villagerChatTitle: 'Villager Chat',
    villagerHpLabel: (hp, max) => `HP ${hp}/${max}`,
    villagerLowHp: 'Injured — watch out for TNT, lava, or Break hits!',
    villagerDefeated: 'This villager has fallen (0 HP). Spawn a new villager to talk again.',
    villagerGreeting: (name, profession) =>
      `Hello traveler! I'm ${name}, the village ${profession}. Ask me anything about our village, the stone forge, or the airplane!`,
    villagerInputPlaceholder: 'Ask this villager something...',
    villagerSend: 'Send',
    villagerThinking: 'Thinking...',
    villagerMicStart: 'Speak',
    villagerMicStop: 'Stop',
    villagerMicUnsupported: 'Microphone is unavailable here — type your message below.',
    villagerMicDenied: 'Microphone permission denied — type your message below.',
    villagerErrorMissingKey: 'Chat API key is not configured on the server. Add GEMINI_API_KEY in Secrets to enable live Villager replies.',
    villagerErrorGeneric: 'Could not reach the Villager right now. Please try again.',
    villagerQuickPrompts: [
      'Tell me about your village houses',
      'How do you feel right now?',
      'Have you seen the airplane?',
      'What happens when water meets lava?',
    ],
    villagerJobs: {
      farmer: 'Farmer',
      blacksmith: 'Blacksmith',
      butcher: 'Butcher',
      fisherman: 'Fisherman',
      builder: 'Builder',
    },
    villagerActivities: {
      working: 'Working',
      going_to_work: 'Going to work',
      going_home: 'Returning home',
      sleeping: 'Sleeping',
      fleeing: 'Fleeing danger',
      defending: 'Defending village',
      wandering: 'Strolling village',
    },
    villagerJobSection: 'Switch Job',
    villagerWorkOutput: 'Output',
    spawnByJobSection: 'Spawn Villager by Profession',
    cameraModeTitle: 'Switch camera view (F5): Orbit / First Person / Third Person',
    cameraModes: {
      orbit: 'Orbit View',
      first_person: '1st Person',
      third_person: '3rd Person',
    },
    craftingBtn: 'Craft',
    craftingTitle: 'Crafting & Inventory (I)',
    craftingGridLabel: 'Crafting Table',
    recipesLabel: 'Recipes',
    craftBtn: 'Craft',
    equipToolLabel: 'Equip Tool / Weapon',
    inventoryLabel: 'Survival Inventory',
    eatBreadBtn: 'Eat Bread',
    eatBeefBtn: 'Eat Beef',
    playerControlsHint: 'WASD Walk · Ctrl Sprint · Space Jump · Double-Space Fly · F5 Camera · I Craft',
    playerFlyingLabel: 'Flying',
    playerHpAria: (hp, max) => `Health ${hp} of ${max}`,
    playerHungerAria: (h, max) => `Hunger ${h} of ${max}`,
    youDiedTitle: 'You Died!',
    youDiedSubtitle: (level) => `You reached level ${level}. Respawn back in the village square.`,
    respawnBtn: 'Respawn',
    heldTools: {
      hand: 'Hand',
      wood_pickaxe: 'Wooden Pickaxe',
      stone_pickaxe: 'Stone Pickaxe',
      iron_sword: 'Iron Sword',
      diamond_sword: 'Diamond Sword',
      torch: 'Torch',
    },
    survivalItems: {
      oak_log: 'Oak Log',
      oak_planks: 'Oak Planks',
      stick: 'Stick',
      cobblestone: 'Cobblestone',
      stone: 'Stone',
      stone_bricks: 'Stone Bricks',
      dirt: 'Dirt',
      sand: 'Sand',
      glass: 'Glass',
      bricks: 'Bricks',
      gold_block: 'Gold Block',
      diamond_block: 'Diamond Block',
      glowstone: 'Glowstone',
      iron_ingot: 'Iron Ingot',
      wheat: 'Wheat',
      bread: 'Bread',
      beef: 'Steak',
      torch: 'Torch',
      wood_pickaxe: 'Wooden Pickaxe',
      stone_pickaxe: 'Stone Pickaxe',
      iron_sword: 'Iron Sword',
      diamond_sword: 'Diamond Sword',
    },
    blocks: {
      dirt: 'Dirt',
      grass: 'Grass Block',
      cobblestone: 'Cobblestone',
      stone: 'Stone',
      stone_bricks: 'Stone Bricks',
      granite: 'Granite',
      diorite: 'Diorite',
      andesite: 'Andesite',
      deepslate: 'Deepslate',
      oak_planks: 'Oak Planks',
      oak_log: 'Oak Log',
      oak_leaves: 'Oak Leaves',
      sand: 'Sand',
      bricks: 'Bricks',
      glass: 'Glass',
      obsidian: 'Obsidian',
      diamond_block: 'Diamond Block',
      gold_block: 'Gold Block',
      glowstone: 'Glowstone',
      quartz: 'Quartz Block',
      water: 'Water',
      lava: 'Lava',
    },
    patterns: {
      flood: { name: 'Flood Fill', summary: 'Spreads organically around obstacles' },
      line: { name: 'Line / Bridge', summary: 'Extends straight, reroutes if blocked' },
      wall: { name: 'Wall', summary: 'Builds upright along your facing axis' },
      platform: { name: 'Platform', summary: 'Lays a flat horizontal floor layer' },
      cube: { name: 'Solid Cube', summary: 'Packs blocks into a compact 3D block' },
      spiral: { name: 'Spiral', summary: 'Winds outward on the same elevation' },
      ring: { name: 'Hollow Ring', summary: 'Traces an open square perimeter' },
      dome: { name: 'Dome', summary: 'Shapes a rounded arched mound' },
    },
    directions: {
      auto: 'Auto (Surface)',
      px: 'East (+X)',
      nx: 'West (-X)',
      pz: 'South (+Z)',
      nz: 'North (-Z)',
      py: 'Up (+Y)',
      ny: 'Down (-Y)',
    },
    presets: {
      meadow: { name: 'Village Meadow', summary: 'Houses, well, lava forge, trees & villagers' },
      maze: { name: 'Obstacle Maze', summary: 'Tight corridors for overflow routing tests' },
      fortress: { name: 'Stone Courtyard', summary: 'Walled enclosure with towers and pillars' },
      flat: { name: 'Open Flat', summary: 'Unobstructed canvas for large builds' },
    },
    toasts: {
      placed: (count, block, pattern) => `Placed ${count} ${block} · ${pattern}`,
      placedRerouted: (count, block, pattern, rerouted) =>
        `Placed ${count} ${block} (${pattern}) · ${rerouted} rerouted around obstacle`,
      placedLimited: (count, requested, block) =>
        `Placed ${count} of ${requested} ${block} · limited by space or max cap`,
      loadedPreset: (presetName) => `Loaded ${presetName}`,
      clearedBlocks: 'Cleared placed blocks above ground',
      undid: 'Undid last action',
      selectedBlock: (block) => `Selected ${block}`,
      spawnedVillager: 'Spawned a Villager (8 HP)',
      spawnedJobToast: (job) => `Spawned a ${job} at their workplace (8 HP)`,
      jobChangedToast: (name, job) => `${name} is now a ${job}`,
      spawnedGolem: 'Spawned an Iron Golem',
      spawnedRaider: 'Gray Raider deployed — bombarding from a distance!',
      spawnedZombie: 'Spawned a Zombie!',
      spawnedSkeleton: 'Spawned a Skeleton archer!',
      spawnedCreeper: 'Spawned a Creeper — explodes near living mobs, never Skeletons or Zombies!',
      spawnedSpider: 'Spawned a Spider!',
      spawnedKing: 'A wealthy Royal Ruler has arrived!',
      creeperExploded: (removed) => `Creeper exploded · ${removed} blocks destroyed`,
      raidLaunched: (count) => `Coordinated raid! ${count} Gray Raiders attacking the village!`,
      raiderDefeated: 'Gray Raider defeated by village defenders!',
      bombExploded: (removed) => `Raider bomb hit · ${removed} blocks destroyed`,
      fireIgnited: 'Fire ignited — flammable wood will burn and spread!',
      fireNonFlammable: 'Flame sparked briefly on non-flammable block',
      firesExtinguished: 'All active fires extinguished',
      nightfall: 'Night has fallen — Zombies and Skeletons are spawning!',
      timeChanged: (phase) => `Time set to ${phase}`,
      clearedEntities: 'Cleared all mobs and active fires',
      tntArmed: 'Atomic TNT armed — stand back!',
      tntDetonated: (removed) => `Atomic TNT detonated · ${removed} blocks vaporized`,
      villagerHurt: (name, hp, max) => `${name} took damage (${hp}/${max} HP)`,
      villagerDied: (name) => `${name} has died (0 HP)`,
      noVillagerFound: 'No villagers in the world yet — spawn one first!',
      missileLaunchedWater: 'Water Missile launched!',
      missileLaunchedLava: 'Lava Missile launched!',
      missileLaunchedNuclear: 'WARNING: Nuclear Missile launched!',
      missileImpactWater: (count) => `Water Missile splashed · ${count} flowing water blocks`,
      missileImpactLava: (count) => `Lava Missile struck · ${count} flowing lava blocks`,
      missileImpactNuclear: (count) => `Nuclear impact! ${count} blocks vaporized`,
      nuclearLocked: 'Nuclear Missile locked — reach Lv.3, win a war, or advance year to 2035+',
      nuclearRadiusSet: (radius) => `Nuclear blast radius set to ${radius} blocks`,
      flightStarted: 'Boarded airplane — W/S throttle, A/D turn, F exit',
      flightEnded: 'Exited airplane',
      worldSizeSet: (label) => `World resized to ${label}`,
      blocksReduced: (density) => `Block density reduced to ${density}%`,
      snapshotSaved: 'Saved current world settings snapshot',
      settingsRestored: 'Restored previous world settings',
      noSnapshot: 'No saved settings snapshot yet',
      languageChanged: 'Language switched to English (LTR)',
      voiceExecuted: (action) => `Voice: ${action}`,
      voiceUnknown: (transcript) => `Could not match command: "${transcript}"`,
      voiceCountSet: (count) => `Count set to ${count} blocks`,
      voicePatternSet: (pattern) => `Pattern set to ${pattern}`,
      voiceDirectionSet: (direction) => `Direction set to ${direction}`,
      voiceModeSet: (mode) => `Switched to ${mode}`,
      voiceResetCam: 'Camera reset',
      voiceConfigOpened: 'Opened settings menu',
      cameraSwitched: (mode) => `Camera: ${mode}`,
      craftedToast: (count, item) => `Crafted ${count}× ${item}`,
      equippedToolToast: (tool) => `Equipped ${tool}`,
      ateFoodToast: (food) => `Ate ${food} — hunger & health restored`,
      minedDropToast: (block) => `+1 ${block}`,
      mobLootToast: (item) => `Loot dropped: +1 ${item}`,
      peaceDeclared: 'Peace declared — both kingdoms stopped fighting immediately',
      warDeclared: 'War declared — Emerald & Sapphire Kingdoms are fighting!',
      spawnedEvilTribe: 'Evil Tribe warrior deployed — attacking BOTH countries!',
      evilTribeWave: (count) => `Evil Tribe invasion! ${count} warriors assaulting both countries!`,
      bordersShown: 'Country borders & territory sizes shown (press M to toggle)',
      bordersHidden: 'Country borders overlay hidden',
      herobrineSummoned: 'HEROBRINE has appeared — darkness falls and lightning strikes!',
      herobrineDefeated: 'Herobrine banished! +30 XP and a Diamond Block!',
      horrorEnabledToast: 'Horror Mode enabled — blood-red storm & distant thunder',
      horrorDisabledToast: 'Horror Mode disabled — skies calm',
      lightningStruck: 'Lightning struck from the sky!',
    },
    kingdoms: {
      emeraldName: 'Emerald Kingdom',
      sapphireName: 'Sapphire Kingdom',
      emeraldShort: 'Emerald',
      sapphireShort: 'Sapphire',
      statusPeace: 'PEACE',
      statusWar: 'WAR',
      peaceBtn: 'Peace',
      warBtn: 'Declare War',
      relationAria: 'Kingdom diplomacy controls',
      sectionTitle: 'Two Kingdoms & Diplomacy',
      sectionSub: 'Independent territories with player-controlled peace and war',
      spawnVillagerShort: '+ Villager',
      spawnGolemShort: '+ Golem',
      spawnSoldierShort: '+ Soldier',
      spawnTankShort: '+ Tank',
      villagersShort: 'V',
      golemsShort: 'G',
      soldiersShort: 'S',
      tanksShort: 'T',
      popShort: 'Pop',
    },
    military: {
      tierLabel: 'Military Tech',
      tiers: {
        medieval: 'Medieval',
        modern: 'Modern Army',
        armored: 'Armored Tech',
        cyber: 'Cyber Plasma',
        missile: 'Missile Era',
      },
      popProductionLabel: 'Population Growth',
      popNormalRate: '+5–10 / 20s',
      popLosingRate: '+2–3 / 20s (Losing)',
      lastGainPrefix: 'Last',
      nextWaveSec: (sec) => `${sec}s`,
      missileEraBadge: 'AUTO MISSILES',
    },
    dockSections: {
      blocks: 'Blocks',
      bombs: 'Bombs',
      mobs: 'Mobs',
      world: 'World',
    },
    mobsSectionTitle: 'Mobs, Creatures & Horror',
    mobsFriendlyLabel: 'Friendly',
    mobsHostileLabel: 'Hostile',
    summonHerobrine: 'Herobrine',
    horrorModeOn: 'Horror ON',
    horrorModeOff: 'Horror Mode',
    horrorModeTitle: 'Toggle dark crimson Horror Mode storm with thunder & vignette',
    strikeLightning: 'Lightning',
    herobrineBanner: 'HEROBRINE IS HERE',
    horrorBanner: 'HORROR NIGHT',
    bombsSectionTitle: 'Bombs & Explosives',
    bombsSectionSub: 'All bombs, missiles, Creepers, raiders & fire tools organized in one place',
    eraSectionTitle: 'Historical Year & Future Progression',
    eraSectionSub: 'Cities, skyscrapers, roads, and streetlights adapt automatically while castles endure',
    eraYearLabel: 'World year slider',
    autoAdvanceYearLabel: 'Gradually advance year toward the future automatically',
    eras: {
      historic: 'Historic',
      industrial: 'Industrial',
      modern: 'Modern',
      futuristic: 'Futuristic',
    },
    cityStyles: {
      auto: 'Auto (By Year)',
      classic: 'Classic Cottages',
      brick: 'Industrial Brick',
      modern_glass: 'Modern Glass',
      futuristic: 'Futuristic',
    },
    cityHeights: {
      auto: 'Auto',
      low: 'Low',
      medium: 'Medium',
      tall: 'Tall',
      skyscraper: 'Skyscraper',
    },
    countryLevelLabel: 'Development Level',
    countryStyleLabel: 'City Style',
    countryHeightLabel: 'Building Height',
    countryTerritory: 'Territory',
    countryWins: 'Wins',
    countryAnnexed: 'Annexed',
    countryDestroyed: 'DESTROYED',
    claimVictoryBtn: 'Win War',
    warVictoryToast: (winner, level, share, year) =>
      `${winner} won & permanently destroyed the defeated village! Lv.${level} · Territory ${share}% · Year ${year}`,
    yearChangedToast: (year, era) => `World year set to ${year} (${era})`,
    countryUpgradedToast: (country, level) => `${country} advanced to Development Lv.${level}`,
    cannotWarEliminatedToast: 'Cannot declare war — the opposing village has been permanently destroyed.',
    cannotSpawnEliminatedToast: (country) => `${country} is permanently destroyed and cannot be rebuilt.`,
    warPowerLabel: 'Power',
    nuclear: {
      title: 'Nuclear Missile',
      lockedShort: 'Locked (Lv.3 / 2035+)',
      lockedHint: 'Unlock via War Win, Lv.3+, 70%+ land, or Year 2035+',
      unlockedBadge: 'UNLOCKED',
      radiusLabel: 'Blast Radius (10–20 blocks)',
      radiusShort: 'Radius',
      targetLabel: 'Target Location',
      launchBtn: 'Launch Nuclear Missile',
      pickTargetBtn: 'Click Map Target',
      targets: {
        emerald: 'Emerald',
        sapphire: 'Sapphire',
        evil_tribe: 'Evil Tribe',
        center: 'Border',
      },
    },
    treatyBanner: {
      title: 'VILLAGE PERMANENTLY DESTROYED',
      victory: (winner, share, level) =>
        `${winner} achieved total victory (${share}% territory · Lv.${level})`,
      newVillage: (newName) => `A new village has emerged: ${newName}`,
      destroyed: (name) => `${name} has been permanently destroyed and eliminated.`,
      peaceSigned: 'The captured territory now belongs completely to the victor.',
      nuclearUnlocked: 'Advanced Weapon Unlocked: Nuclear Missile (10–20 block radius)',
      dismiss: 'Close',
    },
    worldScaleLabel: 'World Scale (up to 80B blocks)',
    worldScaleSub: 'Scales logical world map & boundary coordinates up to 80,000,000,000 blocks',
    worldBoundaryLabel: 'Visible World Boundary Wall',
    dimensionLabel: 'Dimension',
    dimensions: {
      overworld: 'Overworld',
      nether: 'Nether',
      end: 'The End',
    },
    eyeThrowBtn: 'Throw Eye',
    eyeLaunchedToast: (name, dist, dir) => `Eye of Ender points ${dir} · ${dist} blk to ${name}`,
    eyeFoundAll: 'All hidden underground structures discovered!',
    structureFoundToast: (name) => `Discovered ${name}! +25 XP`,
    landmarksTitle: 'World Landmarks',
    structuresTitle: 'Hidden Structures',
    discoveredLabel: 'Found',
    hiddenLabel: 'Hidden',
    restartBtn: 'Restart Game',
    restartTitle: 'Restart Entire Simulation?',
    restartDesc: 'Restores all country borders to their original positions and sizes, recreates any destroyed or eliminated countries, and resets armies, wars, year 2026, and structures for a brand new game.',
    restartConfirm: 'Restart Now',
    restartCancel: 'Cancel',
    restartedToast: 'New game started — all borders, countries, armies & world restored!',
    airDefense: {
      aaShort: 'AA',
      sendEmeraldJet: 'Emerald Jet',
      sendSapphireJet: 'Sapphire Jet',
      flyBomber: 'Fly Bomber',
      dropBombBtn: 'Drop Bomb (B)',
      dropNukeBtn: 'Drop Nuke (N)',
      underFire: 'AA LOCK-ON!',
      hullLabel: 'Hull',
      spawnSoldierShort: '+ Soldier',
      sendJetShort: 'Jet',
      jetLaunchedToast: (country) => `${country} military bomber jet scrambled!`,
      jetShotDownToast: (country) => `${country} aircraft shot down by AA camera tower!`,
      playerShotDownToast: 'Your aircraft was shot down by enemy anti-aircraft fire!',
      aaPlacedToast: (country) => `Camera AA defense tower placed for ${country}!`,
      soldierPlacedToast: (country) => `${country} soldier deployed — military power increased!`,
      nukeDroppedToast: 'Nuclear bomb armed!',
    },
  },
  fa: {
    appTitle: 'تکثیرکننده بلوک',
    metaDescription:
      'شبیه‌ساز سه‌بعدی ماینکرفت با روستاها و خانه‌ها، هواپیمای قابل پرواز، گفتگوی صوتی و متنی با روستایی‌ها (۸ جان)، موشک آب و گدازه، تنظیمات اندازه دنیا و پشتیبانی کامل فارسی و انگلیسی.',
    subtitleClickDuplicate: 'کلیک برای ضربه و تکثیر',
    subtitleClickPlace: 'کلیک برای ساخت دسته‌ای',
    subtitleClickBreak: 'کلیک برای شکستن',
    subtitleClickTalk: 'کلیک روی روستایی برای گفتگو',
    subtitleClickTnt: 'کلیک برای تی‌ان‌تی اتمی',
    subtitleClickWaterMissile: 'کلیک برای پرتاب موشک آب',
    subtitleClickLavaMissile: 'کلیک برای پرتاب موشک گدازه',
    subtitleClickNuclear: 'کلیک روی نقشه برای پرتاب موشک هسته‌ای',
    subtitleClickVillager: 'کلیک برای ساخت روستایی',
    subtitleClickGolem: 'کلیک برای ساخت گولم آهنی',
    subtitleClickRaider: 'کلیک برای استقرار مهاجم خاکستری',
    subtitleClickZombie: 'کلیک برای ساخت زامبی',
    subtitleClickSkeleton: 'کلیک برای ساخت اسکلت کماندار',
    subtitleClickCreeper: 'کلیک برای ساخت کریپر سبز',
    subtitleClickSpider: 'کلیک برای ساخت عنکبوت',
    subtitleClickEnderman: 'کلیک برای ساخت اندرمن',
    subtitleClickHerobrine: 'کلیک برای احضار هیروبراین',
    subtitleClickSheep: 'کلیک برای ساخت گوسفند',
    subtitleClickCow: 'کلیک برای ساخت گاو',
    subtitleClickPig: 'کلیک برای ساخت خوک',
    subtitleClickChicken: 'کلیک برای ساخت مرغ',
    subtitleClickWolf: 'کلیک برای ساخت گرگ نگهبان',
    subtitleClickKing: 'کلیک برای قرار دادن حاکم قلعه',
    subtitleClickEvilTribe: 'کلیک برای اعزام جنگجوی قبیله شرور',
    subtitleClickFlintSteel: 'کلیک روی چوب برای روشن کردن آتش',
    subtitleClickAirplane: 'کلیک روی هواپیما برای پرواز (یا F)',
    subtitleClickEyeOfEnder: 'کلیک برای پرتاب چشم اِندِر به سمت سازه‌های پنهان زیرزمینی',
    subtitleRightClick: 'کلیک راست برای قرار دادن',
    subtitleShiftConfig: 'شیفت + کلیک برای تنظیمات',
    languageLabel: 'زبان',
    english: 'English',
    persian: 'فارسی',
    showControls: 'نمایش کنترل‌ها',
    hideControls: 'مخفی کردن کنترل‌ها',
    hideControlsTitle: 'مخفی یا نمایش نوار ابزار (H)',
    shiftHeldBanner: 'کلید Shift نگه داشته شده — روی هر بلوکی کلیک کنید تا تنظیمات باز شود',
    modes: {
      duplicate: { label: 'ضربه و تکثیر', title: 'روی یک بلوک کلیک کنید تا همان نوع تکثیر شود' },
      place: { label: 'قرار دادن', title: 'روی سطح کلیک کنید تا بلوک جدید و تکثیر آن ساخته شود' },
      break: { label: 'شکستن', title: 'برای شکستن بلوک‌ها یا آسیب به روستایی کلیک کنید' },
      talk: { label: 'گفتگو', title: 'روی یک روستایی کلیک کنید تا گفتگوی صوتی یا متنی آغاز شود' },
      atomic_tnt: { label: 'تی‌ان‌تی اتمی', title: 'برای انداختن تی‌ان‌تی اتمی کلیک کنید' },
      nuclear_bomb: { label: 'بمب هسته‌ای', title: 'بمب هسته‌ای روی زمین بگذارید یا از هواپیمای نظامی رها کنید' },
      water_missile: { label: 'موشک آب', title: 'موشکی پرتاب کنید که آب روان روی هدف آزاد می‌کند' },
      lava_missile: { label: 'موشک گدازه', title: 'موشکی پرتاب کنید که گدازه روان روی هدف آزاد می‌کند' },
      nuclear_missile: { label: 'موشک هسته‌ای', title: 'سلاح پیشرفته قابل باز شدن با شعاع انفجار ۱۰ تا ۲۰ بلوک' },
      villager: { label: 'روستایی', title: 'برای ساخت یک روستایی (۸ جان) روی زمین کلیک کنید' },
      iron_golem: { label: 'گولم آهنی', title: 'برای ساخت یک گولم آهنی نگهبان کلیک کنید' },
      soldier_emerald: { label: 'سرباز زمرد', title: 'روی نقشه کلیک کنید تا سرباز زمرد اضافه شود و قدرت آن بیشتر شود' },
      soldier_sapphire: { label: 'سرباز یاقوت', title: 'روی نقشه کلیک کنید تا سرباز یاقوت اضافه شود و قدرت آن بیشتر شود' },
      aa_tower: { label: 'برج ضدهوایی دوربین‌دار', title: 'برج پدافند دوربین‌دار که هواپیماهای دشمن را شناسایی و ساقط می‌کند' },
      gray_raider: { label: 'مهاجم خاکستری', title: 'مهاجمی بفرستید که از راه دور بمب پرتاب می‌کند' },
      zombie: { label: 'زامبی', title: 'ساخت زامبی که به روستایی‌ها و گولم‌ها حمله می‌کند' },
      skeleton: { label: 'اسکلت', title: 'ساخت اسکلت کماندار مجهز به تیر و کمان' },
      creeper: { label: 'کریپر', title: 'ساخت کریپر سبز (نزدیک بازیکن/روستایی منفجر می‌شود، نه اسکلت و زامبی)' },
      spider: { label: 'عنکبوت', title: 'ساخت عنکبوت سریع شب با چشمان قرمز درخشان' },
      enderman: { label: 'اندرمن', title: 'ساخت اندرمن قدبلند و تیره با چشمان بنفش که تلپورت می‌کند' },
      herobrine: { label: 'هیروبراین', title: 'احضار هیروبراین — چشمان سفید درخشان، صاعقه، تی‌ان‌تی و تاریکی' },
      sheep: { label: 'گوسفند', title: 'ساخت گوسفند آرام پشمالو' },
      cow: { label: 'گاو', title: 'ساخت گاو آرام' },
      pig: { label: 'خوک', title: 'ساخت خوک صورتی آرام' },
      chicken: { label: 'مرغ', title: 'ساخت مرغ آرام' },
      wolf: { label: 'گرگ', title: 'ساخت گرگ وفادار که از روستا دفاع می‌کند' },
      king: { label: 'پادشاه', title: 'قرار دادن حاکم ثروتمند قلعه که همه به او احترام می‌گذارند' },
      evil_tribe: { label: 'قبیله شرور', title: 'اعزام جنگجوی دشمن قبیله شرور که با تبر و بمب به هر دو کشور حمله می‌کند' },
      flint_steel: { label: 'چخماق و فولاد', title: 'روی بلوک‌ها آتش روشن کنید — چوب می‌سوزد و پخش می‌شود' },
      airplane: { label: 'پرواز هواپیما', title: 'سوار هواپیمای روستا شوید و در جهان پرواز کنید (F)' },
      eye_of_ender: { label: 'چشم اِندِر', title: 'پرتاب چشم اِندِر درخشان برای یافتن سازه‌های پنهان زیرزمینی' },
    },
    blocksLabel: 'بلوک',
    maxLabel: 'حداکثر',
    undo: 'برگشت',
    undoTitle: 'بازگردانی آخرین عملیات (Ctrl+Z)',
    resetCameraTitle: 'بازنشانی زاویه دوربین (R)',
    muteTitle: 'قطع صدا',
    unmuteTitle: 'وصل صدا',
    configure: 'تنظیمات',
    configureTitle: 'تنظیمات تکثیرکننده بلوک و جهان (شیفت + کلیک یا E)',
    voice: 'صدا',
    voiceListening: 'در حال شنیدن',
    voiceTitle: 'باز کردن کنترل صوتی (V)',
    voicePanelTitle: 'چت صوتی روستایی‌ها و پادشاه',
    voicePlaceholder: 'صحبت کنید یا بنویسید — همه روستایی‌ها و حاکم قلعه می‌شنوند!',
    voiceRun: 'ارسال',
    voiceMicStart: 'گفتار',
    voiceMicStop: 'توقف میکروفون',
    voiceUnsupported: 'میکروفون زنده در این مرورگر در دسترس نیست — می‌توانید فرمان را تایپ یا انتخاب کنید.',
    voiceDenied: 'دسترسی به میکروفون رد شد. همچنان می‌توانید فرمان را تایپ یا انتخاب کنید.',
    voiceExamplesTitle: 'این فرمان‌ها را امتحان کنید',
    voiceExamples: [
      'سال ۱۹۰۰',
      'سال ۲۰۲۶',
      'سال ۲۰۷۵',
      'نمایش مرزها',
      'حمله قبیله شرور',
      'بخش بمب‌ها',
      'بخش بلوک‌ها',
      'ارتقای زمرد',
      'در قلعه جمع شوید',
      'تعظیم به پادشاه',
      'اعلام جنگ',
      'برقراری صلح',
      '۵۰ بلوک الماس بساز',
      'موشک آب',
      'موشک گدازه',
      'زبان انگلیسی',
    ],
    voiceHeardVillagers: 'روستایی می‌شنوند',
    voiceHeardKing: 'پادشاه می‌شنود',
    voiceAutoOn: 'میکروفون خودکار فعال',
    voiceAutoOff: 'میکروفون خودکار',
    voiceAutoOpenTitle: 'میکروفون را فعال نگه دارید تا هنگام صحبت این پنجره خودکار باز شود',
    voiceBroadcastEmpty: 'شروع به صحبت کنید یا پیامی بنویسید — تمام روستایی‌ها و حاکم قلعه صدای شما را می‌شنوند.',
    voiceSpeakerYou: 'شما (صدا)',
    voiceSpeakerKing: 'پادشاه آرلیان',
    voiceSpeakerVillagers: 'روستایی‌ها',
    voiceSpeakerSystem: 'پادشاهی',
    voiceKingReplies: {
      gather_castle: 'ای مردم! فوراً در حیاط قلعه سلطنتی گرد هم آیید!',
      bow_king: 'برخیزید مردم وفادار. احترام شما مایه افتخار تاج‌وتخت و خزانه سلطنتی است.',
      cheer: 'شیپورها را در سراسر دره به صدا درآورید! امروز روز شادی پادشاهی است!',
      work: 'با افتخار به سر کارهای خود بازگردید. دستان پرتلاش این سرزمین را می‌سازد.',
      defend: 'نگهبانان و گولم‌ها! از دیوارهای قلعه و مردم محافظت کنید!',
      general: 'صدای شما را از تالار تخت شنیدم. فرمان دهید تا روستا اطاعت کند.',
    },
    voiceVillagerReplies: {
      gather_castle: 'چشم! الان به سمت حیاط قلعه می‌آییم!',
      bow_king: 'زنده باد پادشاه آرلیان! با احترام کامل تعظیم می‌کنیم.',
      cheer: 'هورا! زنده باد پادشاهی ما!',
      work: 'بله! به مزارع، آهنگری و کارگاه‌ها برمی‌گردیم.',
      defend: 'در کنار گولم‌های آهنی آماده دفاع هستیم!',
      general: 'صدای شما را واضح می‌شنویم! دستور دهید جمع شویم، شادی کنیم یا کار کنیم.',
    },
    worldStats: (blocks, villagers, golems, raiders, zombies, skeletons, fires, creepers = 0, spiders = 0) =>
      `${blocks} بلوک · ${villagers.toLocaleString('fa-IR')} روستایی · ${golems.toLocaleString('fa-IR')} گولم · ${(raiders + zombies + skeletons + creepers + spiders).toLocaleString('fa-IR')} دشمن${fires > 0 ? ` · ${fires.toLocaleString('fa-IR')} آتش` : ''}`,
    controlsHint: 'کشیدن برای چرخش · WASD حرکت · F پرواز',
    noOpenSpace: 'فضای خالی در اطراف این بلوک وجود ندارد.',
    bedrockProtected: 'لایه زیرین زمین قابل حذف نیست.',
    rerouted: (count) => `${count} تغییر مسیر`,
    configTitle: 'تنظیمات تکثیرکننده بلوک و جهان',
    configSubtitleShift: 'باز شده با شیفت + کلیک · تغییرات بلافاصله در پیش‌نمایش نمایش داده می‌شوند',
    configSubtitleNormal: 'نوع بلوک‌ها، الگو، اندازه جهان، تراکم بلوک‌ها، خانه‌های روستا و بازگردانی تنظیمات',
    closeLabel: 'بستن پنجره تنظیمات',
    blockTypeSection: 'نوع بلوک (شامل ۷ نوع سنگ، آب و گدازه)',
    matchClickedBlock: 'هنگام ضربه، همان نوع بلوک هدف تکثیر شود',
    blocksToGenerate: 'تعداد بلوک‌ها',
    blocksToGenerateAria: 'نوار تنظیم تعداد بلوک‌ها',
    maxLimitLabel: 'حداکثر سقف تولید',
    maxLimitCap: (cap) => `سقف ${cap}`,
    maxLimitAria: 'نوار تنظیم حداکثر سقف تولید',
    maxLimitHelp: 'سقف قطعی مانع ساخت بیش از ۱٬۰۰۰ بلوک در هر عملیات می‌شود و فضاهای اشغال‌شده را رد می‌کند.',
    patternSection: 'الگوی چیدمان',
    directionSection: 'جهت اصلی',
    overflowTitle: 'تغییر مسیر خودکار به جهت‌های باز',
    overflowDesc: 'اگر مسیر با دیوار یا مانع مسدود شود، بلوک‌ها به‌صورت خودکار در جهت‌های دیگر چیده می‌شوند (رنگ کهربایی).',
    placementSpeed: 'سرعت ساخت',
    speedWave: 'موجی',
    speedInstant: 'آنی',
    worldSettingsSection: 'تنظیمات جهان و گیم‌پلی',
    worldSizeLabel: 'اندازه جهان',
    blockDensityLabel: 'تراکم بلوک‌ها و اشیاء',
    reduceBlocksBtn: 'کاهش بلوک‌ها (۳۰٪-)',
    villageHousesLabel: 'تعداد خانه‌های روستا',
    saveSnapshotBtn: 'ذخیره وضعیت فعلی',
    restoreSnapshotBtn: 'بازگردانی تنظیمات قبلی',
    snapshotSavedHint: 'قبل از بزرگ‌کردن یا کاهش تراکم، وضعیت قبلی به‌صورت خودکار ذخیره می‌شود.',
    worldSettingsHelp: 'تغییر اندازه جهان، تراکم یا تعداد خانه‌ها زمین را بلافاصله بازسازی می‌کند.',
    worldArenaSection: 'نقشه زمین',
    clearAboveGround: 'پاک کردن بلوک‌های روی زمین',
    entitiesSection: 'روستا، موشک‌ها، هواپیما و تی‌ان‌تی',
    spawnVillager: 'ساخت روستایی',
    spawnGolem: 'ساخت گولم آهنی',
    spawnRaider: 'مهاجم خاکستری',
    spawnZombie: 'ساخت زامبی',
    spawnSkeleton: 'ساخت اسکلت',
    spawnCreeper: 'ساخت کریپر',
    spawnSpider: 'ساخت عنکبوت',
    spawnKing: 'ساخت پادشاه',
    talkKing: 'دیدار با پادشاه',
    flintSteelAction: 'چخماق و فولاد',
    extinguishFires: 'خاموش کردن آتش‌ها',
    dayNightSection: 'چرخه روز و شب',
    setDay: 'روز',
    setSunset: 'غروب',
    setNight: 'شب',
    pauseCycle: 'توقف چرخه',
    resumeCycle: 'ادامه چرخه',
    timePhases: {
      day: 'روز',
      sunset: 'غروب',
      night: 'شب',
      dawn: 'سحر',
    },
    toggleTimeTitle: 'برای جابه‌جایی روز و شب کلیک کنید',
    launchRaid: 'حمله هماهنگ (۳ نفر)',
    spawnEvilTribe: 'جنگجوی قبیله شرور',
    evilTribeWave: 'حمله قبیله شرور (۴×)',
    bordersBtn: 'مرزها',
    bordersHideBtn: 'مخفی کردن مرزها',
    bordersTitle: 'نمایش دقیق مرزها، اندازه کشورها و نقشه زنده (M)',
    bordersPanel: {
      title: 'نقشه قلمرو و مرزها',
      emerald: 'دره زمرد',
      sapphire: 'دژ یاقوت',
      evil: 'منطقه قبیله شرور',
      evilShort: 'قبیله شرور',
      size: 'ابعاد',
      area: 'مساحت',
      flagBy: 'پرچم برافراشته',
      noEvil: 'پاک',
    },
    talkVillager: 'گفتگو با روستایی',
    flyAirplane: 'پرواز با هواپیما',
    launchWaterMissile: 'پرتاب موشک آب',
    launchLavaMissile: 'پرتاب موشک گدازه',
    dropAtomicTnt: 'انداختن تی‌ان‌تی اتمی',
    clearEntities: 'حذف موجودات',
    shiftTipPrefix: 'نکته: کلید',
    shiftTipKey: 'Shift',
    shiftTipSuffix: 'را نگه دارید و روی هر بلوکی کلیک کنید تا این منو دوباره باز شود.',
    done: 'تأیید',
    contextLostTitle: 'نمایش سه‌بعدی موقتاً متوقف شد',
    contextLostBody: 'ارتباط گرافیکی به‌طور موقت قطع شد. بازیابی به‌صورت خودکار انجام می‌شود یا صفحه را تازه‌سازی کنید.',
    flightTitle: 'حالت پرواز',
    flightSpeed: 'سرعت',
    flightAltitude: 'ارتفاع',
    flightControlsHint: 'W/S سرعت · A/D چرخش · Space/Shift ارتفاع · B انداختن بمب · N بمب هسته‌ای · F خروج',
    flightExit: 'خروج از هواپیما (F)',
    fireWaterMissile: 'موشک آب',
    fireLavaMissile: 'موشک گدازه',
    villagerChatTitle: 'گفتگو با روستایی',
    villagerHpLabel: (hp, max) => `سلامتی ${hp.toLocaleString('fa-IR')}/${max.toLocaleString('fa-IR')}`,
    villagerLowHp: 'زخمی است — مراقب تی‌ان‌تی، گدازه و ضربه‌ها باشید!',
    villagerDefeated: 'این روستایی جان خود را از دست داد (۰ جان). برای گفتگو یک روستایی جدید بسازید.',
    villagerGreeting: (name, profession) =>
      `سلام مسافر! من ${name} هستم، ${profession} این روستا. درباره خانه‌ها، کوره گدازه یا هواپیما هرچه می‌خواهی بپرس!`,
    villagerInputPlaceholder: 'از این روستایی سوالی بپرسید...',
    villagerSend: 'ارسال',
    villagerThinking: 'در حال فکر کردن...',
    villagerMicStart: 'گفتار',
    villagerMicStop: 'توقف',
    villagerMicUnsupported: 'میکروفون در دسترس نیست — پیام را تایپ کنید.',
    villagerMicDenied: 'دسترسی به میکروفون رد شد — پیام را تایپ کنید.',
    villagerErrorMissingKey: 'کلید سرور چت تنظیم نشده است. برای پاسخ زنده روستایی، GEMINI_API_KEY را در تنظیمات قرار دهید.',
    villagerErrorGeneric: 'دریافت پاسخ روستایی انجام نشد. دوباره تلاش کنید.',
    villagerQuickPrompts: [
      'درباره خانه‌های روستا بگو',
      'حالت چطور است؟',
      'هواپیما را دیده‌ای؟',
      'وقتی آب و گدازه به هم می‌رسند چه می‌شود؟',
    ],
    villagerJobs: {
      farmer: 'کشاورز',
      blacksmith: 'آهنگر',
      butcher: 'قصاب',
      fisherman: 'ماهیگیر',
      builder: 'بنا',
    },
    villagerActivities: {
      working: 'در حال کار',
      going_to_work: 'در مسیر محل کار',
      going_home: 'بازگشت به خانه',
      sleeping: 'در حال خواب',
      fleeing: 'در حال فرار',
      defending: 'در حال دفاع',
      wandering: 'در حال گشت‌وگذار',
    },
    villagerJobSection: 'تغییر شغل',
    villagerWorkOutput: 'تولید',
    spawnByJobSection: 'ساخت روستایی بر اساس شغل',
    cameraModeTitle: 'تغییر دوربین (F5): نمای آزاد / اول‌شخص / سوم‌شخص',
    cameraModes: {
      orbit: 'نمای آزاد',
      first_person: 'اول‌شخص',
      third_person: 'سوم‌شخص',
    },
    craftingBtn: 'ساخت‌وساز',
    craftingTitle: 'میز ساخت و موجودی (I)',
    craftingGridLabel: 'میز ساخت',
    recipesLabel: 'دستورالعمل‌ها',
    craftBtn: 'ساختن',
    equipToolLabel: 'انتخاب ابزار / سلاح',
    inventoryLabel: 'موجودی بقا',
    eatBreadBtn: 'خوردن نان',
    eatBeefBtn: 'خوردن گوشت',
    playerControlsHint: 'WASD حرکت · Ctrl دویدن · Space پرش · دو بار Space پرواز · F5 دوربین · I ساخت‌وساز',
    playerFlyingLabel: 'در حال پرواز',
    playerHpAria: (hp, max) => `سلامتی ${hp} از ${max}`,
    playerHungerAria: (h, max) => `گرسنگی ${h} از ${max}`,
    youDiedTitle: 'شما مردید!',
    youDiedSubtitle: (level) => `شما به سطح ${level} رسیدید. دوباره در میدان روستا زنده شوید.`,
    respawnBtn: 'بازگشت به بازی',
    heldTools: {
      hand: 'دست خالی',
      wood_pickaxe: 'کلنگ چوبی',
      stone_pickaxe: 'کلنگ سنگی',
      iron_sword: 'شمشیر آهنی',
      diamond_sword: 'شمشیر الماس',
      torch: 'مشعل',
    },
    survivalItems: {
      oak_log: 'تنه بلوط',
      oak_planks: 'تخته بلوط',
      stick: 'چوب‌دستی',
      cobblestone: 'سنگ قلوه',
      stone: 'سنگ',
      stone_bricks: 'آجر سنگی',
      dirt: 'خاک',
      sand: 'شن',
      glass: 'شیشه',
      bricks: 'آجر',
      gold_block: 'بلوک طلا',
      diamond_block: 'بلوک الماس',
      glowstone: 'سنگ نورانی',
      iron_ingot: 'شمش آهن',
      wheat: 'گندم',
      bread: 'نان',
      beef: 'گوشت',
      torch: 'مشعل',
      wood_pickaxe: 'کلنگ چوبی',
      stone_pickaxe: 'کلنگ سنگی',
      iron_sword: 'شمشیر آهنی',
      diamond_sword: 'شمشیر الماس',
    },
    blocks: {
      dirt: 'خاک',
      grass: 'چمن',
      cobblestone: 'سنگ قلوه',
      stone: 'سنگ',
      stone_bricks: 'آجر سنگی',
      granite: 'گرانیت',
      diorite: 'دیوریت',
      andesite: 'آندزیت',
      deepslate: 'دیپ‌اسلیت',
      oak_planks: 'تخته بلوط',
      oak_log: 'تنه بلوط',
      oak_leaves: 'برگ بلوط',
      sand: 'شن',
      bricks: 'آجر',
      glass: 'شیشه',
      obsidian: 'ابسی‌دین',
      diamond_block: 'بلوک الماس',
      gold_block: 'بلوک طلا',
      glowstone: 'سنگ نورانی',
      quartz: 'کوارتز',
      water: 'آب',
      lava: 'گدازه',
    },
    patterns: {
      flood: { name: 'پر کردن موجی', summary: 'به‌طور هوشمند دور موانع پخش می‌شود' },
      line: { name: 'خط / پل', summary: 'مستقیم پیش می‌رود و هنگام مانع مسیر عوض می‌کند' },
      wall: { name: 'دیوار', summary: 'یک دیوار عمودی در جهت نگاه می‌سازد' },
      platform: { name: 'سکو', summary: 'یک کف افقی و صاف می‌چیند' },
      cube: { name: 'مکعب توپر', summary: 'بلوک‌ها را در یک حجم سه‌بعدی جمع می‌کند' },
      spiral: { name: 'مارپیچ', summary: 'به شکل حلزونی در یک سطح گسترش می‌یابد' },
      ring: { name: 'حلقه توخالی', summary: 'یک محیط مربعی توخالی رسم می‌کند' },
      dome: { name: 'گنبد', summary: 'یک تپه یا سقف گرد قوسی می‌سازد' },
    },
    directions: {
      auto: 'خودکار (سطح)',
      px: 'شرق (+X)',
      nx: 'غرب (-X)',
      pz: 'جنوب (+Z)',
      nz: 'شمال (-Z)',
      py: 'بالا (+Y)',
      ny: 'پایین (-Y)',
    },
    presets: {
      meadow: { name: 'چمنزار روستا', summary: 'خانه‌ها، چاه آب، کوره گدازه، درختان و روستایی‌ها' },
      maze: { name: 'هزارتوی موانع', summary: 'راهروهای تنگ برای آزمایش تغییر مسیر' },
      fortress: { name: 'حیاط قلعه', summary: 'دیوارهای سنگی با برج‌های نگهبانی' },
      flat: { name: 'زمین صاف', summary: 'فضای باز بدون مانع برای ساخت‌وساز بزرگ' },
    },
    toasts: {
      placed: (count, block, pattern) => `${count.toLocaleString('fa-IR')} بلوک ${block} چیده شد · ${pattern}`,
      placedRerouted: (count, block, pattern, rerouted) =>
        `${count.toLocaleString('fa-IR')} بلوک ${block} (${pattern}) · ${rerouted.toLocaleString('fa-IR')} تغییر مسیر دور مانع`,
      placedLimited: (count, requested, block) =>
        `${count.toLocaleString('fa-IR')} از ${requested.toLocaleString('fa-IR')} بلوک ${block} چیده شد · محدود به فضا یا سقف مجاز`,
      loadedPreset: (presetName) => `زمین «${presetName}» بارگذاری شد`,
      clearedBlocks: 'تمام بلوک‌های روی زمین پاک شدند',
      undid: 'آخرین عملیات بازگردانی شد',
      selectedBlock: (block) => `بلوک ${block} انتخاب شد`,
      spawnedVillager: 'یک روستایی (۸ جان) ساخته شد',
      spawnedJobToast: (job) => `یک ${job} در محل کار خود ساخته شد (۸ جان)`,
      jobChangedToast: (name, job) => `شغل ${name} به ${job} تغییر یافت`,
      spawnedGolem: 'یک گولم آهنی ساخته شد',
      spawnedRaider: 'مهاجم خاکستری مستقر شد — بمباران از راه دور آغاز شد!',
      spawnedZombie: 'یک زامبی ساخته شد!',
      spawnedSkeleton: 'یک اسکلت کماندار ساخته شد!',
      spawnedCreeper: 'کریپر ساخته شد — نزدیک موجودات زنده منفجر می‌شود اما نه اسکلت و زامبی!',
      spawnedSpider: 'یک عنکبوت ساخته شد!',
      spawnedKing: 'حاکم ثروتمند قلعه وارد شد!',
      creeperExploded: (removed) => `کریپر منفجر شد · ${removed.toLocaleString('fa-IR')} بلوک تخریب شد`,
      raidLaunched: (count) => `حمله هماهنگ! ${count.toLocaleString('fa-IR')} مهاجم خاکستری در حال بمباران روستا هستند!`,
      raiderDefeated: 'مهاجم خاکستری توسط مدافعان روستا شکست خورد!',
      bombExploded: (removed) => `انفجار بمب مهاجم · ${removed.toLocaleString('fa-IR')} بلوک تخریب شد`,
      fireIgnited: 'آتش روشن شد — چوب‌های قابل اشتعال می‌سوزند و پخش می‌شوند!',
      fireNonFlammable: 'جرقه آتش روی بلوک غیرقابل اشتعال زده شد',
      firesExtinguished: 'تمام آتش‌های فعال خاموش شدند',
      nightfall: 'شب فرا رسید — زامبی‌ها و اسکلت‌ها ظاهر می‌شوند!',
      timeChanged: (phase) => `زمان به «${phase}» تغییر یافت`,
      clearedEntities: 'تمام موجودات و آتش‌های فعال پاک شدند',
      tntArmed: 'تی‌ان‌تی اتمی فعال شد — عقب بمانید!',
      tntDetonated: (removed) => `انفجار تی‌ان‌تی اتمی · ${removed.toLocaleString('fa-IR')} بلوک نابود شد`,
      villagerHurt: (name, hp, max) =>
        `${name} آسیب دید (${hp.toLocaleString('fa-IR')}/${max.toLocaleString('fa-IR')} جان)`,
      villagerDied: (name) => `${name} جان خود را از دست داد (۰ جان)`,
      noVillagerFound: 'هنوز روستایی در جهان نیست — ابتدا یکی بسازید!',
      missileLaunchedWater: 'موشک آب پرتاب شد!',
      missileLaunchedLava: 'موشک گدازه پرتاب شد!',
      missileLaunchedNuclear: 'هشدار: موشک هسته‌ای شلیک شد!',
      missileImpactWater: (count) => `موشک آب برخورد کرد · ${count.toLocaleString('fa-IR')} بلوک آب روان`,
      missileImpactLava: (count) => `موشک گدازه برخورد کرد · ${count.toLocaleString('fa-IR')} بلوک گدازه روان`,
      missileImpactNuclear: (count) => `انفجار هسته‌ای! ${count.toLocaleString('fa-IR')} بلوک تبخیر شد`,
      nuclearLocked: 'موشک هسته‌ای قفل است — به سطح ۳ برسید، جنگ ببرید یا سال را ۲۰۳۵ به بعد کنید',
      nuclearRadiusSet: (radius) => `شعاع انفجار هسته‌ای روی ${radius.toLocaleString('fa-IR')} بلوک تنظیم شد`,
      flightStarted: 'سوار هواپیما شدید — W/S سرعت، A/D چرخش، F خروج',
      flightEnded: 'از هواپیما خارج شدید',
      worldSizeSet: (label) => `اندازه جهان به ${label} تغییر یافت`,
      blocksReduced: (density) => `تراکم بلوک‌ها به ${density.toLocaleString('fa-IR')}٪ کاهش یافت`,
      snapshotSaved: 'وضعیت فعلی تنظیمات جهان ذخیره شد',
      settingsRestored: 'تنظیمات قبلی جهان بازگردانی شد',
      noSnapshot: 'هنوز تنظیمات قبلی ذخیره نشده است',
      languageChanged: 'زبان به فارسی (راست‌به‌چپ) تغییر یافت',
      voiceExecuted: (action) => `فرمان صوتی: ${action}`,
      voiceUnknown: (transcript) => `فرمان شناخته نشد: «${transcript}»`,
      voiceCountSet: (count) => `تعداد روی ${count.toLocaleString('fa-IR')} بلوک تنظیم شد`,
      voicePatternSet: (pattern) => `الگو روی «${pattern}» تنظیم شد`,
      voiceDirectionSet: (direction) => `جهت روی «${direction}» تنظیم شد`,
      voiceModeSet: (mode) => `ابزار به «${mode}» تغییر یافت`,
      voiceResetCam: 'زاویه دوربین بازنشانی شد',
      voiceConfigOpened: 'منوی تنظیمات باز شد',
      cameraSwitched: (mode) => `دوربین: ${mode}`,
      craftedToast: (count, item) => `${count.toLocaleString('fa-IR')} عدد ${item} ساخته شد`,
      equippedToolToast: (tool) => `${tool} در دست گرفته شد`,
      ateFoodToast: (food) => `${food} خورده شد — سلامتی و انرژی بازیابی شد`,
      minedDropToast: (block) => `+۱ ${block}`,
      mobLootToast: (item) => `غنیمت: +۱ ${item}`,
      peaceDeclared: 'صلح برقرار شد — جنگ هر دو پادشاهی فوراً متوقف شد',
      warDeclared: 'جنگ اعلام شد — پادشاهی زمرد و پادشاهی یاقوت می‌جنگند!',
      spawnedEvilTribe: 'جنگجوی قبیله شرور مستقر شد — در حال حمله به هر دو کشور!',
      evilTribeWave: (count) => `یورش قبیله شرور! ${count.toLocaleString('fa-IR')} جنگجو به هر دو کشور حمله کردند!`,
      bordersShown: 'مرزها و اندازه دقیق کشورها نمایش داده شد (کلید M)',
      bordersHidden: 'نمایش مرزهای کشورها مخفی شد',
      herobrineSummoned: 'هیروبراین ظاهر شد — تاریکی و صاعقه جهان را فرا گرفت!',
      herobrineDefeated: 'هیروبراین شکست خورد! +۳۰ تجربه و یک بلوک الماس!',
      horrorEnabledToast: 'حالت ترسناک فعال شد — طوفان سرخ و رعد و برق',
      horrorDisabledToast: 'حالت ترسناک خاموش شد — آسمان آرام شد',
      lightningStruck: 'صاعقه از آسمان فرود آمد!',
    },
    kingdoms: {
      emeraldName: 'پادشاهی زمرد',
      sapphireName: 'پادشاهی یاقوت',
      emeraldShort: 'زمرد',
      sapphireShort: 'یاقوت',
      statusPeace: 'صلح',
      statusWar: 'جنگ',
      peaceBtn: 'صلح',
      warBtn: 'اعلام جنگ',
      relationAria: 'کنترل صلح و جنگ پادشاهی‌ها',
      sectionTitle: 'دو پادشاهی و دیپلماسی',
      sectionSub: 'سرزمین‌های مستقل با کنترل کامل صلح و جنگ توسط بازیکن',
      spawnVillagerShort: '+ روستایی',
      spawnGolemShort: '+ گولم',
      spawnSoldierShort: '+ سرباز',
      spawnTankShort: '+ تانک',
      villagersShort: 'ر',
      golemsShort: 'گ',
      soldiersShort: 'س',
      tanksShort: 'ت',
      popShort: 'جمعیت',
    },
    military: {
      tierLabel: 'سطح نظامی',
      tiers: {
        medieval: 'قرون وسطی',
        modern: 'ارتش مدرن',
        armored: 'زرهی پیشرفته',
        cyber: 'سایبر پلاسما',
        missile: 'عصر موشک',
      },
      popProductionLabel: 'رشد جمعیت',
      popNormalRate: '+۵ تا ۱۰ / ۲۰ ثانیه',
      popLosingRate: '+۲ تا ۳ / ۲۰ ثانیه (در حال باخت)',
      lastGainPrefix: 'آخرین',
      nextWaveSec: (sec) => `${sec.toLocaleString('fa-IR')} ث`,
      missileEraBadge: 'موشک خودکار',
    },
    dockSections: {
      blocks: 'بلوک‌ها',
      bombs: 'بمب‌ها',
      mobs: 'موجودات',
      world: 'جهان',
    },
    mobsSectionTitle: 'موجودات، حیوانات و حالت ترسناک',
    mobsFriendlyLabel: 'دوستانه',
    mobsHostileLabel: 'خطرناک',
    summonHerobrine: 'هیروبراین',
    horrorModeOn: 'وحشت فعال',
    horrorModeOff: 'حالت ترسناک',
    horrorModeTitle: 'فعال‌سازی طوفان تاریک و فضای ترسناک با رعد و برق',
    strikeLightning: 'صاعقه',
    herobrineBanner: 'هیروبراین اینجاست',
    horrorBanner: 'شب ترسناک',
    bombsSectionTitle: 'بمب‌ها و مواد منفجره',
    bombsSectionSub: 'تمام بمب‌ها، موشک‌ها، کریپر، مهاجمان و چخماق در یک بخش مجزا',
    eraSectionTitle: 'سال تاریخی و پیشرفت به سوی آینده',
    eraSectionSub: 'شهرها، آسمان‌خراش‌ها، جاده‌ها و چراغ‌ها خودکار با سال هماهنگ می‌شوند و قلعه‌ها پایدار می‌مانند',
    eraYearLabel: 'انتخاب سال جهان',
    autoAdvanceYearLabel: 'پیشرفت تدریجی سال به سوی آینده به‌صورت خودکار',
    eras: {
      historic: 'تاریخی',
      industrial: 'صنعتی',
      modern: 'مدرن',
      futuristic: 'آینده‌نگر',
    },
    cityStyles: {
      auto: 'خودکار (بر اساس سال)',
      classic: 'کلبه‌های کلاسیک',
      brick: 'آجری صنعتی',
      modern_glass: 'شیشه‌ای مدرن',
      futuristic: 'آینده‌نگر',
    },
    cityHeights: {
      auto: 'خودکار',
      low: 'کوتاه',
      medium: 'متوسط',
      tall: 'بلند',
      skyscraper: 'آسمان‌خراش',
    },
    countryLevelLabel: 'سطح پیشرفت',
    countryStyleLabel: 'سبک شهر',
    countryHeightLabel: 'ارتفاع ساختمان‌ها',
    countryTerritory: 'قلمرو',
    countryWins: 'پیروزی',
    countryAnnexed: 'ضمیمه‌شده',
    countryDestroyed: 'نابود شده',
    claimVictoryBtn: 'پیروزی جنگ',
    warVictoryToast: (winner, level, share, year) =>
      `${winner} پیروز شد و روستای شکست‌خورده را برای همیشه نابود کرد! سطح ${level.toLocaleString('fa-IR')} · قلمرو ${share.toLocaleString('fa-IR')}٪ · سال ${year}`,
    yearChangedToast: (year, era) => `سال جهان به ${year} (${era}) تغییر یافت`,
    countryUpgradedToast: (country, level) => `${country} به سطح پیشرفت ${level.toLocaleString('fa-IR')} ارتقا یافت`,
    cannotWarEliminatedToast: 'امکان اعلام جنگ نیست — روستای مقابل برای همیشه نابود شده است.',
    cannotSpawnEliminatedToast: (country) => `${country} برای همیشه نابود شده و دیگر قابل بازسازی نیست.`,
    warPowerLabel: 'قدرت',
    nuclear: {
      title: 'موشک هسته‌ای',
      lockedShort: 'قفل (سطح ۳ / ۲۰۳۵+)',
      lockedHint: 'باز شدن با پیروزی در جنگ، سطح ۳+، ۷۰٪ قلمرو یا سال ۲۰۳۵+',
      unlockedBadge: 'باز شد',
      radiusLabel: 'شعاع انفجار (۱۰ تا ۲۰ بلوک)',
      radiusShort: 'شعاع',
      targetLabel: 'هدف',
      launchBtn: 'شلیک موشک هسته‌ای',
      pickTargetBtn: 'انتخاب هدف روی نقشه',
      targets: {
        emerald: 'زمرد',
        sapphire: 'یاقوت',
        evil_tribe: 'قبیله شرور',
        center: 'مرز',
      },
    },
    treatyBanner: {
      title: 'روستا برای همیشه نابود شد',
      victory: (winner, share, level) =>
        `${winner} پیروزی کامل کسب کرد (${share.toLocaleString('fa-IR')}٪ قلمرو · سطح ${level.toLocaleString('fa-IR')})`,
      newVillage: (newName) => `روستای جدید پدید آمد: ${newName}`,
      destroyed: (name) => `${name} برای همیشه نابود و حذف شد و دیگر باز نمی‌گردد.`,
      peaceSigned: 'تمام قلمرو فتح‌شده اکنون کاملاً در اختیار پیروز است.',
      nuclearUnlocked: 'سلاح پیشرفته باز شد: موشک هسته‌ای (شعاع ۱۰ تا ۲۰ بلوک)',
      dismiss: 'بستن',
    },
    worldScaleLabel: 'مقیاس جهان (تا ۸۰ میلیارد بلوک)',
    worldScaleSub: 'گسترش مقیاس نقشه و مرزهای جهان تا ۸۰٬۰۰۰٬۰۰۰٬۰۰۰ بلوک',
    worldBoundaryLabel: 'دیوار مرزی قابل مشاهده جهان',
    dimensionLabel: 'بُعد (Dimension)',
    dimensions: {
      overworld: 'دنیای اصلی',
      nether: 'نِدِر',
      end: 'اِند',
    },
    eyeThrowBtn: 'پرتاب چشم',
    eyeLaunchedToast: (name, dist, dir) => `چشم اِندِر به سمت ${dir} اشاره می‌کند · ${dist.toLocaleString('fa-IR')} بلوک تا ${name}`,
    eyeFoundAll: 'همه سازه‌های پنهان زیرزمینی کشف شدند!',
    structureFoundToast: (name) => `${name} کشف شد! +۲۵ تجربه`,
    landmarksTitle: 'مکان‌های واقعی جهان',
    structuresTitle: 'سازه‌های پنهان',
    discoveredLabel: 'کشف‌شده',
    hiddenLabel: 'پنهان',
    restartBtn: 'شروع مجدد',
    restartTitle: 'آیا کل شبیه‌سازی از نو شروع شود؟',
    restartDesc: 'تمام مرزهای کشورها به اندازه و موقعیت اولیه بازمی‌گردند، کشورهای نابودشده دوباره ساخته می‌شوند و ارتش‌ها، جنگ‌ها، سال ۲۰۲۶ و سازه‌ها برای یک بازی کاملاً جدید بازنشانی می‌شوند.',
    restartConfirm: 'شروع مجدد',
    restartCancel: 'انصراف',
    restartedToast: 'بازی کاملاً جدید شروع شد — همه کشورها، مرزها و ارتش‌ها بازگردانده شدند!',
    airDefense: {
      aaShort: 'پدافند',
      sendEmeraldJet: 'جت زمرد',
      sendSapphireJet: 'جت یاقوت',
      flyBomber: 'پرواز بمب‌افکن',
      dropBombBtn: 'انداختن بمب (B)',
      dropNukeBtn: 'بمب هسته‌ای (N)',
      underFire: 'قفل پدافند دشمن!',
      hullLabel: 'بدنه',
      spawnSoldierShort: '+ سرباز',
      sendJetShort: 'جت',
      jetLaunchedToast: (country) => `بمب‌افکن نظامی ${country} به پرواز درآمد!`,
      jetShotDownToast: (country) => `هواپیمای ${country} توسط برج پدافند دوربین‌دار ساقط شد!`,
      playerShotDownToast: 'هواپیمای شما توسط پدافند هوایی دشمن سرنگون شد!',
      aaPlacedToast: (country) => `برج پدافند دوربین‌دار برای ${country} قرار گرفت!`,
      soldierPlacedToast: (country) => `سرباز ${country} مستقر شد — قدرت نظامی افزایش یافت!`,
      nukeDroppedToast: 'بمب هسته‌ای مسلح شد!',
    },
  },
};

export function formatNumber(n: number, lang: Language): string {
  return lang === 'fa' ? n.toLocaleString('fa-IR') : n.toLocaleString('en-US');
}
