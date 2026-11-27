<template>
  <el-header class="site-header">
    <RouterLink class="brand" to="/"><span class="brand-mark">闲</span>校园闲置</RouterLink>
    <nav class="main-nav">
      <RouterLink v-for="item in links" :key="item.to" :to="item.to">{{ item.label }}</RouterLink>
    </nav>
    <div class="header-actions">
      <el-button v-if="canShop" text @click="router.push('/cart')">购物车</el-button>
      <template v-if="auth.isLoggedIn">
        <el-dropdown @command="onCommand">
          <span class="user-trigger">{{ auth.user?.name || '账户' }}<el-icon><ArrowDown /></el-icon></span>
          <template #dropdown><el-dropdown-menu><el-dropdown-item command="profile">个人中心</el-dropdown-item><el-dropdown-item command="logout">退出登录</el-dropdown-item></el-dropdown-menu></template>
        </el-dropdown>
      </template>
      <template v-else><RouterLink to="/login">登录</RouterLink><RouterLink to="/register">注册</RouterLink><RouterLink to="/admin/login">管理员登录</RouterLink></template>
    </div>
  </el-header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const auth = useAuthStore()
// 普通用户也可卖闲置商品；菜单提供工作台入口，真正的操作权限仍由后端判断。
const linksByRole = {
  USER: [{ label: '个人中心', to: '/me' }, { label: '逛一逛', to: '/' }, { label: '我的订单', to: '/orders' }, { label: '卖家工作台', to: '/seller' }],
  MERCHANT: [{ label: '逛一逛', to: '/' }, { label: '个人中心', to: '/me' }, { label: '卖家工作台', to: '/seller' }],
  ADMIN: [{ label: '管理后台', to: '/admin' }, { label: '个人中心', to: '/me' }],
}
const links = computed(() => auth.isLoggedIn ? (linksByRole[auth.role] || []) : [{ label: '逛一逛', to: '/' }])
const canShop = computed(() => ['USER', 'MERCHANT'].includes(auth.role))

// 取消确认框不是请求失败；只有真实退出错误才提示用户，成功后跳转首页。
async function onCommand(command) {
  if (command === 'profile') return router.push('/me')
  try {
    await ElMessageBox.confirm('确认退出当前登录状态？', '退出登录', { type: 'warning' })
    await auth.logout()
    ElMessage.success('已退出登录')
    router.push('/')
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error(error.message || '退出失败，请重试')
  }
}
</script>
