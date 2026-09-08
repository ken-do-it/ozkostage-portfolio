'use client'

/**
 * [관리자 - 새 극단 등록 페이지] - /dashboard/admin/companies/new
 *
 * super_admin이 새 극단을 플랫폼에 등록하는 폼 페이지입니다.
 * - 극단명, 슬러그(URL), 소개, 이메일, 전화번호, 웹사이트 입력
 * - 극단명 입력 시 슬러그 자동 생성 (한글 제거, 공백 → 하이픈)
 * - 전화번호 자동 포맷 (0426-461-290 형식)
 * - 슬러그 중복 시 에러 메시지 표시
 */
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function NewCompanyPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  // 폼 입력값 상태
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [city, setCity] = useState('')
  const [instagram, setInstagram] = useState('')
  const [facebook, setFacebook] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  // 극단명 입력 시 슬러그 자동 생성
  // 예: "시드니 한인 극단" → "sydney-han-in" (한글은 제거됨)
  // 슬러그는 수동으로 수정 가능 (영문, 숫자, 하이픈만 허용)
  const handleNameChange = (value: string) => {
    setName(value)
    const autoSlug = value
      .toLowerCase()
      .replace(/\s+/g, '-')      // 공백을 하이픈으로
      .replace(/[^a-z0-9-]/g, '') // 영문/숫자/하이픈 외 제거 (한글 포함)
    setSlug(autoSlug)
  }



  // 전화번호 자동 포맷 (숫자만 입력 + 자동으로 0426-461-290 형식)
const handlePhoneChange = (value: string) => {
  // 숫자만 추출
  const numbers = value.replace(/[^0-9]/g, '')
  
  // 자동 포맷 적용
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


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!slug) {
      setError(t('adminCompSlugEmpty'))
      setLoading(false)
      return
    }

    // 극단명 중복 확인
    const { data: nameExists } = await supabase
      .from('companies')
      .select('id')
      .eq('name', name)
      .maybeSingle()

    if (nameExists) {
      setError(t('adminCompNameDuplicate'))
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase
        .from('companies')
        .insert({
        name,
        slug,
        description: description || null,
        contact_email: email || null,
        contact_phone: phone || null,
        website_url: website || null,
        city: city || null,
        instagram_url: instagram || null,
        facebook_url: facebook || null,
        is_active: true,
        })

    if (insertError) {
      if (insertError.message.includes('duplicate')) {
        setError(t('adminCompSlugDuplicate'))
      } else {
        setError(t('adminCompInsertError') + insertError.message)
      }
      setLoading(false)
      return
    }

    router.push('/dashboard/admin/companies?saved=1')
    router.refresh()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        🏛️ {t('adminCompNewTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminCompNewSubtitle')}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 극단명 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCompNameLabel')}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('adminCompNamePlaceholder')}
            required
          />
          {/[가-힣]/.test(name) && (
            <p className="text-xs mt-1" style={{ color: colors.red }}>
              ⚠️ {t('adminCompNameKoreanWarning')}
            </p>
          )}
        </div>

        {/* 슬러그 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCompSlugLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('adminCompSlugHint2')}</span>
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('adminCompSlugPlaceholder')}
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
            placeholder={t('adminCompDescPlaceholder')}
          />
        </div>

        {/* 연락처 */}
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
              {t('adminCompPhoneLabel')}
            </label>
            <input
              type="text"
              value={phone}
              //onChange={(e) => setPhone(e.target.value)} 기존 입력 방식 대신 자동 포맷 적용
              onChange={(e) => handlePhoneChange(e.target.value)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="04xx-xxx-xxx"
            />
          </div>
        </div>

        {/* 웹사이트 + 도시 */}
        <div className="grid grid-cols-2 gap-4">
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
        </div>

        {/* SNS */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              Instagram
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
              Facebook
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
          <div className="rounded-lg px-4 py-3 border" style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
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
            {loading ? t('adminCompSubmitting') : t('adminCompSubmitBtn')}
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