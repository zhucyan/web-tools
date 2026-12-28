<script setup lang="ts">
import { ref } from 'vue'
import { NSelect } from 'naive-ui'
import { AlignLeft, Minimize2 } from '@lucide/vue'
import TextTool from '../../components/TextTool.vue'

const indent = ref(2)
const example = '{"name":"WebTools","version":"1.0","tools":["JSON","URL"],"settings":{"theme":"light","offline":true}}'
const actions = [
  { label: '格式化', icon: AlignLeft, run: (s: string) => JSON.stringify(JSON.parse(s), null, indent.value) },
  { label: '压缩', icon: Minimize2, run: (s: string) => JSON.stringify(JSON.parse(s)) },
]
</script>

<template>
  <TextTool :actions="actions" :example="example" placeholder="粘贴 JSON 数据">
    <NSelect v-model:value="indent" style="width: 114px" aria-label="缩进"
      :options="[2, 4].map(value => ({ value, label: value + ' 空格缩进' }))" />
  </TextTool>
</template>
