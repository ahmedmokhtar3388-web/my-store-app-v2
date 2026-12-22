import { GreetingCard } from '../types';

interface GreetingCardPreviewProps {
  card: GreetingCard;
}

function CornerMedallionsSvg({ stroke, fillTop, fillBottom }: { stroke: string; fillTop: string; fillBottom: string }) {
  const corners = [
    { x: 12, y: 12, fill: fillTop },
    { x: 308, y: 12, fill: fillTop },
    { x: 12, y: 308, fill: fillBottom },
    { x: 308, y: 308, fill: fillBottom },
  ];
  return (
    <g>
      {corners.map((c, idx) => (
        <g key={idx} transform={`translate(${c.x},${c.y})`}>
          <circle r="4.5" fill={c.fill} />
          <polygon points="0,-3.6 3.6,0 0,3.6 -3.6,0" fill="none" stroke={stroke} strokeWidth="0.9" />
          <circle r="1.4" fill={stroke} />
        </g>
      ))}
    </g>
  );
}

function CrownEmblemSvg({ card }: { card: GreetingCard }) {
  const stroke = card.palette.border;
  const accent = card.palette.accent;
  const bgTop = card.palette.bgTop;

  if (card.category === 'ramadan' || card.motif === 'lantern') {
    return (
      <g>
        {/* Outer slim hanging lanterns framing the arch shoulders */}
        <g stroke={stroke} strokeWidth="0.9" opacity="0.7" fill="none">
          <line x1="48" y1="12" x2="48" y2="40" />
          <polygon points="41,44 55,44 58,56 48,66 38,56" fill={stroke} fillOpacity="0.18" />
          <circle cx="48" cy="54" r="2.2" fill={accent} stroke="none" opacity="0.9" />

          <line x1="272" y1="12" x2="272" y2="40" />
          <polygon points="265,44 279,44 282,56 272,66 262,56" fill={stroke} fillOpacity="0.18" />
          <circle cx="272" cy="54" r="2.2" fill={accent} stroke="none" opacity="0.9" />
        </g>
        {/* Central glowing crescent perched at the arch apex */}
        <g transform="translate(160,36)">
          <circle cx="0" cy="0" r="11" fill={accent} opacity="0.96" />
          <circle cx="4" cy="-1.6" r="8.8" fill={bgTop} />
          <polygon
            points="7.8,-6.5 8.8,-3.8 11.6,-3.8 9.4,-2 10.2,0.8 7.8,-1 5.4,0.8 6.2,-2 4,-3.8 6.8,-3.8"
            fill={accent}
          />
        </g>
      </g>
    );
  }

  if (card.category === 'eid' || card.motif === 'arch' || card.motif === 'filigree') {
    return (
      <g>
        <circle cx="160" cy="36" r="10.5" fill={bgTop} />
        <polygon points="160,26 163.5,32.5 170,36 163.5,39.5 160,46 156.5,39.5 150,36 156.5,32.5" fill={stroke} opacity="0.96" />
        <circle cx="160" cy="36" r="3" fill={bgTop} />
        <circle cx="160" cy="36" r="1.4" fill={accent} />

        <polygon points="114,46 116.5,50 114,54 111.5,50" fill={accent} opacity="0.72" />
        <polygon points="206,46 208.5,50 206,54 203.5,50" fill={accent} opacity="0.72" />
      </g>
    );
  }

  if (card.category === 'friday' || card.motif === 'rosette' || card.motif === 'sunburst') {
    return (
      <g>
        <circle cx="160" cy="166" r="88" fill="none" stroke={stroke} strokeWidth="0.9" opacity="0.14" />
        <circle cx="160" cy="166" r="80" fill="none" stroke={stroke} strokeWidth="0.6" opacity="0.1" />
        <g transform="translate(160,36)">
          <circle r="10" fill={bgTop} />
          <rect x="-5.5" y="-5.5" width="11" height="11" fill="none" stroke={stroke} strokeWidth="1" opacity="0.95" />
          <rect x="-5.5" y="-5.5" width="11" height="11" transform="rotate(45)" fill="none" stroke={stroke} strokeWidth="1" opacity="0.95" />
          <circle r="2.2" fill={accent} />
        </g>
      </g>
    );
  }

  return (
    <g>
      <g transform="translate(160,166)" stroke={stroke} fill="none" opacity="0.1" strokeWidth="0.9">
        <rect x="-72" y="-72" width="144" height="144" />
        <rect x="-72" y="-72" width="144" height="144" transform="rotate(45)" />
      </g>
      <g transform="translate(160,36)">
        <circle r="9.5" fill={bgTop} />
        <polygon points="0,-8 8,0 0,8 -8,0" fill="none" stroke={stroke} strokeWidth="1.1" />
        <polygon points="0,-4 4,0 0,4 -4,0" fill={accent} />
      </g>
    </g>
  );
}

export function GreetingCardPreview({ card }: GreetingCardPreviewProps) {
  const { palette } = card;
  const patternId = `arabesque-${card.id}`;

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-xl flex flex-col justify-between px-[13%] pt-[20%] pb-[13%] text-center select-none"
      style={{
        background: `radial-gradient(circle at 50% 48%, ${palette.bgRadial} 0%, transparent 72%), linear-gradient(135deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
      }}
    >
      {/* Architectural SVG overlay: arabesque pattern, outer hairline frame, double mihrab arch & crown emblem */}
      <svg
        viewBox="0 0 320 320"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <pattern id={patternId} width="42" height="42" patternUnits="userSpaceOnUse">
            <g
              stroke={palette.border}
              strokeWidth="0.55"
              fill="none"
              opacity={card.isLight ? '0.08' : '0.06'}
              transform="translate(21,21)"
            >
              <rect x="-9" y="-9" width="18" height="18" />
              <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" />
              <circle cx="0" cy="0" r="3.6" />
            </g>
          </pattern>
        </defs>

        <rect width="320" height="320" fill={`url(#${patternId})`} />

        {/* Outer clean hairline border */}
        <rect
          x="12"
          y="12"
          width="296"
          height="296"
          fill="none"
          stroke={palette.border}
          strokeWidth="1.1"
          opacity="0.82"
        />

        {/* Architectural Pointed Islamic Mihrab Arch (Double Line) */}
        <path
          d="M 28,289 L 28,96 C 28,61 114,49 160,35 C 206,49 292,61 292,96 L 292,289 Z"
          fill={card.isLight ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.025)'}
          stroke={palette.border}
          strokeWidth="1.2"
          opacity="0.92"
        />
        <path
          d="M 33,284 L 33,99 C 33,67 116,55 160,41 C 204,55 287,67 287,99 L 287,284 Z"
          fill="none"
          stroke={palette.border}
          strokeWidth="0.65"
          opacity="0.45"
        />

        {/* Arch base foot diamonds */}
        <polygon points="28,286.5 30.5,289 28,291.5 25.5,289" fill={palette.border} />
        <polygon points="292,286.5 294.5,289 292,291.5 289.5,289" fill={palette.border} />

        <CrownEmblemSvg card={card} />
        <CornerMedallionsSvg
          stroke={palette.border}
          fillTop={palette.bgTop}
          fillBottom={palette.bgBottom}
        />
      </svg>

      {/* Top Kicker & Bold Classic Amiri Headline */}
      <div className="relative z-10 flex flex-col items-center gap-1.5">
        <div
          className="font-cairo text-[9px] font-semibold tracking-wide inline-flex items-center gap-1.5 leading-none"
          style={{ color: palette.muted }}
        >
          <span className="w-3 h-px opacity-55" style={{ backgroundColor: palette.border }} aria-hidden="true" />
          <span>{card.kicker}</span>
          <span className="w-3 h-px opacity-55" style={{ backgroundColor: palette.border }} aria-hidden="true" />
        </div>
        <h3
          className="font-amiri text-[19px] sm:text-[20px] font-bold leading-[1.45] pt-0.5"
          style={{ color: palette.accent }}
        >
          {card.title}
        </h3>
        <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
          <span className="h-px w-10 opacity-55" style={{ backgroundColor: palette.border }} />
          <span
            className="w-1.5 h-1.5 rotate-45 inline-block"
            style={{ backgroundColor: palette.border }}
          />
          <span className="h-px w-10 opacity-55" style={{ backgroundColor: palette.border }} />
        </div>
      </div>

      {/* Main Message in Vocalized Amiri */}
      <div className="relative z-10 my-auto pt-1">
        <p
          className="font-amiri text-[12.5px] sm:text-[13px] leading-[1.95] line-clamp-3"
          style={{ color: palette.text }}
        >
          {card.text}
        </p>
        <div
          className="font-cairo text-[9px] font-medium mt-2 opacity-90 leading-snug"
          style={{ color: palette.muted }}
        >
          {card.reference}
        </div>
      </div>

      {/* Bottom Seal Notch breaking the outer bottom frame */}
      <div className="absolute bottom-[3px] inset-x-0 z-10 flex items-center justify-center gap-1.5">
        <span
          className="w-1.5 h-1.5 rotate-45 inline-block"
          style={{ backgroundColor: palette.border }}
          aria-hidden="true"
        />
        <span
          className="px-4 py-[1px] rounded-full font-amiri text-[11.5px] font-bold border leading-tight"
          style={{
            color: palette.watermark,
            borderColor: palette.border,
            backgroundColor: palette.bgBottom,
          }}
        >
          مشكاة
        </span>
        <span
          className="w-1.5 h-1.5 rotate-45 inline-block"
          style={{ backgroundColor: palette.border }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
