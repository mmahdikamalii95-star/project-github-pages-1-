import { Translations, formatNumber } from '../i18n/translations';
import { Language } from '../i18n/translations';
import { PlayerTelemetry } from '../types/duplicator';

interface SurvivalHudProps {
  player: PlayerTelemetry;
  language: Language;
  t: Translations;
  hideOverlays: boolean;
  onRespawn: () => void;
}

/** Crisp pixel-art Minecraft-style Heart SVG (full, half, or empty) */
function PixelHeart({ state }: { state: 'full' | 'half' | 'empty' }) {
  return (
    <svg viewBox="0 0 9 9" className="w-4 h-4 pixelated shrink-0" shapeRendering="crispEdges" aria-hidden="true">
      {/* Dark outline */}
      <path d="M2 0h2v1h1V0h2v1h1v1h1v3H8v1H7v1H6v1H5v1H4V8H3V7H2V6H1V5H0V2h1V1h1z" fill="#181212" />
      {/* Empty dark backing */}
      <path d="M2 1h2v1h1V1h2v1h1v2H7v1H6v1H5v1H4V6H3V5H2V4H1V2h1z" fill="#3a2a2a" />
      {(state === 'full' || state === 'half') && (
        <path d="M2 1h2v1h1V3H4v4H3V5H2V4H1V2h1z" fill="#dc2626" />
      )}
      {state === 'full' && (
        <path d="M5 1h2v1h1v2H7v1H6v1H5V3z" fill="#dc2626" />
      )}
      {(state === 'full' || state === 'half') && (
        <rect x="2" y="2" width="1" height="1" fill="#fca5a5" />
      )}
    </svg>
  );
}

/** Crisp pixel-art Minecraft-style Hunger Drumstick SVG */
function PixelHunger({ state }: { state: 'full' | 'half' | 'empty' }) {
  return (
    <svg viewBox="0 0 9 9" className="w-4 h-4 pixelated shrink-0" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 6h1V5h1V4h1V2h1V1h3v3H7v1H6v1H4v1H3v1H1z" fill="#181212" />
      <path d="M5 2h2v2H6v1H5V4H4V3h1z" fill="#3d3124" />
      {(state === 'full' || state === 'half') && (
        <path d="M4 3h2v2H5v1H4z" fill="#b45309" />
      )}
      {state === 'full' && (
        <path d="M5 2h2v2H6V3H5z" fill="#d97706" />
      )}
      <rect x="2" y="6" width="2" height="1" fill="#e5e7eb" />
      <rect x="1" y="7" width="1" height="1" fill="#e5e7eb" />
    </svg>
  );
}

export function SurvivalHud({ player, language, t, hideOverlays, onRespawn }: SurvivalHudProps) {
  const inPlayerView = player.cameraMode !== 'orbit';
  if (!inPlayerView) return null;

  const xpNeeded = 10 + player.level * 5;
  const xpPct = Math.min(100, Math.round((player.xp / xpNeeded) * 100));

  return (
    <>
      {/* Authentic Center Crosshair in First-Person View */}
      {player.cameraMode === 'first_person' && !hideOverlays && !player.dead && (
        <div
          className="fixed inset-0 z-15 pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="relative w-5 h-5">
            <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[2px] h-full bg-white/90 shadow-[0_0_2px_rgba(0,0,0,0.9)]" />
            <div className="absolute top-1/2 left-0 -translate-y-1/2 h-[2px] w-full bg-white/90 shadow-[0_0_2px_rgba(0,0,0,0.9)]" />
          </div>
        </div>
      )}

      {/* Subtle First-Person controls hint above survival bar when not locked */}
      {!hideOverlays && !player.dead && (
        <div className="fixed bottom-[152px] sm:bottom-[148px] left-1/2 -translate-x-1/2 z-15 pointer-events-none text-center">
          <div className="text-[11px] font-medium text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] whitespace-nowrap">
            {player.flying ? t.playerFlyingLabel : ''}
            {player.flying ? ' · ' : ''}
            {t.playerControlsHint}
          </div>
        </div>
      )}

      {/* Authentic Minecraft Hearts + XP Bar + Hunger Drumsticks docked right above hotbar */}
      {!hideOverlays && !player.dead && (
        <div className="fixed bottom-[112px] sm:bottom-[110px] left-1/2 -translate-x-1/2 z-20 pointer-events-none w-[min(450px,92vw)] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            {/* 10 Hearts (20 HP) */}
            <div className="flex items-center gap-0.5" aria-label={t.playerHpAria(player.health, player.maxHealth)}>
              {Array.from({ length: 10 }).map((_, idx) => {
                const hpForHeart = player.health - idx * 2;
                const state = hpForHeart >= 2 ? 'full' : hpForHeart === 1 ? 'half' : 'empty';
                return <PixelHeart key={idx} state={state} />;
              })}
            </div>

            {/* XP Level Number */}
            <span className="text-xs font-mono font-bold text-[#80ff20] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ltr-nums">
              {formatNumber(player.level, language)}
            </span>

            {/* 10 Hunger Drumsticks (20 Hunger) */}
            <div className="flex items-center gap-0.5 flex-row-reverse" aria-label={t.playerHungerAria(player.hunger, player.maxHunger)}>
              {Array.from({ length: 10 }).map((_, idx) => {
                const hForIcon = player.hunger - idx * 2;
                const state = hForIcon >= 2 ? 'full' : hForIcon === 1 ? 'half' : 'empty';
                return <PixelHunger key={idx} state={state} />;
              })}
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="w-full h-1.5 bg-[#121912] border border-[#2a332b] overflow-hidden">
            <div className="h-full bg-[#7ee02a] transition-all duration-200" style={{ width: `${xpPct}%` }} />
          </div>
        </div>
      )}

      {/* Authentic Minecraft You Died / Respawn Screen */}
      {player.dead && (
        <div className="fixed inset-0 z-50 bg-[#520c0c]/85 flex flex-col items-center justify-center p-6 text-center gap-5">
          <h2 className="text-4xl sm:text-5xl font-bold text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.85)]">
            {t.youDiedTitle}
          </h2>
          <p className="text-sm text-rose-100 max-w-sm">
            {t.youDiedSubtitle(formatNumber(player.level, language))}
          </p>
          <button
            type="button"
            onClick={onRespawn}
            className="px-6 py-2.5 bg-[#6d7072] hover:bg-[#828688] text-white font-semibold text-sm border-2 border-t-[#b8bcbe] border-s-[#b8bcbe] border-b-[#36383a] border-e-[#36383a] cursor-pointer transition-colors"
          >
            {t.respawnBtn}
          </button>
        </div>
      )}
    </>
  );
}
