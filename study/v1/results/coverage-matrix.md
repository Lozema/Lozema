# Coverage matrix

Traces every instruction to tasks and their state on 2026-12-23. "Review" means finished by Claude and waiting for the owner.

| Source | Instruction | Tasks | State | Note |
| --- | --- | --- | --- | --- |
| START.md | Verify the Wayfind skill | Not blocking | Followed | Owner: continue without it. Candidate reviewed in source-register.md. |
| START.md | Read all files, build own plan with IDs and coverage matrix | ST-01 | Review | Review |
| START.md | Do not overwrite owner prompts; keep a progress log | All | Followed | Followed |
| README 1 | Baseline and sources | ST-01, ST-02, ST-05 | Review |  |
| README 2 | Full demo route audit | ST-03 | Review |  |
| README 3 | Screenshots and measurements | ST-08 to ST-12 | Review |  |
| README 4 | Component master inventory | ST-07, ST-13, ST-14 | Review |  |
| README 5 | Design foundation | ST-15 | Review |  |
| README 6 | UX and accessibility | ST-19, ST-20 | Review |  |
| README 7 | Static approval prototype | PV-01 to PV-18 | Proposed and Review |  |
| README 8 | Integration and architecture | ST-18, ST-21, ST-22 | Review |  |
| README 9 | Quality and execution planning | RV-01, RV-02, RV-04 | Review |  |
| README 10 | Review and handoff | RV-03 | In Progress |  |
| README StartSharp section | Recursive review of official docs | ST-04 | Review |  |
| README Arabic policy | Arabic default, RTL from first render | ST-06, ST-11, ST-19, PV-01, AD-03 | Blocked and Review |  |
| STRUCTURE | Gates, evidence, private screenshots, no other repositories | All; G1 at RV-03 | In Progress |  |
| Prompt 01 | Technical research and reference analysis | ST-01, ST-02, ST-03, ST-04, ST-05, ST-06, ST-07 | Review |  |
| Prompt 02 | Screenshots and visual measurements | ST-08, ST-09, ST-10, ST-11, ST-12 | Review |  |
| Prompt 03 | Component inventory and classification | ST-13, ST-14 | Review |  |
| Prompt 04 | Component specifications and design system architecture | ST-15, ST-16, ST-17, ST-18 | Review |  |
| Prompt 05 | Arabic-first admin panel architecture | ST-19, ST-20, ST-21, ST-22 | Review |  |
| Prompt 06 | Interactive HTML preview and component catalog | PV-01, PV-02, PV-03, PV-04, PV-05, PV-06, PV-07, PV-08, PV-09, PV-10, PV-11, PV-12, PV-13, PV-14, PV-15, PV-16, PV-17, PV-18 | Proposed and Review |  |
| Prompt 07 | Research review and implementation planning | RV-01, RV-02, RV-03, RV-04 | In Progress and Review |  |
| Prompt 08 | React and TypeScript library implementation | IM-01, IM-02, IM-03, IM-04, IM-05, IM-06 | Blocked | Blocked by G1 |
| Prompt 09 | ASP.NET Core admin panel implementation | AD-01, AD-02, AD-03, AD-04, AD-05 | Blocked | Blocked by G1 |
| Prompt 10 | Testing, documentation, performance and release | QA-01, QA-02, QA-03, QA-05, QA-06, QA-04 | Blocked | Blocked by G1 |
| Owner decisions 1 | Public MIT release, no deadline, quality first | ST-02, RV-01, QA-04 | Blocked and Review |  |
| Owner decisions 2 | No new branding before prototype review | ST-15, PV-01 | Review |  |
| Owner decisions 4 | Nine fields on every task | This plan | Followed |  |
| Owner decisions 5 | Mandatory technical foundation | ST-05, ST-21, IM-01 to AD-05 | Blocked and Review |  |
| Owner review 1 | Option A, shared design system with a bridge | ST-21, IM-05 | Blocked and Review |  |
| Owner review 2 to 4 | Measured colors, inventory and revised preview | PV-06 | Review |  |
| Owner review 5 | Before and after comparison | PV-07 | Review |  |
| Owner review 6 | Written approval of design and plan before production | RV-03 | In Progress |  |
| Owner message 12:22 UTC | Font change; package name Lozema.Bridge | PV-08, IM-05 | Blocked and Review |  |
| Owner message 12:26 UTC | Three themes, selector, documentation and tests; production on hold | PV-09, IM-01, AD-05, RV-03 | Blocked and In Progress and Review |  |
| Owner branding policy | Independent name and automated audit | QA-05 | Blocked |  |
| Project instructions 5 | Microsoft Fluent UI added as a reference | ST-07 | Review | Not in the repository files; added by the owner |
| Project instructions 7 | Complete catalog, playground, accessible URL | PV-03, PV-05 | Review | Broader than prompt 06; the broader version is used |
| Owner message 2026-12-22 | Work locally; no push unless asked | All | Followed | Overrides project instructions 9 on GitHub sync |
| Owner message 13:50 UTC | Forensic audit and White theme before any design decision | PV-10, PV-11 | Review | Findings are carried into the build tasks |
| Owner message 15:07 UTC | Decisions D1 to D9 | PV-11, IM-01, IM-03, AD-05 | Blocked and Review |  |
| Owner message 17:27 UTC | Shared design enforced by checks, locked values, baselines, separate approvals | PV-11, PV-17, PV-18, IM-01, QA-02 | Blocked and Proposed and Review |  |
| Owner message 18:38 UTC | Product page pilot with two layouts | PV-12, IM-03, AD-04 | Blocked and Review |  |
| Owner messages 20:26 to 21:17 UTC | Haly Teal, header color #47423E | PV-13, IM-01 | Blocked and Review |  |
| Owner message 21:32 UTC | Haly Red; fixed red logo | PV-14, PV-15, IM-01 | Blocked and Review |  |
| Owner messages 21:53 to 22:19 UTC | Full-height moving logo, back arrow, narrower side menu, Haly names | PV-15, PV-16, IM-01, IM-03 | Blocked and Review |  |
| Owner messages 2026-12-23, 04:44 and 04:47 UTC | Push and merge the work into main | All | Followed | Done in fc778ee. Not an approval of design or production |
| Owner commit 2026-12-23, a13cef1 | Official logo files in logo/ | PV-18, IM-01 | Blocked and Proposed |  |
| Owner message 2026-12-23, 04:56 UTC | Update the plan completely | RV-04 | Review |  |
