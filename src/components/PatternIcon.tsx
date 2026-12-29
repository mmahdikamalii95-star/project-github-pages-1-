import { PlacementPattern } from '../types/duplicator';

interface PatternIconProps {
  pattern: PlacementPattern;
  active?: boolean;
}

export function PatternIcon({ pattern, active = false }: PatternIconProps) {
  const fill = active ? '#34d399' : '#9ca3af';
  const dim = active ? '#065f46' : '#3f4741';

  return (
    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
      {pattern === 'flood' && (
        <g>
          <rect x="11" y="11" width="6" height="6" rx="1" fill={fill} />
          <rect x="11" y="4" width="6" height="6" rx="1" fill={fill} opacity="0.72" />
          <rect x="11" y="18" width="6" height="6" rx="1" fill={fill} opacity="0.72" />
          <rect x="4" y="11" width="6" height="6" rx="1" fill={fill} opacity="0.72" />
          <rect x="18" y="11" width="6" height="6" rx="1" fill={fill} opacity="0.72" />
          <rect x="18" y="4" width="6" height="6" rx="1" fill={dim} />
          <rect x="4" y="18" width="6" height="6" rx="1" fill={dim} />
        </g>
      )}
      {pattern === 'line' && (
        <g>
          <rect x="2" y="11" width="5" height="6" rx="1" fill={fill} />
          <rect x="8" y="11" width="5" height="6" rx="1" fill={fill} />
          <rect x="14" y="11" width="5" height="6" rx="1" fill={fill} />
          <rect x="20" y="11" width="5" height="6" rx="1" fill={fill} opacity="0.85" />
          <rect x="20" y="4" width="5" height="5" rx="1" fill={dim} />
        </g>
      )}
      {pattern === 'wall' && (
        <g>
          {[4, 11, 18].map((x) =>
            [5, 11.5, 18].map((y) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="5.5" height="5" rx="0.8" fill={fill} opacity={y === 5 ? 0.68 : 0.95} />
            )),
          )}
        </g>
      )}
      {pattern === 'platform' && (
        <g>
          <polygon points="14,7 25,13 14,19 3,13" fill={fill} opacity="0.92" />
          <polygon points="3,13 14,19 14,22 3,16" fill={dim} />
          <polygon points="25,13 14,19 14,22 25,16" fill={dim} opacity="0.75" />
        </g>
      )}
      {pattern === 'cube' && (
        <g>
          <polygon points="14,3 24,8.5 14,14 4,8.5" fill={fill} />
          <polygon points="4,8.5 14,14 14,25 4,19.5" fill={fill} opacity="0.68" />
          <polygon points="24,8.5 14,14 14,25 24,19.5" fill={dim} />
        </g>
      )}
      {pattern === 'spiral' && (
        <path
          d="M14 14h4v-4h-8v8h12V6H6v16h16"
          fill="none"
          stroke={fill}
          strokeWidth="2.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      )}
      {pattern === 'ring' && (
        <g fill="none" stroke={fill} strokeWidth="2.6">
          <rect x="5" y="5" width="18" height="18" rx="1.5" />
          <rect x="10.5" y="10.5" width="7" height="7" rx="1" stroke={dim} strokeWidth="1.5" />
        </g>
      )}
      {pattern === 'dome' && (
        <g>
          <path d="M4 21a10 10 0 0 1 20 0Z" fill={fill} opacity="0.9" />
          <path d="M8 21a6 6 0 0 1 12 0" fill="none" stroke={dim} strokeWidth="1.8" />
          <line x1="3" y1="21.5" x2="25" y2="21.5" stroke={fill} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
