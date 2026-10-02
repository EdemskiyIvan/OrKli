# v3: копия v2 в сине-голубой палитре с упрощённым логотипом. Запускается из build-compare.sh после сборки dist/v2
import re,glob,shutil,os
shutil.rmtree('dist/v3',ignore_errors=True); shutil.copytree('dist/v2','dist/v3')
HEX={'4d2db3':'2586c7','1c1244':'0f2c47','140c33':'0a2036','33237a':'1c4a74','3b229a':'1b6aa3','cdbffa':'a9d9f5','e3dafc':'cfeafa','e6defb':'d6ecfa','f3effd':'ecf6fd','fbf9ff':'f8fbfe','e6e0f3':'dce8f2','655a85':'566b80',
'f9f6ff':'f5fafe','f4f0ff':'eef6fc','f6f3ff':'f1f8fd','f7f4ff':'f3f9fd','f5f1ff':'eff7fc','f2eeff':'ebf5fc','f0ecff':'e8f3fb','ede6ff':'e1f0fa','eee8ff':'e3f1fa','e6def9':'d8eaf8','e2d9f8':'d3e8f6','e1d8f6':'d2e6f5','e0d7f7':'d1e6f6','ded5f5':'cfe3f3','e9e1ff':'dbedfa',
'd3cbee':'cadcea','cfc6ec':'c6d9e8','d6cef1':'cde0ee','d3cbed':'cadcea','cdc4eb':'c4d7e7','cdc4ef':'c5d9ea','cbc2ea':'c2d5e6','c6bce8':'bcd2e5','c8bcf4':'bcd8f0','b9aaec':'a9cdeb','a094cd':'8aa8c4','9b84ec':'6fb4e8','7a6e9c':'6a8299','625887':'4c6479','d9d2ec':'d2e1ee','2f2754':'1f3a52'}
RGB={(28,18,68):(15,44,71),(20,12,51):(10,32,54),(59,34,154):(27,106,163),(14,8,34):(7,24,41),(24,15,60):(12,38,64),(247,245,255):(248,251,254),(251,249,255):(248,251,254),(230,224,243):(220,232,242)}
PATHS=('<path class="bm-red" fill="#e63232" d="M7 263A350 350 0 0 0 707 263H492V317H632A280 280 0 0 1 82 317H223V263Z"/>'
 '<path class="bm-blue" fill="#52aeea" d="M357 10C420 95 420 425 357 508 294 425 294 95 357 10Z"/>')
MARK='<svg class="brand-mark" viewBox="0 0 714 614" fill="none" aria-hidden="true">'+PATHS+'</svg>'
def rgb(m):
    n=tuple(int(x) for x in re.split(r'\s*,\s*',m.group(1))); n=RGB.get(n,n); return f'rgba({n[0]},{n[1]},{n[2]},{m.group(2)})'
for f in glob.glob('dist/v3/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read().replace('/v2/','/v3/')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',lambda m:'#'+HEX.get(m.group(1).lower(),m.group(1)),s)
    s=re.sub(r'rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*([^)]+)\)',rgb,s)
    s=re.sub(r'<svg class="brand-mark".*?</svg>',MARK,s)
    open(f,'w').write(s)
open('dist/v3/public/brand/mark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 754 654">'+PATHS+'</svg>')
open('dist/v3/styles.css','a').write("""
.brand-mark { width: 54px; height: 46px; transform: none; }
.brand-name { background: #2586c7; color: #fff; padding: 3px 10px 5px; border-radius: 4px; font-size: 24px; letter-spacing: -.035em; }
""")
