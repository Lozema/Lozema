# Lozema — Structure, instructions and governance v1

## Read first
Read README.md in this directory in full. It is the controlling research task specification. Treat both documents as persistent instructions for every Claude session working on this project. If a conflict or missing decision arises, record it and ask the owner rather than silently changing scope.

## Non-negotiable architecture
- ASP.NET Core and C# are the mandatory core of the eventual admin application, not merely an optional integration.
- Use Serenity Free / Serene as the initial admin foundation. No paid StartSharp dependencies or copied commercial implementation.
- Plan a complete reusable design system and component library, not just a dashboard theme. React + TypeScript is the planned reusable UI package; document native Serenity integration and evaluate runtime compatibility before implementation.
- PostgreSQL is the intended reference application database. Arabic RTL by default and English LTR, desktop/tablet/mobile.
- Public open-source project; MIT applies only to original or appropriately licensed contributions. Preserve dependency notices and provenance. Do not commit proprietary screenshots, assets, secrets, session cookies or private research data.
- Do not touch other ORNEV/SWVT repositories, applications, infrastructure or DNS.

## Phases and explicit approval gates
| Phase | Allowed work | Exit condition |
| --- | --- | --- |
| S0 | Read instructions; inspect repository and authorized reference sources; create research task plan | Sources, scope, evidence rules and blockers documented |
| S1 | Complete StartSharp/Serenity audit, screenshots and measurements, component inventory, design tokens, UX and technical analysis | Research deliverables and coverage report produced |
| S2 | Create standalone HTML/CSS/JS review prototype with fictional data, responsive views and component examples | Working review page and acceptance checklist available to owner |
| G1 | Present study, preview and proposed execution plan; request explicit approval from Husam | Written owner approval of specific preview revision and implementation scope |
| I1 onward | Future implementation, only after G1 | Follow separately approved task plan and quality gates |

**STOP at G1.** A task marked complete, a passing check, a positive comment, or approval of the research alone is not authorization to implement. Silence is not approval. No production ASP.NET project scaffolding, package installation for the product, React library implementation, backend/database changes, migration, deployment, merge or release before explicit G1 authorization. Research tools and isolated static prototype work are permitted; do not confuse these with production implementation. No publishing to Cloudflare or changing public routing without explicit destination authorization. If the owner requests design changes, revise the static preview and request fresh approval.

## How Claude should organize the work
1. Read both study documents and inspect repository state before creating tasks.
2. Break each numbered study step into concrete tasks with stable IDs (ST-01, ST-02, etc.), dependencies, outputs and acceptance criteria. Separate research tasks from future implementation tasks; mark the latter blocked by G1. Do not mark work complete without evidence.
3. Maintain a task backlog and progress log inside study/v1/results/; record date, task ID, status, evidence links and blockers. Use status values Proposed, Ready, In Progress, Review, Approved, Blocked. Only the owner can record G1 approval; retain the approval reference and exact reviewed revision.
4. Keep the full reference route inventory, actual component counts and evidence matrix. Capture every accessible reference page but prioritize core components for the first preview. Do not invent missing pages, measurements or test results. Record what was inaccessible or inferred.
5. Prepare architecture decisions and integration map before recommending any library implementation. Identify reusable native components and avoid duplicating them unnecessarily.
6. Keep public research summaries separate from nonredistributable source evidence. Use independent original assets and implementation. Reference StartSharp visually and functionally without cloning its proprietary code or publishing restricted materials.

## Proposed repository organization
Current authorized study scope:
- study/v1/README.md — master research prompt
- study/v1/STRUCTURE.md — this policy
- study/v1/results/ — research reports, inventory, decisions, backlog, evidence index
- study/v1/preview/ — standalone original HTML/CSS/JS review demo
- Private evidence — outside this public repository

Future proposed structure (planning only; do not scaffold before G1):
- src/Lozema.Core/ — framework-neutral tokens and styles
- src/Lozema.React/ — reusable React/TypeScript components
- src/Lozema.AspNetCore/ — .NET integration
- src/Lozema.Serenity/ — native Serenity adapters
- examples/Lozema.Admin/ — complete ASP.NET Core admin reference application
- docs/ — component documentation, interactive playground and design/theme editor
- tests/ — unit, integration, accessibility, visual regression and E2E suites

These future paths are suggestions, subject to architecture research and owner approval.

## Owner review requirements
Show a navigable standalone preview with dashboard, searchable catalog/table, add/edit product, settings and language switching. Provide desktop, tablet and mobile evidence, Arabic and English views, navigation and component states. Document performance targets and usability findings, comparison against observed StartSharp behavior, and differences introduced by Lozema. Clearly label simulated functionality. Present actual findings, limitations, unresolved decisions and proposed implementation tasks. Ask the owner to approve or request changes. Do not self-approve.

## Definition of done for study v1
All ten README tasks have evidence or an explicit blocker; licensing and source limitations recorded; static review demo works; component and integration inventories are complete within documented coverage; proposed implementation tasks are dependency-ordered and blocked pending G1. No production implementation has begun.

## Mandatory Arabic-first policy and execution entry point
Arabic is the default locale and RTL is the native layout direction from first render. English LTR is fully supported. Apply the detailed requirements in prompts/05-ARABIC-ADMIN-ARCHITECTURE.md to every stage, including evidence collection, tokens, component specifications, HTML demo, .NET localization and production testing. Start with [START.md](START.md); it requires Claude to verify and install the requested Wayfind skill, read all ten numbered prompts in [prompts/](prompts/), and synthesize its own dependency-ordered task plan before starting research. Prompts 01–07 cover research, static preview and owner review. Prompts 08–10 are blocked until explicit G1 approval. Existing governance remains mandatory.
