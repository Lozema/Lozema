# Capture coverage

| Requirement in prompt 02 | Status |
| --- | --- |
| Every page at three viewports | Done for the 90 menu pages |
| Full-page views | 10 representative pages and the component gallery |
| 1280 and 320 widths | 10 representative pages at both. Only the message dialog sample overflows, by 263 px at 320, because its row of buttons does not wrap. |
| Login | Captured at 1440 |
| Sidebar expanded and collapsed | Done |
| Filter, sort, selection, row menu, row details | Done on Orders |
| Pagination | Second page captured |
| Create and edit forms | Done on Products, Orders and 20 more record screens |
| Dialog | Export, six message dialogs, delete confirmation and record dialogs |
| Tabs | Component gallery tabs, order form and step wizard |
| Settings and language switch | Settings page and language menu done |
| Empty state | No search results; empty notifications |
| Focus | Sidebar link only |
| Validation | Done in English and Arabic |
| Hover | Grid row and hover card |
| Loading, error, disabled, column menu | Done. Loading and error were simulated by delaying or failing the list request in the test browser. |
| Unsaved changes | Done on a new product |
| Unknown address | Done |
| Nested sample pages | 60 pages at 1440 |
| Dark scheme | 10 pages |
| Arabic and English | 12 core pages in Arabic; order form, row hover and validation also in Arabic |

All record-writing requests were blocked during state captures, so the shared demo data was not changed.

## Not captured, with reasons

- Two-factor and external sign-in settings ask for the account password again. The shared demo account was left alone.
- Saved, updated and deleted results, because nothing was saved in the shared demo.
- Maps and a few samples load files from hosts this workspace blocks, so parts of them are missing.
- Hover, focus and pressed styles were sampled on main controls, not on every component.
