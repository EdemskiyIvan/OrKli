# Переносит разделы «Акции» и «Блог» в v1 (teal-палитра, старый логотип и иконки). Запускается из build-compare.sh
import re,subprocess,shutil
V1='8183324'
git=lambda p: subprocess.check_output(['git','show',f'{V1}:{p}']).decode()
rd=lambda p: open(p).read()
def wr(p,s): open(p,'w').write(s)
OLD_MARK='<span class="brand-mark" aria-hidden="true"><i></i><b></b></span>'
revert_mark=lambda s: re.sub(r'<svg class="brand-mark".*?</svg>',OLD_MARK,s)

# index.html: текущая версия с откатом логотипа, иконок и favicon
h=revert_mark(rd('index.html'))
h=re.sub(r'<link rel="icon"[^>]*>','',h)
old=git('index.html')
for m in re.finditer(r'href="/services/([a-z-]+)/"><(span class="direction-icon [^"]*" aria-hidden="true"></span)>',old):
    slug,span=m.group(1),m.group(2)
    h,n=re.subn(r'(href="/services/'+re.escape(slug)+r'/">)<svg class="direction-icon".*?</svg>',lambda mm:mm.group(1)+'<'+span+'>',h,count=1,flags=re.S); assert n==1,slug
wr('dist/index.html',h)
wr('dist/inner.js',revert_mark(rd('inner.js')))
wr('dist/app.js',rd('app.js')); wr('dist/content.js',rd('content.js'))

# styles.css
s=git('styles.css').replace('.mobile-nav.is-open { transform: translateY(0); }','.mobile-nav { visibility: hidden; flex-wrap: wrap; }\n  .mobile-nav.is-open { transform: translateY(0); visibility: visible; }')
blk=rd('styles.css'); blk=blk[blk.index('/* Акции и блог'):]
def back(t):
    for a,b in [('var(--accent)','var(--teal)'),('#cdbffa','#a7e6df'),('#cfc6ec','#c0d7d5'),('rgba(28,18,68,','rgba(18,61,70,'),('#1c1244','#0f3a44'),('#3b229a','#176664'),('rgba(59,34,154,','rgba(23,102,100,'),('#cdc4ef','#c4d8d6'),('#ded5f5','#d4e8e5'),('#2f2754','#1d4a52')]: t=t.replace(a,b)
    return t
wr('dist/styles.css',s+'\n'+back(blk))
c=rd('inner.css'); wr('dist/inner.css',git('inner.css')+'\n'+back(c[c.index('/* Акции */'):]))
