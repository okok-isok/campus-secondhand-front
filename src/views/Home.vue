<template>
  <section>
    <div class="page-heading"><div><h1>校园闲置</h1><p>校内流转，让好物继续发挥价值</p></div></div>
    <div class="toolbar">
      <el-input v-model="filters.keyword" clearable placeholder="搜索商品名称" @keyup.enter="search" @clear="search"><template #append><el-button @click="search">搜索</el-button></template></el-input>
      <el-input v-model="filters.category" clearable maxlength="50" placeholder="商品分类" @keyup.enter="search" />
      <el-select v-model="filters.sortBy" @change="search"><el-option label="最新发布" value="createdAt" /><el-option label="价格" value="price" /><el-option label="销量" value="sales" /><el-option label="好评率" value="positiveRate" /></el-select>
      <el-select v-model="filters.sortOrder" @change="search"><el-option label="降序" value="desc" /><el-option label="升序" value="asc" /></el-select>
      <el-button v-if="auth.role==='USER'||auth.role==='MERCHANT'" type="primary" @click="router.push(auth.role==='MERCHANT'?'/seller':'/me?tab=goods')">发布闲置</el-button>
    </div>
    <el-skeleton v-if="loading" :rows="5" animated />
    <el-empty v-else-if="!page.items.length" description="暂无匹配商品" />
    <div v-else class="product-grid"><ProductCard v-for="product in page.items" :key="product.id" :product="product" /></div>
    <div class="list-pagination"><el-pagination v-model:current-page="filters.page" v-model:page-size="filters.pageSize" :page-sizes="[10,20,50,100]" :total="page.total" layout="total, sizes, prev, pager, next" @current-change="load" @size-change="changeSize" /></div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ProductCard from '../components/ProductCard.vue'
import { searchProducts } from '../api/product.js'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)
const page = reactive({ items: [], page: 1, pageSize: 10, total: 0 })
const filters = reactive({ keyword: '', category: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1, pageSize: 10 })
async function load() {
  loading.value = true
  try { const { data } = await searchProducts(filters); Object.assign(page, data) }
  catch (error) { ElMessage.error(error.message) }
  finally { loading.value = false }
}
function search() { filters.page = 1; load() }
function changeSize() { filters.page = 1; load() }
onMounted(load)
</script>
