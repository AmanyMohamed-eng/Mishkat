# Mishkat Admin API

All admin endpoints require a valid access token in the `Authorization: Bearer <token>` header and an active user whose role is `admin`.

## Common conventions

- Collection listing: `GET <resource>/admin?page=1&limit=20&status=draft&search=...`
- Read one record: `GET <resource>/admin/:id`
- Create: `POST <resource>/admin`
- Update: `PATCH <resource>/admin/:id`
- Delete: `DELETE <resource>/admin/:id`
- New records are created as `draft`; clients cannot set status during creation.
- Status changes use the shared workflow through `PATCH /api/v1/admin/:model/:id/status`.
- List responses use `items`, `total`, `page`, `limit`, and `totalPages`.
- Invalid payloads return 400, missing records return 404, and duplicate values or invalid status transitions return 409.

## Resource base paths

| Resource | Base path |
|---|---|
| Azkar | `/api/v1/azkar` |
| Duas and categories | `/api/v1/duas` |
| Hadith, categories, and books | `/api/v1/hadith` |
| Seerah periods and events | `/api/v1/seerah` |
| Companions, categories, and events | `/api/v1/companions` |
| Library | `/api/v1/prophets`, `/api/v1/tabiun`, `/api/v1/places`, `/api/v1/sunnah` |
| Asma Allah al-Husna | `/api/v1/asma` |
| Tafsir | `/api/v1/quran/admin/tafsir` |

## Library sections

Each Library base path supports the common CRUD suffixes under `/admin`. The server fixes the record type from the selected base path; clients cannot move a record between sections by submitting a different type.

## Shared status workflow

- `draft` → `under_review` or `archived`
- `under_review` → `draft`, `approved`, or `archived`
- `approved` → `under_review`, `published`, or `archived`
- `published` → `archived`
- `archived` → `draft`

Public endpoints return published content only. Publishing is never performed automatically by CRUD or seed operations.
