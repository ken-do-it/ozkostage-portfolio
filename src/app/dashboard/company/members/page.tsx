'use client'

/**
 * [극단 관리 - 멤버 관리 페이지] - /dashboard/company/members
 *
 * 극단 관리자가 소속 멤버를 추가/관리하는 페이지입니다.
 * - 이름 또는 이메일 자동완성 검색으로 유저 찾기
 * - 소속 추가 시 "아티스트 디렉토리에 등록" 체크박스로 is_artist_public 동시 설정
 * - 소속 멤버 목록에서 아티스트 on/off 토글 및 소속 제거 가능
 */
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { fetchUserContacts } from '@/lib/userContacts'

interface SearchUser {
  id: string
  name: string
  profile_image_url: string | null
}

interface CompanyMember {
  id: string
  name: string
  role: string
  is_artist_public: boolean
  profile_image_url: string | null
}

export default function MembersPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [members, setMembers] = useState<CompanyMember[]>([])
  const [loading, setLoading] = useState(true)

  // 자동완성 검색 상태
  const [query, setQuery] = useState('')
  const [dropdown, setDropdown] = useState<SearchUser[]>([])
  const [selected, setSelected] = useState<SearchUser | null>(null)
  const [registerAsArtist, setRegisterAsArtist] = useState(true)
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')
  const [addSuccess, setAddSuccess] = useState('')
  // 목록 쪽 액션(토글/제거)의 오류 — 추가 폼은 선택 상태에서만 보이므로 표시 위치를 나눈다
  const [listError, setListError] = useState('')
  // 연락처는 관계형 조회로 못 가져온다 (user_contacts 뷰가 권한을 판단한다)
  const [memberEmails, setMemberEmails] = useState<Map<string, string | null>>(new Map())

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const router = useRouter()
  const supabase = createClient()

  // 초기 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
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
      if (!profile.company_id) {
        return router.push(profile.role === 'super_admin' ? '/dashboard/admin/users' : '/dashboard')
      }

      setCompanyId(profile.company_id)
      await loadMembers(profile.company_id)
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 소속 멤버 목록 불러오기
  const loadMembers = async (cid: string) => {
    const { data } = await supabase
      .from('users')
      .select('id, name, role, is_artist_public, profile_image_url')
      .eq('company_id', cid)
      .order('name', { ascending: true })
    if (!data) return
    setMembers(data as CompanyMember[])

    // 연락처는 user_contacts 뷰로만 읽을 수 있다 (소속 멤버는 조회 가능)
    const contacts = await fetchUserContacts(supabase, data.map((m) => m.id))
    setMemberEmails(new Map([...contacts].map(([id, c]) => [id, c.email])))
  }

  // 자동완성 검색 (debounce 300ms)
  useEffect(() => {
    if (selected) return
    if (query.length < 2) { setDropdown([]); return }

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      // 검색은 서버가 한다 — 이메일 부분 일치를 브라우저에 열어두면 가입 여부를 캐낼 수 있다
      const res = await fetch(`/api/company/members?q=${encodeURIComponent(query)}`)
      const body = await res.json().catch(() => null)
      setDropdown(res.ok ? (body?.users ?? []) : [])
    }, 300)
  }, [query, selected])

  /**
   * 멤버 변경은 타인의 users 행을 고치는 일이라 브라우저에서 직접 update할 수 없다
   * (RLS가 에러 없이 0행 갱신으로 조용히 무시한다). 서버 라우트가 권한을 검증하고 수행한다.
   */
  const callMembersApi = async (method: 'POST' | 'PATCH' | 'DELETE', body: object) => {
    const res = await fetch('/api/company/members', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error(data?.error ?? t('memberRequestFailed'))
    }
  }

  // 멤버 추가
  const handleAdd = async () => {
    if (!selected || !companyId) return
    setAdding(true)
    setAddError('')
    setAddSuccess('')

    try {
      await callMembersApi('POST', { userId: selected.id, registerAsArtist })
      setAddSuccess(t('memberAddSuccess', { name: selected.name })
        + (registerAsArtist ? t('memberAddSuccessArtist') : ''))
      setSelected(null)
      setQuery('')
      setRegisterAsArtist(true)
      await loadMembers(companyId)
    } catch (e) {
      setAddError(t('memberAddFailed') + ': ' + (e as Error).message)
    }
    setAdding(false)
  }

  // 아티스트 디렉토리 토글
  const handleArtistToggle = async (member: CompanyMember) => {
    const next = !member.is_artist_public
    setListError('')
    try {
      await callMembersApi('PATCH', { userId: member.id, isArtistPublic: next })
      setMembers((prev) => prev.map((m) => m.id === member.id ? { ...m, is_artist_public: next } : m))
    } catch (e) {
      setListError((e as Error).message)
    }
  }

  // 소속 제거
  const handleRemove = async (member: CompanyMember) => {
    if (!confirm(t('memberRemoveConfirm', { name: member.name }))) return
    setListError('')
    try {
      await callMembersApi('DELETE', { userId: member.id })
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
    } catch (e) {
      setListError((e as Error).message)
    }
  }

  const roleLabel = (role: string) => {
    if (role === 'company_admin') return t('membersRoleCompanyAdmin')
    if (role === 'super_admin') return t('membersRoleSuperAdmin')
    return t('membersRoleMember')
  }

  const roleColor = (role: string) => {
    if (role === 'company_admin' || role === 'super_admin') return colors.blue
    return colors.blackLight
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1" style={{ color: colors.black }}>👥 {t('memberMgmt')}</h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('membersSubtitle')}
      </p>

      <div className="flex flex-col lg:flex-row gap-10">

        {/* ── 왼쪽: 멤버 추가 폼 ── */}
        <div className="lg:w-96 flex-shrink-0">
          <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>{t('membersAddTitle')}</h2>

          {/* 자동완성 검색 */}
          <div className="relative mb-3">
            <input
              type="text"
              value={selected ? selected.name : query}
              onChange={(e) => { setQuery(e.target.value); setSelected(null) }}
              placeholder={t('membersSearch')}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{
                borderColor: selected ? colors.green : colors.border,
                color: colors.black,
                backgroundColor: colors.background,
              }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => {
                setTimeout(() => setDropdown([]), 150)
                e.target.style.borderColor = selected ? colors.green : colors.border
              }}
            />
            {selected && (
              <button
                type="button"
                onClick={() => { setSelected(null); setQuery('') }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs hover:opacity-70"
                style={{ color: colors.blackLight }}>✕</button>
            )}

            {/* 드롭다운 */}
            {dropdown.length > 0 && !selected && (
              <div className="absolute z-10 w-full mt-1 rounded-xl border-2 shadow-lg overflow-hidden"
                style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                {dropdown.map((u) => (
                  <button key={u.id} type="button"
                    onMouseDown={() => { setSelected(u); setQuery(''); setDropdown([]) }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:opacity-80 transition"
                    style={{ backgroundColor: colors.background }}>
                    <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: colors.green }}>
                      {u.profile_image_url
                        ? <Image src={u.profile_image_url} fill sizes="32px" className="object-cover" alt="" />
                        : u.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: colors.black }}>{u.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {query.length >= 2 && dropdown.length === 0 && !selected && (
              <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('membersNoSearch')}</p>
            )}
          </div>

          {/* 선택 후 옵션 */}
          {selected && (
            <div className="rounded-xl border-2 p-4 space-y-3" style={{ borderColor: colors.border }}>
              {/* 아티스트 디렉토리 등록 체크박스 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={registerAsArtist}
                  onChange={(e) => setRegisterAsArtist(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-green-600"
                />
                <div>
                  <p className="text-sm font-semibold" style={{ color: colors.black }}>
                    {t('membersRegisterArtist')}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                    {t('membersRegisterArtistHint')}
                  </p>
                </div>
              </label>

              {addError && <p className="text-xs" style={{ color: colors.red }}>{addError}</p>}

              <button
                onClick={handleAdd}
                disabled={adding}
                className="w-full py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
                style={{ backgroundColor: adding ? colors.blackLight : colors.green }}>
                {adding ? t('membersAdding') : t('membersAddBtn')}
              </button>
            </div>
          )}

          {addSuccess && (
            <p className="mt-3 text-xs" style={{ color: colors.green }}>✅ {addSuccess}</p>
          )}

          {/* 안내 */}
          <div className="mt-6 rounded-xl p-4" style={{ backgroundColor: colors.borderA44 }}>
            <p className="text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('membersInfoTitle')}</p>
            <ul className="text-xs space-y-1" style={{ color: colors.blackLight }}>
              <li>• {t('membersInfo1')}</li>
              <li>• {t('membersInfo2')}</li>
              <li>• {t('membersInfo3')}</li>
            </ul>
          </div>
        </div>

        {/* ── 오른쪽: 소속 멤버 목록 ── */}
        <div className="flex-1">
          <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>
            {t('membersList', { count: members.length })}
          </h2>

          {listError && (
            <p className="mb-3 text-xs" style={{ color: colors.red }}>{listError}</p>
          )}

          {members.length > 0 ? (
            <div className="flex flex-col gap-2 max-w-md">
              {members.map((m) => (
                <div key={m.id}
                  className="flex items-center gap-4 px-4 py-3 rounded-xl border-2"
                  style={{ borderColor: colors.border }}>

                  {/* 프로필 사진 */}
                  <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: colors.green }}>
                    {m.profile_image_url
                      ? <Image src={m.profile_image_url} fill sizes="40px" className="object-cover" alt="" />
                      : m.name.charAt(0)}
                  </div>

                  {/* 이름 / 이메일 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm" style={{ color: colors.black }}>{m.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: roleColor(m.role) }}>
                        {roleLabel(m.role)}
                      </span>
                      {m.is_artist_public && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: colors.gold, color: colors.black }}>
                          {t('membersArtistBadge')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs mt-0.5 truncate" style={{ color: colors.blackLight }}>{memberEmails.get(m.id)}</p>
                  </div>

                  {/* 액션 버튼 */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleArtistToggle(m)}
                      className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                      style={{
                        color: m.is_artist_public ? colors.green : colors.blackLight,
                        borderColor: m.is_artist_public ? colors.green : colors.border,
                      }}>
                      {m.is_artist_public ? t('membersArtistOn') : t('membersArtistOff')}
                    </button>
                    {m.role !== 'company_admin' && m.role !== 'super_admin' && (
                      <button
                        onClick={() => handleRemove(m)}
                        className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                        style={{ color: colors.red, borderColor: colors.red + '66' }}>
                        {t('membersRemove')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center rounded-xl border-2" style={{ borderColor: colors.border }}>
              <p className="text-2xl mb-2">👥</p>
              <p className="text-sm" style={{ color: colors.blackLight }}>{t('membersEmpty')}</p>
              <p className="text-xs mt-1" style={{ color: colors.blackLight }}>{t('membersEmptyHint')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
