'use client'

import { colors } from '@/lib/colors'
import { getDayKorean } from '../../_shared/scheduleUtils'
import { UseSchedulesReturn } from '../../_hooks/useSchedules'
import { useTranslations, useLocale } from 'next-intl'
import { formatDateOnly, formatTimeRangeShort } from '@/lib/date'

export default function ScheduleSection({ hook }: { hook: UseSchedulesReturn }) {
  const locale = useLocale()
  const {
    schedules,
    schedDate, setSchedDate,
    schedTime, setSchedTime,
    schedEndTime, setSchedEndTime,
    schedNotes, setSchedNotes,
    editingSchedId,
    patternOpen, setPatternOpen,
    patternStartSat, setPatternStartSat,
    patternWeeks, setPatternWeeks,
    patternSatShows, setPatternSatShows,
    patternSunShows, setPatternSunShows,
    patternSatTime1, setPatternSatTime1,
    patternSatTime2, setPatternSatTime2,
    patternSunTime1, setPatternSunTime1,
    patternSunTime2, setPatternSunTime2,
    handleScheduleAdd,
    startEditSched,
    confirmEditSched,
    cancelEditSched,
    updateSchedField,
    handleScheduleDelete,
    handleQuickPattern,
  } = hook

  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')

  return (
    <div className="border-t-2 pt-5" style={{ borderColor: colors.border }}>
      <h2 className="text-lg font-bold mb-1" style={{ color: colors.black }}>🗓️ {t('schedTitle')}</h2>
      <p className="text-xs mb-6" style={{ color: colors.blackLight }}>
        {t('schedSubtitle')}
      </p>

      {/* 빠른 패턴 입력 */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setPatternOpen(!patternOpen)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 text-sm font-medium transition hover:opacity-70"
          style={{ borderColor: colors.gold, color: colors.gold }}>
          ⚡ {t('schedPatternBtn')} {patternOpen ? '▲' : '▼'}
        </button>

        {patternOpen && (
          <div className="mt-3 rounded-xl border-2 p-5 space-y-4"
            style={{ borderColor: colors.gold, backgroundColor: colors.gold + '08' }}>
            <p className="text-xs font-semibold" style={{ color: colors.black }}>
              {t('schedPatternHint')}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>
                  {t('schedFirstSat')}
                </label>
                <input
                  type="date"
                  value={patternStartSat}
                  onChange={(e) => setPatternStartSat(e.target.value)}
                  className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition"
                  style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                  onFocus={(e) => e.target.style.borderColor = colors.gold}
                  onBlur={(e) => e.target.style.borderColor = colors.border}
                />
                {patternStartSat && new Date(patternStartSat + 'T00:00:00').getDay() !== 6 && (
                  <p className="text-xs mt-1" style={{ color: colors.red }}>{t('schedNotSat')}</p>
                )}
                {patternStartSat && new Date(patternStartSat + 'T00:00:00').getDay() === 6 && (
                  <p className="text-xs mt-1" style={{ color: colors.green }}>
                    ✓ {getDayKorean(patternStartSat)}요일
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('schedWeeks')}</label>
                <select
                  value={patternWeeks}
                  onChange={(e) => setPatternWeeks(Number(e.target.value))}
                  className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                  {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}주</option>)}
                </select>
              </div>
            </div>

            {/* 토요일 설정 */}
            <div className="rounded-lg p-3 space-y-2" style={{ backgroundColor: colors.borderA44 }}>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold w-14" style={{ color: colors.black }}>{t('schedSat')}</span>
                <select
                  value={patternSatShows}
                  onChange={(e) => setPatternSatShows(Number(e.target.value))}
                  className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                  style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                  <option value={0}>{t('schedNone')}</option>
                  <option value={1}>{t('schedOnce')}</option>
                  <option value={2}>{t('schedTwice')}</option>
                </select>
              </div>
              {patternSatShows >= 1 && (
                <div className="flex items-center gap-2 ml-14">
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('schedShow1')}</span>
                  <input type="time" value={patternSatTime1}
                    onChange={(e) => setPatternSatTime1(e.target.value)}
                    className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }} />
                </div>
              )}
              {patternSatShows >= 2 && (
                <div className="flex items-center gap-2 ml-14">
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('schedShow2')}</span>
                  <input type="time" value={patternSatTime2}
                    onChange={(e) => setPatternSatTime2(e.target.value)}
                    className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }} />
                </div>
              )}
            </div>

            {/* 일요일 설정 */}
            <div className="rounded-lg p-3 space-y-2" style={{ backgroundColor: colors.borderA44 }}>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold w-14" style={{ color: colors.black }}>{t('schedSun')}</span>
                <select
                  value={patternSunShows}
                  onChange={(e) => setPatternSunShows(Number(e.target.value))}
                  className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                  style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
                  <option value={0}>{t('schedNone')}</option>
                  <option value={1}>{t('schedOnce')}</option>
                  <option value={2}>{t('schedTwice')}</option>
                </select>
              </div>
              {patternSunShows >= 1 && (
                <div className="flex items-center gap-2 ml-14">
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('schedShow1')}</span>
                  <input type="time" value={patternSunTime1}
                    onChange={(e) => setPatternSunTime1(e.target.value)}
                    className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }} />
                </div>
              )}
              {patternSunShows >= 2 && (
                <div className="flex items-center gap-2 ml-14">
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('schedShow2')}</span>
                  <input type="time" value={patternSunTime2}
                    onChange={(e) => setPatternSunTime2(e.target.value)}
                    className="border-2 rounded-lg px-2 py-1 text-xs focus:outline-none"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }} />
                </div>
              )}
            </div>

            {patternStartSat && new Date(patternStartSat + 'T00:00:00').getDay() === 6 && (
              <p className="text-xs" style={{ color: colors.blackLight }}>
                → 총 {patternWeeks}주 × (토 {patternSatShows}회 + 일 {patternSunShows}회) = {patternWeeks * (patternSatShows + patternSunShows)}회차 생성 예정
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleQuickPattern}
                disabled={!patternStartSat || new Date(patternStartSat + 'T00:00:00').getDay() !== 6 || (patternSatShows + patternSunShows === 0)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
                style={{ backgroundColor: colors.gold }}>
                {t('schedGenerate')}
              </button>
              <button
                type="button"
                onClick={() => setPatternOpen(false)}
                className="px-4 py-2 rounded-lg text-sm border transition hover:opacity-70"
                style={{ color: colors.blackLight, borderColor: colors.border }}>
                {tCommon('cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 단일 회차 추가 */}
      <div className="rounded-xl border-2 p-5 mb-6" style={{ borderColor: colors.border }}>
        <p className="text-sm font-semibold mb-3" style={{ color: colors.black }}>{t('schedAddTitle')}</p>
        <div className="grid grid-cols-2 gap-3 mb-2">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('schedDateLabel')}</label>
            <input
              type="date"
              value={schedDate}
              onChange={(e) => setSchedDate(e.target.value)}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
            />
            {schedDate && (
              <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                {getDayKorean(schedDate)}요일
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('schedTimeLabel')}</label>
            <input
              type="time"
              value={schedTime}
              onChange={(e) => setSchedTime(e.target.value)}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
            />
          </div>
        </div>
        {/* 종료 시간 — 하루짜리 행사성 공연용. 비우면 지금처럼 시작 시각만 나온다 */}
        <div className="grid grid-cols-2 gap-3 mb-2">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>
              {t('schedEndTimeLabel')} <span className="font-normal" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input
              type="time"
              value={schedEndTime}
              onChange={(e) => setSchedEndTime(e.target.value)}
              disabled={!schedTime}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition disabled:opacity-50"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
            />
          </div>
        </div>
        <input
          type="text"
          value={schedNotes}
          onChange={(e) => setSchedNotes(e.target.value)}
          placeholder={t('schedMemoPlaceholder')}
          className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition mb-3"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
          onFocus={(e) => e.target.style.borderColor = colors.green}
          onBlur={(e) => e.target.style.borderColor = colors.border}
        />
        <button
          type="button"
          onClick={handleScheduleAdd}
          disabled={!schedDate}
          className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: !schedDate ? colors.blackLight : colors.green }}>
          {t('schedAddBtn')}
        </button>
      </div>

      {/* 등록된 회차 목록 */}
      {schedules.length > 0 ? (
        <div className="space-y-2">
          {schedules.map((s) => (
            <div key={s.id}
              className="rounded-lg px-4 py-3"
              style={{ backgroundColor: colors.borderA44 }}>
              {editingSchedId === s.id ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: colors.blue }}>
                      {s.show_number}회
                    </span>
                    <span className="text-xs" style={{ color: colors.blackLight }}>{t('schedEditing')}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <input
                        type="date"
                        value={s.show_date}
                        onChange={(e) => updateSchedField(s.id, { show_date: e.target.value })}
                        className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition"
                        style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }}
                      />
                      {s.show_date && (
                        <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                          {getDayKorean(s.show_date)}요일
                        </p>
                      )}
                    </div>
                    <input
                      type="time"
                      value={s.show_time?.slice(0, 5) ?? ''}
                      // 시작을 지우면 종료만 남아 표시할 수 없으므로 같이 지운다
                      onChange={(e) => updateSchedField(s.id, {
                        show_time: e.target.value || null,
                        ...(e.target.value ? {} : { show_end_time: null }),
                      })}
                      className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition"
                      style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    />
                    <input
                      type="time"
                      value={s.show_end_time?.slice(0, 5) ?? ''}
                      onChange={(e) => updateSchedField(s.id, { show_end_time: e.target.value || null })}
                      disabled={!s.show_time}
                      title={t('schedEndTimeLabel')}
                      className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition disabled:opacity-50"
                      style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    />
                  </div>
                  <input
                    type="text"
                    value={s.notes ?? ''}
                    onChange={(e) => updateSchedField(s.id, { notes: e.target.value || null })}
                    placeholder={t('schedMemoPlaceholder')}
                    className="w-full border-2 rounded-lg px-3 py-1.5 text-xs focus:outline-none transition"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={confirmEditSched}
                      className="px-3 py-1 rounded-lg text-xs font-bold text-white transition hover:opacity-80"
                      style={{ backgroundColor: colors.green }}>
                      {tCommon('save')}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditSched}
                      className="px-3 py-1 rounded-lg text-xs border transition hover:opacity-70"
                      style={{ color: colors.blackLight, borderColor: colors.border }}>
                      {tCommon('cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: colors.blue }}>
                      {s.show_number}회
                    </span>
                    <span className="text-sm font-medium" style={{ color: colors.black }}>
                      {formatDateOnly(s.show_date, locale, { month: 'long', day: 'numeric' })}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: [0, 6].includes(new Date(s.show_date + 'T00:00:00').getDay()) ? colors.gold + '33' : colors.border,
                        color: [0, 6].includes(new Date(s.show_date + 'T00:00:00').getDay()) ? colors.gold : colors.blackLight,
                      }}>
                      {getDayKorean(s.show_date)}
                    </span>
                    {s.show_time && (
                      <span className="text-xs" style={{ color: colors.blackLight }}>
                        {formatTimeRangeShort(s.show_time, s.show_end_time)}
                      </span>
                    )}
                    {s.notes && (
                      <span className="text-xs" style={{ color: colors.blackLight }}>· {s.notes}</span>
                    )}
                  </div>
                  <div className="flex gap-3 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditSched(s)}
                      className="text-xs hover:opacity-70 transition"
                      style={{ color: colors.blue }}>
                      {tCommon('edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScheduleDelete(s.id)}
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
      ) : (
        <div className="text-center py-8 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="text-3xl mb-2">🗓️</div>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t('schedEmpty')}</p>
          <p className="text-xs mt-1" style={{ color: colors.blackLight }}>{t('schedEmptyHint')}</p>
        </div>
      )}
    </div>
  )
}
