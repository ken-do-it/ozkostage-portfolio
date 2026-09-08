'use client'

/**
 * [관리자 - 극단 수정 페이지] - /dashboard/admin/companies/[id]
 *
 * super_admin이 기존 극단 정보를 수정하는 페이지입니다.
 * - 페이지 진입 시 해당 극단의 현재 데이터를 DB에서 불러와 폼에 자동 채움
 * - 극단명, 슬러그, 소개, 연락처, SNS, 설립연도, 활성화 여부 수정 가능
 * - 로고 이미지 업로드 (Supabase Storage companies 버킷)
 * - 활성화 토글: 비활성화 시 공개 페이지에서 숨겨짐
 * - 삭제 버튼: confirm 다이얼로그 후 완전 삭제 (되돌릴 수 없음)
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { checkSession } from '@/lib/session'
import Image from 'next/image'

export default function EditCompanyPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [city, setCity] = useState('')
  const [instagram, setInstagram] = useState('')
  const [facebook, setFacebook] = useState('')
  const [foundedYear, setFoundedYear] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [logoUrl, setLogoUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const id = params.id as string

  useEffect(() => {
    const fetchCompany = async () => {
      const { data } = await supabase
        .from('companies')
        .select('*')
        .eq('id', id)
        .single()

      if (data) {
        setName(data.name || '')
        setSlug(data.slug || '')
        setDescription(data.description || '')
        setEmail(data.contact_email || '')
        setPhone(data.contact_phone || '')
        setWebsite(data.website_url || '')
        setCity(data.city || '')
        setInstagram(data.instagram_url || '')
        setFacebook(data.facebook_url || '')
        setFoundedYear(data.founded_year?.toString() || '')
        setIsActive(data.is_active ?? false)
        setLogoUrl(data.logo_url || '')
      }
      setFetching(false)
    }
    fetchCompany()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleLogoUpload = async (file: File) => {
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED.includes(file.type)) { setError(t('adminCompLogoTypeError')); return }
    if (file.size > 10 * 1024 * 1024) { setError('파일 크기가 10MB를 초과합니다.'); return }
    // 세션이 끊겨도 화면은 로그인된 상태로 남는다. 그대로 올리면 요청이 익명으로
    // 나가고, 스토리지 정책의 role 검사가 auth.uid() = null 때문에 실패한다.
    // 그러면 권한이 있는 계정인데도 '권한 없음'처럼 보인다. 먼저 확인한다.
    const session = await checkSession(supabase)
    if (!session.ok) {
      setError(t(session.reason === 'expired' ? 'uploadSessionExpired' : 'uploadAuthUnreachable'))
      return
    }

    setUploading(true)
    setError('')
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `logos/${id}_${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('companies')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('companies')
        .getPublicUrl(fileName)

      setLogoUrl(publicUrl)
    } catch (e: unknown) {
      const detail = e instanceof Error ? e.message : String(e)
      setError(t('adminCompLogoUploadError') + ': ' + detail)
    } finally {
      setUploading(false)
    }
  }

  const handlePhoneChange = (value: string) => {
    const numbers = value.replace(/[^0-9]/g, '')
    let formatted = numbers
    if (numbers.length <= 4) {
      formatted = numbers
    } else if (numbers.length <= 7) {
      formatted = `${numbers.slice(0, 4)}-${numbers.slice(4)}`
    } else if (numbers.length <= 10) {
      formatted = `${numbers.slice(0, 4)}-${numbers.slice(4, 7)}-${numbers.slice(7)}`
    } else {
      formatted = `${numbers.slice(0, 4)}-${numbers.slice(4, 7)}-${numbers.slice(7, 10)}`
    }
    setPhone(formatted)
  }

  const isValidUrl = (url: string): boolean => {
    if (!url) return true
    try {
      const parsed = new URL(url)
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (website && !isValidUrl(website)) { setError(t('adminCompWebsiteInvalid')); setLoading(false); return }
    if (instagram && !isValidUrl(instagram)) { setError(t('adminCompInstagramInvalid')); setLoading(false); return }
    if (facebook && !isValidUrl(facebook)) { setError(t('adminCompFacebookInvalid')); setLoading(false); return }
    if (slug && !/^[a-z0-9-]+$/.test(slug)) { setError(t('adminCompSlugInvalid')); setLoading(false); return }

    // 극단명 중복 확인 (자기 자신 제외)
    const { data: nameExists } = await supabase
      .from('companies')
      .select('id')
      .eq('name', name)
      .neq('id', id)
      .maybeSingle()

    if (nameExists) {
      setError(t('adminCompNameDuplicate'))
      setLoading(false)
      return
    }

    const { error: updateError } = await supabase
      .from('companies')
      .update({
        name,
        slug,
        description: description || null,
        contact_email: email || null,
        contact_phone: phone || null,
        website_url: website || null,
        city: city || null,
        instagram_url: instagram || null,
        facebook_url: facebook || null,
        founded_year: foundedYear ? parseInt(foundedYear) : null,
        is_active: isActive,
        logo_url: logoUrl || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      setError(t('adminCompUpdateError') + updateError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/admin/companies?saved=1')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm(`"${name}"\n${t('adminCompDeleteConfirm')}`)) return

    const { error: deleteError } = await supabase
      .from('companies')
      .delete()
      .eq('id', id)

    if (deleteError) {
      setError(t('adminCompDeleteError') + deleteError.message)
      return
    }

    router.push('/dashboard/admin/companies')
    router.refresh()
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🏛️ {t('adminCompEditTitle')}
        </h1>
        <button
          onClick={handleDelete}
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.red }}>
          {tCommon('delete')}
        </button>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminCompEditSubtitle')}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 활성 상태 토글 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('adminCompActivate')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('adminCompActivateHint')}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsActive(!isActive)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isActive ? colors.green : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isActive ? '26px' : '2px' }}>
            </div>
          </button>
        </div>

        {/* 로고 이미지 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('adminCompLogoLabel')}
          </label>
          <div className="flex items-center gap-4 mb-3">
            <div className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 border-2"
              style={{ borderColor: colors.border, backgroundColor: colors.green + '15' }}>
              {logoUrl ? (
                <Image src={logoUrl} alt={t('adminCompLogoAlt')} fill sizes="80px" className="object-cover" />
              ) : (
                <span className="text-3xl">🎭</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="cursor-pointer">
                <span className="inline-block px-4 py-2 rounded-lg text-sm font-medium border-2 transition hover:opacity-70"
                  style={{
                    color: uploading ? colors.blackLight : colors.green,
                    borderColor: uploading ? colors.border : colors.green,
                    cursor: uploading ? 'not-allowed' : 'pointer',
                  }}>
                  {uploading ? t('adminCompLogoUploading') : t('adminCompLogoPick')}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleLogoUpload(file)
                  }}
                />
              </label>
              <span className="text-xs" style={{ color: colors.blackLight }}>
                {t('adminCompLogoHint')}
              </span>
            </div>
          </div>
          {/* URL 직접 입력 */}
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: colors.blackLight }}>{t('adminCompLogoUrlLabel')}</p>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="https://..."
            />
          </div>
        </div>

        {/* 극단명 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCompNameLabel')}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            required
          />
        </div>

        {/* 슬러그 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCompSlugLabel')}
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            required
          />
          {slug && (
            <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
              URL: /companies/<span style={{ color: colors.green }}>{slug}</span>
            </p>
          )}
        </div>

        {/* 소개 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCompDescLabel')}
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
          />
        </div>

        {/* 설립연도 + 전화번호 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompFoundedYear')}
            </label>
            <input
              type="number"
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="2020"
              min="1900"
              max="2099"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompPhoneLabel')}
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="0412-345-678"
            />
          </div>
        </div>

        {/* 이메일 + 웹사이트 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompEmailLabel')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="contact@theatre.com"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompWebsiteLabel')}
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="https://theatre.com"
            />
          </div>
        </div>

        {/* 도시 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCityLabel')}
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="Sydney"
          />
        </div>

        {/* SNS */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompInstagramLabel')}
            </label>
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="https://instagram.com/..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompFacebookLabel')}
            </label>
            <input
              type="url"
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="https://facebook.com/..."
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        {/* 버튼 */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: loading ? colors.blackLight : colors.green }}>
            {loading ? t('adminCompSaving') : tCommon('save')}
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
