import { useState, type ComponentPropsWithoutRef } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface FormFieldProps extends ComponentPropsWithoutRef<'input'> {
  name: string
  label: string
  error?: string
  hint?: string
  hideLabel?: boolean
}

export function FormField({ name, label, type = 'text', error, hint, hideLabel, className = '', ...props }: FormFieldProps) {
  const [visible, setVisible] = useState(false)
  const secret = type === 'password'
  const VisibilityIcon = visible ? EyeOff : Eye
  const message = error || hint
  return (
    <div className="grid gap-1">
      <label htmlFor={name} className={hideLabel ? 'sr-only' : 'text-label-md font-semibold'}>{label}</label>
      <div className="relative">
        <input {...props} name={name} id={name} type={secret && visible ? 'text' : type}
          className={'auth-field ' + (secret ? 'min-h-[46px] pr-16 ' : '') + className}
          aria-invalid={Boolean(error)} aria-describedby={message ? name + '-message' : undefined} />
        {secret && (
          <button type="button" aria-label={(visible ? 'Ẩn ' : 'Hiện ') + label.toLowerCase()}
            className="absolute inset-y-px right-px grid w-13 place-items-center rounded-r-sm border-l bg-surface-subtle text-primary hover:bg-surface-container"
            onClick={() => setVisible(!visible)}>
            <VisibilityIcon aria-hidden size={20} />
          </button>
        )}
      </div>
      {message && <p id={name + '-message'} className={'text-body-sm ' + (error ? 'text-error' : 'text-on-surface-variant')}>
        {message}
      </p>}
    </div>
  )
}
