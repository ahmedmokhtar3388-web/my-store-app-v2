import {
  GreetingCard,
  GreetingCardNameColor,
  GreetingCardNameFont,
  GreetingCardPalette,
  GreetingCardSize,
  GreetingCardThemeId,
} from '../types';
import {
  CARD_THEME_PRESETS,
  NAME_FONT_OPTIONS,
  NAME_PREFIX_OPTIONS,
  NamePrefixId,
} from '../data/greetingCards';

export interface CardRenderOptions {
  size: GreetingCardSize;
  recipientName: string;
  nameColor: GreetingCardNameColor;
  nameFont: GreetingCardNameFont;
  nameFontSize: number; // slider value for 1080px canvas width (28..76)
  namePrefixId: NamePrefixId;
  themeId: GreetingCardThemeId;
}

export function getCardDimensions(size: GreetingCardSize): { width: number; height: number } {
  if (size === 'story') {
    return { width: 1080, height: 1920 };
  }
  return { width: 1080, height: 1080 };
}

export function resolveCardTheme(
  card: GreetingCard,
  themeId: GreetingCardThemeId
): { palette: GreetingCardPalette; isLight: boolean } {
  if (themeId === 'original') {
    return { palette: card.palette, isLight: Boolean(card.isLight) };
  }
  const preset = CARD_THEME_PRESETS.find((t) => t.id === themeId);
  if (!preset) {
    return { palette: card.palette, isLight: Boolean(card.isLight) };
  }
  return { palette: preset.palette, isLight: preset.isLight };
}

export function resolveNameFontFamily(fontId: GreetingCardNameFont): string {
  return (
    NAME_FONT_OPTIONS.find((f) => f.id === fontId)?.cssFamily ??
    '"Amiri", "Traditional Arabic", serif'
  );
}

export function resolveNameCanvasFont(fontId: GreetingCardNameFont, sizePx: number): string {
  const option = NAME_FONT_OPTIONS.find((f) => f.id === fontId) ?? NAME_FONT_OPTIONS[0];
  return `${option.canvasWeightStyle} ${sizePx}px ${option.cssFamily}`;
}

export function resolveNameHex(
  nameColor: GreetingCardNameColor,
  isLightCard?: boolean
): string {
  if (nameColor === 'gold') return isLightCard ? '#9A6316' : '#F6D98B';
  if (nameColor === 'white') return '#FFFFFF';
  return '#111827';
}

export function buildDownloadFilename(card: GreetingCard, size: GreetingCardSize): string {
  const suffix = size === 'story' ? '1080x1920' : '1080x1080';
  return `mishkat-${card.id}-${suffix}.png`;
}

export function buildCardShareText(
  card: GreetingCard,
  recipientName: string,
  namePrefixId: NamePrefixId
): string {
  const trimmed = recipientName.trim();
  const prefixObj = NAME_PREFIX_OPTIONS.find((p) => p.id === namePrefixId);
  const parts = [card.title, '', card.text, card.reference];
  if (trimmed) {
    parts.push('', prefixObj?.prefix ? `${prefixObj.prefix} ${trimmed}` : trimmed);
  }
  parts.push('', '— عبر منصة مشكاة الإسلامية');
  return parts.join('\n');
}

export function buildWhatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function wrapWordsByWidth(
  words: string[],
  maxWidth: number,
  measure: (text: string) => number
): string[] {
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!word) continue;
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function ensureCardFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 52px "Amiri"'),
      document.fonts.load('700 64px "Amiri"'),
      document.fonts.load('italic 400 48px "Amiri"'),
      document.fonts.load('400 24px "Cairo"'),
      document.fonts.load('500 24px "Cairo"'),
      document.fonts.load('600 26px "Cairo"'),
      document.fonts.load('700 32px "Cairo"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Graceful fallback if browser skips font loading
  }
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  mode: 'fill' | 'stroke',
  color: string,
  alpha = 1,
  lineWidth = 2
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const angle = (Math.PI * i) / 8 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (mode === 'fill') {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  mode: 'fill' | 'stroke' = 'fill',
  lineWidth = 1.6
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  if (mode === 'fill') {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function traceMihrabArchPath(
  ctx: CanvasRenderingContext2D,
  left: number,
  right: number,
  top: number,
  shoulderY: number,
  bottom: number
) {
  const cx = (left + right) / 2;
  const halfW = (right - left) / 2;
  const crownH = shoulderY - top;

  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, shoulderY);
  // Left gracefully pointed ogee curve to apex
  ctx.bezierCurveTo(
    left,
    top + crownH * 0.42,
    cx - halfW * 0.34,
    top + crownH * 0.24,
    cx,
    top
  );
  // Right symmetrical ogee curve down to shoulder
  ctx.bezierCurveTo(
    cx + halfW * 0.34,
    top + crownH * 0.24,
    right,
    top + crownH * 0.42,
    right,
    shoulderY
  );
  ctx.lineTo(right, bottom);
  ctx.closePath();
}

function drawSubtleArabesquePattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string,
  isLight: boolean
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = isLight ? 0.055 : 0.048;
  ctx.lineWidth = 1.25;

  const tile = 132;
  for (let gx = tile / 2; gx < width + tile; gx += tile) {
    for (let gy = tile / 2; gy < height + tile; gy += tile) {
      ctx.beginPath();
      ctx.rect(gx - 28, gy - 28, 56, 56);
      ctx.stroke();

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.rect(-28, -28, 56, 56);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(gx, gy, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCornerMedallion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  fillBg: string
) {
  ctx.save();
  ctx.fillStyle = fillBg;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  drawDiamond(ctx, x, y, 10, color, 'stroke', 1.8);
  drawDiamond(ctx, x, y, 4.5, color, 'fill');
  ctx.restore();
}

function drawHangingLantern(
  ctx: CanvasRenderingContext2D,
  lx: number,
  topY: number,
  chainLen: number,
  scale: number,
  borderColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(lx, topY);
  ctx.lineTo(lx, topY + chainLen);
  ctx.stroke();

  const ly = topY + chainLen;
  // Lantern glow
  const glow = ctx.createRadialGradient(lx, ly + 32 * scale, 2, lx, ly + 32 * scale, 46 * scale);
  glow.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
  glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly + 32 * scale, 46 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Top cap
  ctx.fillStyle = borderColor;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(lx - 7 * scale, ly);
  ctx.lineTo(lx + 7 * scale, ly);
  ctx.lineTo(lx + 15 * scale, ly + 12 * scale);
  ctx.lineTo(lx - 15 * scale, ly + 12 * scale);
  ctx.closePath();
  ctx.fill();

  // Hexagonal lantern body
  ctx.fillStyle = 'rgba(245, 208, 120, 0.14)';
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx - 15 * scale, ly + 12 * scale);
  ctx.lineTo(lx + 15 * scale, ly + 12 * scale);
  ctx.lineTo(lx + 20 * scale, ly + 34 * scale);
  ctx.lineTo(lx + 12 * scale, ly + 52 * scale);
  ctx.lineTo(lx - 12 * scale, ly + 52 * scale);
  ctx.lineTo(lx - 20 * scale, ly + 34 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center rib
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(lx, ly + 12 * scale);
  ctx.lineTo(lx, ly + 52 * scale);
  ctx.stroke();

  // Core flame
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.arc(lx, ly + 32 * scale, 5.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Tassel
  ctx.fillStyle = borderColor;
  ctx.beginPath();
  ctx.moveTo(lx - 6 * scale, ly + 52 * scale);
  ctx.lineTo(lx + 6 * scale, ly + 52 * scale);
  ctx.lineTo(lx, ly + 66 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawCrownEmblem(
  ctx: CanvasRenderingContext2D,
  card: GreetingCard,
  palette: GreetingCardPalette,
  width: number,
  height: number,
  archTop: number,
  outerPad: number
) {
  const cx = width / 2;
  const isStory = height > width;
  const { border, accent, bgTop } = palette;

  if (card.category === 'ramadan' || card.motif === 'lantern') {
    // Graceful outer hanging lanterns framing the arch shoulders (never touch text)
    drawHangingLantern(ctx, isStory ? 168 : 162, outerPad, isStory ? 128 : 88, isStory ? 1.0 : 0.88, border, accent);
    drawHangingLantern(ctx, width - (isStory ? 168 : 162), outerPad, isStory ? 128 : 88, isStory ? 1.0 : 0.88, border, accent);
    drawHangingLantern(ctx, isStory ? 250 : 238, outerPad, isStory ? 62 : 42, 0.56, border, accent);
    drawHangingLantern(ctx, width - (isStory ? 250 : 238), outerPad, isStory ? 62 : 42, 0.56, border, accent);

    // Central luminous crescent perched at the arch apex
    const moonY = archTop + 2;
    const r = isStory ? 34 : 30;
    ctx.save();
    const glow = ctx.createRadialGradient(cx, moonY, 6, cx, moonY, r * 2.2);
    glow.addColorStop(0, 'rgba(246, 217, 139, 0.32)');
    glow.addColorStop(1, 'rgba(246, 217, 139, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, moonY, r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, moonY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bgTop;
    ctx.beginPath();
    ctx.arc(cx + r * 0.36, moonY - r * 0.14, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    drawEightPointStar(ctx, cx + r * 0.54, moonY - r * 0.22, r * 0.28, r * 0.12, 'fill', accent, 1);
    ctx.restore();
    return;
  }

  if (card.category === 'eid' || card.motif === 'arch' || card.motif === 'filigree') {
    // Festive golden star crown & symmetrical outer corner stars
    ctx.save();
    ctx.fillStyle = bgTop;
    ctx.beginPath();
    ctx.arc(cx, archTop, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawEightPointStar(ctx, cx, archTop, 26, 11, 'fill', border, 0.96);
    drawEightPointStar(ctx, cx, archTop, 11, 5, 'fill', bgTop, 0.92);
    drawDiamond(ctx, cx, archTop, 4.5, accent, 'fill');

    drawEightPointStar(ctx, cx - 150, archTop + 28, 12, 5, 'fill', accent, 0.72);
    drawEightPointStar(ctx, cx + 150, archTop + 28, 12, 5, 'fill', accent, 0.72);
    drawEightPointStar(ctx, cx - 245, archTop + 62, 7.5, 3.2, 'fill', border, 0.58);
    drawEightPointStar(ctx, cx + 245, archTop + 62, 7.5, 3.2, 'fill', border, 0.58);
    return;
  }

  if (card.category === 'friday' || card.motif === 'rosette' || card.motif === 'sunburst') {
    // Subtle sacred circular halo centered inside the arch
    const haloY = isStory ? height * 0.49 : height * 0.52;
    const r = isStory ? 330 : 285;
    ctx.save();
    ctx.strokeStyle = border;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, haloY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, haloY, r - 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r - 10), haloY + Math.sin(a) * (r - 10), 15, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Rosette crown emblem
    ctx.save();
    ctx.fillStyle = bgTop;
    ctx.beginPath();
    ctx.arc(cx, archTop, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawEightPointStar(ctx, cx, archTop, 26, 14, 'stroke', border, 0.92, 2.2);
    drawEightPointStar(ctx, cx, archTop, 11, 5, 'fill', accent, 0.95);
    return;
  }

  // General Verses & Duas: subtle concentric geometric diamond medallion behind text + apex diamond
  drawEightPointStar(ctx, cx, isStory ? height * 0.49 : height * 0.52, isStory ? 320 : 275, isStory ? 210 : 178, 'stroke', border, 0.085, 1.8);
  ctx.save();
  ctx.fillStyle = bgTop;
  ctx.beginPath();
  ctx.arc(cx, archTop, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawDiamond(ctx, cx, archTop, 20, border, 'stroke', 2);
  drawDiamond(ctx, cx, archTop, 10, accent, 'fill');
}

export function renderGreetingCardToCanvas(
  canvas: HTMLCanvasElement,
  card: GreetingCard,
  options: CardRenderOptions
): void {
  const { width, height } = getCardDimensions(options.size);
  const isStory = options.size === 'story';
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { palette, isLight } = resolveCardTheme(card, options.themeId);
  const cx = width / 2;

  // 1) Rich royal background gradient
  const linGrad = ctx.createLinearGradient(0, 0, width, height);
  linGrad.addColorStop(0, palette.bgTop);
  linGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = linGrad;
  ctx.fillRect(0, 0, width, height);

  // 2) Luminous warm radial glow centered inside the mihrab arch
  const radGrad = ctx.createRadialGradient(
    cx,
    height * (isStory ? 0.48 : 0.5),
    40,
    cx,
    height * (isStory ? 0.48 : 0.5),
    width * 0.72
  );
  radGrad.addColorStop(0, palette.bgRadial);
  radGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, width, height);

  // 3) Subtle translucent Islamic arabesque star pattern
  drawSubtleArabesquePattern(ctx, width, height, palette.border, isLight);

  // 4) Outer clean hairline border
  const outerPad = isStory ? 48 : 40;
  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(outerPad, outerPad, width - outerPad * 2, height - outerPad * 2);
  ctx.restore();

  // Corner diamond medallions on outer frame
  drawCornerMedallion(ctx, outerPad, outerPad, palette.border, palette.bgTop);
  drawCornerMedallion(ctx, width - outerPad, outerPad, palette.border, palette.bgTop);
  drawCornerMedallion(ctx, outerPad, height - outerPad, palette.border, palette.bgBottom);
  drawCornerMedallion(ctx, width - outerPad, height - outerPad, palette.border, palette.bgBottom);

  // 5) Architectural Pointed Islamic Mihrab Arch Inner Frame (Double Line)
  const archLeft = isStory ? 96 : 102;
  const archRight = width - archLeft;
  const archTop = isStory ? 182 : 126;
  const archShoulderY = isStory ? 470 : 320;
  const archBottom = isStory ? height - 134 : height - 104;

  // Very subtle tinted interior inside the arch for layered depth
  ctx.save();
  traceMihrabArchPath(ctx, archLeft, archRight, archTop, archShoulderY, archBottom);
  ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.025)';
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Delicate parallel inner offset arch line
  ctx.save();
  traceMihrabArchPath(
    ctx,
    archLeft + 14,
    archRight - 14,
    archTop + 16,
    archShoulderY + 12,
    archBottom - 12
  );
  ctx.strokeStyle = palette.border;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  // Base finial diamonds anchoring the left & right feet of the arch
  drawDiamond(ctx, archLeft, archBottom, 6, palette.border, 'fill');
  drawDiamond(ctx, archRight, archBottom, 6, palette.border, 'fill');

  // 6) Occasion-specific crown emblem & subtle interior motif
  drawCrownEmblem(ctx, card, palette, width, height, archTop, outerPad);

  // 7) Site-Native Typography Hierarchy (Amiri & Cairo ONLY — RTL centered)
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Kicker with subtle flanking hairline dashes
  const kickerY = isStory ? 412 : 262;
  const kickerFontSize = isStory ? 27 : 23;
  ctx.fillStyle = palette.muted;
  ctx.font = `600 ${kickerFontSize}px "Cairo", system-ui, sans-serif`;
  const kickerW = ctx.measureText(card.kicker).width;
  ctx.fillText(card.kicker, cx, kickerY);

  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - kickerW / 2 - 44, kickerY);
  ctx.lineTo(cx - kickerW / 2 - 14, kickerY);
  ctx.moveTo(cx + kickerW / 2 + 14, kickerY);
  ctx.lineTo(cx + kickerW / 2 + 44, kickerY);
  ctx.stroke();
  ctx.restore();

  // Main greeting headline in bold authentic Amiri (matches site headings)
  const titleY = isStory ? 500 : 338;
  ctx.fillStyle = palette.accent;
  ctx.font = `700 ${isStory ? 72 : 60}px "Amiri", "Traditional Arabic", serif`;
  ctx.fillText(card.title, cx, titleY);

  // Ornamental divider directly beneath headline
  const divY = titleY + (isStory ? 74 : 58);
  ctx.save();
  ctx.strokeStyle = palette.border;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 210, divY);
  ctx.lineTo(cx - 26, divY);
  ctx.moveTo(cx + 26, divY);
  ctx.lineTo(cx + 210, divY);
  ctx.stroke();
  ctx.restore();
  drawEightPointStar(ctx, cx, divY, 10, 4.5, 'fill', palette.border, 0.95);
  drawDiamond(ctx, cx - 214, divY, 3.5, palette.border, 'fill');
  drawDiamond(ctx, cx + 214, divY, 3.5, palette.border, 'fill');

  // Main religious verse / hadith / prayer in classic vocalized Amiri 400
  const textMaxW = width - (isStory ? 310 : 330);
  const baseFontSize =
    card.text.length > 150
      ? isStory
        ? 48
        : 40
      : card.text.length > 90
      ? isStory
        ? 54
        : 44
      : isStory
      ? 60
      : 50;

  ctx.fillStyle = palette.text;
  ctx.font = `400 ${baseFontSize}px "Amiri", "Traditional Arabic", serif`;
  const lines = wrapWordsByWidth(card.text.split(' '), textMaxW, (t) => ctx.measureText(t).width);
  const lineH = baseFontSize * 1.94;
  const blockH = lines.length * lineH;
  const bodyCenterY = isStory ? 950 : 548;
  let y = bodyCenterY - blockH / 2 + lineH / 2;

  for (const line of lines) {
    ctx.fillText(line, cx, y);
    y += lineH;
  }

  // Source / occasion citation in refined Cairo 500
  const refY = Math.max(y + (isStory ? 44 : 24), isStory ? 1235 : 706);
  ctx.fillStyle = palette.muted;
  ctx.font = `500 ${isStory ? 25 : 21}px "Cairo", system-ui, sans-serif`;
  ctx.fillText(card.reference, cx, refY);

  // 8) Personalized user name signature plate inside lower arch
  const trimmedName = options.recipientName.trim();
  const prefixObj = NAME_PREFIX_OPTIONS.find((p) => p.id === options.namePrefixId);
  const nameBoxY = isStory ? 1510 : 836;
  const nameHex = resolveNameHex(options.nameColor, isLight);
  const clampedNameSize = Math.min(76, Math.max(28, options.nameFontSize));
  const scaledNameSize = isStory ? clampedNameSize + 6 : clampedNameSize;

  if (trimmedName) {
    ctx.font = resolveNameCanvasFont(options.nameFont, scaledNameSize);
    const measuredNameW = ctx.measureText(trimmedName).width;
    const plateW = Math.min(archRight - archLeft - 88, Math.max(390, measuredNameW + 130));
    const plateH = prefixObj?.prefix
      ? Math.max(isStory ? 142 : 128, scaledNameSize + (isStory ? 92 : 82))
      : Math.max(isStory ? 104 : 92, scaledNameSize + 48);
    const plateX = cx - plateW / 2;
    const plateY = nameBoxY - plateH / 2;

    ctx.save();
    if (options.nameColor === 'black' && !isLight) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    } else if (isLight && options.nameColor === 'white') {
      ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
    } else {
      ctx.fillStyle = isLight ? 'rgba(6, 78, 59, 0.055)' : 'rgba(255, 255, 255, 0.065)';
    }
    ctx.beginPath();
    ctx.roundRect(plateX, plateY, plateW, plateH, 16);
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    if (prefixObj?.prefix) {
      ctx.fillStyle =
        options.nameColor === 'black' && !isLight
          ? '#374151'
          : isLight && options.nameColor === 'white'
          ? '#DCE7E2'
          : palette.muted;
      ctx.font = `600 ${isStory ? 23 : 19}px "Cairo", system-ui, sans-serif`;
      ctx.fillText(prefixObj.prefix, cx, plateY + (isStory ? 42 : 34));
    }

    ctx.fillStyle = nameHex;
    ctx.font = resolveNameCanvasFont(options.nameFont, scaledNameSize);
    ctx.fillText(
      trimmedName,
      cx,
      prefixObj?.prefix ? plateY + plateH - (scaledNameSize * 0.56 + 16) : nameBoxY
    );
  } else {
    ctx.save();
    ctx.strokeStyle = palette.border;
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 170, nameBoxY);
    ctx.lineTo(cx + 170, nameBoxY);
    ctx.stroke();
    ctx.restore();
  }

  // 9) Signature "مشكاة" seal notch cleanly breaking the bottom outer frame
  const sealY = height - outerPad;
  const sealW = isStory ? 212 : 186;
  const sealH = isStory ? 54 : 46;

  // Mask line underneath the notch
  ctx.save();
  ctx.fillStyle = palette.bgBottom;
  ctx.beginPath();
  ctx.roundRect(cx - sealW / 2 - 14, sealY - sealH / 2 - 2, sealW + 28, sealH + 4, sealH / 2);
  ctx.fill();

  // Golden notch border
  ctx.fillStyle = isLight ? 'rgba(6, 78, 59, 0.06)' : 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.roundRect(cx - sealW / 2, sealY - sealH / 2, sealW, sealH, sealH / 2);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  drawDiamond(ctx, cx - sealW / 2 - 14, sealY, 4.5, palette.border, 'fill');
  drawDiamond(ctx, cx + sealW / 2 + 14, sealY, 4.5, palette.border, 'fill');

  ctx.fillStyle = palette.watermark;
  ctx.font = `700 ${isStory ? 28 : 24}px "Amiri", "Traditional Arabic", serif`;
  ctx.fillText('مشكاة', cx, sealY + 1);
}
