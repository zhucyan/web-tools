<script setup lang="ts">
import { ref } from 'vue'
import { NInput } from 'naive-ui'
import { Braces, FileType2 } from '@lucide/vue'
import TextTool from '../../components/TextTool.vue'
import { convert } from './convert'

const name = ref('Root')
const actions = [
  { label: 'interface', icon: Braces, run: (input: string) => convert(input, name.value, 'interface') },
  { label: 'type', icon: FileType2, run: (input: string) => convert(input, name.value, 'type') },
]
const example = JSON.stringify({
  total: 2,
  users: [
    { id: 1, name: '小林', active: true, tags: ['Vue', 'TypeScript'] },
    { id: 2, name: null, active: false },
  ],
}, null, 2)
</script>

<template>
  <TextTool :actions="actions" :example="example" placeholder="粘贴 JSON 对象、数组或其他 JSON 值">
    <div class="flex items-center gap-2">
      <label for="root-name">根类型名</label>
      <NInput v-model:value="name" :input-props="{ id: 'root-name' }" placeholder="Root" style="width: 148px" />
    </div>
  </TextTool>
  <p class="mt-3">类型根据当前样本推断。数组中部分对象缺少的字段标为可选，空数组推断为 unknown[]。根值不是对象时使用 type 声明。</p>
</template>
