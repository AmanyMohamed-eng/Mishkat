# Admin Workflow and Editorial Governance

## 1. Roles
### Administrator
- Manage admin accounts and roles.
- Configure permissions and platform settings.
- View audit logs.
- Perform all content operations where authorized.

### Editor
- Create and edit drafts.
- Attach and maintain source records.
- Submit content for review.
- Address reviewer feedback.

### Reviewer
- Review content accuracy, completeness, and source quality.
- Approve or return content with documented feedback.
- Cannot publish unless separately granted permission.

Roles must be enforced by backend permissions, not by frontend visibility.

## 2. Content Lifecycle
`Draft → Under Review → Approved → Published`

A reviewer may return an item to Draft or an explicit revision state with feedback. Published content may be archived or corrected through a versioned process.

## 3. Required Checks Before Review
- Required fields are complete.
- Sources are identifiable and attached.
- Qur'anic text is from an approved provider.
- Hadith type and grading are separate.
- Grading has an attribution.
- Commentary is separated from primary text.
- Images/audio have usage rights and attribution.
- Arabic spelling, typography, and references are checked.

## 4. Review Decision
Reviewer actions:
- Approve: content meets the editorial checklist.
- Return: provide actionable correction notes.
- Reject: use only when content is unsuitable or cannot be responsibly sourced.

## 5. Publishing
Only users with `content:publish` may publish. The system records:
- Publisher identity.
- Publication timestamp.
- Approved revision number.
- Content version.
- Source references at publication time.

## 6. Audit and Revision History
Record create, update, submit, approve, return, publish, archive, role changes, and sensitive access events. Do not store passwords, tokens, or raw secrets in logs.

## 7. Emergency Correction
For a material religious-text or attribution error:
1. Restrict or unpublish the affected item if needed.
2. Preserve the prior revision.
3. Record the issue and correction rationale.
4. Have a reviewer validate the correction.
5. Republish with updated references.
6. Maintain a correction record where appropriate.
