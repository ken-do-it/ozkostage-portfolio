import { extractExternalUrls } from '@/lib/communityContent'

const URL_PATTERN = /(https?:\/\/[^\s<>]+)/gi
const BOLD_PATTERN = /(\*\*[^*]+\*\*)/g

function InlineContent({ text }: { text: string }) {
  return text.split(URL_PATTERN).map((part, index) => {
    if (/^https?:\/\//i.test(part)) {
      const href = part.replace(/[),.;!?]+$/, '')
      const suffix = part.slice(href.length)
      let label = href
      try { label = new URL(href).hostname.replace(/^www\./, '') }
      catch { /* keep the original text */ }
      return (
        <span key={`${part}-${index}`}>
          <a href={href} target="_blank" rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 break-all hover:opacity-70">
            {label} ↗
          </a>{suffix}
        </span>
      )
    }
    return part.split(BOLD_PATTERN).map((piece, pieceIndex) =>
      piece.startsWith('**') && piece.endsWith('**')
        ? <strong key={`${piece}-${pieceIndex}`}>{piece.slice(2, -2)}</strong>
        : piece
    )
  })
}

export default function PostContent({ content }: { content: string }) {
  const standaloneUrls = new Set(
    extractExternalUrls(content).filter(url => content.split('\n').some(line => line.trim() === url))
  )
  const lines = content.split('\n')

  return (
    <div className="space-y-4 text-[15px] leading-7 break-words">
      {lines.map((line, index) => {
        const trimmed = line.trim()
        if (!trimmed || standaloneUrls.has(trimmed)) return trimmed ? null : <div key={index} className="h-1" />
        if (trimmed.startsWith('### ')) return <h3 key={index} className="pt-2 text-lg font-bold"><InlineContent text={trimmed.slice(4)} /></h3>
        if (trimmed.startsWith('## ')) return <h2 key={index} className="pt-3 text-xl font-bold"><InlineContent text={trimmed.slice(3)} /></h2>
        if (/^[-•]\s+/.test(trimmed)) return <div key={index} className="flex gap-2 pl-1"><span aria-hidden>•</span><p><InlineContent text={trimmed.replace(/^[-•]\s+/, '')} /></p></div>
        return <p key={index}><InlineContent text={line} /></p>
      })}
    </div>
  )
}

