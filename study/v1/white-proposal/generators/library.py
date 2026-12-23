"""Fourth build step: turns the component library into the visual reference.
Adds library.js (all states, themes, languages, sizes), states.css (hover and focus drawn on demand, copied from the real rules)
and the small hooks they need. Every change is asserted."""
import re,json
from pathlib import Path
R=Path(__file__).resolve().parents[1];A=R/'app/assets'
rd=lambda n:(A/n).read_text(encoding='utf-8')
def wr(n,s):(A/n).write_text(s,encoding='utf-8')
def sub(n,pairs):
    s=rd(n)
    for a,b in pairs:assert s.count(a)==1,(n,s.count(a),a[:80]);s=s.replace(a,b)
    wr(n,s)
wr('library.js',(R/'generators/library-page.js').read_text(encoding='utf-8'))
sub('ui.js',[
 ("digits: 'latn', hijri: false, collapsed: false, week: '0' }, LZ_BOOT);","digits: 'latn', hijri: false, collapsed: false, week: '0' }, LZ_BOOT);\n/* a page shown inside a frame of the component library takes its language and theme from the address and saves nothing */\nLZ.frame = (q => q.get('frame') ? Object.fromEntries(q) : null)(new URLSearchParams(location.search)); if (LZ.frame) Object.assign(LZ.prefs, { lang: LZ.frame.lang === 'en' ? 'en' : 'ar', theme: LZ.frame.theme || LZ.prefs.theme, contrast: false, device: false });"),
 ("LZ.save = () => { try {","LZ.save = () => { if (LZ.frame) return; try {"),
 ("  (scope || document.body).append(d); let res = '';","  (LZ.still || scope || document.body).append(d); let res = '';"),
 ("  if (!$('dialog:modal')) { const h","  if (LZ.still) { d.classList.add('still'); d.setAttribute('open', ''); LZ.enhance(d); onOpen?.(d); return; }\n  if (!$('dialog:modal')) { const h"),
 ("  draw(); return api;\n","  draw(); if (el.closest('main') && !el.closest('.scope,dialog')) LZ.lastGrid = api; return api;\n"),
])
sub('catalog.js',[("LZ.enhance(sc); dm.m?.(sc, state); const p","LZ.enhance(sc); dm.m?.(sc, state); LZ.ownRadios(sc); const p"),("${change({ old: '1,120.00', now: '1,090.00' })}","${diff('1,120.00', '1,090.00')}"),("${change({ old: T('مسودة', 'Draft'), now: T('متاح', 'On sale') })}","${diff(T('مسودة', 'Draft'), T('متاح', 'On sale'))}")])
h=(R/'app/index.html').read_text(encoding='utf-8')
a='<script src="assets/catalog.js"></script>';assert h.count(a)==1
h=h.replace(a,a+'\n<script src="assets/library.js"></script>')
m=re.search(r'<link[^>]*app\.css[^>]*>',h);assert m
h=h.replace(m.group(0),m.group(0)+'\n'+m.group(0).replace('app.css','states.css'))
(R/'app/index.html').write_text(h,encoding='utf-8')
# states.css: the hover and focus rules again, with classes in place of the pointer and the keyboard
c=re.sub(r'/\*.*?\*/','',rd('app.css'),flags=re.S);out=[]
def rules(s):
    i=0
    while i<len(s):
        j=s.find('{',i)
        if j<0:break
        d=1;k=j+1
        while d:d+={'{':1,'}':-1}.get(s[k],0);k+=1
        yield s[i:j].strip(),s[j+1:k-1];i=k
def walk(s,wrap=''):
    for sel,body in rules(s):
        if sel.startswith('@'):
            if sel.startswith(('@media','@container','@supports')) and 'hover: none' not in sel:
                walk(body,sel)
            continue
        if re.search(r':hover|:focus',sel):
            n=sel.replace(':hover','.fx-hover').replace(':focus-visible','.fx-focus').replace(':focus-within','.fx-within').replace(':focus','.fx-focus')
            t=n+'{'+body+'}';out.append(wrap+'{'+t+'}' if wrap else t)
walk(c)
wr('states.css','/* Made by generators/library.py from app.css. Do not edit. Used only by the component library. */\n'+'\n'.join(out)+'\n')
print('hover and focus rules copied:',len(out))
