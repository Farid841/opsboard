import { Navigate, Route, Routes } from 'react-router-dom'
import { useMe } from './hooks'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'

export default function App() {
  const { data: me, isLoading } = useMe()
  if (isLoading) return null

  return (
    <Routes>
      <Route path="/login" element={me ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={me ? <Dashboard me={me} /> : <Navigate to="/login" />} />
    </Routes>
  )
}
