import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_THEME_PRESETS,
  GREETING_CARDS,
  NAME_FONT_OPTIONS,
} from '../data/greetingCards';
import {
  buildCardShareText,
  buildDownloadFilename,
  buildWhatsappShareUrl,
  getCardDimensions,
  resolveCardTheme,
  resolveNameFontFamily,
  resolveNameHex,
  wrapWordsByWidth,
} from './greetingCardCanvas';

test('greeting cards seed contains 20 unique cards with 5 per category', () => {
  assert.equal(GREETING_CARDS.length, 20);
  const ids = new Set(GREETING_CARDS.map((c) => c.id));
  assert.equal(ids.size, 20);

  const counts = { ramadan: 0, eid: 0, friday: 0, general: 0 };
  for (const card of GREETING_CARDS) {
    counts[card.category] += 1;
    assert.ok(card.title.trim().length > 0);
    assert.ok(card.text.trim().length > 0);
    assert.ok(card.reference.trim().length > 0);
  }
  assert.deepEqual(counts, { ramadan: 5, eid: 5, friday: 5, general: 5 });
});

test('exposes luxury theme presets and site native Amiri and Cairo font options', () => {
  assert.equal(CARD_THEME_PRESETS.length, 3);
  assert.deepEqual(
    CARD_THEME_PRESETS.map((t) => t.id),
    ['royal-emerald', 'midnight-navy', 'warm-ivory']
  );

  assert.equal(NAME_FONT_OPTIONS.length, 3);
  assert.ok(resolveNameFontFamily('amiri-bold').includes('Amiri'));
  assert.ok(resolveNameFontFamily('amiri-classic').includes('Amiri'));
  assert.ok(resolveNameFontFamily('cairo').includes('Cairo'));

  const eidCard = GREETING_CARDS.find((c) => c.id === 'eid-fitr-parchment')!;
  assert.equal(resolveCardTheme(eidCard, 'original').isLight, true);
  assert.equal(resolveCardTheme(eidCard, 'royal-emerald').palette.bgTop, '#022c22');
  assert.equal(resolveCardTheme(eidCard, 'midnight-navy').palette.bgTop, '#0f172a');
  assert.equal(resolveCardTheme(eidCard, 'warm-ivory').isLight, true);
});

test('returns exact export dimensions and builds share helpers', () => {
  assert.deepEqual(getCardDimensions('square'), { width: 1080, height: 1080 });
  assert.deepEqual(getCardDimensions('story'), { width: 1080, height: 1920 });

  const card = GREETING_CARDS[0];
  assert.equal(buildDownloadFilename(card, 'story'), `mishkat-${card.id}-1080x1920.png`);

  const shareText = buildCardShareText(card, 'أحمد مختار', 'from');
  assert.ok(shareText.includes('أحمد مختار'));
  assert.ok(shareText.includes('مشكاة'));
  assert.ok(buildWhatsappShareUrl(shareText).startsWith('https://wa.me/?text='));

  assert.equal(resolveNameHex('gold', false), '#F6D98B');
  assert.equal(resolveNameHex('gold', true), '#9A6316');
  assert.equal(resolveNameHex('white'), '#FFFFFF');
  assert.equal(resolveNameHex('black'), '#111827');

  const lines = wrapWordsByWidth(['اللهم', 'بلغنا', 'رمضان', 'بالخير'], 14, (s) => s.length);
  assert.ok(lines.length >= 2);
  assert.equal(lines.join(' '), 'اللهم بلغنا رمضان بالخير');
});
