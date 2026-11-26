<template>
  <el-dialog v-model="visible" :title="product?'修改商品并重新提交':'发布商品'" width="700px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <div class="form-grid">
        <el-form-item label="商品名称" prop="name"><el-input v-model="form.name" maxlength="100" /></el-form-item>
        <el-form-item label="分类" prop="category"><el-input v-model="form.category" maxlength="50" /></el-form-item>
        <el-form-item label="原价" prop="originalPrice"><el-input v-model="form.originalPrice" placeholder="0.00" /></el-form-item>
        <el-form-item label="售价" prop="salePrice"><el-input v-model="form.salePrice" placeholder="0.00" /></el-form-item>
        <el-form-item label="尺寸描述" prop="sizeDescription"><el-input v-model="form.sizeDescription" maxlength="100" /></el-form-item>
        <el-form-item label="成色等级" prop="conditionLevel"><el-input-number v-model="form.conditionLevel" :min="1" :max="10" /></el-form-item>
        <el-form-item label="库存" prop="stock"><el-input-number v-model="form.stock" :min="0" /></el-form-item>
        <el-form-item label="议价"><el-switch v-model="form.negotiable" active-text="可议价" inactive-text="不议价" /></el-form-item>
      </div>
      <el-form-item label="使用说明" prop="usageInstructions"><el-input v-model="form.usageInstructions" type="textarea" maxlength="5000" show-word-limit /></el-form-item>
      <el-form-item label="商品图片" required><el-upload v-model:file-list="fileList" list-type="picture-card" :auto-upload="false" accept="image/jpeg,image/png" :limit="8" :on-change="validateFile"><el-icon><Plus /></el-icon></el-upload><div class="muted-line">至少 1 张 JPEG/PNG 图片，单张不超过 5 MiB；第一张为封面。</div></el-form-item>
    </el-form>
    <template #footer><el-button @click="visible=false">取消</el-button><el-button type="primary" :loading="saving" @click="submit">{{ product?'重新提交审核':'提交审核' }}</el-button></template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { createProduct, replaceProduct, uploadProductImages } from '../api/product.js'

const props=defineProps({modelValue:Boolean,product:{type:Object,default:null}});const emit=defineEmits(['update:modelValue','saved']);const visible=ref(false);const formRef=ref();const saving=ref(false);const fileList=ref([])
const empty=()=>({name:'',category:'',originalPrice:'',salePrice:'',sizeDescription:'',usageInstructions:'',negotiable:false,conditionLevel:9,stock:1,imageIds:[]});const form=reactive(empty());const rules={name:[{required:true,max:100,message:'商品名称必填，最多 100 字'}],category:[{required:true,max:50,message:'分类必填，最多 50 字'}],originalPrice:[{required:true,pattern:/^(0|[1-9]\d{0,9})\.\d{2}$/,message:'金额格式如 30.00'}],salePrice:[{required:true,pattern:/^(0|[1-9]\d{0,9})\.\d{2}$/,message:'金额格式如 30.00'}],sizeDescription:[{required:true,max:100,message:'尺寸描述必填，最多 100 字'}],usageInstructions:[{required:true,max:5000,message:'使用说明必填，最多 5000 字'}]}
watch(()=>props.modelValue,value=>{visible.value=value;if(value){Object.assign(form,empty(),props.product||{});fileList.value=[]}});watch(visible,value=>emit('update:modelValue',value))
function validateFile(uploadFile){const f=uploadFile.raw;if(f&&(!['image/jpeg','image/png'].includes(f.type)||f.size>5*1024*1024)){ElMessage.error('仅支持 JPEG/PNG，单张不超过 5 MiB');fileList.value=fileList.value.filter(item=>item.uid!==uploadFile.uid)}}
async function submit(){await formRef.value.validate();if(Number(form.salePrice)<=0||Number(form.originalPrice)<=0||Number(form.salePrice)>Number(form.originalPrice))return ElMessage.warning('售价须大于 0 且不高于原价');if(!props.product&&!fileList.value.some(f=>f.raw))return ElMessage.warning('请至少上传一张商品图片');saving.value=true;try{const newIds=await uploadProductImages(fileList.value.filter(f=>f.raw).map(f=>f.raw));const input={name:form.name,category:form.category,originalPrice:form.originalPrice,salePrice:form.salePrice,sizeDescription:form.sizeDescription,usageInstructions:form.usageInstructions,negotiable:form.negotiable,conditionLevel:form.conditionLevel,stock:form.stock,imageIds:props.product?[...(props.product.imageIds||[]),...newIds]:newIds};if(props.product)await replaceProduct(props.product.id,input);else await createProduct(input);visible.value=false;emit('saved');ElMessage.success('商品已提交审核')}catch(e){ElMessage.error(e.message)}finally{saving.value=false}}
</script>
