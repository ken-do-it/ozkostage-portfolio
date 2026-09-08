/**
 * [i18n 키 검사]
 *
 * `t('someKey')` 가 실제로 messages/*.json 에 있는지 확인합니다.
 *
 * 왜 필요한가:
 *   없는 키를 써도 tsc 와 build 는 통과하고, 화면을 열어야 런타임 에러가 납니다.
 *   실제로 `common.close` 를 넣었다가 대시보드 전체가 터진 적이 있습니다
 *   (calendar.close 를 보고 common 에도 있다고 착각).
 *
 * 실행: node scripts/check-i18n.mjs
 *
 * 한계: 번역 함수를 **인자로 받는** 코드는 검사하지 못합니다. 어느 네임스페이스에
 *   묶인 함수인지 이 파일에서 알 수 없기 때문입니다.
 *   해당 지점: src/lib/validation.ts (스키마 팩토리가 t 를 파라미터로 받음).
 *   그쪽 키를 고칠 때는 messages 의 `validation` 섹션과 직접 대조하세요.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const LOCALES = ['ko', 'en']
const messages = Object.fromEntries(
  LOCALES.map((l) => [l, JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'))]),
)

const has = (locale, ns, key) => {
  const table = messages[locale][ns]
  if (!table) return false
  // 중첩 키(artists.specialties.배우) 도 지원
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), table) !== undefined
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (['.ts', '.tsx'].includes(extname(p))) yield p
  }
}

// const t = useTranslations('dashboard') / const t = await getTranslations('common')
const BIND = /const\s+(\w+)\s*=\s*(?:await\s+)?(?:use|get)Translations\(\s*'([^']+)'\s*\)/g

const problems = []

for (const file of walk('src')) {
  const src = readFileSync(file, 'utf8')

  const bindings = new Map()
  for (const m of src.matchAll(BIND)) bindings.set(m[1], m[2])
  if (bindings.size === 0) continue

  for (const [varName, ns] of bindings) {
    const call = new RegExp(`\\b${varName}\\(\\s*'([^']+)'`, 'g')
    for (const m of src.matchAll(call)) {
      const key = m[1]
      const missing = LOCALES.filter((l) => !has(l, ns, key))
      if (missing.length) {
        const line = src.slice(0, m.index).split('\n').length
        problems.push(`${file}:${line}  ${ns}.${key}  → ${missing.join(', ')} 에 없음`)
      }
    }
  }
}

// 두 로케일의 키 집합이 어긋나는지도 함께 본다
const flat = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`],
  )
const [koKeys, enKeys] = LOCALES.map((l) => new Set(flat(messages[l])))
for (const k of koKeys) if (!enKeys.has(k)) problems.push(`messages: ${k} 가 en 에 없음`)
for (const k of enKeys) if (!koKeys.has(k)) problems.push(`messages: ${k} 가 ko 에 없음`)

if (problems.length) {
  console.error(`i18n 문제 ${problems.length}건:\n` + problems.map((p) => '  ' + p).join('\n'))
  process.exit(1)
}
console.log(`i18n OK — ko/en 각 ${koKeys.size}개 키, 미해결 참조 없음`)
