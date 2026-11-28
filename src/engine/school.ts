import type { AgeGroup, Question, T3 } from '../lib/types';
import { ageGroupOf } from '../lib/types';
import { nearNumbers, pick, ri, shuffle, type Rng } from '../lib/util';

/*
 * Məktəb riyaziyyatı (1–8-ci siniflər): hər mövzu bir generatordur.
 * Düzgün cavab proqramla hesablanır (check: 'computed'), izah, addım-addım həll, qayda və yeni nümunə
 * eyni ədədlərdən avtomatik qurulur — ona görə cavabla izah həmişə uyğundur.
 */

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });
const same = (s: string | number): T3 => ({ az: String(s), ru: String(s), en: String(s) });
const dec = (x: number): T3 => ({ az: String(x).replace('.', ','), ru: String(x).replace('.', ','), en: String(x) });

export interface Topic {
  id: string;
  grade: number;
  name: T3;
  make: (r: Rng) => Built;
}
interface Built {
  q: T3;
  ans: T3;
  wrong: T3[];
  e: T3;
  steps: T3[];
  rule: T3;
  example: T3;
  img?: string;
}
const SUBS: Record<number, string> = { 2: '₂', 3: '₃', 5: '₅', 10: '' };
const nums = (r: Rng, ans: number, k = 4, spread = 5, min = 0) => nearNumbers(r, ans, k, spread, min).filter((x) => x !== ans).slice(0, k - 1).map(same);

export const SCHOOL_MATH: Topic[] = [
  {
    id: 'm1-add', grade: 1, name: t('20 dairəsində toplama', 'Сложение в пределах 20', 'Addition within 20'),
    make: (r) => {
      const a = ri(r, 3, 9), b = ri(r, 2, 9), c = a + b;
      const steps = c > 10
        ? [t(`${a} ədədini 10-a tamamlayaq: ${a} + ${10 - a} = 10`, `Дополним ${a} до 10: ${a} + ${10 - a} = 10`, `Make ${a} up to 10: ${a} + ${10 - a} = 10`), t(`${b} ədədindən ${b - (10 - a)} qaldı: 10 + ${b - (10 - a)} = ${c}`, `От ${b} осталось ${b - (10 - a)}: 10 + ${b - (10 - a)} = ${c}`, `${b - (10 - a)} is left from ${b}: 10 + ${b - (10 - a)} = ${c}`)]
        : [t(`${a} ədədindən başlayıb ${b} addım irəli sayırıq: ${c}`, `От ${a} отсчитываем ${b} шагов вперёд: ${c}`, `Start at ${a} and count ${b} steps on: ${c}`)];
      const x = ri(r, 2, 9), y = ri(r, 2, 9);
      return {
        q: t(`${a} + ${b} = ?`, `${a} + ${b} = ?`, `${a} + ${b} = ?`), ans: same(c), wrong: nums(r, c, 4, 3), img: '➕',
        e: t(`${a} + ${b} = ${c}`, `${a} + ${b} = ${c}`, `${a} + ${b} = ${c}`), steps,
        rule: t('Toplananların yerini dəyişəndə cəm dəyişmir.', 'От перестановки слагаемых сумма не меняется.', 'Changing the order of the numbers does not change the sum.'),
        example: t(`Nümunə: ${x} + ${y} = ${x + y}, ${y} + ${x} = ${x + y}`, `Пример: ${x} + ${y} = ${x + y}, ${y} + ${x} = ${x + y}`, `Example: ${x} + ${y} = ${x + y}, ${y} + ${x} = ${x + y}`),
      };
    },
  },
  {
    id: 'm1-sub', grade: 1, name: t('20 dairəsində çıxma', 'Вычитание в пределах 20', 'Subtraction within 20'),
    make: (r) => {
      const c = ri(r, 2, 9), b = ri(r, 2, 9), a = c + b;
      const x = ri(r, 11, 18), y = ri(r, 2, 9);
      return {
        q: same(`${a} − ${b} = ?`), ans: same(c), wrong: nums(r, c, 4, 3), img: '➖',
        e: same(`${a} − ${b} = ${c}`),
        steps: [t(`Hansı ədədə ${b} əlavə etsək ${a} alınar?`, `К какому числу прибавить ${b}, чтобы получить ${a}?`, `Which number plus ${b} makes ${a}?`), t(`${c} + ${b} = ${a}, deməli ${a} − ${b} = ${c}`, `${c} + ${b} = ${a}, значит ${a} − ${b} = ${c}`, `${c} + ${b} = ${a}, so ${a} − ${b} = ${c}`)],
        rule: t('Çıxmanı toplama ilə yoxlamaq olar: fərq + çıxılan = azalan.', 'Вычитание проверяют сложением: разность + вычитаемое = уменьшаемое.', 'Check subtraction with addition: answer + number taken away = starting number.'),
        example: same(`${x} − ${y} = ${x - y}  →  ${x - y} + ${y} = ${x}`),
      };
    },
  },
  {
    id: 'm2-add', grade: 2, name: t('100 dairəsində toplama (onluqla)', 'Сложение в пределах 100 (с переходом)', 'Adding within 100 (with regrouping)'),
    make: (r) => {
      const a = ri(r, 15, 59), b = ri(r, 12, 39), c = a + b;
      const ta = a - (a % 10), tb = b - (b % 10), oa = a % 10, ob = b % 10;
      const x = ri(r, 21, 48), y = ri(r, 13, 39);
      return {
        q: same(`${a} + ${b} = ?`), ans: same(c), wrong: nums(r, c, 4, 11), img: '🔢',
        e: same(`${a} + ${b} = ${c}`),
        steps: [t(`Onluqlar: ${ta} + ${tb} = ${ta + tb}`, `Десятки: ${ta} + ${tb} = ${ta + tb}`, `Tens: ${ta} + ${tb} = ${ta + tb}`), t(`Təkliklər: ${oa} + ${ob} = ${oa + ob}`, `Единицы: ${oa} + ${ob} = ${oa + ob}`, `Ones: ${oa} + ${ob} = ${oa + ob}`), t(`Birlikdə: ${ta + tb} + ${oa + ob} = ${c}`, `Вместе: ${ta + tb} + ${oa + ob} = ${c}`, `Together: ${ta + tb} + ${oa + ob} = ${c}`)],
        rule: t('Əvvəl onluqları, sonra təklikləri toplayırıq. 10 təklik = 1 onluq.', 'Сначала складываем десятки, потом единицы. 10 единиц = 1 десяток.', 'Add the tens, then the ones. 10 ones make 1 ten.'),
        example: same(`${x} + ${y} = ${x + y}`),
      };
    },
  },
  {
    id: 'm3-mul', grade: 3, name: t('Vurma cədvəli', 'Таблица умножения', 'Times tables'),
    make: (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = a * b;
      const x = ri(r, 2, 9), y = ri(r, 2, 9);
      return {
        q: same(`${a} × ${b} = ?`), ans: same(c), wrong: [...new Set([a * (b + 1), a * (b - 1), (a + 1) * b, c + 2].filter((v) => v !== c))].slice(0, 3).map(same), img: '✖️',
        e: same(`${a} × ${b} = ${c}`),
        steps: [t(`${a} × ${b} — bu, ${a} ədədini ${b} dəfə toplamaq deməkdir.`, `${a} × ${b} — это ${a}, взятое ${b} раз.`, `${a} × ${b} means ${b} groups of ${a}.`), same(Array(b).fill(a).join(' + ') + ` = ${c}`)],
        rule: t('Vuruqların yerini dəyişəndə hasil dəyişmir: a × b = b × a.', 'От перестановки множителей произведение не меняется: a × b = b × a.', 'Swapping the factors does not change the product: a × b = b × a.'),
        example: same(`${x} × ${y} = ${y} × ${x} = ${x * y}`),
      };
    },
  },
  {
    id: 'm3-div', grade: 3, name: t('Bölmə', 'Деление', 'Division'),
    make: (r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = a * b;
      const x = ri(r, 2, 9), y = ri(r, 2, 9);
      return {
        q: same(`${c} ÷ ${a} = ?`), ans: same(b), wrong: nums(r, b, 4, 3, 1), img: '➗',
        e: same(`${c} ÷ ${a} = ${b}`),
        steps: [t(`${a} ədədini hansı ədədə vursaq ${c} alınar?`, `На какое число умножить ${a}, чтобы получить ${c}?`, `What times ${a} makes ${c}?`), same(`${a} × ${b} = ${c}  →  ${c} ÷ ${a} = ${b}`)],
        rule: t('Bölmə vurmanın tərsidir: a × b = c olarsa, c ÷ a = b.', 'Деление обратно умножению: если a × b = c, то c ÷ a = b.', 'Division undoes multiplication: if a × b = c, then c ÷ a = b.'),
        example: same(`${x * y} ÷ ${x} = ${y}`),
      };
    },
  },
  {
    id: 'm4-mul', grade: 4, name: t('İkirəqəmli ədədin birrəqəmliyə vurulması', 'Умножение двузначного на однозначное', 'Two-digit × one-digit'),
    make: (r) => {
      const a = ri(r, 12, 89), b = ri(r, 3, 9), c = a * b, tA = a - (a % 10), o = a % 10;
      const x = ri(r, 12, 49), y = ri(r, 3, 9);
      return {
        q: same(`${a} × ${b} = ?`), ans: same(c), wrong: [c + 10, c - 10, tA * b + o, c + b].filter((v) => v !== c).slice(0, 3).map(same), img: '🧮',
        e: same(`${a} × ${b} = ${c}`),
        steps: [t(`${a} = ${tA} + ${o}`, `${a} = ${tA} + ${o}`, `${a} = ${tA} + ${o}`), same(`${tA} × ${b} = ${tA * b}`), same(`${o} × ${b} = ${o * b}`), same(`${tA * b} + ${o * b} = ${c}`)],
        rule: t('Cəmi ədədə vurmaq üçün hər toplananı ayrıca vurub nəticələri toplayırıq.', 'Чтобы умножить сумму на число, умножаем каждое слагаемое и складываем.', 'To multiply a sum, multiply each part and add the results.'),
        example: same(`${x} × ${y} = ${x - (x % 10)} × ${y} + ${x % 10} × ${y} = ${x * y}`),
      };
    },
  },
  {
    id: 'm4-order', grade: 4, name: t('Əməllərin ardıcıllığı', 'Порядок действий', 'Order of operations'),
    make: (r) => {
      const a = ri(r, 2, 20), b = ri(r, 2, 9), c = ri(r, 2, 9), v = a + b * c;
      return {
        q: same(`${a} + ${b} × ${c} = ?`), ans: same(v), wrong: [(a + b) * c, v + 1, v - 2].filter((x) => x !== v).map(same), img: '🧮',
        e: same(`${a} + ${b} × ${c} = ${a} + ${b * c} = ${v}`),
        steps: [t(`Əvvəl vurma: ${b} × ${c} = ${b * c}`, `Сначала умножение: ${b} × ${c} = ${b * c}`, `Multiply first: ${b} × ${c} = ${b * c}`), t(`Sonra toplama: ${a} + ${b * c} = ${v}`, `Потом сложение: ${a} + ${b * c} = ${v}`, `Then add: ${a} + ${b * c} = ${v}`)],
        rule: t('Mötərizə yoxdursa, əvvəl vurma və bölmə, sonra toplama və çıxma edilir.', 'Без скобок сначала умножение и деление, потом сложение и вычитание.', 'Without brackets, multiply and divide before you add and subtract.'),
        example: same(`(${a} + ${b}) × ${c} = ${(a + b) * c}`),
      };
    },
  },
  {
    id: 'm5-frac', grade: 5, name: t('Eyni məxrəcli kəsrlərin toplanması', 'Сложение дробей с одинаковым знаменателем', 'Adding fractions with the same denominator'),
    make: (r) => {
      const n = pick(r, [5, 7, 8, 9, 10, 11, 12]), a = ri(r, 1, n - 3), b = ri(r, 1, n - a - 1);
      const f = (x: number) => same(`${x}/${n}`);
      return {
        q: same(`${a}/${n} + ${b}/${n} = ?`), ans: f(a + b), wrong: [same(`${a + b}/${2 * n}`), f(a + b + 1), same(`${a * b}/${n}`)].filter((x) => x.en !== `${a + b}/${n}`), img: '🍕',
        e: same(`${a}/${n} + ${b}/${n} = ${a + b}/${n}`),
        steps: [t(`Məxrəc eynidir (${n}), o dəyişmir.`, `Знаменатель одинаковый (${n}), он не меняется.`, `The denominator is the same (${n}), so it stays.`), t(`Surətləri toplayırıq: ${a} + ${b} = ${a + b}`, `Складываем числители: ${a} + ${b} = ${a + b}`, `Add the numerators: ${a} + ${b} = ${a + b}`)],
        rule: t('Məxrəcləri eyni olan kəsrləri toplayanda surətlər toplanır, məxrəc eyni qalır.', 'При сложении дробей с одинаковыми знаменателями складывают числители, знаменатель оставляют.', 'With the same denominator, add the numerators and keep the denominator.'),
        example: t(`Pizzanın 2/8 və 3/8 hissəsi birlikdə 5/8 edir.`, `2/8 и 3/8 пиццы вместе — это 5/8.`, `2/8 and 3/8 of a pizza make 5/8 together.`),
      };
    },
  },
  {
    id: 'm5-dec', grade: 5, name: t('Onluq kəsrlərin toplanması', 'Сложение десятичных дробей', 'Adding decimals'),
    make: (r) => {
      const a = ri(r, 11, 89) / 10, b = ri(r, 11, 59) / 10, c = Math.round((a + b) * 10) / 10;
      return {
        q: { az: `${dec(a).az} + ${dec(b).az} = ?`, ru: `${dec(a).ru} + ${dec(b).ru} = ?`, en: `${a} + ${b} = ?` }, ans: dec(c), wrong: [Math.round((c + 1) * 10) / 10, Math.round((c - 0.1) * 10) / 10, Math.round((c + 0.1) * 10) / 10].map(dec), img: '🔢',
        e: { az: `${dec(a).az} + ${dec(b).az} = ${dec(c).az}`, ru: `${dec(a).ru} + ${dec(b).ru} = ${dec(c).ru}`, en: `${a} + ${b} = ${c}` },
        steps: [t('Vergülləri bir-birinin altına yazırıq.', 'Записываем запятую под запятой.', 'Line up the decimal points.'), t('Onda birləri, sonra tam hissələri toplayırıq.', 'Складываем десятые, затем целые.', 'Add the tenths, then the whole numbers.'), dec(c)],
        rule: t('Onluq kəsrləri toplayanda vergül vergülün altında olmalıdır.', 'При сложении десятичных дробей запятая пишется под запятой.', 'When adding decimals, keep the decimal points lined up.'),
        example: t('1,5 + 2,3 = 3,8', '1,5 + 2,3 = 3,8', '1.5 + 2.3 = 3.8'),
      };
    },
  },
  {
    id: 'm6-pct', grade: 6, name: t('Ədədin faizi', 'Процент от числа', 'Percentage of a number'),
    make: (r) => {
      const p = pick(r, [10, 20, 25, 50, 75]), n = pick(r, [40, 60, 80, 120, 200, 240, 400]), v = (n * p) / 100;
      return {
        q: t(`${n} ədədinin ${p} faizi neçədir?`, `Сколько составляет ${p}% от ${n}?`, `What is ${p}% of ${n}?`), ans: same(v), wrong: [v * 2, v + p, n - v].filter((x) => x !== v).map(same), img: '💯',
        e: same(`${n} × ${p} ÷ 100 = ${v}`),
        steps: [t(`${p}% = ${p}/100`, `${p}% = ${p}/100`, `${p}% = ${p}/100`), same(`${n} × ${p} = ${n * p}`), same(`${n * p} ÷ 100 = ${v}`)],
        rule: t('Ədədin faizini tapmaq üçün ədədi faizə vurub 100-ə bölürük.', 'Чтобы найти процент от числа, умножаем число на процент и делим на 100.', 'To find a percentage, multiply by the percent and divide by 100.'),
        example: t('200-ün 10%-i: 200 × 10 ÷ 100 = 20', '10% от 200: 200 × 10 ÷ 100 = 20', '10% of 200: 200 × 10 ÷ 100 = 20'),
      };
    },
  },
  {
    id: 'm6-eq', grade: 6, name: t('Sadə tənliklər', 'Простые уравнения', 'Simple equations'),
    make: (r) => {
      const x = ri(r, 3, 40), a = ri(r, 5, 60), b = x + a;
      return {
        q: same(`x + ${a} = ${b},  x = ?`), ans: same(x), wrong: nums(r, x, 4, 6, 0).concat([same(b + a)]).filter((o) => o.en !== String(x)).slice(0, 3), img: '⚖️',
        e: same(`x = ${b} − ${a} = ${x}`),
        steps: [t(`Hər iki tərəfdən ${a} çıxırıq.`, `Вычитаем ${a} из обеих частей.`, `Subtract ${a} from both sides.`), same(`x = ${b} − ${a} = ${x}`), t(`Yoxlama: ${x} + ${a} = ${b} ✓`, `Проверка: ${x} + ${a} = ${b} ✓`, `Check: ${x} + ${a} = ${b} ✓`)],
        rule: t('Tənliyin hər iki tərəfinə eyni ədədi əlavə etmək və ya çıxmaq olar — bərabərlik pozulmur.', 'К обеим частям уравнения можно прибавить или вычесть одно и то же число.', 'You may add or subtract the same number on both sides of an equation.'),
        example: same('x + 7 = 15  →  x = 15 − 7 = 8'),
      };
    },
  },
  {
    id: 'm7-lin', grade: 7, name: t('Xətti tənliklər', 'Линейные уравнения', 'Linear equations'),
    make: (r) => {
      const a = ri(r, 2, 9), x = ri(r, -6, 12), b = ri(r, 1, 20), c = a * x + b;
      return {
        q: same(`${a}x + ${b} = ${c},  x = ?`), ans: same(x), wrong: [x + 1, x - 1, (c + b) / a].filter((v) => v !== x && Number.isFinite(v)).map((v) => same(Number.isInteger(v) ? v : Math.round(v * 10) / 10)).slice(0, 3), img: '⚖️',
        e: same(`x = (${c} − ${b}) ÷ ${a} = ${x}`),
        steps: [t(`Hər iki tərəfdən ${b} çıxırıq: ${a}x = ${c - b}`, `Вычитаем ${b}: ${a}x = ${c - b}`, `Subtract ${b}: ${a}x = ${c - b}`), t(`Hər iki tərəfi ${a} ədədinə bölürük: x = ${x}`, `Делим обе части на ${a}: x = ${x}`, `Divide both sides by ${a}: x = ${x}`)],
        rule: t('ax + b = c tənliyində əvvəl b-ni keçiririk, sonra a-ya bölürük: x = (c − b) ÷ a.', 'В уравнении ax + b = c сначала переносим b, затем делим на a: x = (c − b) ÷ a.', 'For ax + b = c, move b first, then divide by a: x = (c − b) ÷ a.'),
        example: same('3x + 4 = 19  →  3x = 15  →  x = 5'),
      };
    },
  },
  {
    id: 'm7-pow', grade: 7, name: t('Qüvvət', 'Степень', 'Powers'),
    make: (r) => {
      const a = ri(r, 2, 12), n = a <= 5 ? pick(r, [2, 3]) : 2, v = a ** n;
      return {
        q: same(`${a}${n === 2 ? '²' : '³'} = ?`), ans: same(v), wrong: [a * n, v + a, a ** (n === 2 ? 3 : 2)].filter((x) => x !== v).map(same), img: '🔢',
        e: same(`${Array(n).fill(a).join(' × ')} = ${v}`),
        steps: [t(`${a}${n === 2 ? '²' : '³'} — ${a} ədədini ${n} dəfə özünə vurmaq deməkdir.`, `${a}${n === 2 ? '²' : '³'} — это ${a}, умноженное само на себя ${n} раза.`, `${a}${n === 2 ? '²' : '³'} means ${a} multiplied by itself ${n} times.`), same(`${Array(n).fill(a).join(' × ')} = ${v}`)],
        rule: t('aⁿ = a × a × … × a (n dəfə). Diqqət: a² ≠ a × 2.', 'aⁿ = a × a × … × a (n раз). Внимание: a² ≠ a × 2.', 'aⁿ = a × a × … × a (n times). Careful: a² ≠ a × 2.'),
        example: same('5² = 5 × 5 = 25, 2³ = 2 × 2 × 2 = 8'),
      };
    },
  },
  {
    id: 'm8-pyth', grade: 8, name: t('Pifaqor teoremi', 'Теорема Пифагора', 'Pythagoras\' theorem'),
    make: (r) => {
      const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const), k = p === 3 ? ri(r, 1, 4) : 1;
      const a = p * k, b = q * k, c = h * k;
      return {
        q: t(`Düzbucaqlı üçbucağın katetləri: ${a} və ${b}. Hipotenuz neçədir?`, `Катеты прямоугольного треугольника ${a} и ${b}. Найди гипотенузу.`, `A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`), ans: same(c), wrong: [a + b, c + 1, c - 1].filter((x) => x !== c).map(same), img: '📐',
        e: same(`c = √(${a}² + ${b}²) = √${a * a + b * b} = ${c}`),
        steps: [same(`c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`), same(`c = √${c * c} = ${c}`)],
        rule: t('Düzbucaqlı üçbucaqda hipotenuzun kvadratı katetlərin kvadratları cəminə bərabərdir: c² = a² + b².', 'В прямоугольном треугольнике квадрат гипотенузы равен сумме квадратов катетов: c² = a² + b².', 'In a right triangle, the hypotenuse squared equals the sum of the legs squared: c² = a² + b².'),
        example: same('3² + 4² = 9 + 16 = 25 = 5²'),
      };
    },
  },
  {
    id: 'm8-sqrt', grade: 8, name: t('Kvadrat kök', 'Квадратный корень', 'Square roots'),
    make: (r) => {
      const a = ri(r, 2, 20), v = a * a;
      return {
        q: same(`√${v} = ?`), ans: same(a), wrong: [a + 1, a - 1, v / 2].filter((x) => x !== a && x > 0).map(same), img: '🔢',
        e: same(`${a} × ${a} = ${v}  →  √${v} = ${a}`),
        steps: [t(`Hansı ədədi özünə vursaq ${v} alınar?`, `Какое число в квадрате даёт ${v}?`, `Which number times itself makes ${v}?`), same(`${a} × ${a} = ${v}`)],
        rule: t('√a — kvadratı a-ya bərabər olan mənfi olmayan ədəddir.', '√a — неотрицательное число, квадрат которого равен a.', '√a is the non-negative number whose square is a.'),
        example: t('√81 = 9, çünki 9 × 9 = 81', '√81 = 9, потому что 9 × 9 = 81', '√81 = 9 because 9 × 9 = 81'),
      };
    },
  },
  {
    id: 'm9-quad', grade: 9, name: t('Kvadrat tənliklər', 'Квадратные уравнения', 'Quadratic equations'),
    make: (r) => {
      const a = ri(r, 1, 9), b = ri(r, 1, 9), s = a + b, p = a * b;
      const R = (x: number, y: number): T3 => ({ az: `${x} və ${y}`, ru: `${x} и ${y}`, en: `${x} and ${y}` });
      return {
        q: same(`x² − ${s}x + ${p} = 0`), ans: R(a, b), wrong: [R(-a, -b), R(a + 1, b - 1), R(s, p)].filter((w) => w.en !== `${a} and ${b}` && w.en !== `${b} and ${a}`), img: '⚖️',
        e: same(`(x − ${a})(x − ${b}) = 0  →  x = ${a}, x = ${b}`),
        steps: [t(`Cəmi ${s}, hasili ${p} olan iki ədəd axtarırıq (Viyet teoremi).`, `Ищем два числа с суммой ${s} и произведением ${p} (теорема Виета).`, `Find two numbers with sum ${s} and product ${p} (Vieta's formulas).`), same(`${a} + ${b} = ${s},  ${a} × ${b} = ${p}`), same(`(x − ${a})(x − ${b}) = 0`)],
        rule: t('x² + px + q = 0 tənliyində köklərin cəmi −p, hasili q-dur (Viyet teoremi).', 'В уравнении x² + px + q = 0 сумма корней равна −p, произведение — q (теорема Виета).', 'For x² + px + q = 0 the roots add to −p and multiply to q (Vieta).'),
        example: same('x² − 5x + 6 = 0  →  2 + 3 = 5, 2 × 3 = 6  →  x = 2, x = 3'),
      };
    },
  },
  {
    id: 'm9-func', grade: 9, name: t('Xətti funksiya', 'Линейная функция', 'Linear functions'),
    make: (r) => {
      const k = ri(r, -5, 6) || 2, b = ri(r, -9, 9), x = ri(r, -4, 6), y = k * x + b;
      return {
        q: same(`y = ${k}x ${b < 0 ? '−' : '+'} ${Math.abs(b)},  x = ${x}  →  y = ?`), ans: same(y), wrong: [...new Set([k * x - b, y + k, k + x + b, y + 1, y - 1, -y])].filter((v) => v !== y).slice(0, 3).map(same), img: '📈',
        e: same(`y = ${k} × (${x}) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${y}`),
        steps: [t(`x-in yerinə ${x} yazırıq.`, `Подставляем x = ${x}.`, `Substitute x = ${x}.`), same(`${k} × (${x}) = ${k * x}`), same(`${k * x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${y}`)],
        rule: t('y = kx + b funksiyasında k — meyl əmsalı, b — qrafikin Oy oxunu kəsdiyi nöqtədir.', 'В функции y = kx + b число k — угловой коэффициент, b — точка пересечения с осью Oy.', 'In y = kx + b, k is the slope and b is where the line crosses the y-axis.'),
        example: same('y = 2x + 1,  x = 3  →  y = 7'),
      };
    },
  },
  {
    id: 'm10-prob', grade: 10, name: t('Ehtimal', 'Вероятность', 'Probability'),
    make: (r) => {
      const red = ri(r, 1, 6), blue = ri(r, 1, 6), n = red + blue;
      const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
      const d = g(red, n), f = (x: number, y: number) => same(`${x / g(x, y)}/${y / g(x, y)}`);
      void d;
      return {
        q: t(`Qutuda ${red} qırmızı və ${blue} göy kürə var. Təsadüfən götürülən kürənin qırmızı olma ehtimalı nədir?`, `В коробке ${red} красных и ${blue} синих шаров. Какова вероятность вытащить красный?`, `A box has ${red} red and ${blue} blue balls. What is the probability of picking red?`),
        ans: f(red, n), wrong: [f(blue, n), same(`${red}/${blue}`), same(`1/${n}`)], img: '🎲',
        e: same(`P = ${red}/${n}${g(red, n) > 1 ? ` = ${red / g(red, n)}/${n / g(red, n)}` : ''}`),
        steps: [t(`Bütün kürələr: ${red} + ${blue} = ${n}`, `Всего шаров: ${red} + ${blue} = ${n}`, `All balls: ${red} + ${blue} = ${n}`), t(`Əlverişli hallar (qırmızı): ${red}`, `Благоприятные исходы (красные): ${red}`, `Favourable outcomes (red): ${red}`), same(`P = ${red}/${n}`)],
        rule: t('Ehtimal = əlverişli halların sayı ÷ bütün mümkün halların sayı.', 'Вероятность = число благоприятных исходов ÷ число всех исходов.', 'Probability = favourable outcomes ÷ all possible outcomes.'),
        example: t('Zər atılanda 6 düşmə ehtimalı 1/6-dır.', 'Вероятность выпадения 6 на кубике — 1/6.', 'The chance of rolling a 6 on a die is 1/6.'),
      };
    },
  },
  {
    id: 'm10-trig', grade: 10, name: t('Triqonometriya: xüsusi bucaqlar', 'Тригонометрия: особые углы', 'Trigonometry: special angles'),
    make: (r) => {
      const T: [string, string, string[]][] = [['sin 30°', '1/2', ['√3/2', '√2/2', '1']], ['cos 60°', '1/2', ['√3/2', '0', '1']], ['sin 90°', '1', ['0', '1/2', '√2/2']], ['cos 0°', '1', ['0', '1/2', '√3/2']], ['tg 45°', '1', ['0', '√3', '1/2']], ['sin 45°', '√2/2', ['1/2', '√3/2', '1']], ['cos 30°', '√3/2', ['1/2', '√2/2', '0']]];
      const [q, a, w] = pick(r, T);
      return {
        q: same(`${q} = ?`), ans: same(a), wrong: w.map(same), img: '📐',
        e: same(`${q} = ${a}`),
        steps: [t('Xüsusi bucaqlar cədvəlini xatırlayırıq.', 'Вспоминаем таблицу особых углов.', 'Recall the table of special angles.'), same('sin 30° = cos 60° = 1/2;  sin 45° = cos 45° = √2/2;  sin 60° = cos 30° = √3/2')],
        rule: t('sin α = cos(90° − α). tg α = sin α ÷ cos α.', 'sin α = cos(90° − α). tg α = sin α ÷ cos α.', 'sin α = cos(90° − α). tan α = sin α ÷ cos α.'),
        example: same('tg 45° = sin 45° ÷ cos 45° = 1'),
      };
    },
  },
  {
    id: 'm11-log', grade: 11, name: t('Loqarifm', 'Логарифм', 'Logarithms'),
    make: (r) => {
      const b = pick(r, [2, 3, 5, 10]), n = b === 2 ? ri(r, 2, 7) : ri(r, 2, 4), v = b ** n;
      return {
        q: same(`log${SUBS[b]} ${v} = ?`), ans: same(n), wrong: [n + 1, n - 1, v / b].filter((x) => x !== n && x > 0).map(same), img: '🔢',
        e: same(`${b}${'⁰¹²³⁴⁵⁶⁷'[n]} = ${v}  →  log${SUBS[b]} ${v} = ${n}`),
        steps: [t(`${b} ədədini hansı qüvvətə yüksəltsək ${v} alınar?`, `В какую степень возвести ${b}, чтобы получить ${v}?`, `To what power must ${b} be raised to get ${v}?`), same(`${Array(n).fill(b).join(' × ')} = ${v}`)],
        rule: t('log_a b = c, əgər a^c = b.', 'log_a b = c, если a^c = b.', 'log_a b = c means a^c = b.'),
        example: same('log₂ 8 = 3, 2³ = 8'),
      };
    },
  },
  {
    id: 'm11-deriv', grade: 11, name: t('Törəmə', 'Производная', 'Derivatives'),
    make: (r) => {
      const a = ri(r, 2, 9), n = ri(r, 2, 5), c = a * n;
      return {
        q: same(`(${a}x${'⁰¹²³⁴⁵'[n]})′ = ?`), ans: same(`${c}x${n - 1 === 1 ? '' : '⁰¹²³⁴⁵'[n - 1]}`), wrong: [same(`${a}x${'⁰¹²³⁴⁵'[n - 1] === '¹' ? '' : '⁰¹²³⁴⁵'[n - 1]}`), same(`${c}x${'⁰¹²³⁴⁵'[n]}`), same(`${a + n}x${n - 1 === 1 ? '' : '⁰¹²³⁴⁵'[n - 1]}`)], img: '📈',
        e: same(`(${a}x${'⁰¹²³⁴⁵'[n]})′ = ${a} × ${n} × x${'⁰¹²³⁴⁵'[n - 1] === '¹' ? '' : '⁰¹²³⁴⁵'[n - 1]} = ${c}x${n - 1 === 1 ? '' : '⁰¹²³⁴⁵'[n - 1]}`),
        steps: [t(`Qüvvət göstəricisini (${n}) əmsala vururuq: ${a} × ${n} = ${c}`, `Умножаем коэффициент на показатель (${n}): ${a} × ${n} = ${c}`, `Multiply the coefficient by the power (${n}): ${a} × ${n} = ${c}`), t(`Göstəricini 1 azaldırıq: ${n} − 1 = ${n - 1}`, `Уменьшаем показатель на 1: ${n} − 1 = ${n - 1}`, `Reduce the power by 1: ${n} − 1 = ${n - 1}`)],
        rule: same('(a·xⁿ)′ = a·n·xⁿ⁻¹'),
        example: same('(3x²)′ = 6x'),
      };
    },
  },
];

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(SCHOOL_MATH.map((x) => [x.id, x]));
const gradeAge = (g: number) => Math.min(15, g + 6);
let seq = 0;

/** Mövzu üzrə yeni sual (cavab proqramla hesablanır) */
export function schoolQuestion(topicId: string, r: Rng): Question {
  const tp = TOPIC_BY_ID[topicId];
  const b = tp.make(r);
  const seen = new Set([b.ans.en]);
  const wrong = b.wrong.filter((w) => !seen.has(w.en) && (seen.add(w.en), true)).slice(0, 3);
  const g: AgeGroup = ageGroupOf(gradeAge(tp.grade));
  const d = Math.min(5, 1 + Math.floor((tp.grade - 1) / 2));
  return {
    id: `gen:${tp.id}:${++seq}`, cat: 'math', sub: tp.id, type: 'calc', ages: [g], age: gradeAge(tp.grade), d, img: b.img ?? '🔢',
    q: b.q, o: [b.ans, ...wrong], a: 0, e: b.e, steps: b.steps, rule: b.rule, example: b.example, grade: tp.grade,
    tags: ['math', 'school', `grade${tp.grade}`], obj: 'numeracy', time: 20 + tp.grade * 5, pts: d * 10, status: 'approved', check: 'computed', src: 'computed', gen: true,
  };
}

/** Sinfə görə mövzular */
export const topicsForGrade = (g: number) => SCHOOL_MATH.filter((x) => x.grade === g);

/** Oxşar yeni sual: eyni generator mövzusu */
export const similarSchool = (q: Question, r: Rng): Question | null => (TOPIC_BY_ID[q.sub] ? schoolQuestion(q.sub, r) : null);

export const shuffleTopics = (r: Rng, ids: string[]) => shuffle(r, ids);
