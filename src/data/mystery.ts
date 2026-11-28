import type { T3 } from '../lib/types';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

export interface MysteryItem {
  emoji: string;
  name: T3;
  /** çətindən asana doğru ipucları */
  clues: [T3, T3, T3];
}

/** «Sirli qutu»: əşya, heyvan və təbiət hadisələri ipuclarla tapılır */
export const MYSTERY: MysteryItem[] = [
  { emoji: '🐘', name: t('Fil', 'Слон', 'Elephant'), clues: [t('Mən çox ağıram və bitki yeyirəm.', 'Я очень тяжёлый и ем растения.', 'I am very heavy and eat plants.'), t('Böyük qulaqlarım var.', 'У меня большие уши.', 'I have big ears.'), t('Burnum uzun xortumdur.', 'Мой нос — длинный хобот.', 'My nose is a long trunk.')] },
  { emoji: '🌈', name: t('Göy qurşağı', 'Радуга', 'Rainbow'), clues: [t('Məni tutmaq olmur.', 'Меня нельзя потрогать.', 'You cannot touch me.'), t('Yağışdan sonra günəş çıxanda görünürəm.', 'Я появляюсь, когда после дождя выходит солнце.', 'I appear when the sun comes out after rain.'), t('Mənim yeddi rəngim var.', 'У меня семь цветов.', 'I have seven colours.')] },
  { emoji: '🧲', name: t('Maqnit', 'Магнит', 'Magnet'), clues: [t('Məni görünməz qüvvə idarə edir.', 'Мной управляет невидимая сила.', 'An invisible force is my power.'), t('İki ucum var: şimal və cənub.', 'У меня два полюса: северный и южный.', 'I have two ends: north and south.'), t('Dəmir əşyaları özümə çəkirəm.', 'Я притягиваю железные предметы.', 'I pull iron things towards me.')] },
  { emoji: '🌋', name: t('Vulkan', 'Вулкан', 'Volcano'), clues: [t('Mən dağa oxşayıram.', 'Я похож на гору.', 'I look like a mountain.'), t('İçimdə çox isti ərimiş daş var.', 'Внутри меня очень горячий расплавленный камень.', 'Inside me is very hot melted rock.'), t('Bəzən zirvəmdən lava və tüstü çıxır.', 'Иногда из моей вершины выходят лава и дым.', 'Sometimes lava and smoke come out of my top.')] },
  { emoji: '🐝', name: t('Arı', 'Пчела', 'Bee'), clues: [t('Mən çiçəkdən-çiçəyə uçuram.', 'Я летаю с цветка на цветок.', 'I fly from flower to flower.'), t('Sarı-qara zolaqlarım var.', 'У меня жёлто-чёрные полоски.', 'I have yellow and black stripes.'), t('Mən bal hazırlayıram.', 'Я делаю мёд.', 'I make honey.')] },
  { emoji: '🌙', name: t('Ay', 'Луна', 'Moon'), clues: [t('Forması hər gecə dəyişir.', 'Моя форма меняется каждую ночь.', 'My shape changes every night.'), t('Mən Yerin ətrafında fırlanıram.', 'Я вращаюсь вокруг Земли.', 'I go around the Earth.'), t('Gecə göydə parlayıram, insanlar üstümə ayaq basıb.', 'Я свечу ночью в небе, люди ходили по мне.', 'I shine in the night sky, and people have walked on me.')] },
  { emoji: '☂️', name: t('Çətir', 'Зонт', 'Umbrella'), clues: [t('Məni bükmək və açmaq olar.', 'Меня можно сложить и раскрыть.', 'I can be folded and opened.'), t('Uzun dəstəyim var.', 'У меня длинная ручка.', 'I have a long handle.'), t('Yağışda səni islanmaqdan qoruyuram.', 'Я защищаю тебя от дождя.', 'I keep you dry in the rain.')] },
  { emoji: '🪐', name: t('Saturn', 'Сатурн', 'Saturn'), clues: [t('Mən Günəş sistemindəyəm.', 'Я нахожусь в Солнечной системе.', 'I am in the Solar System.'), t('Mən çox böyük qaz planetiyəm.', 'Я огромная газовая планета.', 'I am a giant gas planet.'), t('Ətrafımda gözəl halqalar var.', 'Вокруг меня красивые кольца.', 'I have beautiful rings around me.')] },
  { emoji: '🐧', name: t('Pinqvin', 'Пингвин', 'Penguin'), clues: [t('Mən quşam, amma uça bilmirəm.', 'Я птица, но не умею летать.', 'I am a bird, but I cannot fly.'), t('Çox yaxşı üzürəm və balıq yeyirəm.', 'Я отлично плаваю и ем рыбу.', 'I swim very well and eat fish.'), t('Qara-ağ «frakım» var, buzlarda yaşayıram.', 'У меня чёрно-белый «фрак», я живу во льдах.', 'I wear a black-and-white «suit» and live on the ice.')] },
  { emoji: '🌵', name: t('Kaktus', 'Кактус', 'Cactus'), clues: [t('Mən bitkiyəm, amma az su istəyirəm.', 'Я растение, но мне нужно мало воды.', 'I am a plant, but I need little water.'), t('Səhrada yaşayıram.', 'Я живу в пустыне.', 'I live in the desert.'), t('Üstümdə iti tikanlar var.', 'На мне острые колючки.', 'I am covered in sharp spines.')] },
  { emoji: '🦋', name: t('Kəpənək', 'Бабочка', 'Butterfly'), clues: [t('Əvvəl tırtıl idim.', 'Раньше я была гусеницей.', 'I used to be a caterpillar.'), t('Çiçəklərin şirəsini içirəm.', 'Я пью нектар цветов.', 'I drink nectar from flowers.'), t('Rəngli qanadlarım var.', 'У меня цветные крылья.', 'I have colourful wings.')] },
  { emoji: '🧭', name: t('Kompas', 'Компас', 'Compass'), clues: [t('Səyahətçilər məni özləri ilə götürür.', 'Путешественники берут меня с собой.', 'Travellers take me with them.'), t('İçimdə fırlanan bir əqrəb var.', 'Внутри меня вращается стрелка.', 'I have a spinning needle inside.'), t('Mən həmişə şimalı göstərirəm.', 'Я всегда показываю на север.', 'I always point north.')] },
  { emoji: '🐫', name: t('Dəvə', 'Верблюд', 'Camel'), clues: [t('Uzun müddət su içmədən yaşaya bilirəm.', 'Я могу долго жить без воды.', 'I can go a long time without drinking.'), t('Səhrada yük daşıyıram.', 'Я вожу грузы по пустыне.', 'I carry loads across the desert.'), t('Belimdə hörgüc var.', 'У меня на спине горб.', 'I have a hump on my back.')] },
  { emoji: '⏰', name: t('Zəngli saat', 'Будильник', 'Alarm clock'), clues: [t('Mənim əqrəblərim var.', 'У меня есть стрелки.', 'I have hands.'), t('Gecə yatağının yanında dururam.', 'Ночью я стою у твоей кровати.', 'At night I stand by your bed.'), t('Səhər səsimlə səni oyadıram.', 'Утром я бужу тебя звонком.', 'In the morning I wake you up with my ring.')] },
];
