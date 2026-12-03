import { useDeleteTask, useUpdateTask } from '../hooks'
import { STATUS_LABELS, type Status, type Task } from '../types'

const PRIORITY_STYLE = { low: 'bg-slate-100', medium: 'bg-amber-100 text-amber-800', high: 'bg-red-100 text-red-700' }

export default function TaskTable({ tasks, canManage }: { tasks: Task[]; canManage: boolean }) {
  const update = useUpdateTask()
  const remove = useDeleteTask()

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-slate-500">
          <tr>{['Task', 'Assignee', 'Priority', 'Due', 'Status', ''].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className="border-b last:border-0 hover:bg-slate-50">
              <td className="p-3 font-medium">{t.title}</td>
              <td className="p-3">{t.assignee_detail?.username ?? '—'}</td>
              <td className="p-3"><span className={`rounded px-2 py-0.5 text-xs ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span></td>
              <td className={`p-3 ${t.is_overdue ? 'font-medium text-red-600' : ''}`}>{t.due_date ?? '—'}</td>
              <td className="p-3">
                <select
                  className="input py-1"
                  value={t.status}
                  onChange={(e) => update.mutate({ id: t.id, status: e.target.value as Status })}
                >
                  {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </td>
              <td className="p-3 text-right">
                {canManage && <button className="text-slate-400 hover:text-red-600" onClick={() => remove.mutate(t.id)}>Delete</button>}
              </td>
            </tr>
          ))}
          {!tasks.length && <tr><td colSpan={6} className="p-6 text-center text-slate-400">No tasks</td></tr>}
        </tbody>
      </table>
    </div>
  )
}
