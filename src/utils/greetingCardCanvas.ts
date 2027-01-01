import {
  GreetingCard,
  GreetingCardNameColor,
  GreetingCardNameFont,
  GreetingCardPalette,
  GreetingCardSize,
  GreetingCardThemeId,
} from '../types';

export interface ThemePreset {
  id: GreetingCardThemeId;
  label: string;
  palette?: GreetingCardPalette;
  isLight?: boolean;
}

export const GREETING_CARD_THEMES: ThemePreset[] = [
  { id: 'original', label: 'التصميم الأصلي' },
  {
    id: 'royal-emerald',
    label: 'أخضر زمردي ملكي',
    palette: {
      bgTop: '#022C22',
      bgBottom: '#064E3B',
      bgRadial: 'rgba(217, 168, 78, 0.16)',
      border: 'rgba(217, 168, 78, 0.55)',
      accent: '#D4AF5A',
      text: '#FAF7F0',
      muted: '#C8DDD5',
      watermark: 'rgba(250, 247, 240, 0.55)',
    },
  },
  {
    id: 'midnight-navy',
    label: 'كحلي ليلي فاخر',
    palette: {
      bgTop: '#0F172A',
      bgBottom: '#1E3A8A',
      bgRadial: 'rgba(212, 175, 90, 0.14)',
      border: 'rgba(212, 175, 90, 0.52)',
      accent: '#E2C275',
      text: '#F8FAFC',
      muted: '#CBD5E1',
      watermark: 'rgba(248, 250, 252, 0.52)',
    },
  },
  {
    id: 'warm-ivory',
    label: 'عاجي دافئ كلاسيكي',
    isLight: true,
    palette: {
      bgTop: '#FEFCE8',
      bgBottom: '#F5EFE0',
      bgRadial: 'rgba(13, 74, 58, 0.08)',
      border: 'rgba(166, 124, 50, 0.55)',
      accent: '#0D4A3A',
      text: '#17201C',
      muted: '#57635C',
      watermark: 'rgba(13, 74, 58, 0.45)',
    },
  },
];

export const GREETING_NAME_FONTS: { id: GreetingCardNameFont; label: string; family: string; weight: string }[] = [
  { id: 'amiri-bold', label: 'أميري عريض', family: "'Amiri', Georgia, serif", weight: '700' },
  { id: 'amiri-classic', label: 'أميري كلاسيكي', family: "'Amiri', Georgia, serif", weight: '400' },
  { id: 'cairo', label: 'كايرو عصري', family: "'Cairo', system-ui, sans-serif", weight: '700' },
];

export const GREETING_NAME_COLORS: { id: GreetingCardNameColor; label: string; hex: string }[] = [
  { id: 'gold', label: 'ذهبي', hex: '#D4AF5A' },
  { id: 'white', label: 'أبيض', hex: '#FAF7F0' },
  { id: 'black', label: 'داكن', hex: '#17201C' },
];

export function getExportDimensions(size: GreetingCardSize): { width: number; height: number } {
  return size === 'story' ? { width: 1080, height: 1920 } : { width: 1080, height: 1080 };
}

export function resolveCardPalette(card: GreetingCard, themeId: GreetingCardThemeId): { palette: GreetingCardPalette; isLight: boolean } {
  const preset = GREETING_CARD_THEMES.find((t) => t.id === themeId);
  if (preset && preset.palette) {
    return { palette: preset.palette, isLight: Boolean(preset.isLight) };
  }
  return { palette: card.palette, isLight: Boolean(card.isLight) };
}

export function buildShareMessage(card: GreetingCard, senderName: string): string {
  const nameLine = senderName.trim() ? `\n— مع أطيب التهاني من: ${senderName.trim()}` : '';
  return `${card.title}\n${card.text}${nameLine}\n(منصة مشكاة)`;
}

export function buildWhatsAppShareUrl(card: GreetingCard, senderName: string): string {
  return `https://wa.me/?text=${encodeURIComponent(buildShareMessage(card, senderName))}`;
}

function wrapArabicText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderGreetingCardToBlob(options: {
  card: GreetingCard;
  senderName: string;
  size: GreetingCardSize;
  nameColor: GreetingCardNameColor;
  nameFont: GreetingCardNameFont;
  themeId: GreetingCardThemeId;
  nameSizeScale?: number;
}): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { width, height } = getExportDimensions(options.size);
  const { palette, isLight } = resolveCardPalette(options.card, options.themeId);
  const isStory = options.size === 'story';
  const nameScale = options.nameSizeScale ?? 1;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Rich gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft radial light glow
  const rad = ctx.createRadialGradient(width / 2, height * 0.42, 40, width / 2, height * 0.42, width * 0.72);
  rad.addColorStop(0, palette.bgRadial);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric lattice dots
  ctx.save();
  ctx.fillStyle = isLight ? 'rgba(13, 74, 58, 0.06)' : 'rgba(229, 197, 123, 0.08)';
  for (let x = 44; x < width; x += 64) {
    for (let y = 44; y < height; y += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Subtle hanging lanterns on Ramadan cards
  if (options.card.category === 'ramadan' || options.card.motif === 'lantern') {
    ctx.save();
    ctx.strokeStyle = palette.accent;
    ctx.fillStyle = palette.accent;
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = 2.5;
    for (const lx of [165, width - 165]) {
      ctx.beginPath();
      ctx.moveTo(lx, 48);
      ctx.lineTo(lx, 175);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx - 24, 175);
      ctx.lineTo(lx + 24, 175);
      ctx.lineTo(lx + 34, 215);
      ctx.lineTo(lx + 22, 260);
      ctx.lineTo(lx - 22, 260);
      ctx.lineTo(lx - 34, 215);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.14;
      ctx.fill();
      ctx.globalAlpha = 0.32;
    }
    ctx.restore();
  }

  // Double geometric borders
  const outer = 46;
  const inner = 70;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(outer, outer, width - outer * 2, height - outer * 2);

  ctx.lineWidth = 1.4;
  ctx.strokeRect(inner, inner, width - inner * 2, height - inner * 2);

  // Corner brackets + diamond accents
  const cornerLen = 40;
  const corners = [
    [inner, inner, 1, 1],
    [width - inner, inner, -1, 1],
    [inner, height - inner, 1, -1],
    [width - inner, height - inner, -1, -1],
  ];
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3.2;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  // Outer corner diamonds
  const outerCorners = [
    [outer, outer],
    [width - outer, outer],
    [outer, height - outer],
    [width - outer, height - outer],
  ];
  for (const [ox, oy] of outerCorners) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = palette.bgBottom;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-10, -10, 20, 20);
    ctx.strokeRect(-10, -10, 20, 20);
    ctx.restore();
  }

  // Mihrab arch top ornament
  const archTop = isStory ? 210 : 122;
  const archWidth = isStory ? 580 : 520;
  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - archWidth / 2, archTop + 140);
  ctx.quadraticCurveTo(width / 2 - archWidth / 2, archTop + 20, width / 2, archTop);
  ctx.quadraticCurveTo(width / 2 + archWidth / 2, archTop + 20, width / 2 + archWidth / 2, archTop + 140);
  ctx.stroke();

  // Crescent icon
  const moonY = archTop + 42;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(width / 2, moonY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.bgTop;
  ctx.beginPath();
  ctx.arc(width / 2 + 10, moonY - 5, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Kicker
  ctx.fillStyle = palette.accent;
  ctx.font = `600 ${isStory ? 32 : 26}px 'Cairo', sans-serif`;
  ctx.fillText(`— ${options.card.kicker} —`, width / 2, isStory ? 355 : 230);

  // Card Title
  ctx.fillStyle = palette.accent;
  ctx.font = `700 ${isStory ? 84 : 68}px 'Amiri', Georgia, serif`;
  ctx.fillText(options.card.title, width / 2, isStory ? 460 : 320);

  // Decorative diamond divider
  const divY = isStory ? 545 : 392;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 150, divY);
  ctx.lineTo(width / 2 - 18, divY);
  ctx.moveTo(width / 2 + 18, divY);
  ctx.lineTo(width / 2 + 150, divY);
  ctx.stroke();
  ctx.save();
  ctx.translate(width / 2, divY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();

  // Body Text
  const bodySize = isStory ? 52 : 42;
  ctx.font = `400 ${bodySize}px 'Amiri', Georgia, serif`;
  ctx.fillStyle = palette.text;
  const maxWidth = width - 220;
  const lines = wrapArabicText(ctx, options.card.text, maxWidth);
  const lineHeight = bodySize * 1.85;
  const totalHeight = lines.length * lineHeight;
  const centerY = isStory ? height * 0.49 : height * 0.56;
  let y = centerY - totalHeight / 2 + lineHeight / 2;
  for (const line of lines) {
    ctx.fillText(line, width / 2, y);
    y += lineHeight;
  }

  // Reference
  ctx.font = `500 ${isStory ? 28 : 24}px 'Cairo', sans-serif`;
  ctx.fillStyle = palette.muted;
  ctx.fillText(options.card.reference, width / 2, y + 32);

  // Sender Name
  const nameText = options.senderName.trim();
  const fontCfg = GREETING_NAME_FONTS.find((f) => f.id === options.nameFont) ?? GREETING_NAME_FONTS[0];
  const colorHex =
    options.nameColor === 'gold'
      ? isLight
        ? '#0D4A3A'
        : '#E5C57B'
      : options.nameColor === 'white'
      ? '#FAF7F0'
      : '#17201C';

  if (nameText) {
    const nameY = isStory ? height - 320 : height - 188;
    ctx.font = `400 ${isStory ? 26 : 22}px 'Cairo', sans-serif`;
    ctx.fillStyle = palette.muted;
    ctx.fillText('إهداء من', width / 2, nameY - 52);
    const px = Math.round((isStory ? 62 : 52) * nameScale);
    ctx.font = `${fontCfg.weight} ${px}px ${fontCfg.family}`;
    ctx.fillStyle = colorHex;
    ctx.fillText(nameText, width / 2, nameY);
  }

  // Ornamental Bottom Mishkat Cartouche
  const badgeY = height - inner;
  const bw = 176;
  const bh = 46;
  ctx.save();
  ctx.fillStyle = palette.bgBottom;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(width / 2 - bw / 2, badgeY - bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.watermark;
  ctx.font = "700 24px 'Cairo', sans-serif";
  ctx.fillText('مشكاة', width / 2, badgeY + 1);
  ctx.restore();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export greeting card image'));
    }, 'image/png');
  });
}
