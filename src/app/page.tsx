import { createClient } from '@/lib/supabase/server'
import { getTranslations } from 'next-intl/server'
import HomeClient from '@/components/HomeClient'
import type { Metadata } from 'next'
import { computeProductionStatus } from '@/lib/productionStatus'
import { sydneyDateString } from '@/lib/date'
import { logQueryError } from '@/lib/logError'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export const revalidate = 60

export default async function HomePage() {
  const t = await getTranslations('home')
  const supabase = await createClient()

  const todayStr = sydneyDateString()

  // 서로 독립적인 조회를 한 번에 병렬 실행 (순차 대기 제거로 홈 초기 응답 단축)
  const [
    { data: companies, error: companiesErr },
    { data: productions, error: productionsErr },
    { data: pastProductionsRaw, error: pastErr },
    { data: auditions, error: auditionsErr },
    { data: communityPosts, error: communityErr },
  ] = await Promise.all([
    supabase
      // 비활성 극단은 목록·상세·사이트맵에서 이미 걸러지는데 홈에만 빠져 있었다.
      // 그래서 관리자가 극단을 내려도 홈에는 그대로 남았다.
      .from('companies')
      .select('id, name, slug, logo_url, city, description')
      .eq('is_active', true)
      .order('created_at', { ascending: true })
      .limit(12),
    supabase
      .from('productions')
      .select('id, title, slug, poster_url, status, performance_start, performance_end, venue, ticket_price, early_bird_price, early_bird_deadline, companies ( name )')
      .eq('is_published', true)
      .gte('performance_end', todayStr)
      .order('performance_start', { ascending: true })
      .limit(12),
    supabase
      .from('productions')
      .select('id, title, slug, poster_url, status, performance_start, performance_end, venue, ticket_price, early_bird_price, early_bird_deadline, companies ( name )')
      .eq('is_published', true)
      .lt('performance_end', todayStr)
      .order('performance_end', { ascending: false })
      .limit(8),
    supabase
      .from('auditions')
      .select('id, title, type, deadline, description, companies ( name )')
      .eq('is_published', true)
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(12),
    supabase
      .from('posts')
      .select('id, category, title, content, image_urls, location, schedule_text, time_text, view_count, created_at, users ( name ), post_likes ( id ), post_comments ( id )')
      .eq('is_deleted', false)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  // 조회 실패는 화면상 '데이터 없음'과 구분되지 않으므로 서버 로그에 남긴다
  logQueryError('home.companies', companiesErr)
  logQueryError('home.productions', productionsErr)
  logQueryError('home.pastProductions', pastErr)
  logQueryError('home.auditions', auditionsErr)
  logQueryError('home.communityPosts', communityErr)

  const mapProduction = (p: NonNullable<typeof productions>[number]) => {
    const company = p.companies as unknown as { name: string } | null
    return {
      ...p,
      status: computeProductionStatus(p.performance_start, p.performance_end, p.status),
      companyName: company?.name,
    }
  }

  const data = {
    productions: (productions ?? []).map(mapProduction),
    pastProductions: (pastProductionsRaw ?? []).map(mapProduction),
    auditions: (auditions ?? []).map((a) => {
      const company = a.companies as unknown as { name: string } | null
      return { ...a, companyName: company?.name }
    }),
    companies: companies ?? [],
    communityPosts: (communityPosts ?? []).map((post) => {
      const author = post.users as unknown as { name: string } | null
      const likes = post.post_likes as unknown as { id: string }[] | null
      const comments = post.post_comments as unknown as { id: string }[] | null
      return {
        id: post.id,
        category: post.category,
        title: post.title,
        content: post.content,
        imageUrl: post.image_urls?.[0] ?? null,
        location: post.location,
        scheduleText: post.schedule_text,
        timeText: post.time_text,
        view_count: post.view_count,
        created_at: post.created_at,
        authorName: author?.name ?? null,
        likeCount: likes?.length ?? 0,
        commentCount: comments?.length ?? 0,
      }
    }),
    // 마감 임박 계산의 기준일. 클라이언트 시각을 쓰면 시드니 기준이 어긋나고 하이드레이션도 불일치한다
    today: todayStr,
  }

  // 서버에서 미리 번역해서 문자열 객체로 전달
  const messages = {
    badge: t('badge'),
    titleLine1: t('titleLine1'),
    titleHighlight: t('titleHighlight'),
    titleLine2: t('titleLine2'),
    subtitle: t('subtitle'),
    btnProductions: t('btnProductions'),
    btnAuditions: t('btnAuditions'),
    productionsTitle: t('productionsTitle'),
    productionsSubtitle: t('productionsSubtitle'),
    auditionsTitle: t('auditionsTitle'),
    auditionsSubtitle: t('auditionsSubtitle'),
    companiesTitle: t('companiesTitle'),
    companiesSubtitle: t('companiesSubtitle'),
    viewAll: t('viewAll'),
    noProductions: t('noProductions'),
    noAuditions: t('noAuditions'),
    noCompanies: t('noCompanies'),
    communityTitle: t('communityTitle'),
    communitySubtitle: t('communitySubtitle'),
    communityViewAll: t('communityViewAll'),
    communityNoPosts: t('communityNoPosts'),
    communityCategoryFree: t('communityCategoryFree'),
    communityCategoryMeetup: t('communityCategoryMeetup'),
    communityAnonymous: t('communityAnonymous'),
    footerName: t('footerName'),
  }

  return <HomeClient data={data} messages={messages} />
}
