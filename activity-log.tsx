export type LogEntry = {
  id: string
  message: string
}

type ActivityLogProps = {
  entries: LogEntry[]
}

export function ActivityLog({ entries }: ActivityLogProps) {
  return (
    <section aria-labelledby="log-heading" className="rounded-lg border border-border bg-card p-5">
      <h2 id="log-heading" className="text-base font-semibold">
        Decision log
      </h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No decisions yet this session.</p>
      ) : (
        <ol className="mt-3 grid gap-3">
          {entries.map((entry, index) => (
            <li key={entry.id} className="flex gap-3 text-sm">
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {String(entries.length - index).padStart(2, '0')}
              </span>
              <span className="text-pretty">{entry.message}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
