# Mishkat Sitemap

## Public routes

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/search` | Global search |
| `/quran` | Surah index |
| `/quran/:surahSlug` | Surah reader |
| `/quran/:surahSlug/:ayahNumber` | Reader focused on an Ayah |
| `/quran/search` | Qur'an text search |
| `/quran/reciters` | Reciters and available audio |
| `/hadith` | Hadith landing and browse |
| `/hadith/qudsi` | Qudsi narrations |
| `/hadith/sahih` | Narrations filtered by Sahih grading |
| `/hadith/hasan` | Narrations filtered by Hasan grading |
| `/hadith/daif` | Narrations filtered by Da'if grading |
| `/hadith/mawdu` | Narrations filtered by Mawdu' grading |
| `/hadith/:id` | Hadith detail |
| `/hadith/search` | Hadith search |
| `/hadith/sources` | Hadith source catalog |
| `/names-of-allah` | Names index |
| `/names-of-allah/:slug` | Name detail |
| `/seerah` | Seerah landing |
| `/seerah/timeline` | Chronological timeline |
| `/seerah/:eventSlug` | Event detail |
| `/seerah/periods/:periodSlug` | Historical period |
| `/seerah/characters` | Seerah-related people |
| `/seerah/sources` | Seerah references |
| `/prophets` | Prophets index |
| `/prophets/:slug` | Prophet profile and story |
| `/companions` | Companions index |
| `/companions/:slug` | Companion profile |
| `/female-companions` | Female companions index |
| `/female-companions/:slug` | Female companion profile |
| `/mothers-of-believers` | Mothers of the Believers index |
| `/mothers-of-believers/:slug` | Profile |
| `/ahl-al-bayt` | Ahl al-Bayt index |
| `/ahl-al-bayt/:slug` | Profile |
| `/tabieen` | Tabi'een index |
| `/tabieen/:slug` | Profile |
| `/tasbeeh` | Tasbeeh introduction and dhikr selection |
| `/tasbeeh/session` | Active Tasbeeh session |
| `/tasbeeh/guide` | Voice, gesture, and privacy guide |

## Admin routes
- `/admin/login`
- `/admin`
- `/admin/content`
- `/admin/content/new`
- `/admin/content/:id/edit`
- `/admin/review`
- `/admin/sources`
- `/admin/users` (restricted to administrators)
- `/admin/audit-log` (restricted to administrators)

## Navigation model
- Global top navigation for primary public sections.
- Contextual side navigation inside large sections such as Qur'an, Hadith, and Seerah.
- On mobile, the main navigation becomes a menu and section sidebars become drawers.
- Admin uses a separate protected layout and navigation tree.

## Routing requirements
- Lazy-load feature routes.
- Use route-level titles and meaningful page metadata.
- Add a not-found route and a safe error route.
- Do not expose admin routes as a security boundary by hiding links alone; enforce authorization on the server.
