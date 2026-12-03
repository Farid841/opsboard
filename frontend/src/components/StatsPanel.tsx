import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Stats } from '../types'

function Card({ label, value, tone = 'text-slate-900' }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-semibold ${tone}`}>{value}</p>
    </div>
  )
}

export default function StatsPanel({ stats }: { stats: Stats }) {
  const completion = stats.total ? Math.round((stats.done / stats.total) * 100) : 0
  return (
    <section className="grid gap-4 lg:grid-cols-[2fr_3fr]">
      <div className="grid grid-cols-2 gap-4">
        <Card label="Total tasks" value={stats.total} />
        <Card label="Completion" value={`${completion}%`} tone="text-emerald-600" />
        <Card label="In progress" value={stats.by_status.in_progress ?? 0} tone="text-blue-600" />
        <Card label="Overdue" value={stats.overdue} tone="text-red-600" />
      </div>
      <div className="h-56 rounded-xl bg-white p-4 shadow-sm">
        <ResponsiveContainer>
          <BarChart data={stats.by_assignee}>
            <XAxis dataKey="assignee__username" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="open" stackId="a" fill="#3b82f6" name="Open" />
            <Bar dataKey="done" stackId="a" fill="#10b981" name="Done" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
