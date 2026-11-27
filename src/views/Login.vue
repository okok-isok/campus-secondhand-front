<template>
  <section class="auth-box">
    <div class="page-heading"><div><h1>{{ isAdmin ? '管理员登录' : '登录' }}</h1><p>{{ isAdmin ? '使用管理员账号进入管理后台' : '使用手机号登录校园闲置' }}</p></div></div>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="submit">
      <el-form-item label="手机号" prop="phone"><el-input v-model="form.phone" maxlength="11" inputmode="numeric" /></el-form-item>
      <el-form-item label="密码" prop="password"><el-input v-model="form.password" type="password" show-password /></el-form-item>
      <el-form-item label="图片验证码" prop="captchaCode">
        <div class="captcha-row">
          <el-input v-model="form.captchaCode" maxlength="4" autocomplete="off" placeholder="输入图片中的字符" />
          <button v-if="captcha.imageBase64" type="button" class="captcha-button" :disabled="captchaLoading || loading" aria-label="刷新验证码" @click="loadCaptcha"><img :src="captcha.imageBase64" alt="随机图片验证码" /></button>
          <el-button :loading="captchaLoading" :disabled="loading" @click="loadCaptcha">刷新</el-button>
        </div>
      </el-form-item>
      <el-button type="primary" native-type="submit" :loading="loading" :disabled="captchaLoading || !captcha.captchaId" style="width:100%">{{ isAdmin ? '登录管理后台' : '登录' }}</el-button>
    </el-form>
    <p v-if="!isAdmin" class="muted-line">还没有账号？<RouterLink to="/register">注册普通用户或商家</RouterLink></p>
    <p class="muted-line"><RouterLink :to="isAdmin ? '/login' : '/admin/login'">{{ isAdmin ? '返回普通用户登录' : '管理员登录入口' }}</RouterLink></p>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../stores/auth.js'
import { getCaptcha } from '../api/user.js'

const formRef = ref()
const loading = ref(false)
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const isAdmin = computed(() => Boolean(route.meta.adminLogin))
const captcha = reactive({ captchaId: '', imageBase64: '' })
const captchaLoading = ref(false)
const form = reactive({ phone: '', password: '', captchaCode: '' })
const rules = {
  phone: [{ required: true, pattern: /^\d{11}$/, message: '请输入 11 位手机号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captchaCode: [{ required: true, len: 4, message: '请输入 4 位图片验证码', trigger: 'blur' }],
}

// 先清空旧编号和输入，加载完成前禁止提交，避免图片与验证码编号不匹配。
async function loadCaptcha() {
  if (captchaLoading.value) return
  captchaLoading.value = true
  captcha.captchaId = ''
  captcha.imageBase64 = ''
  form.captchaCode = ''
  try { Object.assign(captcha, (await getCaptcha()).data) }
  catch (error) { ElMessage.error(error.message) }
  finally { captchaLoading.value = false }
}
watch(isAdmin, () => { form.password = ''; loadCaptcha() }, { immediate: true })

// 验证码是一次性的；登录失败后重新获取图片，再允许下一次尝试。
async function submit() {
  if (loading.value || captchaLoading.value || !captcha.captchaId) return
  if (!await formRef.value.validate().catch(() => false)) return
  loading.value = true
  try {
    await auth.login({ ...form, captchaId: captcha.captchaId }, isAdmin.value)
    ElMessage.success('登录成功')
    router.replace(String(route.query.redirect || (auth.role === 'ADMIN' ? '/admin' : '/')))
  } catch (error) { ElMessage.error(error.message); await loadCaptcha() } finally { loading.value = false }
}
</script>

<style scoped>
.captcha-row{display:flex;gap:8px;align-items:center;width:100%;flex-wrap:wrap}
.captcha-row .el-input{flex:1;min-width:120px}
.captcha-button{border:1px solid #dcdfe6;padding:0;background:white;cursor:pointer;display:flex;border-radius:4px;overflow:hidden}
.captcha-button img{width:140px;height:48px}
</style>
