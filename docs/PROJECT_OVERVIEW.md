# Mishkat | مِشكاة
**نورٌ من الوحي، وأثرٌ في الحياة**

## 1. Project Summary
Mishkat is an Arabic-first Islamic knowledge and heritage platform. It organizes curated, referenced Islamic content in an accessible experience covering the Qur'an, Hadith, Seerah, Prophetic stories, biographies, and guided remembrance.

The platform is public: visitors can browse and read without creating an account. Administrative access is restricted to authorized content editors and administrators.

## 2. Vision and Objectives
- Make reliable Islamic knowledge easier to discover and study.
- Present primary texts separately from explanations and editorial commentary.
- Attach traceable sources and grading attributions to content.
- Support Arabic reading with a complete right-to-left interface.
- Provide a maintainable editorial workflow for reviewing and publishing content.
- Build an extensible foundation for reading progress, favorites, audio, and interactive Tasbeeh.

## 3. Target Audiences
- General readers seeking accessible Islamic knowledge.
- Learners studying Qur'an, Hadith, Seerah, and Islamic history.
- Researchers and students who need source references.
- Content editors and reviewers maintaining the platform.

## 4. Scope
### Initial product scope
- Public homepage and global search.
- Qur'an index and reading experience.
- Hadith browsing, filtering, search, and detail pages.
- Names of Allah.
- Seerah timeline and event pages.
- Prophets' stories.
- Companions, female companions, Mothers of the Believers, Ahl al-Bayt, and Tabi'een.
- Smart Tasbeeh experience with manual and voice interaction, followed by optional gesture controls.
- Admin authentication and content-management workflow.

### Not in the initial release
- Public user accounts and social networking.
- Unreviewed user-generated religious content.
- Claims of automated religious verification.
- Native mobile applications.

## 5. Technology
- Frontend: Angular, Standalone Components, TypeScript, SCSS, Reactive Forms, Lazy Loading.
- Backend: Node.js, Express.
- Database: MongoDB with Mongoose.
- Admin authentication: JWT with secure password hashing and role-based authorization.
- API style: REST.
- UI: Arabic-only, RTL, dual light/dark theme.

## 6. Product Principles
1. Source transparency: every religious claim should be traceable.
2. Editorial accountability: content moves through review before publication.
3. Text integrity: Qur'anic and Hadith texts must not be casually altered.
4. Accessibility: readable typography, keyboard support, contrast, and responsive layouts.
5. Privacy: collect only data needed for explicit product features.
6. Progressive delivery: implement and validate one module at a time.

## 7. Success Measures
- Percentage of published content with complete source metadata.
- Search success and content discovery.
- Page performance and accessibility.
- Editorial review turnaround time.
- Error rate in content rendering and API responses.
- User completion and reliability metrics for reading and Tasbeeh features.

## 8. Assumptions and Dependencies
- Content is curated and reviewed before publication.
- Qur'anic text and audio are obtained from trusted, appropriately licensed providers.
- Hadith grading is attributed to a named scholar, editor, or recognized reference rather than presented as an unattributed absolute.
- Exact framework and runtime versions are confirmed during project setup.
