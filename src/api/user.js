import http, { setCsrfToken } from './request.js'

export const getCaptcha = () => http.get('/captchas', { csrfRequired: false })
export const uploadRegistrationFile = (file, purpose) => {
  const body = new FormData()
  body.append('purpose', purpose)
  body.append('file', file)
  return http.post('/files', body, { csrfRequired: false })
}
export const register = (input) => http.post('/registrations', input, { csrfRequired: false })
export async function login(input, admin = false) {
  const { data } = await http.post(admin ? '/admin/session' : '/session', input, { csrfRequired: false })
  setCsrfToken(data.csrfToken)
  return data
}
export async function logout() {
  try {
    // Cookie 在标签页之间共享；退出前同步当前会话的令牌。
    const { data } = await http.get('/session')
    setCsrfToken(data.csrfToken)
    await http.delete('/session')
  } catch (error) {
    if (error.response?.status !== 401) throw error
  }
  setCsrfToken('')
}
export const getMe = () => http.get('/me')
export const updateMe = (input) => http.patch('/me', input)
export const getWallet = () => http.get('/me/wallet')
export const listWalletEntries = (params) => http.get('/me/wallet/entries', { params })
export const getFileUrl = (fileId) => `${http.defaults.baseURL}/files/${encodeURIComponent(fileId)}`
