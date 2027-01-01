import {
  GreetingCard,
  GreetingCardNameColor,
  GreetingCardNameFont,
  GreetingCardSize,
  GreetingCardThemeId,
} from '../types';
import { GREETING_NAME_FONTS, resolveCardPalette } from '../utils/greetingCardCanvas';

interface GreetingCardPreviewProps {
  card: GreetingCard;
  senderName?: string;
  size?: GreetingCardSize;
  nameColor?: GreetingCardNameColor;
  nameFont?: GreetingCardNameFont;
  nameSizePx?: number;
  themeId?: GreetingCardThemeId;
  className?: string;
}

export function GreetingCardPreview({
  card,
  senderName = '',
  size = 'square',
  nameColor,
  nameFont = 'amiri-bold',
  nameSizePx = 22,
  themeId = 'original',
  className = '',
}: GreetingCardPreviewProps) {
  const { palette, isLight } = resolveCardPalette(card, themeId);
  const resolvedColor = nameColor ?? card.defaultNameColor;
  const colorHex =
    resolvedColor === 'gold'
      ? isLight
        ? '#0D4A3A'
        : '#E5C57B'
      : resolvedColor === 'white'
      ? '#FAF7F0'
      : '#17201C';

  const fontCfg =
    GREETING_NAME_FONTS.find((f) => f.id === nameFont) ?? GREETING_NAME_FONTS[0];
  const isStory = size === 'story';
  const showLanterns = card.category === 'ramadan' || card.motif === 'lantern';

  return (
    <div
      dir="rtl"
      style={{
        background: `linear-gradient(160deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
        color: palette.text,
      }}
      className={`relative overflow-hidden select-none flex flex-col items-center text-center ${
        isStory ? 'aspect-[9/16] px-6 pt-8 pb-12 justify-between' : 'aspect-square px-5 pt-4 pb-8 justify-center'
      } ${className}`}
    >
      {/* Subtle geometric lattice overlay */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(${isLight ? 'rgba(13,74,58,0.08)' : 'rgba(229,197,123,0.1)'} 1px, transparent 1px)`,
          backgroundSize: '20px 20px',
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Soft radial center glow */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${palette.bgRadial} 0%, transparent 66%)`,
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Subtle hanging lanterns (Ramadan cards) */}
      {showLanterns && (
        <svg
          aria-hidden="true"
          viewBox="0 0 300 110"
          className="absolute inset-x-0 top-0 w-full h-24 pointer-events-none opacity-40"
          fill="none"
        >
          <g stroke={palette.accent} strokeWidth="1.2">
            <line x1="48" y1="0" x2="48" y2="34" />
            <polygon points="40,34 56,34 60,46 56,60 40,60 36,46" fill={palette.accent} fillOpacity="0.16" />
            <line x1="48" y1="60" x2="48" y2="66" />
            <line x1="252" y1="0" x2="252" y2="34" />
            <polygon points="244,34 260,34 264,46 260,60 244,60 240,46" fill={palette.accent} fillOpacity="0.16" />
            <line x1="252" y1="60" x2="252" y2="66" />
            <line x1="88" y1="0" x2="88" y2="18" />
            <circle cx="88" cy="24" r="5" fill={palette.accent} fillOpacity="0.2" />
            <line x1="212" y1="0" x2="212" y2="18" />
            <circle cx="212" cy="24" r="5" fill={palette.accent} fillOpacity="0.2" />
          </g>
        </svg>
      )}

      {/* Subtle central rosette (Friday cards) */}
      {card.category === 'friday' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 pointer-events-none opacity-10"
          fill="none"
        >
          <circle cx="100" cy="100" r="80" stroke={palette.accent} strokeWidth="1.2" />
          <rect x="44" y="44" width="112" height="112" stroke={palette.accent} strokeWidth="1.2" />
          <rect
            x="44"
            y="44"
            width="112"
            height="112"
            transform="rotate(45 100 100)"
            stroke={palette.accent}
            strokeWidth="1.2"
          />
        </svg>
      )}

      {/* Outer Frame */}
      <div
        aria-hidden="true"
        style={{ borderColor: palette.border }}
        className="absolute inset-2.5 border pointer-events-none"
      />
      {/* Inner Frame */}
      <div
        aria-hidden="true"
        style={{ borderColor: palette.border }}
        className="absolute inset-4 border pointer-events-none opacity-75"
      />

      {/* Corner Diamond Ornaments */}
      {[
        'top-[6px] right-[6px]',
        'top-[6px] left-[6px]',
        'bottom-[6px] right-[6px]',
        'bottom-[6px] left-[6px]',
      ].map((pos, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{ borderColor: palette.accent, backgroundColor: palette.bgBottom }}
          className={`absolute w-2.5 h-2.5 rotate-45 border pointer-events-none ${pos}`}
        />
      ))}

      {/* Inner Corner L-Brackets */}
      {[
        'top-4 right-4 border-t-2 border-r-2',
        'top-4 left-4 border-t-2 border-l-2',
        'bottom-4 right-4 border-b-2 border-r-2',
        'bottom-4 left-4 border-b-2 border-l-2',
      ].map((pos, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{ borderColor: palette.accent }}
          className={`absolute w-4 h-4 pointer-events-none ${pos}`}
        />
      ))}

      {/* Top Crescent + Mihrab Arch */}
      <div className={`relative z-10 flex flex-col items-center w-full ${isStory ? 'pt-2' : ''}`}>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 62"
          className={isStory ? 'w-44 h-12' : 'w-40 h-9'}
          fill="none"
        >
          <path
            d="M18 58 Q18 16 120 10 Q222 16 222 58"
            stroke={palette.border}
            strokeWidth="1.2"
            opacity="0.7"
          />
          <path
            d="M123 18a11 11 0 1 0 0 20 8.8 8.8 0 1 1 0-20z"
            fill={palette.accent}
          />
          <circle cx="127" cy="24" r="2" fill={palette.accent} />
        </svg>

        <p
          style={{ color: palette.accent }}
          className="font-sans text-[10px] font-semibold -mt-2 flex items-center gap-1.5"
        >
          <span className="w-4 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
          <span>{card.kicker}</span>
          <span className="w-4 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
        </p>

        <h3
          style={{ color: palette.accent }}
          className={`font-serif font-bold leading-snug mt-0.5 ${
            isStory ? 'text-[26px]' : 'text-[20px] sm:text-[23px]'
          }`}
        >
          {card.title}
        </h3>

        <div className="flex items-center gap-1.5 my-1.5">
          <span className="w-8 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
          <span
            className="w-1.5 h-1.5 rotate-45"
            style={{ backgroundColor: palette.accent }}
          />
          <span className="w-8 h-[1px] opacity-60" style={{ backgroundColor: palette.accent }} />
        </div>
      </div>

      {/* Body Text & Reference */}
      <div className={`relative z-10 flex flex-col items-center justify-center px-2 ${isStory ? 'flex-1' : 'mt-1'}`}>
        <p
          className={`font-serif max-w-[30ch] ${
            isStory ? 'text-[14px] leading-[1.9]' : 'text-[12px] sm:text-[12.5px] leading-[1.68]'
          }`}
        >
          {card.text}
        </p>
        <p
          style={{ color: palette.muted }}
          className="font-sans text-[9.5px] sm:text-[10px] mt-1.5"
        >
          {card.reference}
        </p>

        {senderName.trim() && (
          <div className={isStory ? 'mt-4' : 'mt-2'}>
            <div style={{ color: palette.muted }} className="font-sans text-[9px]">
              إهداء من
            </div>
            <div
              style={{
                color: colorHex,
                fontFamily: fontCfg.family,
                fontWeight: fontCfg.weight,
                fontSize: `${nameSizePx}px`,
              }}
              className="leading-tight mt-0.5"
            >
              {senderName}
            </div>
          </div>
        )}
      </div>

      {/* Ornamental Bottom Mishkat Cartouche (anchored centered on the inner border) */}
      <div className="absolute bottom-[7px] left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-1.5">
        <span
          className="w-1.5 h-1.5 rotate-45"
          style={{ backgroundColor: palette.accent }}
        />
        <span
          style={{
            borderColor: palette.accent,
            color: palette.watermark,
            backgroundColor: palette.bgBottom,
          }}
          className="px-4 py-0.5 rounded-full border text-[10px] font-bold tracking-wide leading-none whitespace-nowrap"
        >
          مشكاة
        </span>
        <span
          className="w-1.5 h-1.5 rotate-45"
          style={{ backgroundColor: palette.accent }}
        />
      </div>
    </div>
  );
}
