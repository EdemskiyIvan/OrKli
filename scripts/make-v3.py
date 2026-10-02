# v3: копия v2 в сине-голубой палитре с упрощённым логотипом. Запускается из build-compare.sh после сборки dist/v2
import re,glob,shutil,os
shutil.rmtree('dist/v3',ignore_errors=True); shutil.copytree('dist/v2','dist/v3')
HEX={'1d6fd9':'2a8ed3','0c2a54':'0d2b4a','081d3d':'081f38','1a4a8f':'1d5f93','1858b8':'2478b5','8cc6f4':'9adbf9','d4e8fb':'d0ecfd','dcecfc':'d6eefc','eaf4ff':'eef8ff','f8fbff':'f7fbff','dbe6f3':'dae8f2','52688a':'55697d'}
RGB={(12,42,84):(13,43,74),(8,29,61):(8,31,56),(24,88,184):(36,120,181),(10,36,72):(11,40,68)}
RED='#e53935'; PATHS=('<path class="bm-red" fill="#e53935" d="M4 230A353 353 0 0 0 710 230H490V284H638A286 286 0 0 1 76 284H223V230Z"/>'
 '<path class="bm-blue" fill="#63c4f7" d="M357 5C427 90 427 395 357 480 287 395 287 90 357 5Z"/>')
MARK='<svg class="brand-mark" viewBox="0 0 714 584" fill="none" aria-hidden="true">'+PATHS+'</svg>'
def rgb(m):
    n=tuple(int(x) for x in re.split(r'\s*,\s*',m.group(1))); n=RGB.get(n,n); return f'rgba({n[0]},{n[1]},{n[2]},{m.group(2)})'
for f in glob.glob('dist/v3/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read().replace('/v2/','/v3/')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',lambda m:'#'+HEX.get(m.group(1).lower(),m.group(1)),s)
    s=re.sub(r'rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*([^)]+)\)',rgb,s)
    s=re.sub(r'<svg class="brand-mark".*?</svg>',MARK,s)
    open(f,'w').write(s)
open('dist/v3/public/brand/mark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 754 624">'+PATHS+'</svg>')
open('dist/v3/styles.css','a').write("""
.brand-name { background: #5fc3f6; color: #fff; padding: 3px 10px 5px; border-radius: 4px; font-size: 24px; letter-spacing: -.035em; }
""")
