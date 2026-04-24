'use client'

import { useState, useCallback } from 'react'

interface ImageUploadProps {
  onChange: (files: File[]) => void
  maxFiles?: number
}

export default function ImageUpload({ onChange, maxFiles = 5 }: ImageUploadProps) {
  const [previews, setPreviews] = useState<{ url: string; name: string }[]>([])
  const [dragging, setDragging] = useState(false)

  const processFiles = useCallback((files: File[]) => {
    const valid = files.slice(0, maxFiles)
    const newPreviews = valid.map(f => ({ url: URL.createObjectURL(f), name: f.name }))
    setPreviews(newPreviews)
    onChange(valid)
  }, [maxFiles, onChange])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    processFiles(files)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    processFiles(files)
  }

  const remove = (index: number) => {
    const next = previews.filter((_, i) => i !== index)
    setPreviews(next)
  }

  return (
    <div>
      {/* Zone de drop */}
      <label
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl h-32 cursor-pointer transition
          ${dragging ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span className="text-sm text-gray-400">
          Glissez vos photos ici ou <span className="text-indigo-600">cliquez</span>
        </span>
        <span className="text-xs text-gray-300 mt-1">
          JPG, PNG — max {maxFiles} photos — 5 Mo chacune
        </span>
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />
      </label>

      {/* Prévisualisations */}
      {previews.length > 0 && (
        <div className="flex gap-3 mt-3 flex-wrap">
          {previews.map((p, i) => (
            <div key={i} className="relative group">
              <img
                src={p.url}
                alt={p.name}
                className="w-20 h-20 object-cover rounded-xl border"
              />
              {i === 0 && (
                <span className="absolute bottom-1 left-1 text-xs bg-indigo-600 text-white px-1.5 py-0.5 rounded font-medium">
                  Principale
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}