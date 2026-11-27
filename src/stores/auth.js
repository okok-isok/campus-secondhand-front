import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getMe, login as loginRequest, logout as logoutRequest } from '../api/user.js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(sessionStorage.getItem('currentUser') || 'null'))
  const isLoggedIn = computed(() => Boolean(user.value))
  const role = computed(() => user.value?.role || '')

  async function login(input, admin = false) {
    const result = await loginRequest(input, admin)
    user.value = result.user
    sessionStorage.setItem('currentUser', JSON.stringify(result.user))
    return result
  }
  async function loadMe() {
    const { data } = await getMe()
    user.value = data
    sessionStorage.setItem('currentUser', JSON.stringify(data))
    return data
  }
  // 服务端确认退出后再清理 Pinia 和标签页缓存，避免页面假退出、服务器仍保持登录。
  async function logout() {
    await logoutRequest()
    user.value = null
    sessionStorage.removeItem('currentUser')
  }
  function setRegisteredOut() {
    user.value = null
    sessionStorage.removeItem('currentUser')
  }
  return { user, role, isLoggedIn, login, loadMe, logout, setRegisteredOut }
})
