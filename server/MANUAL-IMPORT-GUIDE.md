# Mishkat — Manual MongoDB Atlas Import

All generated JSON files use MongoDB Extended JSON ObjectId values. Import each array as a JSON file from Atlas Data Explorer.

## Generate the import files

From the repository root:

```powershell
cd server
npm run prepare:manual-imports
```

The files are generated in `server/imports/`.

## Import order

Import parent/reference collections before the collections that refer to them:

| Order | File | Atlas collection | Records |
|---|---|---|---:|
| 1 | `azkars.json` | `azkars` | 291 |
| 2 | `dua-categories.json` | `duacategories` | 8 |
| 3 | `duas.json` | `duas` | 44 |
| 4 | `seerah-periods.json` | `seerahperiods` | 9 |
| 5 | `seerah-events.json` | `seerahevents` | 91 |
| 6 | `companion-categories.json` | `companioncategories` | 11 |
| 7 | `companions.json` | `companions` | 41 |
| 8 | `library.json` | `libraries` | 43 |

In Atlas: Database → Browse Collections → database `mishkat` → collection → Add Data → Import File → choose JSON.

## Important

- These are one-time imports. Import only into empty collections or after confirming there are no matching documents. Do not re-import the same files over existing records.
- The generator assigns deterministic ObjectIds so category/period/companion references match across the files.
- Companion cross-links whose target character is absent from the supplied source files are omitted rather than stored as broken references.
- Content keeps its editorial status. Draft and under-review content is not returned by public endpoints until it is reviewed and published.
- Hadiths are intentionally separate because the existing book/category collections already have Atlas-generated IDs. Use the dedicated hadith conversion process after exporting those collections from Atlas.
- The 15-minute browser reminder requires notification permission and the Mishkat tab to remain open. Browser notifications cannot be guaranteed while the site is closed without a configured push-notification service.


## Companion events

Run `npm run prepare:companion-events` from `server`. This creates `server/imports/companion-events.json` with companion references matching the deterministic IDs used by the companions import file. Import it into `companionevents` only after the `companions` collection has been imported. All event records are `under_review` until their historical wording and source references are reviewed.

## Hadiths

Follow `server/HADITH-IMPORT-GUIDE.md`. Hadith import needs exports of the existing Atlas `hadithbooks` and `hadithcategories` collections so each narration/category can reference their actual ObjectIds. The converter writes to `server/imports/hadiths.json` and will stop rather than create broken references.
