"""Writes the findings matrix from the audit (data.py), the corrections (rev.py) and the statuses below. tests/matrix-check.mjs compares it with the raw results."""
import json,csv,collections
from pathlib import Path
from data import FI
from rev import H,M,L,RQ,OP,BR,AC
R=Path(__file__).resolve().parents[1];(R/'docs').mkdir(exist_ok=True)
V,PA,DE,AD,PE='Verified','Partially resolved','Deferred','Accepted difference','Pending production verification'
F={int(f['id'][2:]):f for f in FI}
a,b,c,x='findings-a','findings-b','findings-c','acceptance'
both=lambda f,k:[f'{f}:{k} ar',f'{f}:{k} en']
# proof: the names of the checks, file:name
P={1:[a+':F-001']+[f'{x}:F-001 nine digit amount at {w}' for w in(1440,992,390)],2:[a+':F-002'],3:both(a,'F-003')+[x+':F-003 '+k for k in('filters work together','filters are kept in the address','a saved address opens the same list','one step reset','orders keep period and status in the address','products keep filters in the address')],
4:[a+':F-004'],5:[a+':F-005/006'],6:[a+':F-005/006'],7:[a+':F-007'],8:[a+':F-008/D7'],9:[a+':F-009'],40:[a+':F-040/D1'],10:both(b,'F-010/011/034'),11:both(b,'F-010/011/034'),13:[c+':F-013',x+':F-013 no shortcut hint on touch'],14:both(a,'F-014/015'),15:both(a,'F-014/015')+[x+':F-015 focus returns to the search button'],
16:both(c,'F-016'),17:both(c,'F-017'),18:both(c,'F-018'),19:both(c,'F-019'),20:both(c,'F-020')+[b+':D9',x+':F-020 full rows visible at 1280 x 760, needs 12'],21:both(c,'F-021'),22:both(c,'F-022'),23:[c+':F-023'],24:[c+':F-024'],25:[c+':F-025',c+':D4'],26:[a+':D8',x+':F-026 no glow in print',x+':F-026 no glow in forced colors'],
27:[c+':F-027'],28:[c+':F-028'],30:[c+':F-030'],34:both(b,'F-010/011/034'),35:[c+':F-035'],36:[b+':F-036',x+':F-036 first row at 330 or higher on a phone'],38:[c+':F-038 rows of filters',x+':F-038 full rows visible at 1920 x 1080, needs 21'],41:[c+':F-041'],42:[c+':F-042'],43:[c+':F-043/044'],44:[c+':F-043/044'],45:[c+':F-045'],48:[c+':F-048'],
49:both(b,'F-049/050'),50:both(b,'F-049/050'),52:[c+':F-052'],53:both(b,'F-053'),54:[c+':F-054'],55:both(c,'F-055'),56:[c+':F-056',x+':F-056 neighboring chart colors stay apart for color-blind people'],57:[b+':F-057/D3'],62:both(b,'F-062'),65:both(c,'F-065'),67:both(c,'F-067'),69:[b+':F-069',x+':F-069 no motion when less motion is asked for'],
71:both(c,'F-071a'),72:[c+':F-072 ar personal settings',c+':F-072 en personal settings'],73:both(c,'F-073'),46:[c+':F-046 kept'],47:[c+':F-047 kept']}
ST={2:PE,4:PE,13:PE,18:PE,21:PE,20:PA,36:PA,38:PA,71:PA,72:PA,74:DE}
LEFT={2:'Blocks the Design Freeze until it is proven with real audit records in the production code. Empty values are to be added to the test there.',4:'The production lists use the grid of Serenity. Its fixed header, with and without a pinned column, must be measured there.',13:'The Apple form was checked with an imitated Mac only. It needs a look on a real Mac.',18:'The server must hide people from anyone without permission. This proposal has no server.',21:'Days must follow the time zone and calendar of the reader. The sample data has neither.',
20:'The chart is done. The audit also asked for 12 visible rows at 1280 × 760, and 6 are visible, because seven filters need two rows and each day has a heading.',36:'The first order starts at 372px in English and 381px in Arabic. Before it was 487px. The audit asked for 330px or less. The status tabs and the page title take the rest.',38:'Three of four lists keep their filters in one row at 1280px. At 1920 × 1080, 19 full order rows are visible, and the audit asked for 21.',
71:'See F-071a, F-071b and F-071c.',72:'9 of 15 settings show a default value and a reset. The other 6 are 3 general, 1 regional and 2 security settings. The notification table has none either.',74:'Needs the real sign-in system. Planned with the second sign-in step.'}
FIX={1:'The figure uses the whole card width and gets smaller with its number of characters, up to nine digits with currency. The small trend line has its own place.',3:'Search, person, action, record type, from, to, and a switch for refusals and security events. Search matches both languages. New in this round: every list keeps its filters in the address, and one button clears them.',13:'⌘ K on Apple devices, Ctrl K elsewhere. New in this round: no hint on touch devices.',26:'Your decision D8: #0065FF at 5%, 620 × 260px, end at 72%, mirrored in Arabic. New in this round: not printed.',38:'Filters share one row from 1280px on three of the four lists.',71:'Search, role, status and two-factor filters.',72:'Default value and a reset button on the settings that have one.',74:'None yet.',36:'On phones search and one “Filters” button with a count share a row. The rest opens in a panel.'}
WHITE={k for k,v in M.items() if 'in White' in v[0]}|{k for k,v in L.items() if 'in White' in v[2]}|{9,26}
step={}
for s in json.load(open(R/'plan/roadmap.json'))['steps']:
    for f in s['findings']:step[int(f[2:])]=s['id']
rows=[]
for k,f in F.items():
    kept=k in L and L[k][2].startswith('Kept');st=AD if kept else ST.get(k,V)
    fix=FIX.get(k) or (H[k][1] if k in H else M[k][1] if k in M else L[k][1])
    rows.append(dict(id=f['id'],severity=f['sev'].capitalize(),page=f['page'],component=f['comp'],status=st,group=L[k][0] if k in L else '',done=fix,left=LEFT.get(k,'') or ('Only White changes. The Azure themes keep their values, as you decided in D4.' if k in WHITE else ''),checks=P.get(k,[]),step=step.get(k,''),production='Not started' if not kept else 'Nothing to do',acceptance=f['ac'],before=f['l'],reference=f['r']))
    if k==71:
        base=dict(severity='Medium',page='Users',group='',step=step[71],production='Not started',before='',reference='')
        rows+=[dict(base,id='F-071a',component='Search and filters',status=V,done='Search in both languages, role, status and two-factor filters. Also tried with 500 people.',left='',checks=both(c,'F-071a')+[x+':F-071 search among 500 people'],acceptance='Works with 500 users.'),
        dict(base,id='F-071b',component='Invitations',status=DE,done='Only a sample window. It stores and sends nothing.',left='Not implemented: sending, expiry, resending, withdrawing and the list of open invitations. Needs mail and the sign-in system.',checks=[],acceptance='An invited person can join, and an invitation can be withdrawn.'),
        dict(base,id='F-071c',component='Activity per person',status=DE,done='Nothing. The audit log can be filtered by person, which is not the same.',left='Not implemented: a page per person with sign-ins, sessions and changes. Needs the real audit log.',checks=[],acceptance='The page of a person shows only what the reader may see.')]
for k,(st) in ST.items():assert k in LEFT,k
ids=[r['id'] for r in rows];assert len(set(ids))==76+1,len(ids)
top=[r for r in rows if len(r['id'])==5];cnt=collections.Counter(r['status'] for r in top)
(R/'docs/01-findings-matrix.json').write_text(json.dumps({'statuses':{V:'Corrected in the proposal, and a named automatic check in this package passes.',PA:'Part of it is corrected and checked. The text says what is missing.',DE:'Not built. It is planned or waits for a decision.',AD:'Reviewed and kept on purpose. Nothing to correct.',PE:'Works in the proposal, but only the real product, its server or a real device can prove it.'},'counts':dict(cnt),'rows':rows},ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
with open(R/'docs/01-findings-matrix.csv','w',encoding='utf-8-sig',newline='') as fh:
    w=csv.writer(fh);w.writerow(['id','severity','page','component','status','low_group','what_the_proposal_does','what_is_left_or_noted','checks','roadmap_step','production','acceptance_criterion','before_in_azure_p3','reference'])
    for r in rows:w.writerow([r[k] if k!='checks' else '; '.join(r[k]) for k in('id','severity','page','component','status','group','done','left','checks','step','production','acceptance','before','reference')])
q=lambda s:str(s).replace('|','\\|').replace('\n',' ')
def tab(h,l):return '| '+' | '.join(h)+' |\n|'+'---|'*len(h)+'\n'+''.join('| '+' | '.join(q(z) for z in r)+' |\n' for r in l)
sev=lambda s:collections.Counter(r['status'] for r in top if r['severity']==s)
O=[V,PA,PE,DE,AD]
def part(s):return tab(['ID','Where','Status','What the proposal does','What is left, or a note','Checks','Step'],[[r['id'],r['page']+', '+r['component'],'**'+r['status']+'**' if r['status']!=V else V,r['done'],r['left'],'<br>'.join('`'+z+'`' for z in r['checks']) or 'none',r['step']] for r in rows if r['severity']==s and r['status']!=AD])
(R/'docs/01-findings-matrix.md').write_text(f'''# Findings matrix

Status on 22 December 2026. This replaces the earlier correction matrix, where “Resolved” was used too widely. Nothing here is in production, so the production column is “Not started” for every finding that needs work.

{tab(['Status','Meaning','Findings'],[[k,v,cnt[k]] for k,v in json.load(open(R/'docs/01-findings-matrix.json'))['statuses'].items()])}
{tab(['Severity']+O+['Total'],[[s]+[sev(s)[o] for o in O]+[sum(sev(s).values())] for s in('High','Medium','Low')]+[['All']+[cnt[o] for o in O]+[len(top)]])}
The 74 findings of the audit are counted once. F-071 is split into three parts below it, and the parts are not counted again.

## What changed against the earlier matrix

- **F-071 is no longer called resolved.** Search and filters work. Invitations and activity per person are not built.
- **I measured the acceptance criteria that the audit itself had set.** Three findings called resolved do not fully meet them: F-020, F-036 and F-038. They are now partially resolved, with the measured numbers.
- **F-072 is partially resolved,** because only some settings show a default value.
- **F-002, F-004, F-013, F-018 and F-021 wait for production,** because the proposal cannot prove them alone.
- **F-003, F-013 and F-026 had small gaps** against the same criteria: filters were not in the address and had no one-step clearing on wide screens, a keyboard hint showed on touch, and the glow was printed. These are corrected and checked.

## High

{part('High')}
## Medium

{part('Medium')}
## Low, corrected or planned

{part('Low')}
## Low, accepted differences

{tab(['ID','Where','Group','Reason'],[[r['id'],r['page']+', '+r['component'],r['group'],r['done']] for r in rows if r['status']==AD])}
Each check is named as file and check. The raw values are in `results/<file>.json`.
''',encoding='utf-8')
print(dict(cnt),{s:dict(sev(s)) for s in('High','Medium','Low')})
