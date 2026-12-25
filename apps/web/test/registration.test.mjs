import assert from 'node:assert/strict'
import test from 'node:test'
import { registerAccount, resendEmailVerification, verifyEmailProof } from '../src/apis/auth.api.ts'
import { isMailbox, maskEmail, validateRegistration } from '../src/lib/auth/registration.ts'

const email = 'Alice+1@EXAMPLE.test'
const displayName = 'Minh'
const code = '00123456'
const password = ' synthetic only '

function validate(step, fields) {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.set(key, value)
  return validateRegistration(step, form)
}

test('registration validates mailbox, preserves local part and counts Unicode characters', () => {
  assert.equal(validate('identity', { email: ' ' + email, displayName }).email, email)
  for (const value of ['a@b', 'a..b@example.test', 'a@-example.test', 'á@example.test', 'a@b.test@x', 'a'.repeat(65) + '@x.test']) {
    assert.equal(isMailbox(value), false)
  }
  assert.deepEqual(validate('identity', { email, displayName: '😀'.repeat(120) }).errors, {})
  assert.ok(validate('identity', { email, displayName: ' '.repeat(10) }).errors.displayName)
  assert.ok(validate('identity', { email, displayName: 'a'.repeat(121) }).errors.displayName)
  assert.equal(maskEmail(email), 'A•••@EXAMPLE.test')
})

test('code accepts only eight ASCII digits, including leading zeros', () => {
  assert.equal(validate('code', { code }).code, code)
  for (const bad of ['123456', '012345678', ' 01234567', '１２３４５６７８']) {
    assert.ok(validate('code', { code: bad }).errors.code)
  }
})

test('fresh name and matching confirmation required, password is never trimmed', () => {
  const fields = { displayName, password, confirm: password }
  assert.deepEqual(validate('password', fields).errors, {})
  assert.equal(validate('password', fields).password, password)
  assert.ok(validate('password', { ...fields, confirm: password.trim() }).errors.confirm)
  assert.ok(validate('password', { ...fields, displayName: '' }).errors.displayName)
  for (const length of [14, 15, 128, 129]) {
    const value = '😀'.repeat(length)
    const result = validate('password', { displayName, password: value, confirm: value })
    assert.equal(Boolean(result.errors.password), length < 15 || length > 128)
  }
})

test('adapters whitelist DTO fields, require HTTPS and a matching final acknowledgment', async t => {
  globalThis.window = { location: { protocol: 'http:' } }
  t.after(() => { delete globalThis.window })
  const calls = []
  let response
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([url, JSON.parse(init.body)])
    assert.equal(init.credentials, 'same-origin')
    assert.equal(init.method, 'POST')
    assert.equal(init.redirect, 'error')
    return response
  })
  const fields = { email, displayName, password, confirm: password, code }
  await assert.rejects(registerAccount(fields), { status: 403 })
  assert.equal(calls.length, 0)
  window.location.protocol = 'https:'
  response = Response.json({ status: 'ACCEPTED', next: 'VERIFY_EMAIL' }, { status: 202 })
  await registerAccount(fields)
  response = Response.json({ status: 'ACCEPTED' }, { status: 202 })
  await resendEmailVerification(email)
  response = Response.json({ status: 'VERIFIED', next: 'LOGIN' })
  await verifyEmailProof(fields)
  assert.deepEqual(calls, [
    ['/api/v1/auth/register', { email, displayName }],
    ['/api/v1/auth/verification/resend', { email }],
    ['/api/v1/auth/verification/complete', { email, code, password, displayName }],
  ])
  response = Response.json({ status: 'VERIFIED', next: 'DASHBOARD' })
  await assert.rejects(verifyEmailProof(fields), { status: 502 })
  response = Response.json({}, { status: 429 })
  await assert.rejects(resendEmailVerification(email), { status: 429 })
  assert.equal(calls.length, 5)
})
