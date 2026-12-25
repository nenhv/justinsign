export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super('Request unsuccessful')
    this.status = status
  }
}

export async function postJson(path: `/auth/${string}`, body: object, expected: number) {
  if (window.location.protocol !== 'https:') throw new HttpError(403)

  const response = await fetch('/api/v1' + path, {
    method: 'POST',
    credentials: 'same-origin',
    mode: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, application/problem+json' },
    body: JSON.stringify(body),
  })
  if (response.status !== expected) throw new HttpError(response.status)
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || !('status' in data)) throw new HttpError(502)
  return data
}
