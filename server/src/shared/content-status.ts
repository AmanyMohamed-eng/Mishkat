export const CONTENT_STATUSES = [
  "draft",
  "under_review",
  "approved",
  "published",
  "archived",
] as const;

export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const CONTENT_STATUS_TRANSITIONS: Record<
  ContentStatus,
  readonly ContentStatus[]
> = {
  draft: ["under_review", "archived"],
  under_review: ["draft", "approved", "archived"],
  approved: ["under_review", "published", "archived"],
  published: ["archived"],
  archived: ["draft"],
};

export const canTransitionContentStatus = (
  current: ContentStatus,
  next: ContentStatus,
): boolean => CONTENT_STATUS_TRANSITIONS[current].includes(next);
