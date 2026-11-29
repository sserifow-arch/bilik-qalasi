import type { T3 } from '../lib/types';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

export interface PlanTopic {
  /** sinif aralığı */
  g: [number, number];
  name: T3;
  /** məktəb riyaziyyatı generatoru (varsa, sual hazırdır) */
  gen?: string;
  /** mövzuya aid konkret suallar (id) */
  ids?: string[];
  /** mövzuya aid alt mövzular (sinif aralığı ilə birlikdə) */
  subs?: string[];
  /** alt mövzu sualları sinifdən asılı olmayaraq daxil edilsin */
  allGrades?: boolean;
}

export interface Subject {
  id: string;
  emoji: string;
  name: T3;
  /** uzunmüddətli hədəf (hazır say deyil!) */
  target: number;
  /** mövcud bazadan bu fənnə aid alt mövzular */
  subs: string[];
  /** mövzu xəritəsi (sinif üzrə); orijinal başlıqlar, dərslikdən köçürülməyib */
  topics: PlanTopic[];
}

/** Məktəbli dünyası: fənlər, hədəflər və mövzu xəritəsi */
export const SUBJECTS: Subject[] = [
  {
    id: 'math', emoji: '🧮', name: t('Riyaziyyat', 'Математика', 'Mathematics'), target: 2000, subs: ['word_problems'],
    topics: [
      { g: [1, 1], name: t('20 dairəsində toplama', 'Сложение в пределах 20', 'Addition within 20'), gen: 'm1-add' },
      { g: [1, 1], name: t('20 dairəsində çıxma', 'Вычитание в пределах 20', 'Subtraction within 20'), gen: 'm1-sub' },
      { g: [2, 2], name: t('100 dairəsində toplama', 'Сложение в пределах 100', 'Adding within 100'), gen: 'm2-add' },
      { g: [3, 3], name: t('Vurma cədvəli', 'Таблица умножения', 'Times tables'), gen: 'm3-mul' },
      { g: [3, 3], name: t('Bölmə', 'Деление', 'Division'), gen: 'm3-div' },
      { g: [4, 4], name: t('Çoxrəqəmli ədədlərin vurulması', 'Умножение многозначных чисел', 'Multiplying larger numbers'), gen: 'm4-mul' },
      { g: [4, 4], name: t('Əməllərin ardıcıllığı', 'Порядок действий', 'Order of operations'), gen: 'm4-order' },
      { g: [5, 5], name: t('Adi kəsrlər', 'Обыкновенные дроби', 'Fractions'), gen: 'm5-frac' },
      { g: [5, 5], name: t('Onluq kəsrlər', 'Десятичные дроби', 'Decimals'), gen: 'm5-dec' },
      { g: [6, 6], name: t('Faizlər', 'Проценты', 'Percentages'), gen: 'm6-pct' },
      { g: [6, 6], name: t('Sadə tənliklər', 'Простые уравнения', 'Simple equations'), gen: 'm6-eq' },
      { g: [7, 7], name: t('Xətti tənliklər', 'Линейные уравнения', 'Linear equations'), gen: 'm7-lin' },
      { g: [7, 7], name: t('Qüvvət', 'Степень', 'Powers'), gen: 'm7-pow' },
      { g: [8, 8], name: t('Pifaqor teoremi', 'Теорема Пифагора', 'Pythagoras\' theorem'), gen: 'm8-pyth' },
      { g: [8, 8], name: t('Kvadrat köklər', 'Квадратные корни', 'Square roots'), gen: 'm8-sqrt' },
      { g: [9, 9], name: t('Kvadrat tənliklər', 'Квадратные уравнения', 'Quadratic equations'), gen: 'm9-quad' },
      { g: [9, 9], name: t('Xətti funksiya', 'Линейная функция', 'Linear functions'), gen: 'm9-func' },
      { g: [10, 10], name: t('Ehtimal', 'Вероятность', 'Probability'), gen: 'm10-prob' },
      { g: [10, 10], name: t('Triqonometriya', 'Тригонометрия', 'Trigonometry'), gen: 'm10-trig' },
      { g: [11, 11], name: t('Loqarifm', 'Логарифм', 'Logarithms'), gen: 'm11-log' },
      { g: [11, 11], name: t('Törəmə', 'Производная', 'Derivatives'), gen: 'm11-deriv' },
    ],
  },
  {
    id: 'azlang', emoji: '📝', name: t('Azərbaycan dili', 'Азербайджанский язык', 'Azerbaijani language'), target: 1500, subs: ['vocabulary'],
    topics: [
      { g: [1, 2], name: t('Əlifba, hərf və səslər', 'Алфавит, буквы и звуки', 'Alphabet, letters and sounds'), ids: ['lng01', 'lng04', 'lng05', 'lng06', 'lng07', 'lng08', 'lng09', 'lng28', 'lng29'] },
      { g: [3, 4], name: t('Söz, sinonim və antonim', 'Слово, синонимы и антонимы', 'Words, synonyms and antonyms'), ids: ['lng10', 'lng11', 'lng12', 'lng13', 'lng14', 'lng15', 'lng16', 'lng17', 'lng18', 'lng19', 'lng20', 'lng21', 'lng22', 'lng23', 'lng24', 'lng30'] },
      { g: [5, 7], name: t('Nitq hissələri', 'Части речи', 'Parts of speech'), ids: ['lng25', 'lng26', 'lng27', 'lng37', 'lng39', 'azl06'] },
      { g: [8, 11], name: t('Sintaksis və durğu işarələri', 'Синтаксис и пунктуация', 'Syntax and punctuation'), ids: ['lng36', 'lng38', 'azl08'] },
    ],
  },
  {
    id: 'english', emoji: '🇬🇧', name: t('İngilis dili', 'Английский язык', 'English'), target: 1500, subs: ['english'],
    topics: [
      { g: [1, 4], name: t('Sözlər: rənglər, heyvanlar, ailə', 'Слова: цвета, животные, семья', 'Words: colours, animals, family') },
      { g: [5, 7], name: t('Present və Past Simple', 'Present и Past Simple', 'Present and Past Simple') },
      { g: [8, 11], name: t('Zamanlar, oxu və anlama', 'Времена, чтение и понимание', 'Tenses, reading comprehension') },
    ],
  },
  {
    id: 'literature', emoji: '📚', name: t('Ədəbiyyat', 'Литература', 'Literature'), target: 1000, subs: ['people', 'literature'],
    topics: [
      { g: [1, 4], name: t('Nağıllar və uşaq şeirləri', 'Сказки и детские стихи', 'Fairy tales and children\'s poems'), subs: ['literature'] },
      { g: [5, 8], name: t('Azərbaycan klassikləri: Nizami, Füzuli', 'Классики Азербайджана: Низами, Физули', 'Azerbaijani classics: Nizami, Fuzuli'), subs: ['people', 'literature'] },
      { g: [9, 11], name: t('Dünya ədəbiyyatı və təhlil', 'Мировая литература и анализ', 'World literature and analysis'), subs: ['people', 'literature'] },
    ],
  },
  {
    id: 'history', emoji: '🏛️', name: t('Tarix', 'История', 'History'), target: 1500, subs: ['history', 'monuments', 'holidays', 'symbols', 'anthem', 'coat_of_arms', 'flag'],
    topics: [
      { g: [1, 4], name: t('Dövlət rəmzləri və bayramlar', 'Государственные символы и праздники', 'State symbols and holidays'), subs: ['flag', 'coat_of_arms', 'anthem', 'holidays', 'symbols'], allGrades: true },
      { g: [5, 7], name: t('Qədim dünya və Azərbaycan', 'Древний мир и Азербайджан', 'The ancient world and Azerbaijan'), ids: ['his01', 'his03', 'his04', 'hst13'], subs: ['monuments'] },
      { g: [8, 11], name: t('Orta əsrlər və müasir dövr', 'Средние века и Новое время', 'Middle Ages to modern times'), ids: ['his02', 'his05', 'hst11', 'hst12', 'hst14', 'hst17'] },
    ],
  },
  {
    id: 'geography', emoji: '🌍', name: t('Coğrafiya', 'География', 'Geography'), target: 1000, subs: ['geography', 'countries', 'world', 'caspian', 'regions', 'cities', 'neighbours', 'baku', 'nature'],
    topics: [
      { g: [1, 4], name: t('Təbiət, fəsillər, Yer', 'Природа, времена года, Земля', 'Nature, seasons, the Earth'), subs: ['nature', 'caspian', 'baku', 'geography'] },
      { g: [5, 7], name: t('Materiklər, okeanlar, ölkələr', 'Материки, океаны, страны', 'Continents, oceans, countries'), subs: ['world', 'countries', 'geography', 'neighbours'] },
      { g: [8, 11], name: t('Azərbaycanın coğrafiyası, iqlim', 'География Азербайджана, климат', 'Geography of Azerbaijan, climate'), ids: ['geo10', 'reg03'], subs: ['regions', 'cities', 'caspian', 'baku', 'neighbours', 'nature', 'geography'] },
    ],
  },
  {
    id: 'biology', emoji: '🧬', name: t('Biologiya', 'Биология', 'Biology'), target: 1500, subs: ['animals', 'birds', 'plants', 'body', 'biology', 'fruits_vegetables'],
    topics: [
      { g: [1, 4], name: t('Heyvanlar, bitkilər, insan bədəni', 'Животные, растения, тело человека', 'Animals, plants, the human body'), subs: ['animals', 'birds', 'plants', 'body', 'fruits_vegetables', 'biology'] },
      { g: [5, 7], name: t('Hüceyrə, bitkilər aləmi', 'Клетка, мир растений', 'Cells, the plant kingdom'), ids: ['bio01', 'bio03', 'bio10', 'bio12'], subs: ['plants'] },
      { g: [8, 11], name: t('İnsan anatomiyası, genetika', 'Анатомия человека, генетика', 'Human anatomy, genetics'), ids: ['bio04', 'bio11'], subs: ['body'] },
    ],
  },
  {
    id: 'physics', emoji: '⚛️', name: t('Fizika', 'Физика', 'Physics'), target: 1500, subs: ['physics', 'space', 'planets', 'science'],
    topics: [
      { g: [1, 4], name: t('Günəş, planetlər, işıq və səs', 'Солнце, планеты, свет и звук', 'The Sun, planets, light and sound'), subs: ['space', 'planets', 'science', 'physics'] },
      { g: [7, 8], name: t('Mexanika: sürət, qüvvə', 'Механика: скорость, сила', 'Mechanics: speed, force'), ids: ['phy02', 'phy05', 'phy10', 'phy11', 'sci04'] },
      { g: [9, 11], name: t('Elektrik, optika, enerji', 'Электричество, оптика, энергия', 'Electricity, optics, energy'), ids: ['phy01', 'phy04', 'phy09', 'phy12', 'sci08'] },
    ],
  },
  {
    id: 'chemistry', emoji: '🧪', name: t('Kimya', 'Химия', 'Chemistry'), target: 1500, subs: ['chemistry'],
    topics: [
      { g: [7, 8], name: t('Maddə, atom, molekul', 'Вещество, атом, молекула', 'Matter, atoms, molecules'), ids: ['chm05', 'chm13', 'chm14', 'chm22', 'chm24'] },
      { g: [8, 9], name: t('Dövri cədvəl, kimyəvi formullar', 'Периодическая таблица, формулы', 'Periodic table, formulas'), ids: ['chm01', 'chm03', 'chm04', 'chm11', 'chm12', 'chm16', 'chm21'] },
      { g: [10, 11], name: t('Reaksiyalar, turşu və əsaslar', 'Реакции, кислоты и основания', 'Reactions, acids and bases'), ids: ['chm02', 'chm15', 'chm23'] },
    ],
  },
  {
    id: 'informatics', emoji: '💻', name: t('İnformatika', 'Информатика', 'Computer science'), target: 1000, subs: ['computer_science', 'technology', 'artificial_intelligence', 'hardware', 'software', 'internet', 'cybersecurity', 'algorithms', 'programming', 'data'],
    topics: [
      { g: [1, 4], name: t('Kompüter və təhlükəsiz internet', 'Компьютер и безопасный интернет', 'Computers and online safety'), ids: ['cs04', 'tec06'], subs: ['technology', 'computer_science', 'hardware', 'software', 'internet', 'cybersecurity', 'algorithms'] },
      { g: [5, 8], name: t('Alqoritmlər, say sistemləri', 'Алгоритмы, системы счисления', 'Algorithms, number systems'), ids: ['cs01', 'cs02', 'cs03', 'cs05', 'inf02', 'inf05', 'tec04', 'tec05', 'tec08'], subs: ['algorithms', 'data', 'programming'] },
      { g: [9, 11], name: t('Proqramlaşdırma, süni intellekt', 'Программирование, искусственный интеллект', 'Programming, artificial intelligence'), ids: ['inf04', 'tec07'], subs: ['artificial_intelligence', 'programming', 'data', 'algorithms'] },
      { g: [5, 9], name: t('Kompüterin quruluşu və proqramlar', 'Устройство компьютера и программы', 'Computer hardware and software'), subs: ['hardware', 'software'] },
      { g: [5, 9], name: t('İnternet, şəbəkələr və kibertəhlükəsizlik', 'Интернет, сети и кибербезопасность', 'Internet, networks and cyber safety'), subs: ['internet', 'cybersecurity'] },
    ],
  },
  {
    id: 'russian', emoji: '🇷🇺', name: t('Rus dili', 'Русский язык', 'Russian'), target: 1000, subs: ['russian'],
    topics: [
      { g: [1, 4], name: t('Əlifba və sadə sözlər', 'Алфавит и простые слова', 'Alphabet and simple words') },
      { g: [5, 11], name: t('Qrammatika və oxu', 'Грамматика и чтение', 'Grammar and reading') },
    ],
  },
];

export const SUBJECT_BY_ID: Record<string, Subject> = Object.fromEntries(SUBJECTS.map((s) => [s.id, s]));
export const gradeOfAge = (age: number) => Math.min(11, Math.max(1, age - 6));
export const ageOfGrade = (g: number) => Math.min(15, g + 6);
