import { DuaItem } from '../types';

export type CardTheme = 'emerald' | 'midnight' | 'parchment';

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function renderDuaCardToCanvas(
  canvas: HTMLCanvasElement,
  dua: DuaItem,
  theme: CardTheme
): void {
  const width = 1080;
  const height = 1080;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palettes = {
    emerald: {
      bgTop: '#0B3A2E',
      bgBottom: '#06241C',
      border: '#C9A255',
      text: '#FAF5E8',
      muted: '#C8B992',
      accent: '#D4AF5A',
    },
    midnight: {
      bgTop: '#0E1924',
      bgBottom: '#070D14',
      border: '#C9A255',
      text: '#F3EFE6',
      muted: '#A0B0BF',
      accent: '#DFBE72',
    },
    parchment: {
      bgTop: '#FCF8EE',
      bgBottom: '#EFE6D2',
      border: '#8E6A28',
      text: '#142E25',
      muted: '#5A625B',
      accent: '#0D4A3A',
    },
  };

  const p = palettes[theme];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, p.bgTop);
  grad.addColorStop(1, p.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric dot pattern
  ctx.fillStyle = p.border;
  ctx.globalAlpha = 0.08;
  for (let x = 40; x < width; x += 48) {
    for (let y = 40; y < height; y += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Double ornament frame
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, width - 144, height - 144);
  ctx.globalAlpha = 1;

  // Top ornamental diamond
  const drawDiamond = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fillStyle = p.border;
    ctx.fill();
  };
  drawDiamond(width / 2, 130, 8);
  ctx.strokeStyle = p.border;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 130);
  ctx.lineTo(width / 2 - 22, 130);
  ctx.moveTo(width / 2 + 22, 130);
  ctx.lineTo(width / 2 + 120, 130);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';

  // Title kicker
  ctx.fillStyle = p.accent;
  ctx.font = '600 32px "Cairo", system-ui, sans-serif';
  ctx.fillText(dua.title, width / 2, 200);

  // Main Dua text
  const fontSize = dua.text.length > 220 ? 44 : dua.text.length > 140 ? 52 : 60;
  ctx.fillStyle = p.text;
  ctx.font = `400 ${fontSize}px "Amiri", "Traditional Arabic", serif`;
  const lines = wrapArabicLines(ctx, `« ${dua.text} »`, width - 220);
  const lineHeight = fontSize * 1.7;
  const totalHeight = lines.length * lineHeight;
  let startY = (height - totalHeight) / 2 + fontSize * 0.4;

  for (const line of lines) {
    ctx.fillText(line, width / 2, startY);
    startY += lineHeight;
  }

  // Source citation
  ctx.fillStyle = p.muted;
  ctx.font = '500 26px "Cairo", system-ui, sans-serif';
  ctx.fillText(dua.source, width / 2, height - 195);

  // Footer watermark brand
  drawDiamond(width / 2, height - 140, 5);
  ctx.fillStyle = p.accent;
  ctx.font = '700 24px "Amiri", serif';
  ctx.fillText('مشكاة · الموسوعة الإسلامية الشاملة', width / 2, height - 102);
}
