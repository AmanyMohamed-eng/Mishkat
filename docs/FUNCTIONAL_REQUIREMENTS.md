# Functional Requirements

## 1. Public Experience
- FR-001: Visitors can browse public content without registering.
- FR-002: The interface supports Arabic and RTL throughout the initial release.
- FR-003: Visitors can switch between light and dark themes.
- FR-004: The homepage provides access to all major knowledge sections.
- FR-005: Global search can search supported content types and show categorized results.
- FR-006: Public pages expose loading, empty, and error states.

## 2. Qur'an
- FR-QUR-001: Display an index of all 114 Surahs.
- FR-QUR-002: Display Ayahs using a verified Uthmani text source.
- FR-QUR-003: Support navigation by Surah and Ayah.
- FR-QUR-004: Support search within Qur'anic text where the selected provider permits it.
- FR-QUR-005: Display Tafsir with named source and edition/provider metadata.
- FR-QUR-006: Offer recitation controls for available reciters and recordings.
- FR-QUR-007: Provide copy/share actions without modifying the canonical text.
- FR-QUR-008: Reading progress may be stored locally for anonymous users; account sync is future scope.

## 3. Hadith
- FR-HAD-001: Browse Hadith records and filter by narration type and grading independently.
- FR-HAD-002: Represent narration type separately from grading. Qudsi is a type; Sahih, Hasan, Da'if, and Mawdu' are grading values.
- FR-HAD-003: Display the Arabic text, narrator, source, book/chapter, hadith number, grading attribution, takhrij, explanation, and references when available.
- FR-HAD-004: Attribute each grading to a named scholar or source.
- FR-HAD-005: Support search and source browsing.
- FR-HAD-006: Do not infer authenticity solely from the book in which a narration appears.

## 4. Names of Allah
- FR-NAM-001: Display an index of names.
- FR-NAM-002: Each detail page includes meaning, evidence, explanation, and references where available.
- FR-NAM-003: Explain that scholarly approaches to enumerating the names may differ; do not label a disputed list as universally agreed.
- FR-NAM-004: Provide a curated educational video link where approved.

## 5. Seerah
- FR-SEE-001: Display a chronological Seerah timeline.
- FR-SEE-002: Group events into historical periods.
- FR-SEE-003: Event pages include summary, chronology, related people, and sources.
- FR-SEE-004: Where dates or historical details differ, present the disagreement and its sources.

## 6. Prophets and Biographies
- FR-PRO-001: Provide an index and detail page for each included Prophet.
- FR-PRO-002: Link relevant Qur'anic evidence and authenticated Hadith where available.
- FR-PRO-003: Clearly distinguish established evidence from historical reports and Isra'iliyyat.
- FR-PER-001: Support profiles for Companions, female Companions, Mothers of the Believers, Ahl al-Bayt, and Tabi'een.
- FR-PER-002: Use a consistent biography structure: identity, lineage, overview, life, notable events, contributions, and references.

## 7. Smart Tasbeeh
- FR-TAS-001: Let users select a dhikr phrase and start a session.
- FR-TAS-002: Provide a manual counter as the reliable fallback.
- FR-TAS-003: Add Arabic speech recognition using `ar-EG` where browser support exists.
- FR-TAS-004: Normalize recognized phrases and count only final recognition results matching the selected phrase.
- FR-TAS-005: Apply a cooldown/debounce strategy to reduce duplicate counts.
- FR-TAS-006: Explain that speech recognition cannot prove the speaker is the user and may miscount ambient audio.
- FR-TAS-007: Store session summaries only; do not upload raw microphone audio.
- FR-TAS-008: Add MediaPipe gesture controls in a later increment: open palm to activate, closed fist to pause, thumbs-up to resume.
- FR-TAS-009: Gestures control session state, not every individual count.
- FR-TAS-010: Explain microphone/camera permissions and provide manual fallback.

## 8. Administration
- FR-ADM-001: Admin users authenticate using secure credentials.
- FR-ADM-002: Admin APIs enforce role-based authorization.
- FR-ADM-003: Editors can create and edit draft content.
- FR-ADM-004: Content follows Draft → Under Review → Approved → Published.
- FR-ADM-005: Reviewers can approve or return content with feedback.
- FR-ADM-006: Published content retains source metadata and revision history.
- FR-ADM-007: Administrators can manage roles and review audit logs.
- FR-ADM-008: Destructive operations require confirmation and are auditable.
