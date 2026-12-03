import axios from 'axios'

const ACCESS = 'opsboard.access'
const REFRESH = 'opsboard.refresh'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '/api' })

export const tokens = {
  get: () => localStorage.getItem(ACCESS),
  set: (access: string, refresh?: string) => {
    localStorage.setItem(ACCESS, access)
    if (refresh) localStorage.setItem(REFRESH, refresh)
  },
  clear: () => {
    localStorage.removeItem(ACCESS)
    localStorage.removeItem(REFRESH)
  },
}

api.interceptors.request.use((config) => {
  const token = tokens.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(undefined, async (error) => {
  const original = error.config
  const refresh = localStorage.getItem(REFRESH)
  if (error.response?.status === 401 && refresh && !original._retry) {
    original._retry = true
    try {
      const { data } = await axios.post(`${api.defaults.baseURL}/auth/token/refresh/`, { refresh })
      tokens.set(data.access)
      return api(original)
    } catch {
      tokens.clear()
      window.location.assign('/login')
    }
  }
  return Promise.reject(error)
})

export async function login(username: string, password: string) {
  const { data } = await api.post('/auth/token/', { username, password })
  tokens.set(data.access, data.refresh)
}

export async function downloadCsv(params: Record<string, string>) {
  const { data } = await api.get('/tasks/export/', { params, responseType: 'blob' })
  const url = URL.createObjectURL(data)
  Object.assign(document.createElement('a'), { href: url, download: 'tasks.csv' }).click()
  URL.revokeObjectURL(url)
}
