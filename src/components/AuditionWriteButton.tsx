'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function AuditionWriteButton() {
  const t = useTranslations('auditions')
  const [canPost, setCanPost] = useState(false)

  useEffect(() => {
    const check = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'company_admin' || profile?.role === 'super_admin') {
        setCanPost(true)
      }
    }
    check()
  }, [])

  if (!canPost) return null

  return (
    <Link
      href="/dashboard/company/auditions/new"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition hover:opacity-80"
      style={{ backgroundColor: colors.green }}
    >
      ✏️ {t('writeBtn')}
    </Link>
  )
}
