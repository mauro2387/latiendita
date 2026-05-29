// ─── Types ────────────────────────────────────────────────────────────────────

interface Block {
  id?: string
  type: string
  data: Record<string, unknown>
}

// ─── Markdown helper (inline only) ───────────────────────────────────────────

function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#0c1014;font-weight:600">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(
      /`(.+?)`/g,
      '<code style="background:#fceee5;padding:2px 7px;border-radius:4px;font-family:monospace;font-size:0.87em;color:#ee9c60;border:1px solid #ebcda8">$1</code>'
    )
    .replace(/\[(.+?)\]\((.+?)\)/g, (_m: string, t: string, u: string) => {
      const safe =
        u.startsWith('http://') || u.startsWith('https://') || u.startsWith('/') || u.startsWith('#')
          ? u
          : '#'
      return `<a href="${safe}" style="color:#ee9c60;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(238,156,96,0.4)" target="_blank" rel="noopener noreferrer">${t}</a>`
    })
}

// ─── Individual block renderers ───────────────────────────────────────────────

function TextBlock({ data }: { data: Record<string, unknown> }) {
  const body = (data.body as string) || ''
  return (
    <div
      className="font-sans"
      style={{ fontSize: 17, fontWeight: 300, lineHeight: 1.82, color: '#665e57', marginTop: 24 }}
      dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }}
    />
  )
}

function HeadingBlock({ data }: { data: Record<string, unknown> }) {
  const level = (data.level as number) || 2
  const text = (data.text as string) || ''
  const id = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')

  if (level === 3) {
    return (
      <h3
        id={id}
        className="font-serif"
        style={{ fontSize: 22, fontWeight: 600, color: '#0c1014', marginTop: 44, marginBottom: 14, lineHeight: 1.2 }}
      >
        {text}
      </h3>
    )
  }

  return (
    <h2
      id={id}
      className="font-serif"
      style={{
        fontSize: 'clamp(26px, 2.5vw, 34px)',
        fontWeight: 700,
        color: '#0c1014',
        marginTop: 56,
        marginBottom: 18,
        lineHeight: 1.1,
      }}
    >
      {text}
    </h2>
  )
}

function ImageBlock({ data }: { data: Record<string, unknown> }) {
  const src = (data.src as string) || ''
  const alt = (data.alt as string) || ''
  const caption = (data.caption as string) || ''
  const wide = (data.width as string) === 'wide'

  if (!src) return null

  return (
    <figure style={{ marginTop: 44, marginBottom: 44, maxWidth: wide ? 900 : undefined }}>
      <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #ebcda8/50' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" style={{ width: '100%', display: 'block' }} />
      </div>
      {caption && (
        <figcaption
          className="font-sans"
          style={{ fontSize: 12, color: '#a79f99', marginTop: 10, textAlign: 'center', fontStyle: 'italic' }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

function QuoteBlock({ data }: { data: Record<string, unknown> }) {
  const text = (data.text as string) || ''
  const attribution = (data.attribution as string) || ''

  return (
    <blockquote
      style={{
        marginTop: 52,
        marginBottom: 52,
        paddingLeft: 24,
        borderLeft: '3px solid #ee9c60',
      }}
    >
      <p
        className="font-serif italic"
        style={{ fontSize: 'clamp(20px, 1.8vw, 26px)', fontWeight: 400, color: '#0c1014', lineHeight: 1.45 }}
      >
        {text}
      </p>
      {attribution && (
        <cite
          className="font-sans"
          style={{
            display: 'block',
            fontSize: 12,
            color: '#a79f99',
            marginTop: 14,
            fontStyle: 'normal',
            letterSpacing: '0.06em',
            textTransform: 'uppercase' as const,
          }}
        >
          — {attribution}
        </cite>
      )}
    </blockquote>
  )
}

function CalloutBlock({ data }: { data: Record<string, unknown> }) {
  const text = (data.text as string) || ''
  const variant = (data.variant as string) || 'info'

  const border: Record<string, string> = {
    info:    '#ee9c60',
    tip:     '#6dbf7e',
    warning: '#f0c040',
  }
  const bg: Record<string, string> = {
    info:    '#fceee5',
    tip:     '#eaf7ec',
    warning: '#fffbe6',
  }

  return (
    <div
      style={{
        marginTop: 40,
        marginBottom: 40,
        padding: '20px 24px',
        background: bg[variant] || bg.info,
        borderLeft: `3px solid ${border[variant] || border.info}`,
        borderRadius: '0 10px 10px 0',
      }}
    >
      <div
        className="font-sans"
        style={{ fontSize: 15, color: '#0c1014', lineHeight: 1.7 }}
        dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
      />
    </div>
  )
}

function CodeBlock({ data }: { data: Record<string, unknown> }) {
  const code = (data.code as string) || ''
  const language = (data.language as string) || ''

  return (
    <div style={{ marginTop: 40, marginBottom: 40 }}>
      {language && (
        <div
          className="font-sans"
          style={{
            fontSize: 10,
            color: '#a79f99',
            letterSpacing: '0.1em',
            textTransform: 'uppercase' as const,
            marginBottom: 8,
          }}
        >
          {language}
        </div>
      )}
      <pre
        style={{
          background: '#0c1014',
          borderRadius: 10,
          padding: '20px 24px',
          overflow: 'auto',
        }}
      >
        <code
          className="font-mono"
          style={{ fontSize: 13.5, color: '#ebcda8', lineHeight: 1.65 }}
        >
          {code}
        </code>
      </pre>
    </div>
  )
}

function ListBlock({ data }: { data: Record<string, unknown> }) {
  const items = (data.items as string[]) || []
  const ordered = (data.ordered as boolean) || false
  const Tag = ordered ? 'ol' : 'ul'

  return (
    <Tag
      className="font-sans"
      style={{
        marginTop: 24,
        marginBottom: 24,
        paddingLeft: 24,
        fontSize: 17,
        fontWeight: 300,
        lineHeight: 1.82,
        color: '#665e57',
        listStyleType: ordered ? 'decimal' : 'disc',
      }}
    >
      {items.map((item, i) => (
        <li
          key={i}
          style={{ marginBottom: 10 }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(item) }}
        />
      ))}
    </Tag>
  )
}

function DividerBlock() {
  return <hr style={{ border: 'none', borderTop: '1px solid #ebcda8', margin: '52px 0' }} />
}

// ─── Renderers map ────────────────────────────────────────────────────────────

const renderers: Record<string, React.ComponentType<{ data: Record<string, unknown> }>> = {
  TEXT:    TextBlock,
  HEADING: HeadingBlock,
  IMAGE:   ImageBlock,
  QUOTE:   QuoteBlock,
  CALLOUT: CalloutBlock,
  CODE:    CodeBlock,
  LIST:    ListBlock,
  DIVIDER: DividerBlock as unknown as React.ComponentType<{ data: Record<string, unknown> }>,
}

// ─── Default export ───────────────────────────────────────────────────────────

export default function BlockRenderer({ blocks }: { blocks: Block[] }) {
  const sorted = [...blocks].sort((a, b) => {
    const ai = (a as { position?: number }).position ?? 0
    const bi = (b as { position?: number }).position ?? 0
    return ai - bi
  })

  return (
    <div>
      {sorted.map((block, i) => {
        const Component = renderers[block.type]
        if (!Component) return null
        return <Component key={block.id ?? i} data={block.data} />
      })}
    </div>
  )
}

// ─── Helper: extract H2 headings for TOC ─────────────────────────────────────

export function extractHeadings(blocks: Block[]): { id: string; text: string }[] {
  return blocks
    .filter((b) => b.type === 'HEADING' && (b.data.level as number) === 2)
    .map((b) => {
      const text = (b.data.text as string) || ''
      const id = text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      return { id, text }
    })
}
