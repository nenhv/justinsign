import { HttpError, postJson } from './http.ts'

interface Identity {
  email: string
  displayName: string
}

interface Verification extends Identity {
  code: string
  password: string
}

export async function registerAccount({ email, displayName }: Identity) {
  const data = await postJson('/auth/register', { email, displayName }, 202)
  if (data.status !== 'ACCEPTED' || !('next' in data) || data.next !== 'VERIFY_EMAIL') {
    throw new HttpError(502)
  }
}

export async function resendEmailVerification(email: string) {
  const data = await postJson('/auth/verification/resend', { email }, 202)
  if (data.status !== 'ACCEPTED') throw new HttpError(502)
}

export async function verifyEmailProof({ email, code, password, displayName }: Verification) {
  const data = await postJson('/auth/verification/complete', { email, code, password, displayName }, 200)
  if (data.status !== 'VERIFIED' || !('next' in data) || data.next !== 'LOGIN') {
    throw new HttpError(502)
  }
}
