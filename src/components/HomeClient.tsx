'use client'

import HomeVariantF from '@/app/home-variants/HomeVariantF'

export type HomePageData = {
  productions: {
    id: string
    title: string
    slug: string
    poster_url: string | null
    status: string
    performance_start: string | null
    performance_end: string | null
    venue: string | null
    ticket_price: string | null
    early_bird_price: string | null
    early_bird_deadline: string | null
    companyName?: string | null
  }[]
  pastProductions: {
    id: string
    title: string
    slug: string
    poster_url: string | null
    status: string
    performance_start: string | null
    performance_end: string | null
    venue: string | null
    ticket_price: string | null
    early_bird_price: string | null
    early_bird_deadline: string | null
    companyName?: string | null
  }[]
  auditions: {
    id: string
    title: string
    type: string
    deadline: string | null
    description: string | null
    companyName?: string | null
  }[]
  companies: {
    id: string
    name: string
    slug: string
    logo_url: string | null
    city: string | null
    description: string | null
  }[]
  communityPosts: {
    id: string
    category: string
    title: string
    content: string
    imageUrl: string | null
    location: string | null
    scheduleText: string | null
    timeText: string | null
    view_count: number
    created_at: string
    authorName: string | null
    likeCount: number
    commentCount: number
  }[]
  /** 시드니 기준 오늘 (YYYY-MM-DD). 마감 임박·얼리버드 유효 여부 계산의 기준일 */
  today: string
}

export type HomeMessages = {
  badge: string
  titleLine1: string
  titleHighlight: string
  titleLine2: string
  subtitle: string
  btnProductions: string
  btnAuditions: string
  productionsTitle: string
  productionsSubtitle: string
  auditionsTitle: string
  auditionsSubtitle: string
  companiesTitle: string
  companiesSubtitle: string
  viewAll: string
  noProductions: string
  noAuditions: string
  noCompanies: string
  communityTitle: string
  communitySubtitle: string
  communityViewAll: string
  communityNoPosts: string
  communityCategoryFree: string
  communityCategoryMeetup: string
  communityAnonymous: string
  footerName: string
}

type Props = {
  data: HomePageData
  messages: HomeMessages
}

export default function HomeClient({ data, messages }: Props) {
  return <HomeVariantF data={data} messages={messages} />
}
