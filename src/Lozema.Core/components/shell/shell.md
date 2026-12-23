# The frame of a page

Header, side menu and content from plain HTML. A complete page is in [shell.mjs](../../../../docs/library/examples/shell.mjs). No React is needed. Call `startShell()` from `lozema-core.js` once, at the end of the page.

| Part | Markup |
| --- | --- |
| Page | `<body class="lz-app" data-lz-side="open">`. The server writes `closed` when the cookie `lozema-side` says so, so nothing jumps |
| First Tab stop | `<a class="lz-skip" href="#main">` and `<main class="lz-main" id="main" tabindex="-1">` |
| Header | `<header class="lz-top">` with the menu button, the back arrow, the logo, `.lz-top-mid` for the search and `.lz-top-end` for the rest |
| Button of the frame | `class="lz-btn lz-btn-quiet lz-btn-icon lz-frame-btn"`. With `data-lz-name` its name shows beside it |
| Menu buttons | `data-lz-toggle-side`: closes and opens the side menu; below 1200px it opens the drawer |
| Back arrow | `data-lz-back="/"` holds the home page, `data-lz-back-skip="/account/sign-in"` the pages it never returns to, with a space between them |
| Side menu | `<div class="lz-side">` inside `<div class="lz-shell">`, with `nav.lz-areas` (leave it out when there is one area), `nav.lz-nav` and `.lz-side-end` |
| Page in the menu | `<a href aria-current="page">`, icon, `<span>name</span>`, and a `.lz-badge` when there is a number. Leave out pages the person may not open |
| List of the header | `<button popovertarget="id">` and `<div class="lz-pop lz-list-pop" id="id" popover>` with `.lz-item` links and buttons. Signing out and the language are forms that post |
| Theme choice | a button with `data-lz-choose-theme` and the id of a theme, `device` or `contrast` |

What is hidden on phones carries `lz-from-tablet`. The same choices must then be in the list of the account.

## What the page can hear

| Event on `document` | When | `detail` |
| --- | --- | --- |
| `lozema:side` | the side menu was opened or closed | `open` or `closed` |
| `lozema:theme` | a theme was chosen | `{ theme, contrast, device }` |
| `lozema:leave` | the back arrow was pressed; `preventDefault()` stops it, for example while something is unsaved | a function that goes after all |

The choices are kept in the cookies `lozema-side` and `lozema-theme` (`haly`, `haly.contrast` or `haly.device`), so that the server can draw the next page the right way. They hold nothing about the person.
