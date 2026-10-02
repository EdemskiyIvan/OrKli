# v3: копия v2 в сине-голубой палитре с упрощённым логотипом. Запускается из build-compare.sh после сборки dist/v2
import re,glob,shutil,os
shutil.rmtree('dist/v3',ignore_errors=True); shutil.copytree('dist/v2','dist/v3')
HEX={'4048d9':'1f5fd6','161a42':'0b2447','0f1235':'081a36','2a2f66':'1d3f6e','3037b8':'1749b8','c3c8ff':'8fd3fb','d9dcff':'c4e6fd','dfe2ff':'d3eafc','eff1ff':'eaf4fe','fafaff':'f9fbff','dfe2f3':'dbe6f3','5b6085':'546a85',
'f8f9ff':'f6faff','f2f4ff':'eef6ff','f4f5ff':'f2f8ff','f6f7ff':'f4f9ff','f3f5ff':'f0f7ff','f0f2ff':'ecf5ff','eef0ff':'e9f3ff','e8ebff':'e2f0fd','e9ecff':'e4f1fd','e1e4fb':'d9eaf9','dde1fb':'d4e8f8','dde0f8':'d3e6f6','dce0f8':'d2e6f7','dbdff7':'d0e4f6','e4e7ff':'dcedfd',
'ccd1ef':'c9dcee','c8cdee':'c5d9ec','d0d5f2':'cfe1f2','ccd1ee':'c9dcee','c6cbed':'c3d8ec','c6cbf0':'c4d9ee','c4c9ec':'c1d6ea','bec4ea':'bcd2e8','bfc5f5':'b9d8f5','aeb6ee':'a8cdee','9aa0d0':'8aa9cb','8a92ee':'6fb8f0','6c7199':'6a86a8','565c85':'4b6485','d3d7ee':'d1e1f0',
'ff7a59':'29a8ee','fff7f3':'f1f8ff','edcdbd':'cfe3f5'}
RGB={(22,26,66):(11,36,71),(14,17,53):(8,26,54),(48,54,170):(23,73,184),(10,12,34):(6,18,40),(17,21,60):(9,31,65),(246,247,255):(247,250,255),(250,250,255):(249,251,255),(223,226,243):(219,230,243),(48,55,184):(23,73,184)}
MARK=('<svg class="brand-mark" viewBox="0 0 64 64" fill="none" aria-hidden="true"><defs><mask id="orkliM"><rect width="64" height="64" fill="#fff"/><circle cx="52" cy="32" r="12.500" fill="#000"/></mask></defs>'
 '<circle class="bm-ring" cx="26" cy="32" r="18" stroke="#1f5fd6" stroke-width="8" mask="url(#orkliM)"/><path class="bm-plus" d="M52 24.500v15M44.500 32h15" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/></svg>')
def rgb(m):
    n=tuple(int(x) for x in re.split(r'\s*,\s*',m.group(1))); n=RGB.get(n,n); return f'rgba({n[0]},{n[1]},{n[2]},{m.group(2)})'
for f in glob.glob('dist/v3/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read().replace('/v2/','/v3/')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',lambda m:'#'+HEX.get(m.group(1).lower(),m.group(1)),s)
    s=re.sub(r'rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*([^)]+)\)',rgb,s)
    s=re.sub(r'<svg class="brand-mark".*?</svg>',MARK,s)
    open(f,'w').write(s)
open('dist/v3/public/brand/mark.svg','w').write(MARK.replace('<svg class="brand-mark" viewBox="0 0 64 64"','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"').replace(' class="bm-ring"','').replace(' class="bm-plus"',''))
