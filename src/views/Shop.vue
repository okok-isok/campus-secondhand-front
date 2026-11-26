<template>
  <section>
    <div v-loading="loading" class="section-panel">
      <div class="page-heading"><div><h1>{{ shop.displayName || '卖家主页' }}</h1><p>{{ shop.sellerType==='MERCHANT'?'认证商家':'个人卖家' }} · {{ shop.merchantLevel ? `${shop.merchantLevel} 级商家` : '校园卖家' }}</p></div></div>
      <el-descriptions :column="4" border><el-descriptions-item label="销量">{{ shop.sales ?? '—' }}</el-descriptions-item><el-descriptions-item label="交易额">{{ shop.transactionAmount ? `¥${shop.transactionAmount}` : '—' }}</el-descriptions-item><el-descriptions-item label="服务好评率">{{ shop.servicePositiveRate == null ? '暂无评价' : `${Math.round(shop.servicePositiveRate*100)}%` }}</el-descriptions-item></el-descriptions>
    </div>
    <div class="page-heading"><div><h2>在售商品</h2></div></div>
    <div class="product-grid"><ProductCard v-for="p in page.items" :key="p.id" :product="p" /></div>
    <div class="list-pagination"><el-pagination v-model:current-page="params.page" v-model:page-size="params.pageSize" :total="page.total" layout="total, prev, pager, next" @current-change="loadProducts" /></div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import ProductCard from '../components/ProductCard.vue'
import { getShop, searchProducts } from '../api/product.js'

const route=useRoute();const loading=ref(false);const shop=reactive({});const page=reactive({items:[],total:0});const params=reactive({sellerId:route.params.sellerId,page:1,pageSize:10,sortBy:'createdAt',sortOrder:'desc'})
async function loadProducts(){try{Object.assign(page,(await searchProducts(params)).data)}catch(error){ElMessage.error(error.message)}}
async function load(){loading.value=true;try{Object.assign(shop,(await getShop(route.params.sellerId)).data);await loadProducts()}catch(error){ElMessage.error(error.message)}finally{loading.value=false}}
watch(()=>route.params.sellerId,load);onMounted(load)
</script>
