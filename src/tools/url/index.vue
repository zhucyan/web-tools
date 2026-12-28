<script setup lang="ts">
import { ArrowRight, ArrowLeft } from '@lucide/vue'
import TextTool from '../../components/TextTool.vue'

const actions = [
  { label: '编码', icon: ArrowRight, run: encodeURIComponent },
  { label: '解码', icon: ArrowLeft, run: decodeURIComponent },
]
</script>

<template>
  <TextTool :actions="actions" example="前端工具 & Vue 3" placeholder="输入参数值或编码后的文本" />
</template>
