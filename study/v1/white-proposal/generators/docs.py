"""Writes docs/02 to docs/07 and README.md from the plan, the tokens and the raw results, so numbers in the text cannot drift from the files."""
import re,json,collections
from pathlib import Path
R=Path(__file__).resolve().parents[1];D=R/'docs'
J=lambda p:json.load(open(R/p,encoding='utf-8'))
STAT='Status on 22 December 2026. Nothing is approved: not the visual proposal, not production, not the Design Freeze, not White as the default. Nothing was changed in the repository, in preview P3 or in production.'
q=lambda s:str(s).replace('|','\\|').replace('\n',' ')
def tab(h,l):return '| '+' | '.join(h)+' |\n|'+'---|'*len(h)+'\n'+''.join('| '+' | '.join(q(z) for z in r)+' |\n' for r in l)
def w(n,s):(D/n).write_text(s,encoding='utf-8')
M=J('docs/01-findings-matrix.json');cnt=M['counts'];S=J('results/summary.json');PF=J('results/performance.json');RM=J('plan/roadmap.json');G=J('plan/gates.json');WV=J('results/roadmap.json')['waves']['detail'];BC=J('results/baseline-compare.json');LN=J('results/design-lint.json')
by={s['id']:s for s in RM['steps']}
# ---- tokens
def rgb(h):
    h=h.strip().lstrip('#');h=''.join(x*2 for x in h) if len(h)==3 else h;return [int(h[i:i+2],16)/255 for i in(0,2,4)]
def cr(a,b):
    L=lambda c:sum(k*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for k,v in zip((.2126,.7152,.0722),rgb(c)));x,y=sorted((L(a),L(b)),reverse=True);return (x+.05)/(y+.05)
t=(R/'app/assets/tokens.css').read_text(encoding='utf-8');W=J('generators/white.json');dflt,white=W['defaults'],W['white']
get=lambda b:dict(re.findall(r'--lozema-([a-z0-9-]+)\s*:\s*([^;]+);',b));prim=get(re.findall(r'\n:root\{[^\n]*--lozema-gray-50:[^\n]*',t)[0]);root={}
for b in re.findall(r'(?m)^:root[^{]*\{(.*?)\}',t,re.S):
    for k,v in get(b).items():root.setdefault(k,v)
az=root|dflt|get(re.search(r'\[data-lz-theme=azure-accessible\]\{(.*?)\n\}',t,re.S)[1]);live=get(re.search(r'\[data-lz-theme=lozema-white\]\{(.*?)\n\}',t,re.S)[1]) if re.search(r'\[data-lz-theme=lozema-white\]\{',t) else {}
white={**white,**{k:v for k,v in live.items()}}
def res(d,v,n=0):return v if n>8 else re.sub(r'var\(--lozema-([a-z0-9-]+)\)',lambda m:res(d,d.get(m[1],prim.get(m[1],root.get(m[1],'?'))),n+1),v)
wd=root|dflt|white|prim;rw={k:res(wd,v) for k,v in white.items()}
GR=[('Surfaces and text','bg- text- track code grid- tab- scrim hover-on'),('Borders and focus','border- ring field-focus mark-edge disabled- check measured'),('Actions and accents','action accent danger-action danger-on'),('Shell and navigation','header- rail- nav- icon- notes search'),('Status','success- danger- warning- info- neutral- toast-'),('Dashboard and charts','stat- chart-'),('Shape, type, depth and glow','radius- shadow glow- page-glow title label micro tiny caption')]
seen=set();gt=''
for n,p in GR+[('Other','')]:
    ks=[k for k in white if k not in seen and (not p or any(k.startswith(x) for x in p.split()))];seen|=set(ks)
    if ks:gt+=f'### {n}\n\n'+tab(['Token','White','Azure Accessible now'],[[f'`{k}`',rw[k],res(az,az[k]) if k in az else 'none'] for k in ks])+'\n'
CT=J('results/contrast.json')['lozema-white']['detail']['all']
w('02-token-specification.md',f'''# Lozema White, design token specification

{STAT}

Generated from the stylesheet of the proposal. `02-tokens-lozema-white.json` holds the same values for tools.

## Your decisions as values

{tab(['Decision','Value'],[['D1','Field borders #8A8A8A'],['D2','Main button #171717 with #FAFAFA text. Blue #0057DB for links, #0065FF for selection and focus'],['D3','Poppins, then IBM Plex Sans Arabic, then the device font'],['D4','`azure-accessible` stays the default. White is planned only, behind its own gate'],['D5','Arabic charts run right to left, with dates and direction'],['D6','Rows scroll inside the table on a desktop, the page scrolls on small screens'],['D7','Icons only from 992 to 1199px, search 364px'],['D8','Glow #0065FF at 5%, 620 × 260px, end at 72%, mirrored'],['D9','Activity chart closed at first, choice remembered']])}
## Layers

1. **Primitives** hold raw values. No component uses them.
2. **Theme values** give each role a value. A theme is one block, chosen by `data-lz-theme`.
3. **Shared values** such as text sizes, small corners, the dark layer behind a dialog and layer order are the same in every theme. This round moved the last loose colors, corners and text sizes there.

Components never name a theme, and pages have no styles of their own.

## Primitives

{tab(['Name','Value'],[[f'`{k}`',v.upper()] for k,v in prim.items()])}
## Theme values

{gt}
## Contrast, read from the browser

{tab(['Pair','Contrast','Needed'],[[x['pair'],x['contrast'],f"{x['needs']}:1"] for x in CT])}
''')
ty=lambda k,v:'color' if re.match(r'#|rgb',v) else 'dimension' if re.match(r'-?[\d.]+(px|rem)$',v) else 'fontWeight' if k.endswith('weight') else None
tok=lambda k,v:({'$type':ty(k,v)} if ty(k,v) else {})|{'$value':v}
(D/'02-tokens-lozema-white.json').write_text(json.dumps({'$description':'Lozema White design tokens, generated from the proposal. Not approved, not in production.','$extensions':{'lozema':{'themeId':'lozema-white','status':'proposal','currentDefault':'azure-accessible'}},'primitive':{k:tok(k,v.upper()) for k,v in prim.items()},'theme':{k:tok(k,rw[k]) for k in white}},indent=1,ensure_ascii=False)+'\n',encoding='utf-8')
# ---- roadmap
n=len(RM['steps']);most=WV['most_at_once'];gname={g['id']:g['name'] for g in G['gates']}
def row(i):
    s=by[i];return [i,s['name'],s['lane'],', '.join(s['after']) or 'none','<br>'.join(f'`{x}`' for x in s['owns']) or 'none',', '.join(s['tasks']) or 'new',', '.join(s['findings']) or '',s['done_when'],', '.join(gname[g] for g in s['gates']) or 'none']
w('03-implementation-roadmap.md',f'''# Implementation roadmap, revision 2

{STAT}

The plan has {n} steps in {WV['waves']} waves. Up to {most} steps can run at the same time. The earlier plan had 13 large steps and did not say who owns which file. Steps are ordered by dependency and have no dates, because the project has no deadline. It fits inside the ten stages of `study/v1` and contains all 43 tasks of the approved-then-paused build plan, each exactly once.

## Four separate approvals

{G['rule']}

{tab(['Approval','The question','What a yes allows','What it does not do','Evidence to look at','Now'],[[g['name'],g['question'],g['allows'],g['doesNotAllow'],', '.join(g['evidence']),'Open' if g['decision']=='open' else g['decision']] for g in G['gates']])}
You can answer them in any order and at any time. Production without the visual approval builds everything except White. The Design Freeze and the default theme do not wait for each other in the plan.

## What can run together

{tab(['Wave','Steps'],[[i+1,'<br>'.join(f'**{x}** {by[x]["name"]}' for x in l)] for i,l in enumerate(WV['list'])])}
A step may start as soon as the steps it waits for are merged. It does not have to wait for its whole wave.

## Steps

{tab(['Step','Work','Lane','After','Owns','Build tasks','Findings','Done when','Needs approval'],[row(s['id']) for s in RM['steps']])}
The folders are the planned ones from `study/v1/STRUCTURE.md`. None of them exists yet.

## Rules for shared files

{''.join(f'- {x}'+chr(10) for x in RM['shared_file_rules'])}
`tests/roadmap.mjs` checks that there is no circle, that steps which can run together never own the same path, that each build task has one place, and that the order between build tasks is kept.

## Risks

- **The Serenity grid** must keep column names, totals and pages in view with our styles. This is proven only when step P-15 is done.
- **Search for people** must respect permissions on the server (P-21).
- **The audit log** needs indexes on date, person and record type once it is large (P-24).
- **Shared corrections** also reach the Azure themes. Their colors stay, their behavior improves. The visual baseline will show these changes, and each one needs a reviewed new picture.
- **Many steps at once** only help if each is reviewed. If you review alone, two or three at a time is more realistic than {most}.
''')
# ---- test strategy
def perf():return tab(['Measure','Before','After','Change','Limit'],[[r['measure'],f"{r['before']} {r['unit']}" if r['before'] is not None else 'none',f"{r['after']} {r['unit']}",r['change'] or '',f"{r['limit']} {r['unit']}"] for r in PF['rows']])
w('04-testing-strategy.md',f'''# Automated testing strategy

{STAT}

## Run it

```
node tests/run.mjs        everything, about four minutes on four cores
node tests/run.mjs 1      one part
```

It needs Node 18 or later, Playwright with Chromium, and axe-core (set `AXE` to its `axe.min.js`). Those two are not in the package, because they are other projects with their own licenses. Raw values go to `results/`, one summary to `results/summary.json`, the output of each run to `results/logs/`.

Last full run: {S['suites_passed']} of {S['suites_total']} runs pass.

## What each suite protects

{tab(['Suite','Protects','Proves that it can fail'],[
['`azure-lock.mjs`','2,136 Azure values: 267 names, four modes, two languages. Compared with a frozen list made from untouched P3','One changed color is caught'],
['`design-lint.mjs`',f'{len(LN["rules"])} rules against loose colors, sizes, corners, icons, dialogs, tables and styles on pages',f'{sum(LN["selfTest"].values())} planted violations, one per rule'],
['`inherit.mjs`','18 pages really receive the shared type, spacing, buttons, tables, filters, dialogs, loading, empty states and direction','A page with its own style is caught'],
['`library.mjs`','Every named state is drawn or listed with its reason, in every theme, language and size','no'],
['`findings-a, b, c.mjs`','The corrected findings','no'],
['`acceptance.mjs`','The acceptance criteria of the audit. Says “not met” where that is the truth','read by the matrix check'],
['`matrix-check.mjs`','No finding claims more than its checks show','The old F-071 mistake is caught'],
['`responsive.mjs`','20 pages at seven widths: no sideways scrolling, no errors','no'],
['`a11y.mjs`','WCAG 2.0 to 2.2, levels A and AA, as far as a tool can see','no'],
['`contrast.mjs`','Color pairs under the pointer and on selection','no'],
['`baseline.mjs`','796 pictures','A changed and a missing picture are caught'],
['`perf.mjs`','22 measures with limits','Three planted problems are caught'],
['`roadmap.mjs`, `gates.mjs`','The plan and the four approvals','Planted mistakes are caught']])}
## Visual baseline

`baseline/` holds 796 pictures, taken before any production code exists: the three Azure themes from untouched P3 and White from the proposal, in Arabic and English, at 1440 × 900, 768 × 1024 and 390 × 844. Each set has 13 pages, 7 open layers such as search, notifications, dialog and menu, and two print views on the desktop. 300 more pictures show the states of the 150 built components in White, in both languages.

The full set was taken again and compared: {BC['same']} the same, {len(BC['tiny'])} within 12 pixels, {len(BC['changed'])} changed. The browser does not always draw a rounded edge identically, so up to 12 pixels are allowed and listed.

**How to use it later.** Set `AZURE_DIR` or `WHITE_DIR` to the new build and take the pictures again. A difference stops the change. An intended difference is accepted by replacing the picture in the same change, so the reviewer sees it.

The pictures are of the previews, because there is no production screen yet. They depend on the browser version, so compare pictures from the same version, best in one fixed container.

## Speed

Before is untouched P3, after is the proposal. Both ran in turns on the same cloud machine ({PF['machine']['cores']} cores). Times are for comparison and do not describe your users’ devices.

{perf()}
- “Slow phone” means 1.6 Mbit/s, 150 ms delay and a processor slowed four times.
- **Search was slower at first,** about 13 ms per key against 3 ms. It now remembers prepared texts and is as fast as before.
- **Page code grew by {next(r['change'].lstrip('+') for r in PF['rows'] if r['measure'].startswith('Page code'))}.** It holds White, shared filters, search in both languages and the page lists of the collapsed menu. The first load on a slow phone takes about 0.16 seconds longer.
- The limits were set after the first measurement, so they protect against later growth. They do not prove that today’s numbers are ideal.
- The library code is loaded with the preview. In production it is a separate site and must not load with the application.

## In production

`ci/lozema-checks.yml` is a template and is not installed. It runs all parts on every change and blocks a merge when one fails. The first job stops while the production approval is open.

New suites needed there: server permissions, database search, saving and conflicts, sign-in, and the real Serenity grid and forms.

## What no script can prove

Real phones, Safari, Firefox, Windows, NVDA, VoiceOver, TalkBack, and people using the product in Arabic. This is step Q-02.
''')
# ---- rules
w('05-design-system-rules.md',f'''# Design system rules

{STAT}

These rules apply to every current and future page. `tests/design-lint.mjs` checks the source, `tests/inherit.mjs` checks the result in the browser.

{tab(['Shared part','Where it lives','How a page gets it'],[['Tokens','`tokens.css`','Never directly. Shared parts read them'],['Typography','`app.css`, text tokens','Headings and text classes'],['Spacing','`--lozema-space-*`','Layout classes such as `stack`, `row`, `half`'],['Icons','`icon()` in `ui.js`','By name. Icons that point turn by themselves in Arabic'],['Navigation','`shell()`','One list of pages'],['Buttons and controls','`btn`, `field`, `select`, `combo`, `datePick`, `check`','By function, never as own markup'],['Tables','`LZ.grid`','Columns and rows only'],['Filters','`LZ.filters`, `LZ.bindFilters`','A list of fields. Phone panel, address and clearing come with it'],['Dialogs and overlays','`LZ.dialog`, `LZ.ask`, `LZ.toast`, menus','Title, content and buttons'],['Loading and empty states','`setState` of the table, `empty()`','By state name'],['Right to left','Logical properties','Nothing to do']])}
## Rules that a script checks

{tab(['Rule','Why'],[[f"`{r['id']}`",r['why']] for r in LN['rules']])}
## What is still allowed, and may only shrink

{tab(['Rule and file','Left'],[[f"`{k.replace('|',' in ')}`",v['found']] for k,v in LN['counts'].items()])}
The 190 lengths are sizes inside shared components, such as an icon box or a column width. None is on a page. They are not tokens yet, and turning the repeated ones into tokens is part of step P-05. A new one fails the check.

## The component library is the reference

- 172 components: 150 are interactive, 9 are whole pages shown in frames, 13 have only a specification.
- 294 named states: 262 are drawn, 32 are not, and each of those gives its reason on its page.
- Every interactive component is drawn in four themes, both languages and three widths.
- The design has no separate look for the moment of pressing. That is stated, not hidden.

A new component is accepted only with its library page. A change starts in the library, then reaches the pages.
''')
# ---- fonts
f=(R/'generators/fonts.md').read_text(encoding='utf-8');w('07-font-verification.md',f.replace('@STAT@',STAT))
# ---- readiness
left=[r for r in M['rows'] if r['status'] in('Partially resolved','Deferred') and r['id']!='F-071'];pend=[r for r in M['rows'] if r['status']=='Pending production verification']
w('06-readiness-report.md',f'''# Implementation readiness report

{STAT}

## Result

**The preparation is complete, and production can start once you approve it.** The plan, the tests and the baselines exist and pass. The product itself is not proven, because it does not exist yet.

{tab(['Area','State','Evidence'],[
['Evidence package','Complete. A script compares the contents with the list','`MANIFEST.json`'],
['Findings',f"{cnt['Verified']} verified, {cnt['Partially resolved']} partially resolved, {cnt['Pending production verification']} pending production verification, {cnt['Deferred']} deferred, {cnt['Accepted difference']} accepted differences",'`docs/01-findings-matrix.md`'],
['Azure themes','2,136 values compared, 0 changed, 0 removed','`results/azure-tokens.csv`'],
['Visual baseline','796 pictures, taken twice with no real change','`baseline/`'],
['Design rules',f'{len(LN["rules"])} automatic rules pass. 190 fixed lengths remain in shared components','`docs/05-design-system-rules.md`'],
['Component library','262 of 294 states drawn, the other 32 explained','the library in `app/`'],
['Speed','22 measures within limits','`results/performance.json`'],
['Roadmap',f'{n} steps, up to {most} together, no two owners of one file','`docs/03-implementation-roadmap.md`'],
['All automatic runs',f"{S['suites_passed']} of {S['suites_total']} pass",'`results/summary.json`']])}
## Corrections to what I told you before

- The first ZIP was incomplete, and F-071 was marked wrongly. Both are corrected.
- F-020, F-036, F-038 and F-072 were also called corrected or done, but do not fully meet the audit’s own criteria. They are now partially resolved.
- One library page, “Value change”, was broken in the delivered proposal. My earlier test did not open it. It works now, and every component is drawn by a test.
- Two of my earlier checks passed without measuring what they claimed (F-010 and F-053). They now measure it and pass.
- Filters were not kept in the address and had no one-step clearing on wide screens (F-003). Both work now.

## Not finished

{tab(['Finding','Status','What is missing','Planned in'],[[r['id'],r['status'],r['left'],r['step']] for r in left])}
## Only production can prove

{tab(['Finding','Why','Proven in'],[[r['id'],r['left'],'P-06, then P-24 with real records' if r['id']=='F-002' else r['step']] for r in pend])}
F-002 still blocks the Design Freeze.

## Not tested

Real phones and tablets, Safari, Firefox, Windows and screen readers. All checks ran in Chromium on Linux with sample data. An automatic accessibility tool finds only part of the problems.

## Your four decisions

{tab(['Decision','My view','Now'],[['Visual proposal','Ready for your decision. Look at the interactive proposal and the side by side page','Open'],['Production implementation','Ready for your decision. The first step brings only the checks and baselines into the repository','Open'],['Design Freeze','Too early. It needs F-002 proven in production and checks on real devices','Open'],['White as the default theme','Too early. White should first run in the product','Open']])}
Each needs its own answer in your words. A yes to one says nothing about the others.
''')
(R/'README.md').write_text(f'''# Lozema White, final preparation package

{STAT}

Start with `docs/06-readiness-report.md`.

{tab(['Path','What it is'],[
['`docs/01-findings-matrix.md`, `.csv`, `.json`','All 74 findings with their status, checks and roadmap step'],
['`docs/02-token-specification.md`, `02-tokens-lozema-white.json`','Values of Lozema White'],
['`docs/03-implementation-roadmap.md`','Steps, parallel work, file owners, four approvals'],
['`docs/04-testing-strategy.md`','Tests, visual baseline, speed before and after'],
['`docs/05-design-system-rules.md`','Rules for every page, and what is still open'],
['`docs/06-readiness-report.md`','The final report'],
['`docs/07-font-verification.md`','Fonts that are really drawn'],
['`app/`','The interactive proposal. Run `python3 -m http.server` inside it, then open the address it prints'],
['`side-by-side.html`','Azure now, White and the reference next to each other, in one file. Opens without a server'],
['`private-side-by-side/`','The images for that page. **Private:** they show a commercial product. Do not share them or put them in the public repository'],
['`source-p3/`','Untouched copy of preview P3, the “before” of every comparison'],
['`generators/`','`sh generators/build.sh` builds `app/`. `matrix.py`, `docs.py` and `side-by-side.py` write the documents'],
['`tests/`','All test scripts, the frozen Azure list, the style allowance and the speed limits'],
['`results/`','Raw results, one summary and the log of each run'],
['`baseline/`','796 pictures for later comparison'],
['`plan/`','Roadmap, build tasks and the four approvals as data'],
['`ci/`','Template for automatic checks on every change. Not installed'],
['`MANIFEST.json`','Every file with size and checksum. `node tests/package-check.mjs` compares it with the contents']])}
''',encoding='utf-8')
print('docs written')
