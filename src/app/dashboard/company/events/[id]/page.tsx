'use client'

/**
 * [극단 관리 - 이벤트 수정 페이지] - /dashboard/company/events/[id]
 *
 * 폼 자체는 등록 화면과 동일하므로 EventForm 에 있습니다.
 * 삭제는 목록 화면에 있습니다.
 */
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import EventForm from '../_components/EventForm'

export default function EditEventPage() {
  const t = useTranslations('dashboard')
  const params = useParams()
  const id = params.id as string

  return (
    <EventForm
      heading={t('eventEditTitle')}
      subtitle={t('eventEditSubtitle')}
      eventId={id}
    />
  )
}
