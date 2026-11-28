import type { T3 } from '../lib/types';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

export interface Landmark {
  id: string;
  emoji: string;
  /** ölkə bayrağı və adı (TRAVEL siyahısında olmayan ölkələr üçün də) */
  flag: string;
  country: T3;
  /** TRAVEL ölkə kodu, varsa */
  cc?: string;
  name: T3;
  place: T3;
  kind: 'building' | 'nature' | 'ancient';
  /** tövsiyə olunan minimum yaş */
  minAge: number;
  fact: T3;
  /** Məkan detektivi üçün ipucları: çətindən asana */
  clues: [T3, T3, T3];
}

/** Məşhur yerlər kolleksiyası (faktlar yoxlanılıb; rəqəmlər yuvarlaqlaşdırılıb) */
export const LANDMARKS: Landmark[] = [
  {
    id: 'maiden', emoji: '🏰', flag: '🇦🇿', cc: 'az', country: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), name: t('Qız qalası', 'Девичья башня', 'Maiden Tower'), place: t('Bakı, İçərişəhər', 'Баку, Ичеришехер', 'Baku, Old City'), kind: 'ancient', minAge: 4,
    fact: t('Qüllənin hündürlüyü təxminən 29 metrdir, aşağıda divarları 4–5 metr qalınlığındadır.', 'Высота башни около 29 метров, внизу её стены толщиной 4–5 метров.', 'The tower is about 29 m tall, with walls 4–5 m thick at the bottom.'),
    clues: [t('Mən İçərişəhərdəyəm və çox sirli tarixim var.', 'Я стою в Ичеришехере, и у меня загадочная история.', 'I stand in the Old City and my history is full of mysteries.'), t('Mən daş qülləyəm, Xəzər dənizinə baxıram.', 'Я каменная башня и смотрю на Каспийское море.', 'I am a stone tower looking out over the Caspian Sea.'), t('Mən Bakının ən məşhur qədim qülləsiyəm.', 'Я самая известная древняя башня Баку.', 'I am the most famous ancient tower in Baku.')],
  },
  {
    id: 'gobustan', emoji: '🪨', flag: '🇦🇿', cc: 'az', country: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), name: t('Qobustan qayaüstü rəsmləri', 'Наскальные рисунки Гобустана', 'Gobustan rock art'), place: t('Bakının cənub-qərbi', 'К юго-западу от Баку', 'South-west of Baku'), kind: 'ancient', minAge: 6,
    fact: t('Qobustanda 6000-dən çox qədim qayaüstü təsvir var; bura UNESCO irsidir.', 'В Гобустане более 6000 древних наскальных изображений; это объект ЮНЕСКО.', 'Gobustan has over 6,000 ancient rock carvings and is a UNESCO site.'),
    clues: [t('Mən minlərlə il yaşı olan bir açıq səma muzeyiyəm.', 'Я музей под открытым небом возрастом в тысячи лет.', 'I am an open-air museum thousands of years old.'), t('Daşlarımda insanlar, qayıqlar və heyvanlar çəkilib.', 'На моих камнях нарисованы люди, лодки и животные.', 'People, boats and animals are carved on my rocks.'), t('Məni Azərbaycanda, Bakıdan bir az aralıda tapa bilərsən.', 'Меня можно найти в Азербайджане, недалеко от Баку.', 'You can find me in Azerbaijan, not far from Baku.')],
  },
  {
    id: 'shekipalace', emoji: '🕌', flag: '🇦🇿', cc: 'az', country: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), name: t('Şəki xan sarayı', 'Дворец шекинских ханов', 'Palace of the Shaki Khans'), place: t('Şəki', 'Шеки', 'Shaki'), kind: 'building', minAge: 6,
    fact: t('Sarayın rəngli şüşəli pəncərələri — şəbəkə — mismarsız, taxta hissələrin bir-birinə keçirilməsi ilə yığılıb.', 'Цветные окна дворца — шебеке — собраны из деревянных деталей без единого гвоздя.', 'The palace\'s coloured shebeke windows are assembled from wooden pieces without nails.'),
    clues: [t('Mən XVIII əsrdə xanlar üçün tikilmişəm.', 'Меня построили для ханов в XVIII веке.', 'I was built for khans in the 18th century.'), t('Pəncərələrim minlərlə rəngli şüşədən ibarətdir.', 'Мои окна состоят из тысяч цветных стёклышек.', 'My windows are made of thousands of coloured glass pieces.'), t('Məni Şəki şəhərində tapa bilərsən.', 'Меня можно найти в городе Шеки.', 'You can find me in the city of Shaki.')],
  },
  {
    id: 'flame', emoji: '🔥', flag: '🇦🇿', cc: 'az', country: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), name: t('Alov qüllələri', 'Пламенные башни', 'Flame Towers'), place: t('Bakı', 'Баку', 'Baku'), kind: 'building', minAge: 4,
    fact: t('Gecələr qüllələrin üzərində minlərlə işıq yanan alov təsviri yaradır.', 'Ночью тысячи огней на башнях создают изображение пламени.', 'At night, thousands of lights on the towers show moving flames.'),
    clues: [t('Biz üç qardaşıq və 2012-ci ildə tikilmişik.', 'Нас три брата, нас построили в 2012 году.', 'We are three siblings, built in 2012.'), t('Gecələr üzərimizdə işıqlar yanır və rəqs edir.', 'Ночью на нас загораются и танцуют огни.', 'At night, lights glow and dance on us.'), t('Formamız alova bənzəyir, Bakının üstündə yüksəlirik.', 'Мы похожи на языки пламени и возвышаемся над Баку.', 'We are shaped like flames and rise above Baku.')],
  },
  {
    id: 'eiffel', emoji: '🗼', flag: '🇫🇷', cc: 'fr', country: t('Fransa', 'Франция', 'France'), name: t('Eyfel qülləsi', 'Эйфелева башня', 'Eiffel Tower'), place: t('Paris', 'Париж', 'Paris'), kind: 'building', minAge: 4,
    fact: t('Qüllə 1889-cu ildə tikilib, hündürlüyü təxminən 330 metrdir.', 'Башню построили в 1889 году, её высота около 330 метров.', 'The tower was built in 1889 and is about 330 m tall.'),
    clues: [t('Mən dəmirdən tikilmişəm və 1889-cu ildən dururam.', 'Я сделана из железа и стою с 1889 года.', 'I am made of iron and have stood since 1889.'), t('Məni əvvəl sökmək istəyirdilər, indi isə şəhərin simvoluyam.', 'Меня хотели снести, а теперь я символ города.', 'People once wanted to take me down; now I am the city\'s symbol.'), t('Mən Parisdəki ən məşhur qülləyəm.', 'Я самая знаменитая башня Парижа.', 'I am the most famous tower in Paris.')],
  },
  {
    id: 'liberty', emoji: '🗽', flag: '🇺🇸', cc: 'us', country: t('ABŞ', 'США', 'USA'), name: t('Azadlıq heykəli', 'Статуя Свободы', 'Statue of Liberty'), place: t('Nyu-York', 'Нью-Йорк', 'New York'), kind: 'building', minAge: 4,
    fact: t('Heykəl 1886-cı ildə Fransanın hədiyyəsi kimi qoyulub; tacında 7 şüa var.', 'Статую установили в 1886 году как подарок Франции; у её короны 7 лучей.', 'The statue was a gift from France in 1886; her crown has 7 rays.'),
    clues: [t('Mən başqa bir ölkənin hədiyyəsiyəm.', 'Я подарок другой страны.', 'I was a gift from another country.'), t('Başımda tac, əlimdə məşəl var.', 'На голове у меня корона, в руке факел.', 'I wear a crown and hold a torch.'), t('Mən Nyu-Yorkda, suyun yanında dayanıram.', 'Я стою у воды в Нью-Йорке.', 'I stand by the water in New York.')],
  },
  {
    id: 'greatwall', emoji: '🧱', flag: '🇨🇳', cc: 'cn', country: t('Çin', 'Китай', 'China'), name: t('Çin səddi', 'Великая Китайская стена', 'Great Wall of China'), place: t('Şimali Çin', 'Северный Китай', 'Northern China'), kind: 'ancient', minAge: 5,
    fact: t('Səddi kosmosdan adi gözlə görmək mümkün deyil — bu, məşhur bir yanlış fikirdir.', 'Стену нельзя увидеть из космоса невооружённым глазом — это известный миф.', 'You cannot see the wall from space with the naked eye — that is a famous myth.'),
    clues: [t('Məni əsrlər boyu minlərlə insan tikib.', 'Меня веками строили тысячи людей.', 'Thousands of people built me over centuries.'), t('Mən dağların üstündən ilan kimi uzanıram.', 'Я тянусь по горам, как змея.', 'I wind across the mountains like a snake.'), t('Mən dünyanın ən uzun divarıyam, Çindəyəm.', 'Я самая длинная стена в мире, я в Китае.', 'I am the longest wall in the world, in China.')],
  },
  {
    id: 'pyramids', emoji: '🔺', flag: '🇪🇬', cc: 'eg', country: t('Misir', 'Египет', 'Egypt'), name: t('Gizə piramidaları', 'Пирамиды Гизы', 'Pyramids of Giza'), place: t('Gizə, Qahirə yaxınlığı', 'Гиза, рядом с Каиром', 'Giza, near Cairo'), kind: 'ancient', minAge: 4,
    fact: t('Böyük piramida təxminən 4500 il əvvəl firon Xeops üçün tikilib.', 'Великая пирамида построена около 4500 лет назад для фараона Хеопса.', 'The Great Pyramid was built about 4,500 years ago for Pharaoh Khufu.'),
    clues: [t('Məni fironlar üçün tikiblər.', 'Нас строили для фараонов.', 'We were built for pharaohs.'), t('Yanımızda insan başlı aslan — Sfinks oturur.', 'Рядом с нами сидит лев с головой человека — Сфинкс.', 'A lion with a human head — the Sphinx — sits beside us.'), t('Biz səhrada dayanan nəhəng üçbucaqlarıq.', 'Мы огромные треугольники в пустыне.', 'We are giant triangles standing in the desert.')],
  },
  {
    id: 'colosseum', emoji: '🏟️', flag: '🇮🇹', cc: 'it', country: t('İtaliya', 'Италия', 'Italy'), name: t('Kolizey', 'Колизей', 'Colosseum'), place: t('Roma', 'Рим', 'Rome'), kind: 'ancient', minAge: 7,
    fact: t('Kolizey təxminən 2000 il əvvəl tikilib və 50 000 tamaşaçı tuturdu.', 'Колизей построен около 2000 лет назад и вмещал около 50 000 зрителей.', 'The Colosseum was built about 2,000 years ago and held around 50,000 people.'),
    clues: [t('Mənim yaşım təxminən 2000 ildir.', 'Мне около 2000 лет.', 'I am about 2,000 years old.'), t('İçimdə qladiatorlar döyüşürdü.', 'Внутри меня сражались гладиаторы.', 'Gladiators once fought inside me.'), t('Mən Romadakı nəhəng dairəvi arenayam.', 'Я огромная круглая арена в Риме.', 'I am a huge round arena in Rome.')],
  },
  {
    id: 'tajmahal', emoji: '🕌', flag: '🇮🇳', cc: 'in', country: t('Hindistan', 'Индия', 'India'), name: t('Tac Mahal', 'Тадж-Махал', 'Taj Mahal'), place: t('Aqra', 'Агра', 'Agra'), kind: 'building', minAge: 7,
    fact: t('Tac Mahalı XVII əsrdə Şah Cahan həyat yoldaşının xatirəsinə tikdirib.', 'Тадж-Махал построил в XVII веке шах Джахан в память о жене.', 'Shah Jahan built the Taj Mahal in the 17th century in memory of his wife.'),
    clues: [t('Məni sevgi və xatirə əlaməti kimi tikiblər.', 'Меня построили в знак любви и памяти.', 'I was built as a sign of love and remembrance.'), t('Mən ağ mərmərdənəm, günəşdə parıldayıram.', 'Я из белого мрамора и сияю на солнце.', 'I am made of white marble and shine in the sun.'), t('Mən Hindistanın ən məşhur binasıyam.', 'Я самое знаменитое здание Индии.', 'I am India\'s most famous building.')],
  },
  {
    id: 'burj', emoji: '🏙️', flag: '🇦🇪', country: t('BƏƏ', 'ОАЭ', 'UAE'), name: t('Bürc Xəlifə', 'Бурдж-Халифа', 'Burj Khalifa'), place: t('Dubay', 'Дубай', 'Dubai'), kind: 'building', minAge: 6,
    fact: t('828 metrlik Bürc Xəlifə dünyanın ən hündür binasıdır (2010).', 'Бурдж-Халифа высотой 828 метров — самое высокое здание мира (2010).', 'At 828 m, the Burj Khalifa is the world\'s tallest building (2010).'),
    clues: [t('Mən səhrada yerləşən şəhərdəyəm.', 'Я стою в городе посреди пустыни.', 'I stand in a city in the desert.'), t('Mənim 160-dan çox mərtəbəm var.', 'У меня больше 160 этажей.', 'I have more than 160 floors.'), t('Mən dünyanın ən hündür binasıyam.', 'Я самое высокое здание в мире.', 'I am the tallest building in the world.')],
  },
  {
    id: 'machu', emoji: '⛰️', flag: '🇵🇪', country: t('Peru', 'Перу', 'Peru'), name: t('Maçu-Pikçu', 'Мачу-Пикчу', 'Machu Picchu'), place: t('And dağları', 'Анды', 'Andes'), kind: 'ancient', minAge: 9,
    fact: t('İnklər bu şəhəri XV əsrdə təxminən 2400 metr hündürlükdə salıblar.', 'Инки построили этот город в XV веке на высоте около 2400 метров.', 'The Incas built this city in the 15th century at about 2,400 m.'),
    clues: [t('Məni inklər tikib.', 'Меня построили инки.', 'I was built by the Incas.'), t('Mən buludların arasında, dağın zirvəsindəki qədim şəhərəm.', 'Я древний город среди облаков, на вершине горы.', 'I am an ancient city among the clouds on a mountaintop.'), t('Məni Cənubi Amerikada, Peruda tapa bilərsən.', 'Меня можно найти в Южной Америке, в Перу.', 'You can find me in South America, in Peru.')],
  },
  {
    id: 'bigben', emoji: '🕰️', flag: '🇬🇧', cc: 'gb', country: t('Böyük Britaniya', 'Великобритания', 'United Kingdom'), name: t('Biq Ben', 'Биг-Бен', 'Big Ben'), place: t('London', 'Лондон', 'London'), kind: 'building', minAge: 5,
    fact: t('«Biq Ben» əslində qüllədəki 13 tonluq böyük zəngin adıdır (1859).', '«Биг-Бен» — это имя большого 13-тонного колокола башни (1859).', '«Big Ben» is really the name of the tower\'s 13-tonne great bell (1859).'),
    clues: [t('Mənim böyük zəngim var.', 'У меня есть большой колокол.', 'I have a great big bell.'), t('Mən saat göstərirəm və hər saat zəng çalıram.', 'Я показываю время и бью каждый час.', 'I show the time and chime every hour.'), t('Mən Londondakı məşhur saat qülləsiyəm.', 'Я знаменитая часовая башня в Лондоне.', 'I am the famous clock tower in London.')],
  },
  {
    id: 'opera', emoji: '🎭', flag: '🇦🇺', country: t('Avstraliya', 'Австралия', 'Australia'), name: t('Sidney Opera Teatrı', 'Сиднейский оперный театр', 'Sydney Opera House'), place: t('Sidney', 'Сидней', 'Sydney'), kind: 'building', minAge: 7,
    fact: t('Teatr 1973-cü ildə açılıb; damları yelkənlərə bənzəyir.', 'Театр открылся в 1973 году; его крыши похожи на паруса.', 'It opened in 1973; its roofs look like sails.'),
    clues: [t('Məndə musiqi və tamaşalar olur.', 'Во мне проходят концерты и спектакли.', 'Music and shows take place inside me.'), t('Damlarım ağ yelkənlərə bənzəyir.', 'Мои крыши похожи на белые паруса.', 'My roofs look like white sails.'), t('Mən Avstraliyada, liman kənarındayam.', 'Я в Австралии, на берегу гавани.', 'I am in Australia, by the harbour.')],
  },
  {
    id: 'christ', emoji: '✝️', flag: '🇧🇷', cc: 'br', country: t('Braziliya', 'Бразилия', 'Brazil'), name: t('Xilaskar İsa heykəli', 'Статуя Христа-Искупителя', 'Christ the Redeemer'), place: t('Rio-de-Janeyro', 'Рио-де-Жанейро', 'Rio de Janeiro'), kind: 'building', minAge: 7,
    fact: t('Heykəlin hündürlüyü 30 metrdir, 1931-ci ildə dağın zirvəsinə qoyulub.', 'Высота статуи 30 метров; её установили на вершине горы в 1931 году.', 'The statue is 30 m tall and was placed on a mountaintop in 1931.'),
    clues: [t('Mən dağın zirvəsindən şəhərə baxıram.', 'Я смотрю на город с вершины горы.', 'I look over the city from a mountaintop.'), t('Qollarım iki tərəfə açıqdır.', 'Мои руки раскинуты в стороны.', 'My arms are stretched out wide.'), t('Mən Rio-de-Janeyrodakı nəhəng heykələm.', 'Я огромная статуя в Рио-де-Жанейро.', 'I am a giant statue in Rio de Janeiro.')],
  },
  {
    id: 'petra', emoji: '🏜️', flag: '🇯🇴', country: t('İordaniya', 'Иордания', 'Jordan'), name: t('Petra', 'Петра', 'Petra'), place: t('İordaniyanın cənubu', 'Юг Иордании', 'Southern Jordan'), kind: 'ancient', minAge: 10,
    fact: t('Petra binaları birbaşa çəhrayı qumdaşı qayalara oyulub, ona «çəhrayı şəhər» deyirlər.', 'Здания Петры высечены прямо в розовых скалах из песчаника — её называют «розовым городом».', 'Petra\'s buildings are carved straight into pink sandstone — it is called the «rose city».'),
    clues: [t('Məni 2000 ildən çox əvvəl qayaların içinə oyublar.', 'Меня высекли в скалах более 2000 лет назад.', 'I was carved into the rocks over 2,000 years ago.'), t('Daşlarım çəhrayı rəngdədir.', 'Мои камни розового цвета.', 'My stones are pink.'), t('Mən İordaniyadakı qədim qaya şəhəriyəm.', 'Я древний скальный город в Иордании.', 'I am an ancient rock city in Jordan.')],
  },
  {
    id: 'niagara', emoji: '💦', flag: '🇨🇦', country: t('Kanada və ABŞ', 'Канада и США', 'Canada and USA'), name: t('Niaqara şəlaləsi', 'Ниагарский водопад', 'Niagara Falls'), place: t('Kanada–ABŞ sərhədi', 'Граница Канады и США', 'Canada–USA border'), kind: 'nature', minAge: 6,
    fact: t('Şəlalə iki ölkənin — Kanada və ABŞ-ın sərhədindədir.', 'Водопад находится на границе двух стран — Канады и США.', 'The falls lie on the border of two countries, Canada and the USA.'),
    clues: [t('Mən iki ölkənin sərhədindəyəm.', 'Я на границе двух стран.', 'I am on the border of two countries.'), t('Məndən hər saniyə çoxlu su aşağı tökülür.', 'С меня каждую секунду падает очень много воды.', 'Huge amounts of water pour down from me every second.'), t('Mən Şimali Amerikanın məşhur şəlaləsiyəm.', 'Я знаменитый водопад Северной Америки.', 'I am North America\'s famous waterfall.')],
  },
  {
    id: 'canyon', emoji: '🏞️', flag: '🇺🇸', cc: 'us', country: t('ABŞ', 'США', 'USA'), name: t('Böyük Kanyon', 'Гранд-Каньон', 'Grand Canyon'), place: t('Arizona', 'Аризона', 'Arizona'), kind: 'nature', minAge: 8,
    fact: t('Kolorado çayı kanyonu milyonlarla il ərzində oyub; dərinliyi 1,8 km-ə çatır.', 'Река Колорадо промывала каньон миллионы лет; его глубина достигает 1,8 км.', 'The Colorado River carved it over millions of years; it is up to 1.8 km deep.'),
    clues: [t('Məni çay milyonlarla il ərzində oyub.', 'Меня миллионы лет вымывала река.', 'A river carved me over millions of years.'), t('Mənim qırmızı-narıncı qaya divarlarım var.', 'У меня красно-оранжевые скалистые стены.', 'I have red and orange rocky walls.'), t('Mən ABŞ-dakı nəhəng dərəyəm.', 'Я огромное ущелье в США.', 'I am a giant gorge in the USA.')],
  },
  {
    id: 'everest', emoji: '🏔️', flag: '🇳🇵', country: t('Nepal və Çin', 'Непал и Китай', 'Nepal and China'), name: t('Everest', 'Эверест', 'Mount Everest'), place: t('Himalay dağları', 'Гималаи', 'Himalayas'), kind: 'nature', minAge: 6,
    fact: t('Everest 8849 metrlə dünyanın ən hündür dağıdır.', 'Эверест высотой 8849 метров — самая высокая гора мира.', 'At 8,849 m, Everest is the highest mountain in the world.'),
    clues: [t('Zirvəmdə hava çox soyuq və oksigen azdır.', 'На моей вершине очень холодно и мало кислорода.', 'At my top it is very cold and there is little oxygen.'), t('Mən Himalay dağlarındayam.', 'Я нахожусь в Гималаях.', 'I am in the Himalayas.'), t('Mən dünyanın ən hündür dağıyam.', 'Я самая высокая гора в мире.', 'I am the highest mountain in the world.')],
  },
  {
    id: 'fuji', emoji: '🗻', flag: '🇯🇵', cc: 'jp', country: t('Yaponiya', 'Япония', 'Japan'), name: t('Fuci dağı', 'Гора Фудзи', 'Mount Fuji'), place: t('Honsyu adası', 'Остров Хонсю', 'Honshu island'), kind: 'nature', minAge: 6,
    fact: t('Fuci 3776 metr hündürlüyündə vulkandır və Yaponiyanın ən hündür dağıdır.', 'Фудзи — вулкан высотой 3776 метров и самая высокая гора Японии.', 'Fuji is a 3,776 m volcano and Japan\'s highest mountain.'),
    clues: [t('Mən əslində vulkanam.', 'На самом деле я вулкан.', 'I am actually a volcano.'), t('Zirvəm çox vaxt qarla örtülüdür, forması konusa bənzəyir.', 'Моя вершина часто покрыта снегом, я похожа на конус.', 'My peak is often snowy and I am shaped like a cone.'), t('Mən Yaponiyanın ən hündür dağıyam.', 'Я самая высокая гора Японии.', 'I am Japan\'s highest mountain.')],
  },
];

export const LANDMARK_BY_ID: Record<string, Landmark> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
export const lmKey = (id: string) => `lm:${id}`;
export const landmarksOf = (awarded: Record<string, number>) => LANDMARKS.filter((l) => awarded[lmKey(l.id)]);
