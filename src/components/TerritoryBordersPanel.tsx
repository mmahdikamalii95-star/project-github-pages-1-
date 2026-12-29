import { Compass, Flag, Lock, Map as MapIcon, Radiation, Skull, Users, X } from 'lucide-react';
import { Language, Translations, formatNumber } from '../i18n/translations';
import {
  POPULATION_TICK_SECONDS,
  TerritoryBordersSnapshot,
  TerritoryOwner,
  WarTelemetry,
  formatCompactBlocks,
  getMilitaryTierMeta,
} from '../types/duplicator';

interface TerritoryBordersPanelProps {
  open: boolean;
  snapshot: TerritoryBordersSnapshot | null;
  warTelemetry: WarTelemetry | null;
  language: Language;
  t: Translations;
  onClose: () => void;
}

const FLAG_COLORS: Record<TerritoryOwner, string> = {
  emerald: '#34d399',
  sapphire: '#60a5fa',
  evil_tribe: '#ef4444',
};

export function TerritoryBordersPanel({
  open,
  snapshot,
  warTelemetry,
  language,
  t,
  onClose,
}: TerritoryBordersPanelProps) {
  if (!open || !snapshot) return null;

  const { worldHalfSize, emerald, sapphire, evil, borderLineX } = snapshot;
  const span = Math.max(1, worldHalfSize * 2);
  const landmarks = snapshot.landmarks ?? [];
  const structures = snapshot.structures ?? [];
  const scaleBlocks = snapshot.worldScaleBlocks ?? worldHalfSize * 2 + 1;
  const dimId = snapshot.dimension ?? 'overworld';

  // Map world XZ coordinates into the 220x140 SVG viewport (left = West / -X, right = East / +X)
  const padX = 12;
  const padY = 12;
  const mapW = 196;
  const mapH = 116;
  const mapX = (wx: number) => padX + ((wx + worldHalfSize) / span) * mapW;
  const mapZ = (wz: number) => padY + ((wz + worldHalfSize) / span) * mapH;

  const rectOf = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const x1 = mapX(minX);
    const x2 = mapX(maxX);
    const y1 = mapZ(minZ);
    const y2 = mapZ(maxZ);
    return {
      x: Math.min(x1, x2),
      y: Math.min(y1, y2),
      w: Math.max(2, Math.abs(x2 - x1)),
      h: Math.max(2, Math.abs(y2 - y1)),
    };
  };

  const emRect = rectOf(emerald.minX, emerald.maxX, emerald.minZ, emerald.maxZ);
  const saRect = rectOf(sapphire.minX, sapphire.maxX, sapphire.minZ, sapphire.maxZ);
  const evRect = evil.active ? rectOf(evil.minX, evil.maxX, evil.minZ, evil.maxZ) : null;
  const borderSvgX = mapX(borderLineX);

  const emName = warTelemetry
    ? language === 'fa'
      ? warTelemetry.emeraldNameFa
      : warTelemetry.emeraldNameEn
    : t.bordersPanel.emerald;
  const saName = warTelemetry
    ? language === 'fa'
      ? warTelemetry.sapphireNameFa
      : warTelemetry.sapphireNameEn
    : t.bordersPanel.sapphire;

  const ownerLabel = (owner: TerritoryOwner) =>
    owner === 'emerald'
      ? emName
      : owner === 'sapphire'
        ? saName
        : t.bordersPanel.evilShort;

  return (
    <aside
      className="fixed top-20 start-4 z-20 w-72 sm:w-80 bg-[#141b15] border-2 border-[#3f4b41] shadow-[0_12px_32px_rgba(0,0,0,0.55)] text-stone-100 select-none"
      aria-label={t.bordersPanel.title}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#1c251d] border-b-2 border-[#313b33]">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapIcon className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <h2 className="text-xs font-bold tracking-wide text-stone-100 truncate">
            {t.bordersPanel.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-0.5 text-stone-400 hover:text-white cursor-pointer"
          aria-label={t.closeLabel}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* World Scale & Active Dimension badges */}
      <div className="px-2.5 pt-2 flex items-center justify-between gap-2 text-[10px]">
        <span className="px-1.5 py-0.5 bg-[#0d120e] border border-[#2d382f] font-mono text-amber-200 ltr-nums">
          {formatCompactBlocks(scaleBlocks)} blk
        </span>
        <span
          className={`px-1.5 py-0.5 border font-semibold ${
            dimId === 'nether'
              ? 'bg-red-950/90 border-red-500/70 text-red-200'
              : dimId === 'end'
                ? 'bg-purple-950/90 border-fuchsia-500/70 text-purple-200'
                : 'bg-[#102419] border-emerald-600/70 text-emerald-200'
          }`}
        >
          {t.dimensions[dimId]}
        </span>
      </div>

      {/* Live Tug-of-War Control Bar */}
      {warTelemetry && (
        <div className="px-2.5 pt-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono ltr-nums mb-1">
            <span className="text-emerald-300 font-bold">
              {formatNumber(warTelemetry.emeraldShare, language)}%
            </span>
            <span className="text-amber-300 font-semibold font-sans">
              {warTelemetry.relation === 'war' ? t.kingdoms.statusWar : t.kingdoms.statusPeace}
            </span>
            <span className="text-blue-300 font-bold">
              {formatNumber(warTelemetry.sapphireShare, language)}%
            </span>
          </div>
          <div className="relative h-2.5 w-full bg-[#0d120e] border border-[#3f4b41] flex overflow-hidden" dir="ltr">
            <div
              className="h-full bg-emerald-500 transition-[width] duration-200"
              style={{ width: `${warTelemetry.emeraldShare}%` }}
            />
            <div
              className="h-full bg-blue-500 transition-[width] duration-200"
              style={{ width: `${warTelemetry.sapphireShare}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-1 bg-amber-300 transition-[left] duration-200"
              style={{ left: `calc(${warTelemetry.emeraldShare}% - 2px)` }}
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {/* Top-down SVG territory map (kept LTR so West = Emerald left, East = Sapphire right) */}
      <div className="p-2.5">
        <div className="bg-[#0d120e] border border-[#2d382f] p-1" dir="ltr">
          <svg
            viewBox="0 0 220 140"
            className="w-full h-auto block"
            role="img"
            aria-label={t.bordersPanel.title}
          >
            {/* Subtle world grid */}
            <rect x={padX} y={padY} width={mapW} height={mapH} fill="#141c15" stroke="#2d3b30" strokeWidth="1" />
            <line x1={padX} y1={padY + mapH / 2} x2={padX + mapW} y2={padY + mapH / 2} stroke="#1f2c22" strokeWidth="0.75" strokeDasharray="3 3" />
            <line x1={padX + mapW / 2} y1={padY} x2={padX + mapW / 2} y2={padY + mapH} stroke="#1f2c22" strokeWidth="0.75" strokeDasharray="3 3" />

            {/* Emerald Kingdom rectangle */}
            {!emerald.destroyed && (
              <rect
                x={emRect.x}
                y={emRect.y}
                width={emRect.w}
                height={emRect.h}
                fill="rgba(16,185,129,0.28)"
                stroke="#34d399"
                strokeWidth="2"
              />
            )}

            {/* Sapphire Kingdom rectangle */}
            {!sapphire.destroyed && (
              <rect
                x={saRect.x}
                y={saRect.y}
                width={saRect.w}
                height={saRect.h}
                fill="rgba(59,130,246,0.28)"
                stroke="#60a5fa"
                strokeWidth="2"
              />
            )}

            {/* Evil Tribe occupied contested zone */}
            {evRect && (
              <rect
                x={evRect.x}
                y={evRect.y}
                width={evRect.w}
                height={evRect.h}
                fill="rgba(220,38,38,0.36)"
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
            )}

            {/* Shared border line */}
            {!emerald.destroyed && !sapphire.destroyed && (
              <line
                x1={borderSvgX}
                y1={padY - 3}
                x2={borderSvgX}
                y2={padY + mapH + 3}
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}

            {/* Flagpoles showing who raised their flag over each territory, or ruin X if destroyed */}
            {[
              { rect: emRect, owner: emerald.flagOwner, share: emerald.share, destroyed: emerald.destroyed, label: 'E', ruinX: padX + mapW * 0.25 },
              { rect: saRect, owner: sapphire.flagOwner, share: sapphire.share, destroyed: sapphire.destroyed, label: 'S', ruinX: padX + mapW * 0.75 },
            ].map((side) => {
              if (side.destroyed) {
                const rx = side.ruinX;
                const ry = padY + mapH * 0.5;
                return (
                  <g key={side.label}>
                    <line x1={rx - 7} y1={ry - 7} x2={rx + 7} y2={ry + 7} stroke="#ef4444" strokeWidth="2.5" />
                    <line x1={rx + 7} y1={ry - 7} x2={rx - 7} y2={ry + 7} stroke="#ef4444" strokeWidth="2.5" />
                    <text
                      x={rx}
                      y={ry + 18}
                      textAnchor="middle"
                      fill="#fca5a5"
                      fontSize="7"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                    >
                      {t.countryDestroyed}
                    </text>
                  </g>
                );
              }
              const cx = side.rect.x + side.rect.w / 2;
              const cy = side.rect.y + side.rect.h / 2;
              const flagHex = FLAG_COLORS[side.owner];
              return (
                <g key={side.label}>
                  <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 4} stroke="#f5f5f4" strokeWidth="1.5" />
                  <polygon points={`${cx},${cy - 12} ${cx + 11},${cy - 8.5} ${cx},${cy - 5}`} fill={flagHex} stroke="#0f172a" strokeWidth="0.6" />
                  <text
                    x={cx}
                    y={cy + 15}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                  >
                    {side.share}%
                  </text>
                </g>
              );
            })}

            {evRect && (
              <text
                x={evRect.x + evRect.w / 2}
                y={evRect.y + evRect.h / 2 + 3}
                textAnchor="middle"
                fill="#fecaca"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="ui-monospace, monospace"
              >
                {evil.share}%
              </text>
            )}

            {/* Real-world landmark pins */}
            {landmarks.map((lm) => {
              const lx = mapX(lm.x);
              const lz = mapZ(lm.z);
              return (
                <g key={lm.id}>
                  <circle cx={lx} cy={lz} r={3.2} fill={lm.color} stroke="#0f172a" strokeWidth="0.9" />
                  <title>{`${lm.nameEn} (${lm.countryEn})`}</title>
                </g>
              );
            })}

            {/* Hidden underground structure pins */}
            {structures.map((st) => {
              const sx = mapX(st.x);
              const sz = mapZ(st.z);
              return (
                <g key={st.id}>
                  <rect
                    x={sx - 3}
                    y={sz - 3}
                    width={6}
                    height={6}
                    transform={`rotate(45 ${sx} ${sz})`}
                    fill={st.discovered ? '#2dd4bf' : '#334155'}
                    stroke={st.discovered ? '#fef08a' : '#94a3b8'}
                    strokeWidth="0.9"
                  />
                  {!st.discovered && (
                    <text x={sx} y={sz + 2.2} textAnchor="middle" fill="#e2e8f0" fontSize="5" fontWeight="700">
                      ?
                    </text>
                  )}
                </g>
              );
            })}

            {/* Compass markers */}
            <text x={padX + 2} y={8.5} fill="#6ee7b7" fontSize="6.5" fontWeight="700">W</text>
            <text x={padX + mapW - 7} y={8.5} fill="#93c5fd" fontSize="6.5" fontWeight="700">E</text>
          </svg>
        </div>

        {/* Exact live size, area, share, power, and raised flag owner breakdown */}
        <div className="mt-2.5 space-y-1.5 text-[11px]">
          <div className={`border px-2.5 py-1.5 flex flex-col gap-0.5 ${emerald.destroyed ? 'bg-[#1a1012] border-rose-700/70' : 'bg-[#101c15] border-emerald-700/70'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`flex items-center gap-1.5 font-semibold truncate ${emerald.destroyed ? 'text-rose-400 line-through' : 'text-emerald-300'}`}>
                <span className={`w-2.5 h-2.5 border shrink-0 ${emerald.destroyed ? 'bg-stone-800 border-rose-500' : 'bg-emerald-500 border-emerald-200'}`} />
                <span className="truncate">{emName}</span>
              </span>
              {emerald.destroyed ? (
                <span className="px-1.5 py-0.5 text-[9.5px] font-bold bg-rose-950 border border-rose-600 text-rose-200 shrink-0">
                  {t.countryDestroyed}
                </span>
              ) : (
                <span className="font-mono tabular-nums font-bold text-emerald-200 ltr-nums shrink-0">
                  {formatNumber(emerald.share, language)}% · Lv.{formatNumber(emerald.level, language)}
                </span>
              )}
            </div>
            {emerald.destroyed ? (
              <div className="text-[10px] text-rose-300/90">
                {t.treatyBanner.destroyed(emName)}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-[10px] text-stone-300 ltr-nums font-mono">
                  <span>
                    {t.bordersPanel.size}: {formatNumber(emerald.width, language)}×{formatNumber(emerald.depth, language)}
                  </span>
                  <span>
                    {warTelemetry ? `${t.warPowerLabel}: ${formatNumber(warTelemetry.emeraldPower, language)}` : `${t.bordersPanel.area}: ${formatNumber(emerald.area, language)}`}
                  </span>
                </div>
                {warTelemetry && (
                  <div className="flex items-center justify-between text-[10px] font-mono ltr-nums">
                    <span className="text-emerald-200">
                      {t.kingdoms.popShort}: {formatNumber(warTelemetry.emeraldPopulation, language)}
                      {warTelemetry.emeraldLastPopGain > 0 && (
                        <span className="text-amber-300"> (+{formatNumber(warTelemetry.emeraldLastPopGain, language)})</span>
                      )}
                    </span>
                    <span className="text-amber-200">
                      {formatNumber(warTelemetry.emeraldSoldiers, language)}{t.kingdoms.soldiersShort} ·{' '}
                      {formatNumber(warTelemetry.emeraldTanks, language)}{t.kingdoms.tanksShort}
                    </span>
                  </div>
                )}
                {warTelemetry && (
                  <div className={`text-[9.5px] font-medium ${warTelemetry.emeraldLosing ? 'text-rose-300' : 'text-emerald-300/90'}`}>
                    {warTelemetry.emeraldLosing ? t.military.popLosingRate : t.military.popNormalRate}
                  </div>
                )}
                <div className="flex items-center gap-1 text-[10px] text-stone-300">
                  <Flag className="w-3 h-3 shrink-0" style={{ color: FLAG_COLORS[emerald.flagOwner] }} />
                  <span className="truncate">
                    {t.bordersPanel.flagBy}: <strong className="text-stone-100">{ownerLabel(emerald.flagOwner)}</strong>
                  </span>
                </div>
              </>
            )}
          </div>

          <div className={`border px-2.5 py-1.5 flex flex-col gap-0.5 ${sapphire.destroyed ? 'bg-[#1a1012] border-rose-700/70' : 'bg-[#101723] border-blue-700/70'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`flex items-center gap-1.5 font-semibold truncate ${sapphire.destroyed ? 'text-rose-400 line-through' : 'text-blue-300'}`}>
                <span className={`w-2.5 h-2.5 border shrink-0 ${sapphire.destroyed ? 'bg-stone-800 border-rose-500' : 'bg-blue-500 border-blue-200'}`} />
                <span className="truncate">{saName}</span>
              </span>
              {sapphire.destroyed ? (
                <span className="px-1.5 py-0.5 text-[9.5px] font-bold bg-rose-950 border border-rose-600 text-rose-200 shrink-0">
                  {t.countryDestroyed}
                </span>
              ) : (
                <span className="font-mono tabular-nums font-bold text-blue-200 ltr-nums shrink-0">
                  {formatNumber(sapphire.share, language)}% · Lv.{formatNumber(sapphire.level, language)}
                </span>
              )}
            </div>
            {sapphire.destroyed ? (
              <div className="text-[10px] text-rose-300/90">
                {t.treatyBanner.destroyed(saName)}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-[10px] text-stone-300 ltr-nums font-mono">
                  <span>
                    {t.bordersPanel.size}: {formatNumber(sapphire.width, language)}×{formatNumber(sapphire.depth, language)}
                  </span>
                  <span>
                    {warTelemetry ? `${t.warPowerLabel}: ${formatNumber(warTelemetry.sapphirePower, language)}` : `${t.bordersPanel.area}: ${formatNumber(sapphire.area, language)}`}
                  </span>
                </div>
                {warTelemetry && (
                  <div className="flex items-center justify-between text-[10px] font-mono ltr-nums">
                    <span className="text-blue-200">
                      {t.kingdoms.popShort}: {formatNumber(warTelemetry.sapphirePopulation, language)}
                      {warTelemetry.sapphireLastPopGain > 0 && (
                        <span className="text-amber-300"> (+{formatNumber(warTelemetry.sapphireLastPopGain, language)})</span>
                      )}
                    </span>
                    <span className="text-amber-200">
                      {formatNumber(warTelemetry.sapphireSoldiers, language)}{t.kingdoms.soldiersShort} ·{' '}
                      {formatNumber(warTelemetry.sapphireTanks, language)}{t.kingdoms.tanksShort}
                    </span>
                  </div>
                )}
                {warTelemetry && (
                  <div className={`text-[9.5px] font-medium ${warTelemetry.sapphireLosing ? 'text-rose-300' : 'text-blue-300/90'}`}>
                    {warTelemetry.sapphireLosing ? t.military.popLosingRate : t.military.popNormalRate}
                  </div>
                )}
                <div className="flex items-center gap-1 text-[10px] text-stone-300">
                  <Flag className="w-3 h-3 shrink-0" style={{ color: FLAG_COLORS[sapphire.flagOwner] }} />
                  <span className="truncate">
                    {t.bordersPanel.flagBy}: <strong className="text-stone-100">{ownerLabel(sapphire.flagOwner)}</strong>
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Military Tech Tier & 20s Population Growth Countdown */}
          {warTelemetry && (
            <div className="px-2.5 py-1.5 bg-[#121a14] border border-[#313f33] flex flex-col gap-1 text-[10px]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1 text-amber-200 font-semibold">
                  <Users className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>{t.military.tiers[getMilitaryTierMeta(warTelemetry.militaryTier).id]}</span>
                </span>
                <span className="font-mono tabular-nums text-stone-300 ltr-nums">
                  {t.military.popProductionLabel}: {t.military.nextWaveSec(warTelemetry.populationCountdown)}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#0b100c] border border-[#2a342c] overflow-hidden" dir="ltr">
                <div
                  className="h-full bg-amber-400 transition-[width] duration-300"
                  style={{
                    width: `${Math.max(0, Math.min(100, ((POPULATION_TICK_SECONDS - warTelemetry.populationCountdown) / POPULATION_TICK_SECONDS) * 100))}%`,
                  }}
                />
              </div>
              {warTelemetry.militaryTier >= 4 && (
                <div className="text-[9.5px] font-bold text-rose-300 tracking-wide">
                  {t.military.missileEraBadge}
                </div>
              )}
            </div>
          )}

          {/* Nuclear Missile Unlock Status Badge */}
          {warTelemetry && (
            <div
              className={`px-2.5 py-1.5 border flex items-center justify-between gap-2 text-[10px] font-semibold ${
                warTelemetry.nuclearUnlocked
                  ? 'bg-[#2a220c] border-amber-400 text-amber-200'
                  : 'bg-[#171918] border-stone-700 text-stone-400'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                {warTelemetry.nuclearUnlocked ? (
                  <Radiation className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : (
                  <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                )}
                <span className="truncate">{t.nuclear.title}</span>
              </span>
              <span className="shrink-0">
                {warTelemetry.nuclearUnlocked ? t.nuclear.unlockedBadge : t.nuclear.lockedShort}
              </span>
            </div>
          )}

          <div
            className={`px-2.5 py-1.5 border flex flex-col gap-0.5 ${
              evil.active
                ? 'bg-[#2a1214] border-red-600/80'
                : 'bg-[#171918] border-stone-700/70 text-stone-400'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`flex items-center gap-1.5 font-semibold ${evil.active ? 'text-red-300' : 'text-stone-400'}`}>
                <Skull className="w-3 h-3 shrink-0" />
                <span>{t.bordersPanel.evil}</span>
              </span>
              <span className="font-mono tabular-nums font-bold ltr-nums">
                {evil.active
                  ? `${formatNumber(evil.share, language)}% · ${formatNumber(evil.count, language)}`
                  : t.bordersPanel.noEvil}
              </span>
            </div>
            {evil.active && (
              <div className="flex items-center justify-between text-[10px] text-red-200/90 ltr-nums font-mono">
                <span>
                  {t.bordersPanel.size}: {formatNumber(evil.width, language)}×{formatNumber(evil.depth, language)}
                </span>
                <span>
                  {t.bordersPanel.area}: {formatNumber(evil.area, language)} blk²
                </span>
              </div>
            )}
          </div>

          {/* World Landmarks & Hidden Underground Structures legend */}
          {(landmarks.length > 0 || structures.length > 0) && (
            <div className="px-2.5 py-1.5 bg-[#101612] border border-[#2d382f] space-y-1.5 text-[10px]">
              {landmarks.length > 0 && (
                <div>
                  <div className="text-stone-400 font-semibold mb-1">{t.landmarksTitle}</div>
                  <div className="grid grid-cols-2 gap-1">
                    {landmarks.map((lm) => (
                      <div key={lm.id} className="flex items-center gap-1 min-w-0">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: lm.color }} />
                        <span className="truncate text-stone-200">
                          {language === 'fa' ? lm.countryFa : lm.countryEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {structures.length > 0 && (
                <div className="pt-1 border-t border-[#263128]">
                  <div className="flex items-center gap-1 text-teal-300 font-semibold mb-1">
                    <Compass className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{t.structuresTitle}</span>
                  </div>
                  <div className="space-y-0.5">
                    {structures.map((st) => (
                      <div key={st.id} className="flex items-center justify-between gap-2">
                        <span className={`truncate ${st.discovered ? 'text-teal-200' : 'text-stone-400'}`}>
                          {language === 'fa' ? st.nameFa : st.nameEn}
                        </span>
                        <span className={`shrink-0 font-semibold ${st.discovered ? 'text-amber-300' : 'text-stone-500'}`}>
                          {st.discovered ? t.discoveredLabel : t.hiddenLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
