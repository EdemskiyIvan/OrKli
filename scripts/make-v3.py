# v3: копия v2 в фиолетовой палитре (#4D2DB3 + красный) с фиолетовым логотипом. Запускается из build-compare.sh после сборки dist/v2
import re,glob,shutil,os
shutil.rmtree('dist/v3',ignore_errors=True); shutil.copytree('dist/v2','dist/v3')
HEX={'1d6fd9': '4d2db3', '0c2a54': '1c1244', '081d3d': '140c33', '1a4a8f': '33237a', '1858b8': '3b229a', '8cc6f4': 'cdbffa', 'd4e8fb': 'e3dafc', 'dcecfc': 'e6defb', 'eaf4ff': 'f3effd', 'f8fbff': 'fbf9ff', 'dbe6f3': 'e6e0f3', '52688a': '655a85', 'f5fafe': 'f9f6ff', 'eef6fc': 'f4f0ff', 'f1f8fd': 'f6f3ff', 'f3f9fd': 'f7f4ff', 'eff7fc': 'f5f1ff', 'ebf5fc': 'f2eeff', 'e8f3fb': 'f0ecff', 'e1f0fa': 'ede6ff', 'e3f1fa': 'eee8ff', 'd8eaf8': 'e6def9', 'd3e8f6': 'e2d9f8', 'd2e6f5': 'e1d8f6', 'd1e6f6': 'e0d7f7', 'cfe3f3': 'ded5f5', 'dbedfa': 'e9e1ff', 'cadcea': 'd3cbee', 'c6d9e8': 'cfc6ec', 'cde0ee': 'd6cef1', 'c4d7e7': 'cdc4eb', 'c5d9ea': 'cdc4ef', 'c2d5e6': 'cbc2ea', 'bcd2e5': 'c6bce8', 'bcd8f0': 'c8bcf4', 'a9cdeb': 'b9aaec', '8aa8c4': 'a094cd', '6fb4e8': '9b84ec', '6a8299': '7a6e9c', '4c6479': '625887', 'd2e1ee': 'd9d2ec', '1f3a52': '2f2754'}
RGB={(12, 42, 84): (28, 18, 68), (8, 29, 61): (20, 12, 51), (24, 88, 184): (59, 34, 154), (6, 20, 42): (14, 8, 34), (10, 36, 72): (24, 15, 60), (248, 251, 255): (251, 249, 255), (219, 230, 243): (230, 224, 243)}
def rgb(m):
    n=tuple(int(x) for x in re.split(r'\s*,\s*',m.group(1))); n=RGB.get(n,n); return f'rgba({n[0]},{n[1]},{n[2]},{m.group(2)})'
for f in glob.glob('dist/v3/**/*',recursive=True):
    if not f.endswith(('.html','.js','.css')): continue
    s=open(f).read().replace('/v2/','/v3/')
    s=re.sub(r'#([0-9a-fA-F]{6})\b',lambda m:'#'+HEX.get(m.group(1).lower(),m.group(1)),s)
    s=re.sub(r'rgba\(\s*(\d+\s*,\s*\d+\s*,\s*\d+)\s*,\s*([^)]+)\)',rgb,s)
    s=s.replace('logo-v2.png','logo-v3.png').replace('favicon-v2.png','favicon-v3.png')
    open(f,'w').write(s)
