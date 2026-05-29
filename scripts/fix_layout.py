content = (
    'import type { Metadata } from "next";\n'
    'import "./globals.css";\n'
    'import Navbar from "@/components/Navbar";\n'
    'import Footer from "@/components/Footer";\n'
    '\n'
    'export const metadata: Metadata = {\n'
    '  title: {\n'
    '    default: "La Tiendita \u2014 Ritual, Aroma y Cuidado Artesanal",\n'
    '    template: "%s | La Tiendita",\n'
    '  },\n'
    '  description:\n'
    '    "Velas artesanales de cera de soja, sah\u00famos, cosm\u00e9tica natural y regalos personalizados. Hechos a mano en Uruguay con intenci\u00f3n y delicadeza.",\n'
    '  keywords: ["velas artesanales", "sah\u00famos", "cosm\u00e9tica natural", "uruguay", "regalos personalizados"],\n'
    '};\n'
    '\n'
    'export default function RootLayout({ children }: { children: React.ReactNode }) {\n'
    '  return (\n'
    '    <html lang="es" className="h-full antialiased">\n'
    '      <body className="min-h-full flex flex-col bg-[#fffdfb]">\n'
    '        <Navbar />\n'
    '        <main className="flex-1">{children}</main>\n'
    '        <Footer />\n'
    '      </body>\n'
    '    </html>\n'
    '  );\n'
    '}\n'
)

import os
out = os.path.join(os.path.dirname(__file__), '..', 'app', 'layout.tsx')
with open(out, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done. Bytes:', len(content.encode('utf-8')))
