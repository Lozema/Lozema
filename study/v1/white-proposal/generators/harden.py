"""Third build step: no raw color, radius or type size outside tokens.css, and no fixed style attribute in any page.
Runs on the output of css.py and js.py. Every change is asserted, so a changed source stops the build."""
import re
from pathlib import Path
A=Path(__file__).resolve().parents[1]/'app/assets'
rd=lambda n:(A/n).read_text(encoding='utf-8')
def wr(n,s):(A/n).write_text(s,encoding='utf-8')
v=lambda k:f'var(--lozema-{k})'
# ---- stylesheet
c=rd('app.css')
def r(a,b,n=None):
    global c
    k=c.count(a);assert k and (n is None or k==n),(k,a);c=c.replace(a,b)
r('background:rgb(0 0 0/.28)','background:'+v('scrim'),1)
r('color:#fff','color:'+v('text-on-status'))
r('background:rgb(255 255 255/.12)','background:'+v('hover-on-status'),1)
r('box-shadow:0 2px 6px -1px rgb(16 24 40/.12)','box-shadow:'+v('shadow-head'),1)
for a,b in (('12px','caption-size'),('1rem','section-size'),('1.125rem','dialog-title-size'),('15px','title-sm-size'),('13px','label-size'),('11px','micro-size'),('10px','tiny-size')):r('font-size:'+a,'font-size:'+v(b))
for a,b in (('99px','full'),('3px 3px 0 0',None),('8px','lg'),('6px','md'),('4px','sm'),('2px','xs')):
    c=re.sub(r'border-radius:'+re.escape(a)+r'(?=[;}])','border-radius:'+(v('radius-'+b) if b else f"{v('radius-sm')} {v('radius-sm')} 0 0"),c)
r('padding-left:var(--bar-l,0px);padding-right:var(--bar-r,0px)','/* lint-ok: a scrollbar has a physical side */padding-left:var(--bar-l,0px);padding-right:var(--bar-r,0px)',1)
r('scroll-padding-top:64px','scroll-padding-block-start:64px',1)
r(".check input:not(.switch):checked,.check input:indeterminate,",".check input:not(.switch):checked,.check input[type=checkbox]:indeterminate,",1)
r(".check input:indeterminate::after,",".check input[type=checkbox]:indeterminate::after,",1)
c=c.rstrip()+'''
small{font-size:var(--lozema-caption-size)}/* had the size the browser picks, 11.7px */
/* disabled looks that were missing: found while drawing every state for the component library */
[role=tab]:disabled,.item[aria-disabled=true],.item[aria-disabled=true] .icon,.seg label:has(:disabled){color:var(--lozema-text-disabled);cursor:not-allowed}
/* ---------- utilities. The only way for a page to adjust space or width. Dynamic values arrive as custom properties. ---------- */
.mt-1{margin-block-start:var(--lozema-space-1)}.mt-2{margin-block-start:var(--lozema-space-2)}.mt-3{margin-block-start:var(--lozema-space-3)}.mt-4{margin-block-start:var(--lozema-space-4)}.mb-2{margin-block-end:var(--lozema-space-2)}.mb-3{margin-block-end:var(--lozema-space-3)}.mb-4{margin-block-end:var(--lozema-space-4)}
.p-0{padding:0}.p-1{padding:var(--lozema-space-1)}.p-2{padding:var(--lozema-space-2)}.p-3{padding:var(--lozema-space-3)}.py-3{padding-block:var(--lozema-space-3)}.px-2{padding-inline:var(--lozema-space-2)}.p-line{padding:var(--lozema-space-2) var(--lozema-space-3)}.p-bar{padding:var(--lozema-space-2) var(--lozema-space-3)}
.gap-1{gap:var(--lozema-space-1)!important}.gap-2{gap:var(--lozema-space-2)!important}.gap-5{gap:var(--lozema-space-5)!important}.gap-6{gap:var(--lozema-space-6)!important}
.indent-1{padding-inline-start:var(--lozema-space-5)!important}.indent-2{padding-inline-start:3.5rem!important}.indent-list{padding-inline-start:var(--lozema-space-6)}
.w-5{inline-size:5rem!important}.w-6{inline-size:6rem!important}.w-7{inline-size:7rem!important}.w-9{inline-size:9rem!important}.w-10{inline-size:10rem!important}.w-11{inline-size:11.25rem!important}.w-full{inline-size:100%}.minw-13{min-inline-size:12.5rem}.minw-14{min-inline-size:13.75rem}.minw-15{min-inline-size:15rem}.minw-35{min-inline-size:35rem}.maxw-16{max-inline-size:16.25rem}.maxw-17{max-inline-size:17.5rem}.maxw-none{max-inline-size:none}.w-pct{inline-size:var(--w)}
.block{display:block}.flex{display:flex}.inline{display:inline!important}.contents{display:contents}.wrap{white-space:normal!important}.nowrap-text{white-space:nowrap}.nowrap-row{flex-wrap:nowrap}.start{text-align:start}.items-start{align-items:start}.between-x{justify-content:space-between}.center-text{text-align:center;justify-items:center}.upright{font-style:normal}.flex-auto{flex:0 1 auto!important}.flip-x{transform:scaleX(-1)}
.thumb{object-fit:cover;border-radius:var(--lozema-radius-sm)}.fill{background:var(--fill)}
/* pieces of the component library */
.frame{border:1px solid var(--lozema-border-default);border-radius:var(--lozema-radius-md);overflow:hidden}.frame .bar-row{display:flex;align-items:center;gap:var(--lozema-space-2);padding:var(--lozema-space-2) var(--lozema-space-3)}.frame .split{display:grid;grid-template-columns:120px minmax(0,1fr);min-block-size:150px}.frame .split.slim{grid-template-columns:46px minmax(0,1fr)}.frame .side{background:var(--lozema-nav-bg);border-inline-end:1px solid var(--lozema-border-subtle);padding:var(--lozema-space-2);color:var(--lozema-nav-text)}.frame .side b{color:var(--lozema-nav-active-text)}
.focus-on{outline:2px solid var(--lozema-border-focus);outline-offset:2px}.focus-in{outline:2px solid var(--lozema-border-focus);outline-offset:-2px}.raised{background:var(--lozema-bg-raised);box-shadow:var(--lozema-shadow)}.step-bar{block-size:14px;inline-size:var(--w);background:var(--lozema-accent)}.glyph{font-size:20px/* lint-ok: icon specimen size */}.rail.sample{inline-size:46px;border-block:0}.key{inline-size:12px;block-size:12px;border-radius:var(--lozema-radius-xs);background:var(--fill)}.run{inline-size:14px;block-size:var(--h);border-radius:var(--lozema-radius-xs);background:var(--fill)}.stackbar{display:flex;gap:2px;block-size:18px}.stackbar>i{flex:var(--w);background:var(--fill);border-radius:var(--lozema-radius-xs)}.funnel{block-size:26px;margin-inline:auto;inline-size:var(--w);background:var(--lozema-accent);border-radius:var(--lozema-radius-sm)}.month{table-layout:fixed;min-inline-size:35rem}.month td{vertical-align:top;block-size:56px;padding:var(--lozema-space-1);white-space:normal}.move{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:var(--lozema-space-2);align-items:center}.pick-color{inline-size:44px;block-size:30px;border:0;background:none}.slider{flex:1;accent-color:var(--lozema-accent);block-size:24px}.choice.icon-pick{grid-template-columns:auto;inline-size:48px;justify-items:center}.art{inline-size:100%;display:block;background:var(--lozema-bg-disabled)}.pair{padding:2px 10px;border-radius:var(--lozema-radius-sm);color:var(--fg);background:var(--fill)}.title-text{font-size:var(--lozema-page-title-size);line-height:var(--lozema-page-title-line);font-weight:600}.radius-show{padding:var(--lozema-space-2) var(--lozema-space-3);border:1px solid var(--lozema-border-control);border-radius:var(--r)}.scope.boxed{padding:var(--lozema-space-3);border-radius:var(--lozema-radius-md);border:1px solid var(--lozema-border-default)}.chip-color{inline-size:20px;block-size:20px;flex:none;border-radius:var(--lozema-radius-sm);border:1px solid var(--lozema-border-control);background:var(--fill)}.glowing{background:var(--lozema-page-glow),var(--lozema-bg-page)}.edge-end{border-block-end:1px solid var(--lozema-header-edge)}.measured{--lozema-border-control:var(--measured-border)}.tall-bar{block-size:var(--h);background:var(--fill)}
.lib-grid{display:grid;gap:var(--lozema-space-4);grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--min,280px)),1fr));align-items:start}.lib-cell{display:grid;gap:var(--lozema-space-2);min-inline-size:0}.lib-frame{overflow:auto;padding-block-end:var(--lozema-space-2)}.lib-page{box-sizing:content-box;inline-size:var(--w);max-inline-size:none;block-size:640px;border:1px solid var(--lozema-border-default);border-radius:var(--lozema-radius-md);background:var(--lozema-bg-page)}
/* an overlay shown in place, for the reference only */
dialog.still{position:static;block-size:auto;display:flex;margin:0;inline-size:100%;max-inline-size:none;max-block-size:none;animation:none!important}.pop.still{position:static;display:block;margin-block-start:var(--lozema-space-2);max-block-size:none;animation:none!important}.sheet.still{position:static}:is(.group,.toolbar):has(>.pop.still){flex-wrap:wrap;align-items:start}:is(.group,.toolbar)>.pop.still{flex:1 1 100%}
.reduced *{animation:none!important;transition:none!important}.lib-cell h4{font-size:var(--lozema-body-size);font-weight:600}.lib-cell>.scope,.lib-frame>.scope{padding:var(--lozema-space-4);border:1px solid var(--lozema-border-default);border-radius:var(--lozema-radius-md);overflow:auto;container-type:inline-size;min-inline-size:0;background:var(--lozema-bg-page);color:var(--lozema-text-primary)}.lib-frame{position:relative;display:grid;gap:var(--lozema-space-2)}.lib-frame>.scope[data-w]{inline-size:var(--w);max-inline-size:none}
'''
wr('app.css',c)
t=rd('tokens.css')
add={'scrim':'rgb(0 0 0/.28)','text-on-status':'#ffffff','hover-on-status':'rgb(255 255 255/.12)','shadow-head':'0 2px 6px -1px rgb(16 24 40/.12)','radius-xs':'2px','title-sm-size':'15px','label-size':'13px','micro-size':'11px','tiny-size':'10px','measured-border':'#b2b2b2'}
for k in add:assert f'--lozema-{k}:' not in t,k
i=t.index('/* Component tokens.')
t=t[:i]+'/* Values that were written directly in the stylesheet before. */\n:root{'+' '.join(f'--{"" if k.startswith("measured") else "lozema-"}{k}:{x};' for k,x in add.items())+'}\n'+t[i:]
wr('tokens.css',t)
# ---- markup
M={'margin-block-start:8px':'mt-2','margin-block-start:12px':'mt-3','margin-block-start:16px':'mt-4','margin-block-end:8px':'mb-2','margin-block-end:12px':'mb-3','display:contents':'contents','white-space:normal;max-inline-size:none;padding:12px':'wrap maxw-none p-3','white-space:normal;align-items:start':'wrap items-start','text-align:start':'start',"text-align:${'start'}":'start','padding:10px 14px':'p-line','padding-inline:6px':'px-2','padding-inline-start:26px':'indent-list','object-fit:cover;border-radius:4px':'thumb','min-inline-size:220px':'minw-14','min-inline-size:200px;padding-block:6px':'minw-13','max-inline-size:none':'maxw-none','gap:4px':'gap-1','font-style:normal':'upright','flex:0 1 auto':'flex-auto','display:inline':'inline','align-items:start':'items-start',
'padding-block:12px':'py-3','inline-size:7rem':'w-7','inline-size:9rem':'w-9','inline-size:6rem':'w-6','inline-size:5rem':'w-5','inline-size:10rem':'w-10','inline-size:180px':'w-11','white-space:nowrap':'nowrap-text','transform:scaleX(-1)':'flip-x','padding:0':'p-0','table-layout:fixed;min-inline-size:560px':'month','text-align:center':'center-text','justify-items:center;text-align:center':'center-text','padding:8px':'p-2','padding:12px':'p-3','padding:8px 12px':'p-bar','padding:4px;display:block':'p-1 block','padding:12px;border-radius:6px;border:1px solid var(--lozema-border-default)':'boxed','padding-inline-start:56px':'indent-2','padding-inline-start:20px':'indent-1','outline:2px solid var(--lozema-border-focus);outline-offset:2px':'focus-on','min-inline-size:240px':'minw-15','max-inline-size:280px':'maxw-17','max-inline-size:260px':'maxw-16','justify-content:space-between':'between-x','inline-size:46px;border-block:0':'sample','inline-size:44px;block-size:30px;border:0;background:none':'pick-color','inline-size:100%;display:block;background:var(--lozema-bg-disabled)':'art','grid-template-columns:auto;inline-size:48px;justify-items:center':'icon-pick','gap:8px;flex-wrap:nowrap':'gap-2 nowrap-row','gap:3px':'gap-1','gap:24px':'gap-6','gap:20px':'gap-5','font-size:var(--lozema-page-title-size);line-height:var(--lozema-page-title-line);font-weight:600':'title-text','font-size:var(--lozema-page-title-size);font-weight:600':'title-text','font-size:20px':'glyph','flex:1;accent-color:var(--lozema-accent);block-size:24px':'slider','flex-wrap:nowrap':'nowrap-row','display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center':'move','display:grid;grid-template-columns:120px minmax(0,1fr);min-block-size:150px':'split','display:flex;gap:2px;block-size:18px':'stackbar','display:flex;align-items:center;gap:8px;padding:8px 12px':'bar-row','display:flex':'flex','color:var(--lozema-nav-text)':'','color:var(--lozema-nav-active-text)':'','border:1px solid var(--lozema-border-default);border-radius:6px;overflow:hidden':'frame','border-block-end:1px solid var(--lozema-header-edge)':'edge-end','background:var(--lozema-page-glow),var(--lozema-bg-page)':'glowing','background:var(--lozema-bg-surface);border-inline-end:1px solid var(--lozema-border-subtle);padding:8px':'side','background:var(--lozema-bg-raised);box-shadow:var(--lozema-shadow)':'raised','vertical-align:top;block-size:56px;padding:4px;white-space:normal':''}
# value that comes from data: class, then custom properties
D={'inline-size:${Math.max(0, Math.min(100, v / max * 100))}%':('w-pct','--w:${Math.max(0, Math.min(100, v / max * 100))}%'),'background:var(--lozema-${c})':('fill','--fill:var(--lozema-${c})'),'background:var(--lozema-${k})':('fill','--fill:var(--lozema-${k})'),'--cw:${st.w[c.f] || c.w || 260}px;${st.w[c.f] ? `min-inline-size:${st.w[c.f]}px` : \'\'}':('sized','--cw:${st.w[c.f] || c.w || 260}px;--minw:${st.w[c.f] ? st.w[c.f] + \'px\' : 0}'),
'padding:2px 10px;border-radius:4px;color:var(--lozema-${a});background:var(--lozema-${b})':('pair','--fg:var(--lozema-${a});--fill:var(--lozema-${b})'),'padding:10px 14px;border:1px solid var(--lozema-border-control);border-radius:var(--lozema-radius-${r})':('radius-show','--r:var(--lozema-radius-${r})'),'inline-size:20px;block-size:20px;flex:none;border-radius:4px;border:1px solid var(--lozema-border-control);background:${x}':('chip-color','--fill:${x}'),'inline-size:14px;block-size:${i === 5 ? 14 : 26}px;border-radius:3px;background:var(--lozema-${i === 5 ? \'danger\' : \'success\'}-text)':('run','--h:${i === 5 ? 14 : 26}px;--fill:var(--lozema-${i === 5 ? \'danger\' : \'success\'}-text)'),'inline-size:12px;block-size:12px;border-radius:3px;background:var(--lozema-${c})':('key','--fill:var(--lozema-${c})'),'inline-size:${w}%':('w-pct','--w:${w}%'),'flex:${v};background:var(--lozema-${c});border-radius:3px':('','--w:${v};--fill:var(--lozema-${c})'),'block-size:26px;margin-inline:auto;inline-size:${v / 12}%;background:var(--lozema-accent);border-radius:4px':('funnel','--w:${v / 12}%'),'block-size:14px;inline-size:var(--lozema-space-${n});background:var(--lozema-accent)':('step-bar','--w:var(--lozema-space-${n})'),'block-size:${h}px;background:var(--lozema-chart-${i + 1})':('tall-bar','--h:${h}px;--fill:var(--lozema-chart-${i + 1})'),'background:${h}':('fill','--fill:${h}'),'--min:150px;display:grid':('','--min:150px'),'--min:220px;margin-block-end:16px':('mb-4','--min:220px'),'${st}':('','${st}')}
left=[]
for f in ('ui.js','app.js','catalog.js'):
    s=rd(f);pos=0
    while (i:=s.find('style="',pos))>=0:
        j=s.index('"',i+7);x=s[i+7:j]
        if x in M:cl,st=M[x],''
        elif x in D:cl,st=D[x]
        elif x.startswith('--') and re.fullmatch(r'(--[a-z]+:[^;"]+;?)+',x):pos=j;continue
        else:left.append((f,x));pos=j;continue
        k=max(m.start() for m in re.finditer(r'<[a-z]',s[:i]));seg=s[k:i];new=f'style="{st}"' if st else ''
        if cl:
            m=re.search(r'class="',seg);q=re.match(r'[^>]*? class="',s[j+1:j+160])
            if m:
                p=k+m.end();s=s[:p]+cl+' '+s[p:i]+new+s[j+1:]
            elif q:
                p=j+1+q.end();s=s[:i]+new+s[j+1:p]+cl+' '+s[p:]
            else:s=s[:i]+f'class="{cl}"'+(' '+new if new else '')+s[j+1:]
        else:s=s[:i]+new+s[j+1:]
        pos=i+(len(new) if new else 0)

    wr(f,s)
assert not left,left
s=rd('app.js');a="$('i', p).style.inlineSize = k + '%'";assert s.count(a)==1;wr('app.js',s.replace(a,"$('i', p).style.setProperty('--w', k + '%')"))
s=rd('catalog.js');a="'--lozema-border-control:#B2B2B2'";assert s.count(a)==1;s=s.replace(a,"'--lozema-border-control:var(--measured-border)'")
a="sc.style.inlineSize = pg.w + 'px'; sc.style.maxInlineSize = 'none';";assert s.count(a)==1;s=s.replace(a,"sc.dataset.w = pg.w; sc.style.setProperty('--w', pg.w + 'px');")
wr('catalog.js',s)
c=rd('app.css');wr('app.css',c+'.sized{min-inline-size:var(--minw)}.stage>.scope[data-w]{inline-size:var(--w);max-inline-size:none}\n')
print('style attributes left with fixed values: 0')
