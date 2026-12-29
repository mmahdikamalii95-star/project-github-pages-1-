import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bomb, Compass, Droplets, Eye, Flame, Ghost, Globe, Moon, Plane, Radiation, RotateCcw, Shield, Sun, Sunrise, X } from 'lucide-react';
import { ConfigModal } from './components/ConfigModal';
import { CraftingInventoryModal } from './components/CraftingInventoryModal';
import { HotbarDock } from './components/HotbarDock';
import { KingdomDiplomacyBar } from './components/KingdomDiplomacyBar';
import { SurvivalHud } from './components/SurvivalHud';
import { TerritoryBordersPanel } from './components/TerritoryBordersPanel';
import { VillagerChatModal } from './components/VillagerChatModal';
import { VoiceControlPanel } from './components/VoiceControlPanel';
import { soundEngine } from './engine/audio';
import { MinecraftSceneController } from './engine/minecraftScene';
import { getBlockIcons } from './engine/textures';
import { parseVoiceCommand } from './engine/voiceCommands';
import { Language, TRANSLATIONS, formatNumber } from './i18n/translations';
import {
  AirDefenseEvent,
  BlockId,
  CRAFTING_RECIPES,
  CameraViewMode,
  DEFAULT_CONFIG,
  DayNightTelemetry,
  DimensionId,
  DockSection,
  DuplicatorConfig,
  EyeOfEnderTelemetry,
  FlightTelemetry,
  HOTBAR_BLOCKS,
  HeldToolId,
  HiddenStructureInfo,
  HorrorState,
  HoverInfo,
  INITIAL_INVENTORY,
  InteractionMode,
  KingdomCounts,
  KingdomId,
  KingdomRelation,
  LastOperationSummary,
  NuclearTargetPreset,
  PlayerTelemetry,
  SurvivalItemId,
  TerritoryBordersSnapshot,
  VillagerBroadcastOrder,
  VillagerJobId,
  VillagerSnapshot,
  VoiceBroadcastMessage,
  WORLD_SIZE_OPTIONS,
  WORLD_YEAR_MAX,
  WarTelemetry,
  WarVictoryEvent,
  WorldPresetId,
  clampConfig,
  getEraForYear,
  isNuclearUnlocked,
} from './types/duplicator';

const STORAGE_KEY = 'block-duplicator-config-v1';
const PREV_SETTINGS_KEY = 'block-duplicator-prev-config-v1';
const LANG_STORAGE_KEY = 'block-duplicator-lang-v1';

function loadSavedConfig(): DuplicatorConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return clampConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_CONFIG;
  }
}

function loadSavedSnapshot(): DuplicatorConfig | null {
  try {
    const raw = localStorage.getItem(PREV_SETTINGS_KEY);
    if (!raw) return null;
    return clampConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

function loadSavedLanguage(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'fa' || raw === 'en') return raw;
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MinecraftSceneController | null>(null);

  const [language, setLanguage] = useState<Language>(loadSavedLanguage);
  const [config, setConfig] = useState<DuplicatorConfig>(loadSavedConfig);
  const [prevSnapshot, setPrevSnapshot] = useState<DuplicatorConfig | null>(loadSavedSnapshot);
  const [mode, setMode] = useState<InteractionMode>('duplicate');
  const [dockSection, setDockSection] = useState<DockSection>('blocks');
  const [activePreset, setActivePreset] = useState<WorldPresetId>('meadow');
  const [configOpen, setConfigOpen] = useState(false);
  const [openedFromShift, setOpenedFromShift] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [autoListen, setAutoListen] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [broadcastMessages, setBroadcastMessages] = useState<VoiceBroadcastMessage[]>([]);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [shiftHeld, setShiftHeld] = useState(false);
  const [undoDepth, setUndoDepth] = useState(0);
  const [totalBlocks, setTotalBlocks] = useState(0);
  const [entityCounts, setEntityCounts] = useState({
    villagers: 0,
    golems: 0,
    raiders: 0,
    zombies: 0,
    skeletons: 0,
    creepers: 0,
    spiders: 0,
  });
  const [kingdomRelation, setKingdomRelation] = useState<KingdomRelation>('peace');
  const [kingdomCounts, setKingdomCounts] = useState<KingdomCounts>({
    emeraldVillagers: 0,
    emeraldGolems: 0,
    emeraldSoldiers: 0,
    emeraldTanks: 0,
    sapphireVillagers: 0,
    sapphireGolems: 0,
    sapphireSoldiers: 0,
    sapphireTanks: 0,
    evilTribe: 0,
  });
  const [showBorders, setShowBorders] = useState(false);
  const [bordersSnapshot, setBordersSnapshot] = useState<TerritoryBordersSnapshot | null>(null);
  const [warTelemetry, setWarTelemetry] = useState<WarTelemetry | null>(null);
  const [peaceTreatyBanner, setPeaceTreatyBanner] = useState<WarVictoryEvent | null>(null);
  const [fireCount, setFireCount] = useState(0);
  const [timeInfo, setTimeInfo] = useState<DayNightTelemetry>({
    phase: 'day',
    dayTime: 0.22,
    clockLabel: '11:16',
    paused: false,
  });
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'amber' | 'warn' } | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [flight, setFlight] = useState<FlightTelemetry>({ active: false, speed: 0, altitude: 0 });
  const [craftingOpen, setCraftingOpen] = useState(false);
  const [inventory, setInventory] = useState<Record<SurvivalItemId, number>>(() => ({ ...INITIAL_INVENTORY }));
  const [player, setPlayer] = useState<PlayerTelemetry>({
    cameraMode: 'orbit',
    health: 20,
    maxHealth: 20,
    hunger: 20,
    maxHunger: 20,
    xp: 0,
    level: 1,
    flying: false,
    sprinting: false,
    pointerLocked: false,
    dead: false,
    heldTool: 'wood_pickaxe',
    x: 0,
    y: 0.5,
    z: 5,
  });
  const [activeVillager, setActiveVillager] = useState<VillagerSnapshot | null>(null);
  const [villagerDefeated, setVillagerDefeated] = useState(false);
  const [horrorState, setHorrorState] = useState<HorrorState>({
    enabled: false,
    herobrineActive: false,
    herobrineCount: 0,
  });
  const [dimension, setDimension] = useState<DimensionId>('overworld');
  const [eyeTelemetry, setEyeTelemetry] = useState<EyeOfEnderTelemetry | null>(null);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  const t = TRANSLATIONS[language];
  const tRef = useRef(t);
  tRef.current = t;
  const langRef = useRef(language);
  langRef.current = language;
  const configRef = useRef(config);
  configRef.current = config;
  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;
  const activeVillagerRef = useRef(activeVillager);
  activeVillagerRef.current = activeVillager;
  const flightActiveRef = useRef(flight.active);
  flightActiveRef.current = flight.active;

  const toastTimerRef = useRef<number | null>(null);
  const treatyTimerRef = useRef<number | null>(null);
  const icons = useMemo(() => getBlockIcons(), []);

  // Synchronize document lang, dir (RTL/LTR), and page title whenever language changes
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.title = t.appTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.metaDescription);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage quota issues
    }
  }, [language, t.appTitle, t.metaDescription]);

  const showToast = useCallback((text: string, tone: 'ok' | 'amber' | 'warn' = 'ok') => {
    setToast({ text, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const persistSnapshot = useCallback((snap: DuplicatorConfig) => {
    setPrevSnapshot(snap);
    try {
      localStorage.setItem(PREV_SETTINGS_KEY, JSON.stringify(snap));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const handleSaveSnapshot = useCallback(() => {
    soundEngine.playClick(true);
    persistSnapshot(configRef.current);
    showToast(tRef.current.toasts.snapshotSaved, 'ok');
  }, [persistSnapshot, showToast]);

  const handleSwitchLanguage = useCallback(
    (nextLang: Language) => {
      if (nextLang === langRef.current) return;
      soundEngine.playClick(true);
      setLanguage(nextLang);
      showToast(TRANSLATIONS[nextLang].toasts.languageChanged, 'ok');
    },
    [showToast],
  );

  const handleConfigChange = useCallback(
    (next: DuplicatorConfig) => {
      const prev = configRef.current;
      const emDead = Boolean(prev.countries.emerald.annexed || next.countries.emerald.annexed);
      const saDead = Boolean(prev.countries.sapphire.annexed || next.countries.sapphire.annexed);
      const lockedNext: DuplicatorConfig =
        emDead || saDead
          ? {
              ...next,
              countries: {
                emerald: {
                  ...next.countries.emerald,
                  annexed: emDead,
                  territoryShare: emDead ? 0 : saDead ? 100 : next.countries.emerald.territoryShare,
                  wins: emDead ? 0 : next.countries.emerald.wins,
                  level: emDead ? 1 : next.countries.emerald.level,
                },
                sapphire: {
                  ...next.countries.sapphire,
                  annexed: saDead,
                  territoryShare: saDead ? 0 : emDead ? 100 : next.countries.sapphire.territoryShare,
                  wins: saDead ? 0 : next.countries.sapphire.wins,
                  level: saDead ? 1 : next.countries.sapphire.level,
                },
              },
            }
          : next;
      const clamped = clampConfig(lockedNext);
      const countriesChanged =
        JSON.stringify(prev.countries) !== JSON.stringify(clamped.countries);
      const worldChanged =
        prev.worldHalfSize !== clamped.worldHalfSize ||
        prev.blockDensity !== clamped.blockDensity ||
        prev.villageHouses !== clamped.villageHouses ||
        prev.worldYear !== clamped.worldYear ||
        countriesChanged;

      if (
        prev.worldHalfSize !== clamped.worldHalfSize ||
        prev.blockDensity !== clamped.blockDensity ||
        prev.villageHouses !== clamped.villageHouses
      ) {
        persistSnapshot(prev);
      }

      setConfig(clamped);
      configRef.current = clamped;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clamped));
      } catch {
        // Ignore storage quota issues
      }
      controllerRef.current?.updateConfig(clamped);

      if (worldChanged) {
        controllerRef.current?.loadPreset(activePresetRef.current);
      }
    },
    [persistSnapshot],
  );

  const handleRestoreSnapshot = useCallback(() => {
    const snap = prevSnapshot ?? loadSavedSnapshot();
    if (!snap) {
      soundEngine.playBlocked();
      showToast(tRef.current.toasts.noSnapshot, 'warn');
      return;
    }
    soundEngine.playClick(true);
    handleConfigChange(snap);
    showToast(tRef.current.toasts.settingsRestored, 'ok');
  }, [handleConfigChange, prevSnapshot, showToast]);

  const handleReduceBlocks = useCallback(() => {
    const cur = configRef.current;
    const nextDensity = Math.max(15, cur.blockDensity - 30);
    if (nextDensity === cur.blockDensity) return;
    soundEngine.playClick(true);
    handleConfigChange({ ...cur, blockDensity: nextDensity });
    showToast(tRef.current.toasts.blocksReduced(nextDensity), 'ok');
  }, [handleConfigChange, showToast]);

  const handleSelectBlock = useCallback(
    (blockId: BlockId) => {
      soundEngine.playClick(false);
      handleConfigChange({ ...configRef.current, selectedBlock: blockId });
    },
    [handleConfigChange],
  );

  const handleSetMode = useCallback((nextMode: InteractionMode) => {
    soundEngine.playClick(false);
    setMode(nextMode);
    if (
      nextMode === 'atomic_tnt' ||
      nextMode === 'water_missile' ||
      nextMode === 'lava_missile' ||
      nextMode === 'nuclear_missile' ||
      nextMode === 'creeper' ||
      nextMode === 'gray_raider' ||
      nextMode === 'flint_steel'
    ) {
      setDockSection('bombs');
    } else if (nextMode === 'duplicate' || nextMode === 'place' || nextMode === 'break') {
      setDockSection('blocks');
    } else if (
      nextMode === 'sheep' ||
      nextMode === 'cow' ||
      nextMode === 'pig' ||
      nextMode === 'chicken' ||
      nextMode === 'wolf' ||
      nextMode === 'zombie' ||
      nextMode === 'skeleton' ||
      nextMode === 'spider' ||
      nextMode === 'enderman' ||
      nextMode === 'herobrine' ||
      nextMode === 'evil_tribe'
    ) {
      setDockSection('mobs');
    } else {
      setDockSection('world');
    }
    controllerRef.current?.setMode(nextMode);
  }, []);

  const handleLoadPreset = useCallback(
    (preset: WorldPresetId) => {
      soundEngine.playClick(true);
      setActivePreset(preset);
      activePresetRef.current = preset;
      controllerRef.current?.loadPreset(preset);
      showToast(tRef.current.toasts.loadedPreset(tRef.current.presets[preset].name), 'ok');
    },
    [showToast],
  );

  const handleClearPlaced = useCallback(() => {
    controllerRef.current?.clearPlacedAboveGround();
    showToast(tRef.current.toasts.clearedBlocks, 'ok');
  }, [showToast]);

  const handleUndo = useCallback(() => {
    const did = controllerRef.current?.undo();
    if (did) showToast(tRef.current.toasts.undid, 'ok');
  }, [showToast]);

  const handleResetCamera = useCallback(() => {
    soundEngine.playClick(false);
    controllerRef.current?.resetCamera();
  }, []);

  const handleCycleCamera = useCallback(() => {
    const next = controllerRef.current?.cycleCameraPerspective();
    if (!next) return;
    soundEngine.playClick(true);
    showToast(tRef.current.toasts.cameraSwitched(tRef.current.cameraModes[next]), 'ok');
  }, [showToast]);

  const handleSetCameraMode = useCallback(
    (camMode: CameraViewMode) => {
      controllerRef.current?.setCameraMode(camMode);
      soundEngine.playClick(true);
      showToast(tRef.current.toasts.cameraSwitched(tRef.current.cameraModes[camMode]), 'ok');
    },
    [showToast],
  );

  const handleCraft = useCallback(
    (recipeId: string) => {
      const recipe = CRAFTING_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;
      setInventory((prev) => {
        const enough = recipe.ingredients.every((ing) => (prev[ing.item] ?? 0) >= ing.count);
        if (!enough) return prev;
        const next = { ...prev };
        for (const ing of recipe.ingredients) {
          next[ing.item] = Math.max(0, (next[ing.item] ?? 0) - ing.count);
        }
        next[recipe.output] = (next[recipe.output] ?? 0) + recipe.outputCount;
        return next;
      });
      soundEngine.playCraft();
      controllerRef.current?.grantPlayerXp(2);
      showToast(tRef.current.toasts.craftedToast(recipe.outputCount, tRef.current.survivalItems[recipe.output]), 'ok');
      // Auto-equip freshly crafted tools/swords for immediate joy
      if (
        recipe.output === 'wood_pickaxe' ||
        recipe.output === 'stone_pickaxe' ||
        recipe.output === 'iron_sword' ||
        recipe.output === 'diamond_sword' ||
        recipe.output === 'torch'
      ) {
        controllerRef.current?.setHeldTool(recipe.output);
      }
    },
    [showToast],
  );

  const handleEquipTool = useCallback(
    (tool: HeldToolId) => {
      controllerRef.current?.setHeldTool(tool);
      soundEngine.playClick(true);
      showToast(tRef.current.toasts.equippedToolToast(tRef.current.heldTools[tool]), 'ok');
    },
    [showToast],
  );

  const handleEatFood = useCallback(
    (food: 'bread' | 'beef') => {
      setInventory((prev) => {
        if ((prev[food] ?? 0) <= 0) return prev;
        return { ...prev, [food]: prev[food] - 1 };
      });
      controllerRef.current?.feedPlayer(food === 'beef' ? 8 : 5, food === 'beef' ? 4 : 2);
      showToast(tRef.current.toasts.ateFoodToast(tRef.current.survivalItems[food]), 'ok');
    },
    [showToast],
  );

  const handleRespawn = useCallback(() => {
    controllerRef.current?.respawnPlayer();
    soundEngine.playClick(true);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleSpawnVillager = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('villager');
  }, []);

  const handleSpawnVillagerJob = useCallback(
    (job: VillagerJobId) => {
      soundEngine.playClick(true);
      controllerRef.current?.spawnVillagerWithJob(job);
      showToast(tRef.current.toasts.spawnedJobToast(tRef.current.villagerJobs[job]), 'ok');
    },
    [showToast],
  );

  const handleChangeVillagerJob = useCallback(
    (id: number, job: VillagerJobId) => {
      const updated = controllerRef.current?.setVillagerJob(id, job);
      if (!updated) return;
      soundEngine.playClick(true);
      setActiveVillager(updated);
      const curLang = langRef.current;
      const name = curLang === 'fa' ? updated.nameFa : updated.nameEn;
      showToast(tRef.current.toasts.jobChangedToast(name, tRef.current.villagerJobs[job]), 'ok');
    },
    [showToast],
  );

  const handleSpawnGolem = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('iron_golem');
  }, []);

  const handleSpawnRaider = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('gray_raider');
  }, []);

  const handleSpawnZombie = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('zombie');
  }, []);

  const handleSpawnSkeleton = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('skeleton');
  }, []);

  const handleSpawnCreeper = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('creeper');
  }, []);

  const handleSpawnSpider = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('spider');
  }, []);

  const handleSpawnSheep = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('sheep');
  }, []);

  const handleSpawnCow = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('cow');
  }, []);

  const handleSpawnPig = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('pig');
  }, []);

  const handleSpawnChicken = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('chicken');
  }, []);

  const handleSpawnWolf = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('wolf');
  }, []);

  const handleSpawnEnderman = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('enderman');
  }, []);

  const handleSummonHerobrine = useCallback(() => {
    setDockSection('mobs');
    controllerRef.current?.summonHerobrine();
  }, []);

  const handleStrikeLightning = useCallback(() => {
    const rx = (Math.random() - 0.5) * 18;
    const rz = (Math.random() - 0.5) * 18;
    controllerRef.current?.strikeLightningAt(rx, rz, true);
  }, []);

  const handleToggleHorror = useCallback(
    (force?: boolean) => {
      const next = typeof force === 'boolean' ? force : !horrorState.enabled;
      controllerRef.current?.setHorrorMode(next);
      showToast(next ? tRef.current.toasts.horrorEnabledToast : tRef.current.toasts.horrorDisabledToast, next ? 'warn' : 'ok');
    },
    [horrorState.enabled, showToast],
  );

  const handleSpawnKing = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('king');
  }, []);

  const handleSpawnEvilTribe = useCallback(() => {
    controllerRef.current?.spawnMobNearCenter('evil_tribe');
  }, []);

  const handleLaunchEvilWave = useCallback(() => {
    soundEngine.playClick(true);
    controllerRef.current?.spawnEvilTribeWave(4);
  }, []);

  const handleToggleBorders = useCallback(
    (force?: boolean) => {
      const next = typeof force === 'boolean' ? force : !showBorders;
      soundEngine.playClick(false);
      setShowBorders(next);
      controllerRef.current?.setShowBorders(next);
      showToast(next ? tRef.current.toasts.bordersShown : tRef.current.toasts.bordersHidden, 'ok');
    },
    [showBorders, showToast],
  );

  const handleTalkKing = useCallback(() => {
    const snap = controllerRef.current?.getKingSnapshot() ?? null;
    if (!snap) {
      soundEngine.playBlocked();
      showToast(tRef.current.toasts.noVillagerFound, 'warn');
      return;
    }
    soundEngine.playRoyalFanfare();
    setVillagerDefeated(snap.health <= 0);
    setActiveVillager(snap);
  }, [showToast]);

  const handleExtinguishFires = useCallback(() => {
    controllerRef.current?.extinguishAllFires(false);
  }, []);

  const handleSetTimeOfDay = useCallback(
    (preset: 'day' | 'sunset' | 'night') => {
      soundEngine.playClick(true);
      controllerRef.current?.setTimeOfDay(preset);
      showToast(tRef.current.toasts.timeChanged(tRef.current.timePhases[preset]), 'ok');
    },
    [showToast],
  );

  const handleToggleTimeCycle = useCallback(() => {
    soundEngine.playClick(false);
    controllerRef.current?.toggleDayCyclePaused();
  }, []);

  const handleLaunchRaid = useCallback(() => {
    controllerRef.current?.launchCoordinatedRaid(3);
  }, []);

  const handleTalkVillager = useCallback(() => {
    const snap = controllerRef.current?.getFirstVillagerSnapshot() ?? null;
    if (!snap) {
      soundEngine.playBlocked();
      showToast(tRef.current.toasts.noVillagerFound, 'warn');
      return;
    }
    soundEngine.playClick(true);
    setVillagerDefeated(snap.health <= 0);
    setActiveVillager(snap);
  }, [showToast]);

  const handleToggleFlight = useCallback(
    (force?: boolean) => {
      const willEnter = typeof force === 'boolean' ? force : !flightActiveRef.current;
      controllerRef.current?.toggleFlight(willEnter);
      soundEngine.playClick(true);
      if (willEnter) {
        setConfigOpen(false);
        setVoiceOpen(false);
        showToast(tRef.current.toasts.flightStarted, 'ok');
      } else {
        showToast(tRef.current.toasts.flightEnded, 'ok');
      }
    },
    [showToast],
  );

  const handleLaunchWaterMissile = useCallback(() => {
    controllerRef.current?.launchMissile('water');
  }, []);

  const handleLaunchLavaMissile = useCallback(() => {
    controllerRef.current?.launchMissile('lava');
  }, []);

  const handleSetNuclearRadius = useCallback((radius: number) => {
    const clamped = Math.max(10, Math.min(20, Math.round(radius)));
    setConfig((prev) => {
      const next = clampConfig({ ...prev, nuclearBlastRadius: clamped });
      configRef.current = next;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
    controllerRef.current?.setNuclearBlastRadius(clamped);
  }, []);

  const handleLaunchNuclearPreset = useCallback(
    (preset: NuclearTargetPreset) => {
      if (!isNuclearUnlocked(configRef.current)) {
        soundEngine.playBlocked();
        showToast(tRef.current.toasts.nuclearLocked, 'warn');
        return;
      }
      controllerRef.current?.launchNuclearAtPreset(preset, configRef.current.nuclearBlastRadius);
    },
    [showToast],
  );

  const handleDropAtomicTnt = useCallback(() => {
    controllerRef.current?.dropAtomicTntNearCenter();
  }, []);

  const handleClearEntities = useCallback(() => {
    controllerRef.current?.clearEntities(false);
    setActiveVillager(null);
    showToast(tRef.current.toasts.clearedEntities, 'ok');
  }, [showToast]);

  const handleSetKingdomRelation = useCallback(
    (relation: KingdomRelation) => {
      if (
        relation === 'war' &&
        (configRef.current.countries.emerald.annexed || configRef.current.countries.sapphire.annexed)
      ) {
        showToast(tRef.current.cannotWarEliminatedToast, 'warn');
        return;
      }
      controllerRef.current?.setKingdomRelation(relation);
      setKingdomRelation(relation);
      showToast(
        relation === 'war' ? tRef.current.toasts.warDeclared : tRef.current.toasts.peaceDeclared,
        relation === 'war' ? 'warn' : 'ok',
      );
    },
    [showToast],
  );

  const handleSpawnKingdomEntity = useCallback(
    (kingdom: KingdomId, kind: 'villager' | 'iron_golem' | 'soldier') => {
      if (configRef.current.countries[kingdom].annexed) {
        const name =
          kingdom === 'emerald'
            ? tRef.current.kingdoms.emeraldName
            : tRef.current.kingdoms.sapphireName;
        showToast(tRef.current.cannotSpawnEliminatedToast(name), 'warn');
        return;
      }
      controllerRef.current?.spawnKingdomEntity(kingdom, kind);
    },
    [showToast],
  );

  const handleDeployJet = useCallback(
    (kingdom: KingdomId, useNuclear = false) => {
      if (configRef.current.countries[kingdom].annexed) {
        const name =
          kingdom === 'emerald'
            ? tRef.current.kingdoms.emeraldName
            : tRef.current.kingdoms.sapphireName;
        showToast(tRef.current.cannotSpawnEliminatedToast(name), 'warn');
        return;
      }
      controllerRef.current?.deployMilitaryJet(kingdom, useNuclear);
    },
    [showToast],
  );

  const handlePilotBomber = useCallback(
    (kingdom: KingdomId) => {
      if (configRef.current.countries[kingdom].annexed) {
        const name =
          kingdom === 'emerald'
            ? tRef.current.kingdoms.emeraldName
            : tRef.current.kingdoms.sapphireName;
        showToast(tRef.current.cannotSpawnEliminatedToast(name), 'warn');
        return;
      }
      controllerRef.current?.pilotMilitaryJet(kingdom);
    },
    [showToast],
  );

  const handleDropBomb = useCallback((nuclear: boolean) => {
    controllerRef.current?.dropBombFromPlayerAircraft(nuclear);
  }, []);

  const handleSelectYear = useCallback(
    (year: number) => {
      const next = clampConfig({ ...configRef.current, worldYear: year });
      soundEngine.playClick(true);
      handleConfigChange(next);
      const era = getEraForYear(next.worldYear);
      showToast(tRef.current.toasts ? tRef.current.yearChangedToast(next.worldYear, tRef.current.eras[era]) : '', 'ok');
    },
    [handleConfigChange, showToast],
  );

  const handleClaimVictory = useCallback(
    (winner: KingdomId) => {
      if (configRef.current.countries.emerald.annexed || configRef.current.countries.sapphire.annexed) {
        showToast(tRef.current.cannotWarEliminatedToast, 'warn');
        return;
      }
      controllerRef.current?.triggerWarVictory(winner);
    },
    [showToast],
  );

  const handleSetDimension = useCallback(
    (dim: DimensionId) => {
      setDimension(dim);
      controllerRef.current?.setDimension(dim);
      showToast(tRef.current.dimensions[dim], 'ok');
    },
    [showToast],
  );

  const handleThrowEye = useCallback(() => {
    setDockSection('world');
    controllerRef.current?.launchEyeOfEnder();
  }, []);

  const handleConfirmRestart = useCallback(() => {
    setShowRestartConfirm(false);
    setConfigOpen(false);
    setPeaceTreatyBanner(null);
    setEyeTelemetry(null);
    setActiveVillager(null);
    setVillagerDefeated(false);
    setInventory({ ...INITIAL_INVENTORY });
    controllerRef.current?.restartGame();
  }, []);

  const appendBroadcast = useCallback(
    (speaker: VoiceBroadcastMessage['speaker'], speakerName: string, text: string) => {
      setBroadcastMessages((prev) => [
        ...prev.slice(-18),
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, speaker, speakerName, text },
      ]);
    },
    [],
  );

  const handleIssueVillagerOrder = useCallback(
    (order: VillagerBroadcastOrder) => {
      const curT = tRef.current;
      const result = controllerRef.current?.issueVillagerBroadcastOrder(order);
      if (result?.hasKing) {
        appendBroadcast('king', curT.voiceSpeakerKing, curT.voiceKingReplies[order]);
      }
      if ((result?.villagersHeard ?? 0) > 0) {
        appendBroadcast('villager', curT.voiceSpeakerVillagers, curT.voiceVillagerReplies[order]);
      }
    },
    [appendBroadcast],
  );

  const handleExecuteVoiceCommand = useCallback(
    (raw: string) => {
      const action = parseVoiceCommand(raw);
      const curT = tRef.current;
      appendBroadcast('player', curT.voiceSpeakerYou, raw);
      if (!action) {
        // Conversational broadcast: all villagers & the Castle Ruler hear you and respond naturally!
        soundEngine.playVillager();
        appendBroadcast('king', curT.voiceSpeakerKing, curT.voiceKingReplies.general);
        appendBroadcast('villager', curT.voiceSpeakerVillagers, curT.voiceVillagerReplies.general);
        return;
      }

      switch (action.type) {
        case 'switch_language':
          handleSwitchLanguage(action.language);
          break;
        case 'atomic_tnt':
          handleDropAtomicTnt();
          break;
        case 'water_missile':
          handleLaunchWaterMissile();
          break;
        case 'lava_missile':
          handleLaunchLavaMissile();
          break;
        case 'launch_nuclear':
          handleLaunchNuclearPreset(action.target ?? 'center');
          break;
        case 'set_nuclear_radius':
          handleSetNuclearRadius(action.radius);
          showToast(curT.toasts.nuclearRadiusSet(action.radius), 'ok');
          break;
        case 'nuclear_mode':
          handleSetMode('nuclear_missile');
          showToast(
            isNuclearUnlocked(configRef.current)
              ? curT.subtitleClickNuclear
              : curT.toasts.nuclearLocked,
            isNuclearUnlocked(configRef.current) ? 'amber' : 'warn',
          );
          break;
        case 'fly_airplane':
          handleToggleFlight();
          break;
        case 'talk_villager':
          handleTalkVillager();
          break;
        case 'talk_king':
          handleTalkKing();
          break;
        case 'villager_order':
          handleIssueVillagerOrder(action.order);
          break;
        case 'spawn_villager':
          handleSpawnVillager();
          break;
        case 'spawn_villager_job':
          handleSpawnVillagerJob(action.job);
          break;
        case 'spawn_golem':
          handleSpawnGolem();
          break;
        case 'spawn_raider':
          handleSpawnRaider();
          break;
        case 'spawn_zombie':
          handleSpawnZombie();
          break;
        case 'spawn_skeleton':
          handleSpawnSkeleton();
          break;
        case 'spawn_creeper':
          handleSpawnCreeper();
          break;
        case 'spawn_spider':
          handleSpawnSpider();
          break;
        case 'spawn_sheep':
          handleSpawnSheep();
          break;
        case 'spawn_cow':
          handleSpawnCow();
          break;
        case 'spawn_pig':
          handleSpawnPig();
          break;
        case 'spawn_chicken':
          handleSpawnChicken();
          break;
        case 'spawn_wolf':
          handleSpawnWolf();
          break;
        case 'spawn_enderman':
          handleSpawnEnderman();
          break;
        case 'summon_herobrine':
          handleSummonHerobrine();
          break;
        case 'strike_lightning':
          handleStrikeLightning();
          break;
        case 'toggle_horror':
          handleToggleHorror(action.enabled);
          break;
        case 'spawn_king':
          handleSpawnKing();
          break;
        case 'spawn_evil_tribe':
          handleSpawnEvilTribe();
          break;
        case 'evil_tribe_wave':
          handleLaunchEvilWave();
          break;
        case 'toggle_borders':
          handleToggleBorders(action.show);
          break;
        case 'set_time':
          handleSetTimeOfDay(action.preset);
          break;
        case 'extinguish_fires':
          handleExtinguishFires();
          break;
        case 'launch_raid':
          handleLaunchRaid();
          break;
        case 'set_world_size': {
          const opt = WORLD_SIZE_OPTIONS.find((o) => o.halfSize === action.halfSize);
          handleConfigChange({ ...configRef.current, worldHalfSize: action.halfSize });
          soundEngine.playClick(true);
          showToast(
            curT.toasts.worldSizeSet(opt?.label ?? `${action.halfSize * 2 + 1}×${action.halfSize * 2 + 1}`),
            'ok',
          );
          break;
        }
        case 'reduce_blocks':
          handleReduceBlocks();
          break;
        case 'restore_settings':
          handleRestoreSnapshot();
          break;
        case 'undo':
          handleUndo();
          break;
        case 'clear_blocks':
          handleClearPlaced();
          break;
        case 'clear_entities':
          handleClearEntities();
          break;
        case 'reset_camera':
          handleResetCamera();
          showToast(curT.toasts.voiceResetCam, 'ok');
          break;
        case 'set_camera':
          handleSetCameraMode(action.mode);
          break;
        case 'set_relation':
          handleSetKingdomRelation(action.relation);
          break;
        case 'set_year':
          handleSelectYear(action.year);
          break;
        case 'set_dock_section':
          setDockSection(action.section);
          soundEngine.playClick(true);
          break;
        case 'war_victory':
          handleClaimVictory(action.winner);
          break;
        case 'upgrade_country': {
          const kid = action.kingdom;
          const curC = configRef.current.countries[kid];
          if (curC.annexed) {
            const name = kid === 'emerald' ? curT.kingdoms.emeraldName : curT.kingdoms.sapphireName;
            showToast(curT.cannotSpawnEliminatedToast(name), 'warn');
            break;
          }
          const nextLv = Math.min(5, curC.level + 1);
          handleConfigChange({
            ...configRef.current,
            countries: {
              ...configRef.current.countries,
              [kid]: { ...curC, level: nextLv },
            },
          });
          soundEngine.playRoyalFanfare();
          showToast(
            curT.countryUpgradedToast(
              kid === 'emerald' ? curT.kingdoms.emeraldName : curT.kingdoms.sapphireName,
              nextLv,
            ),
            'ok',
          );
          break;
        }
        case 'toggle_auto_year': {
          const nextAuto =
            typeof action.enabled === 'boolean' ? action.enabled : !configRef.current.autoAdvanceYear;
          handleConfigChange({ ...configRef.current, autoAdvanceYear: nextAuto });
          soundEngine.playClick(true);
          break;
        }
        case 'open_crafting':
          setCraftingOpen(true);
          soundEngine.playClick(true);
          break;
        case 'open_config':
          setOpenedFromShift(false);
          setConfigOpen(true);
          showToast(curT.toasts.voiceConfigOpened, 'ok');
          break;
        case 'set_mode':
          handleSetMode(action.mode);
          showToast(curT.toasts.voiceModeSet(curT.modes[action.mode].label), 'ok');
          break;
        case 'set_count': {
          const next = clampConfig({ ...configRef.current, count: action.count });
          handleConfigChange(next);
          soundEngine.playClick(true);
          showToast(curT.toasts.voiceCountSet(next.count), 'ok');
          break;
        }
        case 'set_block':
          handleConfigChange({ ...configRef.current, selectedBlock: action.blockId });
          soundEngine.playClick(true);
          showToast(curT.toasts.selectedBlock(curT.blocks[action.blockId]), 'ok');
          break;
        case 'set_pattern':
          handleConfigChange({ ...configRef.current, pattern: action.pattern });
          soundEngine.playClick(true);
          showToast(curT.toasts.voicePatternSet(curT.patterns[action.pattern].name), 'ok');
          break;
        case 'set_direction':
          handleConfigChange({ ...configRef.current, direction: action.direction });
          soundEngine.playClick(true);
          showToast(curT.toasts.voiceDirectionSet(curT.directions[action.direction]), 'ok');
          break;
        case 'duplicate_now': {
          const next = clampConfig({
            ...configRef.current,
            count: action.count ?? configRef.current.count,
            selectedBlock: action.blockId ?? configRef.current.selectedBlock,
            pattern: action.pattern ?? configRef.current.pattern,
          });
          handleConfigChange(next);
          controllerRef.current?.duplicateFromVoice();
          break;
        }
      }
    },
    [
      appendBroadcast,
      handleClearEntities,
      handleClearPlaced,
      handleConfigChange,
      handleDropAtomicTnt,
      handleExtinguishFires,
      handleIssueVillagerOrder,
      handleLaunchLavaMissile,
      handleLaunchNuclearPreset,
      handleLaunchRaid,
      handleLaunchWaterMissile,
      handleReduceBlocks,
      handleResetCamera,
      handleRestoreSnapshot,
      handleSetNuclearRadius,
      handleSetCameraMode,
      handleSetKingdomRelation,
      handleSetMode,
      handleSetTimeOfDay,
      handleSpawnCreeper,
      handleSpawnChicken,
      handleSpawnCow,
      handleSpawnEnderman,
      handleSpawnEvilTribe,
      handleSpawnGolem,
      handleSpawnKing,
      handleSpawnPig,
      handleSpawnRaider,
      handleSpawnSheep,
      handleSpawnSkeleton,
      handleSpawnSpider,
      handleSpawnVillager,
      handleSpawnVillagerJob,
      handleSpawnWolf,
      handleSpawnZombie,
      handleStrikeLightning,
      handleSummonHerobrine,
      handleToggleHorror,
      handleSwitchLanguage,
      handleClaimVictory,
      handleLaunchEvilWave,
      handleSelectYear,
      handleTalkKing,
      handleTalkVillager,
      handleToggleBorders,
      handleToggleFlight,
      handleUndo,
      showToast,
    ],
  );

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = new MinecraftSceneController(container, configRef.current, activePreset, {
      onHoverChange: setHover,
      onOperationComplete: (summary: LastOperationSummary) => {
        const curT = tRef.current;
        const bName = curT.blocks[summary.blockId];
        const pName = curT.patterns[summary.pattern].name;
        if (summary.rerouted > 0) {
          showToast(curT.toasts.placedRerouted(summary.placed, bName, pName, summary.rerouted), 'amber');
        } else if (summary.placed < summary.requested) {
          showToast(curT.toasts.placedLimited(summary.placed, summary.requested, bName), 'amber');
        } else {
          showToast(curT.toasts.placed(summary.placed, bName, pName), 'ok');
        }
      },
      onBlocked: (reasonCode) => {
        const curT = tRef.current;
        showToast(reasonCode === 'bedrock' ? curT.bedrockProtected : curT.noOpenSpace, 'warn');
      },
      onShiftActivate: (clickedBlock) => {
        if (clickedBlock) {
          setConfig((prev) => {
            const next = prev.matchTargetBlock ? { ...prev, selectedBlock: clickedBlock } : prev;
            configRef.current = next;
            controllerRef.current?.updateConfig(next);
            return next;
          });
        }
        setOpenedFromShift(true);
        setConfigOpen(true);
      },
      onUndoDepthChange: setUndoDepth,
      onBlockCountChange: setTotalBlocks,
      onEntityCountChange: (villagers, golems, raiders, zombies, skeletons, creepers, spiders) =>
        setEntityCounts({ villagers, golems, raiders, zombies, skeletons, creepers, spiders }),
      onFireCountChange: setFireCount,
      onFireIgnited: (onFlammable) =>
        showToast(
          onFlammable ? tRef.current.toasts.fireIgnited : tRef.current.toasts.fireNonFlammable,
          onFlammable ? 'amber' : 'ok',
        ),
      onFireExtinguished: () => showToast(tRef.current.toasts.firesExtinguished, 'ok'),
      onTimeChange: setTimeInfo,
      onNightfall: () => showToast(tRef.current.toasts.nightfall, 'warn'),
      onTntArmed: () => showToast(tRef.current.toasts.tntArmed, 'amber'),
      onTntDetonated: (removed) => showToast(tRef.current.toasts.tntDetonated(removed), 'warn'),
      onMobSpawned: (kind) =>
        showToast(
          kind === 'villager'
            ? tRef.current.toasts.spawnedVillager
            : kind === 'iron_golem'
              ? tRef.current.toasts.spawnedGolem
              : kind === 'king'
                ? tRef.current.toasts.spawnedKing
                : kind === 'evil_tribe'
                  ? tRef.current.toasts.spawnedEvilTribe
                  : kind === 'creeper'
                    ? tRef.current.toasts.spawnedCreeper
                    : kind === 'spider'
                      ? tRef.current.toasts.spawnedSpider
                      : kind === 'enderman'
                        ? tRef.current.modes.enderman.label
                        : kind === 'herobrine'
                          ? tRef.current.toasts.herobrineSummoned
                          : kind === 'sheep' || kind === 'cow' || kind === 'pig' || kind === 'chicken' || kind === 'wolf'
                            ? tRef.current.modes[kind].label
                            : kind === 'zombie'
                              ? tRef.current.toasts.spawnedZombie
                              : kind === 'skeleton'
                                ? tRef.current.toasts.spawnedSkeleton
                                : tRef.current.toasts.spawnedRaider,
          kind === 'gray_raider' ||
            kind === 'evil_tribe' ||
            kind === 'zombie' ||
            kind === 'skeleton' ||
            kind === 'creeper' ||
            kind === 'spider' ||
            kind === 'enderman' ||
            kind === 'herobrine'
            ? 'warn'
            : 'ok',
        ),
      onRaidLaunched: (count) => showToast(tRef.current.toasts.raidLaunched(count), 'warn'),
      onEvilTribeWave: (count) => showToast(tRef.current.toasts.evilTribeWave(count), 'warn'),
      onBordersChange: setBordersSnapshot,
      onHorrorChange: setHorrorState,
      onLightningStrike: () => showToast(tRef.current.toasts.lightningStruck, 'warn'),
      onHerobrineSummoned: () => showToast(tRef.current.toasts.herobrineSummoned, 'warn'),
      onHerobrineDefeated: () => showToast(tRef.current.toasts.herobrineDefeated, 'ok'),
      onDimensionChange: (dim: DimensionId) => setDimension(dim),
      onEyeTelemetry: (telemetry: EyeOfEnderTelemetry) => {
        setEyeTelemetry(telemetry);
        const curT = tRef.current;
        const curLang = langRef.current;
        if (telemetry.distanceBlocks > 0) {
          showToast(
            curT.eyeLaunchedToast(
              curLang === 'fa' ? telemetry.targetNameFa : telemetry.targetNameEn,
              telemetry.distanceBlocks,
              curLang === 'fa' ? telemetry.directionFa : telemetry.directionEn,
            ),
            'ok',
          );
        } else if (telemetry.discoveredCount >= telemetry.totalCount) {
          showToast(curT.eyeFoundAll, 'ok');
        }
      },
      onStructureDiscovered: (structure: HiddenStructureInfo) => {
        const curT = tRef.current;
        const name = langRef.current === 'fa' ? structure.nameFa : structure.nameEn;
        showToast(curT.structureFoundToast(name), 'amber');
      },
      onGameRestarted: () => {
        showToast(tRef.current.restartedToast, 'ok');
      },
      onRaiderDefeated: () => showToast(tRef.current.toasts.raiderDefeated, 'ok'),
      onBombExploded: (removed) => {
        if (removed > 0) showToast(tRef.current.toasts.bombExploded(removed), 'amber');
      },
      onCreeperExploded: (removed) => {
        showToast(tRef.current.toasts.creeperExploded(removed), 'warn');
      },
      onVillagerSelect: (snap) => {
        setVillagerDefeated(snap.health <= 0);
        setActiveVillager(snap);
      },
      onVillagerHurt: (snap) => {
        const curLang = langRef.current;
        const name = curLang === 'fa' ? snap.nameFa : snap.nameEn;
        showToast(tRef.current.toasts.villagerHurt(name, snap.health, snap.maxHealth), 'amber');
        if (activeVillagerRef.current?.id === snap.id) {
          setActiveVillager(snap);
        }
      },
      onVillagerDied: (snap) => {
        const curLang = langRef.current;
        const name = curLang === 'fa' ? snap.nameFa : snap.nameEn;
        showToast(tRef.current.toasts.villagerDied(name), 'warn');
        if (activeVillagerRef.current?.id === snap.id) {
          setActiveVillager({ ...snap, health: 0 });
          setVillagerDefeated(true);
        }
      },
      onMissileLaunched: (kind) =>
        showToast(
          kind === 'water'
            ? tRef.current.toasts.missileLaunchedWater
            : kind === 'nuclear'
              ? tRef.current.toasts.missileLaunchedNuclear
              : tRef.current.toasts.missileLaunchedLava,
          kind === 'water' ? 'ok' : kind === 'nuclear' ? 'warn' : 'amber',
        ),
      onMissileImpact: (kind, blocksCreated) =>
        showToast(
          kind === 'water'
            ? tRef.current.toasts.missileImpactWater(blocksCreated)
            : kind === 'nuclear'
              ? tRef.current.toasts.missileImpactNuclear(blocksCreated)
              : tRef.current.toasts.missileImpactLava(blocksCreated),
          kind === 'water' ? 'ok' : kind === 'nuclear' ? 'warn' : 'amber',
        ),
      onNuclearLocked: () => showToast(tRef.current.toasts.nuclearLocked, 'warn'),
      onAirDefenseEvent: (event: AirDefenseEvent) => {
        const curT = tRef.current;
        const country =
          event.kingdom === 'emerald' ? curT.kingdoms.emeraldName : curT.kingdoms.sapphireName;
        switch (event.kind) {
          case 'jet_launched':
            showToast(curT.airDefense.jetLaunchedToast(country), 'amber');
            break;
          case 'jet_shot_down':
            showToast(curT.airDefense.jetShotDownToast(country), 'warn');
            break;
          case 'player_shot_down':
            showToast(curT.airDefense.playerShotDownToast, 'warn');
            break;
          case 'aa_placed':
            showToast(curT.airDefense.aaPlacedToast(country), 'ok');
            break;
          case 'soldier_placed':
            showToast(curT.airDefense.soldierPlacedToast(country), 'ok');
            break;
          case 'nuke_dropped':
            showToast(curT.airDefense.nukeDroppedToast, 'warn');
            break;
          default:
            break;
        }
      },
      onWarTelemetry: setWarTelemetry,
      onConfigSync: (nextCfg) => {
        const clamped = clampConfig(nextCfg);
        setConfig(clamped);
        configRef.current = clamped;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(clamped));
        } catch {
          // Ignore storage quota issues
        }
      },
      onFlightChange: (telemetry) => {
        setFlight(telemetry);
        flightActiveRef.current = telemetry.active;
      },
      onPlayerTelemetry: setPlayer,
      onPlayerMineDrop: (blockId) => {
        if (blockId in INITIAL_INVENTORY) {
          const itemKey = blockId as SurvivalItemId;
          setInventory((prev) => ({ ...prev, [itemKey]: (prev[itemKey] ?? 0) + 1 }));
        }
      },
      onPlayerMobKill: (kind) => {
        const drop: SurvivalItemId =
          kind === 'evil_tribe'
            ? 'gold_block'
            : kind === 'gray_raider'
              ? 'iron_ingot'
              : kind === 'zombie'
                ? 'beef'
                : 'stick';
        setInventory((prev) => ({ ...prev, [drop]: (prev[drop] ?? 0) + 1 }));
        showToast(tRef.current.toasts.mobLootToast(tRef.current.survivalItems[drop]), 'ok');
      },
      onPlayerDied: () => {
        setCraftingOpen(false);
        setConfigOpen(false);
      },
      onKingdomRelationChange: setKingdomRelation,
      onKingdomCountsChange: setKingdomCounts,
      onWarVictory: (event: WarVictoryEvent) => {
        const curT = tRef.current;
        const winName =
          event.winner === 'emerald' ? curT.kingdoms.emeraldName : curT.kingdoms.sapphireName;
        const loseName =
          event.loser === 'emerald' ? curT.kingdoms.emeraldName : curT.kingdoms.sapphireName;
        const msg = curT.warVictoryToast(winName, event.newLevel, event.territoryShare, event.newYear);
        showToast(msg, 'ok');
        setPeaceTreatyBanner(event);
        if (treatyTimerRef.current) window.clearTimeout(treatyTimerRef.current);
        treatyTimerRef.current = window.setTimeout(() => setPeaceTreatyBanner(null), 9500);
        appendBroadcast(
          'king',
          curT.voiceSpeakerKing,
          event.permanentlyDestroyed
            ? `${msg} · ${curT.treatyBanner.destroyed(loseName)}`
            : msg,
        );
      },
      onPickBlock: (blockId) => {
        setConfig((prev) => {
          const next = clampConfig({ ...prev, selectedBlock: blockId });
          configRef.current = next;
          controllerRef.current?.updateConfig(next);
          return next;
        });
        showToast(tRef.current.toasts.selectedBlock(tRef.current.blocks[blockId]), 'ok');
      },
      onContextLost: setContextLost,
    });

    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (treatyTimerRef.current) window.clearTimeout(treatyTimerRef.current);
    };
    // Mount once intentionally; updates flow through controller methods
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll live job activity/progress/output while inspecting a living Villager
  useEffect(() => {
    const id = activeVillager?.id;
    if (id === undefined || villagerDefeated) return;
    const timer = window.setInterval(() => {
      const snap = controllerRef.current?.getVillagerSnapshotById(id);
      if (!snap) return;
      if (snap.health <= 0) {
        setVillagerDefeated(true);
      }
      setActiveVillager(snap);
    }, 700);
    return () => window.clearInterval(timer);
  }, [activeVillager?.id, villagerDefeated]);

  // Gradual future progression timer (ticks forward +1 year every 20s; rebuilds city seamlessly when crossing an era boundary)
  useEffect(() => {
    if (!config.autoAdvanceYear) return;
    const timer = window.setInterval(() => {
      const cur = configRef.current;
      if (!cur.autoAdvanceYear || cur.worldYear >= WORLD_YEAR_MAX) return;
      const nextYear = cur.worldYear + 1;
      const eraChanged = getEraForYear(cur.worldYear) !== getEraForYear(nextYear);
      const next = clampConfig({ ...cur, worldYear: nextYear });
      setConfig(next);
      configRef.current = next;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      controllerRef.current?.updateConfig(next);
      if (eraChanged) {
        controllerRef.current?.loadPreset(activePresetRef.current);
        const curT = tRef.current;
        const era = getEraForYear(nextYear);
        showToast(curT.yearChangedToast(nextYear, curT.eras[era]), 'ok');
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [config.autoAdvanceYear, showToast]);

  // Global keyboard shortcuts matching Minecraft muscle memory
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        setShiftHeld(true);
      }

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === 'Escape') {
          setConfigOpen(false);
          setVoiceOpen(false);
          setActiveVillager(null);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (flightActiveRef.current) {
          handleToggleFlight(false);
          return;
        }
        if (craftingOpen) setCraftingOpen(false);
        if (activeVillagerRef.current) setActiveVillager(null);
        if (configOpen) setConfigOpen(false);
        if (voiceOpen) setVoiceOpen(false);
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        handleCycleCamera();
        return;
      }

      if (e.key.toLowerCase() === 'i' || e.key === 'Tab') {
        e.preventDefault();
        soundEngine.playClick(true);
        setCraftingOpen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleToggleFlight();
        return;
      }

      if (flightActiveRef.current) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.key.toLowerCase() === 'e' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        soundEngine.playClick(true);
        setOpenedFromShift(false);
        setConfigOpen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        soundEngine.playClick(true);
        setVoiceOpen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'r') {
        handleResetCamera();
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleToggleBorders();
        return;
      }

      if (e.key.toLowerCase() === 'b') {
        const order: InteractionMode[] = [
          'duplicate',
          'place',
          'break',
          'talk',
          'atomic_tnt',
          'water_missile',
          'lava_missile',
          'nuclear_missile',
          'villager',
          'iron_golem',
          'gray_raider',
          'evil_tribe',
          'zombie',
          'skeleton',
          'creeper',
          'spider',
          'king',
          'flint_steel',
          'airplane',
          'eye_of_ender',
        ];
        const next = order[(order.indexOf(mode) + 1) % order.length];
        handleSetMode(next);
        return;
      }

      // Hotbar keys 1-9
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 9 && num <= HOTBAR_BLOCKS.length) {
        handleSelectBlock(HOTBAR_BLOCKS[num - 1]);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setShiftHeld(false);
    };

    const onBlur = () => setShiftHeld(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [configOpen, craftingOpen, voiceOpen, handleCycleCamera, handleResetCamera, handleSelectBlock, handleSetMode, handleToggleBorders, handleToggleFlight, handleUndo, mode]);

  const modeSubtitle =
    mode === 'duplicate'
      ? t.subtitleClickDuplicate
      : mode === 'place'
        ? t.subtitleClickPlace
        : mode === 'break'
          ? t.subtitleClickBreak
          : mode === 'talk'
            ? t.subtitleClickTalk
            : mode === 'atomic_tnt'
              ? t.subtitleClickTnt
              : mode === 'water_missile'
                ? t.subtitleClickWaterMissile
                : mode === 'lava_missile'
                  ? t.subtitleClickLavaMissile
                  : mode === 'nuclear_missile'
                    ? t.subtitleClickNuclear
                    : mode === 'villager'
                    ? t.subtitleClickVillager
                    : mode === 'iron_golem'
                      ? t.subtitleClickGolem
                      : mode === 'gray_raider'
                        ? t.subtitleClickRaider
                        : mode === 'zombie'
                          ? t.subtitleClickZombie
                          : mode === 'skeleton'
                            ? t.subtitleClickSkeleton
                            : mode === 'creeper'
                              ? t.subtitleClickCreeper
                                : mode === 'spider'
                                  ? t.subtitleClickSpider
                                  : mode === 'enderman'
                                    ? t.subtitleClickEnderman
                                    : mode === 'herobrine'
                                      ? t.subtitleClickHerobrine
                                      : mode === 'sheep'
                                        ? t.subtitleClickSheep
                                        : mode === 'cow'
                                          ? t.subtitleClickCow
                                          : mode === 'pig'
                                            ? t.subtitleClickPig
                                            : mode === 'chicken'
                                              ? t.subtitleClickChicken
                                              : mode === 'wolf'
                                                ? t.subtitleClickWolf
                                                : mode === 'king'
                                                  ? t.subtitleClickKing
                                                  : mode === 'evil_tribe'
                                                    ? t.subtitleClickEvilTribe
                                                    : mode === 'flint_steel'
                                                      ? t.subtitleClickFlintSteel
                                                      : mode === 'eye_of_ender'
                                                        ? t.subtitleClickEyeOfEnder
                                                        : mode === 'nuclear_bomb' ||
                                                            mode === 'soldier_emerald' ||
                                                            mode === 'soldier_sapphire' ||
                                                            mode === 'aa_tower'
                                                          ? t.modes[mode].title
                                                          : t.subtitleClickAirplane;

  const worldContextSummary = `${t.presets[activePreset].name}, time ${timeInfo.phase} (${timeInfo.clockLabel}), massive map size ${config.worldHalfSize * 2 + 1}x${config.worldHalfSize * 2 + 1}, two independent villages/kingdoms with grand royal castles (Emerald Valley West ruled by wealthy King Aurelian: ${kingdomCounts.emeraldVillagers} villagers, ${kingdomCounts.emeraldGolems} golems; Sapphire Citadel East ruled by King Cassian: ${kingdomCounts.sapphireVillagers} villagers, ${kingdomCounts.sapphireGolems} golems), village relation: ${kingdomRelation}, ${entityCounts.raiders} gray raiders, ${entityCounts.zombies} zombies, ${entityCounts.skeletons} skeletons, ${entityCounts.creepers} creepers (green mobs that explode near living mobs/players but NOT zombies or skeletons), ${entityCounts.spiders} spiders, ${fireCount} active fires, ${totalBlocks} blocks.`;

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-[#161b17]"
      dir={language === 'fa' ? 'rtl' : 'ltr'}
    >
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={mountRef} className="w-full h-full cursor-crosshair" />

      {/* Subtle non-blocking Horror / Herobrine crimson screen-edge vignette (no backdrop-blur!) */}
      {(horrorState.enabled || horrorState.herobrineActive) && (
        <div
          className="fixed inset-0 z-[5] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(72,8,18,0.42) 82%, rgba(28,2,8,0.72) 100%)',
          }}
        />
      )}

      {/* Compact Herobrine / Horror Presence alert indicator */}
      {(horrorState.enabled || horrorState.herobrineActive) && !configOpen && !craftingOpen && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-10 pointer-events-none flex items-center gap-2 px-3 py-1 rounded bg-[#24060c]/95 border border-red-500/80 shadow-[0_6px_22px_rgba(127,29,29,0.55)]">
          {horrorState.herobrineActive ? (
            <Eye className="w-3.5 h-3.5 text-white shrink-0" />
          ) : (
            <Ghost className="w-3.5 h-3.5 text-red-300 shrink-0" />
          )}
          <span className="text-[11px] font-bold tracking-wider text-red-100 uppercase whitespace-nowrap">
            {horrorState.herobrineActive ? t.herobrineBanner : t.horrorBanner}
          </span>
        </div>
      )}

      {/* Player-Controlled Peace & War Diplomacy Bar between Emerald & Sapphire Kingdoms */}
      {!configOpen && !craftingOpen && (
        <KingdomDiplomacyBar
          relation={kingdomRelation}
          counts={kingdomCounts}
          worldYear={config.worldYear}
          countries={config.countries}
          warTelemetry={warTelemetry}
          showBorders={showBorders}
          language={language}
          t={t}
          onSetRelation={handleSetKingdomRelation}
          onToggleBorders={() => handleToggleBorders()}
          onSelectYear={handleSelectYear}
          onOpenSettings={() => {
            soundEngine.playClick(true);
            setOpenedFromShift(false);
            setConfigOpen(true);
          }}
          onRequestRestart={() => {
            soundEngine.playClick(true);
            setShowRestartConfirm(true);
          }}
        />
      )}

      {/* Formal Peace Agreement & Emergent Successor Village Banner */}
      {peaceTreatyBanner && !configOpen && !craftingOpen && (
        <div
          className="fixed top-24 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-lg bg-[#142018] border-2 border-amber-400 shadow-[0_14px_40px_rgba(0,0,0,0.65)] px-4 py-3 text-stone-100"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                  {t.treatyBanner.title}
                </div>
                <div className="text-xs font-semibold text-white">
                  {t.treatyBanner.victory(
                    peaceTreatyBanner.winner === 'emerald'
                      ? t.kingdoms.emeraldName
                      : t.kingdoms.sapphireName,
                    peaceTreatyBanner.territoryShare,
                    peaceTreatyBanner.newLevel,
                  )}
                </div>
                {peaceTreatyBanner.permanentlyDestroyed ? (
                  <div className="text-[11px] font-semibold text-rose-300">
                    {t.treatyBanner.destroyed(
                      peaceTreatyBanner.loser === 'emerald'
                        ? t.kingdoms.emeraldName
                        : t.kingdoms.sapphireName,
                    )}
                  </div>
                ) : (
                  (peaceTreatyBanner.newVillageNameEn || peaceTreatyBanner.newVillageNameFa) && (
                    <div className="text-[11px] text-emerald-200">
                      {t.treatyBanner.newVillage(
                        language === 'fa'
                          ? (peaceTreatyBanner.newVillageNameFa ?? '')
                          : (peaceTreatyBanner.newVillageNameEn ?? ''),
                      )}
                    </div>
                  )
                )}
                <div className="text-[11px] text-stone-300">
                  {t.treatyBanner.peaceSigned}
                </div>
                {peaceTreatyBanner.nuclearUnlocked && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-yellow-300 pt-0.5">
                    <Radiation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.treatyBanner.nuclearUnlocked}</span>
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPeaceTreatyBanner(null)}
              className="p-0.5 text-stone-400 hover:text-white cursor-pointer shrink-0"
              aria-label={t.treatyBanner.dismiss}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Eye of Ender Hidden Structure Tracker Pill */}
      {eyeTelemetry && !configOpen && !craftingOpen && (
        <div className="fixed top-[6.25rem] left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1 bg-[#0b2724] border border-teal-400/80 text-xs text-teal-100 shadow-[0_6px_18px_rgba(0,0,0,0.45)] max-w-[92vw]">
          <Compass className="w-3.5 h-3.5 text-teal-300 shrink-0" aria-hidden="true" />
          <span className="truncate font-semibold">
            {eyeTelemetry.discoveredCount >= eyeTelemetry.totalCount
              ? t.eyeFoundAll
              : `${language === 'fa' ? eyeTelemetry.targetNameFa : eyeTelemetry.targetNameEn} · ${language === 'fa' ? eyeTelemetry.directionFa : eyeTelemetry.directionEn} · ${formatNumber(eyeTelemetry.distanceBlocks, language)} blk (${eyeTelemetry.discoveredCount}/${eyeTelemetry.totalCount})`}
          </span>
          <button
            type="button"
            onClick={() => setEyeTelemetry(null)}
            className="text-teal-300 hover:text-white cursor-pointer"
            aria-label={t.closeLabel}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Inline Minecraft-styled Restart Game Confirmation Modal */}
      {showRestartConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowRestartConfirm(false);
          }}
        >
          <div className="w-full max-w-md bg-[#181c18] border-2 border-rose-500/80 shadow-[0_18px_48px_rgba(0,0,0,0.65)] p-5 text-stone-100 space-y-3">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-base">
              <RotateCcw className="w-5 h-5 shrink-0" />
              <span>{t.restartTitle}</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">{t.restartDesc}</p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRestartConfirm(false)}
                className="px-3.5 py-1.5 bg-[#101511] border border-stone-600 text-xs font-semibold text-stone-200 hover:text-white cursor-pointer"
              >
                {t.restartCancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmRestart}
                className="px-3.5 py-1.5 bg-rose-700 border border-rose-300 hover:bg-rose-600 text-xs font-bold text-white cursor-pointer"
              >
                {t.restartConfirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Country Size & Border Map Panel (toggleable via button or M key) */}
      <TerritoryBordersPanel
        open={showBorders && !configOpen && !craftingOpen}
        snapshot={bordersSnapshot}
        warTelemetry={warTelemetry}
        language={language}
        t={t}
        onClose={() => handleToggleBorders(false)}
      />

      {/* Minimal top title & unboxed metadata (keeps center viewport 100% open) */}
      <header className="fixed top-4 start-4 z-10 pointer-events-none select-none max-w-[60vw]">
        <h1
          className="text-xl sm:text-2xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
          style={{ fontFamily: language === 'fa' ? 'Vazirmatn, sans-serif' : 'var(--font-display)' }}
        >
          {t.appTitle}
        </h1>
        <p className="text-xs font-medium text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] mt-0.5 flex items-center gap-1.5 flex-wrap">
          <span>{flight.active ? t.flightTitle : modeSubtitle}</span>
          <span aria-hidden="true">·</span>
          <span>{t.subtitleRightClick}</span>
          <span aria-hidden="true">·</span>
          <span>{t.subtitleShiftConfig}</span>
        </p>
      </header>

      {/* Easy-to-find always-accessible Language Switcher + compact hover readout at top-end */}
      <div className="fixed top-4 end-4 z-20 flex flex-col items-end gap-2 pointer-events-none">
        <div
          className="pointer-events-auto flex items-center bg-[#161d17]/95 border border-stone-700/90 rounded p-0.5 shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
          role="group"
          aria-label={t.languageLabel}
        >
          <Globe className="w-3.5 h-3.5 text-stone-400 mx-1.5 shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={() => handleSwitchLanguage('en')}
            className={`px-2.5 py-1 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              language === 'en' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            {t.english}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLanguage('fa')}
            className={`px-2.5 py-1 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              language === 'fa' ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
            }`}
          >
            {t.persian}
          </button>
        </div>

        {/* Compact solid-dark Day / Night clock toggle */}
        <button
          type="button"
          onClick={() => handleSetTimeOfDay(timeInfo.phase === 'night' ? 'day' : 'night')}
          className="pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#161d17]/95 border border-stone-700/90 hover:border-amber-400/80 shadow-[0_6px_20px_rgba(0,0,0,0.35)] text-xs text-stone-100 transition-colors cursor-pointer whitespace-nowrap"
          title={t.toggleTimeTitle}
        >
          {timeInfo.phase === 'night' ? (
            <Moon className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
          ) : timeInfo.phase === 'sunset' || timeInfo.phase === 'dawn' ? (
            <Sunrise className="w-3.5 h-3.5 text-orange-300 shrink-0" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          )}
          <span className="font-mono tabular-nums ltr-nums font-semibold">{timeInfo.clockLabel}</span>
          <span className="text-stone-400" aria-hidden="true">·</span>
          <span className="font-medium text-stone-200">{t.timePhases[timeInfo.phase]}</span>
        </button>

        {hover && !dockCollapsed && !configOpen && !flight.active && (
          <div className="bg-[#161d17]/92 border border-stone-700/80 rounded px-3 py-2 text-xs text-stone-200 max-w-xs">
            <div className="flex items-center gap-2">
              <img
                src={icons[hover.blockId]}
                alt={t.blocks[hover.blockId]}
                className="w-5 h-5 pixelated shrink-0"
              />
              <span className="font-semibold text-white truncate">{t.blocks[hover.blockId]}</span>
              <span className="font-mono tabular-nums text-[11px] text-stone-400 ltr-nums">
                {hover.coord.x}, {hover.coord.y}, {hover.coord.z}
              </span>
            </div>
            {(mode === 'duplicate' || mode === 'place') && (
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-300 flex-wrap">
                {hover.blockedOut ? (
                  <span className="text-rose-400 font-medium">{t.noOpenSpace}</span>
                ) : (
                  <>
                    <span className="font-mono tabular-nums text-emerald-400">
                      +{formatNumber(hover.previewCount, language)} {t.blocks[hover.effectiveBlock]}
                    </span>
                    {hover.reroutedCount > 0 && (
                      <>
                        <span className="text-stone-600" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-amber-400">
                          {t.rerouted(hover.reroutedCount)}
                        </span>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Flight HUD when piloting the airplane */}
      {flight.active && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-30 bg-[#161d17]/95 border rounded-lg px-4 py-3 shadow-[0_14px_38px_rgba(0,0,0,0.5)] flex flex-col items-center gap-2 max-w-[95vw] ${
            flight.underFire ? 'border-rose-500' : 'border-indigo-400/70'
          }`}
        >
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <div className="flex items-center gap-1.5 text-indigo-300 font-semibold text-xs">
              <Plane className="w-4 h-4" />
              <span>{t.flightTitle}</span>
            </div>
            {flight.faction && (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                  flight.faction === 'emerald'
                    ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-200'
                    : 'bg-blue-950/90 border-blue-500/70 text-blue-200'
                }`}
              >
                {flight.faction === 'emerald' ? t.kingdoms.emeraldName : t.kingdoms.sapphireName}
              </span>
            )}
            <div className="text-xs font-mono tabular-nums text-stone-200 ltr-nums">
              {t.airDefense.hullLabel}:{' '}
              <span
                className={`font-semibold ${
                  (flight.hp ?? 100) <= 35 ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {formatNumber(Math.max(0, Math.round(flight.hp ?? 100)), language)}/
                {formatNumber(Math.round(flight.maxHp ?? 100), language)}
              </span>
            </div>
            {flight.underFire && (
              <span className="px-2 py-0.5 rounded bg-rose-700 border border-rose-300 text-white text-[11px] font-bold animate-pulse">
                {t.airDefense.underFire}
              </span>
            )}
            <div className="text-xs font-mono tabular-nums text-stone-200 ltr-nums">
              {t.flightSpeed}: <span className="text-white font-semibold">{formatNumber(Math.round(flight.speed), language)}</span>
            </div>
            <div className="text-xs font-mono tabular-nums text-stone-200 ltr-nums">
              {t.flightAltitude}: <span className="text-white font-semibold">{formatNumber(Math.round(flight.altitude), language)}</span>
            </div>
            <button
              type="button"
              onClick={() => handleDropBomb(false)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2b2012] border border-amber-500/80 hover:bg-[#3d2d18] text-xs font-medium text-amber-100 transition-colors cursor-pointer"
            >
              <Bomb className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.airDefense.dropBombBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDropBomb(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2f1116] border border-rose-500/80 hover:bg-[#461820] text-xs font-medium text-rose-100 transition-colors cursor-pointer"
            >
              <Radiation className="w-3.5 h-3.5 text-lime-300" />
              <span>{t.airDefense.dropNukeBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleLaunchWaterMissile}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0c2633] border border-cyan-500/70 hover:bg-[#113649] text-xs font-medium text-cyan-100 transition-colors cursor-pointer"
            >
              <Droplets className="w-3.5 h-3.5 text-cyan-300" />
              <span>{t.fireWaterMissile}</span>
            </button>
            <button
              type="button"
              onClick={handleLaunchLavaMissile}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2d170b] border border-orange-500/70 hover:bg-[#3f200f] text-xs font-medium text-orange-100 transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>{t.fireLavaMissile}</span>
            </button>
            <button
              type="button"
              onClick={() => handleToggleFlight(false)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-stone-200 hover:bg-white text-stone-950 text-xs font-semibold transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.flightExit}</span>
            </button>
          </div>
          <div className="text-[11px] text-stone-400 text-center">{t.flightControlsHint}</div>
        </div>
      )}

      {/* Quiet world stats readout bottom-end */}
      {!dockCollapsed && !flight.active && (
        <div className="fixed bottom-4 end-4 z-10 pointer-events-none hidden 2xl:block text-[11px] font-mono tabular-nums text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)] text-end">
          <div>
            {t.worldStats(
              formatNumber(totalBlocks, language),
              entityCounts.villagers,
              entityCounts.golems,
              entityCounts.raiders,
              entityCounts.zombies,
              entityCounts.skeletons,
              fireCount,
              entityCounts.creepers,
              entityCounts.spiders,
            )}
          </div>
          <div className="text-white/75">{t.controlsHint}</div>
        </div>
      )}

      {/* Localized feedback toast */}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-3.5 py-2 rounded text-xs font-medium border shadow-[0_8px_24px_rgba(0,0,0,0.4)] whitespace-nowrap max-w-[92vw] truncate ${
            toast.tone === 'warn'
              ? 'bg-[#311618] border-rose-500/70 text-rose-100'
              : toast.tone === 'amber'
                ? 'bg-[#2c210e] border-amber-400/70 text-amber-100'
                : 'bg-[#13291d] border-emerald-500/70 text-emerald-50'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* WebGL context lost fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#161b17] text-stone-200 p-6">
          <div className="max-w-sm text-center space-y-2">
            <h2 className="text-lg font-bold">{t.contextLostTitle}</h2>
            <p className="text-sm text-stone-400">{t.contextLostBody}</p>
          </div>
        </div>
      )}

      {/* Bilingual Villager & Castle Ruler Chat Modal */}
      <VillagerChatModal
        villager={activeVillager}
        defeated={villagerDefeated}
        language={language}
        t={t}
        worldContext={worldContextSummary}
        externalTranscript={liveTranscript}
        onChangeJob={handleChangeVillagerJob}
        onClose={() => setActiveVillager(null)}
      />

      {/* Special Auto-Opening Villager & King Voice Chat Communication Window */}
      <VoiceControlPanel
        open={voiceOpen}
        language={language}
        t={t}
        messages={broadcastMessages}
        villagerCount={entityCounts.villagers}
        autoListen={autoListen}
        onToggleAutoListen={() => setAutoListen((v) => !v)}
        onAutoOpen={() => setVoiceOpen(true)}
        onTranscriptUpdate={(text, isFinal) => {
          setLiveTranscript(isFinal ? '' : text);
        }}
        onExecuteCommand={handleExecuteVoiceCommand}
        onSwitchLanguage={handleSwitchLanguage}
        onListeningChange={setVoiceListening}
        onClose={() => setVoiceOpen(false)}
      />

      {/* Authentic Minecraft Survival HUD (Crosshair, 10 Hearts, 10 Hunger, XP bar & Respawn) */}
      <SurvivalHud
        player={player}
        language={language}
        t={t}
        hideOverlays={configOpen || craftingOpen || voiceOpen || flight.active || dockCollapsed}
        onRespawn={handleRespawn}
      />

      {/* Authentic Minecraft Beveled Crafting Bench & Inventory Modal */}
      <CraftingInventoryModal
        open={craftingOpen}
        language={language}
        t={t}
        icons={icons}
        inventory={inventory}
        heldTool={player.heldTool}
        onCraft={handleCraft}
        onEquipTool={handleEquipTool}
        onEatFood={handleEatFood}
        onSelectBlockFromInv={(blockId) => {
          handleSelectBlock(blockId);
          setCraftingOpen(false);
        }}
        onClose={() => setCraftingOpen(false)}
      />

      {/* Unified collapsible bottom Minecraft hotbar dock (hidden while flying) */}
      {!flight.active && (
        <HotbarDock
          language={language}
          t={t}
          config={config}
          mode={mode}
          activeSection={dockSection}
          cameraMode={player.cameraMode}
          icons={icons}
          collapsed={dockCollapsed}
          muted={muted}
          shiftHeld={shiftHeld}
          voiceOpen={voiceOpen}
          voiceListening={voiceListening}
          undoDepth={undoDepth}
          onToggleCollapsed={() => setDockCollapsed((v) => !v)}
          onSetSection={setDockSection}
          onSelectBlock={handleSelectBlock}
          onSetMode={handleSetMode}
          onLaunchRaid={handleLaunchRaid}
          onLaunchEvilWave={handleLaunchEvilWave}
          onLaunchNuclearPreset={handleLaunchNuclearPreset}
          onSetNuclearRadius={handleSetNuclearRadius}
          horrorEnabled={horrorState.enabled}
          herobrineActive={horrorState.herobrineActive}
          onToggleHorror={() => handleToggleHorror()}
          onSummonHerobrine={handleSummonHerobrine}
          onStrikeLightning={handleStrikeLightning}
          onCycleCamera={handleCycleCamera}
          onOpenCrafting={() => {
            soundEngine.playClick(true);
            setCraftingOpen(true);
          }}
          onOpenConfig={() => {
            soundEngine.playClick(true);
            setOpenedFromShift(false);
            setConfigOpen(true);
          }}
          onToggleVoice={() => {
            soundEngine.playClick(true);
            setVoiceOpen((v) => !v);
          }}
          onUndo={handleUndo}
          onResetCamera={handleResetCamera}
          onToggleMute={handleToggleMute}
          dimension={dimension}
          onSetDimension={handleSetDimension}
          onThrowEye={handleThrowEye}
          onDeployJet={handleDeployJet}
          onPilotBomber={handlePilotBomber}
        />
      )}

      {/* Shift + Activate Block Duplicator & World Settings Menu */}
      <ConfigModal
        open={configOpen}
        language={language}
        t={t}
        config={config}
        icons={icons}
        activePreset={activePreset}
        openedFromShift={openedFromShift}
        hasSnapshot={Boolean(prevSnapshot)}
        timeInfo={timeInfo}
        fireCount={fireCount}
        onChange={handleConfigChange}
        onSwitchLanguage={handleSwitchLanguage}
        onClose={() => setConfigOpen(false)}
        onLoadPreset={handleLoadPreset}
        onClearPlaced={handleClearPlaced}
        onSpawnVillager={handleSpawnVillager}
        onSpawnVillagerJob={handleSpawnVillagerJob}
        onSpawnGolem={handleSpawnGolem}
        onSpawnRaider={handleSpawnRaider}
        onSpawnZombie={handleSpawnZombie}
        onSpawnSkeleton={handleSpawnSkeleton}
        onSpawnCreeper={handleSpawnCreeper}
        onSpawnSpider={handleSpawnSpider}
        onSpawnSheep={handleSpawnSheep}
        onSpawnCow={handleSpawnCow}
        onSpawnPig={handleSpawnPig}
        onSpawnChicken={handleSpawnChicken}
        onSpawnWolf={handleSpawnWolf}
        onSpawnEnderman={handleSpawnEnderman}
        onSummonHerobrine={handleSummonHerobrine}
        onStrikeLightning={handleStrikeLightning}
        horrorEnabled={horrorState.enabled}
        herobrineActive={horrorState.herobrineActive}
        onToggleHorror={() => handleToggleHorror()}
        onSpawnKing={handleSpawnKing}
        onTalkKing={handleTalkKing}
        onSelectFlintSteel={() => handleSetMode('flint_steel')}
        onExtinguishFires={handleExtinguishFires}
        onSetTimeOfDay={handleSetTimeOfDay}
        onToggleTimeCycle={handleToggleTimeCycle}
        onLaunchRaid={handleLaunchRaid}
        onSpawnEvilTribe={handleSpawnEvilTribe}
        onLaunchEvilWave={handleLaunchEvilWave}
        onTalkVillager={handleTalkVillager}
        onFlyAirplane={() => handleToggleFlight(true)}
        onLaunchWaterMissile={handleLaunchWaterMissile}
        onLaunchLavaMissile={handleLaunchLavaMissile}
        onLaunchNuclearPreset={handleLaunchNuclearPreset}
        onSelectNuclearMode={() => handleSetMode('nuclear_missile')}
        onDropAtomicTnt={handleDropAtomicTnt}
        onClearEntities={handleClearEntities}
        onSaveSnapshot={handleSaveSnapshot}
        onRestoreSnapshot={handleRestoreSnapshot}
        onReduceBlocks={handleReduceBlocks}
        kingdomRelation={kingdomRelation}
        kingdomCounts={kingdomCounts}
        showBorders={showBorders}
        onToggleBorders={() => handleToggleBorders()}
        onSetKingdomRelation={handleSetKingdomRelation}
        onSpawnKingdomEntity={handleSpawnKingdomEntity}
        onDeployJet={handleDeployJet}
        onClaimVictory={handleClaimVictory}
        dimension={dimension}
        onSetDimension={handleSetDimension}
        onRequestRestart={() => setShowRestartConfirm(true)}
      />
    </div>
  );
}
