import { Book } from '../types';
import bookSourcesRaw from './bookSources.json';

import covTafsirIbnKathir from '../assets/images/real_covers/tafsir_ibn_kathir.jpg';
import covMukhtasarTafsir from '../assets/images/real_covers/mukhtasar_tafsir.jpg';
import covSafwatTafasir from '../assets/images/real_covers/safwat_tafasir.jpg';
import covAysarTafasir from '../assets/images/real_covers/aysar_tafasir.jpg';
import covTafsirMuyassar from '../assets/images/real_covers/tafsir_muyassar.jpg';
import covTafsirQurtubi from '../assets/images/real_covers/tafsir_qurtubi.jpg';
import covItqanSuyuti from '../assets/images/real_covers/itqan_suyuti.jpg';
import covTibyanNawawi from '../assets/images/real_covers/tibyan_nawawi.jpg';
import covNabaAzeem from '../assets/images/real_covers/naba_azeem.jpg';
import covQawaidTadabbur from '../assets/images/real_covers/qawaid_tadabbur.jpg';
import covMukhtasarBukhari from '../assets/images/real_covers/mukhtasar_bukhari.jpg';
import covMukhtasarMuslim from '../assets/images/real_covers/mukhtasar_muslim.jpg';
import covAdabMufrad from '../assets/images/real_covers/adab_mufrad.jpg';
import covBulughMaram from '../assets/images/real_covers/bulugh_maram.jpg';
import covJamiUlumHikam from '../assets/images/real_covers/jami_ulum_hikam.jpg';
import covShamailTirmidhi from '../assets/images/real_covers/shamail_tirmidhi.jpg';
import covLuluMarjan from '../assets/images/real_covers/lulu_marjan.jpg';
import covSeerahIbnHisham from '../assets/images/real_covers/seerah_ibn_hisham.jpg';
import covFiqhSeerahGhazali from '../assets/images/real_covers/fiqh_seerah_ghazali.jpg';
import covNurYaqeen from '../assets/images/real_covers/nur_yaqeen.jpg';
import covHadhaHabib from '../assets/images/real_covers/hadha_habib.jpg';
import covZadMaad from '../assets/images/real_covers/zad_maad.jpg';
import covSeerahDurusSibai from '../assets/images/real_covers/seerah_durus_sibai.jpg';
import covKitabTawhid from '../assets/images/real_covers/kitab_tawhid.jpg';
import covUsulThalatha from '../assets/images/real_covers/usul_thalatha.jpg';
import covAqidahTahawiyyah from '../assets/images/real_covers/aqidah_tahawiyyah.jpg';
import covMaarijQabul from '../assets/images/real_covers/maarij_qabul.jpg';
import covImanYasin from '../assets/images/real_covers/iman_yasin.jpg';
import covFiqhMuyassar from '../assets/images/real_covers/fiqh_muyassar.jpg';
import covMinhajMuslim from '../assets/images/real_covers/minhaj_muslim.jpg';
import covMulakhasFiqhi from '../assets/images/real_covers/mulakhas_fiqhi.jpg';
import covUmdatAhkam from '../assets/images/real_covers/umdat_ahkam.jpg';
import covSifatSalah from '../assets/images/real_covers/sifat_salah.jpg';
import covMinhajQasidin from '../assets/images/real_covers/minhaj_qasidin.jpg';
import covWabilSayyib from '../assets/images/real_covers/wabil_sayyib.jpg';
import covFawaidIbnQayyim from '../assets/images/real_covers/fawaid_ibn_qayyim.jpg';
import covSaydKhatir from '../assets/images/real_covers/sayd_khatir.jpg';
import covJaddidHayatak from '../assets/images/real_covers/jaddid_hayatak.jpg';
import covLaTahzan from '../assets/images/real_covers/la_tahzan.jpg';
import covSuwarSahaba from '../assets/images/real_covers/suwar_sahaba.jpg';
import covSuwarTabieen from '../assets/images/real_covers/suwar_tabieen.jpg';
import covRijalHawlRasul from '../assets/images/real_covers/rijal_hawl_rasul.jpg';
import covKhulafaRasul from '../assets/images/real_covers/khulafa_rasul.jpg';
import covQasasTarikh from '../assets/images/real_covers/qasas_tarikh.jpg';
import covQasasHayah from '../assets/images/real_covers/qasas_hayah.jpg';
import covLiannakaAllah from '../assets/images/real_covers/liannaka_allah.jpg';
import covTarbiyatAwlad from '../assets/images/real_covers/tarbiyat_awlad.jpg';
import covFatatniSalah from '../assets/images/real_covers/fatatni_salah.jpg';
import covWahyQalam from '../assets/images/real_covers/wahy_qalam.jpg';
import covQasasNabiyyinKids from '../assets/images/real_covers/qasas_nabiyyin_kids.jpg';

const BOOK_SOURCES = bookSourcesRaw as Record<
  string,
  { identifier: string; pdfName: string; pdfSize: number; pdfUrl: string; embedUrl: string }
>;

export function withBookSource(book: Book): Book {
  const src = BOOK_SOURCES[book.id];
  if (!src) return book;
  return {
    ...book,
    archiveId: src.identifier,
    embedUrl: src.embedUrl,
    pdfSizeBytes: src.pdfSize,
  };
}

const RAW_EXTRA_BOOKS: Book[] = [
  {
    id: 'book-tafsir-ibn-kathir',
    title: 'تفسير القرآن العظيم (تفسير ابن كثير)',
    author: 'الإمام الحافظ ابن كثير',
    category: 'تفسير',
    description: 'من أعظم كتب التفسير بالمأثور؛ يفسّر القرآن بالقرآن ثم بالسنة النبوية وأقوال الصحابة والتابعين بأسلوب رصين وموثق.',
    pages: 2100,
    coverImage: covTafsirIbnKathir,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'منهج تفسير القرآن بالقرآن',
        paragraphs: [
          'أصح طرق التفسير أن يُفسَّر القرآن بالقرآن؛ فما أُجمل في موضع بُسِط في موضع آخر، ثم بالسنة النبوية فإنها شارحة للقرآن وموضحة له، ثم بأقوال الصحابة الذين شهدوا التنزيل.',
        ],
      },
    ],
  },
  {
    id: 'book-mukhtasar-tafsir',
    title: 'المختصر في تفسير القرآن الكريم',
    author: 'مركز تفسير للدراسات القرآنية',
    category: 'تفسير',
    description: 'تفسير معاصر شديد الإيجاز والوضوح، يُعنى ببيان المعنى المباشر للآيات ومقاصد السور والفوائد الهدايية في هامش المصحف.',
    pages: 604,
    coverImage: covMukhtasarTafsir,
    coverTone: '#115E59',
    sampleChapters: [
      {
        heading: 'ميزة الجمع بين الإيجاز والهداية',
        paragraphs: [
          'صُمّم هذا التفسير ليرافق القارئ أثناء ورده اليومي من المصحف، فيحلّ غريب الكلمات ويجلي مقاصد كل سورة بلغة عربية سهلة ومعاصرة.',
        ],
      },
    ],
  },
  {
    id: 'book-safwat-tafasir',
    title: 'صفوة التفاسير',
    author: 'محمد علي الصابوني',
    category: 'تفسير',
    description: 'تفسير جامع يجمع خلاصة أقوال أئمة التفسير في المعاني والبيان والإعراب واللطائف البلاغية بأسلوب مرتب ومشرق.',
    pages: 1580,
    coverImage: covSafwatTafasir,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'بين يدي السور ومناسباتها',
        paragraphs: [
          'يمهّد المؤلف لكل سورة ببيان عدد آياتها ومكيّها ومدنيّها وأبرز مقاصدها، ثم يشرح المفردات اللغوية واللطائف البلاغية بصياغة سلسة.',
        ],
      },
    ],
  },
  {
    id: 'book-aysar-tafasir',
    title: 'أيسر التفاسير لكلام العلي الكبير',
    author: 'أبو بكر جابر الجزائري',
    category: 'تفسير',
    description: 'تفسير مبسّط يقسّم السور إلى مقاطع، ويبيّن شرح الكلمات والمعنى الإجمالي والهدايات العملية المستنبطة من الآيات.',
    pages: 1650,
    coverImage: covAysarTafasir,
    coverTone: '#1E463A',
    sampleChapters: [
      {
        heading: 'خطوات التدبر العملي للآيات',
        paragraphs: [
          'يجمع الكتاب بعد كل مجموعة من الآيات هدايات إيمانية وعملية تعين المسلم على تحويل فهم القرآن إلى سلوك حيّ في يومه.',
        ],
      },
    ],
  },
  {
    id: 'book-tafsir-muyassar',
    title: 'التفسير الميسر',
    author: 'مجمع الملك فهد لطباعة المصحف الشريف',
    category: 'تفسير',
    description: 'تفسير معتمد أعدّه نخبة من العلماء لتقريب معاني كتاب الله إلى عموم القراء بعبارات محررة دقيقة ومختصرة.',
    pages: 604,
    coverImage: covTafsirMuyassar,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'غاية تقريب المعنى الصحيح',
        paragraphs: [
          'يمتاز التفسير الميسر بالاقتصار على المعنى الراجح عند أئمة التفسير وتجنّب الاستطراد، ليبقى مرجعًا أوليًا سريعًا لكل قارئ.',
        ],
      },
    ],
  },
  {
    id: 'book-tafsir-qurtubi',
    title: 'الجامع لأحكام القرآن (تفسير القرطبي)',
    author: 'الإمام شمس الدين القرطبي',
    category: 'تفسير',
    description: 'موسوعة فقهية تفسيرية بديعة، تهتم باستنباط الأحكام الشرعية والآداب القرآنية والقراءات وعلوم اللغة العربية.',
    pages: 2400,
    coverImage: covTafsirQurtubi,
    coverTone: '#4A2C2A',
    sampleChapters: [
      {
        heading: 'استنباط الأحكام والآداب من القرآن',
        paragraphs: [
          'يعرض الإمام القرطبي مسائل الفقه المرتبطة بآيات الأحكام بموضوعية وإنصاف بين المذاهب الإسلامية، مع ثراء لغوي وشعري نادر.',
        ],
      },
    ],
  },
  {
    id: 'book-itqan-suyuti',
    title: 'الإتقان في علوم القرآن',
    author: 'الإمام جلال الدين السيوطي',
    category: 'علوم القرآن',
    description: 'المرجع الأوسع في علوم القرآن الكريم؛ يتناول ثمانين نوعًا من أنواع هذا العلم الشريف من المكي والمدني إلى الإعجاز والتفسير.',
    pages: 1120,
    coverImage: covItqanSuyuti,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'مقدمات علوم الوحي والتنزيل',
        paragraphs: [
          'يقدّم السيوطي خريطة علمية متكاملة لمباحث الوحي، وأسباب النزول، والقراءات المتواترة، وإحكام النظم القرآني.',
        ],
      },
    ],
  },
  {
    id: 'book-tibyan-nawawi',
    title: 'التبيان في آداب حملة القرآن',
    author: 'الإمام يحيى بن شرف النووي',
    category: 'علوم القرآن',
    description: 'رسالة مباركة في آداب تلاوة القرآن وتعليمه وحفظه، وما ينبغي أن يتحلى به القارئ والمعلم والمتعلم من إخلاص ووقار.',
    pages: 195,
    coverImage: covTibyanNawawi,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'آداب القارئ مع كتاب الله',
        paragraphs: [
          'أول ما يبدأ به حامل القرآن الإخلاص التام لله تعالى، وحضور القلب والتدبر أثناء التلاوة، وتعظيم كلام الله والعمل بما فيه.',
        ],
      },
    ],
  },
  {
    id: 'book-naba-azeem',
    title: 'النبأ العظيم: نظرات جديدة في القرآن الكريم',
    author: 'محمد عبد الله دراز',
    category: 'علوم القرآن',
    description: 'دراسة أدبية وفكرية رفيعة في مصدر القرآن الكريم وإعجازه البياني والعلمي ونظمه الفريد الذي أعجز الفصحاء.',
    pages: 260,
    coverImage: covNabaAzeem,
    coverTone: '#2E294E',
    sampleChapters: [
      {
        heading: 'جمال النظم القرآني وتماسك السورة',
        paragraphs: [
          'يتأمل الدكتور دراز في وحدة السورة القرآنية وتناغم مقاطعها كالبنيان المرصوص الذي تلتقي فيه دقة المعنى وروعة الإيقاع.',
        ],
      },
    ],
  },
  {
    id: 'book-qawaid-tadabbur',
    title: 'قواعد التدبر الأمثل لكتاب الله عز وجل',
    author: 'عبد الرحمن حبنكة الميداني',
    category: 'علوم القرآن',
    description: 'دليل منهجي رائع يشرح أربعين قاعدة عملية تعين القارئ على فهم دلالات الآيات وتدبّر مقاصدها وإشاراتها.',
    pages: 480,
    coverImage: covQawaidTadabbur,
    coverTone: '#1B4D3E',
    sampleChapters: [
      {
        heading: 'لماذا نحتاج قواعد للتدبر؟',
        paragraphs: [
          'التدبر هو التفكر الشامل الواصل إلى أواخر دلالات الكلم ومراميه البعيدة، وتساعد هذه القواعد على ضبط الفهم واستخراج الكنوز الإيمانية.',
        ],
      },
    ],
  },
  {
    id: 'book-mukhtasar-bukhari',
    title: 'مختصر صحيح البخاري (جمع النهاية في بدء الخير والغاية)',
    author: 'ابن أبي جمرة الأندلسي',
    category: 'حديث',
    description: 'اختصار مبارك لأبرز الأحاديث النبوية الجامعة في صحيح الإمام البخاري لتقريبها إلى طلاب العلم والقرّاء.',
    pages: 320,
    coverImage: covMukhtasarBukhari,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'بركة العناية بالصحيحين',
        paragraphs: [
          'انتقى المؤلف قرابة ثلاثمائة حديث من أصح كتاب بعد كتاب الله لتكون زادًا قريب المأخذ في الإيمان والآداب والعبادات.',
        ],
      },
    ],
  },
  {
    id: 'book-mukhtasar-muslim',
    title: 'مختصر صحيح مسلم',
    author: 'الإمام زكي الدين المنذري',
    category: 'حديث',
    description: 'ترتيب بديع واختصار دقيق لصحيح الإمام مسلم بحذف الأسانيد المكررة مع الحفاظ على متون الأحاديث النبوية الصحيحة.',
    pages: 680,
    coverImage: covMukhtasarMuslim,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'تيسير مطالعة السنة النبوية',
        paragraphs: [
          'يمكّن هذا المختصر القارئ من الاطلاع السلس على أبواب صحيح مسلم كاملة بوضوح وسرعة وصول إلى المعاني النبوية.',
        ],
      },
    ],
  },
  {
    id: 'book-adab-mufrad',
    title: 'الأدب المفرد',
    author: 'الإمام محمد بن إسماعيل البخاري',
    category: 'حديث',
    description: 'مجموعة نفيسة من الأحاديث والآثار في بر الوالدين وصلة الرحم وحسن الجوار والرفق وسائر الأخلاق الإسلامية.',
    pages: 490,
    coverImage: covAdabMufrad,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'باب بر الوالدين وحسن الصحبة',
        paragraphs: [
          'استهل الإمام البخاري كتاب الأدب المفرد بأبواب بر الوالدين، تأكيدًا على مكانة الإحسان إليهما كأول معالم الخلق الكريم.',
        ],
      },
    ],
  },
  {
    id: 'book-bulugh-maram',
    title: 'بلوغ المرام من أدلة الأحكام',
    author: 'الحافظ ابن حجر العسقلاني',
    category: 'حديث',
    description: 'متن حديثي جامع لأدلة الأحكام الفقهية من العبادات والمعاملات، يُعدّ عمدةً أساسية لطلاب الفقه والحديث.',
    pages: 420,
    coverImage: covBulughMaram,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'منهج تخريج أحاديث الأحكام',
        paragraphs: [
          'أورد الحافظ ابن حجر أصح الروايات في كل باب فقهي مع بيان درجتها ومخرجها بدقة علمية رفيعة.',
        ],
      },
    ],
  },
  {
    id: 'book-jami-ulum-hikam',
    title: 'جامع العلوم والحكم',
    author: 'الحافظ ابن رجب الحنبلي',
    category: 'حديث',
    description: 'شرح عميق ومؤثّر لخمسين حديثًا من جوامع كلم النبي ﷺ، يجمع بين التحقيق الفقهي ورقة المواعظ وتزكية القلوب.',
    pages: 920,
    coverImage: covJamiUlumHikam,
    coverTone: '#3D2C2E',
    sampleChapters: [
      {
        heading: 'جوامع الكلم النبوي',
        paragraphs: [
          'أكمل ابن رجب الأربعين النووية إلى خمسين حديثًا، وبسط معانيها بأسلوب يربط القلب بمحبة الله والعمل المخلص.',
        ],
      },
    ],
  },
  {
    id: 'book-shamail-tirmidhi',
    title: 'الشمائل المحمدية',
    author: 'الإمام أبو عيسى الترمذي',
    category: 'حديث',
    description: 'أبدع كتاب في وصف النبي ﷺ خَلقًا وخُلقًا، ولباسه ومشيه وضحكه وعبادته وتواضعه ورحمته بأهله وأصحابه.',
    pages: 310,
    coverImage: covShamailTirmidhi,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'صفاته ﷺ وأخلاقه الرحيمة',
        paragraphs: [
          'تُقرأ الشمائل المحمدية لتزداد القلوب محبةً لرسول الله ﷺ واقتداءً بسيرته وهديه اللطيف في سائر شؤون الحياة.',
        ],
      },
    ],
  },
  {
    id: 'book-lulu-marjan',
    title: 'اللؤلؤ والمرجان فيما اتفق عليه الشيخان',
    author: 'محمد فؤاد عبد الباقي',
    category: 'حديث',
    description: 'مجموعة جليلة تضم الأحاديث التي اتفق الإمامان البخاري ومسلم على إخراجها، وتُعدّ أعلى درجات الصحة الحديثية.',
    pages: 780,
    coverImage: covLuluMarjan,
    coverTone: '#6B2424',
    sampleChapters: [
      {
        heading: 'أعلى درجات الصحة في السنة',
        paragraphs: [
          'جمع المؤلف ما يقارب ألفي حديث متفق عليها مرتبةً على أبواب صحيح مسلم ومشروحة الفهارس بعناية بالغة.',
        ],
      },
    ],
  },
  {
    id: 'book-seerah-ibn-hisham',
    title: 'السيرة النبوية لابن هشام',
    author: 'أبو محمد عبد الملك بن هشام',
    category: 'سيرة',
    description: 'أصل كتب السيرة النبوية وأقدم مصادرها المعتمدة، يحكي حياة النبي ﷺ ودعوته وغزواته وأحداث الصدر الأول.',
    pages: 1320,
    coverImage: covSeerahIbnHisham,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'مقدمات البعثة ومولد النور',
        paragraphs: [
          'حرّر ابن هشام سيرة ابن إسحاق ونقّحها لتصبح المرجع الأول الذي أخذت عنه أجيال المؤرخين والباحثين.',
        ],
      },
    ],
  },
  {
    id: 'book-fiqh-seerah-ghazali',
    title: 'فقه السيرة',
    author: 'الشيخ محمد الغزالي',
    category: 'سيرة',
    description: 'قراءة فكرية وإيمانية معاصرة لأحداث السيرة النبوية، تستخرج منها الدروس الحضارية والتربوية لحاضر الأمة.',
    pages: 510,
    coverImage: covFiqhSeerahGhazali,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'السيرة منهاج حياة متجدد',
        paragraphs: [
          'لا يكتفي الشيخ الغزالي بسرد الوقائع، بل يحلّل حكمتها ويستنطق عبرها في بناء الإنسان والأخلاق والمجتمع.',
        ],
      },
    ],
  },
  {
    id: 'book-nur-yaqeen',
    title: 'خلاصة نور اليقين في سيرة سيد المرسلين',
    author: 'عمر عبد الجبار / محمد الخضري بك',
    category: 'سيرة',
    description: 'مختصر واضح ومحبوب للسيرة النبوية المباركة، ملائم للتدريس الأسري والمطالعة الميسرة لجميع الأعمار.',
    pages: 185,
    coverImage: covNurYaqeen,
    coverTone: '#115E59',
    sampleChapters: [
      {
        heading: 'محطات السيرة في صور موجزة',
        paragraphs: [
          'يُعرّف القارئ بترتيب أحداث العهدين المكي والمدني بأسلوب واضح يسهّل التثبيت والتأمل.',
        ],
      },
    ],
  },
  {
    id: 'book-hadha-habib',
    title: 'هذا الحبيب محمد ﷺ يا محب',
    author: 'أبو بكر جابر الجزائري',
    category: 'سيرة',
    description: 'عرض وجداني مؤثّر لسيرة النبي ﷺ يمتزج فيه التحقيق التاريخي بالمحبة والشوق والعبر العملية.',
    pages: 590,
    coverImage: covHadhaHabib,
    coverTone: '#0F4C5C',
    sampleChapters: [
      {
        heading: 'نداء المحبة والاقتداء',
        paragraphs: [
          'يختم المؤلف كل موقف من السيرة النبوية بعِبر إيمانية عملية توقظ القلب وتبعث على السير على خطى الحبيب ﷺ.',
        ],
      },
    ],
  },
  {
    id: 'book-zad-maad',
    title: 'زاد المعاد في هدي خير العباد',
    author: 'الإمام ابن قيم الجوزية',
    category: 'سيرة',
    description: 'سِفر فريد يجمع بين السيرة والفقه والتزكية؛ يعرض هدي النبي ﷺ في عبادته وسفره وأحكامه وأخلاقه وطبه.',
    pages: 1800,
    coverImage: covZadMaad,
    coverTone: '#1E463A',
    sampleChapters: [
      {
        heading: 'معرفة هدي النبي ﷺ في كل حال',
        paragraphs: [
          'يبيّن ابن القيم أن كمال السعادة في متابعة هدي النبي ﷺ في العبادات والمعاملات والأذكار وآداب اليوم والليلة.',
        ],
      },
    ],
  },
  {
    id: 'book-seerah-durus-sibai',
    title: 'السيرة النبوية: دروس وعبر',
    author: 'الدكتور مصطفى السباعي',
    category: 'سيرة',
    description: 'كتاب رشيق ومؤثر يضيء أبرز محطات السيرة النبوية وما تنطوي عليه من حكم ودروس تربوية واجتماعية.',
    pages: 210,
    coverImage: covSeerahDurusSibai,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'كيف نقرأ السيرة قراءة واعية؟',
        paragraphs: [
          'يركز الدكتور السباعي على ربط أحداث الدعوة النبوية بسنن الله في الثبات والتخطيط والنصر وإصلاح النفوس.',
        ],
      },
    ],
  },
  {
    id: 'book-kitab-tawhid',
    title: 'كتاب التوحيد',
    author: 'محمد بن عبد الوهاب',
    category: 'عقيدة',
    description: 'رسالة موجزة ومؤصلة في توحيد الله وإخلاص العبادة له، مستدلةً بآيات القرآن الكريم وصحيح السنة النبوية.',
    pages: 180,
    coverImage: covKitabTawhid,
    coverTone: '#283618',
    sampleChapters: [
      {
        heading: 'فضل التوحيد وإخلاص العبادة لله',
        paragraphs: [
          'التوحيد هو حق الله على عباده وأساس قبول الأعمال، وسبب الأمن والهداية في الدنيا والآخرة.',
        ],
      },
    ],
  },
  {
    id: 'book-usul-thalatha',
    title: 'شرح الأصول الثلاثة وأدلتها',
    author: 'محمد بن عبد الوهاب (مع شرح ميسر)',
    category: 'عقيدة',
    description: 'تأسيس إيماني واضح للمبادئ الكبرى التي يحتاجها كل مسلم: معرفة ربه، ودينه، ونبيه محمد ﷺ.',
    pages: 165,
    coverImage: covUsulThalatha,
    coverTone: '#1E463A',
    sampleChapters: [
      {
        heading: 'المراتب الثلاث: الإسلام والإيمان والإحسان',
        paragraphs: [
          'يبدأ المؤلف بأهمية العلم والعمل والدعوة والصبر على الأذى فيها، ثم يبسط أصول المعرفة الإيمانية بأدلتها الواضحة.',
        ],
      },
    ],
  },
  {
    id: 'book-aqidah-tahawiyyah',
    title: 'متن العقيدة الطحاوية',
    author: 'الإمام أبو جعفر الطحاوي',
    category: 'عقيدة',
    description: 'متن عقدي تاريخي جامع لثوابت عقيدة أهل السنة والجماعة، حظي بالقبول والشرح الواسع عبر القرون.',
    pages: 90,
    coverImage: covAqidahTahawiyyah,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'بيان أصول اعتقاد المسلمين',
        paragraphs: [
          'يُعَدُّ متن الطحاوية من أصفى المختصرات التي صاغت أصول الإيمان في عبارات متينة محكمة سهلة الاستحضار.',
        ],
      },
    ],
  },
  {
    id: 'book-maarij-qabul',
    title: 'معارج القبول بشرح سلم الوصول',
    author: 'الشيخ حافظ بن أحمد حكمي',
    category: 'عقيدة',
    description: 'موسوعة عقدية نفيسة تشرح منظومة سلم الوصول بأسلوب واضح غني بالأدلة القرآنية والنبوية وأقوال السلف.',
    pages: 1200,
    coverImage: covMaarijQabul,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'رحلة اليقين في معرفة أركان الإيمان',
        paragraphs: [
          'ينظم الكتاب مباحث الإيمان بالله والملائكة والكتب والرسل واليوم الآخر والقدر بعناية وتأصيل علمي رفيع.',
        ],
      },
    ],
  },
  {
    id: 'book-iman-yasin',
    title: 'الإيمان: أركانه حقيقته نواقضه',
    author: 'الدكتور محمد نعيم ياسين',
    category: 'عقيدة',
    description: 'دراسة معاصرة منهجية وميسّرة تُعرض فيها أركان الإيمان وحقيقته وأثره العملي في حياة الفرد والمجتمع.',
    pages: 340,
    coverImage: covImanYasin,
    coverTone: '#1F3A52',
    sampleChapters: [
      {
        heading: 'أثر الإيمان الصادق في طمأنينة الحياة',
        paragraphs: [
          'الإيمان ليس مجرد معرفة نظرية، بل هو تصديق بالقلب وإقرار باللسان وعمل بالجوارح يثمر السكينة والاستقامة.',
        ],
      },
    ],
  },
  {
    id: 'book-fiqh-muyassar',
    title: 'الفقه الميسر في ضوء الكتاب والسنة',
    author: 'نخبة من العلماء',
    category: 'فقه',
    description: 'مرجع فقهي واضح ومحرّر يعرض أحكام العبادات والمعاملات الأساسية بدليلها من الكتاب والسنة دون تعقيد.',
    pages: 480,
    coverImage: covFiqhMuyassar,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'مدخل إلى فقه الطهارة والصلاة',
        paragraphs: [
          'يجمع الكتاب بين صحة الدليل وسلاسة العرض وتنظيم المسائل، ليكون عونًا يوميًا لكل مسلم.',
        ],
      },
    ],
  },
  {
    id: 'book-minhaj-muslim',
    title: 'منهاج المسلم',
    author: 'أبو بكر جابر الجزائري',
    category: 'فقه',
    description: 'دليل شامل لحياة المسلم يجمع بين العقيدة والآداب والأخلاق والعبادات والمعاملات في مجلد واحد سهل المأخذ.',
    pages: 560,
    coverImage: covMinhajMuslim,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'بناء شخصية المسلم المتكاملة',
        paragraphs: [
          'رسم المؤلف في كتابه منهجًا تربويًا متكاملًا يربط بين صلاح القلب وحسن المعاملة وإقامة الشعائر.',
        ],
      },
    ],
  },
  {
    id: 'book-mulakhas-fiqhi',
    title: 'الملخص الفقهي',
    author: 'صالح بن فوزان الفوزان',
    category: 'فقه',
    description: 'ملخص فقهي منهجي ميسّر يغطي أبواب الطهارة والصلاة والزكاة والصيام والحج والبيوع والأحوال الشخصية.',
    pages: 820,
    coverImage: covMulakhasFiqhi,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'ترتيب أبواب الفقه بلغة واضحة',
        paragraphs: [
          'يعتمد الكتاب تقسيمات واضحة وفصولًا قصيرة تيسّر على القارئ فهم المسألة ودليلها بسرعة.',
        ],
      },
    ],
  },
  {
    id: 'book-umdat-ahkam',
    title: 'عمدة الأحكام (شرح ابن عثيمين)',
    author: 'عبد الغني المقدسي (شرح ابن عثيمين)',
    category: 'فقه',
    description: 'شرح تربوي ميسّر لأحاديث الأحكام المتفق عليها بين البخاري ومسلم، غني بالفوائد العلمية والعملية.',
    pages: 910,
    coverImage: covUmdatAhkam,
    coverTone: '#3D2C2E',
    sampleChapters: [
      {
        heading: 'استنباط الفوائد الفقهية من الصحيحين',
        paragraphs: [
          'تتجلى في هذا الشرح دقة استنباط الأحكام مع أسلوب تربوي قريب يرسخ الفقه في ذهن المتعلم.',
        ],
      },
    ],
  },
  {
    id: 'book-sifat-salah',
    title: 'صفة صلاة النبي ﷺ',
    author: 'محمد ناصر الدين الألباني',
    category: 'فقه',
    description: 'بحث حديثي موثّق يصف هيئة صلاة النبي ﷺ من التكبير إلى التسليم كما لو أن القارئ يراها.',
    pages: 230,
    coverImage: covSifatSalah,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'الخشوع واتباع الهدي النبوي في الصلاة',
        paragraphs: [
          'كلما اقتربت صلاة المسلم من صفة صلاة النبي ﷺ ظاهرًا وباطنًا عظمت ثمرتها في طمأنينة القلب وتزكية النفس.',
        ],
      },
    ],
  },
  {
    id: 'book-minhaj-qasidin',
    title: 'مختصر منهاج القاصدين',
    author: 'ابن قدامة المقدسي',
    category: 'رقائق',
    description: 'خلاصة مهذبة وموثقة في العبادات والعادات والمهلكات والمنجيات، يُعنى بإحياء معاني القلوب والإخلاص.',
    pages: 520,
    coverImage: covMinhajQasidin,
    coverTone: '#2E294E',
    sampleChapters: [
      {
        heading: 'أعمال القلوب وأثرها في الصلاح',
        paragraphs: [
          'ينبّه المؤلف إلى أن مدار النجاة على سلامة القلب من الآفات الخفية كالرياء والعجب، وعمارته بالتقوى والمراقبة.',
        ],
      },
    ],
  },
  {
    id: 'book-wabil-sayyib',
    title: 'الوابل الصيب من الكلم الطيب',
    author: 'الإمام ابن قيم الجوزية',
    category: 'رقائق',
    description: 'تحفة إيمانية فريدة تتحدث عن ثمرات الذكر وفوائده العظيمة وأذكار اليوم والليلة بأسلوب رقيق عذب.',
    pages: 240,
    coverImage: covWabilSayyib,
    coverTone: '#0F4C5C',
    sampleChapters: [
      {
        heading: 'أكثر من مئة فائدة لذكر الله تعالى',
        paragraphs: [
          'يعدّد ابن القيم فوائد الذكر للقلب والروح والحياة، فيصفه بأنه حياة القلوب وغذاء الأرواح وطارد للهموم والأحزان.',
        ],
      },
    ],
  },
  {
    id: 'book-fawaid-ibn-qayyim',
    title: 'الفوائد',
    author: 'الإمام ابن قيم الجوزية',
    category: 'رقائق',
    description: 'تأملات قرآنية وخواطر إيمانية عميقة في التوكل والصبر والرزق والعلم والصدق وإصلاح القلب.',
    pages: 280,
    coverImage: covFawaidIbnQayyim,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'حلاوة الأنس بالله وصدق التوكل',
        paragraphs: [
          'تُعدّ شذرات الفوائد من أرقّ ما كُتب في التراث الإسلامي، إذ تكشف أسرار العلاقة اليومية بين العبد وربه.',
        ],
      },
    ],
  },
  {
    id: 'book-sayd-khatir',
    title: 'صيد الخاطر',
    author: 'الإمام أبو الفرج ابن الجوزي',
    category: 'رقائق',
    description: 'مقالات وتأملات نفسية وتربوية صادقة قيّد فيها ابن الجوزي خواطره عن الحياة والعلم والتوبة والهمة العالية.',
    pages: 540,
    coverImage: covSaydKhatir,
    coverTone: '#4A2C2A',
    sampleChapters: [
      {
        heading: 'صيانة الخواطر واغتنام العمر',
        paragraphs: [
          'يأسر صيد الخاطر قارئه بصدقه وقربه من واقع النفس البشرية، وبقدرته على إيقاظ الهمة وترشيد الوقت.',
        ],
      },
    ],
  },
  {
    id: 'book-jaddid-hayatak',
    title: 'جدد حياتك',
    author: 'الشيخ محمد الغزالي',
    category: 'رقائق',
    description: 'كتاب تربوي نفسي بديع يربط بين مبادئ الإسلام السمحة ومهارات التغلب على القلق والتفكير السلبي وبناء الأمل.',
    pages: 310,
    coverImage: covJaddidHayatak,
    coverTone: '#115E59',
    sampleChapters: [
      {
        heading: 'عِش في حدود يومك بتوكل ويقين',
        paragraphs: [
          'يبيّن الشيخ الغزالي كيف يستعيد الإنسان إشراق يومه بالرضا والتفاؤل والعمل البنّاء والتخلي عن أسر المخاوف.',
        ],
      },
    ],
  },
  {
    id: 'book-la-tahzan',
    title: 'لا تحزن',
    author: 'الدكتور عائض القرني',
    category: 'رقائق',
    description: 'جرعة إيمانية دافئة تعالج مشاعر الحزن والضيق بتأملات قرآنية وأحاديث نبوية وحكم وقصص من التراث.',
    pages: 560,
    coverImage: covLaTahzan,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'إشراقة الأمل مع كل صباح جديد',
        paragraphs: [
          'يدعو الكتاب القارئ إلى ترك التحسر على ما فات والانشغال بشكر النعم القائمة وحسن الظن بالله.',
        ],
      },
    ],
  },
  {
    id: 'book-suwar-sahaba',
    title: 'صور من حياة الصحابة',
    author: 'عبد الرحمن رأفت الباشا',
    category: 'تاريخ إسلامي',
    description: 'لوحات أدبية مشرقة تروي بطولات وإيمان وتضحيات جيل الصحابة الكرام بأسلوب قصصي آسر ومحبب.',
    pages: 480,
    coverImage: covSuwarSahaba,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'نماذج مضيئة في البذل واليقين',
        paragraphs: [
          'ينقل الكاتب القارئ إلى عصور الصدر الأول ليعيش مواقف أنس بن النضر وسعيد بن عامر ومصعب بن عمير رضي الله عنهم.',
        ],
      },
    ],
  },
  {
    id: 'book-suwar-tabieen',
    title: 'صور من حياة التابعين',
    author: 'عبد الرحمن رأفت الباشا',
    category: 'تاريخ إسلامي',
    description: 'سير عاطرة لنخبة من أئمة التابعين في العلم والزهد والورع والعدل كسعيد بن المسيّب وعمر بن عبد العزيز والحسن البصري.',
    pages: 440,
    coverImage: covSuwarTabieen,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'الورثة المخلصون لمنهج النبوة',
        paragraphs: [
          'تُظهر هذه القصص كيف حمل التابعون مشعل الإيمان والعلم بأمانة وإخلاص عبر أرجاء العالم الإسلامي.',
        ],
      },
    ],
  },
  {
    id: 'book-rijal-hawl-rasul',
    title: 'رجال حول الرسول',
    author: 'خالد محمد خالد',
    category: 'تاريخ إسلامي',
    description: 'تراجم أدبية نابضة بالحياة لستين صحابيًا حول النبي ﷺ تبرز تنوّع مواهبهم وصدق إخلاصهم.',
    pages: 520,
    coverImage: covRijalHawlRasul,
    coverTone: '#3D2C2E',
    sampleChapters: [
      {
        heading: 'العظمة الإنسانية في مدرسة النبوة',
        paragraphs: [
          'يسلّط الكتاب الضوء على القيم الأخلاقية والإنسانية الفريدة التي صاغها الإيمان في نفوس صحابة الرسول ﷺ.',
        ],
      },
    ],
  },
  {
    id: 'book-khulafa-rasul',
    title: 'خلفاء الرسول',
    author: 'خالد محمد خالد',
    category: 'تاريخ إسلامي',
    description: 'قراءة أدبية وتاريخية ميسّرة لسير الخلفاء الراشدين الأربعة وعمر بن عبد العزيز وما قدّموه من عدل ورحمة.',
    pages: 470,
    coverImage: covKhulafaRasul,
    coverTone: '#1E463A',
    sampleChapters: [
      {
        heading: 'معالم الحكم الراشد والعدل',
        paragraphs: [
          'يعرض الكتاب كيف تحولت المبادئ النبوية إلى واقع يومي في التواضع والعدل وخدمة الناس.',
        ],
      },
    ],
  },
  {
    id: 'book-qasas-tarikh',
    title: 'قصص من التاريخ',
    author: 'الشيخ علي الطنطاوي',
    category: 'قصص دينية',
    description: 'مجموعة قصصية شيّقة من عيون التاريخ الإسلامي، مكتوبة بقلم علي الطنطاوي الساحر الذي يجمع بين المتعة والعبرة.',
    pages: 310,
    coverImage: covQasasTarikh,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'روح العبرة في السرد القصصي',
        paragraphs: [
          'يختار الطنطاوي مواقف تاريخية مؤثرة تعيد للأذهان قيم الشجاعة والمروءة والأمانة وحفظ العهد.',
        ],
      },
    ],
  },
  {
    id: 'book-qasas-hayah',
    title: 'قصص من الحياة',
    author: 'الشيخ علي الطنطاوي',
    category: 'قصص دينية',
    description: 'قصص إنسانية وتربوية مستوحاة من الواقع اليومي، تفيض بالحكمة والصدق واللمسات الإيمانية الرقيقة.',
    pages: 290,
    coverImage: covQasasHayah,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'دروس الواقع بعيون الإيمان',
        paragraphs: [
          'تلتقط هذه القصص تفاصيل الحياة البسيطة وتبرز كيف تترك الأمانة والرحمة والرضا أثرًا لا يُمحى.',
        ],
      },
    ],
  },
  {
    id: 'book-liannaka-allah',
    title: 'لأنك الله: رحلة إلى السماء السابعة',
    author: 'علي بن جابر الفيفي',
    category: 'قصص دينية',
    description: 'رحلة وجدانية لطيفة في رحاب بعض أسماء الله الحسنى كالصمد والحفيظ واللطيف والشافي والشكور والوكيل.',
    pages: 192,
    coverImage: covLiannakaAllah,
    coverTone: '#0F4C5C',
    sampleChapters: [
      {
        heading: 'أثر أسماء الله الحسنى في جبر القلوب',
        paragraphs: [
          'يتأمل الكاتب في لطف الله وعنايته بعباده في مواقف الضعف والرجاء بلغة عذبة تلامس القلب.',
        ],
      },
    ],
  },
  {
    id: 'book-tarbiyat-awlad',
    title: 'تربية الأولاد في الإسلام',
    author: 'الدكتور عبد الله ناصح علوان',
    category: 'الأسرة والتربية',
    description: 'موسوعة تربوية أسرية شاملة تعالج التربية الإيمانية والخلقية والنفسية والعلمية للأبناء بمنهج إسلامي متوازن.',
    pages: 960,
    coverImage: covTarbiyatAwlad,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'أسس التربية الإيمانية والقدوة الصالحة',
        paragraphs: [
          'يؤكد المؤلف أن أبلغ وسيلة في تربية الأبناء هي القدوة الحية داخل البيت المقترنة بالرحمة والحوار الواعي.',
        ],
      },
    ],
  },
  {
    id: 'book-fatatni-salah',
    title: 'فاتتني صلاة',
    author: 'إسلام جمال',
    category: 'الأسرة والتربية',
    description: 'دليل عملي معاصر يعالج أسباب الفتور في المحافظة على الصلاة ويقدّم خطوات لطيفة للانتظام والخشوع فيها.',
    pages: 228,
    coverImage: covFatatniSalah,
    coverTone: '#1F3A52',
    sampleChapters: [
      {
        heading: 'كيف تصبح الصلاة قرة عينك؟',
        paragraphs: [
          'يتناول الكتاب بناء عادة الصلاة بوعي وحب وتنظيم للوقت والبيئة المحيطة لتكون الصلاة ملاذ راحة لا عبئًا.',
        ],
      },
    ],
  },
  {
    id: 'book-wahy-qalam',
    title: 'وحي القلم',
    author: 'مصطفى صادق الرافعي',
    category: 'الأدب واللغة',
    description: 'روائع المقالات والقصص الأدبية والإسلامية بأسلوب بياني بديع يُعدّ من قمم النثر العربي الحديث.',
    pages: 890,
    coverImage: covWahyQalam,
    coverTone: '#4A2C2A',
    sampleChapters: [
      {
        heading: 'جمال البيان العربي في خدمة القيم',
        paragraphs: [
          'يجمع وحي القلم بين سحر اللغة العربية وعمق المعاني الإيمانية والإنسانية في صور أدبية خالدة.',
        ],
      },
    ],
  },
  {
    id: 'book-qasas-nabiyyin-kids',
    title: 'قصص النبيين للأطفال',
    author: 'أبو الحسن علي الحسني الندوي',
    category: 'كتب للناشئة',
    description: 'سلسلة تربوية محببة تروي قصص أنبياء الله عليهم السلام بلغة عربية سلسة وإيقاع مشوّق يناسب الناشئة.',
    pages: 240,
    coverImage: covQasasNabiyyinKids,
    coverTone: '#115E59',
    sampleChapters: [
      {
        heading: 'بداية الحكاية مع أنبياء الله',
        paragraphs: [
          'صيغت هذه القصص بعبارات قصيرة دافئة تغرس في نفوس الصغار محبة الله والتوكل عليه والصدق والشجاعة.',
        ],
      },
    ],
  },
];

export const EXTRA_BOOKS: Book[] = RAW_EXTRA_BOOKS.map(withBookSource);
