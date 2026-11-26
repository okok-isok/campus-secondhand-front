import axios from 'axios'

// JSESSIONID is HttpOnly and is sent by the browser; only the CSRF token is stored client-side.
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 15000,
})

let csrfToken = sessionStorage.getItem('csrfToken') || ''

export function setCsrfToken(token) {
  csrfToken = token || ''
  if (csrfToken) sessionStorage.setItem('csrfToken', csrfToken)
  else sessionStorage.removeItem('csrfToken')
}

http.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase()
  if (['post', 'put', 'patch', 'delete'].includes(method) && config.csrfRequired !== false) {
    if (!csrfToken) return Promise.reject(new Error('登录状态已失效，请重新登录'))
    config.headers['X-CSRF-Token'] = csrfToken
  }
  if (config.data instanceof FormData) delete config.headers['Content-Type']
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    error.message = data?.message || error.message || '请求失败，请稍后重试'
    return Promise.reject(error)
  },
)

export default http
