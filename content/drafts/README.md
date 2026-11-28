# Qaralama suallar (draft → review → approved)

Bu qovluqdakı suallar **tətbiqə düşmür**. Yeni suallar (insan və ya süni intellekt tərəfindən yazılmış) əvvəl bura əlavə olunur.

1. **Əlavə et** – `content/drafts/<kateqoriya>.txt` faylına sətir yaz və ya CSV idxal et:
   `node scripts/questions.mjs import yeni.csv` (nümunə: `template.csv`).
2. **Yoxla** – `node scripts/questions.mjs check`: təkrar suallar, təkrar variantlar, boş cavab/izah,
   səhv struktur, yaş qrupu ilə çətinlik uyğunsuzluğu, olmayan şəkil faylı, tərcümə xətaları (dil qarışıqlığı).
3. **Bax** – faktları, yaşa uyğunluğu və tərcüməni insan yoxlayır (`status=review`).
4. **Təsdiqlə** – `node scripts/questions.mjs approve <id> <id> …`: yoxlamadan keçən suallar `content/questions/` qovluğuna köçür.
5. **Yayımla** – `npm run build` / CI: yalnız təsdiqlənmiş suallar `src/data/questions/*.json` faylına yazılır.

Kateqoriyalar: general, azerbaijan, math, logic, colors, time, language.
Yaş qrupları: a = 4–6, b = 7–9, c = 10–12, d = 13–15. İcazə verilən çətinlik: a 1–3, b 1–4, c 2–5, d 2–5.
