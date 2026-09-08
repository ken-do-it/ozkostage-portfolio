import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const isWindows = process.platform === 'win32'
const dockerCommand = isWindows ? 'docker.exe' : 'docker'
const supabaseCli = 'node_modules/supabase/dist/supabase.js'
const config = readFileSync('supabase/config.toml', 'utf8')
const projectId = config.match(/^project_id\s*=\s*"([^"]+)"/m)?.[1]
if (!projectId) throw new Error('Could not read project_id from supabase/config.toml')
const databaseContainer = `supabase_db_${projectId}`

function run(command, args, options = {}) {
  const captureOutput = Boolean(options.input || options.silent)
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: captureOutput ? ['pipe', 'pipe', 'pipe'] : 'inherit',
    input: options.input,
  })

  if (options.input) {
    if (result.stdout) process.stdout.write(result.stdout)
    if (result.stderr) process.stderr.write(result.stderr)
  }

  if (result.error) throw result.error
  if (result.status !== 0) {
    if (options.silent) {
      if (result.stdout) process.stderr.write(result.stdout)
      if (result.stderr) process.stderr.write(result.stderr)
    }
    throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`)
  }
}

const statusBefore = spawnSync(process.execPath, [supabaseCli, 'status', '-o', 'json'], {
  cwd: process.cwd(),
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
})
const wasRunning = statusBefore.status === 0

if (wasRunning) {
  console.log('Using the existing local Supabase stack...')
} else {
  console.log('Starting a temporary local Supabase stack...')
  run(process.execPath, [supabaseCli, 'start'], { silent: true })
}

const testFiles = [
  'supabase/tests/local_security_fixtures.sql',
  'supabase/tests/rls_permissions.sql',
  'supabase/tests/tracking_rate_limit.sql',
  'supabase/tests/local_security_assertions.sql',
]

const sql = testFiles
  .map((path) => `-- source: ${path}\n${readFileSync(path, 'utf8')}`)
  .join('\n\n')

try {
  console.log('Running transactional RLS and tracking tests...')
  run(
    dockerCommand,
    ['exec', '-i', databaseContainer, 'psql', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'postgres'],
    { input: sql },
  )

  console.log('Security regression suite passed. All fixtures were rolled back.')
} finally {
  if (!wasRunning) {
    console.log('Stopping the temporary local Supabase stack...')
    run(process.execPath, [supabaseCli, 'stop', '--project-id', projectId], { silent: true })
  }
}
