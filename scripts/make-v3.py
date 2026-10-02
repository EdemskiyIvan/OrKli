# v3: копия v2 в сине-голубой палитре с упрощённым логотипом. Запускается из build-compare.sh после сборки dist/v2
import re,glob,shutil,os
shutil.rmtree('dist/v3',ignore_errors=True); shutil.copytree('dist/v2','dist/v3')
HEX={'1d6fd9':'2a8ed3','0c2a54':'0d2b4a','081d3d':'081f38','1a4a8f':'1d5f93','1858b8':'2478b5','8cc6f4':'9adbf9','d4e8fb':'d0ecfd','dcecfc':'d6eefc','eaf4ff':'eef8ff','f8fbff':'f7fbff','dbe6f3':'dae8f2','52688a':'55697d'}
RGB={(12,42,84):(13,43,74),(8,29,61):(8,31,56),(24,88,184):(36,120,181),(10,36,72):(11,40,68)}
def rgb(m):
    n=tuple(int(x) for x in re.split(r'\s*,\s*',m.group(1))); n=RGB.get(n,n); return f'rgba({n[0]},{n[1]},{n[2]},{m.group(2)})'
for f in glob.glob('dist/v3/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read().replace('/v2/','/v3/')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',lambda m:'#'+HEX.get(m.group(1).lower(),m.group(1)),s)
    s=re.sub(r'rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*([^)]+)\)',rgb,s)
    s=re.sub(r'<img class="brand-logo" src="/v3/public/brand/logo-v2.png"[^>]*>','<span class="brand-side"><img class="brand-side-mark" src="/v3/public/brand/logo-v3-mark.png" alt="ОрКли"><img class="brand-side-plaque" src="/v3/public/brand/logo-v3-plaque.png" alt=""></span>',s)
    s=s.replace('logo-v2.png','logo-v3.png').replace('favicon-v2.png','favicon-v3.png')
    open(f,'w').write(s)
open('dist/v3/styles.css','a').write("""
.brand-side { display: inline-flex; align-items: center; gap: 11px; }
.brand-side-mark { height: 50px; width: auto; display: block; }
.brand-side-plaque { height: 29px; width: auto; display: block; }
.brand-light .brand-side { padding: 9px 14px; background: #fff; border-radius: 8px; }
@media (max-width: 760px) { .brand-side-mark { height: 40px; } .brand-side-plaque { height: 23px; } .brand-side { gap: 8px; } }
""")
