'use client'

/**
 * [극단 설정 페이지] - /dashboard/company/settings
 *
 * 극단 관리자가 자신의 극단 정보를 수정하는 페이지입니다.
 * - 슬러그/활성화/삭제는 관리자(super_admin) 전용이므로 이 페이지에서 제외
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { checkSession } from '@/lib/session'

export default function CompanySettingsPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [slug, setSlug] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [instagram, setInstagram] = useState('')
  const [facebook, setFacebook] = useState('')
  const [foundedYear, setFoundedYear] = useState('')
  const [city, setCity] = useState('')
  const [fetching, setFetching] = useState(true)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', user.id)
        .single()

      if (!profile?.company_id) {
        setFetching(false)
        return
      }

      setCompanyId(profile.company_id)

      const { data } = await supabase
        .from('companies')
        .select('*')
        .eq('id', profile.company_id)
        .single()

      if (data) {
        setSlug(data.slug || '')
        setName(data.name || '')
        setDescription(data.description || '')
        setLogoUrl(data.logo_url || '')
        setEmail(data.contact_email || '')
        setPhone(data.contact_phone || '')
        setWebsite(data.website_url || '')
        setInstagram(data.instagram_url || '')
        setFacebook(data.facebook_url || '')
        setFoundedYear(data.founded_year?.toString() || '')
        setCity(data.city || '')
      }
      setFetching(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogoUpload = async (file: File) => {
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED.includes(file.type)) { setError('JPEG, PNG, WebP 이미지만 업로드할 수 있습니다.'); return }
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
      const fileName = `logos/${companyId}_${Date.now()}.${fileExt}`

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
    if (numbers.length > 4 && numbers.length <= 7) {
      formatted = `${numbers.slice(0, 4)}-${numbers.slice(4)}`
    } else if (numbers.length > 7) {
      formatted = `${numbers.slice(0, 4)}-${numbers.slice(4, 7)}-${numbers.slice(7, 11)}`
    }
    setPhone(formatted)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyId) return
    setLoading(true)
    setError('')

    const { error: updateError } = await supabase
      .from('companies')
      .update({
        name,
        description: description || null,
        logo_url: logoUrl || null,
        contact_email: email || null,
        contact_phone: phone || null,
        website_url: website || null,
        instagram_url: instagram || null,
        facebook_url: facebook || null,
        founded_year: foundedYear ? parseInt(foundedYear) : null,
        city: city || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', companyId)

    setLoading(false)

    if (updateError) {
      setError('저장에 실패했습니다: ' + updateError.message)
      return
    }

    router.push('/dashboard/company/settings?saved=1')
  }

  const inputStyle = {
    borderColor: colors.border,
    color: colors.black,
    backgroundColor: colors.background,
  }

  const focusGreen = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = colors.green)
  const blurBorder = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = colors.border)

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  if (!companyId) return (
    <div className="text-center py-24">
      <p className="text-lg font-bold mb-2" style={{ color: colors.black }}>{t('compNoCompany')}</p>
      <p className="text-sm" style={{ color: colors.blackLight }}>{t('compNoCompanyHint')}</p>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1" style={{ color: colors.black }}>⚙️ {t('settingsTitle')}</h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>{t('settingsSubtitle')}</p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 극단명 + 슬러그 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsName')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              슬러그 <span className="font-normal text-xs" style={{ color: colors.blackLight }}>(수정 불가)</span>
            </label>
            <input
              type="text"
              value={slug}
              readOnly
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm cursor-not-allowed"
              style={{ borderColor: colors.border, color: colors.blackLight, backgroundColor: colors.borderA22 }}
            />
            {slug && (
              <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
                URL: /companies/<span style={{ color: colors.green }}>{slug}</span>
              </p>
            )}
          </div>
        </div>

        {/* 극단 소개 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('settingsDesc')}
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={focusGreen}
            onBlur={blurBorder}
            placeholder={t('settingsDescPlaceholder')}
          />
        </div>

        {/* 로고 이미지 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('settingsLogo')}
          </label>

          {/* 미리보기 + 파일 업로드 버튼 */}
          <div className="flex items-center gap-4 mb-3">
            <div className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 border-2"
              style={{ borderColor: colors.border, backgroundColor: colors.green + '15' }}>
              {logoUrl ? (
                <Image src={logoUrl} alt="로고" fill sizes="80px" className="object-cover" />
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
                  {uploading ? t('settingsLogoUploading') : t('settingsLogoUpload')}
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
                {t('settingsLogoHint')}
              </span>
              <span className="text-xs" style={{ color: colors.blackLight }}>
                JPEG · PNG · WebP · 최대 10MB
              </span>
            </div>
          </div>

          {/* URL 직접 입력 */}
          <div>
            <p className="text-xs font-medium mb-1" style={{ color: colors.blackLight }}>{t('settingsLogoUrl')}</p>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="https://..."
            />
          </div>
        </div>

        {/* 설립연도 + 지역 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsFoundedYear')}
            </label>
            <input
              type="number"
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="2020"
              min="1900"
              max="2099"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsCity')}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="Sydney"
            />
          </div>
        </div>

        {/* 이메일 + 전화번호 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsEmail')}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="contact@theatre.com"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsPhone')}
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="0412-345-678"
            />
          </div>
        </div>

        {/* 웹사이트 + 인스타그램 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsWebsite')}
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="https://theatre.com"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('settingsInstagram')}
            </label>
            <input
              type="url"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={inputStyle}
              onFocus={focusGreen}
              onBlur={blurBorder}
              placeholder="https://instagram.com/..."
            />
          </div>
        </div>

        {/* 페이스북 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('settingsFacebook')}
          </label>
          <input
            type="url"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={inputStyle}
            onFocus={focusGreen}
            onBlur={blurBorder}
            placeholder="https://facebook.com/..."
          />
        </div>

        {/* 에러 / 성공 메시지 */}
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
            {loading ? t('settingsSaving') : tCommon('save')}
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard/company')}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>
    </div>
  )
}
