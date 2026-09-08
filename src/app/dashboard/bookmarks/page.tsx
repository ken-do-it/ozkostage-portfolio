/**
 * [찜 목록 페이지] - /dashboard/bookmarks
 *
 * 로그인한 유저가 찜한 공연 목록을 표시합니다.
 * - bookmarks 테이블에서 본인 찜 목록 조회
 * - productions, companies JOIN으로 공연 정보 함께 표시
 * - 찜 취소 기능 (Client Component로 처리)
 * - Server Component: 초기 데이터는 서버에서 조회
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import BookmarkRemoveButton from './BookmarkRemoveButton'
import { getTranslations, getLocale } from 'next-intl/server'
import { formatDate } from '@/lib/date'

type BookmarkWithProduction = {
  id: string
  created_at: string
  productions: {
    id: string
    title: string
    slug: string
    status: string
    performance_start: string | null
    performance_end: string | null
    venue: string | null
    poster_url: string | null
    companies: { name: string; slug: string } | null
  } | null
}

export default async function BookmarksPage() {
  const t = await getTranslations('dashboard')
  const locale = await getLocale()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: bookmarksRaw } = await supabase
    .from('bookmarks')
    .select(`
      id, created_at,
      productions (
        id, title, slug, status, performance_start, performance_end, venue, poster_url,
        companies ( name, slug )
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const bookmarks = (bookmarksRaw ?? []) as unknown as BookmarkWithProduction[]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming': return { label: t('bookmarkStatusUpcoming'), color: colors.blue }
      case 'ongoing': return { label: t('bookmarkStatusOngoing'), color: colors.green }
      case 'completed': return { label: t('bookmarkStatusCompleted'), color: colors.blackLight }
      default: return { label: status, color: colors.blackLight }
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        🔖 {t('bookmarksTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('bookmarksCount', { count: bookmarks.length })}
      </p>

      {bookmarks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.map((b) => {
            const prod = b.productions
            if (!prod) return null
            const badge = getStatusBadge(prod.status)
            const company = prod.companies as { name: string; slug: string } | null

            return (
              <div key={b.id} className="rounded-xl border-2 overflow-hidden"
                style={{ borderColor: colors.border }}>

                {/* 포스터 */}
                <Link href={`/productions/${prod.slug}`}>
                  <div className="relative h-32 flex items-center justify-center"
                    style={{ backgroundColor: colors.green + '11' }}>
                    {prod.poster_url ? (
                      <Image src={prod.poster_url} alt={prod.title} fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover" />
                    ) : (
                      <span className="text-4xl">🎬</span>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  {/* 극단명 */}
                  {company && (
                    <p className="text-xs mb-1" style={{ color: colors.green }}>
                      🏛️ {company.name}
                    </p>
                  )}

                  {/* 공연명 */}
                  <Link href={`/productions/${prod.slug}`}
                    className="font-bold text-base hover:opacity-70 transition block mb-2"
                    style={{ color: colors.black }}>
                    {prod.title}
                  </Link>

                  {/* 상태 + 날짜 */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: badge.color }}>
                      {badge.label}
                    </span>
                    {prod.performance_start && (
                      <span className="text-xs" style={{ color: colors.blackLight }}>
                        {formatDate(prod.performance_start, locale)}
                        {prod.performance_end &&
                          ` ~ ${formatDate(prod.performance_end, locale)}`}
                      </span>
                    )}
                  </div>

                  {prod.venue && (
                    <p className="text-xs mb-3" style={{ color: colors.blackLight }}>
                      📍 {prod.venue}
                    </p>
                  )}

                  {/* 찜 취소 버튼 */}
                  <BookmarkRemoveButton bookmarkId={b.id} />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <div className="text-4xl mb-3">🔖</div>
          <p className="font-medium mb-1" style={{ color: colors.black }}>{t('bookmarkEmpty')}</p>
          <p className="text-sm mb-4" style={{ color: colors.blackLight }}>
            {t('bookmarkEmptyHint')}
          </p>
          <Link href="/productions"
            className="inline-block px-6 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.green }}>
            {t('bookmarkViewAll')}
          </Link>
        </div>
      )}
    </div>
  )
}
