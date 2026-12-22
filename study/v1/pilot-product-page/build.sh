#!/bin/sh
# Builds app/ from the untouched White proposal in base-app/ and the pilot files in src/. No existing script or stylesheet is changed.
# Only index.html differs: it loads one stylesheet and six scripts. Leaving those lines out is the complete way back.
set -e; cd "$(dirname "$0")"; rm -rf app; cp -R base-app app; cp src/*.js src/*.css app/assets/; cp -R src/pilot-media app/assets/pilot-media
python3 - <<'P'
p='app/index.html'; s=open(p,encoding='utf-8').read()
def once(a,b):
    global s
    assert s.count(a)==1, a; s=s.replace(a,b)
once('<link rel="stylesheet" href="assets/states.css">','<link rel="stylesheet" href="assets/states.css">\n<!-- product page pilot: remove these lines to go back -->\n<link rel="stylesheet" href="assets/record-page.css">')
once('<script src="assets/app.js"></script>','<script src="assets/app.js"></script>\n<!-- product page pilot: remove these lines to go back -->\n'+'\n'.join(f'<script src="assets/{f}.js"></script>' for f in ['record-page','media-gallery','product-schema','pilot-media','product-sample','product-page']))
once('<title>Lozema White proposal</title>','<title>Lozema product page pilot</title>')
import re
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Interactive pilot of one product page in an Arabic-first admin system, with sample data. The same form is shown in two layouts, stacked sections or horizontal tabs, with a switch between them, an image manager, variations, validation, saving and preview controls, in Arabic and English. A proposal, not in production.">',s)
once("""(function (h, p) {""","""if (!location.hash) { try { history.replaceState(null, '', '#product-1'); } catch (e) { location.hash = 'product-1'; } }
(function (h, p) {""")
open(p,'w',encoding='utf-8').write(s)
P
echo "built app/"
