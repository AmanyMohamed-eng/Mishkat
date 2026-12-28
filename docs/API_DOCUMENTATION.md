# REST API Documentation (Initial Contract)

Base path: `/api/v1`

This is the planned API contract. Endpoint names and payloads should be finalized alongside implementation and tests.

## 1. Conventions
- JSON request and response bodies.
- UTF-8 encoding.
- Public GET endpoints do not require authentication.
- Admin endpoints require a valid access token and permission.
- Use pagination for collections: `page`, `limit` or cursor parameters.
- Validate all query parameters and request bodies.

### Standard error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "details": []
  }
}
```

### Standard success
```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

## 2. Public Content

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/home` | Homepage curated sections |
| GET | `/search?q=` | Global search |
| GET | `/quran/surahs` | List 114 Surahs |
| GET | `/quran/surahs/:slug` | Surah metadata and Ayahs |
| GET | `/quran/surahs/:slug/ayahs/:number` | Specific Ayah |
| GET | `/quran/search?q=` | Search Qur'anic text |
| GET | `/quran/tafsir?surah=&ayah=` | Tafsir references |
| GET | `/quran/reciters` | Available reciters |
| GET | `/hadith` | Browse and filter Hadith |
| GET | `/hadith/:id` | Hadith detail and gradings |
| GET | `/hadith/sources` | Source catalog |
| GET | `/names-of-allah` | Names index |
| GET | `/names-of-allah/:slug` | Name detail |
| GET | `/seerah/events` | Timeline/event list |
| GET | `/seerah/events/:slug` | Event detail |
| GET | `/prophets` | Prophets index |
| GET | `/prophets/:slug` | Prophet detail |
| GET | `/people` | People index with category filters |
| GET | `/people/:slug` | Person detail |
| GET | `/tasbeeh/dhikr` | Approved dhikr phrases |

## 3. Admin Authentication

| Method | Endpoint | Permission |
|---|---|---|
| POST | `/admin/auth/login` | Public login |
| POST | `/admin/auth/refresh` | Valid refresh credential |
| POST | `/admin/auth/logout` | Authenticated admin |
| GET | `/admin/auth/me` | Authenticated admin |

Login body:
```json
{
  "email": "editor@example.com",
  "password": "provided-at-runtime"
}
```
Never commit real credentials or example secrets.

## 4. Admin Content Management

| Method | Endpoint | Permission |
|---|---|---|
| GET | `/admin/content` | `content:read` |
| POST | `/admin/content` | `content:create` |
| GET | `/admin/content/:id` | `content:read` |
| PATCH | `/admin/content/:id` | `content:update` |
| POST | `/admin/content/:id/submit-review` | `content:submit` |
| POST | `/admin/content/:id/approve` | `content:approve` |
| POST | `/admin/content/:id/publish` | `content:publish` |
| POST | `/admin/content/:id/return` | `content:return` |
| GET | `/admin/audit-logs` | `audit:read` |

## 5. Query and Pagination
- Set a conservative default page size and a maximum limit.
- Return `total`, `page`, `limit`, and `hasNextPage` where offset pagination is used.
- Prefer cursor pagination for large or frequently changing datasets.
- Whitelist sortable fields; never pass arbitrary client sort expressions directly to MongoDB.

## 6. Security Requirements
- Rate-limit authentication and expensive search endpoints.
- Apply authentication and permission middleware to admin routes.
- Validate IDs and slugs before database access.
- Avoid leaking whether an admin email exists during login.
- Return generic server errors to clients and log detailed errors securely.
- Restrict CORS to known frontend origins in production.
