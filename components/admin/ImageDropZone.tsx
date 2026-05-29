'use client'

import { useRef, useState, useCallback } from 'react'
import Image from 'next/image'

interface ImageDropZoneProps {
  currentImageUrl?: string | null
  name?: string
}

export default function ImageDropZone({ currentImageUrl, name = 'image' }: ImageDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    const dt = new DataTransfer()
    dt.items.add(file)
    if (inputRef.current) inputRef.current.files = dt.files
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const displayImage = preview ?? currentImageUrl

  return (
    <div className="space-y-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden
          ${isDragging
            ? 'border-[#ee9c60] bg-[#fceee5]'
            : 'border-[#ebcda8] bg-[#faf8f5] hover:border-[#ee9c60] hover:bg-[#fceee5]/30'
          }
        `}
        style={{ minHeight: '200px' }}
      >
        {displayImage ? (
          <div className="relative w-full" style={{ height: '220px' }}>
            <Image
              src={displayImage}
              alt="Vista previa"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <p className="font-sans text-sm text-white font-medium">Cambiar imagen</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-14 h-14 rounded-full bg-[#fceee5] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[#ee9c60]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="font-sans text-sm text-[#665e57] mb-1">
              Arrastrá la imagen acá
            </p>
            <p className="font-sans text-xs text-[#a79f99]">
              o hacé click para buscar — JPG, PNG, WEBP
            </p>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        name={name}
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      {preview && (
        <button
          type="button"
          onClick={() => {
            setPreview(null)
            if (inputRef.current) inputRef.current.value = ''
          }}
          className="font-sans text-xs text-[#a79f99] hover:text-red-400 transition-colors"
        >
          Quitar imagen nueva
        </button>
      )}
    </div>
  )
}
