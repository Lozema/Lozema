"""Haly Red: a copy of Haly with the colors of the Ornev app, given by the owner on 2026-12-22.
Only what differs from Haly is written here; build.py takes the rest from haly.tokens.py and lists it in haly-red.tokens.json as "kept".
kind is always given: the exact value from the owner's list. A finer Lozema token takes the value of the role it belongs to (for example grid-row-hover is "hovered row")."""

PRIMITIVES = {
    'hr-page': ('#fbf9f8', 'given', 'page background'),
    'hr-sand-50': ('#f5f4f2', 'given', 'table header, totals row'),
    'hr-sand-100': ('#f1efed', 'given', 'disabled control, neutral badge, progress track, lines between table rows'),
    'hr-sand-200': ('#e4e1dd', 'given', 'card edges, dividers, button and panel borders'),
    'hr-sand-500': ('#8b8580', 'given', 'field and checkbox borders'),
    'hr-sand-700': ('#5c5651', 'given', 'field border under the pointer'),
    'hr-gray-100': ('#ececec', 'given', 'row or item under the pointer'),
    'hr-ink-300': ('#a2a1a1', 'given', 'disabled text'),
    'hr-ink-600': ('#5c5b5a', 'given', 'secondary text, hints, captions'),
    'hr-ink-900': ('#161513', 'given', 'main text and headings'),
    'hr-brown-800': ('#3a3632', 'given', 'main button under the pointer'),
    'hr-brown-900': ('#312d2a', 'given', 'main button, checked box, initials on the header'),
    'hr-blue-50': ('#e4f1f7', 'given', 'chosen row, current page, information background'),
    'hr-blue-500': ('#227e9e', 'given', 'focus ring'),
    'hr-blue-600': ('#0e7297', 'given', 'accent: current tab, progress, main chart line'),
    'hr-blue-700': ('#00688c', 'given', 'links and information text'),
    'hr-blue-800': ('#04536f', 'given', 'current page in the side menu'),
    'hr-green-50': ('#ebf8de', 'given', 'success background'),
    'hr-green-600': ('#508223', 'given', 'switch turned on'),
    'hr-green-700': ('#436b1d', 'given', 'success text and icons, switch under the pointer'),
    'hr-green-500': ('#4c9a3a', 'given', 'fourth chart color'),
    'hr-red-50': ('#fff1ef', 'given', 'error background'),
    'hr-red-600': ('#b3311f', 'given', 'error text and icons, delete button'),
    'hr-red-500': ('#e20202', 'given', 'notification count'),
    'hr-amber-50': ('#fdf2e5', 'given', 'warning background'),
    'hr-amber-700': ('#8f520a', 'given', 'warning text'),
    'hr-orange-500': ('#c46f1e', 'given', 'second chart color'),
    'hr-purple-600': ('#7a56b0', 'given', 'third chart color'),
    'hr-white-12': ('rgb(255 255 255/.12)', 'given', 'search box, shortcut hint and icon button under the pointer, on the header'),
    'hr-white-16': ('rgb(255 255 255/.16)', 'given', 'search box under the pointer'),
    'hr-white-20': ('rgb(255 255 255/.2)', 'given', 'pressed icon button, edge of the shortcut hint'),
}

# primitive: tokens that use it
_BY = {
    'hr-page': 'bg-page',
    'hr-sand-50': 'bg-subtle grid-head-bg grid-foot-bg',
    'hr-gray-100': 'bg-hover bg-menu-hover nav-hover-bg grid-row-hover',
    'hr-blue-50': 'bg-selected bg-option bg-search-option bg-menu-checked nav-active-bg info-bg',
    'hr-sand-100': 'bg-disabled disabled-bg disabled-border neutral-bg track grid-line',
    'hr-ink-900': 'text-primary text-field text-section text-on-option text-menu-checked nav-hover-text nav-hover-icon tab-active stat-text',
    'hr-ink-600': 'text-secondary text-muted text-placeholder icon-button nav-text nav-icon nav-section grid-head-text tab-text stat-soft code-text neutral-on-bg',
    'hr-ink-300': 'text-disabled',
    'hr-blue-700': 'text-link stat-link info-text info-on-bg',
    'hr-sand-200': 'border-subtle border-default border-menu',
    'hr-sand-500': 'border-control',
    'hr-sand-700': 'border-control-hover',
    'hr-blue-500': 'border-focus field-focus-edge ring-field',
    'hr-brown-900': 'action-bg',
    'hr-brown-800': 'action-bg-hover',
    'hr-blue-600': 'accent bg-picked tab-line stat-mark chart-1',
    'hr-blue-800': 'nav-active-text nav-active-icon',
    'hr-white-12': 'header-hover',
    'hr-white-20': 'rail-active-bg',
    'hr-green-700': 'success-text success-on-bg success-solid toast-success-bg stat-up',
    'hr-green-50': 'success-bg',
    'hr-red-600': 'danger-text danger-on-bg danger-field danger-action-bg toast-danger-bg stat-down',
    'hr-red-50': 'danger-bg',
    'hr-amber-700': 'warning-text warning-on-bg',
    'hr-amber-50': 'warning-bg',
    'hr-orange-500': 'chart-2',
    'hr-purple-600': 'chart-3',
    'hr-green-500': 'chart-4',
}
SEMANTIC = {t: p for p, ts in _BY.items() for t in ts.split()}
COMPONENT = {
    'button-border': 'hr-sand-200', 'button-text': 'hr-ink-900', 'button-icon': 'hr-ink-600', 'button-hover-bg': 'hr-gray-100', 'button-hover-text': 'hr-ink-900',
    'header-search-bg': 'hr-white-12', 'header-search-text': 'h-white', 'header-search-border': 'transparent', 'header-search-edge-hover': 'transparent', 'header-search-key': 'h-white',
    'ring-field-invalid': 'hr-red-600',
}
# the parts that no shared token reaches. T is replaced by the theme selector, {name} by a primitive.
RULES = '''
T :is(.top,.hdr) .search-btn:hover:not(:active){background:{hr-white-16}}
T .search-btn kbd{background:{hr-white-12};border-color:{hr-white-20}}
T :is(.top,.hdr,.rail) .btn.icon-only:not(.pop *):active{background:{hr-white-20}}
T .top .avatar:not(.pop *){background:{h-white};border-color:{h-white};color:{hr-brown-900}}
T .top .count{background:{hr-red-500};color:{h-white}}
T :is(.check input:not(.switch),.box):is(:checked,:indeterminate):not(:disabled){background:{hr-brown-900};border-color:{hr-brown-900}}
T .switch:checked:not(:disabled){background:{hr-green-600};border-color:{hr-green-600}}
T .switch:checked:not(:disabled):hover{background:{hr-green-700};border-color:{hr-green-700}}
T .nav a[aria-current]{background-image:linear-gradient({hr-blue-600},{hr-blue-600});background-size:3px 100%;background-repeat:no-repeat;background-position:left}
T:dir(rtl) .nav a[aria-current]{background-position:right}
'''
