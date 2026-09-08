'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { toUserMessage, isStaleAccountError } from '@/lib/dbErrors'
import { uploadCommunityImage } from '@/lib/communityMedia'

const CATEGORIES = ['free', 'meetup'] as const
type Category = typeof CATEGORIES[number]

export default function NewPostPage() {
  const t = useTranslations('community')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const supabase = createClient()

  const [userId, setUserId] = useState<string | null>(null)
  const [category, setCategory] = useState<Category>('free')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [location, setLocation] = useState('')
  const [scheduleText, setScheduleText] = useState('')
  const [timeText, setTimeText] = useState('')
  const [feeText, setFeeText] = useState('')
  const [externalUrl, setExternalUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      // getSession 이 아니라 getUser: getSession 은 브라우저에 저장된 JWT 를 그대로
      // 읽을 뿐 서버에 확인하지 않는다. 삭제된 계정도 토큰 만료 전까지는 로그인
      // 상태로 보여서, 글쓰기 폼까지 들어간 뒤 DB 외래키에서야 막혔다.
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserId(user.id)
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setSubmitting(true)
    setError('')

    let uploadedPath: string | null = null
    let imageUrl: string | null = null
    try {
      if (imageFile) {
        const uploaded = await uploadCommunityImage(supabase, userId, imageFile)
        uploadedPath = uploaded.path
        imageUrl = uploaded.publicUrl
      }
    } catch (uploadError) {
      const code = uploadError instanceof Error ? uploadError.message : ''
      setError(code === 'invalid-image-type' ? t('imageTypeError') : code === 'image-too-large' ? t('imageSizeError') : t('imageUploadError'))
      setSubmitting(false)
      return
    }

    const { data, error: insertError } = await supabase
      .from('posts')
      .insert({
        author_id: userId,
        category,
        title: title.trim(),
        content: content.trim(),
        image_urls: imageUrl ? [imageUrl] : [],
        location: category === 'meetup' ? location.trim() || null : null,
        schedule_text: category === 'meetup' ? scheduleText.trim() || null : null,
        time_text: category === 'meetup' ? timeText.trim() || null : null,
        fee_text: category === 'meetup' ? feeText.trim() || null : null,
        external_url: externalUrl.trim() || null,
      })
      .select('id')
      .single()

    if (insertError || !data) {
      if (uploadedPath) await supabase.storage.from('community').remove([uploadedPath])
      setError(toUserMessage(insertError, '등록에 실패했습니다. 잠시 후 다시 시도해주세요.'))
      // 내 계정이 DB 에 없다 = 토큰만 남은 상태. 남겨두면 계속 같은 실패를 반복한다.
      if (isStaleAccountError(insertError)) {
        await supabase.auth.signOut()
        setUserId(null)
      }
      setSubmitting(false)
      return
    }

    router.refresh()
    router.push(`/community/${data.id}`)
  }

  const inputStyle = {
    borderColor: colors.border,
    color: colors.black,
    backgroundColor: colors.background,
  }
  const inputClass = 'w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition'

  const categoryLabelMap: Record<Category, string> = {
    free: t('categoryFree'),
    meetup: t('categoryMeetup'),
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="mb-4 font-semibold" style={{ color: colors.black }}>{t('loginRequired')}</p>
        <Link href="/login"
          className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('loginBtn')}
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link href="/community"
        className="text-sm hover:opacity-70 transition mb-6 inline-block"
        style={{ color: colors.blackLight }}>
        {t('backToList')}
      </Link>

      <h1 className="text-2xl font-bold mb-8" style={{ color: colors.black }}>
        ✏️ {t('newTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 카테고리 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('categoryLabel')}
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition border-2"
                style={{
                  backgroundColor: category === cat ? colors.green : 'transparent',
                  color: category === cat ? '#fff' : colors.blackLight,
                  borderColor: category === cat ? colors.green : colors.border,
                }}>
                {categoryLabelMap[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('titleLabel')}
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className={inputClass}
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            placeholder={t('titlePlaceholder')}
            maxLength={100}
            required
          />
        </div>

        {/* 내용 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('contentLabel')}
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={12}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            placeholder={t('contentPlaceholder')}
            maxLength={10000}
            required
          />
        </div>

        {category === 'meetup' && (
          <fieldset className="space-y-4 rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
            <legend className="px-2 text-sm font-bold">{t('meetupInfoTitle')}</legend>
            {[
              ['location', t('locationLabel'), location, setLocation, t('locationPlaceholder')],
              ['schedule', t('scheduleLabel'), scheduleText, setScheduleText, t('schedulePlaceholder')],
              ['time', t('timeLabel'), timeText, setTimeText, t('timePlaceholder')],
              ['fee', t('feeLabel'), feeText, setFeeText, t('feePlaceholder')],
            ].map(([name, label, value, setter, placeholder]) => (
              <label key={name as string} className="block text-sm font-semibold">
                <span className="mb-1 block">{label as string}</span>
                <input value={value as string} onChange={e => (setter as (value: string) => void)(e.target.value)}
                  className={inputClass} style={inputStyle} placeholder={placeholder as string} maxLength={200} />
              </label>
            ))}
          </fieldset>
        )}

        <div>
          <label className="mb-1 block text-sm font-semibold">{t('externalUrlLabel')}</label>
          <input type="url" value={externalUrl} onChange={e => setExternalUrl(e.target.value)}
            className={inputClass} style={inputStyle} placeholder="https://instagram.com/..." maxLength={1000} />
          <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('externalUrlHint')}</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">{t('imageLabel')}</label>
          <input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => setImageFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm" />
          <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('imageHint')}</p>
          {imageFile && <p className="mt-2 text-xs font-medium">{imageFile.name}</p>}
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
            {submitting ? t('submitting') : t('submitBtn')}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>
    </div>
  )
}
