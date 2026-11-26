<template>
  <section class="auth-box">
    <div class="page-heading"><div><h1>注册账号</h1><p>注册提交后需等待管理员审核</p></div></div>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <el-form-item label="账户类型"><el-radio-group v-model="form.role"><el-radio-button value="USER">普通用户</el-radio-button><el-radio-button value="MERCHANT">商家</el-radio-button></el-radio-group></el-form-item>
      <div class="form-grid">
        <el-form-item label="姓名" prop="name"><el-input v-model="form.name" maxlength="50" /></el-form-item>
        <el-form-item label="手机号" prop="phone"><el-input v-model="form.phone" maxlength="11" inputmode="numeric" /></el-form-item>
        <el-form-item label="密码" prop="password"><el-input v-model="form.password" type="password" show-password maxlength="64" /></el-form-item>
        <el-form-item label="邮箱" prop="email"><el-input v-model="form.email" maxlength="254" /></el-form-item>
        <el-form-item label="所在城市" prop="city"><el-input v-model="form.city" maxlength="100" /></el-form-item>
        <el-form-item label="性别" prop="gender"><el-select v-model="form.gender"><el-option label="不公开" value="UNDISCLOSED" /><el-option label="男" value="MALE" /><el-option label="女" value="FEMALE" /></el-select></el-form-item>
        <el-form-item label="银行卡号" prop="bankAccount"><el-input v-model="form.bankAccount" maxlength="16" inputmode="numeric" /></el-form-item>
        <el-form-item label="验证码" prop="captchaCode"><div class="captcha-row"><el-input v-model="form.captchaCode" /><el-image v-if="captcha.imageBase64" :src="captcha.imageBase64" class="captcha-image" @click="loadCaptcha" /><el-button @click="loadCaptcha">刷新</el-button></div></el-form-item>
      </div>
      <template v-if="form.role === 'MERCHANT'"><el-divider content-position="left">商家资料</el-divider>
        <el-form-item label="店铺名称" prop="shopName"><el-input v-model="form.shopName" maxlength="100" /></el-form-item>
        <el-form-item label="营业执照图片" required><el-upload :auto-upload="false" :limit="1" accept="image/jpeg,image/png" :on-change="(f)=>licenseFile=f.raw" :on-remove="()=>licenseFile=null"><el-button>选择图片</el-button></el-upload></el-form-item>
        <el-form-item label="身份证图片" required><el-upload :auto-upload="false" :limit="1" accept="image/jpeg,image/png" :on-change="(f)=>identityFile=f.raw" :on-remove="()=>identityFile=null"><el-button>选择图片</el-button></el-upload></el-form-item>
      </template>
      <el-button type="primary" :loading="loading" @click="submit">提交注册审核</el-button>
      <RouterLink class="register-link" to="/login">已有账号，去登录</RouterLink>
    </el-form>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCaptcha, register, uploadRegistrationFile } from '../api/user.js'

const router = useRouter()
const formRef = ref()
const loading = ref(false)
const captcha = reactive({ captchaId: '', imageBase64: '' })
const licenseFile = ref(null)
const identityFile = ref(null)
const form = reactive({ role: 'USER', name: '', phone: '', password: '', email: '', city: '', gender: 'UNDISCLOSED', bankAccount: '', captchaCode: '', shopName: '' })
const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, pattern: /^\d{11}$/, message: '手机号须为 11 位数字', trigger: 'blur' }],
  password: [{ required: true, min: 8, max: 64, message: '密码长度为 8 至 64 位', trigger: 'blur' }],
  email: [{ required: true, type: 'email', max: 254, message: '请输入有效邮箱', trigger: 'blur' }],
  city: [{ required: true, max: 100, message: '请输入城市', trigger: 'blur' }],
  bankAccount: [{ required: true, pattern: /^\d{16}$/, message: '银行卡号须为 16 位数字', trigger: 'blur' }],
  captchaCode: [{ required: true, message: '请输入图片验证码', trigger: 'blur' }],
  shopName: [{ required: true, max: 100, message: '请输入店铺名称', trigger: 'blur' }],
}
watch(() => form.role, () => { licenseFile.value = null; identityFile.value = null })
async function loadCaptcha() {
  try { const { data } = await getCaptcha(); captcha.captchaId = data.captchaId; captcha.imageBase64 = data.imageBase64 } catch (error) { ElMessage.error(error.message) }
}
async function submit() {
  await formRef.value.validate()
  if (form.role === 'MERCHANT' && (!licenseFile.value || !identityFile.value)) return ElMessage.warning('商家注册需要营业执照和身份证图片')
  const files = [licenseFile.value, identityFile.value].filter(Boolean)
  if (files.some(file => !['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024)) return ElMessage.error('图片仅支持 JPEG/PNG，单张不超过 5 MiB')
  loading.value = true
  try {
    const payload = { ...form, captchaId: captcha.captchaId }
    delete payload.shopName
    if (form.role === 'MERCHANT') {
      payload.shopName = form.shopName
      payload.licenseFileId = (await uploadRegistrationFile(licenseFile.value, 'LICENSE')).data.fileId
      payload.identityFileId = (await uploadRegistrationFile(identityFile.value, 'IDENTITY')).data.fileId
    }
    await register(payload)
    ElMessage.success('注册申请已提交，审核通过后即可登录')
    router.push('/login')
  } catch (error) { ElMessage.error(error.message); await loadCaptcha() } finally { loading.value = false }
}
onMounted(loadCaptcha)
</script>

<style scoped>
.captcha-row{display:flex;gap:8px;align-items:center}.captcha-image{width:110px;height:38px;cursor:pointer}.register-link{margin-left:16px;color:var(--brand)}
</style>
