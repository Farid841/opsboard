import { useDeferredValue, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { downloadCsv, tokens } from '../api'
import NewTask from '../components/NewTask'
import Sidebar, { type View } from '../components/Sidebar'
import TaskList from '../components/TaskList'
import Workload from '../components/Workload'
import { useStats, useTasks, useUsers } from '../hooks'
import type { User } from '../types'

const TITLES: Record<View, string> = {
  all: 'All tasks', todo: 'To do', in_progress: 'In progress', done: 'Done', overdue: 'Overdue',
}

export default function Dashboard({ me }: { me: User }) {
  const isManager = me.role === 'manager'
  const [view, setView] = useState<View>('all')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const qc = useQueryClient()

  const filters = {
    search: deferredSearch,
    status: view === 'all' || view === 'overdue' ? '' : view,
    overdue: view === 'overdue' ? 'true' : '',
  }
  const tasks = useTasks(filters)
  const stats = useStats({ search: deferredSearch })
  const users = useUsers(isManager)

  function logout() {
    tokens.clear()
    qc.clear()
    window.location.assign('/login')
  }

  return (
    <div className="md:flex">
      <Sidebar me={me} stats={stats.data} view={view} onView={setView} search={search} onSearch={setSearch} onLogout={logout} />

      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-8 md:px-10">
        <header className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[13px] text-muted">OpsBoard</p>
            <h1 className="text-[34px] leading-tight font-bold tracking-tight">{TITLES[view]}</h1>
          </div>
          <button className="btn-plain" onClick={() => downloadCsv(filters)}>Export CSV</button>
        </header>

        {view === 'all' && stats.data && <Workload stats={stats.data} />}
        {isManager && <NewTask users={users.data ?? []} />}
        <TaskList tasks={tasks.data?.results ?? []} canManage={isManager} />
      </main>
    </div>
  )
}
