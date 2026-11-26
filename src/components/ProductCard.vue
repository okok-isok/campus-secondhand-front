<template>
  <el-card class="product-card" shadow="never" @click="router.push(`/products/${product.id}`)">
    <el-image class="product-image" :src="coverUrl" fit="cover">
      <template #error><div class="image-fallback">暂无图片</div></template>
    </el-image>
    <div class="product-copy">
      <div class="product-title">{{ product.name }}</div>
      <div class="muted-line">{{ product.category }} · {{ product.conditionLevel }} 成新</div>
      <div class="price-line"><strong>¥{{ product.salePrice }}</strong><del>¥{{ product.originalPrice }}</del></div>
      <div class="product-foot"><span>{{ product.sellerDisplayName }}</span><span>{{ product.stock > 0 ? `库存 ${product.stock}` : '售罄' }}</span></div>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { getFileUrl } from '../api/user.js'

const props = defineProps({ product: { type: Object, required: true } })
const router = useRouter()
const coverUrl = computed(() => props.product.imageIds?.[0] ? getFileUrl(props.product.imageIds[0]) : '')
</script>
