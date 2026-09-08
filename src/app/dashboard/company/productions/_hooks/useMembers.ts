import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ProductionMember, UserOption, STAFF_ROLES, OTHER_ROLE } from '../_shared/types'

// 검색은 서버 라우트를 거치므로 왕복이 한 번 든다. 디바운스를 길게 잡으면 그만큼
// 더 늦게 느껴져서 짧게 유지한다. 최소 길이는 2 — 한 글자면 매칭이 너무 넓다.
const SEARCH_DEBOUNCE_MS = 180
const MIN_QUERY = 2

export function useMembers(productionId: string) {
  const supabase = createClient()
  const [members, setMembers] = useState<ProductionMember[]>([])
  const [memberQuery, setMemberQuery] = useState('')
  const [memberDropdown, setMemberDropdown] = useState<UserOption[]>([])
  const [memberSelected, setMemberSelected] = useState<UserOption | null>(null)
  const [memberRole, setMemberRole] = useState('')
  const [memberType, setMemberType] = useState<'cast' | 'staff'>('cast')
  const [memberCharacter, setMemberCharacter] = useState('')
  const [memberAdding, setMemberAdding] = useState(false)
  const [memberAddError, setMemberAddError] = useState('')
  const [memberSearchError, setMemberSearchError] = useState('')
  const [memberSearching, setMemberSearching] = useState(false)
  const [memberRoleCustom, setMemberRoleCustom] = useState('')
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null)
  const [editRole, setEditRole] = useState('')
  const [editRoleCustom, setEditRoleCustom] = useState('')
  const [editType, setEditType] = useState<'cast' | 'staff'>('cast')
  const [editCharacter, setEditCharacter] = useState('')
  const [editSaving, setEditSaving] = useState(false)

  useEffect(() => {
    const q = memberQuery.trim()
    // 상태 변경은 전부 타이머 안에서 한다. 이펙트 본문에서 곧바로 setState하면
    // 렌더가 연쇄로 일어난다(react-hooks/set-state-in-effect).
    const timer = setTimeout(async () => {
      if (q.length < MIN_QUERY) { setMemberDropdown([]); setMemberSearchError(''); return }
      setMemberSearching(true)
      // 검색은 서버가 한다. 브라우저에서 users를 이메일로 조회하면 가입 여부를 캐낼 수
      // 있으므로, 라우트가 이메일은 정확히 일치할 때만 찾고 결과에 이메일을 담지 않는다.
      const res = await fetch(`/api/company/members?q=${encodeURIComponent(q)}`)
      const body = await res.json().catch(() => null)

      // 요청 실패를 빈 결과와 같이 처리하면 "검색 결과가 없습니다"로 보인다.
      // 운영자가 400 을 받고 있었는데 원인이 화면에 전혀 드러나지 않았다.
      setMemberSearching(false)

      if (!res.ok) {
        setMemberDropdown([])
        setMemberSearchError(body?.error ?? `검색에 실패했습니다 (${res.status})`)
        return
      }

      setMemberSearchError('')
      setMemberDropdown((body?.users ?? []) as UserOption[])
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [memberQuery])

  const handleMemberAdd = async () => {
    const resolvedRole = memberType === 'staff' && memberRole === OTHER_ROLE
      ? memberRoleCustom.trim()
      : memberRole.trim()
    if (!memberSelected || !resolvedRole) return
    setMemberAdding(true)
    const { data: inserted, error: insertError } = await supabase
      .from('production_members')
      .insert({
        production_id: productionId,
        user_id: memberSelected.id,
        role_in_production: resolvedRole,
        member_type: memberType,
        character_name: memberCharacter.trim() || null,
      })
      .select('id, user_id, role_in_production, member_type, character_name, users ( id, name )')
      .single()

    if (insertError) {
      if (insertError.code === '23505') {
        setMemberAddError('이미 등록된 멤버입니다. 변경이 필요하면 수정을 통해서 변경해주세요.')
      } else {
        setMemberAddError('추가 실패: ' + insertError.message)
      }
    } else if (inserted) {
      setMembers(prev => [...prev, inserted as unknown as ProductionMember])
      setMemberQuery('')
      setMemberRole('')
      setMemberRoleCustom('')
      setMemberCharacter('')
      setMemberType('cast')
      setMemberSelected(null)
      setMemberDropdown([])
      setMemberAddError('')
    }
    setMemberAdding(false)
  }

  const handleMemberDelete = async (memberId: string) => {
    const { error: deleteError } = await supabase
      .from('production_members')
      .delete()
      .eq('id', memberId)
    if (!deleteError) {
      setMembers(prev => prev.filter(m => m.id !== memberId))
    }
  }

  const startEdit = (m: ProductionMember) => {
    setEditingMemberId(m.id)
    setEditType(m.member_type as 'cast' | 'staff')
    setEditCharacter(m.character_name ?? '')
    // STAFF_ROLES 는 as const 라 리터럴 유니온이다. 임의 문자열과 비교하려면 넓혀야 한다.
    const knownRoles: readonly string[] = STAFF_ROLES.slice(0, -1)
    if (m.member_type === 'staff' && !knownRoles.includes(m.role_in_production)) {
      setEditRole(OTHER_ROLE)
      setEditRoleCustom(m.role_in_production)
    } else {
      setEditRole(m.role_in_production)
      setEditRoleCustom('')
    }
  }

  const handleMemberUpdate = async (memberId: string) => {
    const resolvedEditRole = editType === 'staff' && editRole === OTHER_ROLE
      ? editRoleCustom.trim()
      : editRole.trim()
    if (!resolvedEditRole) return
    setEditSaving(true)
    const { error: updateError } = await supabase
      .from('production_members')
      .update({
        role_in_production: resolvedEditRole,
        member_type: editType,
        character_name: editCharacter.trim() || null,
      })
      .eq('id', memberId)
    if (!updateError) {
      setMembers(prev => prev.map(m => m.id === memberId
        ? { ...m, role_in_production: resolvedEditRole, member_type: editType, character_name: editCharacter.trim() || null }
        : m
      ))
      setEditingMemberId(null)
    }
    setEditSaving(false)
  }

  return {
    members, setMembers,
    memberQuery, setMemberQuery,
    memberDropdown, setMemberDropdown,
    memberSelected, setMemberSelected,
    memberRole, setMemberRole,
    memberType, setMemberType,
    memberCharacter, setMemberCharacter,
    memberAdding,
    memberAddError,
    memberSearchError,
    memberSearching,
    memberRoleCustom, setMemberRoleCustom,
    editingMemberId, setEditingMemberId,
    editRole, setEditRole,
    editRoleCustom, setEditRoleCustom,
    editType, setEditType,
    editCharacter, setEditCharacter,
    editSaving,
    handleMemberAdd,
    handleMemberDelete,
    startEdit,
    handleMemberUpdate,
  }
}

export type UseMembersReturn = ReturnType<typeof useMembers>
