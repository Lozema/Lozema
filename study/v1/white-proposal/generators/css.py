from pathlib import Path
_R=Path(__file__).resolve().parents[1]
import sys,re,shutil
sys.path.insert(0,str(_R/'generators'))
from data import P as _P
# P3 already owns names such as neutral-800 with other values, and its themes use them. White brings its own scale names, so no Azure value can move.
P={('white' if k=='white' else k.replace('neutral-','gray-') if k.startswith('neutral') else 'w-'+k):x for k,x in _P.items()}
SRC=str(_R/'source-p3/assets')+'/';OUT=str(_R/'app/assets')+'/'
s=open(SRC+'app.css',encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
# ---- shared component corrections
r(".icon{inline-size:1.15em;block-size:1.15em;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;",".icon{inline-size:var(--icon,1.15em);block-size:var(--icon,1.15em);flex:none;fill:none;stroke:currentColor;stroke-width:var(--icon-stroke,1.8);")
r(".btn:disabled,.btn[aria-disabled=true]{opacity:.65;cursor:not-allowed}",".btn:is(:disabled,[aria-disabled=true]:not([aria-busy=true])){background:var(--lozema-disabled-bg);border-color:var(--lozema-disabled-border);color:var(--lozema-text-disabled);cursor:not-allowed}.btn.quiet:is(:disabled,[aria-disabled=true]:not([aria-busy=true])){background:none;border-color:transparent}.btn[aria-busy=true]{cursor:progress}")
r(".switch:disabled{opacity:.5;cursor:not-allowed}",".switch:disabled:disabled{--mark:var(--lozema-text-disabled);background:var(--lozema-disabled-bg);border-color:var(--lozema-disabled-border);cursor:not-allowed}.switch:disabled::after{background:var(--lozema-text-disabled)}\n:is(.check input,.box):disabled:is(:checked,:indeterminate,:not(:checked)){--mark:var(--lozema-text-disabled);background:var(--lozema-disabled-bg);border-color:var(--lozema-disabled-border);cursor:not-allowed}")
r("border:solid var(--lozema-text-on-action);border-width:0 2px 2px 0","border:solid var(--mark,var(--lozema-text-on-action));border-width:0 2px 2px 0")
r("inline-size:9px;block-size:2px;background:var(--lozema-text-on-action)","inline-size:9px;block-size:2px;background:var(--mark,var(--lozema-text-on-action))")
r("inline-size:7px;block-size:7px;border-radius:50%;background:var(--lozema-text-on-action)","inline-size:7px;block-size:7px;border-radius:50%;background:var(--mark,var(--lozema-text-on-action))")
r(".switch:checked::after{margin-inline-start:16px;background:var(--lozema-text-on-action)}",".switch:checked::after{margin-inline-start:16px;background:var(--mark,var(--lozema-text-on-action))}")
r("appearance:none;inline-size:18px;block-size:18px;","appearance:none;inline-size:var(--lozema-check-size);block-size:var(--lozema-check-size);")
r("\n.input:focus-visible{","\n.input:hover:not(:disabled,:focus,[aria-invalid=true],[readonly]),.addon:hover:not(:has(:disabled,:focus,[aria-invalid=true])){border-color:var(--lozema-border-control-hover)}.addon>.input:hover{border:0!important}\n.input:focus-visible{border-color:var(--lozema-field-focus-edge);")
r(".item[aria-checked=true]{background:var(--lozema-action-bg);color:var(--lozema-text-on-action)}",".item[aria-checked=true]{background:var(--lozema-bg-menu-checked);color:var(--lozema-text-menu-checked)}")
r(".cal button[aria-selected=true]{background:var(--lozema-action-bg);color:var(--lozema-text-on-action)}",".cal button[aria-selected=true]{background:var(--lozema-bg-picked);color:var(--lozema-text-on-action)}")
r("border-radius:var(--lozema-radius-lg);padding:0;background:var(--lozema-bg-raised)","border-radius:var(--lozema-radius-dialog);padding:0;background:var(--lozema-bg-raised)")
r(".dlg-body{padding:var(--lozema-space-5);overflow:auto;flex:1}",".dlg-body{padding:var(--lozema-space-5);overflow:auto;overscroll-behavior:contain;flex:1}\n/* the page behind a modal stays where it is and keeps the room of its scrollbar */\nhtml:has(dialog:modal){overflow:hidden}html:has(dialog:modal)>body{padding-left:var(--bar-l,0px);padding-right:var(--bar-r,0px)}\n/* search keeps its top edge while the number of results changes */\ndialog.palette{margin-block:56px auto;max-block-size:calc(100dvh - 72px)}")
r(".pop.pad,#notes{background:var(--lozema-bg-raised);border-color:var(--lozema-border-default)}",".pop.pad,#notes{background:var(--lozema-bg-raised);border-color:var(--lozema-border-default)}#notes{padding:0;inline-size:var(--lozema-notes-width);border-radius:var(--lozema-radius-dialog);box-shadow:var(--lozema-shadow-panel)}@media(max-width:640px){#notes{inline-size:calc(100vw - 16px)}}")
r(".kpi{align-content:start}.kpi>*{grid-column:1}.kpi>svg{grid-column:2;grid-row:2/span 2}",".kpi{align-content:start;container-type:inline-size}.kpi>*{grid-column:1}.kpi>svg{grid-column:2;grid-row:3}\n/* the figure owns the full width; --n is its number of characters, so it always fits */\n.kpi>.figure{grid-column:1/-1;font-size:min(var(--lozema-figure-size),calc(100cqi / (var(--n,8) * .62)))}.kpi>.more{grid-column:1/-1;display:inline-flex;align-items:center;gap:4px;margin-block-start:6px;font-weight:500;color:var(--lozema-stat-link)!important}.kpi>.more *{color:inherit}a.kpi:hover>.more{text-decoration:underline}")
r(".kpi>svg *{stroke:currentColor}.kpi>svg circle{fill:currentColor}",".kpi>svg *{stroke:var(--lozema-stat-mark)}.kpi>svg circle{fill:var(--lozema-stat-mark)}.kpi .soft,.kpi .muted{color:var(--lozema-stat-soft)}.kpi .ok{color:var(--lozema-stat-up)}.kpi .bad{color:var(--lozema-stat-down)}")
r(".figure{font-size:var(--lozema-figure-size);font-weight:700;",".figure{font-size:var(--lozema-figure-size);font-weight:600;")
r("ins{background:var(--lozema-success-bg);color:var(--lozema-success-on-bg)}","ins{background:var(--lozema-success-bg);color:var(--lozema-success-on-bg)}\n/* old and new value: order follows the interface, each value keeps its own direction */\n.diff{display:inline-flex;align-items:center;gap:6px;max-inline-size:100%;vertical-align:middle}.diff>*{flex:0 1 auto;min-inline-size:0}.diff>.icon{flex:none}.diff :is(del,ins){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wraps .diff{flex-wrap:wrap}.wraps .diff :is(del,ins){white-space:normal}")
r("border-color:var(--lozema-tab-active);font-weight:600}.tabs [role=tab]:hover","border-color:var(--lozema-tab-line);font-weight:600}.tabs [role=tab]:hover")
r("border-radius:var(--lozema-radius-md) var(--lozema-radius-md) 0 0;box-shadow:var(--lozema-shadow)}","border-radius:var(--lozema-radius-md) var(--lozema-radius-md) 0 0;box-shadow:var(--lozema-shadow-panel)}")
# vertical tabs follow the navigation tokens
r(".vtabs>:hover,.vtabs>[aria-selected=true],.vtabs>[aria-current]{color:var(--lozema-nav-active-text)}.vtabs>:is(:hover,[aria-selected=true],[aria-current]) .icon{color:var(--lozema-nav-active-icon)}.vtabs>[aria-selected=true],.vtabs>[aria-current]{font-weight:600}",".vtabs>:hover{color:var(--lozema-nav-hover-text);background:var(--lozema-nav-hover-bg)}.vtabs>:hover .icon{color:var(--lozema-nav-hover-icon)}.vtabs>:is([aria-selected=true],[aria-current]){color:var(--lozema-nav-active-text);background:var(--lozema-nav-active-bg);font-weight:600}.vtabs>:is([aria-selected=true],[aria-current]) .icon{color:var(--lozema-nav-active-icon)}")
r(".nav a:is(:hover,[aria-current]){color:var(--lozema-nav-active-text)}.nav a:is(:hover,[aria-current])>.icon{color:var(--lozema-nav-active-icon)}.nav a[aria-current]{font-weight:700}",".nav a>.icon{--icon:var(--lozema-icon-nav);--icon-stroke:var(--lozema-icon-nav-stroke)}.nav a:hover{color:var(--lozema-nav-hover-text);background:var(--lozema-nav-hover-bg)}.nav a:hover>.icon{color:var(--lozema-nav-hover-icon)}.nav a[aria-current]{color:var(--lozema-nav-active-text);background:var(--lozema-nav-active-bg);font-weight:var(--lozema-nav-active-weight)}.nav a[aria-current]>.icon{color:var(--lozema-nav-active-icon)}.nav a:focus-visible{outline-offset:-2px}")
r(".nav h2{font-size:var(--lozema-caption-size);color:var(--lozema-text-section);padding:12px 10px 4px;font-weight:600}.nav h2:lang(en){text-transform:uppercase}",".nav h2{font-size:var(--lozema-nav-section-size);color:var(--lozema-nav-section);padding:12px 10px 4px;font-weight:600}.nav h2:lang(en){text-transform:var(--lozema-nav-section-case)}")
# header, rail, search
r("padding-inline:var(--lozema-space-3);background:var(--lozema-header-bg)}.hdr{","padding-inline:var(--lozema-space-3);background:var(--lozema-header-bg);box-shadow:inset 0 -1px var(--lozema-header-edge)}.hdr{")
r(":is(.top,.hdr,.rail) .btn.icon-only:not(.pop *)>.icon{color:inherit}",":is(.top,.hdr,.rail) .btn.icon-only:not(.pop *)>.icon{color:inherit;--icon:var(--lozema-icon-header)}")
r(":is(:hover,[aria-expanded=true]:not(#nav-b),[aria-current]){background:var(--lozema-header-hover);color:var(--lozema-header-text)}",":is(:hover,[aria-expanded=true]:not(#nav-b),[aria-current]){background:var(--lozema-header-hover);color:var(--lozema-header-text)}.rail .btn.icon-only[aria-current][aria-current][aria-current]:not(.pop *,#nav-b){background:var(--lozema-rail-active-bg);color:var(--lozema-rail-active-icon)}")
r(":focus-visible:not(.pop *,.search-btn){outline-color:var(--lozema-header-text)}",":focus-visible:not(.pop *,.search-btn){outline-color:var(--lozema-header-focus)}")
r(".top .search-btn:focus-visible{outline-color:var(--lozema-header-text)}",".top .search-btn:focus-visible{outline-color:var(--lozema-header-focus)}")
r("inline-size:min(420px,100%);","inline-size:min(var(--lozema-search-width),calc(100% - 440px));")
r(".top .mid{flex:1;display:flex;justify-content:center;min-inline-size:0}","/* the box is centered on the content area, not on the room left in the bar */\nbody{--side:322px}body.rail-only{--side:46px}@media(max-width:991px){body,body.rail-only{--side:0px}}\n.top .mid{position:absolute;inset-block:0;inset-inline:var(--side) 0;display:flex;align-items:center;justify-content:center;pointer-events:none}.top .mid>*{pointer-events:auto}.top .mid+*{margin-inline-start:auto}")
r(".top .count{position:absolute;inset-block-start:-2px;inset-inline-end:-2px;min-inline-size:18px;block-size:18px;border-radius:9px;font-size:11px;line-height:18px;",".top .count{position:absolute;inset-block-start:1px;inset-inline-end:1px;min-inline-size:16px;block-size:16px;border-radius:8px;font-size:11px;font-weight:600;line-height:16px;box-shadow:0 0 0 2px var(--lozema-header-bg);")
r("padding-inline:4px;text-align:center}.rel{position:relative}","padding-inline:3px;text-align:center}.rel,#bell{position:relative}")
r(".shell{display:grid;grid-template-columns:322px minmax(0,1fr);",".shell{display:grid;grid-template-columns:var(--side) minmax(0,1fr);")
r(".shell.collapsed{grid-template-columns:46px minmax(0,1fr)}\n","")
r(".rail{display:flex;flex-direction:column;align-items:center;gap:4px;padding-block:8px;background:var(--lozema-header-bg)}",".rail{display:flex;flex-direction:column;align-items:center;gap:4px;padding-block:8px;background:var(--lozema-header-bg);border-inline-end:1px solid var(--lozema-header-edge);overflow:hidden auto;scrollbar-width:none}.rail>hr{inline-size:24px;margin:4px 0;border:0;border-block-start:1px solid var(--lozema-rail-line);flex:none}.rail .btn{flex:none}\n.fly{padding:8px;inline-size:260px}.fly .nav{padding:0;overflow:visible}.fly .nav h2:first-child{padding-block-start:4px}")
r(".collapsed .side-nav{grid-template-columns:46px}.collapsed .nav{display:none}",".rail-only .shell .side-nav{grid-template-columns:46px}.rail-only .shell .side-nav>.nav{display:none}.rail-only .side-nav{border:0}")
r("main{padding:18px 24px 32px;min-inline-size:0;outline:0}","main{padding:18px 24px 32px;min-inline-size:0;outline:0;background:var(--lozema-page-glow) no-repeat}")
r("max-inline-size:1560px;margin-inline:auto}","max-inline-size:1560px}")
r("@media (max-width:991px){.shell,.shell.collapsed{grid-template-columns:minmax(0,1fr)}","@media (max-width:991px){.shell{grid-template-columns:minmax(0,1fr)}")
r(".top .mid{justify-content:flex-end}",".top .mid{position:static;flex:1;justify-content:flex-end}.top .mid+*{margin-inline-start:0}")
r("#pal .item:is(.active,[role=option]:hover) .icon{color:var(--lozema-text-link)}","#pal .item:is(.active,[role=option]:hover) .icon{color:var(--lozema-text-link)}#pal{margin-block-start:12px;min-block-size:min(280px,40dvh)}#pal .item{min-block-size:44px;scroll-margin-block:32px}#pal .item .grow{line-height:1.45}#pal .item .grow .muted{display:block}\nmark{background:var(--lozema-bg-mark);color:inherit;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;text-decoration-color:var(--lozema-text-link)}")
r(".tri{display:grid;gap:var(--lozema-space-4);grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}",".tri{display:grid;gap:var(--lozema-space-4);grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));align-items:stretch}")
r("@media(max-width:1000px){.tri{grid-template-columns:minmax(0,1fr)}}\n","")
r(".legend i.b{border-block-start:2px dashed var(--lozema-chart-2)}",".legend i.b{border-block-start:2px dashed var(--lozema-chart-2)}.legend.sq i{block-size:10px;inline-size:10px;border:0;border-radius:2px;background:var(--lozema-chart-1)}.legend.sq i.b{background:var(--lozema-chart-2)}\n/* where time starts and where it ends, in reading order */\n.timeline{display:flex;align-items:center;gap:8px;color:var(--lozema-text-muted);font-size:var(--lozema-caption-size);line-height:var(--lozema-caption-line)}.timeline>i{flex:1;block-size:1px;background:var(--lozema-border-default)}.timeline b{font-weight:600;color:var(--lozema-text-secondary)}.timeline .icon{margin-inline-start:-14px}")
r("@media (pointer:coarse){.box{inline-size:24px;block-size:24px}","@media (pointer:coarse){.box{inline-size:24px;block-size:24px}.grid .thm{inline-size:44px;block-size:44px;margin-inline-end:-12px}")
s+='''
/* ---------- grid page: one pattern for products, orders, users and the audit log ---------- */
strong,b{font-weight:600}
.filters{display:flex;flex-wrap:wrap;gap:var(--lozema-space-3);align-items:flex-end}.filters>.field{flex:1 1 140px}.filters>.find{flex:2 1 220px}.filters>.tools{display:flex;gap:var(--lozema-space-2);align-items:center;margin-inline-start:auto;min-block-size:var(--lozema-control-height)}
.grid thead th{position:sticky;inset-block-start:0;z-index:3}.grid thead th.pin{z-index:4}
.grid tfoot td{position:sticky;inset-block-end:0;z-index:3;border-block-start:1px solid var(--lozema-border-default)}.grid tfoot td.pin{z-index:4}
.grid thead.moved{position:relative;z-index:5}.grid thead.moved th{box-shadow:0 2px 6px -1px rgb(16 24 40/.12)}
.grid .daygroup td{position:static;background:var(--lozema-grid-group)!important;block-size:28px;font-weight:600;color:var(--lozema-text-secondary)}.grid .daygroup span{position:sticky;inset-inline-start:12px}
.pager .sum{display:none}
/* on the stronger tint of a selected row, links and quiet text take their darker token */
.grid tr[aria-selected=true] .muted{color:var(--lozema-text-secondary)}.grid tr[aria-selected=true]:is(:hover,:focus-within) a{color:var(--lozema-text-link-hover)}
/* a hint that does not fit ends with an ellipsis */
.input::placeholder{text-overflow:ellipsis}.input:placeholder-shown{text-overflow:ellipsis}
/* one disabled recipe for every kind of field */
.input:disabled,.addon:has(>.input:disabled){background:var(--lozema-disabled-bg);border-color:var(--lozema-disabled-border);opacity:1}
/* phone: search and the filter button share one row, the label stays for screen readers */
@media(max-width:699px){.filters{gap:var(--lozema-space-2)}.filters>.find{flex:1 1 140px}.filters>.find>label{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}.filters>.tools{flex-basis:100%;justify-content:flex-end}}.addon>.unit:first-child{padding-inline-end:0}
@media(min-width:992px) and (min-height:600px){
  main:has(>.view.fill){block-size:calc(100dvh - 48px);padding-block-end:16px;display:grid;grid-template-rows:minmax(0,1fr)}
  .view.fill{display:flex;flex-direction:column;max-inline-size:none;min-block-size:0}.view.fill>*{flex:none}
  .view.fill>:is(.gridcard,.gridpanel:not([hidden])){flex:0 1 auto;min-block-size:300px}
  :is(.gridcard,.gridpanel,.gridhost):not([hidden]){display:flex;flex-direction:column;min-block-size:0}.gridcard>*{flex:none}
  .gridcard>.gridhost,.gridpanel>.gridcard,.gridhost>.gridwrap{flex:0 1 auto;min-block-size:0}
  .gridhost>.gridwrap{overflow:auto;overscroll-behavior:contain}
  .gridhost>.cards{overflow:auto;min-block-size:0}
  .gridcard .pager{border-block-start:1px solid var(--lozema-border-subtle)}
}
@media(max-width:991px),(max-height:599px){
  .view.fill .grid tfoot{display:none}
  .view.fill .pager{position:sticky;inset-block-end:0;z-index:6;background:var(--lozema-bg-surface);border-block-start:1px solid var(--lozema-border-default);border-radius:0 0 var(--lozema-radius-md) var(--lozema-radius-md)}
  .view.fill .pager .sum{display:inline;order:9;flex-basis:100%}
}
@media(max-width:640px){.view.fill .pager{gap:2px 6px;padding-inline:var(--lozema-space-2)}.view.fill .pager :is(.size,.edge){display:none}.view.fill .pager .sum{font-size:var(--lozema-caption-size)}.view.fill .pager .pg{margin-inline-start:auto}}
details.activity>summary{display:flex;padding-block:var(--lozema-space-2);align-items:center;gap:var(--lozema-space-3);min-block-size:44px;padding-inline:var(--lozema-space-4);cursor:pointer;list-style:none;flex-wrap:wrap}details.activity>summary::-webkit-details-marker{display:none}details.activity>summary>.icon{transition:rotate var(--lozema-motion-fast)}details.activity[open]>summary>.icon{rotate:90deg}[dir=rtl] details.activity[open]>summary>.icon{rotate:-90deg}
.setting .def{display:flex;align-items:center;gap:var(--lozema-space-2);flex-wrap:wrap;margin-block-start:4px;color:var(--lozema-text-muted);font-size:var(--lozema-caption-size)}
.facts{display:grid;gap:0}.facts td,.facts th{padding-block:6px;block-size:auto;white-space:normal}.facts .chips{vertical-align:middle;margin-inline-end:6px}
/* motion from the shared tokens, none when the person asks for less */
@media(prefers-reduced-motion:no-preference){
  .btn,.item,.nav a,.vtabs>*,.input,.addon,.grid tbody td,.tabs [role=tab]{transition:background-color var(--lozema-motion-fast) var(--lozema-motion-ease-out),border-color var(--lozema-motion-fast) var(--lozema-motion-ease-out),color var(--lozema-motion-fast) var(--lozema-motion-ease-out)}
  dialog[open],.pop:popover-open:not(.tip){animation:lz-in var(--lozema-motion-base) var(--lozema-motion-ease-out)}
  @keyframes lz-in{from{opacity:0;translate:0 -4px}}
}
@media(prefers-reduced-motion:reduce){.switch::after,details summary .icon{transition:none!important}}
'''
open(OUT+'app.css','w',encoding='utf-8').write(s)

# ---- tokens
t=open(SRC+'tokens.css',encoding='utf-8').read()
v=lambda k:'var(--lozema-'+k+')'
defaults={ 'nav-active-bg':'transparent','nav-active-weight':'700','nav-hover-bg':'transparent','nav-hover-text':v('nav-active-text'),'nav-hover-icon':v('nav-active-icon'),'nav-section':v('text-section'),'nav-section-size':v('caption-size'),'nav-section-case':'uppercase','rail-active-bg':v('header-hover'),'rail-active-icon':v('header-text'),'rail-line':v('header-hover'),'header-edge':'transparent','header-focus':v('header-text'),'icon-header':'1.15em','icon-nav':'1.15em','icon-nav-stroke':'1.8','check-size':'18px','tab-line':v('tab-active'),'bg-picked':v('action-bg'),'bg-menu-checked':v('action-bg'),'text-menu-checked':v('text-on-action'),'bg-mark':v('bg-selected'),'stat-mark':v('stat-text'),'stat-soft':v('stat-text'),'stat-up':v('stat-text'),'stat-down':v('stat-text'),'stat-link':v('stat-text'),'disabled-bg':v('bg-disabled'),'disabled-border':v('border-default'),'border-control-hover':v('text-muted'),'field-focus-edge':v('border-control'),'shadow-panel':v('shadow'),'radius-dialog':v('radius-lg'),'page-glow':'none','notes-width':'360px','search-width':'364px'}
W={}
def prim(h): return next((v(k) for k,x in P.items() if x.upper()==h.upper()),h.lower())
for line in '''bg-page FAFAFA|bg-surface FFFFFF|bg-raised FFFFFF|bg-field FFFFFF|bg-menu FAFAFA|bg-subtle F7F7F7|bg-hover E5E5E5|bg-menu-hover E5E5E5|bg-option E5E5E5|text-on-option 171717|bg-search-option E0EDFF|bg-selected E0EDFF|bg-active C2DAFF|bg-disabled F7F7F7|text-primary 171717|text-field 171717|text-secondary 4F4F4F|text-muted 6E6E6E|text-placeholder 6E6E6E|text-disabled 6E6E6E|text-link 0057DB|text-link-hover 1550B7|text-on-action FAFAFA|text-section 171717|icon-button 6E6E6E|border-subtle EBEBEB|border-default C9C9C9|border-control 8A8A8A|border-control-hover 6E6E6E|border-menu C9C9C9|border-focus 0065FF|field-focus-edge 0065FF|ring-field 0065FF|action-bg 171717|action-bg-hover 313131|accent 0065FF|bg-picked 0065FF|bg-menu-checked E0EDFF|text-menu-checked 171717|bg-mark D6E6FF|header-bg FAFAFA|header-text 171717|header-icon 6E6E6E|header-hover E5E5E5|header-edge EBEBEB|header-focus 0065FF|rail-active-bg D6E6FF|rail-active-icon 1550B7|rail-line C9C9C9|nav-bg FFFFFF|nav-text 4F4F4F|nav-icon 6E6E6E|nav-active-bg D6E6FF|nav-active-text 171717|nav-active-icon 1550B7|nav-hover-bg E5E5E5|nav-hover-text 171717|nav-hover-icon 171717|nav-section 4F4F4F|grid-head-bg F7F7F7|grid-head-text 4F4F4F|grid-foot-bg F7F7F7|grid-alt FFFFFF|grid-row-hover F3F3F3|grid-group F3F3F3|grid-line EBEBEB|tab-text 4F4F4F|tab-active 171717|tab-line 0065FF|stat-a-bg FFFFFF|stat-b-bg FFFFFF|stat-text 171717|stat-mark 0065FF|stat-soft 4F4F4F|stat-up 007A49|stat-down BE072D|stat-link 0057DB|track E5E5E5|code-text 4F4F4F|success-text 007A49|success-bg D1E7DD|success-on-bg 0A3622|success-edge A3CFBB|success-solid 007A49|toast-success-bg 007A49|toast-danger-bg BE072D|danger-text BE072D|danger-bg F8D7DA|danger-on-bg 58151C|danger-edge F1AEB5|danger-field BE072D|danger-action-bg BE072D|danger-action-hover 9B0525|danger-on-action FAFAFA|warning-text 664D03|warning-solid AA8003|warning-bg FFF3CD|warning-on-bg 664D03|warning-edge FFE69C|info-text 055160|info-solid 055160|info-bg CFF4FC|info-on-bg 055160|info-edge 9EEAF9|neutral-bg EBEBEB|neutral-on-bg 313131|disabled-bg EBEBEB|disabled-border C9C9C9|chart-1 0065FF|chart-2 D9620A|chart-3 9333C7|chart-4 00876A|chart-5 B8860B'''.split('|'):
    k,h=line.split();W[k]=prim('#'+h)
from data import CH
for i,c in enumerate(CH):W[f'chart-{i+1}']=c.lower()
W.update({'mark-edge':'transparent','nav-active-weight':'600','nav-section-size':'.8125rem','nav-section-case':'none','icon-header':'20px','icon-nav':'18px','icon-nav-stroke':'2','check-size':'20px','notes-width':'400px','radius-sm':'4px','radius-md':'6px','radius-lg':'10px','radius-dialog':'10px','ring-width':'2px',
 'shadow-card':'0 1px 2px rgb(16 24 40/.06),0 2px 8px -2px rgb(16 24 40/.06)','shadow':'0 2px 6px -1px rgb(16 24 40/.06),0 14px 36px -8px rgb(16 24 40/.16)','shadow-panel':'0 7px 14px rgb(0 0 0/.15)','shadow-dialog':'0 6px 12px -4px rgb(16 24 40/.1),0 28px 72px -12px rgb(16 24 40/.16)',
 'glow-color':'rgb(0 101 255/.05)','glow-width':'620px','glow-height':'260px','glow-end':'72%','page-glow':'radial-gradient(var(--lozema-glow-width) var(--lozema-glow-height) at var(--lozema-start-x) 0,var(--lozema-glow-color),transparent var(--lozema-glow-end))'})
# Tokens that White changes and the Azure sets only inherit from :root: repeat the root value, so an Azure sample inside a White page stays Azure.
import re as _r
_az=_r.search(r'\[data-lz-theme=azure-classic\]\{.*?\n\}',t[t.index('/* Lozema Azure Classic */'):],_r.S)[0];_root=_r.search(r'\n:root\{(.*?)\n\}',t,_r.S)[1]
for k in W:
    if k not in defaults and not _r.search(r'--lozema-'+k+r'\s*:',_az):
        m=_r.search(r'--lozema-'+k+r'\s*:\s*([^;]+);',_root)
        if m: defaults[k]=m[1].strip(); print('root value repeated',k,m[1])
        else: print('only White',k)
blk=lambda d:''.join(f'  --lozema-{k}:{x};\n' for k,x in d.items())
i=t.index('/* Lozema Azure Accessible */')
t=t.replace('Lozema design tokens, preview P3.','Lozema design tokens, White proposal, built on preview P3. The three Azure sets are unchanged.',1)
i=t.index('/* Lozema Azure Classic */')
t=t[:i]+'/* Component tokens. The defaults point at existing tokens, so the Azure themes keep their look. */\n:root,[dir=ltr]{--lozema-start-x:0%}[dir=rtl]{--lozema-start-x:100%}\n:root,[data-lz-theme]{\n'+blk(defaults)+'}\n'+t[i:]
t=t.rstrip()+'\n/* Lozema White: primitives of this theme, then its values. Proposal, not approved. */\n:root{'+' '.join(f'--lozema-{k}:{x.lower()};' for k,x in P.items())+'}\n[data-lz-theme=lozema-white]{\n  color-scheme:light;\n'+blk(W)+'}\n/* Arabic needs taller lines and nothing under 13px */\n[data-lz-theme=lozema-white]:lang(ar){--lozema-caption-size:.8125rem;}\n'
open(OUT+'tokens.css','w',encoding='utf-8').write(t)
import json;json.dump({'defaults':defaults,'white':W},open(str(_R/'generators/white.json'),'w'),indent=1)
