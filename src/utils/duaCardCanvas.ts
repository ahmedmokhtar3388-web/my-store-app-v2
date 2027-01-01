import { DuaItem } from '../types';

export async function downloadDuaCard(dua: DuaItem): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#022C22');
  grad.addColorStop(1, '#064E3B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(212, 175, 90, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(52, 52, width - 104, height - 104);
  ctx.lineWidth = 1.25;
  ctx.strokeRect(74, 74, width - 148, height - 148);

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#D4AF5A';
  ctx.font = "600 30px 'Cairo', sans-serif";
  ctx.fillText(dua.title, width / 2, 200);

  ctx.fillStyle = '#FAF7F0';
  ctx.font = "400 46px 'Amiri', Georgia, serif";
  const words = dua.text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > width - 220 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineHeight = 84;
  let y = height / 2 - (lines.length * lineHeight) / 2 + lineHeight / 2;
  for (const l of lines) {
    ctx.fillText(l, width / 2, y);
    y += lineHeight;
  }

  ctx.fillStyle = '#C8DDD5';
  ctx.font = "500 26px 'Cairo', sans-serif";
  ctx.fillText(dua.source, width / 2, height - 180);

  ctx.fillStyle = 'rgba(250, 247, 240, 0.55)';
  ctx.font = "600 22px 'Cairo', sans-serif";
  ctx.fillText('مشكاة — الأدعية الجامعة', width / 2, height - 116);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mishkat-dua-${dua.id}.png`;
  a.click();
  URL.revokeObjectURL(url);
}
