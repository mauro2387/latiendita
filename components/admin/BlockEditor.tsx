'use client'

import { useState, useCallback } from 'react'
import {
  Plus, Trash2, ChevronUp, ChevronDown,
  Type, Heading, ImageIcon, Quote, AlertCircle, Code, List, Minus,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EditorBlock {
  id: string
  type: string
  data: Record<string, unknown>
}

// ─── Block types catalog ──────────────────────────────────────────────────────

const BLOCK_TYPES = [
  { type: 'TEXT',    label: 'Párrafo',   Icon: Type },
  { type: 'HEADING', label: 'Título',    Icon: Heading },
  { type: 'IMAGE',   label: 'Imagen',    Icon: ImageIcon },
  { type: 'QUOTE',   label: 'Cita',      Icon: Quote },
  { type: 'CALLOUT', label: 'Destacado', Icon: AlertCircle },
  { type: 'CODE',    label: 'Código',    Icon: Code },
  { type: 'LIST',    label: 'Lista',     Icon: List },
  { type: 'DIVIDER', label: 'Separador', Icon: Minus },
]

const BLOCK_LABEL: Record<string, string> = {
  TEXT: 'Párrafo', HEADING: 'Título', IMAGE: 'Imagen',
  QUOTE: 'Cita', CALLOUT: 'Destacado', CODE: 'Código',
  LIST: 'Lista', DIVIDER: 'Separador',
}

// ─── Shared input styles (light theme) ───────────────────────────────────────

const input =
  'w-full bg-white border border-[#ebcda8] rounded-lg px-3 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 placeholder:text-[#c4bdb8] transition-all'
const textarea =
  'w-full bg-white border border-[#ebcda8] rounded-lg px-3 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 placeholder:text-[#c4bdb8] transition-all resize-y'
const toggleActive =
  'px-3 py-1 text-[0.7rem] rounded-md bg-[#ee9c60] text-white font-sans font-medium'
const toggleInactive =
  'px-3 py-1 text-[0.7rem] rounded-md bg-[#faf8f5] border border-[#ebcda8] text-[#a79f99] font-sans font-medium hover:text-[#665e57] transition-colors'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

// ─── Individual block editors ─────────────────────────────────────────────────

function TextEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <textarea
      value={(data.body as string) || ''}
      onChange={(e) => onChange({ ...data, body: e.target.value })}
      rows={4}
      className={textarea}
      placeholder="Texto del párrafo… (soporta **negrita**, *itálica*, `código`, [texto](url))"
    />
  )
}

function HeadingEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const level = (data.level as number) || 2
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => onChange({ ...data, level: 2 })} className={level === 2 ? toggleActive : toggleInactive}>H2</button>
        <button type="button" onClick={() => onChange({ ...data, level: 3 })} className={level === 3 ? toggleActive : toggleInactive}>H3</button>
      </div>
      <input
        type="text"
        value={(data.text as string) || ''}
        onChange={(e) => onChange({ ...data, text: e.target.value })}
        className={input}
        placeholder="Título de la sección"
        style={{ fontWeight: 700 }}
      />
    </div>
  )
}

function ImageEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload-blog-image', { method: 'POST', body: fd })
      const json = await res.json()
      if (json.success && json.url) onChange({ ...data, src: json.url })
    } catch { /* silent */ }
    finally { setUploading(false) }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex gap-2 items-center">
        <input
          type="url"
          value={(data.src as string) || ''}
          onChange={(e) => onChange({ ...data, src: e.target.value })}
          className={`${input} flex-1`}
          placeholder="URL de la imagen"
        />
        <label className="cursor-pointer shrink-0">
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
          <span className="inline-flex items-center px-3 py-2.5 bg-[#fceee5] border border-[#ebcda8] rounded-lg text-sm font-sans text-[#ee9c60] hover:bg-[#ebcda8]/40 transition-colors whitespace-nowrap">
            {uploading ? 'Subiendo…' : '↑ Subir'}
          </span>
        </label>
      </div>
      {(data.src as string) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.src as string} alt="" className="max-h-36 rounded-lg border border-[#ebcda8]/50 object-cover" />
      )}
      <div className="grid grid-cols-2 gap-2">
        <input type="text" value={(data.alt as string) || ''} onChange={(e) => onChange({ ...data, alt: e.target.value })} className={input} placeholder="Texto alt" />
        <input type="text" value={(data.caption as string) || ''} onChange={(e) => onChange({ ...data, caption: e.target.value })} className={input} placeholder="Pie de imagen (opcional)" />
      </div>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => onChange({ ...data, width: 'normal' })} className={(data.width || 'normal') === 'normal' ? toggleActive : toggleInactive}>Normal</button>
        <button type="button" onClick={() => onChange({ ...data, width: 'wide' })} className={data.width === 'wide' ? toggleActive : toggleInactive}>Ancho</button>
      </div>
    </div>
  )
}

function QuoteEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <textarea value={(data.text as string) || ''} onChange={(e) => onChange({ ...data, text: e.target.value })} rows={3} className={`${textarea} italic`} placeholder="Texto de la cita" />
      <input type="text" value={(data.attribution as string) || ''} onChange={(e) => onChange({ ...data, attribution: e.target.value })} className={input} placeholder="Atribución (opcional)" />
    </div>
  )
}

function CalloutEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const variant = (data.variant as string) || 'info'
  const labels: Record<string, string> = { info: 'Info', tip: 'Consejo', warning: 'Atención' }
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex gap-1.5">
        {['info', 'tip', 'warning'].map((v) => (
          <button key={v} type="button" onClick={() => onChange({ ...data, variant: v })} className={variant === v ? toggleActive : toggleInactive}>{labels[v]}</button>
        ))}
      </div>
      <textarea value={(data.text as string) || ''} onChange={(e) => onChange({ ...data, text: e.target.value })} rows={3} className={textarea} placeholder="Texto del destacado… (soporta markdown limitado)" />
    </div>
  )
}

function CodeEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <input type="text" value={(data.language as string) || ''} onChange={(e) => onChange({ ...data, language: e.target.value })} className={`${input} w-40`} placeholder="Lenguaje (ej: javascript)" />
      <textarea value={(data.code as string) || ''} onChange={(e) => onChange({ ...data, code: e.target.value })} rows={6} className={`${textarea} font-mono text-xs`} placeholder="Código aquí…" />
    </div>
  )
}

function ListEditor({ data, onChange }: { data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }) {
  const items = (data.items as string[]) || ['']
  const ordered = (data.ordered as boolean) || false

  const updateItem = (idx: number, val: string) => { const next = [...items]; next[idx] = val; onChange({ ...data, items: next }) }
  const addItem = () => onChange({ ...data, items: [...items, ''] })
  const removeItem = (idx: number) => onChange({ ...data, items: items.filter((_, i) => i !== idx) })

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => onChange({ ...data, ordered: false })} className={!ordered ? toggleActive : toggleInactive}>• Viñetas</button>
        <button type="button" onClick={() => onChange({ ...data, ordered: true })} className={ordered ? toggleActive : toggleInactive}>1. Numerada</button>
      </div>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-[#a79f99] text-xs w-5 text-right shrink-0">{ordered ? `${i + 1}.` : '•'}</span>
          <input type="text" value={item} onChange={(e) => updateItem(i, e.target.value)} className={`${input} flex-1`} placeholder="Elemento de la lista" />
          {items.length > 1 && (
            <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600 transition-colors shrink-0 p-1"><Trash2 size={12} /></button>
          )}
        </div>
      ))}
      <button type="button" onClick={addItem} className="font-sans text-xs text-[#ee9c60] hover:text-[#e08a4a] text-left transition-colors">+ Agregar elemento</button>
    </div>
  )
}

function DividerEditor() {
  return <div className="flex items-center py-2"><hr className="w-full border-t border-[#ebcda8]/50" /></div>
}

// ─── Editors map ──────────────────────────────────────────────────────────────

const editors: Record<string, React.ComponentType<{ data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }>> = {
  TEXT: TextEditor,
  HEADING: HeadingEditor,
  IMAGE: ImageEditor,
  QUOTE: QuoteEditor,
  CALLOUT: CalloutEditor,
  CODE: CodeEditor,
  LIST: ListEditor,
  DIVIDER: DividerEditor as unknown as React.ComponentType<{ data: Record<string, unknown>; onChange: (d: Record<string, unknown>) => void }>,
}

// ─── Default data per type ────────────────────────────────────────────────────

const DEFAULT_DATA: Record<string, Record<string, unknown>> = {
  TEXT:    { body: '' },
  HEADING: { text: '', level: 2 },
  IMAGE:   { src: '', alt: '', caption: '', width: 'normal' },
  QUOTE:   { text: '', attribution: '' },
  CALLOUT: { text: '', variant: 'info' },
  CODE:    { code: '', language: '' },
  LIST:    { items: [''], ordered: false },
  DIVIDER: {},
}

// ─── Main BlockEditor ─────────────────────────────────────────────────────────

interface BlockEditorProps {
  blocks: EditorBlock[]
  onChange: (blocks: EditorBlock[]) => void
}

export default function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  const [showPicker, setShowPicker] = useState<number | null>(null)

  const addBlock = useCallback((type: string, afterIndex: number) => {
    const newBlock: EditorBlock = { id: uid(), type, data: { ...DEFAULT_DATA[type] } || {} }
    const next = [...blocks]
    next.splice(afterIndex + 1, 0, newBlock)
    onChange(next)
    setShowPicker(null)
  }, [blocks, onChange])

  const updateBlock = useCallback((id: string, data: Record<string, unknown>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, data } : b)))
  }, [blocks, onChange])

  const removeBlock = useCallback((id: string) => {
    onChange(blocks.filter((b) => b.id !== id))
  }, [blocks, onChange])

  const moveBlock = useCallback((idx: number, dir: -1 | 1) => {
    const next = [...blocks]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onChange(next)
  }, [blocks, onChange])

  return (
    <div className="flex flex-col gap-2.5">
      {/* Empty state */}
      {blocks.length === 0 && (
        <div className="text-center py-8 border border-dashed border-[#ebcda8] rounded-xl">
          <p className="font-sans text-sm text-[#a79f99] mb-4">Sin bloques. Agregá el primero:</p>
          <div className="flex flex-wrap justify-center gap-1.5 px-4">
            {BLOCK_TYPES.map((bt) => (
              <button
                key={bt.type}
                type="button"
                onClick={() => addBlock(bt.type, -1)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#ebcda8] rounded-lg font-sans text-xs text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-colors"
              >
                <bt.Icon size={12} />
                {bt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Block list */}
      {blocks.map((block, idx) => {
        const Editor = editors[block.type]
        return (
          <div key={block.id} className="relative bg-white border border-[#ebcda8]/60 rounded-xl overflow-visible">
            {/* Block header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#ebcda8]/30 bg-[#faf8f5]">
              <span className="font-sans text-[0.6rem] uppercase tracking-widest text-[#a79f99]">
                {BLOCK_LABEL[block.type]}
              </span>
              <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => moveBlock(idx, -1)} disabled={idx === 0} className="p-1 text-[#a79f99] hover:text-[#665e57] disabled:opacity-30 transition-colors">
                  <ChevronUp size={13} />
                </button>
                <button type="button" onClick={() => moveBlock(idx, 1)} disabled={idx === blocks.length - 1} className="p-1 text-[#a79f99] hover:text-[#665e57] disabled:opacity-30 transition-colors">
                  <ChevronDown size={13} />
                </button>
                <button type="button" onClick={() => removeBlock(block.id)} className="p-1 text-red-400 hover:text-red-600 transition-colors ml-1">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Block content */}
            <div className="p-4">
              {Editor && <Editor data={block.data} onChange={(d) => updateBlock(block.id, d)} />}
            </div>

            {/* Add block below */}
            <div className="flex justify-center" style={{ position: 'relative', marginBottom: -12 }}>
              <button
                type="button"
                onClick={() => setShowPicker(showPicker === idx ? null : idx)}
                className="z-10 w-6 h-6 rounded-full bg-white border border-[#ebcda8] flex items-center justify-center text-[#a79f99] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-colors shadow-sm"
              >
                <Plus size={11} />
              </button>

              {showPicker === idx && (
                <div className="absolute top-full mt-1.5 z-20 bg-white border border-[#ebcda8] rounded-xl p-2 shadow-lg grid grid-cols-4 gap-1 w-52">
                  {BLOCK_TYPES.map((bt) => (
                    <button
                      key={bt.type}
                      type="button"
                      onClick={() => addBlock(bt.type, idx)}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg text-[#665e57] hover:bg-[#faf8f5] hover:text-[#ee9c60] transition-colors"
                    >
                      <bt.Icon size={14} />
                      <span className="font-sans text-[0.55rem]">{bt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      })}

      {/* Add first block at bottom when list is not empty */}
      {blocks.length > 0 && (
        <div className="flex justify-center pt-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPicker(showPicker === blocks.length ? null : blocks.length)}
              className="flex items-center gap-1.5 px-4 py-2 bg-white border border-dashed border-[#ebcda8] rounded-xl font-sans text-xs text-[#a79f99] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-colors"
            >
              <Plus size={12} /> Agregar bloque
            </button>
            {showPicker === blocks.length && (
              <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-20 bg-white border border-[#ebcda8] rounded-xl p-2 shadow-lg grid grid-cols-4 gap-1 w-52">
                {BLOCK_TYPES.map((bt) => (
                  <button
                    key={bt.type}
                    type="button"
                    onClick={() => addBlock(bt.type, blocks.length - 1)}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg text-[#665e57] hover:bg-[#faf8f5] hover:text-[#ee9c60] transition-colors"
                  >
                    <bt.Icon size={14} />
                    <span className="font-sans text-[0.55rem]">{bt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
