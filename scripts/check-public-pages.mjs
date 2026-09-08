import process from 'node:process'

const DEFAULT_BASE_URL = 'http://127.0.0.1:3000'
const baseUrl = (process.argv[2] || process.env.PUBLIC_TEST_BASE_URL || DEFAULT_BASE_URL)
  .replace(/\/$/, '')

const pages = [
  { path: '/', marker: '한 곳에서' },
  { path: '/productions', marker: '공연 작품', detailPattern: /href="(\/productions\/[^"?#]+)"/ },
  { path: '/companies', marker: '참여 극단', detailPattern: /href="(\/companies\/[^"?#]+)"/ },
  { path: '/events?filter=all', marker: '이벤트 / 행사', detailPattern: /href="(\/events\/[^"?#]+)"/, optionalDetail: true },
  { path: '/auditions', marker: '오디션 / 모집 공고', detailPattern: /href="(\/auditions\/[^"?#]+)"/, optionalDetail: true },
]

const failures = []
const details = []

async function readPage(path) {
  const response = await fetch(`${baseUrl}${path}`, {
    redirect: 'manual',
    headers: {
      cookie: '',
      'user-agent': 'OzKoStage-public-access-regression/1.0',
    },
  })
  const body = await response.text()
  return { response, body }
}

function checkResponse(path, response, body, marker) {
  const location = response.headers.get('location') ?? ''
  if (response.status >= 300 && response.status < 400) {
    failures.push(`${path}: redirected (${response.status}) to ${location || '(missing location)'}`)
    return false
  }
  if (response.status !== 200) {
    failures.push(`${path}: expected HTTP 200, received ${response.status}`)
    return false
  }
  if (/\/login(?:[?"'])/i.test(location)) {
    failures.push(`${path}: anonymous visitor was redirected to login`)
    return false
  }
  if (!body.includes(marker)) {
    failures.push(`${path}: expected public marker was not rendered: ${marker}`)
    return false
  }
  if (body.includes('Application error') || body.includes('Internal Server Error')) {
    failures.push(`${path}: rendered an application/server error`)
    return false
  }
  return true
}

for (const page of pages) {
  try {
    const { response, body } = await readPage(page.path)
    const ok = checkResponse(page.path, response, body, page.marker)
    console.log(`${ok ? 'PASS' : 'FAIL'} ${page.path} (${response.status})`)

    if (!ok || !page.detailPattern) continue
    const detailPath = body.match(page.detailPattern)?.[1]
    if (!detailPath) {
      const message = `${page.path}: no public detail link was found`
      if (page.optionalDetail) details.push(`SKIP ${message}`)
      else failures.push(message)
      continue
    }

    const detailResult = await readPage(detailPath)
    const detailOk = checkResponse(detailPath, detailResult.response, detailResult.body, 'OzKoStage')
    console.log(`${detailOk ? 'PASS' : 'FAIL'} ${detailPath} (${detailResult.response.status})`)
  } catch (error) {
    failures.push(`${page.path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

for (const detail of details) console.log(detail)

if (failures.length > 0) {
  console.error('\nPublic access regression test failed:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`\nPublic access regression test passed against ${baseUrl}`)
