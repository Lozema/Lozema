import os,time,sys
best={}
end=time.time()+float(sys.argv[1])
while time.time()<end:
    for p in os.listdir('/proc'):
        if not p.isdigit(): continue
        try:
            c=open(f'/proc/{p}/cmdline').read()
            if 'Modules.Worker.dll\0run' not in c: continue
            s=dict(l.split(':',1) for l in open(f'/proc/{p}/status').read().splitlines() if ':' in l)
            d=int(s['VmData'].split()[0])>>10; t=int(s['Threads']); r=int(s['VmRSS'].split()[0])>>10
            b=best.get(p,(0,0,0)); best[p]=(max(b[0],d),max(b[1],t),max(b[2],r))
        except (OSError,KeyError): pass
    time.sleep(.005)
for p,b in best.items(): print(p,'data MB',b[0],'threads',b[1],'rss',b[2])
