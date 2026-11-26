<template>
  <section v-loading="loading">
    <el-empty v-if="!loading && !product" description="商品不存在或暂不可见" />
    <template v-else-if="product">
      <div class="detail-layout">
        <el-image class="detail-image" :src="cover" fit="contain"><template #error><div class="image-fallback">暂无图片</div></template></el-image>
        <div>
          <div class="page-heading"><div><h1>{{ product.name }}</h1><p>{{ product.category }} · {{ product.conditionLevel }} 成新 · {{ product.sizeDescription }}</p></div><el-tag v-if="product.stock===0" type="info">售罄</el-tag></div>
          <div class="money-large">¥{{ product.salePrice }} <small><del>¥{{ product.originalPrice }}</del></small></div>
          <p>库存 {{ product.stock }} · 已售 {{ product.sales }} · {{ rateText }}</p>
          <p class="detail-description">{{ product.usageInstructions }}</p>
          <el-button @click="router.push(`/shops/${product.sellerId}`)">{{ product.sellerDisplayName }} · 查看卖家</el-button>
          <div class="inline-actions"><el-button v-if="canBuy" type="primary" :disabled="!product.stock || product.sellerId===auth.user?.id" @click="add">加入购物车</el-button><el-button @click="loadReviews">查看买家评价</el-button></div>
        </div>
      </div>
      <el-card shadow="never" class="section-panel"><template #header>商品评价</template><el-empty v-if="!reviews.items.length" description="暂无评价" /><div v-for="review in reviews.items" :key="review.id" class="review-row"><strong>{{ review.reviewerDisplayName }}</strong><el-rate :model-value="review.rating" disabled /><span>{{ review.content }}</span><time>{{ formatDate(review.createdAt) }}</time></div></el-card>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { addCartItem } from '../api/cart.js'
import { getProduct, listProductReviews } from '../api/product.js'
import { getFileUrl } from '../api/user.js'
import { useAuthStore } from '../stores/auth.js'

const route = useRoute(); const router = useRouter(); const auth = useAuthStore()
const product = ref(null); const loading = ref(false); const reviews = reactive({ items: [], total: 0 })
const cover = computed(() => product.value?.imageIds?.[0] ? getFileUrl(product.value.imageIds[0]) : '')
const canBuy = computed(() => ['USER','MERCHANT'].includes(auth.role))
const rateText = computed(() => product.value?.positiveRate == null ? '暂无评价' : `好评率 ${Math.round(product.value.positiveRate*100)}%`)
function formatDate(value) { return value ? new Date(value).toLocaleString() : '' }
async function load() { loading.value=true; try { product.value=(await getProduct(route.params.id)).data; await loadReviews() } catch(error) { ElMessage.error(error.message) } finally { loading.value=false } }
async function loadReviews() { try { Object.assign(reviews,(await listProductReviews(route.params.id,{page:1,pageSize:10})).data) } catch(error) { ElMessage.error(error.message) } }
async function add() { try { await addCartItem(product.value.id,1); ElMessage.success('已加入购物车') } catch(error) { ElMessage.error(error.message) } }
onMounted(load)
</script>

<style scoped>.detail-description{white-space:pre-wrap;line-height:1.8;color:#526168}.review-row{display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--line)}.review-row time{margin-left:auto;color:var(--muted);font-size:12px}</style>
