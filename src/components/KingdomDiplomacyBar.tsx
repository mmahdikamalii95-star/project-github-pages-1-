import { Calendar, Map as MapIcon, RotateCcw, Shield, Skull, Swords } from 'lucide-react';
import {
  CountryDesignConfig,
  KingdomCounts,
  KingdomId,
  KingdomRelation,
  POPULATION_TICK_SECONDS,
  WarTelemetry,
  getCountryDisplayName,
  getEraForYear,
  getMilitaryTierForYear,
  getMilitaryTierMeta,
} from '../types/duplicator';
import { Language, Translations, formatNumber } from '../i18n/translations';

interface KingdomDiplomacyBarProps {
  relation: KingdomRelation;
  counts: KingdomCounts;
  worldYear: number;
  countries: Record<KingdomId, CountryDesignConfig>;
  warTelemetry: WarTelemetry | null;
  showBorders: boolean;
  language: Language;
  t: Translations;
  onSetRelation: (relation: KingdomRelation) => void;
  onToggleBorders: () => void;
  onSelectYear: (year: number) => void;
  onOpenSettings: () => void;
  onRequestRestart: () => void;
}

export function KingdomDiplomacyBar({
  relation,
  counts,
  worldYear,
  countries,
  warTelemetry,
  showBorders,
  language,
  t,
  onSetRelation,
  onToggleBorders,
  onSelectYear,
  onOpenSettings,
  onRequestRestart,
}: KingdomDiplomacyBarProps) {
  const isWar = relation === 'war';
  const era = getEraForYear(worldYear);
  const milTier = getMilitaryTierForYear(worldYear);
  const milMeta = getMilitaryTierMeta(milTier);
  const em = countries.emerald;
  const sa = countries.sapphire;
  const emDestroyed = Boolean(em.annexed || warTelemetry?.emeraldDestroyed);
  const saDestroyed = Boolean(sa.annexed || warTelemetry?.sapphireDestroyed);
  const anyDestroyed = emDestroyed || saDestroyed;
  const emShare = emDestroyed ? 0 : saDestroyed ? 100 : warTelemetry ? warTelemetry.emeraldShare : em.territoryShare;
  const saShare = saDestroyed ? 0 : emDestroyed ? 100 : warTelemetry ? warTelemetry.sapphireShare : sa.territoryShare;
  const popPct = warTelemetry
    ? Math.max(0, Math.min(100, ((POPULATION_TICK_SECONDS - warTelemetry.populationCountdown) / POPULATION_TICK_SECONDS) * 100))
    : 0;
  const emLabel = warTelemetry
    ? language === 'fa'
      ? warTelemetry.emeraldNameFa
      : warTelemetry.emeraldNameEn
    : getCountryDisplayName('emerald', em.generation ?? 1, language);
  const saLabel = warTelemetry
    ? language === 'fa'
      ? warTelemetry.sapphireNameFa
      : warTelemetry.sapphireNameEn
    : getCountryDisplayName('sapphire', sa.generation ?? 1, language);

  return (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col bg-[#161d17] border-2 border-[#3c463d] shadow-[0_6px_18px_rgba(0,0,0,0.45)] max-w-[96vw]"
      role="region"
      aria-label={t.kingdoms.relationAria}
    >
      <div className="flex items-center gap-2 sm:gap-2.5 px-2.5 py-1.5 overflow-x-auto mc-scroll">
        {/* Emerald Kingdom live tally + territory/level + soldiers/tanks */}
        <div className={`hidden lg:flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${emDestroyed ? 'text-stone-500' : 'text-stone-200'}`}>
          <span className={`w-2.5 h-2.5 border shrink-0 ${emDestroyed ? 'bg-stone-700 border-rose-500/80' : 'bg-emerald-500 border-emerald-200'}`} aria-hidden="true" />
          <span className={emDestroyed ? 'text-rose-400 font-semibold line-through' : 'text-emerald-300 font-semibold'}>{emLabel}</span>
          {emDestroyed ? (
            <span className="px-1 py-0.5 text-[9px] font-bold bg-rose-950 border border-rose-600/80 text-rose-300">
              {t.countryDestroyed}
            </span>
          ) : (
            <>
              <span className="font-mono tabular-nums text-stone-300 ltr-nums">
                {formatNumber(counts.emeraldVillagers, language)}
                {t.kingdoms.villagersShort}/{formatNumber(counts.emeraldGolems, language)}
                {t.kingdoms.golemsShort}
                {milTier >= 1 && (
                  <span className="text-amber-200">
                    /{formatNumber(counts.emeraldSoldiers, language)}
                    {t.kingdoms.soldiersShort}/{formatNumber(counts.emeraldTanks, language)}
                    {t.kingdoms.tanksShort}
                  </span>
                )}
              </span>
              {warTelemetry && (
                <span className={`font-mono tabular-nums text-[10px] ltr-nums ${warTelemetry.emeraldLosing ? 'text-rose-300' : 'text-emerald-300/90'}`}>
                  {t.kingdoms.popShort}:{formatNumber(warTelemetry.emeraldPopulation, language)}
                  {warTelemetry.emeraldLastPopGain > 0 ? `(+${formatNumber(warTelemetry.emeraldLastPopGain, language)})` : ''}
                </span>
              )}
              <span className="font-mono tabular-nums text-emerald-400/90 text-[10px] ltr-nums">
                {formatNumber(emShare, language)}%
              </span>
              {isWar && warTelemetry && (
                <span className="font-mono tabular-nums text-[10px] text-amber-300 ltr-nums">
                  ⚔{formatNumber(warTelemetry.emeraldPower, language)}
                </span>
              )}
            </>
          )}
        </div>

        {/* Current relationship indicator */}
        <div
          className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold border whitespace-nowrap shrink-0 ${
            isWar
              ? 'bg-[#361517] border-rose-500/80 text-rose-200'
              : 'bg-[#122a1e] border-emerald-500/80 text-emerald-200'
          }`}
        >
          {isWar ? (
            <Swords className="w-3 h-3 text-rose-400 shrink-0" aria-hidden="true" />
          ) : (
            <Shield className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
          )}
          <span>{isWar ? t.kingdoms.statusWar : t.kingdoms.statusPeace}</span>
        </div>

        {/* Evil Tribe active badge when warriors are on the map */}
        {counts.evilTribe > 0 && (
          <div
            className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-bold border bg-[#301114] border-red-500/90 text-red-200 whitespace-nowrap shrink-0"
            title={t.bordersPanel.evil}
          >
            <Skull className="w-3 h-3 text-red-400 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums ltr-nums">
              {formatNumber(counts.evilTribe, language)}
            </span>
          </div>
        )}

        {/* Sapphire Kingdom live tally + territory/level + soldiers/tanks */}
        <div className={`hidden lg:flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${saDestroyed ? 'text-stone-500' : 'text-stone-200'}`}>
          <span className={`w-2.5 h-2.5 border shrink-0 ${saDestroyed ? 'bg-stone-700 border-rose-500/80' : 'bg-blue-500 border-blue-200'}`} aria-hidden="true" />
          <span className={saDestroyed ? 'text-rose-400 font-semibold line-through' : 'text-blue-300 font-semibold'}>{saLabel}</span>
          {saDestroyed ? (
            <span className="px-1 py-0.5 text-[9px] font-bold bg-rose-950 border border-rose-600/80 text-rose-300">
              {t.countryDestroyed}
            </span>
          ) : (
            <>
              <span className="font-mono tabular-nums text-stone-300 ltr-nums">
                {formatNumber(counts.sapphireVillagers, language)}
                {t.kingdoms.villagersShort}/{formatNumber(counts.sapphireGolems, language)}
                {t.kingdoms.golemsShort}
                {milTier >= 1 && (
                  <span className="text-amber-200">
                    /{formatNumber(counts.sapphireSoldiers, language)}
                    {t.kingdoms.soldiersShort}/{formatNumber(counts.sapphireTanks, language)}
                    {t.kingdoms.tanksShort}
                  </span>
                )}
              </span>
              {warTelemetry && (
                <span className={`font-mono tabular-nums text-[10px] ltr-nums ${warTelemetry.sapphireLosing ? 'text-rose-300' : 'text-blue-300/90'}`}>
                  {t.kingdoms.popShort}:{formatNumber(warTelemetry.sapphirePopulation, language)}
                  {warTelemetry.sapphireLastPopGain > 0 ? `(+${formatNumber(warTelemetry.sapphireLastPopGain, language)})` : ''}
                </span>
              )}
              <span className="font-mono tabular-nums text-blue-400/90 text-[10px] ltr-nums">
                {formatNumber(saShare, language)}%
              </span>
              {isWar && warTelemetry && (
                <span className="font-mono tabular-nums text-[10px] text-amber-300 ltr-nums">
                  ⚔{formatNumber(warTelemetry.sapphirePower, language)}
                </span>
              )}
            </>
          )}
        </div>

        <span className="hidden sm:inline-block w-px h-4 bg-stone-700 shrink-0" aria-hidden="true" />

        {/* Explicit player-controlled Peace, Declare War & Country Borders buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onSetRelation('peace')}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              !isWar
                ? 'bg-emerald-600 border-emerald-300 text-white'
                : 'bg-[#1d261f] border-stone-600 text-stone-200 hover:border-emerald-400 hover:text-emerald-200'
            }`}
          >
            <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{t.kingdoms.peaceBtn}</span>
          </button>

          <button
            type="button"
            disabled={anyDestroyed}
            title={anyDestroyed ? t.cannotWarEliminatedToast : undefined}
            onClick={() => onSetRelation('war')}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-semibold border transition-colors whitespace-nowrap ${
              anyDestroyed
                ? 'bg-[#1a1818] border-stone-800 text-stone-500 cursor-not-allowed opacity-60'
                : isWar
                  ? 'bg-rose-700 border-rose-300 text-white cursor-pointer'
                  : 'bg-[#2a1a1c] border-stone-600 text-rose-200 hover:border-rose-400 hover:bg-rose-900/70 cursor-pointer'
            }`}
          >
            <Swords className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{t.kingdoms.warBtn}</span>
          </button>

          <button
            type="button"
            onClick={onToggleBorders}
            aria-pressed={showBorders}
            title={t.bordersTitle}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              showBorders
                ? 'bg-amber-600 border-amber-200 text-white'
                : 'bg-[#101511] border-stone-600 text-amber-200 hover:border-amber-400 hover:text-white'
            }`}
          >
            <MapIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{showBorders ? t.bordersHideBtn : t.bordersBtn}</span>
          </button>

          <button
            type="button"
            onClick={onRequestRestart}
            title={t.restartBtn}
            className="flex items-center gap-1 px-2 py-1 text-xs font-semibold border bg-[#1f1315] border-stone-600 text-rose-200 hover:border-rose-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t.restartBtn}</span>
          </button>
        </div>

        <span className="hidden md:inline-block w-px h-4 bg-stone-700 shrink-0" aria-hidden="true" />

        {/* Compact Historical Year & Era Selector */}
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1 px-2 py-1 bg-[#101511] border border-stone-600 hover:border-amber-400 text-[11px] font-semibold text-amber-200 whitespace-nowrap cursor-pointer"
            title={t.eraSectionTitle}
          >
            <Calendar className="w-3 h-3 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums ltr-nums">{worldYear}</span>
            <span className="text-stone-400">·</span>
            <span>{t.eras[era]}</span>
          </button>
          <span
            className={`px-1.5 py-1 text-[10px] font-bold border whitespace-nowrap ${
              milTier >= 4
                ? 'bg-rose-900/90 border-rose-400 text-rose-100'
                : milTier >= 3
                  ? 'bg-sky-900/90 border-sky-400 text-sky-100'
                  : milTier >= 1
                    ? 'bg-amber-900/80 border-amber-500/80 text-amber-100'
                    : 'bg-[#101511] border-stone-700 text-stone-300'
            }`}
            title={t.military.tierLabel}
          >
            {t.military.tiers[milMeta.id]}
          </span>
          {([1900, 2026, 2075, 2150] as const).map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => onSelectYear(yr)}
              className={`px-1.5 py-1 text-[10px] font-mono tabular-nums border transition-colors cursor-pointer ltr-nums ${
                worldYear === yr
                  ? 'bg-amber-600 border-amber-300 text-white font-bold'
                  : 'bg-[#101511] border-stone-700 text-stone-300 hover:border-amber-400'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Live Territory Tug-of-War bar (Emerald left vs Sapphire right with shifting yellow border divider) */}
      <div className="relative h-1.5 w-full bg-[#0d120e] border-t border-[#2d382f] flex overflow-hidden" dir="ltr">
        <div
          className="h-full bg-emerald-500 transition-[width] duration-200"
          style={{ width: `${emShare}%` }}
        />
        <div
          className="h-full bg-blue-500 transition-[width] duration-200"
          style={{ width: `${saShare}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-300 transition-[left] duration-200"
          style={{ left: `${emShare}%` }}
          aria-hidden="true"
        />
      </div>
      {/* Slim 20s automatic population production progress line */}
      {warTelemetry && (
        <div className="relative h-0.5 w-full bg-[#0b100c] overflow-hidden" dir="ltr" title={t.military.popProductionLabel}>
          <div
            className="h-full bg-amber-400/80 transition-[width] duration-300"
            style={{ width: `${popPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
