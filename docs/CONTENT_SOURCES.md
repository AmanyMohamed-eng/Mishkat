# Content Sources and Source Governance

## 1. Policy
This document defines how Mishkat selects and records sources. It is not an endorsement of a specific provider or a substitute for license review. No source should be integrated until its accuracy, coverage, terms of use, and technical stability have been checked.

## 2. Qur'an
Potential source categories:
- Established digital Qur'an text repositories with documented Uthmani text and metadata.
- Recognized Qur'an data providers offering Surah/Ayah identifiers and text variants.
- Licensed recitation providers with clear reciter and recording attribution.
- Published Tafsir works with edition-level metadata and appropriate reproduction permissions.

Before integration, verify:
- Text integrity against a recognized Mushaf edition.
- Whether the provider supplies Uthmani or Imla'i script.
- Stable Surah/Ayah identifiers.
- License and redistribution terms.
- Audio streaming/download permissions.
- Attribution requirements and update policy.

## 3. Hadith
Potential primary collections include:
- Sahih al-Bukhari.
- Sahih Muslim.
- Sunan Abi Dawud.
- Jami' al-Tirmidhi.
- Sunan al-Nasa'i.
- Sunan Ibn Majah.
- Muwatta Malik.
- Musnad Ahmad.

Collection membership is not a substitute for a narration-specific grading decision. Record exact book/chapter/number and grading attribution. Where available, consult recognized printed editions and specialist Hadith scholarship.

## 4. Seerah, History, and Biographies
Use recognized classical works and reputable modern academic or scholarly editions. Record author, title, edition, volume/page, and any relevant differences between reports. Avoid unattributed social-media posts and quote aggregators as primary evidence.

## 5. Source Evaluation Checklist
- Is the author/compiler identifiable?
- Is the edition or digital version identifiable?
- Is the text complete and accurately represented?
- Is the relevant claim directly supported?
- Are disagreements or grading differences represented?
- Are reuse and redistribution permitted?
- Can the source be cited in a stable way?
- Has a qualified reviewer checked the content?

## 6. Source Registry
Maintain a source registry in the database with:
- `title`
- `author`
- `compiler`
- `publisher`
- `edition`
- `publicationYear`
- `volume`
- `page`
- `book`
- `chapter`
- `itemNumber`
- `url`
- `identifier`
- `license`
- `accessedAt`
- `notes`

## 7. Integration Gate
Do not import bulk text into production until:
1. The provider has been reviewed.
2. License terms have been checked.
3. A sample has been compared against a trusted reference.
4. Identifiers and text encoding have been tested.
5. The import process is repeatable and logged.
6. Editorial sign-off has been recorded.
