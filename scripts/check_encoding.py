import os

files = [
    'app/globals.css',
    'components/Navbar.tsx',
    'components/Footer.tsx',
    'hooks/useScrollAnimation.ts',
    'components/home/HeroHome.tsx',
    'components/home/CategoriesPreview.tsx',
    'components/home/FeaturedProducts.tsx',
    'components/home/PhilosophyStrip.tsx',
    'app/page.tsx',
    'app/layout.tsx',
]

for f in files:
    if not os.path.exists(f):
        print(f'MISSING: {f}')
        continue
    with open(f, 'rb') as r:
        d = r.read()
    try:
        d.decode('utf-8')
        print(f'OK: {f}')
    except Exception as e:
        print(f'BAD: {f} — {e}')
        text = d.decode('windows-1252')
        with open(f, 'w', encoding='utf-8') as w:
            w.write(text)
        print(f'  FIXED: {f}')
