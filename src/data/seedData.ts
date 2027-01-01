import {
  AppDatabase,
  DhikrCategory,
  DhikrItem,
  DuaCategory,
  DuaItem,
  RadioStation,
} from '../types';
import { REAL_BOOKS } from './realBooks';
import { REAL_STORIES } from './realStories';
import { REAL_EPISODES, REAL_SCHOLARS, REAL_SERIES } from './realVideos';

import heroCourtyardImg from '../assets/images/hero_mishkat_courtyard_1798706953978.jpg';

export const HERO_IMAGE_PATH = heroCourtyardImg;

export const DHIKR_CATEGORIES: DhikrCategory[] = [
  { id: 'morning', title: 'أذكار الصباح', description: 'تحصين وبركة وانشراح صدر لبداية اليوم' },
  { id: 'evening', title: 'أذكار المساء', description: 'سكينة وحفظ عند إقبال الليل' },
  { id: 'after-prayer', title: 'أذكار بعد الصلاة', description: 'الأذكار الواردة دبر الصلوات المكتوبة' },
  { id: 'sleep', title: 'أذكار النوم', description: 'راحة وطمأنينة قبل المنام' },
  { id: 'wakeup', title: 'أذكار الاستيقاظ', description: 'الحمد والشكر عند استهلال يوم جديد' },
  { id: 'mosque', title: 'دخول المسجد والخروج', description: 'أدعية المشي ودخول بيوت الله' },
  { id: 'wudu', title: 'أذكار الوضوء', description: 'ما يقال قبل الوضوء وبعد الفراغ منه' },
  { id: 'food', title: 'أذكار الطعام والشراب', description: 'التسمية والحمد على نعم الله' },
  { id: 'home', title: 'دخول المنزل والخروج', description: 'طلب الخير والتوكل وحفظ البيت' },
  { id: 'travel', title: 'دعاء السفر', description: 'أدعية الركوب والترحال والعودة' },
  { id: 'distress', title: 'أذكار الكرب والهم', description: 'الاستعانة بالله عند الضيق والحزن' },
  { id: 'weather', title: 'الريح والمطر والرعد', description: 'الأذكار المأثورة عند تقلب الطقس' },
  { id: 'protection', title: 'الاستعاذة والتحصين', description: 'التعوذات النبوية للحفظ من كل شر' },
  { id: 'istighfar', title: 'الاستغفار والتوبة', description: 'سيد الاستغفار وصيغ المغفرة المأثورة' },
  { id: 'tasbeeh', title: 'التسبيح والتهليل', description: 'باقيات صالحات تثقل الميزان' },
  { id: 'quranic', title: 'الأذكار القرآنية', description: 'مناجاة وأذكار من آيات كتاب الله' },
];

export const SEED_ADHKAR: DhikrItem[] = [
  // Morning
  {
    id: 'm1',
    categoryId: 'morning',
    text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    reference: 'سورة البقرة · آية 255',
    count: 1,
    virtue: 'من قالها حين يصبح أجير من الجن حتى يمسي.',
  },
  {
    id: 'm2',
    categoryId: 'morning',
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    reference: 'صحيح مسلم',
    count: 1,
  },
  {
    id: 'm3',
    categoryId: 'morning',
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.',
    reference: 'صحيح البخاري (سيد الاستغفار)',
    count: 1,
    virtue: 'من قالها موقنًا بها فمات من يومه دخل الجنة.',
  },
  {
    id: 'm4',
    categoryId: 'morning',
    text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    reference: 'سنن أبي داود والترمذي',
    count: 3,
    virtue: 'لم يضره شيء بإذن الله.',
  },
  {
    id: 'm5',
    categoryId: 'morning',
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا.',
    reference: 'سنن أبي داود',
    count: 3,
  },
  {
    id: 'm6',
    categoryId: 'morning',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.',
    reference: 'صحيح مسلم',
    count: 3,
  },
  // Evening
  {
    id: 'e1',
    categoryId: 'evening',
    text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    reference: 'صحيح مسلم',
    count: 1,
  },
  {
    id: 'e2',
    categoryId: 'evening',
    text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.',
    reference: 'سنن الترمذي',
    count: 1,
  },
  {
    id: 'e3',
    categoryId: 'evening',
    text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    reference: 'صحيح مسلم',
    count: 3,
  },
  {
    id: 'e4',
    categoryId: 'evening',
    text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    reference: 'سورة التوبة · آية 129',
    count: 7,
  },
  // After Prayer
  {
    id: 'ap1',
    categoryId: 'after-prayer',
    text: 'أَسْتَغْفِرُ اللَّهَ (ثلاثًا) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.',
    reference: 'صحيح مسلم',
    count: 1,
  },
  {
    id: 'ap2',
    categoryId: 'after-prayer',
    text: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ (ثلاثًا وثلاثين مرة).',
    reference: 'صحيح مسلم',
    count: 33,
  },
  {
    id: 'ap3',
    categoryId: 'after-prayer',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    reference: 'صحيح مسلم',
    count: 1,
  },
  // Sleep
  {
    id: 'sl1',
    categoryId: 'sleep',
    text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.',
    reference: 'صحيح البخاري',
    count: 1,
  },
  {
    id: 'sl2',
    categoryId: 'sleep',
    text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.',
    reference: 'سنن أبي داود والترمذي',
    count: 3,
  },
  // Wakeup
  {
    id: 'wu1',
    categoryId: 'wakeup',
    text: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.',
    reference: 'صحيح البخاري',
    count: 1,
  },
  // Mosque
  {
    id: 'ms1',
    categoryId: 'mosque',
    text: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.',
    reference: 'صحيح مسلم · عند دخول المسجد',
    count: 1,
  },
  {
    id: 'ms2',
    categoryId: 'mosque',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.',
    reference: 'صحيح مسلم · عند الخروج من المسجد',
    count: 1,
  },
  // Wudu
  {
    id: 'wd1',
    categoryId: 'wudu',
    text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ. اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ.',
    reference: 'صحيح مسلم والترمذي',
    count: 1,
  },
  // Food
  {
    id: 'fd1',
    categoryId: 'food',
    text: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.',
    reference: 'سنن الترمذي وأبي داود',
    count: 1,
  },
  // Home
  {
    id: 'hm1',
    categoryId: 'home',
    text: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.',
    reference: 'سنن أبي داود · عند الخروج من المنزل',
    count: 1,
  },
  // Travel
  {
    id: 'tr1',
    categoryId: 'travel',
    text: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ.',
    reference: 'سورة الزخرف · آية 13–14',
    count: 1,
  },
  // Distress
  {
    id: 'ds1',
    categoryId: 'distress',
    text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.',
    reference: 'سورة الأنبياء · آية 87',
    count: 3,
  },
  {
    id: 'ds2',
    categoryId: 'distress',
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    reference: 'صحيح الترغيب',
    count: 1,
  },
  // Weather
  {
    id: 'wt1',
    categoryId: 'weather',
    text: 'اللَّهُمَّ صَيِّبًا نَافِعًا.',
    reference: 'صحيح البخاري · عند نزول المطر',
    count: 1,
  },
  // Protection
  {
    id: 'pr1',
    categoryId: 'protection',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ.',
    reference: 'سنن ابن ماجه وأبي داود',
    count: 1,
  },
  // Istighfar
  {
    id: 'is1',
    categoryId: 'istighfar',
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ.',
    reference: 'سنن الترمذي وأبي داود',
    count: 3,
  },
  // Tasbeeh
  {
    id: 'ts1',
    categoryId: 'tasbeeh',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
    reference: 'صحيح البخاري ومسلم',
    count: 10,
    virtue: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان حبيبتان إلى الرحمن.',
  },
  // Quranic
  {
    id: 'qr1',
    categoryId: 'quranic',
    text: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ.',
    reference: 'سورة آل عمران · آية 8',
    count: 1,
  },
];

export const DUA_CATEGORIES: DuaCategory[] = [
  { id: 'quranic', title: 'أدعية قرآنية' },
  { id: 'prophetic', title: 'أدعية نبوية جامعة' },
  { id: 'rizq', title: 'الرزق والبركة' },
  { id: 'healing', title: 'الشفاء والعافية' },
  { id: 'parents', title: 'الوالدان والأهل' },
  { id: 'relief', title: 'تفريج الهم والكرب' },
];

export const SEED_DUAS: DuaItem[] = [
  {
    id: 'dua1',
    categoryId: 'quranic',
    title: 'خير الدنيا والآخرة',
    text: '﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾',
    source: 'سورة البقرة · آية 201',
  },
  {
    id: 'dua2',
    categoryId: 'quranic',
    title: 'شرح الصدر وتيسير الأمر',
    text: '﴿رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي﴾',
    source: 'سورة طه · آية 25–28',
  },
  {
    id: 'dua3',
    categoryId: 'quranic',
    title: 'الثبات على الهداية',
    text: '﴿رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ﴾',
    source: 'سورة آل عمران · آية 8',
  },
  {
    id: 'dua4',
    categoryId: 'prophetic',
    title: 'الهدى والتقى والعفاف والغنى',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى، وَالْعَفَافَ وَالْغِنَى.',
    source: 'صحيح مسلم',
  },
  {
    id: 'dua5',
    categoryId: 'prophetic',
    title: 'العلم النافع والرزق الطيب',
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.',
    source: 'سنن ابن ماجه',
  },
  {
    id: 'dua6',
    categoryId: 'prophetic',
    title: 'مصرّف القلوب',
    text: 'اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ.',
    source: 'صحيح مسلم',
  },
  {
    id: 'dua7',
    categoryId: 'rizq',
    title: 'الاستغناء بالحلال',
    text: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ.',
    source: 'سنن الترمذي',
  },
  {
    id: 'dua8',
    categoryId: 'healing',
    title: 'دعاء الشفاء التام',
    text: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا.',
    source: 'صحيح البخاري ومسلم',
  },
  {
    id: 'dua9',
    categoryId: 'parents',
    title: 'الدعاء للوالدين',
    text: '﴿رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾. اللَّهُمَّ أَدْخِلْهُمَا الجَنَّةَ بِغَيْرِ حِسَابٍ وَلَا سَابِقَةِ عَذَابٍ.',
    source: 'سورة الإسراء · آية 24',
  },
  {
    id: 'dua10',
    categoryId: 'parents',
    title: 'صلاح الذرية والأهل',
    text: '﴿رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا﴾',
    source: 'سورة الفرقان · آية 74',
  },
  {
    id: 'dua11',
    categoryId: 'relief',
    title: 'دعاء تفريج الهم والحزن',
    text: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ... أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي وَنُورَ صَدْرِي وَجَلَاءَ حُزْنِي وَذَهَابَ هَمِّي.',
    source: 'مسند الإمام أحمد',
  },
  {
    id: 'dua12',
    categoryId: 'relief',
    title: 'التفويض والرضا',
    text: '﴿وَأُفَوِّضُ أَمْرِي إِلَى اللَّهِ ۚ إِنَّ اللَّهَ بَصِيرٌ بِالْعِبَادِ﴾',
    source: 'سورة غافر · آية 44',
  },
];

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'radio-cairo',
    name: 'إذاعة القرآن الكريم · القاهرة',
    category: 'قرآن كريم',
    description: 'بث مباشر على مدار الساعة لتلاوات كبار قراء مصر والبرامج الدينية العريقة.',
    streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
    country: 'مصر',
  },
  {
    id: 'radio-general',
    name: 'إذاعة القرآن الكريم · بث متنوع',
    category: 'قرآن كريم',
    description: 'تلاوات قرآنية متواصلة بأصوات نخبة من قراء العالم الإسلامي.',
    streamUrl: 'https://backup.qurango.net/radio/mix',
    country: 'عامة',
  },
  {
    id: 'radio-abdulbasit-mujawwad',
    name: 'الشيخ عبد الباسط عبد الصمد (مجود)',
    category: 'قراء',
    description: 'تلاوات مجودة خالدة بصوت الشيخ عبد الباسط عبد الصمد رحمه الله.',
    streamUrl: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad',
    country: 'مصر',
  },
  {
    id: 'radio-minshawi-mujawwad',
    name: 'الشيخ محمد صديق المنشاوي (مجود)',
    category: 'قراء',
    description: 'تلاوات خاشعة ومجودة على مدار الساعة بصوت الشيخ المنشاوي.',
    streamUrl: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad',
    country: 'مصر',
  },
  {
    id: 'radio-husary',
    name: 'الشيخ محمود خليل الحصري (مرتل)',
    category: 'قراء',
    description: 'المصحف المرتل المتقن برواية حفص بصوت الشيخ الحصري.',
    streamUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary',
    country: 'مصر',
  },
  {
    id: 'radio-banna',
    name: 'الشيخ محمود علي البنا',
    category: 'قراء',
    description: 'بث متواصل لتلاوات الشيخ محمود علي البنا العذبة.',
    streamUrl: 'https://backup.qurango.net/radio/mahmoud_ali__albanna',
    country: 'مصر',
  },
  {
    id: 'radio-maher',
    name: 'الشيخ ماهر المعيقلي',
    category: 'قراء',
    description: 'تلاوات مرتلة خاشعة من رحاب المسجد الحرام بصوت الشيخ ماهر المعيقلي.',
    streamUrl: 'https://backup.qurango.net/radio/maher',
    country: 'السعودية',
  },
  {
    id: 'radio-dosari',
    name: 'الشيخ ياسر الدوسري',
    category: 'قراء',
    description: 'تلاوات مؤثرة بصوت إمام المسجد الحرام الشيخ ياسر الدوسري.',
    streamUrl: 'https://backup.qurango.net/radio/yasser_aldosari',
    country: 'السعودية',
  },
  {
    id: 'radio-qatami',
    name: 'الشيخ ناصر القطامي',
    category: 'قراء',
    description: 'تلاوات عذبة خاشعة بصوت الشيخ ناصر القطامي على مدار اليوم.',
    streamUrl: 'https://backup.qurango.net/radio/nasser_alqatami',
    country: 'السعودية',
  },
  {
    id: 'radio-ghamdi',
    name: 'الشيخ سعد الغامدي',
    category: 'قراء',
    description: 'المصحف المرتل بصوت الشيخ سعد الغامدي بجودة صافية.',
    streamUrl: 'https://backup.qurango.net/radio/saad_alghamdi',
    country: 'السعودية',
  },
  {
    id: 'radio-tafsir',
    name: 'إذاعة تفسير القرآن الكريم',
    category: 'تفسير وسيرة',
    description: 'حلقات يومية في تفسير آيات كتاب الله وبيان مقاصدها وهداياتها.',
    streamUrl: 'https://backup.qurango.net/radio/tafseer',
    country: 'عامة',
  },
  {
    id: 'radio-seerah',
    name: 'إذاعة السيرة النبوية',
    category: 'تفسير وسيرة',
    description: 'دروس ومواقف مختارة من سيرة النبي محمد ﷺ العطرة.',
    streamUrl: 'https://backup.qurango.net/radio/fi_zilal_alsiyra',
    country: 'عامة',
  },
  {
    id: 'radio-ruqyah',
    name: 'إذاعة الرقية الشرعية والأدعية',
    category: 'رقائق وأدعية',
    description: 'آيات السكينة والرقية الشرعية والأذكار المأثورة على مدار الساعة.',
    streamUrl: 'https://backup.qurango.net/radio/roqiah',
    country: 'عامة',
  },
  {
    id: 'radio-adhkar',
    name: 'إذاعة أذكار الصباح والمساء',
    category: 'رقائق وأدعية',
    description: 'بث متجدد لأذكار اليوم والليلة وأدعية الكتاب والسنة.',
    streamUrl: 'https://backup.qurango.net/radio/athkar_sabah',
    country: 'عامة',
  },
];

export const SEED_DATABASE: AppDatabase = {
  adhkar: SEED_ADHKAR,
  duas: SEED_DUAS,
  scholars: REAL_SCHOLARS,
  series: REAL_SERIES,
  episodes: REAL_EPISODES,
  stories: REAL_STORIES,
  books: REAL_BOOKS,
};
