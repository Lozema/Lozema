"""Writes side-by-side.html. White pictures come from side-by-side.mjs (private-side-by-side/raw), the others are kept in private-side-by-side/img."""
import re,html,glob,os,json
from PIL import Image
import base64
from pathlib import Path
e=html.escape
P=Path(__file__).resolve().parents[1];R=str(P/'private-side-by-side')+'/'
def inl(t):
 t=e(t);t=re.sub(r'`([^`]+)`',r'<code>\1</code>',t);t=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',t);t=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'<a href="\2">\1</a>',t)
 t=re.sub(r'(?<![\w&])#([0-9A-F]{6})\b',r'<i class="d" style="background:#\1"></i>#\1',t)
 t=re.sub(r'\b(F-\d{3})\b',r'<a href="#\1">\1</a>',t)
 return t
def md(t):
 o=[];L=t.split('\n');i=0
 while i<len(L):
  l=L[i]
  if l.startswith('|'):
   T=[]
   while i<len(L) and L[i].startswith('|'):T.append([c.strip().replace('\\|','|') for c in re.split(r'(?<!\\)\|',L[i])[1:-1]]);i+=1
   h=T[0];n=len(h);head='' if not any(h) else '<thead><tr>'+''.join(f'<th>{inl(c)}</th>' for c in h)+'</tr></thead>'
   o.append(f'<div class="scroll"><table class="{"wide" if n>5 else ""}">{head}<tbody>'+''.join('<tr>'+''.join(f'<td>{inl(c)}</td>' for c in r)+'</tr>' for r in T[2:])+'</tbody></table></div>');continue
  m=re.match(r'(#{1,3}) (.*)',l)
  if m:
   if len(m[1])>1:o.append(f'<h4>{inl(m[2])}</h4>')
  elif re.match(r'\s*(-|\d+\.) ',l):
   tag='ol' if re.match(r'\d',l) else 'ul';o.append(f'<{tag}>')
   while i<len(L) and re.match(r'\s*(-|\d+\.) ',L[i]):o.append('<li>'+inl(re.sub(r'^\s*(-|\d+\.) ','',L[i]))+'</li>');i+=1
   o.append(f'</{tag}>');continue
  elif l.startswith('> '):o.append(f'<blockquote>{inl(l[2:])}</blockquote>')
  elif l.strip() and l!='---':o.append(f'<p>{inl(l)}</p>')
  i+=1
 return '\n'.join(o)
SC=[('Main pages',[('dashboard','Dashboard',1,'White cards keep the figure readable and carry a visible link. The reference tints its cards in blue and green, which this proposal does not copy.'),('products','Products',0,'Filters in one row, totals and pages always in view.'),('orders','Orders',1,'The reference and White both scroll the rows inside the table. White keeps status tabs and day-month-year dates.'),('users','Users and roles',0,'New search, role, status and two-factor filters.'),('audit','Audit log',1,'Activity is closed at first (D9). The reference opens with the chart and shows fewer rows.'),('settings','Settings',0,'Same structure, White colors.')]),
('Navigation and search',[('collapsed','Collapsed navigation',1,'White shows an icon for every page. Azure now shows only the two areas.'),('search-results','Search',1,'Fixed top edge, marked letters, results in both languages.'),('scrolled','Orders after scrolling',0,'The column names stay visible in White and in the reference. In Azure now they scroll away.')]),
('Popups and forms',[('notifications','Notifications',0,'The count now sits inside the bell button.'),('dropdown','Dropdown in a form',0,'Field border #8A8A8A (D1). The reference uses #B2B2B2.'),('dialog','Form dialog',0,'Main button #171717 (D2), radius 10px, softer shadow.'),('profile','Profile menu',0,'Neutral hover in place of blue.'),('selected','Selected rows',0,'Blue stays the color of selection.')]),
('Tablet and phone',[('tablet-landscape','Tablet, 1024 × 768',0,'Rail only between 992 and 1199px (D7).'),('tablet','Tablet, 768 × 1024',0,'The page scrolls, column names and totals follow.'),('mobile','Phone, orders',1,'Search and one filter button in a row.'),('mobile-dash','Phone, dashboard',1,'Same cards, one per row.'),('mobile-nav','Phone, menu',0,'Full height menu with its own title.')]),
('Wide screen',[('wide','1920 × 1080',0,'Content starts at the same gap as on smaller screens.')])]
def im(p,n):
    o=R+'img/'+n+'.jpg'
    if n.startswith('W-'):
        i=Image.open(p).convert('RGB');W=1500 if i.width>1600 else i.width
        if i.width>W:i=i.resize((W,round(i.height*W/i.width)),Image.LANCZOS)
        i.save(o,quality=80)
    return 'img/'+n+'.jpg'
body='';nav=''
for g,L in SC:
    sid=re.sub(r'\W+','-',g.lower());nav+=f'<a href="#{sid}">{g}</a>';body+=f'<section id="{sid}"><h2>{g}</h2>'
    for k,t,ar,note in L:
        for s,l in (('','English'),('-ar','Arabic')) if ar else (('','English'),):
            f=''.join(f'<figure><figcaption>{c}</figcaption><a href="{im(p,x+k+s)}" target="_blank" rel="noopener"><img loading="lazy" src="img/{x+k+s}.jpg" alt="{e(t)}, {l}, {c}"></a></figure>' for x,c,p in (('L-','Lozema Azure, now',''),('W-','Lozema White, proposed',f'{R}raw/W-{k}{s}.jpg'),('R-','Measured reference','')))
            body+=f'<article class="{"tall" if k.startswith("mobile") or k=="tablet" else ""}"><h3>{t}{", Arabic" if s else ""}</h3>'+(f'<p>{e(note)}</p>' if not s else '')+f'<div class="tri">{f}</div></article>'
    body+='</section>'
extra=''.join(f'<figure><figcaption>{c}</figcaption><a href="{im(f"{R}raw/W-{k}.jpg","W-"+k)}" target="_blank" rel="noopener"><img loading="lazy" src="img/W-{k}.jpg" alt="{c}"></a></figure>' for k,c in (('flyout','White, page list opened from the rail'),('activity-ar','White, activity chart open in Arabic'),('users-ar','White, users in Arabic')))
body+=f'<section id="more"><h2>More White screens</h2><div class="tri">{extra}</div></section>'
D=lambda n,t:f'<section id="{n[:2]}"><details><summary><h2>{t}</h2></summary><div class="doc">{md(open(P/"docs"/n,encoding="utf-8").read().split(chr(10),1)[1])}</div></details></section>'
docs=''.join(D(n,t) for n,t in (('06-readiness-report.md','Readiness report'),('01-findings-matrix.md','Findings matrix, all 74 findings'),('02-token-specification.md','Token specification'),('03-implementation-roadmap.md','Implementation roadmap'),('04-testing-strategy.md','Testing strategy, visual baseline and speed'),('05-design-system-rules.md','Design system rules'),('07-font-verification.md','Fonts')))
docs=re.sub(r'<a href="#(F-\d+)">\1</a>',r'\1',docs)
nt=['Real phones and tablets. Sizes were emulated in Chromium.','Safari, Firefox and Windows.','Screen readers. Names, roles and contrast were checked by an automatic tool and by keyboard.','A right to left scrollbar on the left side, as some systems draw it.','Server permissions for search results, because the proposal has sample data only.']
cnt=json.load(open(P/'docs/01-findings-matrix.json'))['counts']
page=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lozema White: side by side</title><meta name="claude:search" content="Private comparison of Lozema Azure, the proposed Lozema White and the measured reference, with findings matrix, tests and roadmap."><style>
:root{{--t:#171717;--s:#4f4f4f;--l:#ebebeb;color-scheme:light}}*{{box-sizing:border-box}}html{{scroll-behavior:smooth;scroll-padding-top:60px}}body{{margin:0;background:radial-gradient(620px 260px at 0 0,rgb(0 101 255/.05),transparent 72%) #fafafa;color:var(--t);font:15px/1.6 system-ui,sans-serif}}
nav{{position:sticky;top:0;z-index:2;display:flex;gap:4px;overflow-x:auto;background:#fafafa;border-bottom:1px solid var(--l);padding:8px max(16px,calc(50vw - 760px))}}nav a{{white-space:nowrap;padding:6px 10px;border-radius:6px;color:var(--s);text-decoration:none;font-size:14px}}nav a:hover{{background:#e5e5e5;color:var(--t)}}
main{{max-width:1560px;margin:auto;padding:24px 20px 64px}}h1{{font-size:28px;line-height:1.25;margin:16px 0 8px}}h2{{font-size:21px;margin:40px 0 8px}}h3{{font-size:16px;margin:24px 0 4px}}h4{{font-size:15px;margin:24px 0 8px}}p{{margin:0 0 10px;max-width:80ch;color:var(--s)}}a{{color:#0057db}}
.state{{background:#fff;border:1px solid var(--l);border-radius:6px;padding:16px 20px;max-width:900px}}.state p:last-child{{margin:0}}
.tri{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}.tall .tri{{max-width:1050px}}figure{{margin:0;min-width:0}}figcaption{{font-size:13px;font-weight:600;padding:6px 0}}img{{width:100%;height:auto;display:block;border:1px solid #c9c9c9;border-radius:6px;background:#fff}}a:focus-visible,summary:focus-visible{{outline:2px solid #0065ff;outline-offset:2px}}
details{{background:#fff;border:1px solid var(--l);border-radius:6px;margin-top:12px}}summary{{cursor:pointer;padding:12px 16px}}summary h2{{display:inline;font-size:17px;margin:0}}.doc{{padding:0 16px 16px}}.scroll{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:14px}}th,td{{text-align:start;vertical-align:top;padding:7px 10px;border-bottom:1px solid var(--l)}}td{{min-width:90px}}th{{background:#f7f7f7}}code{{font-size:13px;overflow-wrap:anywhere}}.d{{display:inline-block;width:12px;height:12px;border:1px solid #8a8a8a;border-radius:3px;margin-inline-end:4px;vertical-align:-1px}}li{{margin-bottom:4px}}
@media(max-width:760px){{.tri{{grid-template-columns:1fr}}.tall .tri{{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}.tall figcaption{{font-size:12px}}}}</style></head><body><nav aria-label="Sections">{nav}<a href="#06">Report</a><a href="#01">Findings</a><a href="#03">Roadmap</a><a href="#04">Tests</a><a href="#05">Rules</a><a href="#open">Not tested</a></nav><main>
<h1>Lozema White, side by side</h1><div class="state"><p><b>Proposal, nothing is approved.</b> The visual proposal, production, the Design Freeze and White as the default are four separate decisions, all open. The repository and preview P3 were not touched.</p><p>{cnt['Verified']} of 74 findings are verified in the proposal, {cnt['Partially resolved']} are partially resolved, {cnt['Pending production verification']} wait for production, {cnt['Deferred']} is deferred and {cnt['Accepted difference']} are accepted differences. Every screen below shows sample data. Select an image to open it large.</p><p>This page holds screenshots of a commercial product for your private review. Please do not share it.</p></div>
{body}{docs}<section id="open"><h2>Not tested</h2><ul>{''.join(f'<li>{x}</li>' for x in nt)}</ul></section></main></body></html>'''
page=re.sub(r'<a href="img/[^"]+" target="_blank" rel="noopener">(<img[^>]+>)</a>',r'\1',page).replace(' Select an image to open it large.','')
page=re.sub(r'src="(img/[^"]+)"',lambda m:'src="data:image/jpeg;base64,'+base64.b64encode(open(R+m[1],'rb').read()).decode()+'"',page)
(P/'side-by-side.html').write_text(page,encoding='utf-8');print('side-by-side.html',round(len(page)/1e6,1),'MB')
