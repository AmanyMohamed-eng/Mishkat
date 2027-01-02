# Hadith import preparation

The hadith source records are in `src/data/hadith.json`. The already-populated Atlas collections `hadithbooks` and `hadithcategories` have Atlas-generated ObjectIds, so those IDs must be exported before preparing importable hadith documents.

1. In Atlas, export all documents from `hadithbooks` to `server/import-reference/hadithbooks.json`.
2. Export all documents from `hadithcategories` to `server/import-reference/hadithcategories.json`.
3. Optionally export existing `narrations` to `server/import-reference/existing-hadiths.json` to skip slugs already imported.
4. Run `npm run prepare:hadith-import` from `server`.
5. Import `server/imports/hadiths.json` into the existing hadith collection.

The converter validates every referenced book/category slug and refuses to emit a partial file when any reference is missing. It keeps incomplete excerpts and unreviewed records as drafts; no record is automatically published.

Do not replace Atlas ObjectIds with generated IDs: hadith documents reference the existing books and categories by ObjectId.
