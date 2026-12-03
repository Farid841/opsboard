import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { login } from '../api'

export default function Login() {
  const [username, setUsername] = useState('manager')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const qc = useQueryClient()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    try {
      await login(username, password)
      await qc.invalidateQueries({ queryKey: ['me'] })
      navigate('/')
    } catch {
      setError('Invalid credentials')
    }
  }

  return (
    <main className="grid min-h-screen place-items-center">
      <form onSubmit={onSubmit} className="w-80 space-y-4 rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-semibold">OpsBoard</h1>
        <input className="input" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full">Sign in</button>
        <p className="text-xs text-slate-500">Demo: manager / demo1234</p>
      </form>
    </main>
  )
}
