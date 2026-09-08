'use client'

/**
 * [극단 관리 - 새 공지 작성 페이지] - /dashboard/company/notices/new
 *
 * company_admin이 새 공지/소식을 작성하는 페이지입니다.
 * - 제목, 내용, 이미지 URL, 고정 여부 입력
 * - 작성 후 공지 목록으로 이동
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function NewNoticePage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [authorId, setAuthorId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isPinned, setIsPinned] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .single()

      if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
        return router.push('/dashboard')
      }

      setCompanyId(profile.company_id)
      setAuthorId(user.id)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyId || !authorId) return
    setLoading(true)
    setError('')

    const { error: insertError } = await supabase
      .from('notices')
      .insert({
        company_id: companyId,
        author_id: authorId,
        title: title.trim(),
        content: content.trim(),
        image_url: imageUrl.trim() || null,
        is_pinned: isPinned,
      })

    if (insertError) {
      setError(t('noticeWriteError') + insertError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/company/notices?saved=1')
    router.refresh()
  }

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }
  const inputClass = "w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        📢 {t('noticeNewTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('noticeNewSubtitle')}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 고정 공지 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('noticePinLabel')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('noticePinHint')}
            </div>
          </div>
          <button type="button" onClick={() => setIsPinned(!isPinned)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isPinned ? colors.gold : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isPinned ? '26px' : '2px' }} />
          </button>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('noticeTitleLabel')}
          </label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('noticeTitlePlaceholder')} required />
        </div>

        {/* 내용 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('noticeContentLabel')}
          </label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)}
            rows={10} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('noticeContentPlaceholder')} required />
        </div>

        {/* 이미지 URL */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('noticeImageLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('noticeOptional')}</span>
          </label>
          <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="https://..." />
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: loading ? colors.blackLight : colors.green }}>
            {loading ? t('noticeSubmitting') : t('noticeSubmitBtn')}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>
    </div>
  )
}
