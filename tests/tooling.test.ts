import { describe, expect, it } from 'vitest';
// @ts-ignore — JS modulu
import { csvRowToLine, parseCsv, parseLine, validate } from '../scripts/questions.mjs';

const good = 'zzz01|b|2|🐱|Pişik nə deyir? ~ Что говорит кошка? ~ What does a cat say?|Miyav~Мяу~Meow;Hav~Гав~Woof;Mö~Му~Moo|Pişik miyovlayır. ~ Кошка мяукает. ~ Cats meow.';

describe('sual alətləri', () => {
  it('düzgün sətri bütün sahələrlə oxuyur', () => {
    const q = parseLine(good, 'general', 't', 'approved');
    expect(q).toMatchObject({ id: 'zzz01', ages: ['b'], d: 2, a: 0, status: 'approved', type: 'mc', time: 25 });
    expect(q.age).toBeGreaterThanOrEqual(7);
    expect(q.age).toBeLessThanOrEqual(9);
    expect(validate([q]).errors).toEqual([]);
  });
  it('əlavə sahələri (ipucu, mənbə) oxuyur', () => {
    const q = parseLine(good + '|hint=Səsə qulaq as ~ Послушай ~ Listen|src=test', 'general', 't', 'approved');
    expect(q.hint.en).toBe('Listen');
    expect(q.src).toBe('test');
  });
  it('təkrar sualı, təkrar variantı və tərcümə xətasını tapır', () => {
    const a = parseLine(good, 'general', 't', 'approved');
    const b = { ...a, id: 'zzz02' };
    expect(validate([a, b]).errors.join()).toContain('eyni sualdır');
    const dup = parseLine(good.replace('Hav~Гав~Woof', 'Miyav~Мяу~Meow'), 'general', 't', 'approved');
    expect(validate([dup]).errors.join()).toContain('təkrarlanır');
    const noRu = parseLine(good.replace('Что говорит кошка?', 'What does a cat say?'), 'general', 't', 'approved');
    expect(validate([noRu]).errors.join()).toContain('rus');
  });
  it('yaş qrupu ilə çətinlik uyğunsuzluğunu tapır', () => {
    const q = parseLine(good.replace('|b|2|', '|a|5|'), 'general', 't', 'approved');
    expect(validate([q]).errors.join()).toContain('uyğun deyil');
  });
  it('struktur xətasında istisna atır', () => {
    expect(() => parseLine('abc|b|2|x', 'general', 't', 'approved')).toThrow();
    expect(() => parseLine(good.replace('|b|2|', '|x|2|'), 'general', 't', 'approved')).toThrow();
  });
  it('CSV → qaralama sətri → sual', () => {
    const csv = 'id,cat,ages,d,img,q_az,q_ru,q_en,a_az,a_ru,a_en,w1_az,w1_ru,w1_en,e_az,e_ru,e_en\n' +
      'zzz09,general,c,3,🌍,"Ən böyük okean, hansıdır?",Какой океан самый большой?,Which ocean is the largest?,Sakit,Тихий,Pacific,Atlantik,Атлантический,Atlantic,Sakit okean ən böyükdür.,Тихий океан самый большой.,The Pacific is the largest.\n';
    const rows = parseCsv(csv);
    expect(rows[0].q_az).toBe('Ən böyük okean, hansıdır?');
    const q = parseLine(csvRowToLine(rows[0]), 'general', 't', 'approved');
    expect(q.status).toBe('draft');
    expect(q.o[0].en).toBe('Pacific');
    expect(validate([q]).errors).toEqual([]);
  });
});
