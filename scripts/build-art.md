# Vizual materiallar (offline, tətbiqin içində)

| Qovluq | Mənbə | Lisenziya |
| --- | --- | --- |
| `public/art/*.webp` | [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) — 3D illüstrasiyalar | MIT (`public/art/LICENSE-fluent-emoji.txt`) |
| `public/flags/*.webp` | [lipis/flag-icons](https://github.com/lipis/flag-icons) — 4:3 bayraqlar | MIT (`public/flags/LICENSE-flag-icons.txt`) |

Yalnız tətbiqdə işlənən emojilərin şəkilləri götürülür (382 illüstrasiya, ~1,3 MB; 31 bayraq, ~44 KB).
Şəkillər 128 px (bayraqlar 160×120) WebP formatına çevrilib. Siyahı: `src/data/art.ts`.

Yeniləmək üçün: hər iki repozitoriyanı `git sparse-checkout` ilə yükləyin, kodda işlənən emojiləri toplayın
(Fluent `metadata.json` faylındakı `glyph` sahəsi ilə uyğunlaşdırılır), PNG/SVG faylları WebP-yə çevirin və `src/data/art.ts` yenidən yaradılır.
Uyğun şəkli olmayan emoji avtomatik olaraq mətn kimi göstərilir.
