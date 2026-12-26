export function PageHeader({ eyebrow, title, highlight, description, children }: {
  eyebrow: string
  title: string
  highlight: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title mt-3">{title} <span className="grad-text">{highlight}</span></h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {children}
    </header>
  )
}
