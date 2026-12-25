interface LinkGroupProps {
  title: string
  links: readonly { href: string; label: string }[]
}

export function LinkGroup({ title, links }: LinkGroupProps) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-2 text-sm text-on-surface">{title}</h2>
      <ul>
        {links.map(({ href, label }) => (
          <li key={label}>
            <a href={href} className="flex min-h-11 w-fit items-center hover:text-secondary hover:underline">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
