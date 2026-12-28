# Database Schema (Conceptual)

MongoDB/Mongoose is the selected persistence layer. This is a logical model; exact collection boundaries may be adjusted during implementation to avoid duplication.

## 1. Core Collections

### users
- `_id`
- `displayName`
- `email` (unique, normalized)
- `passwordHash`
- `roleId`
- `isActive`
- `lastLoginAt`
- timestamps

### roles
- `_id`
- `name` (for example: admin, editor, reviewer)
- `permissions[]`
- timestamps

### sources
- `_id`
- `title`, `author`, `compiler`
- `publisher`, `edition`, `publicationYear`
- `volume`, `page`, `book`, `chapter`, `itemNumber`
- `url`, `identifier`, `license`
- `accessedAt`, `notes`

### content metadata
Reusable fields for editorial content:
- `title`
- `slug`
- `contentType`
- `status`: draft, under_review, approved, published, archived
- `body` or structured content blocks
- `sourceIds[]`
- `createdBy`, `updatedBy`, `reviewedBy`, `approvedBy`
- `publishedAt`
- `revision`
- timestamps

A shared content model may be used for editorially managed articles and historical entries. Canonical Qur'an and Hadith records should retain domain-specific schemas.

## 2. Qur'an
### surahs
- `number` (1–114, unique)
- `nameArabic`
- `nameTransliteration`
- `slug` (unique)
- `revelationType`
- `ayahCount`
- `textProvider`
- `textEdition`
- `licenseMetadata`

### ayahs
- `surahNumber`
- `ayahNumber`
- `globalNumber` where supplied by the trusted source
- `uthmaniText`
- `textProvider`
- `textEdition`
- `tafsirReferences[]`
- unique compound index on `surahNumber + ayahNumber`

Do not mix Tafsir commentary into `uthmaniText`.

## 3. Hadith
### hadiths
- `identifier`
- `arabicText`
- `narrator`
- `narrationType`: qudsi, prophetic
- `sourceId`
- `book`
- `chapter`
- `hadithNumber`
- `takhrij`
- `explanationReferences[]`
- `status`
- timestamps

### hadith_gradings
- `hadithId`
- `grade`: sahih, hasan, daif, mawdu, other
- `scholarOrAuthority`
- `referenceSourceId`
- `reasoningOrNote`
- `dateOrEdition`
- timestamps

One narration may have multiple grading records. Narration type and grading are independent dimensions.

## 4. Other Domain Collections
- `allah_names`: Arabic name, transliteration, meaning, evidence, explanation, source references, scholarly notes.
- `seerah_events`: title, slug, period, date range/text, chronology confidence, summary, people references, source references.
- `prophets`: identity fields, biography blocks, source references.
- `stories`: subject references, structured narrative, evidence, source references.
- `people`: shared person profile; categories/roles can represent Companion, female Companion, Mother of the Believers, Ahl al-Bayt, or Tabi'i.
- `categories`: navigation and content taxonomy.

Prefer a shared `people` model with typed relationships over duplicating nearly identical collections. Separate collections can be introduced if access patterns or domain requirements justify them.

## 5. User Feature Collections (future / optional)
- `tasbeeh_sessions`: session owner or anonymous session key, dhikr identifier, count, duration, interaction mode, timestamps. Do not store raw audio/video.
- `favorites`: user/session reference, content type, content ID.
- `reading_progress`: user/session reference, Surah/Ayah or content reference, updatedAt.

Public reading must work without these collections or a registered account.

## 6. Editorial Governance
### content_revisions
- `contentId`
- `revisionNumber`
- `snapshot`
- `changedBy`
- `changeSummary`
- `createdAt`

### audit_logs
- `actorId`
- `action`
- `resourceType`
- `resourceId`
- `before`
- `after`
- `ipMetadata` only where justified by security policy
- `createdAt`

## 7. Indexing
- Unique: user email, role name, Surah number, Surah slug, Surah/Ayah compound key.
- Query: content status/type/slug, Hadith source and number, event slug/period, person slug/category.
- Add text indexes only after validating Arabic search behavior and normalization requirements.
- Avoid unbounded array growth and oversized documents.

## 8. Data Integrity
- Validate references before publishing.
- Use transactions where a multi-document editorial action must be atomic and deployment supports them.
- Keep source records immutable or versioned where practical.
- Never silently overwrite canonical text during an import.
