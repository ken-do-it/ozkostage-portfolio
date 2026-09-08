export function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export function extractExternalUrls(content: string) {
  const matches = content.match(/https?:\/\/[^\s<>]+/gi) ?? []
  const cleaned = matches.map(value => value.replace(/[),.;!?]+$/, ''))
  return [...new Set(cleaned.map(safeExternalUrl).filter((url): url is string => Boolean(url)))]
}

export function externalLinkName(value: string, labels: { instagram: string; youtube: string; website: string }) {
  const hostname = new URL(value).hostname.replace(/^www\./, '')
  if (hostname === 'instagram.com' || hostname.endsWith('.instagram.com')) return labels.instagram
  if (hostname === 'youtube.com' || hostname === 'youtu.be' || hostname.endsWith('.youtube.com')) return labels.youtube
  return labels.website
}

