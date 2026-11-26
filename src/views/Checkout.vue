<template>
  <section>
    <div class="page-heading"><div><h1>确认结算</h1><p>每个购物车商品分别约定交易时间和地点</p></div></div>
    <el-empty v-if="!items.length" description="没有选择可结算的购物车商品"><el-button @click="router.push('/cart')">返回购物车</el-button></el-empty>
    <template v-else>
      <el-card v-for="item in items" :key="item.id" shadow="never" class="section-panel">
        <template #header><div class="checkout-item-head"><strong>{{ item.productName }}</strong><span>¥{{ item.unitPrice }} × {{ item.quantity }}</span></div></template>
        <el-form :model="meetings[item.id]" label-position="top" class="form-grid">
          <el-form-item label="交易时间" required><el-date-picker v-model="meetings[item.id].meetingAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" :disabled-date="disabledDate" /></el-form-item>
          <el-form-item label="交易地点" required><el-input v-model="meetings[item.id].meetingPlace" maxlength="200" placeholder="如：图书馆门口" /></el-form-item>
        </el-form>
      </el-card>
      <el-card shadow="never" class="section-panel">
        <el-form-item label="使用积分"><el-input-number v-model="pointsToUse" :min="0" :max="walletPoints" :step="1" /></el-form-item>
        <div class="order-summary"><div class="checkout-item-head"><span>商品金额</span><strong>¥{{ displayTotal }}</strong></div><el-button type="primary" :loading="submitting" style="width:100%;margin-top:14px" @click="submit">确认并提交订单</el-button></div>
      </el-card>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCart } from '../api/cart.js'
import { checkout } from '../api/checkout.js'
import { getWallet } from '../api/user.js'
import { useAuthStore } from '../stores/auth.js'

const router=useRouter();const auth=useAuthStore();const items=ref([]);const meetings=reactive({});const pointsToUse=ref(0);const walletPoints=ref(0);const submitting=ref(false)
const displayTotal=computed(()=>items.value.reduce((sum,item)=>sum+Number(item.unitPrice)*item.quantity,0).toFixed(2))
function disabledDate(date){return date.getTime()<Date.now()-86400000||date.getTime()>Date.now()+7*86400000}
async function load(){try{const chosen=JSON.parse(sessionStorage.getItem('checkoutCartItemIds')||'[]');const cart=(await getCart()).data.items||[];items.value=cart.filter(item=>chosen.includes(item.id)&&item.purchasable);items.value.forEach(item=>meetings[item.id]={meetingAt:'',meetingPlace:''});const wallet=(await getWallet()).data;walletPoints.value=wallet.points}catch(error){ElMessage.error(error.message)}}
async function submit(){if(!items.value.length)return;const requestItems=[];for(const item of items.value){const meeting=meetings[item.id];if(!meeting?.meetingAt||!meeting.meetingPlace?.trim())return ElMessage.warning('请为每件商品填写交易时间和地点');const date=new Date(meeting.meetingAt);if(date<=new Date()||date>Date.now()+7*86400000)return ElMessage.warning('交易时间须晚于现在且不晚于 7 天');requestItems.push({cartItemId:item.id,expectedUnitPrice:item.unitPrice,meetingAt:date.toISOString(),meetingPlace:meeting.meetingPlace.trim()})}const idempotencyKey=crypto.randomUUID();submitting.value=true;try{const {data}=await checkout({items:requestItems,pointsToUse:pointsToUse.value},idempotencyKey);sessionStorage.removeItem('checkoutCartItemIds');ElMessage.success(`结算成功，共生成 ${data.orders.length} 笔订单`);router.push(auth.role==='MERCHANT'?'/seller':'/orders')}catch(error){ElMessage.error(error.message)}finally{submitting.value=false}}
onMounted(load)
</script>

<style scoped>.checkout-item-head{display:flex;justify-content:space-between;gap:12px}.el-date-editor{width:100%}</style>
