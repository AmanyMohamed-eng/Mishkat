# Testing Plan

## 1. Testing Strategy
Testing is incremental. Each feature should include unit tests, integration tests where applicable, and a manual RTL/accessibility review before merging.

## 2. Frontend
- Component rendering and input validation.
- Route navigation and lazy-loaded feature modules.
- Theme switching and persistence.
- RTL layout at mobile, tablet, and desktop breakpoints.
- Search states: loading, results, empty, and failure.
- Keyboard navigation, focus visibility, and accessible names.
- Qur'an reader text integrity and verse navigation.
- Hadith detail rendering with missing/optional metadata.
- Tasbeeh manual counter and unsupported-browser fallback.

## 3. Backend
- Model validation and unique indexes.
- Public endpoint response contracts.
- Pagination boundaries and invalid filters.
- Authentication success/failure.
- Authorization matrix for admin/editor/reviewer.
- Content lifecycle transition rules.
- Rate limiting and input validation.
- Audit-log creation for sensitive actions.

## 4. Content Validation
- Compare imported Qur'anic text against the approved reference dataset.
- Verify Surah/Ayah counts and identifiers.
- Verify Hadith source references and grading attribution.
- Confirm narration type and grade are stored independently.
- Confirm disputed historical claims are attributed.
- Ensure unpublished drafts never appear on public endpoints.

## 5. Smart Tasbeeh
- Manual increment, decrement/reset rules, and session completion.
- Arabic phrase normalization.
- Ignore interim speech recognition results.
- Cooldown behavior and duplicate recognition handling.
- Permission denied, unavailable API, and microphone failure.
- Confirm no raw audio is sent to the server.
- Gesture state transitions tested separately from count events.

## 6. Security
- Unauthenticated access to protected routes is rejected.
- Users cannot elevate their own roles.
- Invalid/expired tokens are rejected.
- Input validation rejects malformed payloads.
- Rate limits are applied to login and search.
- Secrets are absent from source control and logs.

## 7. Release Acceptance
- No critical or high-severity known defects.
- Core public journeys work on supported browsers.
- Admin workflow passes role/permission tests.
- Content provenance is visible for supported religious records.
- Responsive and accessibility checks pass.
- Backup and restore procedure is tested.
