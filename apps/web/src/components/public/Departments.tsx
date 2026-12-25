import { useDepartmentTabs } from '../../hooks/public/useDepartmentTabs'
import { departments } from '../../lib/public/departments'
import { Chip } from '../atoms/Chip'

export function Departments() {
  const { selected, select, navigate } = useDepartmentTabs()

  return (
    <section className="shell py-8" id="phong-ban">
      <h2 id="departments-title" className="section-title">Phù hợp cho mọi phòng ban</h2>
      <div role="tablist" aria-labelledby="departments-title" className="my-6 flex flex-wrap gap-2">
        {departments.map((department, index) => (
          <button
            key={department.id}
            type="button"
            role="tab"
            id={department.id}
            aria-selected={selected === department}
            aria-controls={'panel-' + department.id}
            tabIndex={selected === department ? 0 : -1}
            onClick={() => select(department)}
            onKeyDown={event => navigate(event, index)}
            className="min-h-11 rounded-full border border-outline bg-surface px-4 text-label-md font-semibold
              text-on-surface-variant hover:border-primary aria-selected:border-secondary
              aria-selected:bg-secondary aria-selected:text-on-secondary"
          >
            {department.name}
          </button>
        ))}
      </div>
      {departments.map(department => (
        <div
          key={department.id}
          role="tabpanel"
          id={'panel-' + department.id}
          aria-labelledby={department.id}
          hidden={selected !== department}
          tabIndex={0}
          className="card grid gap-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-4 lg:col-span-7">
            <Chip tone="subtle">TrustSign cho {department.name}</Chip>
            <h3 className="font-display text-headline-md text-primary">{department.title}</h3>
            <p className="text-on-surface-variant">{department.detail}</p>
          </div>
          <ul className="grid gap-4 min-[480px]:grid-cols-2 lg:col-span-5">
            {department.highlights.map(([label, caption]) => (
              <li key={label} className="flex flex-col items-center justify-center gap-2 rounded-sm border bg-surface-subtle p-4 text-center">
                <strong className="font-display text-2xl font-semibold text-primary xl:text-3xl">{label}</strong>
                <span className="text-body-sm text-on-surface-variant">{caption}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
