import { useState, useRef } from 'react'
import { PerformanceSchedule } from '../_shared/types'
import { addDays, sortSchedules } from '../_shared/scheduleUtils'

export function useSchedules() {
  const [schedules, setSchedules] = useState<PerformanceSchedule[]>([])
  // DB에서 불러온 원본 ID 목록 — 저장 시 삭제 대상 계산에 사용
  const dbScheduleIds = useRef<Set<string>>(new Set())

  // DB에서 불러온 회차 세팅 시 원본 ID를 기록
  const setSchedulesFromDb = (data: PerformanceSchedule[]) => {
    dbScheduleIds.current = new Set(data.map(s => s.id))
    setSchedules(data)
  }
  const [schedDate, setSchedDate] = useState('')
  const [schedTime, setSchedTime] = useState('')
  const [schedEndTime, setSchedEndTime] = useState('')
  const [schedNotes, setSchedNotes] = useState('')
  const [editingSchedId, setEditingSchedId] = useState<string | null>(null)
  const [editOriginal, setEditOriginal] = useState<PerformanceSchedule | null>(null)
  const [patternOpen, setPatternOpen] = useState(false)
  const [patternStartSat, setPatternStartSat] = useState('')
  const [patternWeeks, setPatternWeeks] = useState(2)
  const [patternSatShows, setPatternSatShows] = useState(2)
  const [patternSunShows, setPatternSunShows] = useState(1)
  const [patternSatTime1, setPatternSatTime1] = useState('14:00')
  const [patternSatTime2, setPatternSatTime2] = useState('18:00')
  const [patternSunTime1, setPatternSunTime1] = useState('14:00')
  const [patternSunTime2, setPatternSunTime2] = useState('18:00')

  const handleScheduleAdd = () => {
    if (!schedDate) return
    const nextNum = schedules.length > 0
      ? Math.max(...schedules.map(s => s.show_number ?? 0)) + 1
      : 1
    const newSched: PerformanceSchedule = {
      id: crypto.randomUUID(),
      show_date: schedDate,
      show_time: schedTime || null,
      // 시작 시간이 없으면 종료만 남아도 보여줄 방법이 없다
      show_end_time: (schedTime && schedEndTime) ? schedEndTime : null,
      show_number: nextNum,
      notes: schedNotes.trim() || null,
    }
    setSchedules(prev => sortSchedules([...prev, newSched]))
    setSchedDate('')
    setSchedTime('')
    setSchedEndTime('')
    setSchedNotes('')
  }

  const startEditSched = (s: PerformanceSchedule) => {
    setEditOriginal(s)
    setEditingSchedId(s.id)
  }

  const confirmEditSched = () => {
    setSchedules(prev => sortSchedules([...prev]))
    setEditingSchedId(null)
    setEditOriginal(null)
  }

  const cancelEditSched = () => {
    if (editOriginal) {
      setSchedules(prev => prev.map(s => s.id === editOriginal.id ? editOriginal : s))
    }
    setEditingSchedId(null)
    setEditOriginal(null)
  }

  const updateSchedField = (schedId: string, fields: Partial<PerformanceSchedule>) => {
    setSchedules(prev => prev.map(s => s.id === schedId ? { ...s, ...fields } : s))
  }

  const handleScheduleDelete = (schedId: string) => {
    setSchedules(prev => prev.filter(s => s.id !== schedId))
  }

  const handleQuickPattern = () => {
    if (!patternStartSat) return
    if (new Date(patternStartSat + 'T00:00:00').getDay() !== 6) return

    let nextNum = schedules.length > 0
      ? Math.max(...schedules.map(s => s.show_number ?? 0)) + 1
      : 1

    const newScheds: PerformanceSchedule[] = []
    const satTimes = [patternSatTime1, patternSatTime2].slice(0, patternSatShows)
    const sunTimes = [patternSunTime1, patternSunTime2].slice(0, patternSunShows)

    for (let week = 0; week < patternWeeks; week++) {
      const satDate = addDays(patternStartSat, week * 7)
      const sunDate = addDays(patternStartSat, week * 7 + 1)
      for (const time of satTimes) {
        newScheds.push({ id: crypto.randomUUID(), show_date: satDate, show_time: time || null, show_end_time: null, show_number: nextNum++, notes: null })
      }
      for (const time of sunTimes) {
        newScheds.push({ id: crypto.randomUUID(), show_date: sunDate, show_time: time || null, show_end_time: null, show_number: nextNum++, notes: null })
      }
    }

    if (newScheds.length > 0) {
      setSchedules(prev => sortSchedules([...prev, ...newScheds]))
      setPatternOpen(false)
    }
  }

  return {
    schedules, setSchedules, setSchedulesFromDb, dbScheduleIds,
    schedDate, setSchedDate,
    schedTime, setSchedTime,
    schedEndTime, setSchedEndTime,
    schedNotes, setSchedNotes,
    editingSchedId,
    editOriginal,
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
  }
}

export type UseSchedulesReturn = ReturnType<typeof useSchedules>
