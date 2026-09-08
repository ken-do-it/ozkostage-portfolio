/**
 * [장르 표시 이름]
 *
 * `productions.genre` 는 극단이 **자유 입력**하는 값이다. 그래서 도시나 전문 분야와
 * 달리 messages/*.json 에 넣지 않는다 — 목록에 없는 장르를 입력하면 next-intl 이
 * MISSING_MESSAGE 로 던지기 때문이다. 아는 값만 바꾸고 나머지는 원문을 그대로 둔다.
 *
 * 목록 페이지에만 이 변환이 있어서, 영어로 보면 목록은 "Drama" 인데 상세는 "연극" 이
 * 나왔다. 두 곳이 같은 함수를 쓰도록 여기로 옮겼다.
 */
const GENRE_LABELS_EN: Record<string, string> = {
  '연극': 'Drama',
  '뮤지컬': 'Musical',
  '무용': 'Dance',
  '오페라': 'Opera',
  '어린이': "Children's",
  '코미디': 'Comedy',
  '낭독': 'Reading',
  '즉흥': 'Improv',
}

/** 아는 장르면 로케일에 맞춰 바꾸고, 모르면 입력값 그대로 보여준다 */
export function genreLabel(genre: string, locale: string): string {
  if (locale !== 'en') return genre
  return GENRE_LABELS_EN[genre] ?? genre
}
