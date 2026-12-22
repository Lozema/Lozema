"""Adds Haly to app/. Every edit must find its text exactly once, so a changed base stops the build instead of giving a half theme."""
import json, os, re, runpy
from urllib.parse import quote
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); A = os.path.join(ROOT, 'app')
S = runpy.run_path(os.path.join(HERE, 'haly.tokens.py')); P, SEM, COMP, SCRIM = S['PRIMITIVES'], S['SEMANTIC'], S['COMPONENT'], S['SCRIM']
read = lambda f: open(os.path.join(A, f), encoding='utf-8').read()
def write(f, s): open(os.path.join(A, f), 'w', encoding='utf-8').write(s)
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:120]); return s.replace(a, b)

# ---- tokens.css: append, never edit
css = read('assets/tokens.css'); white = re.search(r'\[data-lz-theme=lozema-white\]\{\n(.*?)\n\}', css, re.S)[1]
rows = re.findall(r'--lozema-([a-z0-9-]+):([^;]+);', white); names = [n for n, _ in rows]
GEOMETRY = re.compile(r'^(nav-active-weight|nav-section-(size|case)|icon-(header|nav|nav-stroke)|check-size|notes-width|radius-.*|ring-width|shadow.*)$')
geometry = [(n, v) for n, v in rows if GEOMETRY.match(n)]; glow = [n for n in names if 'glow' in n]
missing = [n for n in names if n not in SEM and not GEOMETRY.match(n) and n not in glow]; extra = [n for n in SEM if n not in names]
assert not missing and not extra, (missing, extra); assert not [n for n in COMP if '--lozema-' + n + ':' in css], 'component token exists already'
line = lambda n, v: f'  --lozema-{n}:{v};'
out = '\n/* Haly, made by haly-theme/src/build.py from haly.tokens.py. Do not edit here. */\n:root{' + ' '.join(f'--lozema-{n}:{v[0]};' for n, v in P.items()) + '}\n'
out += '/* component tokens: outside Haly each one is the token its component used before */\n:root,[data-lz-theme]{\n' + '\n'.join(line(n, v[1]) for n, v in COMP.items()) + '\n}\n'
val = lambda p: p if p == 'transparent' else f'var(--lozema-{p})'
out += '[data-lz-theme=haly]{\n  color-scheme:light;\n' + '\n'.join(line(n, val(SEM[n][0])) for n in names if n in SEM) + '\n' + '\n'.join(line(n, v[0]) for n, v in COMP.items()) + '\n' + line('scrim', SCRIM[0]) + '\n' + line('page-glow', 'none') + '\n  /* sizes, corners and shadows: the values of Lozema White */\n' + '\n'.join(line(n, v) for n, v in geometry) + '\n}\n[data-lz-theme=haly]:lang(ar){--lozema-caption-size:.8125rem;}\n'
# Haly Red: Haly plus the values of haly-red.tokens.py
R = runpy.run_path(os.path.join(HERE, 'haly-red.tokens.py')); RP, RS, RC = R['PRIMITIVES'], R['SEMANTIC'], R['COMPONENT']; ALL = {**P, **RP}
assert not [t for t in RS if t not in SEM] and not [t for t in RC if t not in COMP] and not [p for p in [*RS.values(), *RC.values()] if p != 'transparent' and p not in ALL]
assert not [p for p in RP if p not in RS.values() and p not in RC.values() and '{' + p + '}' not in R['RULES']], 'unused primitive'
red = {n: RS.get(n, SEM[n][0]) for n in names if n in SEM}
out += '/* Haly Red, from haly-red.tokens.py */\n:root{' + ' '.join(f'--lozema-{n}:{v[0]};' for n, v in RP.items()) + '}\n'
out += '[data-lz-theme=haly-red]{\n  color-scheme:light;\n' + '\n'.join(line(n, val(v)) for n, v in red.items()) + '\n' + '\n'.join(line(n, val(RC[n]) if n in RC else v[0]) for n, v in COMP.items()) + '\n' + line('scrim', SCRIM[0]) + '\n' + line('page-glow', 'none') + '\n' + '\n'.join(line(n, v) for n, v in geometry) + '\n}\n[data-lz-theme=haly-red]:lang(ar){--lozema-caption-size:.8125rem;}\n'
write('assets/tokens.css', css + out)

# ---- app.css: eight places read a component token instead of the general one
s = read('assets/app.css')
btn = re.search(r'^\.btn\{display:inline-flex.*$', s, re.M)[0]
new = once(once(btn, 'border:1px solid var(--lozema-border-default)', 'border:1px solid var(--lozema-button-border)'), 'color:var(--lozema-text-primary)', 'color:var(--lozema-button-text)')
s = once(s, btn, new + '\n.btn:not(.main,.danger,.quiet,.bad,.search-btn,:disabled,[aria-disabled=true],[aria-pressed=true],.addon>*):hover{background:var(--lozema-button-hover-bg);color:var(--lozema-button-hover-text)}.btn.quiet,.addon>.btn{--lozema-button-text:var(--lozema-text-primary);--lozema-button-icon:var(--lozema-icon-button)}')
s = once(s, '.btn>.icon{color:var(--lozema-icon-button)}', '.btn>.icon{color:var(--lozema-button-icon)}')
s = once(s, '.input[aria-invalid=true]:focus-visible{box-shadow:0 0 0 var(--lozema-ring-width) var(--lozema-ring-field)}', '.input[aria-invalid=true]:focus-visible{box-shadow:0 0 0 var(--lozema-ring-width) var(--lozema-ring-field-invalid)}')
s = once(s, '.search-btn{justify-content:flex-start;color:var(--lozema-text-muted);', '.search-btn{justify-content:flex-start;background:var(--lozema-header-search-bg);color:var(--lozema-header-search-text);')
s = once(s, 'calc(100% - 440px));border-color:var(--lozema-border-default)}', 'calc(100% - 440px));border-color:var(--lozema-header-search-border)}.search-btn kbd{color:var(--lozema-header-search-key)}')
s = once(s, '.search-btn:hover{border-color:var(--lozema-text-muted)}', '.search-btn:hover{border-color:var(--lozema-header-search-edge-hover)}')
# the owner's logo: white on its own red box, the same in every theme. It is not a color token, so no theme changes its values.
svg = lambda f: 'url("data:image/svg+xml,' + quote(open(os.path.join(HERE, f), encoding='utf-8').read().strip(), safe=" =:/'(),") + '")'
L = 'html[data-lz-theme] .brand'
s += f'''
/* Logo, made by haly-theme/src/build.py from logo.svg and logo-mark.svg. Its red is the red of the supplied picture. Phones and tablets show the L alone. */
{L}{{--logo:{svg('logo.svg')};--logo-mark:{svg('logo-mark.svg')}}}
{L} span{{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}
{L} i{{inline-size:129px;block-size:32px;border-radius:var(--lozema-radius-md);background:#e31f01;forced-color-adjust:none}}
html[data-lz-theme] .top .brand{{align-self:stretch;flex:none}}
html[data-lz-theme] .top .brand i{{inline-size:139px;block-size:100%;border-radius:0}}
html[data-lz-theme] .top .brand:focus-visible{{outline-color:#fff;outline-offset:-5px}}
{L} i::after{{inline-size:107px;block-size:18px;border:0;transform:none;background:#fff;-webkit-mask:var(--logo) center/contain no-repeat;mask:var(--logo) center/contain no-repeat}}
@media (max-width:1199px){{{L} i{{inline-size:32px}}html[data-lz-theme] .top .brand i{{inline-size:48px}}{L} i::after{{inline-size:22px;block-size:20px;-webkit-mask-image:var(--logo-mark);mask-image:var(--logo-mark)}}}}
'''
s += '''/* back to the previous page: an arrow before the logo, against the reading direction */
#back-b .icon{rotate:180deg}#back-b:disabled{opacity:.4;background:none!important}
@media (max-width:359px){.top{padding-inline:4px}.top .btn.icon-only:not(.pop *),.top .search-btn{inline-size:40px}}
'''
s += '/* Haly Red: the parts that no shared token reaches */' + re.sub(r'\{(hr?-[a-z0-9-]+)\}', r'var(--lozema-\1)', R['RULES']).replace('T:dir', '[data-lz-theme=haly-red]:dir').replace('T ', '[data-lz-theme=haly-red] ')
write('assets/app.css', s)
s = read('assets/states.css')
s = once(s, '.search-btn.fx-hover{border-color:var(--lozema-text-muted)}', '.search-btn.fx-hover{border-color:var(--lozema-header-search-edge-hover)}')
s = once(s, '.input[aria-invalid=true].fx-focus{box-shadow:0 0 0 var(--lozema-ring-width) var(--lozema-ring-field)}', '.input[aria-invalid=true].fx-focus{box-shadow:0 0 0 var(--lozema-ring-width) var(--lozema-ring-field-invalid)}')
s = once(s, '\n.btn.quiet.fx-hover{', '\n.btn.fx-hover:not(.main,.danger,.quiet,.search-btn,.bad){background:var(--lozema-button-hover-bg);color:var(--lozema-button-hover-text)}\n.btn.quiet.fx-hover{')
write('assets/states.css', s)

# ---- default theme, before the first paint and in the preferences. A saved choice always wins.
h = read('index.html')
h = once(h, '<html lang="ar" dir="rtl" data-lz-theme="lozema-white"', '<html lang="ar" dir="rtl" data-lz-theme="haly"')
h = once(h, "if (!/^(azure-|lozema-white$)/.test(p.theme || '')) p.theme = old[p.theme] || 'lozema-white';", "if (!/^(azure-|lozema-white$|haly$|haly-red$)/.test(p.theme || '')) p.theme = old[p.theme] || 'haly';")
h = once(h, '<title>Lozema product page pilot</title>', '<title>Lozema, Haly theme</title>')
h = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="Interactive preview of Haly and Haly Red, two color themes of an Arabic-first admin design system, with sample data: dashboard, products, orders, users, audit log, settings, dialogs and component library, in Arabic and English, beside the existing themes. A proposal, not in production.">', h)
h = once(h, "'#product-1'", "'#dashboard'"); h = once(h, "location.hash = 'product-1'", "location.hash = 'dashboard'"); write('index.html', h)
u = read('assets/ui.js')
u = once(u, "/* The product default does not change in this proposal. White only opens first here because it is what is being reviewed. */", "/* The product default does not change here. Haly opens first in this preview because it is what is being reviewed. */")
u = once(u, "PLANNED_DEFAULT_THEME = 'lozema-white'", "PLANNED_DEFAULT_THEME = 'haly'"); u = once(u, "lang: 'ar', theme: 'lozema-white'", "lang: 'ar', theme: 'haly'"); write('assets/ui.js', u)

# ---- theme list: settings, header menu, comparison page and library read it
a = read('assets/app.js')
a = once(a, "const THEMES = () => [['lozema-white',", "const THEMES = () => [['haly', T('هالي', 'Haly'), 'palette', T('ثيم تيل داكن الرأس. الافتراضي في هذه المعاينة فقط.', 'Teal theme with a dark header. The default in this preview only.')], ['haly-red', T('هالي ريد', 'Haly Red'), 'palette', T('نسخة من هالي بألوان تطبيق أورنيف.', 'A copy of Haly in the colors of the Ornev app.')], ['lozema-white',")
a = once(a, "T('لوزيما أزور الواضح، وهو افتراضي المنتج حتى توافق على الأبيض', 'Lozema Azure Accessible, the product default until you approve White')", "T('هالي في هذه المعاينة. افتراضي المنتج لم يتغير: لوزيما أزور الواضح', 'Haly in this preview. The product default has not changed: Lozema Azure Accessible')")
# back button in the header. The trail holds only pages of this visit, so it never leaves the app; without one it goes to the dashboard. The unsaved changes question still comes first.
a = once(a, '''<a class="brand" href="#dashboard" aria-label="Lozema">''', '''${ibtn('arrow', T('الرجوع إلى الصفحة السابقة', 'Back to the previous page'), { id: 'back-b', a: 'data-act="back"' })}<a class="brand" href="#dashboard" aria-label="Lozema">''')
a = once(a, "const shell = () => {\n", "let trail = null;\nconst paintBack = () => { trail ??= [lastHash]; const b = $('#back-b'); if (b) b.disabled = trail.length < 2 && route.name === 'dashboard'; };\nconst moved = (from, to) => { trail ??= [from]; trail[trail.length - 1] = from; if (from === 'sign-in' || to === 'sign-in') trail = [to]; else if (trail.at(-2) === to) trail.pop(); else if (from !== to) trail.push(to); };\nconst shell = () => {\n")
a = once(a, "$('#user-b').innerHTML = avatar(ME.name);", "paintBack(); $('#user-b').innerHTML = avatar(ME.name);")
a = once(a, "route = next; lastHash = next.hash; $('dialog.drawer')?.shut?.('x'); render(true);", "moved(lastHash, next.hash); route = next; lastHash = next.hash; $('dialog.drawer')?.shut?.('x'); render(true); paintBack();")
a = once(a, "  palette: () => palette(),", "  back: () => { if (trail.length > 1) history.back(); else go('dashboard'); },\n  palette: () => palette(),")
write('assets/app.js', a)
l = read('assets/library.js'); l = once(l, "'FND-01': [{ t: 'lozema-white' },", "'FND-01': [{ t: 'haly' }, { t: 'haly-red' }, { t: 'lozema-white' },"); write('assets/library.js', l)

# ---- the same tokens as data
ref = lambda p: {'value': 'transparent'} if p == 'transparent' else {'primitive': p, 'value': P[p][0]}
var = lambda v: ref(v[len('var(--lozema-'):-1])
json.dump({'theme': 'haly', 'name': 'Haly', 'primitives': {n: {'value': v, 'kind': k, 'role': r} for n, (v, k, r) in P.items()}, 'semantic': {n: {**ref(p), 'role': r} for n, (p, r) in SEM.items()}, 'component': {n: {**var(v), 'otherThemes': o, 'role': r} for n, (v, o, r) in COMP.items()}, 'scrim': {'value': SCRIM[0], 'role': SCRIM[1]}, 'sharedWithWhite': dict(geometry)}, open(os.path.join(ROOT, 'haly.tokens.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'theme': 'haly-red', 'name': 'Haly Red', 'copyOf': 'haly', 'primitives': {n: {'value': v, 'kind': k, 'role': r} for n, (v, k, r) in RP.items()}, 'semantic': {n: {'primitive': p, 'value': 'transparent' if p == 'transparent' else ALL[p][0], 'role': SEM[n][1], 'kept': n not in RS} for n, p in red.items()}, 'component': {n: {'primitive': RC[n], 'value': 'transparent' if RC[n] == 'transparent' else ALL[RC[n]][0], 'role': COMP[n][2]} for n in COMP}, 'rules': R['RULES'].strip().split('\n')}, open(os.path.join(ROOT, 'haly-red.tokens.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'Haly Red: {len(RP)} primitives, {len(RS)} semantic and {len(RC)} component tokens of its own, {len(red) - len(RS)} kept from Haly')
print(f'built app/: {len(P)} primitives, {len(SEM)} semantic and {len(COMP)} component tokens, {len(geometry)} sizes shared with White')
