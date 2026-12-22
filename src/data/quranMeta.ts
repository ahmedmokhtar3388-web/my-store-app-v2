import { AyahItem, JuzMeta, SurahMeta } from '../types';
import { RECITERS } from './reciters';

export { RECITERS };

export const ALL_SURAHS: SurahMeta[] = [
  { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah', revelationType: 'Meccan', ayahCount: 7, juz: 1, pageStart: 1 },
  { number: 2, name: 'البقرة', englishName: 'Al-Baqarah', revelationType: 'Medinan', ayahCount: 286, juz: 1, pageStart: 2 },
  { number: 3, name: 'آل عمران', englishName: 'Ali Imran', revelationType: 'Medinan', ayahCount: 200, juz: 3, pageStart: 50 },
  { number: 4, name: 'النساء', englishName: 'An-Nisa', revelationType: 'Medinan', ayahCount: 176, juz: 4, pageStart: 77 },
  { number: 5, name: 'المائدة', englishName: 'Al-Maidah', revelationType: 'Medinan', ayahCount: 120, juz: 6, pageStart: 106 },
  { number: 6, name: 'الأنعام', englishName: 'Al-Anam', revelationType: 'Meccan', ayahCount: 165, juz: 7, pageStart: 128 },
  { number: 7, name: 'الأعراف', englishName: 'Al-Araf', revelationType: 'Meccan', ayahCount: 206, juz: 8, pageStart: 151 },
  { number: 8, name: 'الأنفال', englishName: 'Al-Anfal', revelationType: 'Medinan', ayahCount: 75, juz: 9, pageStart: 177 },
  { number: 9, name: 'التوبة', englishName: 'At-Tawbah', revelationType: 'Medinan', ayahCount: 129, juz: 10, pageStart: 187 },
  { number: 10, name: 'يونس', englishName: 'Yunus', revelationType: 'Meccan', ayahCount: 109, juz: 11, pageStart: 208 },
  { number: 11, name: 'هود', englishName: 'Hud', revelationType: 'Meccan', ayahCount: 123, juz: 11, pageStart: 221 },
  { number: 12, name: 'يوسف', englishName: 'Yusuf', revelationType: 'Meccan', ayahCount: 111, juz: 12, pageStart: 235 },
  { number: 13, name: 'الرعد', englishName: 'Ar-Rad', revelationType: 'Medinan', ayahCount: 43, juz: 13, pageStart: 249 },
  { number: 14, name: 'إبراهيم', englishName: 'Ibrahim', revelationType: 'Meccan', ayahCount: 52, juz: 13, pageStart: 255 },
  { number: 15, name: 'الحجر', englishName: 'Al-Hijr', revelationType: 'Meccan', ayahCount: 99, juz: 14, pageStart: 262 },
  { number: 16, name: 'النحل', englishName: 'An-Nahl', revelationType: 'Meccan', ayahCount: 128, juz: 14, pageStart: 267 },
  { number: 17, name: 'الإسراء', englishName: 'Al-Isra', revelationType: 'Meccan', ayahCount: 111, juz: 15, pageStart: 282 },
  { number: 18, name: 'الكهف', englishName: 'Al-Kahf', revelationType: 'Meccan', ayahCount: 110, juz: 15, pageStart: 293 },
  { number: 19, name: 'مريم', englishName: 'Maryam', revelationType: 'Meccan', ayahCount: 98, juz: 16, pageStart: 305 },
  { number: 20, name: 'طه', englishName: 'Taha', revelationType: 'Meccan', ayahCount: 135, juz: 16, pageStart: 312 },
  { number: 21, name: 'الأنبياء', englishName: 'Al-Anbiya', revelationType: 'Meccan', ayahCount: 112, juz: 17, pageStart: 322 },
  { number: 22, name: 'الحج', englishName: 'Al-Hajj', revelationType: 'Medinan', ayahCount: 78, juz: 17, pageStart: 332 },
  { number: 23, name: 'المؤمنون', englishName: 'Al-Muminun', revelationType: 'Meccan', ayahCount: 118, juz: 18, pageStart: 342 },
  { number: 24, name: 'النور', englishName: 'An-Nur', revelationType: 'Medinan', ayahCount: 64, juz: 18, pageStart: 350 },
  { number: 25, name: 'الفرقان', englishName: 'Al-Furqan', revelationType: 'Meccan', ayahCount: 77, juz: 18, pageStart: 359 },
  { number: 26, name: 'الشعراء', englishName: 'Ash-Shuara', revelationType: 'Meccan', ayahCount: 227, juz: 19, pageStart: 367 },
  { number: 27, name: 'النمل', englishName: 'An-Naml', revelationType: 'Meccan', ayahCount: 93, juz: 19, pageStart: 377 },
  { number: 28, name: 'القصص', englishName: 'Al-Qasas', revelationType: 'Meccan', ayahCount: 88, juz: 20, pageStart: 385 },
  { number: 29, name: 'العنكبوت', englishName: 'Al-Ankabut', revelationType: 'Meccan', ayahCount: 69, juz: 20, pageStart: 396 },
  { number: 30, name: 'الروم', englishName: 'Ar-Rum', revelationType: 'Meccan', ayahCount: 60, juz: 21, pageStart: 404 },
  { number: 31, name: 'لقمان', englishName: 'Luqman', revelationType: 'Meccan', ayahCount: 34, juz: 21, pageStart: 411 },
  { number: 32, name: 'السجدة', englishName: 'As-Sajdah', revelationType: 'Meccan', ayahCount: 30, juz: 21, pageStart: 415 },
  { number: 33, name: 'الأحزاب', englishName: 'Al-Ahzab', revelationType: 'Medinan', ayahCount: 73, juz: 21, pageStart: 418 },
  { number: 34, name: 'سبأ', englishName: 'Saba', revelationType: 'Meccan', ayahCount: 54, juz: 22, pageStart: 428 },
  { number: 35, name: 'فاطر', englishName: 'Fatir', revelationType: 'Meccan', ayahCount: 45, juz: 22, pageStart: 434 },
  { number: 36, name: 'يس', englishName: 'Ya-Sin', revelationType: 'Meccan', ayahCount: 83, juz: 22, pageStart: 440 },
  { number: 37, name: 'الصافات', englishName: 'As-Saffat', revelationType: 'Meccan', ayahCount: 182, juz: 23, pageStart: 446 },
  { number: 38, name: 'ص', englishName: 'Sad', revelationType: 'Meccan', ayahCount: 88, juz: 23, pageStart: 453 },
  { number: 39, name: 'الزمر', englishName: 'Az-Zumar', revelationType: 'Meccan', ayahCount: 75, juz: 23, pageStart: 458 },
  { number: 40, name: 'غافر', englishName: 'Ghafir', revelationType: 'Meccan', ayahCount: 85, juz: 24, pageStart: 467 },
  { number: 41, name: 'فصلت', englishName: 'Fussilat', revelationType: 'Meccan', ayahCount: 54, juz: 24, pageStart: 477 },
  { number: 42, name: 'الشورى', englishName: 'Ash-Shura', revelationType: 'Meccan', ayahCount: 53, juz: 25, pageStart: 483 },
  { number: 43, name: 'الزخرف', englishName: 'Az-Zukhruf', revelationType: 'Meccan', ayahCount: 89, juz: 25, pageStart: 489 },
  { number: 44, name: 'الدخان', englishName: 'Ad-Dukhan', revelationType: 'Meccan', ayahCount: 59, juz: 25, pageStart: 496 },
  { number: 45, name: 'الجاثية', englishName: 'Al-Jathiyah', revelationType: 'Meccan', ayahCount: 37, juz: 25, pageStart: 499 },
  { number: 46, name: 'الأحقاف', englishName: 'Al-Ahqaf', revelationType: 'Meccan', ayahCount: 35, juz: 26, pageStart: 502 },
  { number: 47, name: 'محمد', englishName: 'Muhammad', revelationType: 'Medinan', ayahCount: 38, juz: 26, pageStart: 507 },
  { number: 48, name: 'الفتح', englishName: 'Al-Fath', revelationType: 'Medinan', ayahCount: 29, juz: 26, pageStart: 511 },
  { number: 49, name: 'الحجرات', englishName: 'Al-Hujurat', revelationType: 'Medinan', ayahCount: 18, juz: 26, pageStart: 515 },
  { number: 50, name: 'ق', englishName: 'Qaf', revelationType: 'Meccan', ayahCount: 45, juz: 26, pageStart: 518 },
  { number: 51, name: 'الذاريات', englishName: 'Adh-Dhariyat', revelationType: 'Meccan', ayahCount: 60, juz: 26, pageStart: 520 },
  { number: 52, name: 'الطور', englishName: 'At-Tur', revelationType: 'Meccan', ayahCount: 49, juz: 27, pageStart: 523 },
  { number: 53, name: 'النجم', englishName: 'An-Najm', revelationType: 'Meccan', ayahCount: 62, juz: 27, pageStart: 526 },
  { number: 54, name: 'القمر', englishName: 'Al-Qamar', revelationType: 'Meccan', ayahCount: 55, juz: 27, pageStart: 528 },
  { number: 55, name: 'الرحمن', englishName: 'Ar-Rahman', revelationType: 'Medinan', ayahCount: 78, juz: 27, pageStart: 531 },
  { number: 56, name: 'الواقعة', englishName: 'Al-Waqiah', revelationType: 'Meccan', ayahCount: 96, juz: 27, pageStart: 534 },
  { number: 57, name: 'الحديد', englishName: 'Al-Hadid', revelationType: 'Medinan', ayahCount: 29, juz: 27, pageStart: 537 },
  { number: 58, name: 'المجادلة', englishName: 'Al-Mujadila', revelationType: 'Medinan', ayahCount: 22, juz: 28, pageStart: 542 },
  { number: 59, name: 'الحشر', englishName: 'Al-Hashr', revelationType: 'Medinan', ayahCount: 24, juz: 28, pageStart: 545 },
  { number: 60, name: 'الممتحنة', englishName: 'Al-Mumtahanah', revelationType: 'Medinan', ayahCount: 13, juz: 28, pageStart: 549 },
  { number: 61, name: 'الصف', englishName: 'As-Saff', revelationType: 'Medinan', ayahCount: 14, juz: 28, pageStart: 551 },
  { number: 62, name: 'الجمعة', englishName: 'Al-Jumuah', revelationType: 'Medinan', ayahCount: 11, juz: 28, pageStart: 553 },
  { number: 63, name: 'المنافقون', englishName: 'Al-Munafiqun', revelationType: 'Medinan', ayahCount: 11, juz: 28, pageStart: 554 },
  { number: 64, name: 'التغابن', englishName: 'At-Taghabun', revelationType: 'Medinan', ayahCount: 18, juz: 28, pageStart: 556 },
  { number: 65, name: 'الطلاق', englishName: 'At-Talaq', revelationType: 'Medinan', ayahCount: 12, juz: 28, pageStart: 558 },
  { number: 66, name: 'التحريم', englishName: 'At-Tahrim', revelationType: 'Medinan', ayahCount: 12, juz: 28, pageStart: 560 },
  { number: 67, name: 'الملك', englishName: 'Al-Mulk', revelationType: 'Meccan', ayahCount: 30, juz: 29, pageStart: 562 },
  { number: 68, name: 'القلم', englishName: 'Al-Qalam', revelationType: 'Meccan', ayahCount: 52, juz: 29, pageStart: 564 },
  { number: 69, name: 'الحاقة', englishName: 'Al-Haqqah', revelationType: 'Meccan', ayahCount: 52, juz: 29, pageStart: 566 },
  { number: 70, name: 'المعارج', englishName: 'Al-Maarij', revelationType: 'Meccan', ayahCount: 44, juz: 29, pageStart: 568 },
  { number: 71, name: 'نوح', englishName: 'Nuh', revelationType: 'Meccan', ayahCount: 28, juz: 29, pageStart: 570 },
  { number: 72, name: 'الجن', englishName: 'Al-Jinn', revelationType: 'Meccan', ayahCount: 28, juz: 29, pageStart: 572 },
  { number: 73, name: 'المزمل', englishName: 'Al-Muzzammil', revelationType: 'Meccan', ayahCount: 20, juz: 29, pageStart: 574 },
  { number: 74, name: 'المدثر', englishName: 'Al-Muddaththir', revelationType: 'Meccan', ayahCount: 56, juz: 29, pageStart: 575 },
  { number: 75, name: 'القيامة', englishName: 'Al-Qiyamah', revelationType: 'Meccan', ayahCount: 40, juz: 29, pageStart: 577 },
  { number: 76, name: 'الإنسان', englishName: 'Al-Insan', revelationType: 'Medinan', ayahCount: 31, juz: 29, pageStart: 578 },
  { number: 77, name: 'المرسلات', englishName: 'Al-Mursalat', revelationType: 'Meccan', ayahCount: 50, juz: 29, pageStart: 580 },
  { number: 78, name: 'النبأ', englishName: 'An-Naba', revelationType: 'Meccan', ayahCount: 40, juz: 30, pageStart: 582 },
  { number: 79, name: 'النازعات', englishName: 'An-Naziat', revelationType: 'Meccan', ayahCount: 46, juz: 30, pageStart: 583 },
  { number: 80, name: 'عبس', englishName: 'Abasa', revelationType: 'Meccan', ayahCount: 42, juz: 30, pageStart: 585 },
  { number: 81, name: 'التكوير', englishName: 'At-Takwir', revelationType: 'Meccan', ayahCount: 29, juz: 30, pageStart: 586 },
  { number: 82, name: 'الانفطار', englishName: 'Al-Infitar', revelationType: 'Meccan', ayahCount: 19, juz: 30, pageStart: 587 },
  { number: 83, name: 'المطففين', englishName: 'Al-Mutaffifin', revelationType: 'Meccan', ayahCount: 36, juz: 30, pageStart: 587 },
  { number: 84, name: 'الانشقاق', englishName: 'Al-Inshiqaq', revelationType: 'Meccan', ayahCount: 25, juz: 30, pageStart: 589 },
  { number: 85, name: 'البروج', englishName: 'Al-Buruj', revelationType: 'Meccan', ayahCount: 22, juz: 30, pageStart: 590 },
  { number: 86, name: 'الطارق', englishName: 'At-Tariq', revelationType: 'Meccan', ayahCount: 17, juz: 30, pageStart: 591 },
  { number: 87, name: 'الأعلى', englishName: 'Al-Ala', revelationType: 'Meccan', ayahCount: 19, juz: 30, pageStart: 591 },
  { number: 88, name: 'الغاشية', englishName: 'Al-Ghashiyah', revelationType: 'Meccan', ayahCount: 26, juz: 30, pageStart: 592 },
  { number: 89, name: 'الفجر', englishName: 'Al-Fajr', revelationType: 'Meccan', ayahCount: 30, juz: 30, pageStart: 593 },
  { number: 90, name: 'البلد', englishName: 'Al-Balad', revelationType: 'Meccan', ayahCount: 20, juz: 30, pageStart: 594 },
  { number: 91, name: 'الشمس', englishName: 'Ash-Shams', revelationType: 'Meccan', ayahCount: 15, juz: 30, pageStart: 595 },
  { number: 92, name: 'الليل', englishName: 'Al-Layl', revelationType: 'Meccan', ayahCount: 21, juz: 30, pageStart: 595 },
  { number: 93, name: 'الضحى', englishName: 'Ad-Duha', revelationType: 'Meccan', ayahCount: 11, juz: 30, pageStart: 596 },
  { number: 94, name: 'الشرح', englishName: 'Ash-Sharh', revelationType: 'Meccan', ayahCount: 8, juz: 30, pageStart: 596 },
  { number: 95, name: 'التين', englishName: 'At-Tin', revelationType: 'Meccan', ayahCount: 8, juz: 30, pageStart: 597 },
  { number: 96, name: 'العلق', englishName: 'Al-Alaq', revelationType: 'Meccan', ayahCount: 19, juz: 30, pageStart: 597 },
  { number: 97, name: 'القدر', englishName: 'Al-Qadr', revelationType: 'Meccan', ayahCount: 5, juz: 30, pageStart: 598 },
  { number: 98, name: 'البينة', englishName: 'Al-Bayyinah', revelationType: 'Medinan', ayahCount: 8, juz: 30, pageStart: 598 },
  { number: 99, name: 'الزلزلة', englishName: 'Az-Zalzalah', revelationType: 'Medinan', ayahCount: 8, juz: 30, pageStart: 599 },
  { number: 100, name: 'العاديات', englishName: 'Al-Adiyat', revelationType: 'Meccan', ayahCount: 11, juz: 30, pageStart: 599 },
  { number: 101, name: 'القارعة', englishName: 'Al-Qariah', revelationType: 'Meccan', ayahCount: 11, juz: 30, pageStart: 600 },
  { number: 102, name: 'التكاثر', englishName: 'At-Takathur', revelationType: 'Meccan', ayahCount: 8, juz: 30, pageStart: 600 },
  { number: 103, name: 'العصر', englishName: 'Al-Asr', revelationType: 'Meccan', ayahCount: 3, juz: 30, pageStart: 601 },
  { number: 104, name: 'الهمزة', englishName: 'Al-Humazah', revelationType: 'Meccan', ayahCount: 9, juz: 30, pageStart: 601 },
  { number: 105, name: 'الفيل', englishName: 'Al-Fil', revelationType: 'Meccan', ayahCount: 5, juz: 30, pageStart: 601 },
  { number: 106, name: 'قريش', englishName: 'Quraysh', revelationType: 'Meccan', ayahCount: 4, juz: 30, pageStart: 602 },
  { number: 107, name: 'الماعون', englishName: 'Al-Maun', revelationType: 'Meccan', ayahCount: 7, juz: 30, pageStart: 602 },
  { number: 108, name: 'الكوثر', englishName: 'Al-Kawthar', revelationType: 'Meccan', ayahCount: 3, juz: 30, pageStart: 602 },
  { number: 109, name: 'الكافرون', englishName: 'Al-Kafirun', revelationType: 'Meccan', ayahCount: 6, juz: 30, pageStart: 603 },
  { number: 110, name: 'النصر', englishName: 'An-Nasr', revelationType: 'Medinan', ayahCount: 3, juz: 30, pageStart: 603 },
  { number: 111, name: 'المسد', englishName: 'Al-Masad', revelationType: 'Meccan', ayahCount: 5, juz: 30, pageStart: 603 },
  { number: 112, name: 'الإخلاص', englishName: 'Al-Ikhlas', revelationType: 'Meccan', ayahCount: 4, juz: 30, pageStart: 604 },
  { number: 113, name: 'الفلق', englishName: 'Al-Falaq', revelationType: 'Meccan', ayahCount: 5, juz: 30, pageStart: 604 },
  { number: 114, name: 'الناس', englishName: 'An-Nas', revelationType: 'Meccan', ayahCount: 6, juz: 30, pageStart: 604 },
];

export const ALL_JUZ: JuzMeta[] = [
  { number: 1, name: 'الجزء الأول — آلم', startSurah: 1, startAyah: 1 },
  { number: 2, name: 'الجزء الثاني — سيقول', startSurah: 2, startAyah: 142 },
  { number: 3, name: 'الجزء الثالث — تلك الرسل', startSurah: 2, startAyah: 253 },
  { number: 4, name: 'الجزء الرابع — لن تنالوا', startSurah: 3, startAyah: 93 },
  { number: 5, name: 'الجزء الخامس — والمحصنات', startSurah: 4, startAyah: 24 },
  { number: 6, name: 'الجزء السادس — لا يحب الله', startSurah: 4, startAyah: 148 },
  { number: 7, name: 'الجزء السابع — وإذا سمعوا', startSurah: 5, startAyah: 82 },
  { number: 8, name: 'الجزء الثامن — ولو أننا', startSurah: 6, startAyah: 111 },
  { number: 9, name: 'الجزء التاسع — قال الملأ', startSurah: 7, startAyah: 88 },
  { number: 10, name: 'الجزء العاشر — واعلموا', startSurah: 8, startAyah: 41 },
  { number: 11, name: 'الجزء الحادي عشر — يعتذرون', startSurah: 9, startAyah: 93 },
  { number: 12, name: 'الجزء الثاني عشر — وما من دابة', startSurah: 11, startAyah: 6 },
  { number: 13, name: 'الجزء الثالث عشر — وما أبرئ', startSurah: 12, startAyah: 53 },
  { number: 14, name: 'الجزء الرابع عشر — ربما', startSurah: 15, startAyah: 1 },
  { number: 15, name: 'الجزء الخامس عشر — سبحان الذي', startSurah: 17, startAyah: 1 },
  { number: 16, name: 'الجزء السادس عشر — قال ألم', startSurah: 18, startAyah: 75 },
  { number: 17, name: 'الجزء السابع عشر — اقترب للناس', startSurah: 21, startAyah: 1 },
  { number: 18, name: 'الجزء الثامن عشر — قد أفلح', startSurah: 23, startAyah: 1 },
  { number: 19, name: 'الجزء التاسع عشر — وقال الذين', startSurah: 25, startAyah: 21 },
  { number: 20, name: 'الجزء العشرون — أمن خلق', startSurah: 27, startAyah: 56 },
  { number: 21, name: 'الجزء الحادي والعشرون — اتل ما أوحي', startSurah: 29, startAyah: 46 },
  { number: 22, name: 'الجزء الثاني والعشرون — ومن يقنت', startSurah: 33, startAyah: 31 },
  { number: 23, name: 'الجزء الثالث والعشرون — وما لي', startSurah: 36, startAyah: 28 },
  { number: 24, name: 'الجزء الرابع والعشرون — فمن أظلم', startSurah: 39, startAyah: 32 },
  { number: 25, name: 'الجزء الخامس والعشرون — إليه يرد', startSurah: 41, startAyah: 47 },
  { number: 26, name: 'الجزء السادس والعشرون — حم', startSurah: 46, startAyah: 1 },
  { number: 27, name: 'الجزء السابع والعشرون — قال فما خطبكم', startSurah: 51, startAyah: 31 },
  { number: 28, name: 'الجزء الثامن والعشرون — قد سمع الله', startSurah: 58, startAyah: 1 },
  { number: 29, name: 'الجزء التاسع والعشرون — تبارك الذي', startSurah: 67, startAyah: 1 },
  { number: 30, name: 'الجزء الثلاثون — عم يتساءلون', startSurah: 78, startAyah: 1 },
];

export const FALLBACK_SURAHS: Record<number, AyahItem[]> = {
  1: [
    {
      number: 1,
      numberInSurah: 1,
      text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      tafsir: 'أبتدئ قراءتي متبركًا ومستعينًا باسم الله المتصف بالرحمة الواسعة والرحمة الخاصة بالمؤمنين.',
    },
    {
      number: 2,
      numberInSurah: 2,
      text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      tafsir: 'الثناء الكامل لله وحده بجميع صفات الكمال، وهو خالق جميع الخلائق ومربيهم بنعمه.',
    },
    {
      number: 3,
      numberInSurah: 3,
      text: 'الرَّحْمَٰنِ الرَّحِيمِ',
      tafsir: 'ذي الرحمة العامة التي وسعت كل شيء، والرحمة الخاصة التي ينعم بها على المؤمنين.',
    },
    {
      number: 4,
      numberInSurah: 4,
      text: 'مَالِكِ يَوْمِ الدِّينِ',
      tafsir: 'المنفرد بالملك والتصرف في يوم الحساب والجزاء، لا يشاركه فيه أحد.',
    },
    {
      number: 5,
      numberInSurah: 5,
      text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
      tafsir: 'نخصك وحدك بالعبادة والطاعة، وبك وحدك نستعين في جميع أمورنا كلها.',
    },
    {
      number: 6,
      numberInSurah: 6,
      text: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
      tafsir: 'دلّنا وأرشدنا وثبتنا على الطريق الواضح المستقيم الذي لا اعوجاج فيه، وهو الإسلام.',
    },
    {
      number: 7,
      numberInSurah: 7,
      text: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
      tafsir: 'طريق الذين أنعمت عليهم من النبيين والصديقين والشهداء والصالحين، لا طريق من عرفوا الحق وخالفوه ولا من تاهوا عن الهدى.',
    },
  ],
  112: [
    {
      number: 6222,
      numberInSurah: 1,
      text: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
      tafsir: 'قل أيها الرسول: هو الله المتفرد بالألوهية والربوبية والأسماء الحسنى والصفات العلى.',
    },
    {
      number: 6223,
      numberInSurah: 2,
      text: 'اللَّهُ الصَّمَدُ',
      tafsir: 'الله السيد الكامل الذي تقصده الخلائق جميعًا في حوائجها ورغائبها، وهو الغني عن كل ما سواه.',
    },
    {
      number: 6224,
      numberInSurah: 3,
      text: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      tafsir: 'تنزّه الله عن الولد والوالد، فليس له شبيه ولا مثيل ولا صاحبة.',
    },
    {
      number: 6225,
      numberInSurah: 4,
      text: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
      tafsir: 'ولم يكن له مكافئًا ولا مماثلاً ولا نظيرًا أحد من خلقه أبدًا.',
    },
  ],
  113: [
    {
      number: 6226,
      numberInSurah: 1,
      text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
      tafsir: 'قل: أعتصم وأتحصن برب الصبح الذي يفلقه من ظلمة الليل.',
    },
    {
      number: 6227,
      numberInSurah: 2,
      text: 'مِن شَرِّ مَا خَلَقَ',
      tafsir: 'من شر جميع المخلوقات المؤذية في الأرض والسماء.',
    },
    {
      number: 6228,
      numberInSurah: 3,
      text: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      tafsir: 'ومن شر الليل الشديد الظلمة إذا دخل وتغلغل بما فيه من أخطار.',
    },
    {
      number: 6229,
      numberInSurah: 4,
      text: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ',
      tafsir: 'ومن شر السواحر اللاتي ينفثن في عقد الخيوط بغرض الأذى.',
    },
    {
      number: 6230,
      numberInSurah: 5,
      text: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      tafsir: 'ومن شر الحاسد الذي يتمنى زوال النعمة عن غيره إذا أظهر حسده.',
    },
  ],
  114: [
    {
      number: 6231,
      numberInSurah: 1,
      text: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
      tafsir: 'قل: ألوذ وأعتصم برب الناس ومصلح شؤونهم وحافظهم.',
    },
    {
      number: 6232,
      numberInSurah: 2,
      text: 'مَلِكِ النَّاسِ',
      tafsir: 'ملك الناس المتصرف في أمورهم جميعًا.',
    },
    {
      number: 6233,
      numberInSurah: 3,
      text: 'إِلَٰهِ النَّاسِ',
      tafsir: 'معبود الناس بحق لا معبود غيره.',
    },
    {
      number: 6234,
      numberInSurah: 4,
      text: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
      tafsir: 'من شر الشيطان الموسوس الذي يختفي ويبتعد إذا ذُكر الله.',
    },
    {
      number: 6235,
      numberInSurah: 5,
      text: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ',
      tafsir: 'الذي يلقي الشكوك والشبهات في قلوب البشر ليضلهم.',
    },
    {
      number: 6236,
      numberInSurah: 6,
      text: 'مِنَ الْجِنَّةِ وَالنَّاسِ',
      tafsir: 'من شياطين الجن وشياطين الإنس على حد سواء.',
    },
  ],
  103: [
    {
      number: 6177,
      numberInSurah: 1,
      text: 'وَالْعَصْرِ',
      tafsir: 'أقسم الله بالدهر والزمن لما فيه من العبر وتقلبات الأحوال.',
    },
    {
      number: 6178,
      numberInSurah: 2,
      text: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ',
      tafsir: 'إن جنس الإنسان لفي خسارة وهلاك ونقصان ما لم يسلك طريق النجاة.',
    },
    {
      number: 6179,
      numberInSurah: 3,
      text: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
      tafsir: 'إلا الذين آمنوا بالله، وعملوا الأعمال الصالحة، وأوصى بعضهم بعضًا بالثبات على الحق والصبر عليه.',
    },
  ],
  108: [
    {
      number: 6205,
      numberInSurah: 1,
      text: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ',
      tafsir: 'إنا أعطيناك أيها النبي الخير الكثير في الدنيا والآخرة، ومنه نهر الكوثر في الجنة.',
    },
    {
      number: 6206,
      numberInSurah: 2,
      text: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ',
      tafsir: 'فأخلص صلاتك كلها لربك، واذبح نسكك له وحده شكرًا على نعمه.',
    },
    {
      number: 6207,
      numberInSurah: 3,
      text: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
      tafsir: 'إن مبغضك ومنتقصك هو المنقطع من كل خير في الدنيا والآخرة.',
    },
  ],
};

const memCache = new Map<number, AyahItem[]>();

export async function fetchSurahWithTafsir(
  surahNumber: number
): Promise<{ ayahs: AyahItem[]; source: 'live' | 'cache' | 'offline' }> {
  if (memCache.has(surahNumber)) {
    return { ayahs: memCache.get(surahNumber)!, source: 'cache' };
  }

  const storageKey = `mishkat_surah_${surahNumber}`;
  try {
    const cached = localStorage.getItem(storageKey);
    if (cached) {
      const parsed = JSON.parse(cached) as AyahItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        memCache.set(surahNumber, parsed);
        return { ayahs: parsed, source: 'cache' };
      }
    }
  } catch {
    // ignore storage read issues
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const [textRes, tafsirRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`, { signal: controller.signal }),
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/ar.muyassar`, { signal: controller.signal }),
    ]);
    clearTimeout(timeout);

    if (textRes.ok && tafsirRes.ok) {
      const textJson = await textRes.json();
      const tafsirJson = await tafsirRes.json();
      const rawAyahs = textJson?.data?.ayahs ?? [];
      const rawTafsir = tafsirJson?.data?.ayahs ?? [];
      const merged: AyahItem[] = rawAyahs.map((a: { number: number; numberInSurah: number; text: string }, i: number) => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: a.text,
        tafsir: rawTafsir[i]?.text ?? 'التفسير غير متوفر لهذه الآية حالياً.',
      }));
      if (merged.length > 0) {
        memCache.set(surahNumber, merged);
        try {
          localStorage.setItem(storageKey, JSON.stringify(merged));
        } catch {
          // storage may be full
        }
        return { ayahs: merged, source: 'live' };
      }
    }
  } catch {
    // fallback below
  }

  if (FALLBACK_SURAHS[surahNumber]) {
    return { ayahs: FALLBACK_SURAHS[surahNumber], source: 'offline' };
  }

  return { ayahs: [], source: 'offline' };
}

export function isSurahAvailableForReciter(reciterId: string, surahNumber: number): boolean {
  const reciter = RECITERS.find((r) => r.id === reciterId);
  if (!reciter) return false;
  if (!reciter.availableSurahs || reciter.availableSurahs.length === 0) return true;
  return reciter.availableSurahs.includes(surahNumber);
}

export function getNextAvailableSurah(reciterId: string, currentSurah: number): number | null {
  const reciter = RECITERS.find((r) => r.id === reciterId);
  if (!reciter) return null;
  if (!reciter.availableSurahs || reciter.availableSurahs.length === 0) {
    return currentSurah < 114 ? currentSurah + 1 : null;
  }
  const sorted = [...reciter.availableSurahs].sort((a, b) => a - b);
  return sorted.find((s) => s > currentSurah) ?? sorted[0] ?? null;
}

export function getFirstAvailableSurah(reciterId: string): number {
  const reciter = RECITERS.find((r) => r.id === reciterId);
  if (!reciter?.availableSurahs || reciter.availableSurahs.length === 0) return 1;
  return Math.min(...reciter.availableSurahs);
}

export function getAyahAudioUrl(
  reciterId: string,
  globalAyahNumber: number,
  surahNumber?: number,
  ayahNumberInSurah?: number
): string {
  const reciter = RECITERS.find((r) => r.id === reciterId);
  if (reciter?.everyAyahFolder && surahNumber && ayahNumberInSurah) {
    const s = String(surahNumber).padStart(3, '0');
    const a = String(ayahNumberInSurah).padStart(3, '0');
    return `https://everyayah.com/data/${reciter.everyAyahFolder}/${s}${a}.mp3`;
  }
  return `https://cdn.islamic.network/quran/audio/128/${reciterId}/${globalAyahNumber}.mp3`;
}

export function getFullSurahAudioUrl(reciterId: string, surahNumber: number): string {
  const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  if (reciter.surahUrlMap?.[surahNumber]) {
    return reciter.surahUrlMap[surahNumber];
  }
  const padded = String(surahNumber).padStart(3, '0');
  return `${reciter.fullSurahBaseUrl}/${padded}.mp3`;
}
