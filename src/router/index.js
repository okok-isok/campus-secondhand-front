import { createRouter, createWebHistory } from 'vue-router'
import { pinia } from '../stores/pinia.js'
import { useAuthStore } from '../stores/auth.js'

const routes = [
  { path: '/', name: 'home', component: () => import('../views/Home.vue'), meta: { public: true } },
  { path: '/products/:id', name: 'product-detail', component: () => import('../views/ProductDetail.vue'), meta: { public: true } },
  { path: '/shops/:sellerId', name: 'shop', component: () => import('../views/Shop.vue'), meta: { public: true } },
  { path: '/login', name: 'login', component: () => import('../views/Login.vue'), meta: { public: true, guestOnly: true } },
  { path: '/admin/login', name: 'admin-login', component: () => import('../views/Login.vue'), meta: { public: true, guestOnly: true, adminLogin: true } },
  { path: '/register', name: 'register', component: () => import('../views/Register.vue'), meta: { public: true, guestOnly: true } },
  { path: '/cart', name: 'cart', component: () => import('../views/Cart.vue'), meta: { roles: ['USER', 'MERCHANT'] } },
  { path: '/checkout', name: 'checkout', component: () => import('../views/Checkout.vue'), meta: { roles: ['USER', 'MERCHANT'] } },
  { path: '/orders', name: 'orders', component: () => import('../views/Order.vue'), meta: { roles: ['USER'] } },
  { path: '/seller', name: 'seller', component: () => import('../views/MyGoods.vue'), meta: { roles: ['USER', 'MERCHANT'] } },
  { path: '/me', name: 'user-center', component: () => import('../views/UserCenter.vue'), meta: { roles: ['USER', 'MERCHANT', 'ADMIN'] } },
  { path: '/admin', name: 'admin', component: () => import('../views/Admin.vue'), meta: { roles: ['ADMIN'] } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })

// 路由守卫控制页面入口；它不能代替后端鉴权。未登录访问管理后台时进入管理员登录页。
router.beforeEach((to) => {
  const auth = useAuthStore(pinia)
  if (to.meta.guestOnly && auth.isLoggedIn) return auth.role === 'ADMIN' ? '/admin' : '/'
  if (to.meta.roles && !auth.isLoggedIn) return { name: to.meta.roles.includes('ADMIN') && to.meta.roles.length === 1 ? 'admin-login' : 'login', query: { redirect: to.fullPath } }
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    if (auth.role === 'ADMIN') return '/admin'
    return auth.role === 'MERCHANT' ? '/seller' : '/'
  }
  return true
})

export default router
