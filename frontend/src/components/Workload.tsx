import type { Stats } from '../types'

export default function Workload({ stats }: { stats: Stats }) {
  const max = Math.max(1, ...stats.by_assignee.map((a) => a.open + a.done))
  const completion = stats.total ? Math.round((stats.done / stats.total) * 100) : 0

  return (
    <section className="grid gap-8 border-b border-hairline pb-8 md:grid-cols-[auto_1fr] md:items-end">
      <div className="flex gap-10">
        <div>
          <p className="text-[13px] text-muted">Completed</p>
          <p className="text-[34px] font-semibold tabular-nums">{completion}%</p>
        </div>
        <div>
          <p className="text-[13px] text-muted">Overdue</p>
          <p className={`text-[34px] font-semibold tabular-nums ${stats.overdue ? 'text-red' : ''}`}>{stats.overdue}</p>
        </div>
      </div>

      <ul className="flex flex-col gap-2.5" aria-label="Workload per person">
        {stats.by_assignee.map((a) => (
          <li key={a.assignee__username} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3 text-[13px]">
            <span className="truncate">{a.assignee__username}</span>
            <span className="flex h-2 overflow-hidden rounded-full bg-fill">
              <span className="bg-green" style={{ width: `${(a.done / max) * 100}%` }} />
              <span className="bg-blue" style={{ width: `${(a.open / max) * 100}%` }} />
            </span>
            <span className="text-right text-muted tabular-nums">{a.open} open</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
