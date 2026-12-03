import type { Stats, User } from '../types'

export type View = 'all' | 'todo' | 'in_progress' | 'done' | 'overdue'

const VIEWS: { id: View; label: string; color: string }[] = [
  { id: 'all', label: 'All tasks', color: 'bg-ink' },
  { id: 'todo', label: 'To do', color: 'bg-blue' },
  { id: 'in_progress', label: 'In progress', color: 'bg-orange' },
  { id: 'done', label: 'Done', color: 'bg-green' },
  { id: 'overdue', label: 'Overdue', color: 'bg-red' },
]

function count(stats: Stats | undefined, view: View) {
  if (!stats) return ''
  if (view === 'all') return stats.total
  if (view === 'overdue') return stats.overdue
  return stats.by_status[view] ?? 0
}

interface Props {
  me: User
  stats?: Stats
  view: View
  onView: (v: View) => void
  search: string
  onSearch: (s: string) => void
  onLogout: () => void
}

export default function Sidebar({ me, stats, view, onView, search, onSearch, onLogout }: Props) {
  return (
    <aside className="flex flex-col gap-5 border-r border-hairline bg-canvas/80 p-4 backdrop-blur-xl md:h-screen md:w-64 md:shrink-0 md:sticky md:top-0">
      <input className="field" type="search" placeholder="Search" value={search} onChange={(e) => onSearch(e.target.value)} />

      <nav className="grid grid-cols-2 gap-2">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => onView(v.id)}
            aria-pressed={view === v.id}
            className={`squircle flex flex-col gap-2 p-3 text-left [--r:12px] ${
              view === v.id ? 'bg-blue text-white' : 'bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.04)]'
            } ${v.id === 'all' ? 'col-span-2' : ''}`}
          >
            <span className="flex items-center justify-between">
              <span className={`size-7 rounded-full ${view === v.id ? 'bg-white/25' : v.color}`} />
              <span className="text-[22px] font-semibold tabular-nums">{count(stats, v.id)}</span>
            </span>
            <span className={`text-[13px] font-medium ${view === v.id ? '' : 'text-muted'}`}>{v.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto flex items-center justify-between border-t border-hairline pt-4 text-[13px]">
        <span>
          <span className="font-medium">{me.first_name || me.username}</span>
          <span className="text-muted"> ({me.role})</span>
        </span>
        <button className="text-blue hover:underline" onClick={onLogout}>Log out</button>
      </div>
    </aside>
  )
}
