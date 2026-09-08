'use client'

/**
 * [극단 관리 - 이벤트 등록 페이지] - /dashboard/company/events/new
 *
 * 폼 자체는 수정 화면과 동일하므로 EventForm 에 있습니다.
 */
import { useTranslations } from 'next-intl'
import EventForm from '../_components/EventForm'

export default function NewEventPage() {
  const t = useTranslations('dashboard')

  return (
    <EventForm
      heading={t('eventNewTitle')}
      subtitle={t('eventNewSubtitle')}
    />
  )
}
