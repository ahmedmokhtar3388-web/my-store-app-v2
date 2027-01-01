import { Reciter } from '../types';

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'مشاري راشد العفاسي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server8.mp3quran.net/afs',
    everyAyahFolder: 'Alafasy_128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'husary',
    name: 'محمود خليل الحصري',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server13.mp3quran.net/husr',
    everyAyahFolder: 'Husary_128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'abdulbasit',
    name: 'عبد الباسط عبد الصمد',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server7.mp3quran.net/basit',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'minshawy',
    name: 'محمد صديق المنشاوي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server10.mp3quran.net/minsh',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'banna',
    name: 'محمود علي البنا',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server8.mp3quran.net/bna',
    everyAyahFolder: 'Mahmoud_Ali_Al-Banna_32kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'maher',
    name: 'ماهر المعيقلي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server12.mp3quran.net/maher',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'yasser',
    name: 'ياسر الدوسري',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server11.mp3quran.net/yasser',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'nasser',
    name: 'ناصر القطامي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server6.mp3quran.net/qtm',
    everyAyahFolder: 'Nasser_Alqatami_128kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'ghamdi',
    name: 'سعد الغامدي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server7.mp3quran.net/s_gmd',
    everyAyahFolder: 'Ghamadi_40kbps',
    supportsAyahByAyah: true,
  },
  {
    id: 'naenaa',
    name: 'أحمد نعينع',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server11.mp3quran.net/ahmad_nu',
    supportsAyahByAyah: false,
  },
  {
    id: 'tablawi',
    name: 'محمد محمود الطبلاوي',
    style: 'مرتل · المصحف كامل (114 سورة)',
    fullSurahBaseUrl: 'https://server12.mp3quran.net/tblawi',
    supportsAyahByAyah: false,
  },
  {
    id: 'shahat',
    name: 'محمود الشحات أنور',
    style: 'مجود · مختارات نادرة',
    fullSurahBaseUrl: 'https://archive.org/download/MahmoudAlShahatAnwar',
    availableSurahs: [1, 12, 18, 19, 36, 55, 67],
    supportsAyahByAyah: false,
  },
  {
    id: 'sayedsaeed',
    name: 'سيد سعيد',
    style: 'مجود · مختارات خاشعة',
    fullSurahBaseUrl: 'https://archive.org/download/SayedSaeedQuran',
    availableSurahs: [1, 12, 18, 19, 36, 55, 56],
    supportsAyahByAyah: false,
  },
  {
    id: 'gholoush',
    name: 'راغب مصطفى غلوش',
    style: 'مجود · مختارات الإذاعة المصرية',
    fullSurahBaseUrl: 'https://server6.mp3quran.net/ghalosh',
    availableSurahs: [1, 2, 3, 12, 18, 19, 36, 55],
    supportsAyahByAyah: false,
  },
  {
    id: 'metwally',
    name: 'السيد متولي عبد العال',
    style: 'مجود · مختارات التلاوة المصرية',
    fullSurahBaseUrl: 'https://archive.org/download/SayedMetwallyAbdelAal',
    availableSurahs: [1, 12, 18, 19, 36, 55, 67],
    supportsAyahByAyah: false,
  },
  {
    id: 'zanati',
    name: 'السعيد عبد الصمد الزناتي',
    style: 'مجود · مختارات نادرة',
    fullSurahBaseUrl: 'https://archive.org/download/AlSaeedAbdelSamadAlZanati',
    availableSurahs: [1, 12, 18, 19, 36, 55],
    supportsAyahByAyah: false,
  },
];

export function pad3(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(3, '0');
}

export function getFullSurahAudioUrl(reciter: Reciter, surahNumber: number): string | null {
  if (reciter.surahUrlMap?.[surahNumber]) return reciter.surahUrlMap[surahNumber];
  if (reciter.availableSurahs && !reciter.availableSurahs.includes(surahNumber)) {
    return null;
  }
  const base = reciter.fullSurahBaseUrl.replace(/\/+$/, '');
  return `${base}/${pad3(surahNumber)}.mp3`;
}

export function getAyahAudioUrl(reciter: Reciter, surahNumber: number, ayahNumberInSurah: number): string | null {
  if (!reciter.everyAyahFolder) return null;
  return `https://everyayah.com/data/${reciter.everyAyahFolder}/${pad3(surahNumber)}${pad3(ayahNumberInSurah)}.mp3`;
}

export function getNextAvailableSurah(reciter: Reciter, currentSurah: number): number | null {
  if (!reciter.availableSurahs) {
    return currentSurah < 114 ? currentSurah + 1 : null;
  }
  const sorted = [...reciter.availableSurahs].sort((a, b) => a - b);
  return sorted.find((s) => s > currentSurah) ?? null;
}
