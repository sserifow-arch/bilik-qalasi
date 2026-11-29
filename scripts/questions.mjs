// Brainy Kids — sual bazası alətləri
//
//   node scripts/questions.mjs build            təsdiqlənmiş sualları yoxlayır və src/data/questions/*.json yaradır
//   node scripts/questions.mjs check            həm təsdiqlənmiş, həm qaralama sualları yoxlayır (hesabat)
//   node scripts/questions.mjs import <f.csv>   CSV faylını content/drafts/ qovluğuna qaralama kimi əlavə edir
//   node scripts/questions.mjs approve <id...>  qaralamadakı sualları yoxlayıb content/questions/ bazasına köçürür
//
// İş axını: (süni intellekt və ya insan tərəfindən yazılmış) qaralama → yoxlama → baxış → təsdiq → yayım.
// Tətbiqə yalnız content/questions/ qovluğundakı (status=approved) suallar düşür.
//
// Sətir formatı:
//   ID|yaş qrupları|çətinlik 1-5|şəkil|sual az ~ ru ~ en|variantlar|izah az ~ ru ~ en[|açar=dəyər ...]
// Variantlar «;» ilə ayrılır, birinci variant düzgündür. Variant «az~ru~en» və ya hər dildə eyni ola bilər.
// Əlavə sahələr: hint=az ~ ru ~ en | sub=… | type=mc|tf|image|calc|sequence|word | tags=a,b | obj=… | age=7 | time=30 | status=… | src=…
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const APPROVED = join(root, 'content/questions');
const DRAFTS = join(root, 'content/drafts');
const OUT = join(root, 'src/data/questions');
const IMG_DIR = join(root, 'public/img');

export const CATS = ['general', 'azerbaijan', 'world', 'math', 'logic', 'colors', 'time', 'language', 'it'];
const RANGE = { a: [4, 6], b: [7, 9], c: [10, 12], d: [13, 15] };
/** Yaş qrupuna icazə verilən çətinlik aralığı (src/lib/types.ts ilə eyni) */
const BAND = { a: [1, 3], b: [1, 4], c: [2, 5], d: [2, 5] };
const OBJ = { world: 'geography', general: 'knowledge', azerbaijan: 'culture', math: 'numeracy', logic: 'reasoning', colors: 'visual', time: 'time', language: 'language' };
const SUB = {
  anm: 'animals', brd: 'birds', plt: 'plants', nat: 'nature', bdy: 'body', spc: 'space', pln: 'planets', sci: 'science', geo: 'geography', cty: 'countries', his: 'history', tec: 'technology',
  frt: 'fruits_vegetables', obj: 'everyday_objects', phy: 'physics', bio: 'biology', chm: 'chemistry', fin: 'financial_literacy', ai: 'artificial_intelligence', cs: 'computer_science',
  wld: 'landmarks', flg: 'flag', grb: 'coat_of_arms', him: 'anthem', bak: 'baku', cit: 'cities', reg: 'regions', hol: 'holidays', mon: 'monuments', foo: 'cuisine', cul: 'culture', krb: 'karabakh', csp: 'caspian', nbr: 'neighbours', per: 'people', sym: 'symbols',
  mth: 'word_problems', lgc: 'reasoning', cmp: 'comparison', col: 'colours', shp: 'shapes', tim: 'calendar', lng: 'vocabulary', eng: 'english',
};
const TYPES = ['mc', 'tf', 'image', 'calc', 'sequence', 'word'];
const STATUSES = ['draft', 'review', 'approved'];

const tri = (s, where) => {
  const p = s.split('~').map((x) => x.trim());
  if (p.length === 1) return { az: p[0], ru: p[0], en: p[0] };
  if (p.length !== 3 || p.some((x) => !x)) throw new Error(`${where}: 3 dil lazımdır → «${s}»`);
  return { az: p[0], ru: p[1], en: p[2] };
};
/** addımlar: «az1 // az2 ~ ru1 // ru2 ~ en1 // en2» — hər dildə eyni sayda addım */
const steps3 = (s, where) => {
  const t = tri(s, where);
  const [a, r, e] = ['az', 'ru', 'en'].map((l) => t[l].split('//').map((x) => x.trim()));
  if (a.length !== r.length || a.length !== e.length) throw new Error(`${where}: addımların sayı dillərdə fərqlidir`);
  return a.map((_, i) => ({ az: a[i], ru: r[i], en: e[i] }));
};
const isPicture = (s) => !/[\p{L}\d]/u.test(s);
const norm = (s) => s.toLowerCase().normalize('NFC').replace(/[«»"'.,!?;:()\-–—\s]/g, '');

/** Bir sətri sual obyektinə çevirir (struktur xətalarında istisna atır) */
export function parseLine(line, cat, where, defaultStatus) {
  const parts = line.split('|').map((x) => x.trim());
  if (parts.length < 7) throw new Error(`${where}: ən azı 7 sahə lazımdır, ${parts.length} var`);
  const [id, ages, d, img, q, opts, e, ...extra] = parts;
  const ex = {};
  for (const kv of extra) {
    const i = kv.indexOf('=');
    if (i < 1) throw new Error(`${where}: əlavə sahə «açar=dəyər» olmalıdır → «${kv}»`);
    ex[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
  }
  if (!/^[a-z]{2,3}\d{2,3}$/.test(id)) throw new Error(`${where}: id formatı səhvdir (${id})`);
  if (!/^[abcd]+$/.test(ages)) throw new Error(`${where}: yaş qrupu səhvdir (${ages})`);
  const diff = Number(d);
  if (!(diff >= 1 && diff <= 5)) throw new Error(`${where}: çətinlik 1–5 olmalıdır`);
  const o = opts.split(';').map((x) => tri(x, where));
  const groups = ages.split('');
  const prefix = id.replace(/\d+$/, '');
  const type = ex.type ?? (o.length === 2 && ['Bəli', 'Doğrudur'].includes(o[0].az) ? 'tf' : o.every((x) => isPicture(x.en)) ? 'image' : cat === 'math' ? 'calc' : cat === 'language' ? 'word' : 'mc');
  const first = RANGE[groups[0]][0];
  return {
    id,
    cat,
    sub: ex.sub ?? SUB[prefix] ?? cat,
    type,
    ages: groups,
    age: ex.age ? Number(ex.age) : Math.min(RANGE[groups[0]][1], first + Math.floor((diff - 1) / 2)),
    d: diff,
    img,
    q: tri(q, where),
    o,
    a: 0,
    e: tri(e, where),
    ...(ex.hint ? { hint: tri(ex.hint, where) } : {}),
    ...(ex.steps ? { steps: steps3(ex.steps, where) } : {}),
    ...(ex.rule ? { rule: tri(ex.rule, where) } : {}),
    ...(ex.example ? { example: tri(ex.example, where) } : {}),
    ...(ex.grade ? { grade: Number(ex.grade) } : {}),
    // yoxlama üsulu: mənbə linki varsa «source», yoxdursa «team» (daxili yoxlama, xarici mənbə yoxdur)
    check: ex.check ?? (ex.src && /^https?:/.test(ex.src) ? 'source' : 'team'),
    tags: [...new Set([cat, ex.sub ?? SUB[prefix] ?? cat, ...(ex.tags ? ex.tags.split(',').map((x) => x.trim()).filter(Boolean) : [])])],
    obj: ex.obj ?? OBJ[cat],
    time: ex.time ? Number(ex.time) : 15 + diff * 5,
    pts: diff * 10,
    status: ex.status ?? defaultStatus,
    ...(ex.src ? { src: ex.src } : {}),
  };
}

const CYR = /[Ѐ-ӿ]/g;
const LAT = /[A-Za-zƏəĞğİıÖöÜüŞşÇç]/g;
const share = (s, re) => {
  const c = (s.match(re) || []).length;
  const l = (s.match(/\p{L}/gu) || []).length;
  return l ? c / l : 0;
};

/** Keyfiyyət yoxlaması: qaytarır { errors, warnings } */
export function validate(list) {
  const errors = [];
  const warnings = [];
  const ids = new Map();
  const texts = new Map();
  for (const q of list) {
    const w = `${q.id}`;
    if (ids.has(q.id)) errors.push(`${w}: təkrar id`);
    ids.set(q.id, true);
    if (!CATS.includes(q.cat)) errors.push(`${w}: naməlum kateqoriya ${q.cat}`);
    if (!TYPES.includes(q.type)) errors.push(`${w}: naməlum növ ${q.type}`);
    if (!STATUSES.includes(q.status)) errors.push(`${w}: naməlum status ${q.status}`);
    if (q.o.length < 2) errors.push(`${w}: ən azı 2 variant lazımdır`);
    if (!(q.a >= 0 && q.a < q.o.length)) errors.push(`${w}: düzgün cavab yoxdur`);
    // yaş və çətinlik uyğunluğu
    for (const g of q.ages) {
      const [lo, hi] = BAND[g];
      if (q.d < lo || q.d > hi) errors.push(`${w}: çətinlik ${q.d} «${g}» yaş qrupuna uyğun deyil (${lo}–${hi})`);
    }
    const [amin] = RANGE[q.ages[0]];
    const amax = RANGE[q.ages[q.ages.length - 1]][1];
    if (q.age < amin || q.age > amax) errors.push(`${w}: tövsiyə olunan yaş ${q.age} yaş qruplarından kənardır`);
    // sinif ↔ yaş qrupu uyğunluğu (sinif g → təxminən g+6 yaş)
    if (q.grade) {
      const ga = Math.min(15, q.grade + 6);
      const gg = ga <= 6 ? 'a' : ga <= 9 ? 'b' : ga <= 12 ? 'c' : 'd';
      if (!(q.grade >= 1 && q.grade <= 11)) errors.push(`${w}: sinif 1–11 olmalıdır`);
      else if (!q.ages.includes(gg)) errors.push(`${w}: ${q.grade}-ci sinif «${gg}» yaş qrupuna düşür, amma suala aid deyil`);
    }
    // şəkil
    if (!q.img) errors.push(`${w}: şəkil yoxdur`);
    else if (/\.(png|jpe?g|webp|svg)$/i.test(q.img) && !existsSync(join(IMG_DIR, q.img))) errors.push(`${w}: şəkil faylı tapılmadı (${q.img})`);
    for (const l of ['az', 'ru', 'en']) {
      if (!q.q[l]?.trim()) errors.push(`${w}: ${l} sual mətni yoxdur`);
      if (!q.e[l]?.trim()) errors.push(`${w}: ${l} izah yoxdur`);
      const opts = q.o.map((x) => x[l]);
      if (opts.some((x) => !x?.trim())) errors.push(`${w}: ${l} boş variant`);
      // birdən çox düzgün cavab riski: eyni və ya demək olar eyni variantlar
      const exact = opts.map((x) => x.trim().replace(/\s+/g, ' '));
      if (new Set(exact).size !== exact.length) errors.push(`${w}: ${l} variantları təkrarlanır`);
      else if (new Set(opts.map(norm)).size !== opts.length) warnings.push(`${w}: ${l} variantları yalnız böyük/kiçik hərf və ya durğu işarəsi ilə fərqlənir`);
      if (q.e[l] && opts.slice(1).some((x) => x.length > 3 && norm(q.e[l]) === norm(x))) warnings.push(`${w}: ${l} izahı səhv varianta bənzəyir`);
    }
    // tərcümə yoxlaması: sütunların dili qarışdırılıbmı
    const ruCyr = share(q.q.ru + q.e.ru, CYR);
    const azCyr = share(q.q.az + q.e.az, CYR);
    const enCyr = share(q.q.en + q.e.en, CYR);
    if (ruCyr < 0.5) errors.push(`${w}: rus mətni rus dilində görünmür`);
    if (azCyr > 0.5) errors.push(`${w}: Azərbaycan mətni kiril əlifbası ilə yazılıb`);
    if (enCyr > 0.5) errors.push(`${w}: ingilis mətni kiril əlifbası ilə yazılıb`);
    if (/[əğı]/.test(q.q.en + q.e.en.replace(/Ə/g, ''))) warnings.push(`${w}: ingilis mətnində Azərbaycan hərfləri var`);
    if (q.q.az === q.q.en && q.q.az.length > 20) errors.push(`${w}: Azərbaycan və ingilis mətnləri eynidir (tərcümə edilməyib)`);
    // təkrar suallar (eyni ingiliscə mətn və eyni düzgün cavab)
    const key = norm(q.q.en) + '|' + norm(q.o[q.a].en);
    if (texts.has(key)) errors.push(`${w}: ${texts.get(key)} ilə eyni sualdır`);
    texts.set(key, q.id);
  }
  return { errors, warnings };
}

export function readDir(dir, defaultStatus) {
  const list = [];
  const parseErrors = [];
  if (!existsSync(dir)) return { list, parseErrors };
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
    const cat = basename(f, '.txt');
    if (!CATS.includes(cat)) {
      parseErrors.push(`${f}: fayl adı kateqoriya olmalıdır (${CATS.join(', ')})`);
      continue;
    }
    readFileSync(join(dir, f), 'utf8')
      .split('\n')
      .forEach((line, i) => {
        line = line.trim();
        if (!line || line.startsWith('#')) return;
        try {
          list.push(parseLine(line, cat, `${f}:${i + 1}`, defaultStatus));
        } catch (err) {
          parseErrors.push(err.message);
        }
      });
  }
  return { list, parseErrors };
}

function report(list) {
  const by = (k) => Object.entries(list.reduce((m, q) => ((m[k(q)] = (m[k(q)] ?? 0) + 1), m), {})).sort();
  console.log(`Suallar: ${list.length}`);
  console.log('Kateqoriya:', by((q) => q.cat).map((x) => x.join('=')).join(', '));
  console.log('Çətinlik:  ', by((q) => q.d).map((x) => x.join('=')).join(', '));
  console.log('Növ:       ', by((q) => q.type).map((x) => x.join('=')).join(', '));
  console.log('Yoxlama:   ', by((q) => q.check).map((x) => x.join('=')).join(', '), ' (source = mənbə linki, team = daxili yoxlama)');
  console.log('İzah:       addımlar=' + list.filter((q) => q.steps).length + ', qayda=' + list.filter((q) => q.rule).length + ', nümunə=' + list.filter((q) => q.example).length + ', ipucu=' + list.filter((q) => q.hint).length);
  console.log('Yaş:       ', ['a', 'b', 'c', 'd'].map((g) => `${RANGE[g].join('–')}=${list.filter((q) => q.ages.includes(g)).length}`).join(', '));
}

function build() {
  const { list, parseErrors } = readDir(APPROVED, 'approved');
  const { errors, warnings } = validate(list);
  const notApproved = list.filter((q) => q.status !== 'approved').map((q) => `${q.id}: status «${q.status}» — təsdiqlənmiş bazada ola bilməz`);
  const all = [...parseErrors, ...errors, ...notApproved];
  if (all.length) {
    console.error('XƏTALAR:\n' + all.join('\n'));
    process.exit(1);
  }
  mkdirSync(OUT, { recursive: true });
  for (const c of CATS) writeFileSync(join(OUT, `${c}.json`), JSON.stringify(list.filter((q) => q.cat === c)) + '\n');
  report(list);
  console.log(`Xəbərdarlıq: ${warnings.length} (ətraflı: node scripts/questions.mjs check)`);
}

function check() {
  const a = readDir(APPROVED, 'approved');
  const d = readDir(DRAFTS, 'draft');
  const ids = new Set(a.list.map((q) => q.id));
  const clash = d.list.filter((q) => ids.has(q.id)).map((q) => `${q.id}: qaralama id-si bazada artıq var`);
  const r = validate([...a.list, ...d.list]);
  const errs = [...a.parseErrors, ...d.parseErrors, ...r.errors, ...clash];
  console.log(`Təsdiqlənmiş: ${a.list.length}, qaralama: ${d.list.length}`);
  report(a.list);
  if (r.warnings.length) console.log('\nXəbərdarlıqlar:\n' + r.warnings.join('\n'));
  if (errs.length) {
    console.error('\nXƏTALAR:\n' + errs.join('\n'));
    process.exit(1);
  }
  console.log('\nXəta yoxdur ✓');
}

/** Sadə CSV oxuyucu (dırnaq içində vergül və yeni sətir dəstəklənir) */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x !== '')) rows.push(row);
      (row = []), (cell = '');
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  const [head, ...data] = rows;
  return data.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

/** CSV sütunları: id,cat,ages,d,img,q_az,q_ru,q_en,a_az,a_ru,a_en,w1_az,w1_ru,w1_en,w2_…,w3_…,e_az,e_ru,e_en[,hint_az,hint_ru,hint_en,sub,src] */
export function csvRowToLine(r) {
  const t3 = (k) => [r[`${k}_az`], r[`${k}_ru`], r[`${k}_en`]].join(' ~ ');
  const o3 = (k) => [r[`${k}_az`], r[`${k}_ru`], r[`${k}_en`]].join('~');
  const opts = ['a', 'w1', 'w2', 'w3'].filter((k) => r[`${k}_az`]).map(o3).join(';');
  const extra = [];
  if (r.hint_az) extra.push('hint=' + t3('hint'));
  if (r.sub) extra.push('sub=' + r.sub);
  if (r.src) extra.push('src=' + r.src);
  extra.push('status=draft');
  return [r.id, r.ages, r.d, r.img, t3('q'), opts, t3('e'), ...extra].join('|');
}

function importCsv(file) {
  const rows = parseCsv(readFileSync(file, 'utf8'));
  mkdirSync(DRAFTS, { recursive: true });
  let n = 0;
  for (const r of rows) {
    if (!CATS.includes(r.cat)) {
      console.error(`${r.id}: kateqoriya səhvdir (${r.cat}) — keçildi`);
      continue;
    }
    appendFileSync(join(DRAFTS, `${r.cat}.txt`), csvRowToLine(r) + '\n');
    n++;
  }
  console.log(`${n} sual qaralamaya əlavə olundu (content/drafts). Yoxlamaq: node scripts/questions.mjs check`);
}

function approve(ids) {
  const d = readDir(DRAFTS, 'draft');
  const pick = d.list.filter((q) => ids.includes(q.id));
  const missing = ids.filter((id) => !pick.some((q) => q.id === id));
  if (missing.length) console.error('Qaralamada tapılmadı: ' + missing.join(', '));
  const a = readDir(APPROVED, 'approved');
  const r = validate([...a.list, ...pick.map((q) => ({ ...q, status: 'approved' }))]);
  const own = r.errors.filter((e) => ids.some((id) => e.startsWith(id + ':')));
  if (own.length) {
    console.error('Təsdiq edilmədi — xətalar:\n' + own.join('\n'));
    process.exit(1);
  }
  for (const f of readdirSync(DRAFTS).filter((f) => f.endsWith('.txt'))) {
    const lines = readFileSync(join(DRAFTS, f), 'utf8').split('\n');
    const keep = [];
    for (const line of lines) {
      const id = line.split('|')[0]?.trim();
      if (ids.includes(id)) appendFileSync(join(APPROVED, f), line.replace(/\|status=(draft|review)/, '') + '\n');
      else keep.push(line);
    }
    writeFileSync(join(DRAFTS, f), keep.join('\n'));
  }
  console.log(`${pick.length} sual təsdiqləndi.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'check') check();
  else if (cmd === 'import') importCsv(args[0]);
  else if (cmd === 'approve') approve(args);
  else build();
}
