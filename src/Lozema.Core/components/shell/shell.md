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
| Quick search | `<button class="lz-btn lz-search-btn" data-lz-search="/search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">` with an icon, `<span>words</span>` and `<kbd aria-hidden="true">Ctrl K</kbd>`, which becomes ⌘ K on a Mac. See below |
| Notices | a list of the header with `lz-notices` and `tabindex="-1"`: a `<header>` with the title and a button `data-lz-read-all`, then `<ul>` with one link for each notice: `<a class="lz-item lz-notice lz-notice-new" data-lz-notice="its id" href>`, icon, `<span><span>title</span><span class="lz-muted">time<span class="lz-notice-state"> · unread</span></span></span>` |
| Number of unread notices | `<span data-lz-unread="3">3</span>` wherever the number stands, inside something with `data-lz-when-unread` that hides at zero |
| Theme choice | a button with `data-lz-choose-theme` and the id of a theme, `device` or `contrast` |

What is hidden on phones carries `lz-from-tablet`. The same choices must then be in the list of the account.

## What the page can hear

| Event on `document` | When | `detail` |
| --- | --- | --- |
| `lozema:side` | the side menu was opened or closed | `open` or `closed` |
| `lozema:theme` | a theme was chosen | `{ theme, contrast, device }` |
| `lozema:notice` | an unread notice was opened; store it with a request that outlives the page, such as `fetch` with `keepalive` | the id in `data-lz-notice` |
| `lozema:notices` | all notices were marked as read | - |
| `lozema:leave` | the back arrow was pressed; `preventDefault()` stops it, for example while something is unsaved | a function that goes after all |

The choices are kept in the cookies `lozema-side` and `lozema-theme` (`haly`, `haly.contrast` or `haly.device`), so that the server can draw the next page the right way. They hold nothing about the person.

`showUnread(count)` shows a new number, for example after the server sent a notice.

## Quick search

Opens with its button and with Ctrl K, on a Mac with ⌘ K. The script `lozema-search.js` must lie beside `lozema-core.js`; it loads at the first use.

- **Pages** come from `nav.lz-nav`, so a page that the person may not open is not found. `data-lz-other` on a link holds its name in the other language, `data-lz-words` more words that people use for it.
- **Commands** are the buttons and links with `data-lz-command` (its value, or else the text, is the name). Choosing one presses it.
- **Records** come from the address in `data-lz-search`, asked with `?q=`. Without a value nothing is asked. The server checks the rights and answers with the groups in the order to show:

```json
[{ "name": "الطلبات", "items": [{ "title": "طلب 11077", "other": "Order 11077", "detail": "شركة النور", "where": "الرياض", "url": "/sales/orders/11077", "icon": "cart" }] }]
```

A page that knows everything already gives a function instead: `startShell({ search: { find, suggest, recent } })`. `find(query)` answers with the same groups, and the first ten show until all are asked for. `suggest(query)` gives words to try when nothing was found. `recent` is a name under which this browser keeps the last five searches; leave it out where searches are private.

Only `title` and `url` are required. The texts are shown as text, never as markup, and only `http` and `https` addresses open.

## On paper

`<link rel="stylesheet" media="print" href="lozema-print.css">` after the other styles, and with the lists of the framework `lozema-bridge-print.css` after it. Menus, buttons and filters are left out, every theme prints on white, and a list prints all the rows it has loaded, up to 1,000. `lz-no-print` leaves out anything else, `lz-print` keeps a button.
