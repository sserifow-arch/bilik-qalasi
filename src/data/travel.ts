import type { T3 } from '../lib/types';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

export type Region = 'home' | 'neighbour' | 'world';

export interface Country {
  id: string;
  flag: string;
  region: Region;
  name: T3;
  capital: T3;
  /** məşhur yerlər/simvollar (emoji + ad) */
  sights: { emoji: string; name: T3 }[];
  /** maraqlı fakt */
  fact: T3;
}

export type Continent = 'asia' | 'europe' | 'eurasia' | 'africa' | 'namerica' | 'samerica';

/** «Dünya səyahəti» pasportu: hər ölkə üçün möhür (suallar content/questions/world.txt, tags=<id>) */
/** Ölkə viktorinasında sual sayı (qarışıq: tarix, coğrafiya, qonşular, bayramlar, pul vahidi və s.) */
export const COUNTRY_QUIZ = 10;

/** Ölkə suallarının hovuzu: əvvəl uşağın yaş qrupu, çatmasa — bir yuxarı qrupun asan sualları (çətinlik ≤ 3) */
export function countryPool<Q extends { ages: string[]; cat: string; tags: string[]; d: number; id: string }>(bank: Q[], id: string, group: string): { own: Q[]; extra: Q[] } {
  const mine = (q: Q) => (id === 'az' ? q.cat === 'azerbaijan' : q.cat === 'world' && q.tags.includes(id));
  const order = ['a', 'b', 'c', 'd'];
  const next = order[order.indexOf(group) + 1];
  const own = bank.filter((q) => mine(q) && q.ages.includes(group));
  const extra = next ? bank.filter((q) => mine(q) && !q.ages.includes(group) && q.ages.includes(next) && q.d <= 3) : [];
  return { own, extra };
}

export const TRAVEL: Country[] = [
  {
    id: 'az', flag: '🇦🇿', region: 'home', name: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), capital: t('Bakı', 'Баку', 'Baku'),
    sights: [
      { emoji: '🏰', name: t('Qız qalası', 'Девичья башня', 'Maiden Tower') },
      { emoji: '🔥', name: t('Yanar dağ', 'Янардаг', 'Yanar Dag') },
      { emoji: '🪨', name: t('Qobustan', 'Гобустан', 'Gobustan') },
    ],
    fact: t('Dünyadakı palçıq vulkanlarının təxminən yarısı Azərbaycandadır.', 'Около половины грязевых вулканов мира находятся в Азербайджане.', 'About half of the world\'s mud volcanoes are in Azerbaijan.'),
  },
  {
    id: 'tr', flag: '🇹🇷', region: 'neighbour', name: t('Türkiyə', 'Турция', 'Türkiye'), capital: t('Ankara', 'Анкара', 'Ankara'),
    sights: [
      { emoji: '🕌', name: t('Ayasofya', 'Айя-София', 'Hagia Sophia') },
      { emoji: '🎈', name: t('Kapadokiya', 'Каппадокия', 'Cappadocia') },
      { emoji: '🌉', name: t('Bosfor', 'Босфор', 'Bosphorus') },
    ],
    fact: t('İstanbul həm Avropada, həm də Asiyada yerləşir.', 'Стамбул находится и в Европе, и в Азии.', 'Istanbul is in both Europe and Asia.'),
  },
  {
    id: 'ge', flag: '🇬🇪', region: 'neighbour', name: t('Gürcüstan', 'Грузия', 'Georgia'), capital: t('Tbilisi', 'Тбилиси', 'Tbilisi'),
    sights: [
      { emoji: '⚓', name: t('Batumi', 'Батуми', 'Batumi') },
      { emoji: '🏔️', name: t('Qazbek dağı', 'Гора Казбек', 'Mount Kazbek') },
      { emoji: '🧀', name: t('Xaçapuri', 'Хачапури', 'Khachapuri') },
    ],
    fact: t('Gürcü əlifbası dünyada yalnız gürcü dili üçün işlənir.', 'Грузинский алфавит используется только для грузинского языка.', 'The Georgian alphabet is used only for the Georgian language.'),
  },
  {
    id: 'ru', flag: '🇷🇺', region: 'neighbour', name: t('Rusiya', 'Россия', 'Russia'), capital: t('Moskva', 'Москва', 'Moscow'),
    sights: [
      { emoji: '🏰', name: t('Kreml', 'Кремль', 'The Kremlin') },
      { emoji: '🏞️', name: t('Baykal gölü', 'Озеро Байкал', 'Lake Baikal') },
      { emoji: '🪆', name: t('Matryoşka', 'Матрёшка', 'Matryoshka') },
    ],
    fact: t('Rusiya ərazisinə görə dünyanın ən böyük ölkəsidir.', 'Россия — самая большая страна мира по площади.', 'Russia is the largest country in the world by area.'),
  },
  {
    id: 'ir', flag: '🇮🇷', region: 'neighbour', name: t('İran', 'Иран', 'Iran'), capital: t('Tehran', 'Тегеран', 'Tehran'),
    sights: [
      { emoji: '🏺', name: t('Persepolis', 'Персеполь', 'Persepolis') },
      { emoji: '🕌', name: t('Nəqşi-Cahan meydanı', 'Площадь Накш-е Джахан', 'Naqsh-e Jahan Square') },
      { emoji: '🐈', name: t('Fars pişiyi', 'Персидская кошка', 'Persian cat') },
    ],
    fact: t('Novruz bayramı İranda da qeyd olunur.', 'Праздник Новруз отмечают и в Иране.', 'Novruz is celebrated in Iran too.'),
  },
  {
    id: 'kz', flag: '🇰🇿', region: 'neighbour', name: t('Qazaxıstan', 'Казахстан', 'Kazakhstan'), capital: t('Astana', 'Астана', 'Astana'),
    sights: [
      { emoji: '🚀', name: t('Baykonur', 'Байконур', 'Baikonur') },
      { emoji: '🐎', name: t('Çöllər', 'Степи', 'The steppes') },
      { emoji: '🏔️', name: t('Almatı dağları', 'Горы Алматы', 'Almaty mountains') },
    ],
    fact: t('İlk insan Yuri Qaqarin kosmosa Qazaxıstandakı Baykonurdan uçub.', 'Первый человек в космосе, Юрий Гагарин, стартовал с Байконура в Казахстане.', 'Yuri Gagarin, the first person in space, launched from Baikonur in Kazakhstan.'),
  },
  {
    id: 'am', flag: '🇦🇲', region: 'neighbour', name: t('Ermənistan', 'Армения', 'Armenia'), capital: t('İrəvan', 'Ереван', 'Yerevan'),
    sights: [
      { emoji: '🏞️', name: t('Sevan gölü', 'Озеро Севан', 'Lake Sevan') },
      { emoji: '🏔️', name: t('Araqats dağı', 'Гора Арагац', 'Mount Aragats') },
      { emoji: '🍑', name: t('Ərik', 'Абрикос', 'Apricot') },
    ],
    fact: t('Sevan Qafqazın ən böyük gölüdür.', 'Севан — самое большое озеро Кавказа.', 'Sevan is the largest lake in the Caucasus.'),
  },
  {
    id: 'uz', flag: '🇺🇿', region: 'neighbour', name: t('Özbəkistan', 'Узбекистан', 'Uzbekistan'), capital: t('Daşkənd', 'Ташкент', 'Tashkent'),
    sights: [
      { emoji: '🕌', name: t('Registan', 'Регистан', 'Registan') },
      { emoji: '🏰', name: t('Buxara', 'Бухара', 'Bukhara') },
      { emoji: '🍚', name: t('Plov', 'Плов', 'Plov') },
    ],
    fact: t('Səmərqənd 2500 ildən çox yaşı olan İpək yolu şəhəridir.', 'Самарканду более 2500 лет — это город Великого шёлкового пути.', 'Samarkand is a Silk Road city more than 2,500 years old.'),
  },
  {
    id: 'tm', flag: '🇹🇲', region: 'neighbour', name: t('Türkmənistan', 'Туркменистан', 'Turkmenistan'), capital: t('Aşqabad', 'Ашхабад', 'Ashgabat'),
    sights: [
      { emoji: '🔥', name: t('Darvaza krateri', 'Кратер Дарваза', 'Darvaza crater') },
      { emoji: '🐎', name: t('Axalteke atı', 'Ахалтекинец', 'Akhal-Teke horse') },
      { emoji: '🌵', name: t('Qaraqum səhrası', 'Пустыня Каракумы', 'Karakum Desert') },
    ],
    fact: t('Türkmənistan bayrağında beş xalça naxışı var.', 'На флаге Туркменистана пять ковровых узоров.', 'Turkmenistan\'s flag shows five carpet patterns.'),
  },
  {
    id: 'pk', flag: '🇵🇰', region: 'neighbour', name: t('Pakistan', 'Пакистан', 'Pakistan'), capital: t('İslamabad', 'Исламабад', 'Islamabad'),
    sights: [
      { emoji: '🏔️', name: t('K2 dağı', 'Гора K2', 'K2') },
      { emoji: '🕌', name: t('Badşahi məscidi', 'Мечеть Бадшахи', 'Badshahi Mosque') },
      { emoji: '🏏', name: t('Kriket', 'Крикет', 'Cricket') },
    ],
    fact: t('Dünyanın ikinci ən hündür dağı K2 Pakistan ilə Çinin sərhədindədir.', 'Вторая по высоте гора мира, K2, стоит на границе Пакистана и Китая.', 'K2, the world\'s second-highest mountain, sits on the Pakistan–China border.'),
  },
  {
    id: 'fr', flag: '🇫🇷', region: 'world', name: t('Fransa', 'Франция', 'France'), capital: t('Paris', 'Париж', 'Paris'),
    sights: [
      { emoji: '🗼', name: t('Eyfel qülləsi', 'Эйфелева башня', 'Eiffel Tower') },
      { emoji: '🖼️', name: t('Luvr', 'Лувр', 'The Louvre') },
      { emoji: '🥐', name: t('Kruassan', 'Круассан', 'Croissant') },
    ],
    fact: t('Eyfel qülləsi yayda istidən 15 sm-ə qədər hündürləşir.', 'Летом от жары Эйфелева башня становится выше до 15 см.', 'In summer heat the Eiffel Tower grows up to 15 cm taller.'),
  },
  {
    id: 'it', flag: '🇮🇹', region: 'world', name: t('İtaliya', 'Италия', 'Italy'), capital: t('Roma', 'Рим', 'Rome'),
    sights: [
      { emoji: '🏟️', name: t('Kolizey', 'Колизей', 'Colosseum') },
      { emoji: '🚤', name: t('Venesiya', 'Венеция', 'Venice') },
      { emoji: '🍕', name: t('Pizza', 'Пицца', 'Pizza') },
    ],
    fact: t('Vatikan — dünyanın ən kiçik ölkəsi — Romanın içindədir.', 'Ватикан — самая маленькая страна мира — находится внутри Рима.', 'Vatican City, the world\'s smallest country, is inside Rome.'),
  },
  {
    id: 'gb', flag: '🇬🇧', region: 'world', name: t('Böyük Britaniya', 'Великобритания', 'United Kingdom'), capital: t('London', 'Лондон', 'London'),
    sights: [
      { emoji: '🕰️', name: t('Biq Ben', 'Биг-Бен', 'Big Ben') },
      { emoji: '🚌', name: t('Qırmızı avtobus', 'Красный автобус', 'Red bus') },
      { emoji: '💂', name: t('Kral qvardiyası', 'Королевская гвардия', 'Royal Guard') },
    ],
    fact: t('London metrosu dünyanın ən qədim metrosudur (1863).', 'Лондонское метро — старейшее в мире (1863).', 'The London Underground is the world\'s oldest metro (1863).'),
  },
  {
    id: 'eg', flag: '🇪🇬', region: 'world', name: t('Misir', 'Египет', 'Egypt'), capital: t('Qahirə', 'Каир', 'Cairo'),
    sights: [
      { emoji: '🔺', name: t('Piramidalar', 'Пирамиды', 'The Pyramids') },
      { emoji: '🦁', name: t('Sfinks', 'Сфинкс', 'The Sphinx') },
      { emoji: '🌊', name: t('Nil çayı', 'Река Нил', 'The Nile') },
    ],
    fact: t('Böyük piramida 3800 ildən çox dünyanın ən hündür tikilisi olub.', 'Великая пирамида более 3800 лет была самым высоким зданием мира.', 'The Great Pyramid was the world\'s tallest structure for over 3,800 years.'),
  },
  {
    id: 'cn', flag: '🇨🇳', region: 'world', name: t('Çin', 'Китай', 'China'), capital: t('Pekin', 'Пекин', 'Beijing'),
    sights: [
      { emoji: '🧱', name: t('Çin səddi', 'Великая Китайская стена', 'Great Wall') },
      { emoji: '🐼', name: t('Panda', 'Панда', 'Panda') },
      { emoji: '🏯', name: t('Qadağan şəhər', 'Запретный город', 'Forbidden City') },
    ],
    fact: t('Çin dünyada ən çox əhalisi olan ölkələrdən biridir — 1,4 milyarddan çox.', 'Китай — одна из самых населённых стран мира: более 1,4 млрд человек.', 'China is one of the most populous countries, with over 1.4 billion people.'),
  },
  {
    id: 'jp', flag: '🇯🇵', region: 'world', name: t('Yaponiya', 'Япония', 'Japan'), capital: t('Tokio', 'Токио', 'Tokyo'),
    sights: [
      { emoji: '🗻', name: t('Fuci dağı', 'Гора Фудзи', 'Mount Fuji') },
      { emoji: '🌸', name: t('Sakura', 'Сакура', 'Cherry blossom') },
      { emoji: '🚄', name: t('Sürət qatarı', 'Скоростной поезд', 'Bullet train') },
    ],
    fact: t('Yaponiya 14 000-dən çox adadan ibarətdir.', 'Япония состоит из более чем 14 000 островов.', 'Japan is made up of more than 14,000 islands.'),
  },
  {
    id: 'in', flag: '🇮🇳', region: 'world', name: t('Hindistan', 'Индия', 'India'), capital: t('Yeni Dehli', 'Нью-Дели', 'New Delhi'),
    sights: [
      { emoji: '🕌', name: t('Tac Mahal', 'Тадж-Махал', 'Taj Mahal') },
      { emoji: '🐅', name: t('Benqal pələngi', 'Бенгальский тигр', 'Bengal tiger') },
      { emoji: '🫖', name: t('Hind çayı', 'Индийский чай', 'Indian tea') },
    ],
    fact: t('Şahmat oyununun ən qədim əcdadı Hindistanda yaranıb.', 'Древнейший предок шахмат появился в Индии.', 'The earliest ancestor of chess came from India.'),
  },
  {
    id: 'us', flag: '🇺🇸', region: 'world', name: t('ABŞ', 'США', 'USA'), capital: t('Vaşinqton', 'Вашингтон', 'Washington, D.C.'),
    sights: [
      { emoji: '🗽', name: t('Azadlıq heykəli', 'Статуя Свободы', 'Statue of Liberty') },
      { emoji: '🏞️', name: t('Böyük Kanyon', 'Гранд-Каньон', 'Grand Canyon') },
      { emoji: '🎬', name: t('Hollivud', 'Голливуд', 'Hollywood') },
    ],
    fact: t('ABŞ bayrağındakı 50 ulduz 50 ştatı bildirir.', '50 звёзд на флаге США — это 50 штатов.', 'The 50 stars on the US flag stand for 50 states.'),
  },
  {
    id: 'br', flag: '🇧🇷', region: 'world', name: t('Braziliya', 'Бразилия', 'Brazil'), capital: t('Braziliya', 'Бразилиа', 'Brasília'),
    sights: [
      { emoji: '🦜', name: t('Amazon meşəsi', 'Леса Амазонии', 'Amazon rainforest') },
      { emoji: '🎭', name: t('Karnaval', 'Карнавал', 'Carnival') },
      { emoji: '⚽', name: t('Futbol', 'Футбол', 'Football') },
    ],
    fact: t('Braziliya futbol üzrə dünya çempionatını 5 dəfə qazanıb — hamıdan çox.', 'Бразилия выигрывала чемпионат мира по футболу 5 раз — больше всех.', 'Brazil has won the FIFA World Cup 5 times — more than any other country.'),
  },
];

/** Rəsmi dil(lər) və xəritədə yeri */
export const INFO: Record<string, { lang: T3; continent: Continent }> = {
  az: { lang: t('Azərbaycan dili', 'Азербайджанский', 'Azerbaijani'), continent: 'eurasia' },
  tr: { lang: t('Türk dili', 'Турецкий', 'Turkish'), continent: 'eurasia' },
  ge: { lang: t('Gürcü dili', 'Грузинский', 'Georgian'), continent: 'eurasia' },
  ru: { lang: t('Rus dili', 'Русский', 'Russian'), continent: 'eurasia' },
  ir: { lang: t('Fars dili', 'Персидский', 'Persian'), continent: 'asia' },
  kz: { lang: t('Qazax və rus dilləri', 'Казахский и русский', 'Kazakh and Russian'), continent: 'asia' },
  am: { lang: t('Erməni dili', 'Армянский', 'Armenian'), continent: 'eurasia' },
  uz: { lang: t('Özbək dili', 'Узбекский', 'Uzbek'), continent: 'asia' },
  tm: { lang: t('Türkmən dili', 'Туркменский', 'Turkmen'), continent: 'asia' },
  pk: { lang: t('Urdu və ingilis dilləri', 'Урду и английский', 'Urdu and English'), continent: 'asia' },
  fr: { lang: t('Fransız dili', 'Французский', 'French'), continent: 'europe' },
  it: { lang: t('İtalyan dili', 'Итальянский', 'Italian'), continent: 'europe' },
  gb: { lang: t('İngilis dili', 'Английский', 'English'), continent: 'europe' },
  eg: { lang: t('Ərəb dili', 'Арабский', 'Arabic'), continent: 'africa' },
  cn: { lang: t('Çin dili', 'Китайский', 'Chinese'), continent: 'asia' },
  jp: { lang: t('Yapon dili', 'Японский', 'Japanese'), continent: 'asia' },
  in: { lang: t('Hind və ingilis dilləri', 'Хинди и английский', 'Hindi and English'), continent: 'asia' },
  us: { lang: t('İngilis dili', 'Английский', 'English'), continent: 'namerica' },
  br: { lang: t('Portuqal dili', 'Португальский', 'Portuguese'), continent: 'samerica' },
};

export const TRAVEL_BY_ID: Record<string, Country> = Object.fromEntries(TRAVEL.map((c) => [c.id, c]));
export const stampKey = (id: string) => `stamp:${id}`;
export const stampsOf = (awarded: Record<string, number>) => TRAVEL.filter((c) => awarded[stampKey(c.id)]).length;
