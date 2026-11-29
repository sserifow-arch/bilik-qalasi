import type { T3 } from '../lib/types';
import { TOPIC_BY_ID } from '../engine/school';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

/** Alt mövzuların adları (statistika və təkrar bölməsi üçün) */
const SUB: Record<string, T3> = {
  animals: t('Heyvanlar', 'Животные', 'Animals'), birds: t('Quşlar', 'Птицы', 'Birds'), plants: t('Bitkilər', 'Растения', 'Plants'), nature: t('Təbiət', 'Природа', 'Nature'),
  body: t('İnsan bədəni', 'Тело человека', 'Human body'), space: t('Kosmos', 'Космос', 'Space'), planets: t('Planetlər', 'Планеты', 'Planets'), science: t('Elm', 'Наука', 'Science'),
  geography: t('Coğrafiya', 'География', 'Geography'), countries: t('Ölkələr', 'Страны', 'Countries'), history: t('Tarix', 'История', 'History'), technology: t('Texnologiya', 'Технологии', 'Technology'),
  fruits_vegetables: t('Meyvə və tərəvəz', 'Фрукты и овощи', 'Fruit and vegetables'), everyday_objects: t('Gündəlik əşyalar', 'Предметы быта', 'Everyday objects'), comparison: t('Müqayisə', 'Сравнение', 'Comparing'),
  physics: t('Fizika', 'Физика', 'Physics'), biology: t('Biologiya', 'Биология', 'Biology'), chemistry: t('Kimya', 'Химия', 'Chemistry'), financial_literacy: t('Maliyyə savadı', 'Финансовая грамотность', 'Money skills'),
  artificial_intelligence: t('Süni intellekt', 'Искусственный интеллект', 'Artificial intelligence'), computer_science: t('İnformatika', 'Информатика', 'Computer science'),
  flag: t('Bayraq', 'Флаг', 'Flag'), coat_of_arms: t('Gerb', 'Герб', 'Coat of arms'), anthem: t('Himn', 'Гимн', 'Anthem'), baku: t('Bakı', 'Баку', 'Baku'), cities: t('Şəhərlər', 'Города', 'Cities'),
  regions: t('Bölgələr', 'Регионы', 'Regions'), holidays: t('Bayramlar', 'Праздники', 'Holidays'), monuments: t('Abidələr', 'Памятники', 'Monuments'), cuisine: t('Mətbəx', 'Кухня', 'Cuisine'),
  culture: t('Mədəniyyət', 'Культура', 'Culture'), karabakh: t('Qarabağ', 'Карабах', 'Karabakh'), caspian: t('Xəzər', 'Каспий', 'Caspian Sea'), neighbours: t('Qonşular', 'Соседи', 'Neighbours'),
  people: t('Görkəmli şəxslər', 'Выдающиеся люди', 'Famous people'), symbols: t('Rəmzlər', 'Символы', 'Symbols'), azerbaijan: t('Azərbaycan', 'Азербайджан', 'Azerbaijan'), world: t('Dünya ölkələri', 'Страны мира', 'World countries'),
  word_problems: t('Məsələlər', 'Задачи', 'Word problems'), reasoning: t('Məntiq', 'Логика', 'Logic'), colours: t('Rənglər', 'Цвета', 'Colours'), shapes: t('Fiqurlar', 'Фигуры', 'Shapes'),
  calendar: t('Zaman və təqvim', 'Время и календарь', 'Time and calendar'), vocabulary: t('Sözlər', 'Слова', 'Vocabulary'), english: t('İngilis dili', 'Английский', 'English'),
  generated: t('Hesablama', 'Вычисления', 'Calculations'),
  hardware: t('Kompüter qurğuları', 'Устройство компьютера', 'Computer hardware'), software: t('Proqramlar', 'Программы', 'Software'),
  internet: t('İnternet və şəbəkələr', 'Интернет и сети', 'Internet and networks'), cybersecurity: t('Kibertəhlükəsizlik', 'Кибербезопасность', 'Cyber safety'),
  algorithms: t('Alqoritmlər', 'Алгоритмы', 'Algorithms'), programming: t('Proqramlaşdırma', 'Программирование', 'Programming'), data: t('Məlumat və say sistemləri', 'Информация и системы счисления', 'Data and number systems'),
};

export const subName = (sub: string): T3 => TOPIC_BY_ID[sub]?.name ?? SUB[sub] ?? t(sub, sub, sub);
