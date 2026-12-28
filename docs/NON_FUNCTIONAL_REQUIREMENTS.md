# Non-Functional Requirements

## 1. Performance
- Use Angular lazy loading for feature areas.
- Minimize initial JavaScript and defer non-critical media.
- Optimize images and serve responsive formats.
- Paginate or cursor-load large content collections.
- Cache stable public reference data where safe.
- Establish performance budgets and measure Core Web Vitals before release.

## 2. Security
- Hash passwords with Argon2id or bcrypt using a suitable work factor.
- Keep JWT secrets and database credentials in environment variables or a secrets manager.
- Use short-lived access tokens and a considered refresh-token strategy.
- Enforce authorization on every protected API; frontend guards are not security controls.
- Validate and sanitize inputs; use Mongoose safely and avoid unsafe query construction.
- Apply rate limiting, secure headers, CORS allowlists, and request-size limits.
- Protect admin login against brute-force attempts.
- Avoid exposing stack traces or sensitive operational details to clients.
- Keep dependencies patched and review security advisories.

## 3. Privacy
- Public reading must not require account creation.
- Do not collect raw microphone or camera streams on the backend.
- Explain browser permissions before requesting them.
- Store only necessary Tasbeeh session summaries.
- Define retention and deletion rules before collecting personal data.

## 4. Reliability and Data Integrity
- Use schema validation and database indexes.
- Preserve canonical religious text and source attribution.
- Record editorial changes and publication state transitions.
- Back up the database and test restoration.
- Use consistent API error formats and structured server logs.

## 5. Accessibility and Compatibility
- Support current stable desktop and mobile browsers.
- Provide a usable manual Tasbeeh mode if speech or camera APIs are unsupported.
- Maintain RTL correctness and keyboard accessibility.
- Respect reduced-motion settings and avoid autoplay.

## 6. Maintainability
- Keep features modular and loosely coupled.
- Separate UI components, API services, domain models, and editorial rules.
- Use TypeScript strictness where feasible.
- Add automated tests for critical content and permission workflows.
- Document environment variables, setup, migrations/seeding, and deployment.

## 7. Scalability
- Index frequently queried fields such as slug, status, content type, and source identifiers.
- Use pagination and bounded queries.
- Separate large audio/media assets from application servers.
- Consider a search service only when MongoDB text/index capabilities no longer meet measured needs.
