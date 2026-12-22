#!/bin/bash
# Build card-jailer.html from the source parts in this folder.
set -e
cd "$(dirname "$0")"
cat p1.js p2.js p3.js p4.js > all.js
node --check all.js
python3 - <<'PY'
src = open('all.js', encoding='utf-8').read()
tpl = open('tpl.html', encoding='utf-8').read()
guard = "window.onerror=function(m,s,l,c,e){document.title='ERR '+m+' @'+l;};window.addEventListener('unhandledrejection',function(ev){document.title='REJ '+ev.reason;});\n"
out = tpl.replace('<!--GAMEJS-->', guard + src)
open('card-jailer.html','w',encoding='utf-8').write(out)
print('built', len(out.encode()), 'bytes')
PY
rm -f all.js
