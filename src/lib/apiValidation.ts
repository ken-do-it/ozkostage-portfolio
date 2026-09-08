import { NextRequest } from 'next/server'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function readJsonObject(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await req.json()
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null
  } catch {
    return null
  }
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

export function logApiError(area: string, error: unknown) {
  const detail = error && typeof error === 'object' && 'message' in error
    ? String(error.message)
    : String(error)
  console.error(`[${area}]`, detail)
}
