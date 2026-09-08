'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import Link from 'next/link'

interface Notification {
  id: string
  title: string
  body: string
  created_at: string | null
}

export default function NotificationBanner({ notifications }: { notifications: Notification[] }) {
  const [visible, setVisible] = useState(notifications.length > 0)
  const supabase = createClient()

  if (!visible || notifications.length === 0) return null

  const handleConfirm = async () => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', notifications.map(n => n.id))
    setVisible(false)
  }

  return (
    <div className="mb-6 rounded-xl border-2 p-4"
      style={{ borderColor: colors.gold, backgroundColor: colors.gold + '15' }}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold mb-2" style={{ color: colors.black }}>
            🔔 새 알림 {notifications.length}개
          </p>
          <div className="space-y-2">
            {notifications.map(n => (
              <div key={n.id} className="border-l-2 pl-3" style={{ borderColor: colors.gold }}>
                <p className="text-xs font-semibold" style={{ color: colors.black }}>{n.title}</p>
                <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>{n.body}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 flex-shrink-0">
          <button
            onClick={handleConfirm}
            className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.gold }}>
            확인
          </button>
          <Link
            href="/dashboard/notifications"
            className="px-4 py-1.5 rounded-lg text-xs font-bold border-2 text-center transition hover:opacity-70"
            style={{ borderColor: colors.gold, color: colors.gold }}>
            전체 보기
          </Link>
        </div>
      </div>
    </div>
  )
}
