import re

with open(r'La Tiendita.svg', 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

rects = re.findall(r'<rect[^/]{0,300}>', content[:5000])
for r in rects[:6]:
    print('RECT:', r[:200])

fills = re.findall(r'fill="([^"]+)"', content[:3000])
print('Fills:', fills[:15])
