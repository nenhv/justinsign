interface StepIndicatorProps {
  current: number
  labels: string[]
}

export function StepIndicator({ current, labels }: StepIndicatorProps) {
  return (
    <span aria-current="step" className="text-body-sm text-on-surface-variant tabular-nums">
      <span className="sr-only">{labels[current]}, bước </span>
      {current + 1}/{labels.length}
    </span>
  )
}
