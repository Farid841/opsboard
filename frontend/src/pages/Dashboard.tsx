import { useDeferredValue, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { downloadCsv, tokens } from '../api'
import StatsPanel from '../components/StatsPanel'
import TaskForm from '../components/TaskForm'
import TaskTable from '../components/TaskTable'
import { useStats, useTasks, useUsers, type Filters } from '../hooks'
import { STATUS_LABELS, type User } from '../types'

export default function Dashboard({ me }: { me: User }) {
  const isManager = me.role === 'manager'
  const [filters, setFilters] = useState<Filters>({ status: '', search: '' })
  const query = useDeferredValue(filters)
  const tasks = useTasks(query)
  const stats = useStats(query)
  const users = useUsers(isManager)
  const qc = useQueryClient()

  function logout() {
    tokens.clear()
    qc.clear()
    window.location.assign('/login')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">OpsBoard</h1>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-500">{me.username} · {me.role}</span>
          <button className="text-slate-500 hover:text-slate-900" onClick={logout}>Log out</button>
        </div>
      </header>

      {stats.data && <StatsPanel stats={stats.data} />}
      {isManager && <TaskForm users={users.data ?? []} />}

      <div className="flex flex-wrap gap-2">
        <input
          className="input flex-1"
          placeholder="Search tasks…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select className="input w-auto" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn-outline" onClick={() => downloadCsv(query)}>Export CSV</button>
      </div>

      <TaskTable tasks={tasks.data?.results ?? []} canManage={isManager} />
    </div>
  )
}
