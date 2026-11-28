import type { T3 } from '../lib/types';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });
/** Paytaxtların koordinatları (enlik, uzunluq) */
export const PIN: Record<string, [number, number]> = {
  az: [40.4, 49.9], tr: [39.9, 32.9], ge: [41.7, 44.8], ru: [55.8, 37.6], ir: [35.7, 51.4], kz: [51.2, 71.4], am: [40.2, 44.5], uz: [41.3, 69.2], tm: [37.9, 58.4], pk: [33.7, 73.1],
  fr: [48.9, 2.35], it: [41.9, 12.5], gb: [51.5, -0.1], eg: [30, 31.2], cn: [39.9, 116.4], jp: [35.7, 139.7], in: [28.6, 77.2], us: [38.9, -77], br: [-15.8, -47.9],
};
/** Qafqaz və ətrafı: dünya görünüşündə bir qrup kimi göstərilir */
export const CAUCASUS = new Set(['az', 'tr', 'ge', 'am', 'ir', 'tm']);

export interface City {
  id: string;
  name: T3;
  at: [number, number];
  fact: T3;
  lm?: string;
}
export const AZ_CITIES: City[] = [
  { id: 'baku', name: t('Bakı', 'Баку', 'Baku'), at: [40.41, 49.87], lm: 'maiden', fact: t('Paytaxt, Xəzər sahilində. Qız qalası və Alov qüllələri buradadır.', 'Столица на берегу Каспия. Здесь Девичья башня и Пламенные башни.', 'The capital, on the Caspian coast — home of the Maiden Tower and Flame Towers.') },
  { id: 'ganja', name: t('Gəncə', 'Гянджа', 'Ganja'), at: [40.68, 46.36], fact: t('Ölkənin ikinci böyük şəhəri, Nizami Gəncəvinin vətəni.', 'Второй по величине город страны, родина Низами Гянджеви.', 'The country\'s second-largest city and home of the poet Nizami Ganjavi.') },
  { id: 'shaki', name: t('Şəki', 'Шеки', 'Shaki'), at: [41.19, 47.17], lm: 'shekipalace', fact: t('Xan sarayı və rəngli şəbəkə pəncərələri ilə məşhurdur.', 'Знаменит Ханским дворцом и цветными окнами-шебеке.', 'Famous for the Khan\'s Palace and its coloured shebeke windows.') },
  { id: 'shusha', name: t('Şuşa', 'Шуша', 'Shusha'), at: [39.76, 46.75], fact: t('Qarabağın dağlarında yerləşir, Azərbaycanın mədəniyyət paytaxtı adlanır. Simvolu xarıbülbül çiçəyidir.', 'Расположена в горах Карабаха и называется культурной столицей Азербайджана. Её символ — цветок харыбюльбюль.', 'Set in the mountains of Karabakh and called Azerbaijan\'s cultural capital. Its symbol is the kharibulbul flower.') },
  { id: 'nakhchivan', name: t('Naxçıvan', 'Нахчыван', 'Nakhchivan'), at: [39.21, 45.41], fact: t('Muxtar respublikanın paytaxtı; Möminə xatun türbəsi buradadır.', 'Столица автономной республики; здесь мавзолей Момине-хатун.', 'Capital of the autonomous republic, home of the Momine Khatun Mausoleum.') },
  { id: 'lankaran', name: t('Lənkəran', 'Ленкорань', 'Lankaran'), at: [38.75, 48.85], fact: t('Xəzər sahilində; çay və sitrus meyvələri ilə tanınır.', 'На берегу Каспия; известен чаем и цитрусовыми.', 'On the Caspian coast, known for tea and citrus fruit.') },
  { id: 'quba', name: t('Quba', 'Губа', 'Guba'), at: [41.36, 48.51], fact: t('Alma bağları ilə məşhurdur; qədim Xınalıq kəndi bu rayondadır.', 'Славится яблоневыми садами; в этом районе древнее село Хыналыг.', 'Famous for its apple orchards; the ancient village of Khinalug is in this district.') },
];

