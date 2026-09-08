'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'

export default function ShareButton({ title }: { title: string }) {
  const t = useTranslations('community')
  const [copied, setCopied] = useState(false)

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title, url: window.location.href }); return }
      catch { return }
    }
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <button type="button" onClick={share}
      className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-black/5">
      {copied ? t('linkCopied') : `↗ ${t('shareBtn')}`}
    </button>
  )
}
