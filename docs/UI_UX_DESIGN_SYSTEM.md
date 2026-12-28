# UI/UX Design System

## 1. Design Direction
A calm, editorial, contemporary Islamic knowledge experience. The interface should feel trustworthy, readable, and refined—not ornamental or visually crowded.

## 2. Brand Palette

### Light theme
| Token | Hex | Use |
|---|---|---|
| Deep Emerald | `#174C3B` | Primary brand |
| Primary Hover | `#103B2D` | Hover/active |
| Soft Gold | `#C5A66A` | Restrained accent |
| Warm Ivory | `#F7F3E9` | Main background |
| White | `#FFFFFF` | Surface |
| Charcoal | `#242B27` | Main text |
| Secondary Text | `#6B756D` | Supporting text |
| Sand | `#E9E3D7` | Borders/soft surfaces |
| Sage | `#A9BDAE` | Secondary accent |

### Dark theme
| Token | Hex | Use |
|---|---|---|
| Background | `#172720` | Main background |
| Surface | `#21362B` | Cards and panels |
| Surface Secondary | `#293F33` | Nested surfaces |
| Primary | `#315744` | Primary actions |
| Primary Hover | `#3F6B54` | Hover/active |
| Accent | `#D6BC86` | Restrained accent |
| Text | `#F2F0E8` | Main text |
| Secondary Text | `#C0CBBF` | Supporting text |
| Border | `#3A5144` | Dividers/borders |

Gold is an accent, not a default text color or a large-area background.

## 3. Typography
- UI and navigation: IBM Plex Sans Arabic.
- Long-form Arabic reading: Noto Naskh Arabic.
- Qur'anic script: a trusted Amiri Quran font build or another verified Uthmani-compatible font.
- Keep font files locally hosted where licensing permits.

### Type scale
| Role | Desktop | Mobile |
|---|---:|---:|
| Hero | 48px | 34px |
| Page heading | 36px | 28px |
| Section heading | 28px | 24px |
| Card heading | 20px | 18px |
| Body | 16px | 16px |
| Secondary | 14px | 14px |
| Caption | 12px | 12px |

Arabic long-form line-height: 1.8–2.0. Qur'anic text should have generous line spacing and clear verse separation.

## 4. Layout
- Desktop content max-width: 1200px.
- Tablet: approximately 92% width.
- Mobile: full width with 16px side padding.
- Standard spacing should follow a consistent 4px-based scale.
- Breakpoints: 576px, 768px, 1024px, 1440px.
- Grid: 12 columns desktop, 8 tablet, 4 mobile.
- Radius tokens: 8px, 12px, 20px, 28px.
- Use subtle shadows; prioritize spacing and borders over heavy elevation.

## 5. RTL and Arabic
- Set document language to `ar` and direction to `rtl`.
- Prefer CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`) over left/right properties.
- Verify mixed Arabic/Latin strings, numbers, references, and URLs.
- Use `dir="ltr"` only for inherently left-to-right fragments where necessary.
- Avoid manual Unicode direction marks unless a tested rendering issue requires them.

## 6. Core Components
- MainHeader, MainFooter, SearchBar, SectionHeader.
- ContentCard, CategoryCard, Breadcrumb, Pagination, FilterPanel.
- SourceReference, VerificationStatus.
- QuranVerse, HadithBlock, Timeline, PersonCard.
- AudioPlayer, TasbeehCounter.
- EmptyState, LoadingSkeleton, ErrorState.

## 7. Interaction
- Provide visible keyboard focus.
- All controls must be keyboard-operable.
- Do not autoplay audio.
- Respect reduced-motion preferences.
- Theme selection must persist locally without requiring an account.
- Provide clear loading, empty, error, and success states.
- Confirm destructive admin actions.

## 8. Responsive Behavior
- Header navigation collapses on small screens.
- Section sidebars become drawers.
- Cards reflow without horizontal overflow.
- Qur'an reader preserves comfortable text width and accessible controls.
- Tables should become stacked summaries or horizontally scrollable regions with clear affordances.

## 9. Accessibility
Target WCAG 2.2 AA where practical:
- Text and control contrast.
- Semantic landmarks and heading order.
- Accessible names for icon-only buttons.
- Form labels and actionable validation messages.
- Focus management for dialogs/drawers.
- Captions or transcripts for relevant audio/video content.
- Do not communicate verification state using color alone.
