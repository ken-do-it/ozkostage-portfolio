'use client'

import Image from 'next/image'
import { colors } from '@/lib/colors'
import { STAFF_ROLES, OTHER_ROLE } from '../../_shared/types'
import { UseMembersReturn } from '../../_hooks/useMembers'
import { useTranslations } from 'next-intl'

export default function MemberSection({ hook }: { hook: UseMembersReturn }) {
  const {
    members,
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
  } = hook

  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const tArt = useTranslations('artists')

  return (
    <div className="max-w-2xl mt-10">
      <div className="border-t-2 pt-8" style={{ borderColor: colors.border }}>
        <h2 className="text-lg font-bold mb-1" style={{ color: colors.black }}>👥 {t('castTitle')}</h2>
        <p className="text-xs mb-6" style={{ color: colors.blackLight }}>
          {t('castSubtitle')}
        </p>

        {/* 멤버 추가 */}
        <div className="rounded-xl border-2 p-5 mb-6" style={{ borderColor: colors.border }}>
          <p className="text-sm font-semibold mb-3" style={{ color: colors.black }}>{t('castAddTitle')}</p>

          <div className="relative mb-3">
            <input
              type="text"
              value={memberSelected ? memberSelected.name : memberQuery}
              onChange={(e) => { setMemberQuery(e.target.value); setMemberSelected(null) }}
              placeholder={t('castSearchPlaceholder')}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition"
              style={{ borderColor: memberSelected ? colors.green : colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => { setTimeout(() => setMemberDropdown([]), 150); e.target.style.borderColor = memberSelected ? colors.green : colors.border }}
            />
            {memberSelected && (
              <button type="button" onClick={() => { setMemberSelected(null); setMemberQuery('') }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs hover:opacity-70"
                style={{ color: colors.blackLight }}>✕</button>
            )}

            {memberDropdown.length > 0 && !memberSelected && (
              <div className="absolute z-10 w-full mt-1 rounded-xl border-2 shadow-lg overflow-hidden"
                style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                {memberDropdown.map((u) => (
                  <button key={u.id} type="button"
                    onMouseDown={() => { setMemberSelected(u); setMemberQuery(''); setMemberDropdown([]) }}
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

            {/* 검색 중 · 실패 · 결과 없음을 각각 구분해서 보여준다 */}
            {memberSearchError ? (
              <p className="mt-1 text-xs" style={{ color: colors.red }}>{memberSearchError}</p>
            ) : memberSearching ? (
              <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
            ) : memberQuery.length >= 2 && memberDropdown.length === 0 && !memberSelected && (
              <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('castNoSearch')}</p>
            )}
          </div>

          {memberSelected && (
            <div>
              <div className="grid grid-cols-3 gap-2 mb-2">
                <div className="col-span-2">
                  {memberType === 'staff' ? (
                    <>
                      <select
                        value={memberRole}
                        onChange={(e) => { setMemberRole(e.target.value); setMemberRoleCustom('') }}
                        className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                        style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                        <option value="">{t('castFieldSelect')}</option>
                        {STAFF_ROLES.map(r => (
                          <option key={r} value={r}>
                            {tArt(`specialties.${r}` as Parameters<typeof tArt>[0])}
                          </option>
                        ))}
                      </select>
                      {memberRole === OTHER_ROLE && (
                        <input
                          type="text"
                          value={memberRoleCustom}
                          onChange={(e) => setMemberRoleCustom(e.target.value)}
                          placeholder={t('castCustomPlaceholder')}
                          className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition mt-1"
                          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                          onFocus={(e) => e.target.style.borderColor = colors.green}
                          onBlur={(e) => e.target.style.borderColor = colors.border}
                        />
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value)}
                      placeholder={t('castRolePlaceholder')}
                      className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition"
                      style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                      onFocus={(e) => e.target.style.borderColor = colors.green}
                      onBlur={(e) => e.target.style.borderColor = colors.border}
                    />
                  )}
                </div>
                <div>
                  <select
                    value={memberType}
                    onChange={(e) => { setMemberType(e.target.value as 'cast' | 'staff'); setMemberRole(''); setMemberRoleCustom('') }}
                    className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                    <option value="cast">{t('castActors')}</option>
                    <option value="staff">{t('castStaff')}</option>
                  </select>
                </div>
              </div>
              <input
                type="text"
                value={memberCharacter}
                onChange={(e) => setMemberCharacter(e.target.value)}
                placeholder={memberType === 'cast' ? t('castCharPlaceholder') : t('castSubRolePlaceholder')}
                className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition mb-2"
                style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = colors.border}
              />
              {(() => {
                const canAdd = memberType === 'staff'
                  ? (memberRole !== '' && memberRole !== OTHER_ROLE) || (memberRole === OTHER_ROLE && memberRoleCustom.trim() !== '')
                  : memberRole.trim() !== ''
                return (
                  <button
                    type="button"
                    onClick={handleMemberAdd}
                    disabled={memberAdding || !canAdd}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition hover:opacity-80"
                    style={{ backgroundColor: memberAdding || !canAdd ? colors.blackLight : colors.green }}>
                    {memberAdding ? t('castAdding') : t('castAddBtn')}
                  </button>
                )
              })()}
              {memberAddError && (
                <p className="mt-2 text-xs" style={{ color: colors.red }}>{memberAddError}</p>
              )}
            </div>
          )}
        </div>

        {/* 현재 등록된 멤버 목록 */}
        {members.length > 0 ? (
          <div className="space-y-2">
            {(['cast', 'staff'] as const).map((type) => {
              const filtered = members.filter(m => m.member_type === type)
              if (filtered.length === 0) return null
              return (
                <div key={type} className={type === 'staff' ? 'mt-4' : ''}>
                  <p className="text-xs font-semibold mb-2" style={{ color: colors.blackLight }}>
                    {type === 'cast' ? t('castActors') : t('castStaff')}
                  </p>
                  {filtered.map((m) => (
                    <div key={m.id} className="rounded-lg mb-1 px-4 py-3"
                      style={{ backgroundColor: colors.borderA44 }}>
                      {editingMemberId === m.id ? (
                        <div className="space-y-2">
                          <p className="text-sm font-medium" style={{ color: colors.black }}>
                            {m.users?.name ?? t('castUnknown')}
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-2">
                              {editType === 'staff' ? (
                                <>
                                  <select
                                    value={editRole}
                                    onChange={(e) => { setEditRole(e.target.value); setEditRoleCustom('') }}
                                    className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                                    style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }}>
                                    <option value="">{t('castFieldSelect')}</option>
                                    {STAFF_ROLES.map(r => (
                          <option key={r} value={r}>
                            {tArt(`specialties.${r}` as Parameters<typeof tArt>[0])}
                          </option>
                        ))}
                                  </select>
                                  {editRole === OTHER_ROLE && (
                                    <input
                                      type="text"
                                      value={editRoleCustom}
                                      onChange={(e) => setEditRoleCustom(e.target.value)}
                                      placeholder={t('castCustomPlaceholder')}
                                      className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none mt-1"
                                      style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                                    />
                                  )}
                                </>
                              ) : (
                                <input
                                  type="text"
                                  value={editRole}
                                  onChange={(e) => setEditRole(e.target.value)}
                                  placeholder={t('castRolePlaceholder')}
                                  className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                                  style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }}
                                />
                              )}
                            </div>
                            <select
                              value={editType}
                              onChange={(e) => { setEditType(e.target.value as 'cast' | 'staff'); setEditRole(''); setEditRoleCustom('') }}
                              className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                              <option value="cast">{t('castActors')}</option>
                              <option value="staff">{t('castStaff')}</option>
                            </select>
                          </div>
                          <input
                            type="text"
                            value={editCharacter}
                            onChange={(e) => setEditCharacter(e.target.value)}
                            placeholder={editType === 'cast' ? t('castCharPlaceholder') : t('castSubRolePlaceholder')}
                            className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                          />
                          <div className="flex gap-2">
                            <button type="button" onClick={() => handleMemberUpdate(m.id)}
                              disabled={editSaving || !(editType === 'staff'
                                ? (editRole !== '' && editRole !== OTHER_ROLE) || (editRole === OTHER_ROLE && editRoleCustom.trim() !== '')
                                : editRole.trim() !== '')}
                              className="px-3 py-1 rounded-lg text-xs font-bold text-white"
                              style={{ backgroundColor: editSaving ? colors.blackLight : colors.green }}>
                              {editSaving ? tCommon('loading') : tCommon('save')}
                            </button>
                            <button type="button" onClick={() => setEditingMemberId(null)}
                              className="px-3 py-1 rounded-lg text-xs border"
                              style={{ color: colors.blackLight, borderColor: colors.border }}>
                              {tCommon('cancel')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <span className="text-sm font-medium" style={{ color: colors.black }}>
                              {m.users?.name ?? t('castUnknown')}
                            </span>
                            <span className="text-xs ml-2" style={{ color: colors.blackLight }}>
                              {m.role_in_production}
                              {m.character_name && ` (${m.character_name})`}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => startEdit(m)}
                              className="text-xs hover:opacity-70 transition"
                              style={{ color: colors.blue }}>
                              {tCommon('edit')}
                            </button>
                            <button type="button" onClick={() => handleMemberDelete(m.id)}
                              className="text-xs hover:opacity-70 transition"
                              style={{ color: colors.red }}>
                              {tCommon('delete')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 rounded-xl border-2" style={{ borderColor: colors.border }}>
            <p className="text-sm" style={{ color: colors.blackLight }}>{t('castEmpty')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
