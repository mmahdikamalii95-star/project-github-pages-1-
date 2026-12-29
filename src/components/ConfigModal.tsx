import { useEffect, useState } from 'react';
import {
  Bomb,
  Bug,
  Cat,
  Crosshair,
  Crown,
  Droplets,
  Eye,
  Fish,
  Flame,
  Ghost,
  Globe,
  Hammer,
  HardHat,
  Lock,
  Map as MapIcon,
  MessageCircle,
  Minimize2,
  Moon,
  Pause,
  PawPrint,
  Plane,
  Play,
  Radiation,
  RotateCcw,
  Save,
  Shield,
  Skull,
  Sparkles,
  Sprout,
  Sun,
  Sunrise,
  Swords,
  Trash2,
  User,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import {
  AMOUNT_PRESETS,
  BLOCK_CATALOG,
  BlockId,
  CityHeightId,
  CityStyleId,
  CountryDesignConfig,
  DIRECTION_OPTIONS,
  DayNightTelemetry,
  DimensionId,
  DuplicatorConfig,
  HARD_MAX_BLOCKS,
  KingdomCounts,
  KingdomId,
  KingdomRelation,
  NuclearTargetPreset,
  PATTERN_OPTIONS,
  VILLAGER_JOBS,
  VillagerJobId,
  WORLD_MAX_SCALE_BLOCKS,
  WORLD_PRESET_OPTIONS,
  WORLD_SCALE_PRESETS,
  WORLD_SIZE_OPTIONS,
  WORLD_YEAR_MAX,
  WORLD_YEAR_MIN,
  WorldPresetId,
  YEAR_PRESETS,
  clampConfig,
  formatCompactBlocks,
  getEraForYear,
  isNuclearUnlocked,
} from '../types/duplicator';
import { PatternIcon } from './PatternIcon';

const JOB_SPAWN_ICONS: Record<VillagerJobId, typeof Sprout> = {
  farmer: Sprout,
  blacksmith: Hammer,
  butcher: Utensils,
  fisherman: Fish,
  builder: HardHat,
};

interface ConfigModalProps {
  open: boolean;
  language: Language;
  t: Translations;
  config: DuplicatorConfig;
  icons: Record<BlockId, string>;
  activePreset: WorldPresetId;
  openedFromShift: boolean;
  hasSnapshot: boolean;
  timeInfo: DayNightTelemetry;
  fireCount: number;
  onChange: (next: DuplicatorConfig) => void;
  onSwitchLanguage: (lang: Language) => void;
  onClose: () => void;
  onLoadPreset: (preset: WorldPresetId) => void;
  onClearPlaced: () => void;
  onSpawnVillager: () => void;
  onSpawnVillagerJob: (job: VillagerJobId) => void;
  onSpawnGolem: () => void;
  onSpawnRaider: () => void;
  onSpawnZombie: () => void;
  onSpawnSkeleton: () => void;
  onSpawnCreeper: () => void;
  onSpawnSpider: () => void;
  onSpawnSheep: () => void;
  onSpawnCow: () => void;
  onSpawnPig: () => void;
  onSpawnChicken: () => void;
  onSpawnWolf: () => void;
  onSpawnEnderman: () => void;
  onSummonHerobrine: () => void;
  onStrikeLightning: () => void;
  horrorEnabled: boolean;
  herobrineActive: boolean;
  onToggleHorror: () => void;
  onSpawnKing: () => void;
  onTalkKing: () => void;
  onSelectFlintSteel: () => void;
  onExtinguishFires: () => void;
  onSetTimeOfDay: (preset: 'day' | 'sunset' | 'night') => void;
  onToggleTimeCycle: () => void;
  onLaunchRaid: () => void;
  onSpawnEvilTribe: () => void;
  onLaunchEvilWave: () => void;
  onTalkVillager: () => void;
  onFlyAirplane: () => void;
  onLaunchWaterMissile: () => void;
  onLaunchLavaMissile: () => void;
  onLaunchNuclearPreset: (preset: NuclearTargetPreset) => void;
  onSelectNuclearMode: () => void;
  onDropAtomicTnt: () => void;
  onClearEntities: () => void;
  onSaveSnapshot: () => void;
  onRestoreSnapshot: () => void;
  onReduceBlocks: () => void;
  kingdomRelation: KingdomRelation;
  kingdomCounts: KingdomCounts;
  showBorders: boolean;
  onToggleBorders: () => void;
  onSetKingdomRelation: (relation: KingdomRelation) => void;
  onSpawnKingdomEntity: (kingdom: KingdomId, kind: 'villager' | 'iron_golem' | 'soldier') => void;
  onDeployJet: (kingdom: KingdomId, useNuclear?: boolean) => void;
  onClaimVictory: (winner: KingdomId) => void;
  dimension: DimensionId;
  onSetDimension: (dimension: DimensionId) => void;
  onRequestRestart: () => void;
}

export function ConfigModal({
  open,
  language,
  t,
  config,
  icons,
  activePreset,
  openedFromShift,
  hasSnapshot,
  timeInfo,
  fireCount,
  onChange,
  onSwitchLanguage,
  onClose,
  onLoadPreset,
  onClearPlaced,
  onSpawnVillager,
  onSpawnVillagerJob,
  onSpawnGolem,
  onSpawnRaider,
  onSpawnZombie,
  onSpawnSkeleton,
  onSpawnCreeper,
  onSpawnSpider,
  onSpawnSheep,
  onSpawnCow,
  onSpawnPig,
  onSpawnChicken,
  onSpawnWolf,
  onSpawnEnderman,
  onSummonHerobrine,
  onStrikeLightning,
  horrorEnabled,
  herobrineActive,
  onToggleHorror,
  onSpawnKing,
  onTalkKing,
  onSelectFlintSteel,
  onExtinguishFires,
  onSetTimeOfDay,
  onToggleTimeCycle,
  onLaunchRaid,
  onSpawnEvilTribe,
  onLaunchEvilWave,
  onTalkVillager,
  onFlyAirplane,
  onLaunchWaterMissile,
  onLaunchLavaMissile,
  onLaunchNuclearPreset,
  onSelectNuclearMode,
  onDropAtomicTnt,
  onClearEntities,
  onSaveSnapshot,
  onRestoreSnapshot,
  onReduceBlocks,
  kingdomRelation,
  kingdomCounts,
  showBorders,
  onToggleBorders,
  onSetKingdomRelation,
  onSpawnKingdomEntity,
  onDeployJet,
  onClaimVictory,
  dimension,
  onSetDimension,
  onRequestRestart,
}: ConfigModalProps) {
  const [countInput, setCountInput] = useState(String(config.count));
  const [maxInput, setMaxInput] = useState(String(config.maxLimit));

  useEffect(() => {
    setCountInput(String(config.count));
  }, [config.count]);

  useEffect(() => {
    setMaxInput(String(config.maxLimit));
  }, [config.maxLimit]);

  if (!open) return null;

  const update = (patch: Partial<DuplicatorConfig>) => {
    onChange(clampConfig({ ...config, ...patch }));
  };

  const updateCountry = (kid: KingdomId, patch: Partial<CountryDesignConfig>) => {
    update({
      countries: {
        ...config.countries,
        [kid]: {
          ...config.countries[kid],
          ...patch,
        },
      },
    });
  };

  const currentEra = getEraForYear(config.worldYear);
  const nuclearUnlocked = isNuclearUnlocked(config);
  const [nuclearTarget, setNuclearTarget] = useState<NuclearTargetPreset>('center');

  const handleCountInputChange = (val: string) => {
    setCountInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      update({ count: Math.min(parsed, config.maxLimit, HARD_MAX_BLOCKS) });
    }
  };

  const handleCountBlur = () => {
    const parsed = parseInt(countInput, 10);
    const clamped = Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(parsed, config.maxLimit, HARD_MAX_BLOCKS));
    setCountInput(String(clamped));
    update({ count: clamped });
  };

  const handleMaxInputChange = (val: string) => {
    setMaxInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      const clampedMax = Math.min(parsed, HARD_MAX_BLOCKS);
      update({ maxLimit: clampedMax, count: Math.min(config.count, clampedMax) });
    }
  };

  const handleMaxBlur = () => {
    const parsed = parseInt(maxInput, 10);
    const clamped = Number.isNaN(parsed) ? HARD_MAX_BLOCKS : Math.max(1, Math.min(parsed, HARD_MAX_BLOCKS));
    setMaxInput(String(clamped));
    update({ maxLimit: clamped, count: Math.min(config.count, clamped) });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="duplicator-config-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#161c17] border border-stone-600/90 rounded-lg shadow-[0_24px_64px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden">
        {/* Header with prominent language selector */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-stone-800">
          <div>
            <h2
              id="duplicator-config-title"
              className="text-lg font-bold text-stone-100"
              style={{ fontFamily: language === 'fa' ? 'Vazirmatn, sans-serif' : 'var(--font-display)' }}
            >
              {t.configTitle}
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              {openedFromShift ? t.configSubtitleShift : t.configSubtitleNormal}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-[#101511] border border-stone-800 rounded p-0.5">
              <Globe className="w-3.5 h-3.5 text-stone-400 ms-1.5 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onSwitchLanguage('en')}
                className={`px-2 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-white'
                }`}
              >
                {t.english}
              </button>
              <button
                type="button"
                onClick={() => onSwitchLanguage('fa')}
                className={`px-2 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'fa' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-white'
                }`}
              >
                {t.persian}
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
              aria-label={t.closeLabel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto mc-scroll p-5 space-y-6">
          {/* Section 1: Block Type (includes 7 stone types, water & lava) */}
          <section>
            <div className="flex items-center justify-between gap-4 mb-2.5 flex-wrap">
              <h3 className="text-sm font-semibold text-stone-200">{t.blockTypeSection}</h3>
              <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.matchTargetBlock}
                  onChange={(e) => update({ matchTargetBlock: e.target.checked })}
                  className="accent-emerald-500 w-3.5 h-3.5 rounded cursor-pointer"
                />
                <span>{t.matchClickedBlock}</span>
              </label>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
              {BLOCK_CATALOG.map((b) => {
                const active = config.selectedBlock === b.id;
                const label = t.blocks[b.id];
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => update({ selectedBlock: b.id })}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#223326] border-emerald-400 text-white'
                        : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                    title={label}
                  >
                    <img src={icons[b.id]} alt={label} className="w-7 h-7 pixelated" />
                    <span className="text-[10px] leading-tight truncate w-full text-center">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Dedicated Bombs & Explosives Armory */}
          <section className="space-y-2.5 bg-[#1b1411] border border-amber-800/60 rounded-lg p-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Bomb className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-sm font-semibold text-amber-100">{t.bombsSectionTitle}</h3>
              </div>
              <span className="text-[11px] text-amber-300/80">{t.bombsSectionSub}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onDropAtomicTnt();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2d1812] border border-amber-500/80 hover:bg-[#3d2118] text-xs font-semibold text-amber-100 transition-colors cursor-pointer"
              >
                <Bomb className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.dropAtomicTnt}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLaunchWaterMissile();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#0c2633] border border-cyan-500/70 hover:bg-[#113649] text-xs font-medium text-cyan-100 transition-colors cursor-pointer"
              >
                <Droplets className="w-3.5 h-3.5 text-cyan-300" />
                <span>{t.launchWaterMissile}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLaunchLavaMissile();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2d170b] border border-orange-500/70 hover:bg-[#3f200f] text-xs font-medium text-orange-100 transition-colors cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>{t.launchLavaMissile}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnCreeper();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#142a15] border border-green-500/80 hover:bg-[#1c3d1e] text-xs font-medium text-green-100 transition-colors cursor-pointer"
              >
                <Bomb className="w-3.5 h-3.5 text-green-400" />
                <span>{t.spawnCreeper}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnRaider();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#1f2024] border border-zinc-500 hover:border-red-400 text-xs font-medium text-zinc-100 transition-colors cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 text-red-400" />
                <span>{t.spawnRaider}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLaunchRaid();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2d1416] border border-red-500/80 hover:bg-[#3f1c1f] text-xs font-semibold text-red-100 transition-colors cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 text-red-400" />
                <span>{t.launchRaid}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLaunchEvilWave();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#420f12] border border-red-400 hover:bg-[#5c151a] text-xs font-semibold text-red-100 transition-colors cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>{t.evilTribeWave}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectFlintSteel();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2c2110] border border-amber-500/80 hover:bg-[#3b2c15] text-xs font-medium text-amber-100 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.flintSteelAction}</span>
              </button>
              {fireCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onExtinguishFires();
                    onClose();
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded bg-[#0c2633] border border-cyan-500/70 hover:bg-[#113649] text-xs font-medium text-cyan-100 transition-colors cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5 text-cyan-300" />
                  <span>
                    {t.extinguishFires} ({formatNumber(fireCount, language)})
                  </span>
                </button>
              )}
            </div>

            {/* Advanced Weapons — Unlockable Nuclear Missile (10–20 block radius) */}
            <div className="mt-3 pt-3 border-t border-amber-800/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {nuclearUnlocked ? (
                    <Radiation className="w-4 h-4 text-amber-300 shrink-0" />
                  ) : (
                    <Lock className="w-4 h-4 text-stone-400 shrink-0" />
                  )}
                  <h4 className="text-xs font-bold text-amber-100 uppercase tracking-wide">
                    {t.nuclear.title}
                  </h4>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold border ${
                    nuclearUnlocked
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-stone-900 border-stone-700 text-stone-400'
                  }`}
                >
                  {nuclearUnlocked ? t.nuclear.unlockedBadge : t.nuclear.lockedHint}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <label className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px] text-stone-300">
                    <span>{t.nuclear.radiusLabel}</span>
                    <span className="font-mono font-bold text-amber-300 ltr-nums">
                      {formatNumber(config.nuclearBlastRadius, language)} blk
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={20}
                    step={1}
                    value={config.nuclearBlastRadius}
                    onChange={(e) => update({ nuclearBlastRadius: Number(e.target.value) })}
                    className="mc-slider w-full"
                    aria-label={t.nuclear.radiusLabel}
                  />
                </label>

                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-stone-300">{t.nuclear.targetLabel}</span>
                  <div className="flex flex-wrap gap-1">
                    {(['emerald', 'sapphire', 'evil_tribe', 'center'] as const).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setNuclearTarget(preset)}
                        className={`px-2 py-1 text-[10px] font-semibold border cursor-pointer ${
                          nuclearTarget === preset
                            ? 'bg-amber-500 border-amber-200 text-stone-950'
                            : 'bg-[#120e0c] border-stone-700 text-stone-300 hover:border-amber-400'
                        }`}
                      >
                        {t.nuclear.targets[preset]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!nuclearUnlocked}
                  onClick={() => {
                    onLaunchNuclearPreset(nuclearTarget);
                    onClose();
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded bg-yellow-500 border border-red-500 hover:bg-yellow-400 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-stone-950 transition-colors cursor-pointer"
                >
                  <Radiation className="w-3.5 h-3.5" />
                  <span>{t.nuclear.launchBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={!nuclearUnlocked}
                  onClick={() => {
                    onSelectNuclearMode();
                    onClose();
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded bg-[#2a220c] border border-amber-400/80 hover:bg-[#3a2f10] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-amber-100 transition-colors cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{t.nuclear.pickTargetBtn}</span>
                </button>
              </div>
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Historical Year & Future Progression */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-sm font-semibold text-stone-100">{t.eraSectionTitle}</h3>
                <p className="text-xs text-stone-400 mt-0.5">{t.eraSectionSub}</p>
              </div>
              <span className="px-2.5 py-1 rounded bg-amber-900/50 border border-amber-500/70 text-xs font-bold text-amber-200 font-mono ltr-nums">
                {config.worldYear} · {t.eras[currentEra]}
              </span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <input
                type="number"
                min={WORLD_YEAR_MIN}
                max={WORLD_YEAR_MAX}
                value={config.worldYear}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) update({ worldYear: val });
                }}
                className="w-24 px-2.5 py-1.5 rounded bg-[#0f1410] border border-stone-700 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400 ltr-nums"
              />
              <input
                type="range"
                min={WORLD_YEAR_MIN}
                max={WORLD_YEAR_MAX}
                value={config.worldYear}
                onChange={(e) => update({ worldYear: Number(e.target.value) })}
                className="mc-slider flex-1 min-w-[160px]"
                aria-label={t.eraYearLabel}
              />
              <div className="flex items-center gap-1.5">
                {YEAR_PRESETS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => update({ worldYear: yr })}
                    className={`px-2.5 py-1.5 rounded text-xs font-mono tabular-nums border transition-colors cursor-pointer ltr-nums ${
                      config.worldYear === yr
                        ? 'bg-amber-600 border-amber-400 text-white font-bold'
                        : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-amber-400'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.autoAdvanceYear}
                onChange={(e) => update({ autoAdvanceYear: e.target.checked })}
                className="accent-amber-500 w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>{t.autoAdvanceYearLabel}</span>
            </label>
          </section>

          <hr className="border-stone-800" />

          {/* Section 2: Custom Amount & Max Limit */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="custom-block-count" className="text-sm font-semibold text-stone-200">
                  {t.blocksToGenerate}
                </label>
                <span className="text-xs font-mono tabular-nums text-emerald-400 ltr-nums">
                  {formatNumber(config.count, language)} / {formatNumber(config.maxLimit, language)}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2.5">
                <input
                  id="custom-block-count"
                  type="number"
                  min={1}
                  max={config.maxLimit}
                  value={countInput}
                  onChange={(e) => handleCountInputChange(e.target.value)}
                  onBlur={handleCountBlur}
                  className="w-24 px-2.5 py-1.5 rounded bg-[#0f1410] border border-stone-700 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-emerald-400 ltr-nums"
                />
                <input
                  type="range"
                  min={1}
                  max={config.maxLimit}
                  value={config.count}
                  onChange={(e) => update({ count: Number(e.target.value) })}
                  className="mc-slider flex-1"
                  aria-label={t.blocksToGenerateAria}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AMOUNT_PRESETS.map((amt) => {
                  const disabled = amt > config.maxLimit;
                  const active = config.count === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      disabled={disabled}
                      onClick={() => update({ count: amt })}
                      className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums border transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {formatNumber(amt, language)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="max-block-limit" className="text-sm font-semibold text-stone-200">
                  {t.maxLimitLabel}
                </label>
                <span className="text-xs font-mono tabular-nums text-stone-400">
                  {t.maxLimitCap(formatNumber(HARD_MAX_BLOCKS, language))}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <input
                  id="max-block-limit"
                  type="number"
                  min={1}
                  max={HARD_MAX_BLOCKS}
                  value={maxInput}
                  onChange={(e) => handleMaxInputChange(e.target.value)}
                  onBlur={handleMaxBlur}
                  className="w-24 px-2.5 py-1.5 rounded bg-[#0f1410] border border-stone-700 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-emerald-400 ltr-nums"
                />
                <input
                  type="range"
                  min={1}
                  max={HARD_MAX_BLOCKS}
                  value={config.maxLimit}
                  onChange={(e) => {
                    const nextMax = Number(e.target.value);
                    update({ maxLimit: nextMax, count: Math.min(config.count, nextMax) });
                  }}
                  className="mc-slider flex-1"
                  aria-label={t.maxLimitAria}
                />
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">{t.maxLimitHelp}</p>
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 3: Placement Pattern */}
          <section>
            <h3 className="text-sm font-semibold text-stone-200 mb-2.5">{t.patternSection}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PATTERN_OPTIONS.map((p) => {
                const active = config.pattern === p.id;
                const copy = t.patterns[p.id];
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => update({ pattern: p.id })}
                    className={`flex items-start gap-2.5 p-2.5 rounded border text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1d2e21] border-emerald-400'
                        : 'bg-[#101511] border-stone-800 hover:border-stone-600'
                    }`}
                  >
                    <PatternIcon pattern={p.id} active={active} />
                    <div className="min-w-0">
                      <div className={`text-xs font-semibold truncate ${active ? 'text-white' : 'text-stone-200'}`}>
                        {copy.name}
                      </div>
                      <div className="text-[11px] text-stone-400 leading-snug mt-0.5 line-clamp-2">
                        {copy.summary}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 4: Direction, Overflow & Speed */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-stone-200 mb-2">{t.directionSection}</h3>
              <div className="flex flex-wrap gap-1.5">
                {DIRECTION_OPTIONS.map((d) => {
                  const active = config.direction === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => update({ direction: d.id })}
                      className={`px-2.5 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {t.directions[d.id]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.autoOverflow}
                  onChange={(e) => update({ autoOverflow: e.target.checked })}
                  className="accent-emerald-500 w-4 h-4 mt-0.5 rounded cursor-pointer"
                />
                <span>
                  <span className="block text-sm font-semibold text-stone-200">{t.overflowTitle}</span>
                  <span className="block text-xs text-stone-400">{t.overflowDesc}</span>
                </span>
              </label>

              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs font-medium text-stone-300">{t.placementSpeed}</span>
                <div className="flex items-center bg-[#101511] p-0.5 rounded border border-stone-800">
                  <button
                    type="button"
                    onClick={() => update({ animationSpeed: 'wave' })}
                    className={`px-3 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                      config.animationSpeed === 'wave'
                        ? 'bg-emerald-600 text-white'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {t.speedWave}
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ animationSpeed: 'instant' })}
                    className={`px-3 py-1 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                      config.animationSpeed === 'instant'
                        ? 'bg-emerald-600 text-white'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {t.speedInstant}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 5: World & Gameplay Settings (Size, Density, Houses, Save/Restore) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-stone-200">{t.worldSettingsSection}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSaveSnapshot}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#101511] border border-stone-700 hover:border-emerald-400 text-xs font-medium text-stone-200 transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.saveSnapshotBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={!hasSnapshot}
                  onClick={onRestoreSnapshot}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#101511] border border-stone-700 hover:border-sky-400 text-xs font-medium text-stone-200 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t.restoreSnapshotBtn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* World Size selector */}
              <div>
                <div className="text-xs font-medium text-stone-300 mb-2">{t.worldSizeLabel}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WORLD_SIZE_OPTIONS.map((opt) => {
                    const active = config.worldHalfSize === opt.halfSize;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update({ worldHalfSize: opt.halfSize })}
                        className={`px-2 py-1.5 rounded text-xs font-mono tabular-nums border transition-colors cursor-pointer ltr-nums ${
                          active
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-stone-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Block Density + Reduce Blocks button */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-stone-300">{t.blockDensityLabel}</span>
                  <span className="text-xs font-mono tabular-nums text-emerald-400 ltr-nums">
                    {formatNumber(config.blockDensity, language)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={config.blockDensity}
                  onChange={(e) => update({ blockDensity: Number(e.target.value) })}
                  className="mc-slider w-full mb-2.5"
                />
                <button
                  type="button"
                  onClick={onReduceBlocks}
                  disabled={config.blockDensity <= 15}
                  className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded bg-[#101511] border border-stone-700 hover:border-amber-400 text-xs font-medium text-amber-200 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>{t.reduceBlocksBtn}</span>
                </button>
              </div>

              {/* Village Houses stepper */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-stone-300">{t.villageHousesLabel}</span>
                  <span className="text-xs font-mono tabular-nums text-emerald-400">
                    {formatNumber(config.villageHouses, language)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[0, 2, 4, 6, 8].map((cnt) => {
                    const active = config.villageHouses === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => update({ villageHouses: cnt })}
                        className={`flex-1 py-1.5 rounded text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-stone-600'
                        }`}
                      >
                        {formatNumber(cnt, language)}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-stone-400 leading-snug mt-2">{t.worldSettingsHelp}</p>
              </div>
            </div>
            {/* World Scale up to 80 Billion Blocks, Dimension Selector & Restart Game */}
            <div className="pt-3 border-t border-stone-800/80 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-xs font-semibold text-stone-200">{t.worldScaleLabel}</div>
                  <div className="text-[11px] text-stone-400">{t.worldScaleSub}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#101511] border border-amber-500/70 text-xs font-mono text-amber-200 ltr-nums">
                  {formatCompactBlocks(config.worldScaleBlocks)} blk
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  min={100}
                  max={WORLD_MAX_SCALE_BLOCKS}
                  value={config.worldScaleBlocks}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) update({ worldScaleBlocks: parsed });
                  }}
                  className="w-40 px-2.5 py-1.5 rounded bg-[#0f1410] border border-stone-700 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-amber-400 ltr-nums"
                  aria-label={t.worldScaleLabel}
                />
                {WORLD_SCALE_PRESETS.map((preset) => {
                  const active = config.worldScaleBlocks === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => update({ worldScaleBlocks: preset.value })}
                      className={`px-2.5 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ltr-nums ${
                        active
                          ? 'bg-amber-600 border-amber-300 text-white font-bold'
                          : 'bg-[#101511] border-stone-800 text-stone-300 hover:border-amber-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-stone-300">{t.dimensionLabel}:</span>
                  {(['overworld', 'nether', 'end'] as const).map((dim) => {
                    const active = dimension === dim;
                    return (
                      <button
                        key={dim}
                        type="button"
                        onClick={() => onSetDimension(dim)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? dim === 'nether'
                              ? 'bg-red-700 border-red-400 text-white'
                              : dim === 'end'
                                ? 'bg-purple-700 border-fuchsia-400 text-white'
                                : 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-[#101511] border-stone-700 text-stone-300 hover:border-stone-500'
                        }`}
                      >
                        {t.dimensions[dim]}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestRestart();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-900/70 border border-rose-500/80 hover:bg-rose-800 text-xs font-semibold text-rose-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.restartBtn}</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] text-stone-400">{t.snapshotSavedHint}</p>
          </section>

          <hr className="border-stone-800" />

          {/* Two Independent Kingdoms & Diplomacy */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-sm font-semibold text-white">{t.kingdoms.sectionTitle}</h3>
                <p className="text-xs text-stone-400 mt-0.5">{t.kingdoms.sectionSub}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetKingdomRelation('peace')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                    kingdomRelation === 'peace'
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-emerald-400'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.kingdoms.peaceBtn}</span>
                </button>
                {(() => {
                  const anyDestroyed = Boolean(config.countries.emerald.annexed || config.countries.sapphire.annexed);
                  return (
                    <button
                      type="button"
                      disabled={anyDestroyed}
                      title={anyDestroyed ? t.cannotWarEliminatedToast : undefined}
                      onClick={() => onSetKingdomRelation('war')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                        anyDestroyed
                          ? 'bg-[#1a1818] border-stone-800 text-stone-500 cursor-not-allowed opacity-60'
                          : kingdomRelation === 'war'
                            ? 'bg-rose-700 border-rose-400 text-white cursor-pointer'
                            : 'bg-[#2a1518] border-stone-700 text-rose-200 hover:border-rose-400 cursor-pointer'
                      }`}
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>{t.kingdoms.warBtn}</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => {
                    onToggleBorders();
                    onClose();
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                    showBorders
                      ? 'bg-amber-600 border-amber-300 text-white'
                      : 'bg-[#101511] border-stone-700 text-amber-200 hover:border-amber-400'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>{showBorders ? t.bordersHideBtn : t.bordersBtn}</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['emerald', 'sapphire'] as const).map((kid) => {
                const isEm = kid === 'emerald';
                const cfg = config.countries[kid];
                const vCount = isEm ? kingdomCounts.emeraldVillagers : kingdomCounts.sapphireVillagers;
                const gCount = isEm ? kingdomCounts.emeraldGolems : kingdomCounts.sapphireGolems;
                const sCount = isEm ? kingdomCounts.emeraldSoldiers : kingdomCounts.sapphireSoldiers;
                const tCount = isEm ? kingdomCounts.emeraldTanks : kingdomCounts.sapphireTanks;
                const aaCount = isEm
                  ? (kingdomCounts.emeraldAaTowers ?? 0)
                  : (kingdomCounts.sapphireAaTowers ?? 0);
                const isDestroyed = Boolean(cfg.annexed);
                const otherDestroyed = Boolean(config.countries[isEm ? 'sapphire' : 'emerald'].annexed);
                const kName = isEm ? t.kingdoms.emeraldName : t.kingdoms.sapphireName;
                return (
                  <div
                    key={kid}
                    className={`border rounded p-3 flex flex-col gap-2.5 ${
                      isDestroyed
                        ? 'bg-[#1a1012] border-rose-700/70'
                        : isEm
                          ? 'bg-[#101511] border-emerald-700/60'
                          : 'bg-[#101511] border-blue-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-3 h-3 border shrink-0 ${
                            isDestroyed
                              ? 'bg-stone-800 border-rose-500'
                              : isEm
                                ? 'bg-emerald-500 border-emerald-200'
                                : 'bg-blue-500 border-blue-200'
                          }`}
                        />
                        <span className={`text-xs font-semibold truncate ${isDestroyed ? 'text-rose-400 line-through' : isEm ? 'text-emerald-200' : 'text-blue-200'}`}>
                          {kName}
                        </span>
                      </div>
                      {isDestroyed ? (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-950 border border-rose-600 text-rose-200 rounded shrink-0">
                          {t.countryDestroyed}
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono tabular-nums text-stone-300 ltr-nums shrink-0">
                          {formatNumber(vCount, language)}{t.kingdoms.villagersShort} · {formatNumber(gCount, language)}{t.kingdoms.golemsShort} · {formatNumber(sCount, language)}{t.kingdoms.soldiersShort} · {formatNumber(tCount, language)}{t.kingdoms.tanksShort} · {formatNumber(aaCount, language)}{t.airDefense.aaShort}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-300 font-mono ltr-nums">
                      <span>{t.countryTerritory}: {formatNumber(isDestroyed ? 0 : cfg.territoryShare, language)}%</span>
                      <span>{t.countryWins}: {formatNumber(isDestroyed ? 0 : cfg.wins, language)}</span>
                      {isDestroyed && <span className="text-rose-400 font-sans font-semibold">{t.countryDestroyed}</span>}
                    </div>

                    {isDestroyed ? (
                      <div className="bg-[#120b0d] border border-rose-900/70 rounded p-2.5 text-[11px] text-rose-300/90 leading-relaxed">
                        {t.treatyBanner.destroyed(kName)}
                      </div>
                    ) : (
                      <>
                        {/* Development Level (1-5) */}
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1">
                            <span>{t.countryLevelLabel}</span>
                            <span className="font-mono text-amber-300 ltr-nums">Lv.{cfg.level}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((lv) => (
                              <button
                                key={lv}
                                type="button"
                                onClick={() => updateCountry(kid, { level: lv })}
                                className={`flex-1 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                                  cfg.level === lv
                                    ? isEm
                                      ? 'bg-emerald-600 border-emerald-400 text-white'
                                      : 'bg-blue-600 border-blue-400 text-white'
                                    : 'bg-[#0b100c] border-stone-800 text-stone-400 hover:border-stone-600'
                                }`}
                              >
                                {lv}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Style & Building Height selectors */}
                        <div className="grid grid-cols-2 gap-2">
                          <label className="text-[11px] text-stone-400 flex flex-col gap-1">
                            <span>{t.countryStyleLabel}</span>
                            <select
                              value={cfg.style}
                              onChange={(e) => updateCountry(kid, { style: e.target.value as CityStyleId })}
                              className="bg-[#0b100c] border border-stone-700 rounded px-1.5 py-1 text-[11px] text-stone-100 focus:outline-none focus:border-emerald-400"
                            >
                              {(['auto', 'classic', 'brick', 'modern_glass', 'futuristic'] as const).map((st) => (
                                <option key={st} value={st}>
                                  {t.cityStyles[st]}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="text-[11px] text-stone-400 flex flex-col gap-1">
                            <span>{t.countryHeightLabel}</span>
                            <select
                              value={cfg.height}
                              onChange={(e) => updateCountry(kid, { height: e.target.value as CityHeightId })}
                              className="bg-[#0b100c] border border-stone-700 rounded px-1.5 py-1 text-[11px] text-stone-100 focus:outline-none focus:border-emerald-400"
                            >
                              {(['auto', 'low', 'medium', 'tall', 'skyscraper'] as const).map((ht) => (
                                <option key={ht} value={ht}>
                                  {t.cityHeights[ht]}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onSpawnKingdomEntity(kid, 'villager')}
                            className={`flex-1 min-w-[68px] py-1.5 px-2 rounded text-[11px] font-medium border cursor-pointer ${
                              isEm
                                ? 'bg-[#18241b] border-emerald-700/60 hover:border-emerald-400 text-emerald-100'
                                : 'bg-[#131e2e] border-blue-700/60 hover:border-blue-400 text-blue-100'
                            }`}
                          >
                            {t.kingdoms.spawnVillagerShort}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSpawnKingdomEntity(kid, 'iron_golem')}
                            className={`flex-1 min-w-[68px] py-1.5 px-2 rounded text-[11px] font-medium border cursor-pointer ${
                              isEm
                                ? 'bg-[#18241b] border-emerald-700/60 hover:border-emerald-400 text-emerald-100'
                                : 'bg-[#131e2e] border-blue-700/60 hover:border-blue-400 text-blue-100'
                            }`}
                          >
                            {t.kingdoms.spawnGolemShort}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSpawnKingdomEntity(kid, 'soldier')}
                            className={`flex-1 min-w-[68px] py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer ${
                              isEm
                                ? 'bg-[#1d3022] border-emerald-500/70 hover:border-emerald-300 text-emerald-50'
                                : 'bg-[#172840] border-blue-500/70 hover:border-blue-300 text-blue-50'
                            }`}
                          >
                            {t.airDefense.spawnSoldierShort}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeployJet(kid, false)}
                            className={`flex items-center justify-center gap-1 py-1.5 px-2.5 rounded text-[11px] font-semibold border cursor-pointer whitespace-nowrap ${
                              isEm
                                ? 'bg-[#142a22] border-teal-500/70 hover:border-teal-300 text-teal-100'
                                : 'bg-[#15243b] border-sky-500/70 hover:border-sky-300 text-sky-100'
                            }`}
                          >
                            <Plane className="w-3 h-3" />
                            <span>{t.airDefense.sendJetShort}</span>
                          </button>
                          {!otherDestroyed && (
                            <button
                              type="button"
                              onClick={() => {
                                onClaimVictory(kid);
                                onClose();
                              }}
                              className="px-2 py-1.5 rounded text-[11px] font-semibold bg-amber-900/60 border border-amber-500/70 hover:bg-amber-800/80 text-amber-100 cursor-pointer whitespace-nowrap"
                            >
                              {t.claimVictoryBtn}
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 5.5: Day & Night Cycle quick controls */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
              <h3 className="text-sm font-semibold text-stone-200">{t.dayNightSection}</h3>
              <span className="text-xs font-mono tabular-nums text-amber-300 ltr-nums">
                {timeInfo.clockLabel} · {t.timePhases[timeInfo.phase]}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSetTimeOfDay('day')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                  timeInfo.phase === 'day'
                    ? 'bg-amber-500 border-amber-400 text-stone-950 font-semibold'
                    : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-amber-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{t.setDay}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetTimeOfDay('sunset')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                  timeInfo.phase === 'sunset' || timeInfo.phase === 'dawn'
                    ? 'bg-orange-600 border-orange-400 text-white font-semibold'
                    : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-orange-400'
                }`}
              >
                <Sunrise className="w-3.5 h-3.5" />
                <span>{t.setSunset}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetTimeOfDay('night')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer ${
                  timeInfo.phase === 'night'
                    ? 'bg-indigo-600 border-indigo-400 text-white font-semibold'
                    : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-indigo-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t.setNight}</span>
              </button>
              <button
                type="button"
                onClick={onToggleTimeCycle}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#101511] border border-stone-700 hover:border-stone-400 text-xs font-medium text-stone-200 transition-colors cursor-pointer"
              >
                {timeInfo.paused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-300" />}
                <span>{timeInfo.paused ? t.resumeCycle : t.pauseCycle}</span>
              </button>
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 6: Villages, Missiles, Aircraft & Atomic TNT quick actions */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-semibold text-stone-200">{t.entitiesSection}</h3>
              <button
                type="button"
                onClick={onClearEntities}
                className="flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearEntities}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onSpawnVillager();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#101511] border border-stone-700 hover:border-sky-400 text-xs font-medium text-stone-100 transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-sky-400" />
                <span>{t.spawnVillager}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnGolem();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#101511] border border-stone-700 hover:border-stone-300 text-xs font-medium text-stone-100 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-stone-300" />
                <span>{t.spawnGolem}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnZombie();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#182615] border border-lime-600/80 hover:bg-[#22361e] text-xs font-medium text-lime-100 transition-colors cursor-pointer"
              >
                <Skull className="w-3.5 h-3.5 text-lime-400" />
                <span>{t.spawnZombie}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnSkeleton();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#252420] border border-stone-400/80 hover:bg-[#33312b] text-xs font-medium text-stone-100 transition-colors cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 text-stone-200" />
                <span>{t.spawnSkeleton}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnSpider();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#1f171a] border border-rose-500/70 hover:bg-[#2f2026] text-xs font-medium text-rose-100 transition-colors cursor-pointer"
              >
                <Bug className="w-3.5 h-3.5 text-rose-400" />
                <span>{t.spawnSpider}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnEvilTribe();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#361114] border border-red-500/90 hover:bg-[#4b171b] text-xs font-semibold text-red-100 transition-colors cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>{t.spawnEvilTribe}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpawnKing();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2e240d] border border-amber-400/80 hover:bg-[#3e3112] text-xs font-semibold text-amber-100 transition-colors cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.spawnKing}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onTalkKing();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#2b200a] border border-yellow-500/70 hover:bg-[#3b2c0e] text-xs font-medium text-yellow-100 transition-colors cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-yellow-300" />
                <span>{t.talkKing}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onTalkVillager();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#102624] border border-teal-500/70 hover:bg-[#163633] text-xs font-medium text-teal-100 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>{t.talkVillager}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onFlyAirplane();
                  onClose();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded bg-[#1a1f36] border border-indigo-400/70 hover:bg-[#232b4d] text-xs font-medium text-indigo-100 transition-colors cursor-pointer"
              >
                <Plane className="w-3.5 h-3.5 text-indigo-300" />
                <span>{t.flyAirplane}</span>
              </button>
            </div>
            {/* Dedicated Mobs & Creatures + Herobrine / Horror controls */}
            <div className="mt-3 pt-3 border-t border-purple-900/60">
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <div className="text-xs font-semibold text-purple-200">{t.mobsSectionTitle}</div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      onSummonHerobrine();
                      onClose();
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                      herobrineActive
                        ? 'bg-red-700 border-white text-white'
                        : 'bg-[#2a0c10] border-red-500 text-red-100 hover:bg-red-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 text-white" />
                    <span>{t.summonHerobrine}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onStrikeLightning}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold bg-[#131d36] border border-sky-400/80 hover:bg-sky-900 text-sky-100 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-sky-300" />
                    <span>{t.strikeLightning}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleHorror}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold border cursor-pointer ${
                      horrorEnabled
                        ? 'bg-rose-800 border-rose-300 text-white'
                        : 'bg-[#1a0d14] border-rose-700/70 text-rose-200 hover:border-rose-400'
                    }`}
                  >
                    <Ghost className="w-3.5 h-3.5" />
                    <span>{horrorEnabled ? t.horrorModeOn : t.horrorModeOff}</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { onSpawnSheep(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#181f19] border border-stone-500/70 hover:border-white text-xs font-medium text-stone-100 cursor-pointer"
                >
                  <Cat className="w-3.5 h-3.5 text-stone-200" />
                  <span>{t.modes.sheep.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSpawnCow(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#211914] border border-amber-800 hover:border-amber-400 text-xs font-medium text-amber-100 cursor-pointer"
                >
                  <PawPrint className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t.modes.cow.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSpawnPig(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#29191d] border border-pink-500/60 hover:border-pink-300 text-xs font-medium text-pink-100 cursor-pointer"
                >
                  <PawPrint className="w-3.5 h-3.5 text-pink-300" />
                  <span>{t.modes.pig.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSpawnChicken(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#221f14] border border-amber-300/60 hover:border-amber-200 text-xs font-medium text-amber-50 cursor-pointer"
                >
                  <PawPrint className="w-3.5 h-3.5 text-amber-200" />
                  <span>{t.modes.chicken.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSpawnWolf(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#182026] border border-slate-400/70 hover:border-sky-300 text-xs font-medium text-slate-100 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t.modes.wolf.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSpawnEnderman(); onClose(); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#1d1126] border border-fuchsia-500/70 hover:border-fuchsia-300 text-xs font-medium text-fuchsia-100 cursor-pointer"
                >
                  <Ghost className="w-3.5 h-3.5 text-fuchsia-300" />
                  <span>{t.modes.enderman.label}</span>
                </button>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-stone-800/80">
              <div className="text-xs font-medium text-stone-300 mb-2">{t.spawnByJobSection}</div>
              <div className="flex flex-wrap gap-2">
                {VILLAGER_JOBS.map((jobId) => {
                  const Icon = JOB_SPAWN_ICONS[jobId];
                  return (
                    <button
                      key={jobId}
                      type="button"
                      onClick={() => {
                        onSpawnVillagerJob(jobId);
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#121f16] border border-emerald-700/70 hover:border-emerald-400 text-xs font-medium text-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>{t.villagerJobs[jobId]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <hr className="border-stone-800" />

          {/* Section 7: World Preset */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-semibold text-stone-200">{t.worldArenaSection}</h3>
              <button
                type="button"
                onClick={onClearPlaced}
                className="flex items-center gap-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearAboveGround}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WORLD_PRESET_OPTIONS.map((w) => {
                const active = activePreset === w.id;
                const copy = t.presets[w.id];
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onLoadPreset(w.id)}
                    className={`p-2.5 rounded border text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1d2e21] border-emerald-400'
                        : 'bg-[#101511] border-stone-800 hover:border-stone-600'
                    }`}
                  >
                    <div className={`text-xs font-semibold ${active ? 'text-white' : 'text-stone-200'}`}>
                      {copy.name}
                    </div>
                    <div className="text-[11px] text-stone-400 leading-snug mt-0.5">{copy.summary}</div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-t border-stone-800 bg-[#121713]">
          <span className="text-xs text-stone-400">
            {t.shiftTipPrefix}{' '}
            <strong className="text-stone-200">{t.shiftTipKey}</strong>{' '}
            {t.shiftTipSuffix}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
}
