#!/usr/bin/env python3
"""Builds compare/index.html from compare/shots/ and results/*.json."""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open('../results/product-comparison.json')); P = json.load(open('../results/product-performance.json'))
fig = lambda n, cap: f'<figure><figcaption>{cap}</figcaption><a href="shots/{n}.jpg" target="_blank" rel="noopener"><img src="shots/{n}.jpg" loading="lazy" alt="{cap}"></a></figure>'
L = [
 ('Page of today and Classic View', 'today-ar', 'classic-same-ar', 'Page of today', 'Classic View, current fields only', 'Without product images the form cards match in size, place and pixels. With images, the image card becomes the new image manager. The header gains the layout switch, and the pilot notice above it exists only in this preview.'),
 ('Classic View and Tabbed View, whole page', 'classic-full', 'tabbed-full', 'Classic View', 'Tabbed View, first tab', 'All proposed sections shown. Classic is about 6,100 pixels tall, the tallest tab about 1,300.'),
 ('Arabic, both layouts', 'classic-ar', 'tabbed-ar', 'Classic View', 'Tabbed View', ''),
 ('English, both layouts', 'classic-en', 'tabbed-en', 'Classic View', 'Tabbed View', 'English tab names need more width, so the last tabs are reached by scrolling the row or with the section menu at its end.'),
 ('Product header', 'classic-header', 'tabbed-header', 'Classic View', 'Tabbed View', 'Nearly the same height. The tabbed header also holds the image, status, barcode, ID, brand and category.'),
 ('Basic information', 'classic-basic', 'tabbed-basic', 'Classic View', 'Tabbed View', ''),
 ('Pricing and inventory', 'classic-pricing', 'tabbed-pricing', 'Classic View', 'Tabbed View', ''),
 ('Images', 'classic-images', 'tabbed-images', 'Classic View', 'Tabbed View', 'The tab has the full width, so five images fit in a row instead of three.'),
 ('Description', 'classic-description', 'tabbed-description', 'Classic View', 'Tabbed View', ''),
 ('Specifications', 'classic-specs', 'tabbed-specs', 'Classic View', 'Tabbed View', ''),
 ('Variations', 'classic-variations', 'tabbed-variations', 'Classic View', 'Tabbed View', 'In Classic the table scrolls inside its card because the column is narrower.'),
 ('Validation errors', 'classic-errors', 'tabbed-errors', 'Classic View', 'Tabbed View', 'The same five errors. Tabbed shows the count on each tab and opens the first wrong field.'),
 ('Phone, 390 × 844', 'classic-mobile', 'tabbed-mobile', 'Classic View', 'Tabbed View', 'The tabbed header is taller here, because its facts take three lines.'),
 ('Tablet, 768 × 1024', 'classic-tablet', 'tabbed-tablet', 'Classic View', 'Tabbed View', ''),
 ('Large desktop, 1920 × 1080', 'classic-desktop', 'tabbed-desktop', 'Classic View', 'Tabbed View', '')]
secs = ''.join(f'<section id="c{i}"><h2>{i}. {t}</h2>{f"<p>{n}</p>" if n else ""}<div class="pair {"narrow" if "mobile" in a else ""}">{fig(a, ca)}{fig(b, cb)}</div></section>' for i, (t, a, b, ca, cb, n) in enumerate(L, 1))
D, M = C['1440x900'], C['390x844']; f = lambda n: f'{n:,}'
row = lambda t, k, u='': f'<tr><th scope="row">{t}</th>' + ''.join(f'<td>{f(x[k])}{u}</td>' for x in (D['classic'], D['tabbed'], M['classic'], M['tabbed'])) + '</tr>'
measure = '<div class="scroll"><table><thead><tr><th rowspan="2" scope="col">Measure</th><th colspan="2" scope="colgroup">1440 × 900</th><th colspan="2" scope="colgroup">Phone, 390 × 844</th></tr><tr><th scope="col">Classic</th><th scope="col">Tabbed</th><th scope="col">Classic</th><th scope="col">Tabbed</th></tr></thead><tbody>' + row('Page height (tallest tab)', 'pageHeight', ' px') + row('Windows of scrolling', 'windows') + row('Fields seen without scrolling', 'fieldsSeenAtFirst') + row('Average steps to reach a field', 'averageSteps') + row('Most steps to reach a field', 'mostSteps') + row('Fields within one step, of 41', 'fieldsWithinOneStep') + row('Header height', 'titleArea', ' px') + row('Tab row height', 'tabRow', ' px') + row('Form starts at', 'formStartsAt', ' px') + '</tbody></table></div>'
q, s = P['load']['fast'], P['load']['slow']; K = ['before', 'classicSameFields', 'classicFull', 'tabbedFull']
pr = lambda t, g: f'<tr><th scope="row">{t}</th>' + ''.join(f'<td>{g(k)}</td>' for k in K) + '</tr>'
W = P['work']['product-1']; B = P['work']['product-9001']
perf = '<div class="scroll"><table><thead><tr><th scope="col">First load</th><th scope="col">Page of today</th><th scope="col">Classic, current fields</th><th scope="col">Classic, all sections</th><th scope="col">Tabbed, all sections</th></tr></thead><tbody>' + pr('Form ready, fast connection', lambda k: f"{q[k]['formReady']:.0f} ms") + pr('Form ready, slow connection and computer', lambda k: f"{s[k]['formReady']/1000:.1f} s") + pr('Data transferred', lambda k: f"{q[k]['kilobytes']:.0f} KB") + pr('of which images', lambda k: f"{q[k]['imageKilobytes']:.0f} KB") + pr('Elements in the form', lambda k: f(int(q[k]['elements']))) + '</tbody></table></div>'
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product page layouts side by side</title><style>
@font-face{{font-family:Poppins;src:url(fonts/poppins-latin-400-normal.woff2)}}@font-face{{font-family:Poppins;font-weight:600;src:url(fonts/poppins-latin-600-normal.woff2)}}
:root{{color-scheme:light}}*{{box-sizing:border-box}}body{{margin:0;background:#fafafa;color:#171717;font:400 15px/1.6 Poppins,system-ui,sans-serif}}main{{max-width:1500px;margin:auto;padding:32px 24px 64px}}h1{{font-size:28px;line-height:1.25;margin:0 0 8px}}h2{{font-size:19px;margin:0 0 4px}}p{{max-width:75ch;margin:0 0 12px;color:#525252}}section{{margin-block-start:48px;scroll-margin-top:16px}}a{{color:#0050e6}}a:focus-visible{{outline:2px solid #0050e6;outline-offset:2px}}
.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;align-items:start}}.pair.narrow{{max-width:820px}}figure{{margin:0}}figcaption{{font-weight:600;margin-block-end:6px}}figure a{{display:block}}img{{display:block;width:100%;border:1px solid #d4d4d4;border-radius:6px}}
.scroll{{overflow-x:auto}}table{{border-collapse:collapse;min-width:640px;background:#fff;border:1px solid #e5e5e5}}th,td{{padding:8px 14px;border-block-end:1px solid #e5e5e5;text-align:start;font-weight:400;font-variant-numeric:tabular-nums}}thead th{{font-weight:600}}nav ol{{columns:3 220px;padding-inline-start:22px;margin:16px 0 0}}@media(max-width:700px){{main{{padding:20px 16px}}.pair{{gap:10px}}}}
</style></head><body><main><h1>Product page layouts side by side</h1><p>Every pair shows the same product with the same data. Click a picture to open it in full size. Data is fictional, and saving, uploads and permissions are simulated.</p>
<nav aria-label="Comparisons"><ol>{''.join(f'<li><a href="#c{i}">{x[0]}</a></li>' for i, x in enumerate(L, 1))}</ol></nav>
<section><h2>Measured</h2><p>A step is one tab click or one scroll of 80% of the window, counted from the top of the page as it opens. It assumes the person knows which tab holds the field. No people were tested.</p>{measure}</section>
<section><h2>Loading</h2><p>Chromium on a cloud machine, middle value of 9 runs (3 on the slow connection). Compare the columns; your own device will give other times. The pilot waits 120 ms for a simulated server on each load. The page of today has no such wait and no product images.</p>{perf}<p>Changing the layout took {W['layout switch']['median']:.0f} ms ({B['layout switch']['median']:.0f} ms with 60 variations and 24 images), and changing a tab {W['tab switch']['median']:.0f} ms ({B['tab switch']['median']:.0f} ms). Neither sent a request.</p></section>
{secs}</main></body></html>'''
open('index.html', 'w').write(html)
