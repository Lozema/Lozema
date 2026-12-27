# Changelog

What people who use Lozema notice. The newest version stands first. [Versions and migration](docs/guides/en/versioning-migration.md) says what a number means. [العربية](CHANGELOG.ar.md)

## Not released

No version has been released. The packages carry the number 0.1.0 while they are made.

### New

- `DateStrip` and `CalendarCard` from `@lozema/react/calendar-parts`: days in one row for one day, several or a period, as many as there is room for, and a month in a card for a dashboard that says how many events each day has and lists those of the chosen day. `WorkCalendar` tells with `onPeriod` which months are shown.
- `ResourceLoad` from `@lozema/react/resource-load`: how much work each person has by day, week or month against the time there is, alone or below the `GanttChart` of the same tasks, where both scroll together. Too much is said in words, days off count as no time, and a task that falls wholly into a holiday is named. `loadOf` gives the same numbers to code.
- `GanttChart` knows all four kinds of links between tasks, with days between them or an overlap: `after` also takes `{ id, kind, days }`, and a plain string keeps its meaning. With `onLinksChange` people link tasks from the menu of a row or by pulling from one end of a bar to another. A link that the dates do not keep is named, and none can close a circle. `daysOff` takes single days too, and a task can have its own.
- `@lozema/react/gantt` and `@lozema/react/scheduler`: one of the two alone, for a page that needs only one. `@lozema/react/planning` still has both.
- The packages `@lozema/core`, `@lozema/react` and `@lozema/bridge` can be made as files and installed in any application. They bring type files for bundlers and for Node, and the full licenses of what they contain.
- `@lozema/bridge/grid.css`: the look of the data grid for an application without the admin framework.
- `@lozema/react/shell`: the frame of an application as one React component, with menu, drawer, quick search and notices; theme, density and direction in one provider; and links that say when they open a window or cannot be used.
- `examples/react-app`: an application that knows only the packages.
- Guides in Arabic and English.
- `RecordGrid` from `@lozema/bridge/record-grid`: records in the data grid as a React component, with sorting, opening a record, waiting, an error and an empty list.
- Modules can use the React components and the data grid of the application from the folder `kit`, without a copy of their own, also in the closed frame of a module that the server does not trust. See [React components in a module](docs/modules/react.md).
- [Start here](docs/guides/en/modules.md): from an empty computer to a module of your own in the menu. `pnpm packages:modules` makes everything that is needed in one folder.
- One command installs the application with its database on any computer that has Docker, also with HTTPS on a server, and brings the newest state later. See [Install with Docker](docs/guides/en/docker.md).
- New components: a flow chart between groups (Sankey), a tree map, a polar chart, a period chosen on a chart, a diagram of steps, a product tour, a formula editor, a file manager and a document viewer. Each is a file of its own, see the [React guide](docs/guides/en/react.md#take-only-what-you-need).
- `Formula` in `Lozema.AspNetCore`: the server checks and works out what people write in the formula editor.
- `MapLozemaFiles` in `Lozema.AspNetCore`: folders and files with the rights of your application, for the file manager.
- `DynamicDateRange` from `@lozema/react/dynamic-dates`: a period that moves with the calendar, such as the last 30 days or this quarter, saved as a rule. `DateRule` in `Lozema.AspNetCore` gives the same dates on the server.
- `FilterSet` from `@lozema/react/filter-set`: people choose and order the filters above a list, include or leave out by condition, and see every active filter in words with a button that removes it.
- `RecordPicker` can also find a pasted column of codes, choose by condition, filter its list, and show all that is chosen. A plain picker stays as it was.
- 283 more icons for money, people, stock, transport, places, production, health and other subjects, with Arabic and English search words: `@lozema/core/icons`. Every part with an icon also takes a drawing of your own, a module can draw the icon of its line in the menu, and `IconPicker` can offer the whole library. `LozemaIcons` has them on the server.
- Saved views have favorites, the name of whoever shared them, and a window with a search when there are many. A view can hold a moving period, the filters above the list and the columns with their widths: `readViewContent` and `writeViewContent` from `@lozema/react/view-content`. Views saved before still open. In the lists of the application a view now keeps its columns, and people choose the filters above the orders.
- `MessageCenter` from `@lozema/react/messages`: one button for all errors, warnings and other messages of a page, with their number, a filter by kind, details, and the way to each field or record. `useMessages` keeps what the form and the server said apart. On the server `PageMessages` collects them in the same form.
- `WorkDialog` from `@lozema/react/work-dialog`: a dialog for longer work. People move it by its title, resize it at its corner and fill the screen with it, with the pointer or the arrow keys, and it always stays in the window. `Dialog` is unchanged. `useCloseGuard`, which asks before unsaved work is lost, can now be used by a page as well.
- `WorkCalendar` from `@lozema/react/work-calendar`: a day or a whole week, special days with a legend, and Hijri months by Umm al-Qura with the Gregorian day beside them. `HijriCalendar` puts these months into every date field through `dates={{ calendar: HijriCalendar }}`. `ClockInput` takes a time to the minute or the second, with a button for now. `Calendar` and `TimePicker` stay as they are.
- `MoneyText`, `MoneyTotals` and `moneyElement` from `@lozema/react/money`: amounts of different currencies in one column with their decimal points in one line, in both directions. Copying one amount gives the plain number, and each currency has a sum of its own.
- `Carousel`, `WaitDialog` and `FigureTag` from `@lozema/react/page-parts`: one to four items of any kind in a row that moves only when the person moves it, a dialog for a long step with its progress and cancel, and a figure in a badge that opens its details.
- `Combobox`, `MultiSelect` and `ItemList` take a `group` on their items, as `Select` does: the items stand together under a heading, and typing hides the groups without a hit.
- `ColorPicker` from `@lozema/react/color-picker`: any color by a field and lines or as HEX, RGB or HSL, with opacity, ready colors, colors used before, colors of the theme that stay names, and the contrast on a background. All of it works with the keyboard. `ColorInput` opens it with `picker={anyColor()}` and loads nothing without it. The theme editor uses it.
- `QuickView` from `@lozema/react/quick-view`: a record in short beside its link, opened by resting the mouse or by a button for touch and keyboard, with related records in the same place, a way back, and actions that the server checks. On a phone it comes from below. `HoverCard` stays for plain facts.
- `Timeline` from `@lozema/react/timeline`: a long history with search, kinds and a period that the server answers, groups by day, month or kind, and up to 50 steps from side to side that stand below each other on a phone. `ActivityFeed` stays as it is.
- `AppShell` takes groups, importance and buttons for its notices, and `NoticeList` from `@lozema/react/notice-list` draws them: people approve or reject from the bell, with a reason where one is needed, and read what happened. It loads when the bell is first pressed. In the application the bell now has groups, and `INoticeActions` lets a module offer buttons; the server checks right and state again. Notices without the new fields look as before.
- `ComboChart` from `@lozema/react/business-charts`: columns and lines in one chart, a second axis for another unit, and a goal for each category. Each series says in words which axis it uses.
- `WaterfallChart` and `BulletChart` from the same address: how a value becomes another one step by step, with totals that the chart adds up exactly, and many values against their targets with the difference in words.
- `ScatterChart`, also there: up to 1,000 records by two values, a third one as the area of a bubble, and a shape for each group. Points in one place are named together.
- `ChartFrame` from `@lozema/react/chart-frame`: one frame around every chart, with its table, the whole screen, and the way back after going into a value. `TreeMap` has `onSelect` for its areas.
- `MicroBullet`, `MicroDelta`, `MicroShare` and `MicroSteps` from `@lozema/react/microcharts`: charts as high as a line, for the cells of a table. `microElement` from `@lozema/core/microcharts` draws the same in the grid of the framework. `Sparkline` has an optional `target`.
- `WorkTree` from `@lozema/react/work-tree`: a hierarchy that people change. Nodes move by dragging, by keyboard and by a menu, several can be chosen, and only what is in view is drawn when there are thousands.
- `loadTree` from `@lozema/bridge/list-tree`: a tree in the grid of the framework that asks for one branch at a time, with moving and choosing. `Lozema.Bridge.Trees` has the handlers for the server, which refuse circles.
- `RichText` in `Lozema.AspNetCore`: cleans formatted text before it is stored, with the same list as the editor. Pictures stay only when they come from your own application, have a description and belong to the record, which your code decides. `RichText.PicturesOf` names them, and `LozemaFiles.IdOf` reads the file behind an address.
- `RichTextEditor` takes pictures: `textPictures` from `@lozema/react/rich-text-pictures`. People choose, paste or drop them, describe them, and set one of four sizes and three places. None gets into the text without a description or the mark for decoration. Paragraphs can be centered or set to the end of the line, and the page can choose the tools with `tools`.
- `RecordMark`, `MarkToggle` and `StatusMark` from `@lozema/react/record-marks`: one look for a draft, a locked record and who holds it, unsaved changes, a flag and a favorite, and `defineStatuses` for the states of a module with their names, tones, icons and order. In the application each person flags products and keeps favorites, and the list can show only those. A module of your own registers an `IMarkSubject` for its records.
- The files of the guided tour are no longer in the folder that modules get, because it has a size limit. A module that uses it brings `@lozema/react/tour` itself.
- The conditions of the filter builder can be used without it, from `@lozema/react/conditions`: a new operator "ends with", and `describeCondition`, which says a condition in words.
- `ChartChoice` from `@lozema/react/chart-choice`: people choose one or more values in the charts inside it, by press, touch or key, and see below them in words what is chosen. `chosenFilter` turns the choice into the conditions that a list sends to the server. The parts of a donut now also answer to the pointer, which the total in its middle kept from them.
- `VisualFilterBar` from `@lozema/react/visual-filters`: the filters above a list as small bars, lines and donuts, with the number of records behind each value, and a switch to fields that loses nothing. `conditionChart` makes a chart from a field and its conditions. On a phone the fields show.
- A page that analyses orders, at `/orders/analysis` in the application: one set of filters for figures, charts and the list, and a press on a chart filters all of them. Each part loads and fails alone, every figure opens the list with the same orders, and the choices stand in the address. The library has it as a page pattern, `AnalysisPattern`.
- `ChartExplorer` from `@lozema/react/chart-explorer`: people choose a value and what divides it, and get a chart that suits it. A kind that would mislead, such as a donut of averages, is not offered, and the page says why. The reports of the application have it as a third report, and a chart can be saved as a view. The server decides which values a person may see.

- A role can open the own orders of a person, those of their teams, those of their warehouses, or all. Every role that could see orders before sees all of them until you change it. The warehouses of a person are chosen on the page of people.
- The cost of a product has its own right, "See what products cost". **After an update only roles that may change prices see it;** give it to others on the page of roles.
- `Scheduler` can show a month, `views={['day', 'week', 'month']}`, with 1,000 events for 50 people. A row can have hours of its own, `specialDays` names holidays and leave, `legend` says what the colors mean, and `onCopy` lets an event be copied with the mouse or the keyboard. A page that sets none of them looks as before, and what pulls the events now loads after the page.
- `EventCalendar` can be worked in with `onChange` and `onAdd`: events are pulled to another day and hour, stretched, given hours or the whole day, and made by pulling over a free place, or all of it with the keyboard and buttons. Without them it is read as before.

### Changed

- The text editor is lighter: 21 KB less before compression. It brought along parts that it never used.
- The rows of `RecordPicker` come together with the filters above them. The filters came later and pushed the rows down, so a quick press could meet another place.
- `TextArea` in a dialog now has the rows it was given from the start. It showed one until something was typed.
- On a real installation an administrator sets up the second step, a code from a phone app, before anything else opens. `SecondStep:RequiredForAdministrators` turns that off. The trial on your own computer does not ask for it.
- The application asks the database about half as much for each page, and much less while nobody uses it. A list answers with 1,000 rows and within 15 seconds at most.

- The frame of an application has a new layout. The app menu, 56 pixels wide, is as tall as the window: the logo on top, the sections, and at its foot two arrows that open and close the side menu, the settings, the notices and the person. The side menu is wider. The header stands beside the app menu and goes on above the side menu as one bar in one color, with the name of the section, the name of the page, the search and the main buttons. The content of a page uses the whole width; `.lz-container` still gives a largest width where you want one. The markup of the frame is a new one, see the page of the app shell in the library. `AppShell` and `PageHeader` need no change.
- Haly Blue, `azure-accessible`, has new colors and is the default theme now: a blue header, white menus, a calm gray page and yellow for the main button of the header. Whoever chose a theme keeps it. `Appearance:DefaultTheme` brings Haly Teal back.
- New tokens for the header beside the menus, `--lozema-bar-*`, and for the number on a button, `--lozema-count-text`.
- `@lozema/react` no longer installs the packages of the text editor. They are inside its file already.
- The update of a module no longer hangs or fails at its end when somebody, such as a backup, reads its tables for long.
- A module that runs in a closed process and asks for nothing can be installed on the page `/modules`. The server refused it before.
- `adaptGrid` takes a grid of `@serenity-is/sleekgrid` as it is, without a type cast.
- A module can give `null` to a command of its database, and PostgreSQL gets NULL. The value was left out before, and the command failed.
- The page of a product has the star and the flag of the reader, and its history can be searched and filtered by kind and period.
- A saved report keeps its period. It opened with this year, whatever was saved. Save such a view again once.
- `RichTextEditor` keeps everything that is written fast while the page is busy. A letter could be lost, and with it a picture that was still being sent.
