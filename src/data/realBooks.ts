import { Book, BookCategory } from '../types';
import bookRaheeqImg from '../assets/images/real_covers/raheeq.jpg';
import bookRiyadImg from '../assets/images/real_covers/riyad.jpg';
import bookTafsirSaadiImg from '../assets/images/real_covers/saadi.jpg';
import bookArbaeenImg from '../assets/images/real_covers/arbaeen.jpg';
import bookHisnMuslimImg from '../assets/images/real_covers/hisn.jpg';
import bookMadarijImg from '../assets/images/real_covers/madarij.jpg';
import bookQasasImg from '../assets/images/real_covers/qasas.jpg';
import bookFiqhSunnahImg from '../assets/images/real_covers/fiqh.jpg';
import bookUlumQuranImg from '../assets/images/real_covers/ulum.jpg';
import bookAqidahImg from '../assets/images/real_covers/aqidah.jpg';
import bookBidayaImg from '../assets/images/real_covers/bidaya.jpg';
import bookDaDawaImg from '../assets/images/real_covers/dadawa.jpg';

import { EXTRA_BOOKS, withBookSource } from './realBooksExtra';

export const BOOK_CATEGORIES: { id: BookCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'تفسير', label: 'تفسير' },
  { id: 'علوم القرآن', label: 'علوم القرآن' },
  { id: 'حديث', label: 'حديث' },
  { id: 'سيرة', label: 'سيرة' },
  { id: 'عقيدة', label: 'عقيدة' },
  { id: 'فقه', label: 'فقه' },
  { id: 'رقائق', label: 'رقائق' },
  { id: 'تاريخ إسلامي', label: 'تاريخ إسلامي' },
  { id: 'قصص دينية', label: 'قصص دينية' },
  { id: 'الأسرة والتربية', label: 'الأسرة والتربية' },
  { id: 'الأدب واللغة', label: 'الأدب واللغة' },
  { id: 'كتب للناشئة', label: 'كتب للناشئة' },
];

const CORE_BOOKS: Book[] = [
  {
    id: 'book-raheeq',
    title: 'الرحيق المختوم',
    author: 'صفي الرحمن المباركفوري',
    category: 'سيرة',
    description:
      'من أشهر كتب السيرة النبوية المعاصرة وأكثرها إشراقًا وترتيبًا، نال الجائزة الأولى في مسابقة رابطة العالم الإسلامي للسيرة النبوية.',
    pages: 520,
    externalUrl: 'https://shamela.ws/book/23650',
    coverImage: bookRaheeqImg,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'العرب قبل الإسلام والحاجة إلى الرسالة',
        paragraphs: [
          'انبعث نور الرسالة المحمدية في بيئة احتاج فيها العالم كله إلى هداية تعيد للإنسان كرامته وتصله بخالقه الواحد الأحد. وكانت جزيرة العرب بما فيها من شهامة وصدق لغةٍ مهيأةً لتحمل هذه الأمانة العظيمة.',
          'مضى المؤلف في عرض أحوال العرب الدينية والاجتماعية بدقة تاريخية ولغة أدبية رصينة تُمهّد للقارئ فهم عظمة التغيير الذي أحدثه الإسلام.',
        ],
      },
      {
        heading: 'العهد المكي وبناء الإيمان',
        paragraphs: [
          'ركزت السنوات الثلاث عشرة في مكة المكرمة على غرس التوحيد الخالص وتزكية النفوس وتعليم الصبر والثبات، فخرج من مدرسة النبوة جيلٌ فريد غيّر وجه التاريخ.',
        ],
      },
    ],
  },
  {
    id: 'book-riyad-salihin',
    title: 'رياض الصالحين من كلام سيد المرسلين',
    author: 'الإمام يحيى بن شرف النووي',
    category: 'حديث',
    description:
      'مجموعة مباركة من الأحاديث النبوية الصحيحة المرتبة في أبواب الأخلاق والآداب والرقائق والعبادات، لا يكاد يخلو منها بيت مسلم.',
    pages: 640,
    externalUrl: 'https://shamela.ws/book/2348',
    coverImage: bookRiyadImg,
    coverTone: '#123B4A',
    sampleChapters: [
      {
        heading: 'باب الإخلاص وإحضار النية',
        paragraphs: [
          'استهل الإمام النووي كتابه بالآيات القرآنية الداعية إلى إخلاص العبادة لله، ثم افتتحه بحديث أمير المؤمنين عمر بن الخطاب رضي الله عنه: إنما الأعمال بالنيات وإنما لكل امرئ ما نوى.',
          'ويذكر العلماء أن هذا الحديث يمثل ميزان الأعمال الباطنة، فبه تتحول العادات اليومية إلى قربات عظيمة متى حسنت النية.',
        ],
      },
    ],
  },
  {
    id: 'book-tafsir-saadi',
    title: 'تيسير الكريم الرحمن في تفسير كلام المنان',
    author: 'عبد الرحمن بن ناصر السعدي',
    category: 'تفسير',
    description:
      'تفسير واضح العبارة قريب المأخذ، يركز على المعنى الإجمالي والهدايات الإيمانية والتربوية للآيات دون إطالة لفظية.',
    pages: 960,
    externalUrl: 'https://shamela.ws/book/42',
    coverImage: bookTafsirSaadiImg,
    coverTone: '#1E463A',
    sampleChapters: [
      {
        heading: 'تفسير سورة الفاتحة',
        paragraphs: [
          'سميت سورة الفاتحة بأم القرآن لأنها جمعت معاني القرآن الثلاثة الكبرى: التوحيد، والأحكام، والأخبار والقصص، وافتتحت بالحمد والثناء والاعتراف بالعبودية والاستعانة بالله وحده.',
        ],
      },
    ],
  },
  {
    id: 'book-arbaeen-nawawi',
    title: 'الأربعون النووية',
    author: 'الإمام يحيى بن شرف النووي',
    category: 'حديث',
    description:
      'متن جامع لاثنين وأربعين حديثًا نبويًا تمثل أصول الدين وقواعده في العقيدة والعمل والأخلاق، يُنصح بحفظه وفهمه لكل طالب علم.',
    pages: 120,
    externalUrl: 'https://shamela.ws/book/12872',
    coverImage: bookArbaeenImg,
    coverTone: '#6B2424',
    sampleChapters: [
      {
        heading: 'الحديث الثاني: مراتب الدين الثلاث',
        paragraphs: [
          'في حديث جبريل الشهير بيّن النبي ﷺ أركان الإسلام الخمسة، وأركان الإيمان الستة، وحقيقة الإحسان: أن تعبد الله كأنك تراه فإن لم تكن تراه فإنه يراك.',
        ],
      },
    ],
  },
  {
    id: 'book-hisn-muslim',
    title: 'حصن المسلم من أذكار الكتاب والسنة',
    author: 'سعيد بن علي بن وهف القحطاني',
    category: 'رقائق',
    description:
      'مرجع يومي ميسر للأذكار والأدعية الثابتة من الكتاب والسنة لجميع أحوال المسلم من الصباح والمساء والنوم والسفر والكرب.',
    pages: 168,
    externalUrl: 'https://shamela.ws/book/26079',
    coverImage: bookHisnMuslimImg,
    coverTone: '#0F4C5C',
    sampleChapters: [
      {
        heading: 'فضل الذكر والمحافظة عليه',
        paragraphs: [
          'قال الله تعالى: ﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾. والأذكار حصن للقلب ومبعث للطمأنينة والبركة في اليوم والليلة.',
        ],
      },
    ],
  },
  {
    id: 'book-madarij',
    title: 'مدارج السالكين بين منازل إياك نعبد وإياك نستعين',
    author: 'الإمام ابن قيم الجوزية',
    category: 'رقائق',
    description:
      'من أبدع مؤلفات تزكية النفس والتربية الروحية في التراث الإسلامي، يجمع بين عمق التحقيق القرآني ورقة الأسلوب الإيماني.',
    pages: 1120,
    externalUrl: 'https://shamela.ws/book/8387',
    coverImage: bookMadarijImg,
    coverTone: '#2E294E',
    sampleChapters: [
      {
        heading: 'سرّ سورة الفاتحة في العبادة والاستعانة',
        paragraphs: [
          'الجمع بين ﴿إياك نعبد﴾ و﴿إياك نستعين﴾ يجمع بين براءة القلب من الرياء والشرك، وبراءته من الكِبر والاعتماد على حول النفس وقوتها.',
        ],
      },
    ],
  },
  {
    id: 'book-qasas-anbiya',
    title: 'قصص الأنبياء',
    author: 'الإمام الحافظ ابن كثير',
    category: 'قصص دينية',
    description:
      'عرض تاريخي وتفسيري موثّق لقصص أنبياء الله ورسله عليهم السلام انطلاقًا من آيات القرآن الكريم وصحيح السنة النبوية.',
    pages: 580,
    externalUrl: 'https://shamela.ws/book/23708',
    coverImage: bookQasasImg,
    coverTone: '#5C4018',
    sampleChapters: [
      {
        heading: 'الحكمة من قصص القرآن الكريم',
        paragraphs: [
          'تأتي قصص الأنبياء في القرآن لتثبيت القلوب وتأكيد أن سنة الله في نصرة الحق وخذلان الباطل واحدة عبر العصور.',
        ],
      },
    ],
  },
  {
    id: 'book-fiqh-sunnah',
    title: 'فقه السنة',
    author: 'السيد سابق',
    category: 'فقه',
    description:
      'موسوعة فقهية معاصرة ميسّرة تعرض أحكام الطهارة والصلاة والصيام والزكاة والمعاملات بدليلها من الكتاب والسنة بأسلوب سلس.',
    pages: 1240,
    externalUrl: 'https://shamela.ws/book/21712',
    coverImage: bookFiqhSunnahImg,
    coverTone: '#1B3A4B',
    sampleChapters: [
      {
        heading: 'أبواب الطهارة وأهميتها',
        paragraphs: [
          'افتتح الإسلام تشريعاته العملية بالتطهير الحسي والمعنوي، لتكون الصلاة وقوفًا بين يدي الله بقلب خاشع وبدن وثوب ومكان طاهر.',
        ],
      },
    ],
  },
  {
    id: 'book-ulum-quran',
    title: 'مباحث في علوم القرآن',
    author: 'مناع خليل القطان',
    category: 'علوم القرآن',
    description:
      'مدخل متكامل وواضح لدراسة الوحي، المكي والمدني، أسباب النزول، جمع القرآن، المحكم والمتشابه، وإعجاز القرآن الكريم.',
    pages: 410,
    externalUrl: 'https://shamela.ws/book/12854',
    coverImage: bookUlumQuranImg,
    coverTone: '#0D4A3A',
    sampleChapters: [
      {
        heading: 'نزول القرآن وتدريجه',
        paragraphs: [
          'نزل القرآن منجّمًا على مدى ثلاث وعشرين سنة لحكم عظيمة منها تثبيت فؤاد النبي ﷺ، ومواكبة الوقائع، وتيسير الحفظ والفهم والعمل.',
        ],
      },
    ],
  },
  {
    id: 'book-aqidah-wasitiyyah',
    title: 'شرح العقيدة الواسطية',
    author: 'محمد بن صالح العثيمين',
    category: 'عقيدة',
    description:
      'عرض ميسر ومنهجي لأصول الإيمان بالله وأسمائه الحسنى وصفاته العلى وبقية أركان الإيمان بلغة تربوية سهلة.',
    pages: 430,
    externalUrl: 'https://shamela.ws/book/11145',
    coverImage: bookAqidahImg,
    coverTone: '#283618',
    sampleChapters: [
      {
        heading: 'الإيمان بأسماء الله الحسنى وأثره في القلب',
        paragraphs: [
          'كلما ازداد العبد معرفة بأسماء الله وصفاته ازداد محبةً وخشيةً ورجاءً وتوكلًا عليه، وهذا هو ثمرة علم العقيدة في الحياة اليومية.',
        ],
      },
    ],
  },
  {
    id: 'book-bidaya-nihaya',
    title: 'البداية والنهاية (مختصر)',
    author: 'الإمام الحافظ ابن كثير',
    category: 'تاريخ إسلامي',
    description:
      'أوسع المصادر التاريخية الإسلامية وأعظمها شمولًا من بدء الخليقة والسيرة والخلفاء الراشدين وحتى عصور الدول الإسلامية.',
    pages: 880,
    externalUrl: 'https://shamela.ws/book/4445',
    coverImage: bookBidayaImg,
    coverTone: '#3D2C2E',
    sampleChapters: [
      {
        heading: 'منهج قراءة التاريخ الإسلامي',
        paragraphs: [
          'تُقرأ وقائع التاريخ للعبرة والاعتبار واستلهام النماذج المضيئة في العدل والرحمة والعلم والحضارة.',
        ],
      },
    ],
  },
  {
    id: 'book-da-dawa',
    title: 'الداء والدواء (الجواب الكافي)',
    author: 'الإمام ابن قيم الجوزية',
    category: 'رقائق',
    description:
      'كتاب تربوي عميق في علاج أمراض القلوب وأثر الدعاء والاستغفار والتوبة الصادقة في إعادة الحياة والسكينة للنفس.',
    pages: 340,
    externalUrl: 'https://shamela.ws/book/11462',
    coverImage: bookDaDawaImg,
    coverTone: '#1F3A52',
    sampleChapters: [
      {
        heading: 'قوة الدعاء وأنه من أنفع الأدوية',
        paragraphs: [
          'الدعاء من أنفع الأدوية، وهو عدو البلاء يدافعه ويعالجه ويمنع نزوله ويرفعه أو يخففه، ومن أدب الدعاء حضور القلب وحسن الظن بالله.',
        ],
      },
    ],
  },
];

export const REAL_BOOKS: Book[] = [
  ...CORE_BOOKS.map(withBookSource),
  ...EXTRA_BOOKS,
];
