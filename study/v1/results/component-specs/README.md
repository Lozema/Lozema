# Component specifications

172 components in 13 files: 126 core components with a full specification and 46 advanced or deferred components with a documented scope. Proposed, 2026-12-22, not approved. No production component was built.

## Files

| Category | Components | Core |
| --- | --- | --- |
| [Foundations](foundations.md) | 10 | 9 |
| [Shell and navigation](shell-and-navigation.md) | 16 | 13 |
| [Buttons and actions](buttons-and-actions.md) | 10 | 10 |
| [Inputs](inputs.md) | 19 | 11 |
| [Selection](selection.md) | 13 | 10 |
| [Date and time](date-and-time.md) | 9 | 6 |
| [Forms](forms.md) | 10 | 8 |
| [Data grid](data-grid.md) | 22 | 13 |
| [Lists and records](lists-and-records.md) | 13 | 9 |
| [Feedback and status](feedback-and-status.md) | 12 | 10 |
| [Overlays](overlays.md) | 11 | 9 |
| [Charts and figures](charts-and-figures.md) | 12 | 7 |
| [Admin patterns](admin-patterns.md) | 15 | 11 |

## Shared state rules

These apply to every interactive component. A component lists only its own extra states.

| State | Look | Behaviour |
| --- | --- | --- |
| Default | Tokens named in the component | |
| Hover | bg-hover, or action-bg-hover on the main button | Never the only way to find an action |
| Keyboard focus | border-focus ring, 2 px with 2 px offset | Always visible, never hidden behind sticky parts |
| Pressed | As hover, no movement | |
| Selected or current | bg-selected and a mark or weight change | Also told to screen readers |
| Disabled | bg-disabled, text-disabled | Say why nearby when it is not obvious |
| Read-only | bg-surface with no edge, text-primary | Can be focused and copied |
| Invalid | danger-text edge, icon and message below | Appears after leaving the field or saving |
| Busy | Spinner after 300 ms, label stays | Blocks a second action |
| Loading | Skeleton after 300 ms | Old content stays when it exists |
| Empty | Empty state (LZ-FBK-09) | Says what to do next |
| Error | Callout with Retry | Entered data is never lost |

## Shared rules

- **Values.** Data keeps one form in both languages: ISO dates, plain numbers, international phone numbers. Only the display changes.
- **Text.** Whole sentences come from translation keys. Sentences are never joined from parts.
- **Arrow keys.** They follow what the eye sees. In Arabic the Left arrow moves to the next tab, column or day.
- **Mixed text.** Names, codes, email addresses, phones and dates are isolated so their order does not change.
- **Permissions.** The server decides. Hiding a button is only a convenience.
- **Sizes.** Regular controls are 32 px high. With a finger they are 44 px. No target is below 24 px.
- **Phones.** At 390 px and 320 px the page itself never scrolls sideways.
- **Themes.** Each component is tested in light, dark and high contrast.
- **Property names** describe the contract. Final code names are chosen with the architecture (ST-21).

## Style inheritance

Primitive tokens feed semantic tokens, and semantic tokens feed component tokens. A theme changes the semantic level. A component may read semantic and component tokens only. An application may override a component token on a page or region, and everything inside inherits it.

## Assumptions

- Gregorian dates and Latin digits are the defaults in Arabic, with Hijri dates and Arabic digits as settings. **Awaiting the owner's confirmation.**
- The order of dialog buttons and the right-to-left direction of time in charts are proposals to review in the preview.
- Anatomy is given as numbered parts. The HTML preview will show each part on the live component instead of separate drawings.
