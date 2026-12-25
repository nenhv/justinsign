import { useEffect, useRef, useState, type FormEvent } from 'react'
import { registerAccount, resendEmailVerification, verifyEmailProof } from '../../apis/auth.api'
import { HttpError } from '../../apis/http'
import {
  registrationError, validateRegistration, type FieldErrors,
} from '../../lib/auth/registration'

type Context =
  | { step: 'identity' | 'recover' | 'success' }
  | { step: 'code'; email: string }
  | { step: 'password'; email: string; code: string }

export interface RegistrationOptions {
  initialStep: 'identity' | 'recover'
  onAccepted: () => void
}

export function useRegistration({ initialStep, onAccepted }: RegistrationOptions) {
  const [context, setContext] = useState<Context>({ step: initialStep })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [limited, setLimited] = useState(false)
  const [revision, resetForm] = useState(0)
  const active = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const summary = useRef<HTMLDivElement>(null)
  const secure = window.location.protocol === 'https:'
  const { step } = context

  useEffect(() => {
    if (pending) return
    if (error) summary.current?.focus()
    else heading.current?.focus()
  }, [step, error, errors, pending])

  function move(next: Context, message = '') {
    setContext(next)
    setErrors({})
    setError('')
    setNotice(message)
    setLimited(false)
    resetForm(n => n + 1)
  }

  async function send(operation: () => Promise<void>, next: Context, message = '') {
    if (active.current || !secure || limited) return
    active.current = true
    setPending(true)
    setNotice('')
    setError('')
    setErrors({})
    try {
      await operation()
      if (step === 'identity') onAccepted()
      move(next, message)
    } catch (cause) {
      const status = cause instanceof HttpError ? cause.status : 0
      if (context.step === 'password' || context.step === 'code') {
        move({ step: 'code', email: context.email })
      }
      setLimited(status === 429)
      setError(registrationError(status, step === 'password'))
    } finally {
      active.current = false
      setPending(false)
    }
  }

  function resend(email: string) {
    return send(() => resendEmailVerification(email), { step: 'code', email },
      'Đã tiếp nhận yêu cầu. Nếu nhận được email mới, hãy dùng mã mới nhất.')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!secure || active.current || limited) return
    const input = validateRegistration(step, new FormData(event.currentTarget))
    if (Object.keys(input.errors).length) {
      setNotice('')
      setErrors(input.errors)
      setError('Kiểm tra lại các trường bên dưới.')
      return
    }
    const { email, displayName, password, code } = input
    switch (context.step) {
      case 'identity':
        return send(() => registerAccount({ email, displayName }), { step: 'code', email })
      case 'recover':
        return resend(email)
      case 'code':
        return move({ step: 'password', email: context.email, code })
      case 'password':
        return send(() => verifyEmailProof({
          email: context.email, code: context.code, displayName, password,
        }), { step: 'success' })
    }
  }

  function goToCode() {
    if (context.step === 'password' && !active.current) move({ step: 'code', email: context.email })
  }

  return {
    step, email: 'email' in context ? context.email : '', errors, error, notice, limited,
    secure, pending, revision, heading, summary, submit, goToCode,
    resend: () => { if (context.step === 'code') return resend(context.email) },
    dismissLimit: () => { setLimited(false); setError('') },
  }
}

export type RegistrationFormState = ReturnType<typeof useRegistration>
