'use client'

import { useState } from 'react'
import { useVariant, VARIANTS } from './VariantContext'

export default function VariantSwitcher() {
  if (process.env.NODE_ENV !== 'development') return null

  return <SwitcherUI />
}

function SwitcherUI() {
  const { variant, setVariant } = useVariant()
  const [open, setOpen] = useState(false)

  const current = VARIANTS.find(v => v.id === variant)

  return (
    <div className="fixed bottom-20 right-3 z-[9999] select-none md:bottom-5 md:right-5">
      {/* 드롭다운 메뉴 */}
      {open && (
        <div className="mb-2 rounded-xl shadow-xl border overflow-hidden"
          style={{ backgroundColor: '#1A1A2E', borderColor: '#333355', minWidth: '180px' }}>
          <div className="px-3 py-2 text-xs font-bold uppercase tracking-widest"
            style={{ color: '#888', borderBottom: '1px solid #333355' }}>
            디자인 선택
          </div>
          {VARIANTS.map(v => (
            <button
              key={v.id}
              onClick={() => { setVariant(v.id); setOpen(false) }}
              className="w-full text-left px-3 py-2.5 text-sm transition hover:opacity-80 flex items-center gap-2"
              style={{
                backgroundColor: variant === v.id ? '#2A2A4E' : 'transparent',
                color: variant === v.id ? '#F0C040' : '#ccc',
              }}>
              {variant === v.id && <span>✓</span>}
              {variant !== v.id && <span style={{ width: '1em', display: 'inline-block' }} />}
              {v.label}
            </button>
          ))}
        </div>
      )}

      {/* 토글 버튼 */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-full shadow-xl text-sm font-bold transition hover:opacity-90"
        style={{ backgroundColor: '#1A1A2E', color: '#F0C040', border: '1px solid #333355' }}>
        🎨 {current?.id}
      </button>
    </div>
  )
}
