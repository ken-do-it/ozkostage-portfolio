'use client'
/* eslint-disable @next/next/no-img-element -- local blob previews cannot use the Next.js image optimizer */

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { SPECIALTY_VALUES } from '@/lib/specialties'

function PasswordChangeSection() {
  const t = useTranslations('dashboard')
  const supabase = createClient()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 8) { setMsg({ type: 'error', text: t('pwTooShort') }); return }
    if (newPassword !== confirmPassword) { setMsg({ type: 'error', text: t('pwMismatch') }); return }
    setSaving(true)
    setMsg(null)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      setMsg({ type: 'error', text: error.message })
    } else {
      setMsg({ type: 'success', text: t('pwChanged') })
      setNewPassword('')
      setConfirmPassword('')
    }
    setSaving(false)
  }

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }

  return (
    <div className="mt-10 pt-8 border-t-2" style={{ borderColor: colors.border }}>
      <h2 className="text-base font-bold mb-1" style={{ color: colors.black }}>{t('pwChangeTitle')}</h2>
      <p className="text-xs mb-4" style={{ color: colors.blackLight }}>
        {t('pwChangeHint')}
      </p>
      <form onSubmit={handleSubmit} className="space-y-3 max-w-sm">
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('pwNewLabel')}</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            placeholder={t('pwNewPlaceholder')}
            minLength={8}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('pwConfirmLabel')}</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            placeholder={t('pwConfirmPlaceholder')}
            required
          />
        </div>
        {msg && (
          <p className="text-sm" style={{ color: msg.type === 'success' ? colors.green : colors.red }}>
            {msg.text}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: saving ? colors.blackLight : colors.green }}>
          {saving ? t('pwChanging') : t('pwChangeTitle')}
        </button>
      </form>
    </div>
  )
}

// 목록은 src/lib/specialties.ts 한 곳에서 관리한다

interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  bio: string | null
  phone: string | null
  instagram_url: string | null
  website_url: string | null
  is_artist_public: boolean | null
  profile_image_url: string | null
  portfolio_urls: string[] | null
  specialty: string[] | null
}

export default function ProfilePage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const tArt = useTranslations('artists')
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [phone, setPhone] = useState('')
  const [instagramUrl, setInstagramUrl] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [isArtistPublic, setIsArtistPublic] = useState(false)
  const [specialty, setSpecialty] = useState<string[]>([])

  // 프로필 사진
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null)
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null)
  const [existingProfileImageUrl, setExistingProfileImageUrl] = useState<string | null>(null)

  // 포트폴리오 사진 (최대 5장)
  const [existingPortfolioUrls, setExistingPortfolioUrls] = useState<string[]>([])
  const [removedPortfolioUrls, setRemovedPortfolioUrls] = useState<string[]>([])
  const [newPortfolioFiles, setNewPortfolioFiles] = useState<File[]>([])
  const [newPortfolioPreviews, setNewPortfolioPreviews] = useState<string[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const profileImageInputRef = useRef<HTMLInputElement>(null)
  const portfolioInputRef = useRef<HTMLInputElement>(null)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data } = await supabase
        .from('users')
        .select('id, name, role, bio, instagram_url, website_url, is_artist_public, profile_image_url, specialty, portfolio_urls')
        .eq('id', user.id)
        .maybeSingle()

      // 연락처는 users에서 직접 읽을 수 없다. 이메일은 세션에 이미 있고,
      // 전화번호는 본인 행만 돌려주는 user_contacts 뷰에서 가져온다.
      const { data: contact } = await supabase
        .from('user_contacts').select('phone').eq('id', user.id).maybeSingle()

      if (data) {
        const profile = { ...data, email: user.email ?? '', phone: contact?.phone ?? null } as UserProfile
        setProfile(profile)
        setName(profile.name || '')
        setBio(profile.bio || '')
        setPhone(profile.phone || '')
        setInstagramUrl(profile.instagram_url || '')
        setWebsiteUrl(profile.website_url || '')
        setIsArtistPublic(profile.is_artist_public ?? false)
        setExistingProfileImageUrl(profile.profile_image_url || null)
        setSpecialty(profile.specialty ?? [])
        setExistingPortfolioUrls((profile.portfolio_urls ?? []).filter((u): u is string => !!u))
      }
      setLoading(false)
    }
    fetchProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
  const MAX_FILE_SIZE_MB = 10
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

  const validateImageFile = (file: File): string | null => {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return t('profileFileTypeError')
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return t('profileFileSizeError', { max: MAX_FILE_SIZE_MB, size: (file.size / 1024 / 1024).toFixed(1) })
    }
    return null
  }

  // 파일을 Supabase Storage에 업로드하고 URL 반환
  const uploadFile = async (file: File, folder: string) => {
    const validationError = validateImageFile(file)
    if (validationError) throw new Error(validationError)
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`
    const { error } = await supabase.storage.from('user-media').upload(fileName, file)
    if (error) throw error
    const { data: { publicUrl } } = supabase.storage.from('user-media').getPublicUrl(fileName)
    return publicUrl
  }

  // 프로필 사진 선택
  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const validationError = validateImageFile(file)
    if (validationError) { setError(validationError); e.target.value = ''; return }
    setProfileImageFile(file)
    setProfileImagePreview(URL.createObjectURL(file))
  }

  // 포트폴리오 사진 추가 (현재 유지 중 + 새 파일 합쳐서 최대 5장)
  const handlePortfolioAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const invalidFile = files.find(f => validateImageFile(f) !== null)
    if (invalidFile) {
      setError(validateImageFile(invalidFile)!)
      e.target.value = ''
      return
    }
    const kept = existingPortfolioUrls.filter(u => !removedPortfolioUrls.includes(u))
    const available = 5 - kept.length - newPortfolioFiles.length
    const toAdd = files.slice(0, available)
    setNewPortfolioFiles(prev => [...prev, ...toAdd])
    setNewPortfolioPreviews(prev => [...prev, ...toAdd.map(f => URL.createObjectURL(f))])
    // input 초기화 (같은 파일 재선택 가능하게)
    e.target.value = ''
  }

  // 기존 포트폴리오 사진 제거
  const removeExistingPortfolio = (url: string) => {
    setRemovedPortfolioUrls(prev => [...prev, url])
  }

  // 새로 추가한 포트폴리오 사진 제거
  const removeNewPortfolio = (idx: number) => {
    setNewPortfolioFiles(prev => prev.filter((_, i) => i !== idx))
    setNewPortfolioPreviews(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setSaving(true)
    setError('')

    try {
      // 프로필 사진 업로드
      let profileImageUrl = existingProfileImageUrl
      if (profileImageFile) {
        profileImageUrl = await uploadFile(profileImageFile, 'avatars')
      }

      // 포트폴리오 새 사진들 업로드
      const uploadedPortfolioUrls: string[] = []
      for (const file of newPortfolioFiles) {
        const url = await uploadFile(file, 'portfolios')
        uploadedPortfolioUrls.push(url)
      }

      // 유지할 기존 포트폴리오 + 새로 업로드된 것
      const keptExisting = existingPortfolioUrls.filter(u => u && !removedPortfolioUrls.includes(u))
      const finalPortfolioUrls = [...keptExisting, ...uploadedPortfolioUrls].filter(u => !!u)

      const { error: updateError } = await supabase
        .from('users')
        .update({
          name: name.trim(),
          bio: bio.trim() || null,
          phone: phone.trim() || null,
          instagram_url: instagramUrl.trim() || null,
          website_url: websiteUrl.trim() || null,
          is_artist_public: isArtistPublic,
          profile_image_url: profileImageUrl,
          portfolio_urls: finalPortfolioUrls.length > 0 ? finalPortfolioUrls : null,
          specialty: specialty.length > 0 ? specialty : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)

      if (updateError) {
        setError(t('formSaveFailed') + ': ' + updateError.message)
        setSaving(false)
      } else {
        router.push('/dashboard/profile?saved=1')
        router.refresh()
      }
    } catch {
      setError(t('profileUploadError'))
      setSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      t('profileDeleteConfirm')
    )
    if (!confirmed) return

    const res = await fetch('/api/account/delete', { method: 'DELETE' })
    if (res.ok) {
      // 계정이 이미 지워졌으므로 세션도 서버에서 확실히 끊는다
      window.location.assign('/auth/signout?next=/')
    } else {
      setError(t('profileDeleteError'))
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return t('roleAdmin').replace('🔴 ', '')
      case 'company_admin': return t('roleCompanyAdmin').replace('🔵 ', '')
      case 'artist': return t('roleArtist').replace('🟢 ', '')
      default: return t('roleMember').replace('⚪ ', '')
    }
  }

  // 현재 유지 중인 포트폴리오 수 + 새로 추가한 수
  const keptCount = existingPortfolioUrls.filter(u => !removedPortfolioUrls.includes(u)).length
  const totalPortfolioCount = keptCount + newPortfolioFiles.length

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }
  const inputClass = "w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        👤 {t('profileTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('profileSubtitle')}
      </p>

      {/* 계정 정보 (수정 불가) */}
      <div className="rounded-xl border-2 p-5 mb-6"
        style={{ borderColor: colors.border, backgroundColor: colors.borderA22 }}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl text-white"
            style={{ backgroundColor: colors.green }}>
            {profile?.name?.charAt(0) || '?'}
          </div>
          <div>
            <p className="font-bold" style={{ color: colors.black }}>{profile?.email}</p>
            <span className="text-xs px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: colors.blue }}>
              {getRoleLabel(profile?.role || 'user')}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ===== 프로필 사진 ===== */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('profilePhoto')}
          </label>
          <div className="grid grid-cols-5 gap-2">
            {(profileImagePreview || existingProfileImageUrl) ? (
              /* 사진 있을 때: 포트폴리오와 동일한 타일 스타일 */
              <div className="relative group col-span-1">
                <div
                  className="rounded-xl overflow-hidden"
                  style={{ aspectRatio: '1/1', borderWidth: profileImagePreview ? 2 : 0, borderColor: colors.green, borderStyle: 'solid' }}
                  onClick={() => profileImageInputRef.current?.click()}>
                  <img
                    src={profileImagePreview ?? existingProfileImageUrl!}
                    alt={t('profilePhotoAlt')}
                    className="w-full h-full object-cover hover:opacity-90 transition"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => { setProfileImageFile(null); setProfileImagePreview(null); setExistingProfileImageUrl(null) }}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                  style={{ backgroundColor: colors.red }}>
                  ✕
                </button>
              </div>
            ) : (
              /* 사진 없을 때: 포트폴리오 빈 슬롯과 동일한 스타일 */
              <button
                type="button"
                onClick={() => profileImageInputRef.current?.click()}
                className="col-span-1 rounded-xl border-2 border-dashed flex items-center justify-center transition hover:opacity-70"
                style={{ aspectRatio: '1/1', borderColor: colors.border }}>
                <span className="text-2xl" style={{ color: colors.blackLight }}>+</span>
              </button>
            )}
          </div>
          <input
            ref={profileImageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleProfileImageChange}
            className="hidden" />
          <p className="text-xs mt-1" style={{ color: colors.blackLight }}>{t('profileImageHint')}</p>
        </div>

        {/* ===== 포트폴리오 사진 (최대 5장) ===== */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold" style={{ color: colors.black }}>
              {t('profilePortfolio')}
              <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>
                {t('profilePortfolioMax', { count: totalPortfolioCount })}
              </span>
            </label>
            {totalPortfolioCount < 5 && (
              <button
                type="button"
                onClick={() => portfolioInputRef.current?.click()}
                className="text-xs px-3 py-1 rounded-lg border-2 transition hover:opacity-70"
                style={{ borderColor: colors.green, color: colors.green }}>
                {t('profileAddPhoto')}
              </button>
            )}
          </div>
          <input
            ref={portfolioInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handlePortfolioAdd}
            className="hidden" />
          <p className="text-xs mb-2" style={{ color: colors.blackLight }}>{t('profilePortfolioFileHint')}</p>

          {/* 기존 포트폴리오 */}
          {existingPortfolioUrls.filter(u => u && !removedPortfolioUrls.includes(u)).length > 0 || newPortfolioPreviews.length > 0 ? (
            <div className="grid grid-cols-5 gap-2">
              {/* 유지 중인 기존 사진 */}
              {existingPortfolioUrls
                .filter(u => u && !removedPortfolioUrls.includes(u))
                .map((url, idx) => (
                  <div key={idx} className="relative group">
                    <div className="rounded-xl overflow-hidden relative" style={{ aspectRatio: '1/1' }}>
                      <Image src={url} alt={t('profilePortfolioAlt', { n: idx + 1 })} fill sizes="(max-width: 640px) 20vw, 200px" className="object-cover" priority={idx === 0} />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExistingPortfolio(url)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      style={{ backgroundColor: colors.red }}>
                      ✕
                    </button>
                  </div>
                ))}
              {/* 새로 추가한 사진 미리보기 */}
              {newPortfolioPreviews.map((preview, idx) => (
                <div key={`new-${idx}`} className="relative group">
                  <div className="rounded-xl overflow-hidden border-2" style={{ aspectRatio: '1/1', borderColor: colors.green }}>
                    {/* blob: URL 미리보기 — Next.js Image는 blob URL 미지원으로 img 사용 */}
                    <img src={preview} alt={t('profileNewPhotoAlt', { n: idx + 1 })} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNewPortfolio(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    style={{ backgroundColor: colors.red }}>
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed py-6 text-center"
              style={{ borderColor: colors.border }}>
              <p className="text-sm" style={{ color: colors.blackLight }}>
                {t('profilePortfolioHint')}
              </p>
            </div>
          )}
        </div>

        {/* 이름 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('profileNameLabel')}
          </label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('profileNamePlaceholder')} required />
        </div>

        {/* 자기소개 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('profileBioLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('profileOptional')}</span>
          </label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)}
            rows={4} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('profileBioPlaceholder')} />
        </div>

        {/* 전문 분야 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('profileSpecialtyLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('profileSpecialtyOptional')}</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SPECIALTY_VALUES.map((s) => {
              const active = specialty.includes(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpecialty(prev =>
                    active ? prev.filter(x => x !== s) : [...prev, s]
                  )}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                  style={{
                    borderColor: active ? colors.gold : colors.border,
                    backgroundColor: active ? colors.gold : 'transparent',
                    color: active ? colors.black : colors.blackLight,
                  }}>
                  {tArt(`specialties.${s}` as Parameters<typeof tArt>[0])}
                </button>
              )
            })}
          </div>
        </div>

        {/* 전화번호 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('profilePhoneLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('profileOptional')}</span>
          </label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('profilePhonePlaceholder')} />
        </div>

        {/* 인스타그램 URL */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('profileInstagramLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('profileOptional')}</span>
          </label>
          <input type="url" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="https://www.instagram.com/..." />
        </div>

        {/* 웹사이트 URL */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('profileWebsiteLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('profileOptional')}</span>
          </label>
          <input type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="https://..." />
        </div>

        {/* 아티스트 디렉토리 등록 */}
        <div className="rounded-xl border-2 p-4"
          style={{ borderColor: isArtistPublic ? colors.gold : colors.border }}>
          <div className="flex items-center justify-between">
            <div className="flex-1 pr-4">
              <div className="font-semibold text-sm mb-0.5" style={{ color: colors.black }}>
                {t('profileArtistToggle')}
              </div>
              <div className="text-xs" style={{ color: colors.blackLight }}>
                {t('profileArtistToggleHint')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsArtistPublic(!isArtistPublic)}
              className="w-12 h-6 rounded-full transition-colors relative flex-shrink-0"
              style={{ backgroundColor: isArtistPublic ? colors.gold : colors.border }}>
              <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
                style={{ left: isArtistPublic ? '26px' : '2px' }} />
            </button>
          </div>
          {isArtistPublic && (
            <p className="text-xs mt-2 font-medium" style={{ color: colors.green }}>
              {t('profileArtistPublic')}
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: saving ? colors.blackLight : colors.green }}>
            {saving ? t('profileSaving') : tCommon('save')}
          </button>
          <button type="button" disabled={saving}
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border-2 transition hover:opacity-70"
            style={{ borderColor: colors.border, color: colors.blackLight }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>

      {/* 비밀번호 변경 */}
      <PasswordChangeSection />

      {/* 회원 탈퇴 */}
      <div className="mt-8 pt-8 border-t-2" style={{ borderColor: colors.border }}>
        <h2 className="text-base font-bold mb-1" style={{ color: colors.red }}>{t('profileDeleteTitle')}</h2>
        <p className="text-xs mb-4" style={{ color: colors.blackLight }}>
          {t('profileDeleteDesc')}
        </p>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="px-5 py-2 rounded-lg text-sm font-bold border-2 transition hover:opacity-70"
          style={{ color: colors.red, borderColor: colors.red }}>
          {t('profileDeleteTitle')}
        </button>
      </div>

    </div>
  )
}
