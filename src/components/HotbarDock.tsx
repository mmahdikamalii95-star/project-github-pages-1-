import {
  Bomb,
  Boxes,
  Bug,
  Cat,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Crosshair,
  Crown,
  Droplets,
  Eye,
  Flame,
  Ghost,
  Hammer,
  Lock,
  MessageCircle,
  Mic,
  Package,
  PawPrint,
  Plane,
  PlusSquare,
  Radar,
  Radiation,
  RotateCcw,
  Shield,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Undo2,
  User,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import {
  BlockId,
  CameraViewMode,
  DimensionId,
  DockSection,
  DuplicatorConfig,
  HOTBAR_BLOCKS,
  InteractionMode,
  KingdomId,
  NuclearTargetPreset,
  isNuclearUnlocked,
} from '../types/duplicator';

interface HotbarDockProps {
  language: Language;
  t: Translations;
  config: DuplicatorConfig;
  mode: InteractionMode;
  activeSection: DockSection;
  cameraMode: CameraViewMode;
  icons: Record<BlockId, string>;
  collapsed: boolean;
  muted: boolean;
  shiftHeld: boolean;
  voiceOpen: boolean;
  voiceListening: boolean;
  undoDepth: number;
  onToggleCollapsed: () => void;
  onSetSection: (section: DockSection) => void;
  onSelectBlock: (block: BlockId) => void;
  onSetMode: (mode: InteractionMode) => void;
  onLaunchRaid: () => void;
  onLaunchEvilWave: () => void;
  onLaunchNuclearPreset: (preset: NuclearTargetPreset) => void;
  onSetNuclearRadius: (radius: number) => void;
  horrorEnabled: boolean;
  herobrineActive: boolean;
  onToggleHorror: () => void;
  onSummonHerobrine: () => void;
  onStrikeLightning: () => void;
  onCycleCamera: () => void;
  onOpenCrafting: () => void;
  onOpenConfig: () => void;
  onToggleVoice: () => void;
  onUndo: () => void;
  onResetCamera: () => void;
  onToggleMute: () => void;
  dimension: DimensionId;
  onSetDimension: (dimension: DimensionId) => void;
  onThrowEye: () => void;
  onDeployJet: (kingdom: KingdomId, useNuclear?: boolean) => void;
  onPilotBomber: (kingdom: KingdomId) => void;
}

const BLOCK_MODES = [
  { id: 'duplicate', icon: Copy, activeClass: 'bg-emerald-600 text-white' },
  { id: 'place', icon: PlusSquare, activeClass: 'bg-emerald-600 text-white' },
  { id: 'break', icon: Hammer, activeClass: 'bg-rose-600 text-white' },
] as const;

const BOMB_MODES = [
  { id: 'atomic_tnt', icon: Bomb, activeClass: 'bg-amber-600 text-white ring-1 ring-amber-300' },
  { id: 'nuclear_bomb', icon: Radiation, activeClass: 'bg-lime-500 text-stone-950 font-bold ring-1 ring-yellow-300' },
  { id: 'water_missile', icon: Droplets, activeClass: 'bg-cyan-600 text-white ring-1 ring-cyan-300' },
  { id: 'lava_missile', icon: Flame, activeClass: 'bg-orange-600 text-white ring-1 ring-orange-300' },
  { id: 'aa_tower', icon: Radar, activeClass: 'bg-sky-600 text-white ring-1 ring-cyan-300' },
  { id: 'creeper', icon: Bomb, activeClass: 'bg-green-600 text-white ring-1 ring-lime-300' },
  { id: 'gray_raider', icon: Crosshair, activeClass: 'bg-zinc-600 text-red-100 ring-1 ring-red-400' },
  { id: 'flint_steel', icon: Sparkles, activeClass: 'bg-amber-600 text-white' },
] as const;

const FRIENDLY_MOB_MODES = [
  { id: 'sheep', icon: Cat, activeClass: 'bg-stone-200 text-stone-950 font-semibold' },
  { id: 'cow', icon: PawPrint, activeClass: 'bg-amber-900 text-amber-100 ring-1 ring-amber-400' },
  { id: 'pig', icon: PawPrint, activeClass: 'bg-pink-400 text-stone-950 font-semibold' },
  { id: 'chicken', icon: PawPrint, activeClass: 'bg-amber-200 text-stone-950 font-semibold' },
  { id: 'wolf', icon: Shield, activeClass: 'bg-slate-400 text-stone-950 font-semibold' },
] as const;

const HOSTILE_MOB_MODES = [
  { id: 'zombie', icon: Skull, activeClass: 'bg-lime-700 text-lime-50' },
  { id: 'skeleton', icon: Crosshair, activeClass: 'bg-stone-300 text-stone-950' },
  { id: 'creeper', icon: Bomb, activeClass: 'bg-green-600 text-white ring-1 ring-lime-300' },
  { id: 'spider', icon: Bug, activeClass: 'bg-neutral-800 text-rose-300 ring-1 ring-rose-500' },
  { id: 'enderman', icon: Ghost, activeClass: 'bg-purple-900 text-fuchsia-100 ring-1 ring-fuchsia-400' },
  { id: 'evil_tribe', icon: Flame, activeClass: 'bg-red-800 text-red-100 ring-1 ring-red-400' },
] as const;

const WORLD_MODES = [
  { id: 'talk', icon: MessageCircle, activeClass: 'bg-teal-600 text-white' },
  { id: 'villager', icon: User, activeClass: 'bg-sky-600 text-white' },
  { id: 'iron_golem', icon: Shield, activeClass: 'bg-stone-500 text-white' },
  { id: 'soldier_emerald', icon: Swords, activeClass: 'bg-emerald-600 text-white ring-1 ring-emerald-300' },
  { id: 'soldier_sapphire', icon: Swords, activeClass: 'bg-blue-600 text-white ring-1 ring-blue-300' },
  { id: 'aa_tower', icon: Radar, activeClass: 'bg-cyan-700 text-white ring-1 ring-cyan-300' },
  { id: 'king', icon: Crown, activeClass: 'bg-amber-500 text-stone-950 font-semibold' },
  { id: 'airplane', icon: Plane, activeClass: 'bg-indigo-600 text-white' },
  { id: 'eye_of_ender', icon: Compass, activeClass: 'bg-teal-600 text-white ring-1 ring-teal-300' },
] as const;

export function HotbarDock({
  language,
  t,
  config,
  mode,
  activeSection,
  cameraMode,
  icons,
  collapsed,
  muted,
  shiftHeld,
  voiceOpen,
  voiceListening,
  undoDepth,
  onToggleCollapsed,
  onSetSection,
  onSelectBlock,
  onSetMode,
  onLaunchRaid,
  onLaunchEvilWave,
  onLaunchNuclearPreset,
  onSetNuclearRadius,
  horrorEnabled,
  herobrineActive,
  onToggleHorror,
  onSummonHerobrine,
  onStrikeLightning,
  onCycleCamera,
  onOpenCrafting,
  onOpenConfig,
  onToggleVoice,
  onUndo,
  onResetCamera,
  onToggleMute,
  dimension,
  onSetDimension,
  onThrowEye,
  onDeployJet,
  onPilotBomber,
}: HotbarDockProps) {
  const patternLabel = t.patterns[config.pattern].name;
  const nuclearUnlocked = isNuclearUnlocked(config);

  // Ensure a block chosen from the full catalog shows in the last slot indicator if not in default 1-9
  const isSelectedInHotbar = HOTBAR_BLOCKS.includes(config.selectedBlock);
  const displayedSlots = isSelectedInHotbar
    ? HOTBAR_BLOCKS
    : [...HOTBAR_BLOCKS.slice(0, 8), config.selectedBlock];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96vw] pointer-events-none">
      {/* Live Shift cue when player holds Shift */}
      {shiftHeld && !collapsed && (
        <div className="mb-2 px-3 py-1.5 rounded bg-[#0c2330] border border-[#38bdf8]/60 text-xs font-medium text-sky-100 whitespace-nowrap pointer-events-none">
          {t.shiftHeldBanner}
        </div>
      )}

      {/* Collapse / Expand toggle tab */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#181f19] border border-b-0 border-stone-700/80 text-[11px] font-medium text-stone-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title={t.hideControlsTitle}
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{collapsed ? t.showControls : t.hideControls}</span>
      </button>

      {/* Main unified bottom dock (solid opaque surface, zero backdrop-blur over WebGL) */}
      <div
        className={`pointer-events-auto transition-transform duration-200 ease-out origin-bottom max-w-full ${
          collapsed ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="bg-[#181f19]/95 border border-stone-700/90 rounded-lg shadow-[0_14px_38px_rgba(0,0,0,0.45)] p-2.5 flex flex-col gap-2 max-w-[96vw]">
          {/* Row 1: Organized section tabs (Blocks | Bombs | World & Mobs) + utility buttons */}
          <div className="flex items-center justify-between gap-2 flex-wrap xl:flex-nowrap">
            {/* Dedicated Section Switcher */}
            <div className="flex items-center gap-1 bg-[#0e130f] p-0.5 rounded border border-stone-800 shrink-0">
              <button
                type="button"
                onClick={() => onSetSection('blocks')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeSection === 'blocks'
                    ? 'bg-emerald-600 text-white'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
                }`}
              >
                <Boxes className="w-3.5 h-3.5 shrink-0" />
                <span>{t.dockSections.blocks}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetSection('bombs')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeSection === 'bombs'
                    ? 'bg-amber-600 text-white'
                    : 'text-amber-200/90 hover:text-white hover:bg-amber-900/40'
                }`}
              >
                <Bomb className="w-3.5 h-3.5 shrink-0" />
                <span>{t.dockSections.bombs}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetSection('mobs')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeSection === 'mobs'
                    ? 'bg-purple-700 text-white ring-1 ring-red-400/70'
                    : herobrineActive || horrorEnabled
                      ? 'text-red-300 bg-red-950/60 hover:bg-red-900/60'
                      : 'text-purple-200/90 hover:text-white hover:bg-purple-900/40'
                }`}
              >
                <Ghost className="w-3.5 h-3.5 shrink-0" />
                <span>{t.dockSections.mobs}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetSection('world')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeSection === 'world'
                    ? 'bg-sky-600 text-white'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{t.dockSections.world}</span>
              </button>
            </div>

            {/* Right utility actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onCycleCamera}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  cameraMode !== 'orbit'
                    ? 'bg-emerald-700 border-emerald-400 text-white'
                    : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-emerald-400 hover:text-white'
                }`}
                title={t.cameraModeTitle}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>{t.cameraModes[cameraMode]}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCrafting}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#4a3723] border border-[#8f6d43] hover:border-amber-300 text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={t.craftingTitle}
              >
                <Package className="w-3.5 h-3.5 shrink-0" />
                <span>{t.craftingBtn}</span>
              </button>
              <button
                type="button"
                onClick={onToggleVoice}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  voiceOpen || voiceListening
                    ? 'bg-sky-600 border-sky-500 text-white'
                    : 'bg-[#101511] border-stone-700 text-stone-200 hover:border-sky-400 hover:text-white'
                }`}
                title={t.voiceTitle}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span>{voiceListening ? t.voiceListening : t.voice}</span>
              </button>
              <button
                type="button"
                onClick={onUndo}
                disabled={undoDepth === 0}
                className="flex items-center gap-1 px-2 py-1.5 rounded text-xs font-medium text-stone-200 hover:bg-stone-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={t.undoTitle}
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.undo}</span>
              </button>
              <button
                type="button"
                onClick={onResetCamera}
                className="p-1.5 rounded text-stone-300 hover:text-white hover:bg-stone-800 transition-colors shrink-0 cursor-pointer"
                title={t.resetCameraTitle}
                aria-label={t.resetCameraTitle}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="p-1.5 rounded text-stone-300 hover:text-white hover:bg-stone-800 transition-colors shrink-0 cursor-pointer"
                title={muted ? t.unmuteTitle : t.muteTitle}
                aria-label={muted ? t.unmuteTitle : t.muteTitle}
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onOpenConfig}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-stone-200 text-stone-950 hover:bg-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ms-1"
                title={t.configureTitle}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{t.configure}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Active Section Content */}
          {activeSection === 'blocks' && (
            <div className="flex items-center justify-between gap-2.5 flex-wrap lg:flex-nowrap">
              {/* Block Editing Tools */}
              <div className="flex items-center bg-[#101511] p-0.5 rounded border border-stone-800 shrink-0">
                {BLOCK_MODES.map((entry) => {
                  const Icon = entry.icon;
                  const active = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSetMode(entry.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? entry.activeClass : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
                      }`}
                      title={t.modes[entry.id].title}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.modes[entry.id].label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 9-slot Minecraft pixel-art block hotbar */}
              <div className="flex items-center gap-1 overflow-x-auto mc-scroll">
                {displayedSlots.map((id, idx) => {
                  const blockName = t.blocks[id];
                  const active = config.selectedBlock === id;
                  return (
                    <button
                      key={`${id}-${idx}`}
                      type="button"
                      onClick={() => onSelectBlock(id)}
                      className={`relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0 transition-transform duration-150 cursor-pointer border-2 ${
                        active
                          ? 'bg-[#8b8b8b] border-t-white border-s-white border-b-white border-e-white ring-2 ring-[#1c1c1c] scale-[1.04] z-10'
                          : 'bg-[#737373]/90 border-t-[#373737] border-s-[#373737] border-b-[#d4d4d4] border-e-[#d4d4d4] hover:bg-[#848484]'
                      }`}
                      title={`${formatNumber(idx + 1, language)}. ${blockName}`}
                    >
                      <img
                        src={icons[id]}
                        alt={blockName}
                        className="w-7 h-7 pixelated drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
                        draggable={false}
                      />
                      <span className="absolute top-0.5 start-1 text-[9px] font-mono leading-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Duplicator live summary */}
              <button
                type="button"
                onClick={onOpenConfig}
                className="hidden xl:flex items-center gap-2 text-xs text-stone-300 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-1"
                title={t.configureTitle}
              >
                <span className="font-mono tabular-nums text-emerald-400 font-semibold ltr-nums">
                  {formatNumber(config.count, language)} {t.blocksLabel}
                </span>
                <span className="text-stone-600" aria-hidden="true">·</span>
                <span>{patternLabel}</span>
              </button>
            </div>
          )}

          {activeSection === 'bombs' && (
            <div className="flex flex-col gap-1.5 bg-[#1b1411] border border-amber-800/60 rounded p-1.5 overflow-x-auto mc-scroll">
              <div className="flex items-center gap-1.5">
                {BOMB_MODES.map((entry) => {
                  const Icon = entry.icon;
                  const active = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSetMode(entry.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? entry.activeClass : 'bg-[#120e0c] text-amber-100/90 border border-stone-800 hover:border-amber-500/70'
                      }`}
                      title={t.modes[entry.id].title}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.modes[entry.id].label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onSetMode('nuclear_missile')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    mode === 'nuclear_missile' && nuclearUnlocked
                      ? 'bg-yellow-500 border-red-500 text-stone-950 ring-1 ring-red-400'
                      : nuclearUnlocked
                        ? 'bg-[#2a220c] border-amber-400 text-amber-200 hover:bg-amber-900/60'
                        : 'bg-[#171717] border-stone-700 text-stone-400 hover:border-stone-500'
                  }`}
                  title={nuclearUnlocked ? t.modes.nuclear_missile.title : t.nuclear.lockedHint}
                >
                  {nuclearUnlocked ? (
                    <Radiation className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{t.modes.nuclear_missile.label}</span>
                </button>
                <button
                  type="button"
                  onClick={onLaunchRaid}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold bg-[#381619] border border-red-500/80 hover:bg-[#4d1e22] text-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={t.launchRaid}
                >
                  <Swords className="w-3.5 h-3.5 text-red-300 shrink-0" />
                  <span>{t.launchRaid}</span>
                </button>
                <button
                  type="button"
                  onClick={onLaunchEvilWave}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold bg-[#420f12] border border-red-400 hover:bg-[#5c151a] text-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={t.evilTribeWave}
                >
                  <Flame className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{t.evilTribeWave}</span>
                </button>
              </div>

              {/* Compact Nuclear Missile Blast Radius & Quick Target Bar */}
              <div className="flex items-center gap-2 pt-1 border-t border-amber-900/40 text-[11px] flex-wrap sm:flex-nowrap">
                <span className={`flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 ${nuclearUnlocked ? 'text-amber-300' : 'text-stone-400'}`}>
                  {nuclearUnlocked ? <Radiation className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{nuclearUnlocked ? t.nuclear.unlockedBadge : t.nuclear.lockedShort}</span>
                </span>
                <label className="flex items-center gap-1.5 text-stone-300 shrink-0">
                  <span className="whitespace-nowrap">{t.nuclear.radiusShort}</span>
                  <input
                    type="range"
                    min={10}
                    max={20}
                    step={1}
                    value={config.nuclearBlastRadius}
                    onChange={(e) => onSetNuclearRadius(Number(e.target.value))}
                    className="mc-slider w-20"
                    aria-label={t.nuclear.radiusLabel}
                  />
                  <span className="font-mono text-amber-300 ltr-nums w-6 text-center">
                    {formatNumber(config.nuclearBlastRadius, language)}
                  </span>
                </label>
                <div className="flex items-center gap-1 shrink-0">
                  {(['emerald', 'sapphire', 'evil_tribe', 'center'] as const).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={!nuclearUnlocked}
                      onClick={() => onLaunchNuclearPreset(preset)}
                      className="px-2 py-0.5 rounded-sm text-[10px] font-semibold border border-amber-500/60 bg-[#2a1d0c] text-amber-100 hover:bg-amber-700/70 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                    >
                      {t.nuclear.targets[preset]}
                    </button>
                  ))}
                </div>
                <div className="h-4 w-px bg-amber-900/50 mx-0.5 hidden sm:block" aria-hidden="true" />
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={Boolean(config.countries.emerald.annexed)}
                    onClick={() => onDeployJet('emerald', false)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-semibold border border-emerald-500/70 bg-[#0d2419] text-emerald-100 hover:bg-emerald-800 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                  >
                    <Plane className="w-3 h-3 shrink-0" />
                    <span>{t.airDefense.sendEmeraldJet}</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(config.countries.sapphire.annexed)}
                    onClick={() => onDeployJet('sapphire', false)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-semibold border border-blue-500/70 bg-[#0f1d33] text-blue-100 hover:bg-blue-800 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                  >
                    <Plane className="w-3 h-3 shrink-0" />
                    <span>{t.airDefense.sendSapphireJet}</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(config.countries.emerald.annexed && config.countries.sapphire.annexed)}
                    onClick={() => onPilotBomber(config.countries.emerald.annexed ? 'sapphire' : 'emerald')}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-semibold border border-indigo-400/80 bg-[#1a1936] text-indigo-100 hover:bg-indigo-700 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                  >
                    <Plane className="w-3 h-3 shrink-0" />
                    <span>{t.airDefense.flyBomber}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'mobs' && (
            <div className="flex flex-col gap-1.5 bg-[#161019] border border-purple-900/70 rounded p-1.5 overflow-x-auto mc-scroll">
              <div className="flex items-center gap-1.5 flex-wrap lg:flex-nowrap">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300 px-1.5 shrink-0">
                  {t.mobsFriendlyLabel}
                </span>
                {FRIENDLY_MOB_MODES.map((entry) => {
                  const Icon = entry.icon;
                  const active = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSetMode(entry.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? entry.activeClass
                          : 'bg-[#101511] text-stone-200 border border-stone-800 hover:border-emerald-400/70'
                      }`}
                      title={t.modes[entry.id].title}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.modes[entry.id].label}</span>
                    </button>
                  );
                })}
                <div className="h-5 w-px bg-stone-700/70 mx-0.5 hidden sm:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onSummonHerobrine}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    mode === 'herobrine' || herobrineActive
                      ? 'bg-red-700 border-white text-white shadow-[0_0_12px_rgba(239,68,68,0.55)]'
                      : 'bg-[#2a0c10] border-red-500/80 text-red-100 hover:bg-red-900'
                  }`}
                  title={t.modes.herobrine.title}
                >
                  <Eye className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>{t.summonHerobrine}</span>
                </button>
                <button
                  type="button"
                  onClick={onStrikeLightning}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-semibold bg-[#131d36] border border-sky-400/80 hover:bg-sky-900 text-sky-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={t.strikeLightning}
                >
                  <Zap className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>{t.strikeLightning}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleHorror}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    horrorEnabled
                      ? 'bg-rose-800 border-rose-300 text-white'
                      : 'bg-[#1a0d14] border-rose-700/70 text-rose-200 hover:border-rose-400'
                  }`}
                  title={t.horrorModeTitle}
                >
                  <Ghost className="w-3.5 h-3.5 shrink-0" />
                  <span>{horrorEnabled ? t.horrorModeOn : t.horrorModeOff}</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap lg:flex-nowrap">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-rose-300 px-1.5 shrink-0">
                  {t.mobsHostileLabel}
                </span>
                {HOSTILE_MOB_MODES.map((entry) => {
                  const Icon = entry.icon;
                  const active = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSetMode(entry.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? entry.activeClass
                          : 'bg-[#140e12] text-stone-200 border border-stone-800 hover:border-rose-400/70'
                      }`}
                      title={t.modes[entry.id].title}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.modes[entry.id].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'world' && (
            <div className="flex flex-col gap-1.5 bg-[#101511] border border-stone-800 rounded p-1.5 overflow-x-auto mc-scroll">
              <div className="flex items-center gap-1.5 flex-wrap lg:flex-nowrap">
                {WORLD_MODES.map((entry) => {
                  const Icon = entry.icon;
                  const active = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSetMode(entry.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-sm text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? entry.activeClass : 'text-stone-200 hover:text-white hover:bg-stone-800/70 border border-stone-800/80'
                      }`}
                      title={t.modes[entry.id].title}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.modes[entry.id].label}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onThrowEye}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-sm text-xs font-semibold bg-[#0f2f2b] border border-teal-400/80 hover:bg-teal-700 text-teal-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={t.modes.eye_of_ender.title}
                >
                  <Compass className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span>{t.eyeThrowBtn}</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5 pt-1 border-t border-stone-800/80 text-[11px]">
                <span className="text-stone-400 px-1 shrink-0">{t.dimensionLabel}:</span>
                {(['overworld', 'nether', 'end'] as const).map((dim) => {
                  const active = dimension === dim;
                  const cls =
                    dim === 'nether'
                      ? active
                        ? 'bg-red-800 border-red-400 text-red-50'
                        : 'bg-[#1a0d0d] border-stone-700 text-red-200 hover:border-red-500'
                      : dim === 'end'
                        ? active
                          ? 'bg-purple-800 border-fuchsia-400 text-purple-50'
                          : 'bg-[#150c1f] border-stone-700 text-purple-200 hover:border-fuchsia-500'
                        : active
                          ? 'bg-emerald-700 border-emerald-400 text-white'
                          : 'bg-[#111c14] border-stone-700 text-emerald-200 hover:border-emerald-500';
                  return (
                    <button
                      key={dim}
                      type="button"
                      onClick={() => onSetDimension(dim)}
                      className={`px-2.5 py-1 rounded-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${cls}`}
                    >
                      {t.dimensions[dim]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
