# Rendered fonts and the system-ui question

Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.

## Answer

Both reports were right about different things. `system-ui` is the second name in the reference’s font list and the third in Lozema’s. The computed style shows the whole list. The rendered font is the one the browser actually draws with, and that is a web font in both products whenever web fonts load.

|  | Font list in the computed style | Font drawn, web fonts loaded | Font drawn, web fonts blocked |
|---|---|---|---|
| Lozema, Latin text | Poppins, "IBM Plex Sans Arabic", system-ui, … | Poppins | the device font |
| Lozema, Arabic text | same list | IBM Plex Sans Arabic | the device font |
| Reference, Latin text | "Inter Variable", system-ui, … | Inter | the device font |
| Reference, Arabic text | same list | the device font, no Arabic web font | the device font |

Method: Chromium 1440 × 900, DevTools protocol call `CSS.getPlatformFontsForNode`, the same data as the “Rendered Fonts” line in DevTools.

## In the White proposal

| Place | Drawn with |
|---|---|
| Page title and menu | Poppins SemiBold, web |
| Customer name in Arabic | IBM Plex Sans Arabic, web |
| Dates and numbers in tables | IBM Plex Sans Arabic, web |
| Bold totals | IBM Plex Sans Arabic SemiBold, web |

## What stays open

Your earlier figure of 413.41px for the search position could not be reproduced exactly. With web fonts blocked I measured 421.4px, and 422.7px with them. Device fonts differ between machines, so a blocked or late web font on your computer is the likely cause, not a proven one.

To check on your computer: open DevTools, choose Elements, select a text, open Computed, and read “Rendered Fonts” at the end. The page “White: before and after” in the proposal also reports which fonts your device is using.
