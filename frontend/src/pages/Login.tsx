import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { login } from '../api'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const qc = useQueryClient()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await login(username, password)
      await qc.invalidateQueries({ queryKey: ['me'] })
      navigate('/')
    } catch {
      setError('Username or password is incorrect.')
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4">
      <form onSubmit={onSubmit} className="squircle flex w-full max-w-sm flex-col gap-3 bg-white p-8 [--r:22px]">
        <h1 className="mb-2 text-center text-[28px] font-semibold tracking-tight">Sign in to OpsBoard</h1>
        <input className="field" autoComplete="username" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input className="field" type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-[13px] text-red" role="alert">{error}</p>}
        <button className="btn mt-2 py-2.5" disabled={!username || !password}>Sign in</button>
        <p className="mt-2 text-center text-[13px] text-muted">Demo account: manager, password demo1234</p>
      </form>
    </main>
  )
}
