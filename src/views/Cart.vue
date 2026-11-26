<template>
  <section>
    <div class="page-heading"><div><h1>购物车</h1><p>结算时会再次确认商品价格和库存</p></div></div>
    <el-skeleton v-if="loading" :rows="4" animated />
    <el-empty v-else-if="!items.length" description="购物车为空" />
    <template v-else>
      <el-table :data="items" @selection-change="selected=$event">
        <el-table-column type="selection" width="48" :selectable="row=>row.purchasable" />
        <el-table-column label="商品" min-width="260"><template #default="{row}"><div class="cart-product"><el-image v-if="row.coverImageId" :src="getFileUrl(row.coverImageId)" /><div><strong>{{ row.productName }}</strong><div class="muted-line">{{ row.sellerDisplayName }}</div></div></div></template></el-table-column>
        <el-table-column label="单价" width="130"><template #default="{row}">¥{{ row.unitPrice }}</template></el-table-column>
        <el-table-column label="数量" width="160"><template #default="{row}"><el-input-number :model-value="row.quantity" :min="1" :max="Math.max(1,row.stock)" :disabled="!row.purchasable" @change="value=>updateQuantity(row,value)" /></template></el-table-column>
        <el-table-column label="可购状态" min-width="130"><template #default="{row}"><el-tag :type="row.purchasable?'success':'danger'">{{ row.purchasable?'可购买':row.unavailableReason||'不可购买' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="90"><template #default="{row}"><el-button link type="danger" @click="remove(row)">删除</el-button></template></el-table-column>
      </el-table>
      <div class="cart-footer"><span>已选 {{ selected.length }} 项</span><el-button type="primary" :disabled="!selected.length" @click="goCheckout">结算所选商品</el-button></div>
    </template>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { deleteCartItem, getCart, updateCartItem } from '../api/cart.js'
import { getFileUrl } from '../api/user.js'

const router=useRouter();const loading=ref(false);const items=ref([]);const selected=ref([])
async function load(){loading.value=true;try{items.value=(await getCart()).data.items||[]}catch(error){ElMessage.error(error.message)}finally{loading.value=false}}
async function updateQuantity(row,value){if(!value||value<1)return;try{const {data}=await updateCartItem(row.id,value);Object.assign(row,data)}catch(error){ElMessage.error(error.message);load()}}
async function remove(row){try{await deleteCartItem(row.id);items.value=items.value.filter(item=>item.id!==row.id);selected.value=selected.value.filter(item=>item.id!==row.id)}catch(error){ElMessage.error(error.message)}}
function goCheckout(){sessionStorage.setItem('checkoutCartItemIds',JSON.stringify(selected.value.map(item=>item.id)));router.push('/checkout')}
onMounted(load)
</script>

<style scoped>.cart-product{display:flex;align-items:center;gap:12px}.cart-product .el-image{width:56px;height:52px;background:#edf1ee;border-radius:4px}.cart-footer{display:flex;justify-content:flex-end;align-items:center;gap:18px;padding:18px 0}</style>
