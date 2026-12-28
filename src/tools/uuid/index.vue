<script setup lang="ts">
import { computed, ref } from 'vue'
import { useClipboard } from '@vueuse/core'
import { NButton, NCheckbox, NInputNumber, useMessage } from 'naive-ui'
import { Copy, RefreshCw } from '@lucide/vue'

const count = ref<number | null>(1)
const uppercase = ref(false)
const hyphens = ref(true)
const message = useMessage()
const { copy } = useClipboard({ legacy: true })

function uuidV4() {
  if (crypto.randomUUID) return crypto.randomUUID()
  // 部分 HTTP 环境只提供 getRandomValues，手动设置版本与变体位。
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  return Array.from(bytes, (byte, i) =>
    ([4, 6, 8, 10].includes(i) ? '-' : '') + byte.toString(16).padStart(2, '0')
  ).join('')
}

const ids = ref([uuidV4()])
const results = computed(() => ids.value.map(id => {
  const text = hyphens.value ? id : id.replaceAll('-', '')
  return uppercase.value ? text.toUpperCase() : text
}))

function generate() {
  if (count.value) ids.value = Array.from({ length: count.value }, uuidV4)
}

async function copyText(text: string) {
  try {
    await copy(text)
    message.success('已复制到剪贴板')
  } catch {
    message.error('复制失败，请手动选择文本复制')
  }
}
</script>

<template>
  <form class="toolbar flex flex-wrap items-center gap-4" @submit.prevent="generate">
    <div class="flex items-center gap-2">
      <label for="uuid-count">生成数量</label>
      <NInputNumber v-model:value="count" :min="1" :max="1000" :precision="0"
        :input-props="{ id: 'uuid-count' }" style="width: 132px" placeholder="1–1000" />
    </div>
    <NCheckbox v-model:checked="uppercase">大写字母</NCheckbox>
    <NCheckbox v-model:checked="hyphens">保留连字符</NCheckbox>
    <NButton type="primary" attr-type="submit" :disabled="!count">
      <template #icon><RefreshCw :size="16" /></template>重新生成
    </NButton>
  </form>
  <div class="editors">
    <section>
      <div class="bar flex items-center justify-between">
        <strong aria-live="polite">生成结果（{{ results.length }}）</strong>
        <button @click="copyText(results.join('\n'))"><Copy />复制全部</button>
      </div>
      <ol>
        <li v-for="(value, i) in results" :key="i" class="flex items-center gap-3">
          <span>{{ i + 1 }}</span>
          <code>{{ value }}</code>
          <button :aria-label="'复制第 ' + (i + 1) + ' 个 UUID'" @click="copyText(value)"><Copy /></button>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
ol { margin: 0; padding: 0; max-height: 56dvh; overflow: auto }
li { padding: 12px 18px }
li + li { border-top: 1px solid var(--line) }
li:hover { background: var(--subtle) }
li span { color: var(--muted); font-size: 13px }
code { user-select: all; overflow-wrap: anywhere; font: 16px/1.6 Consolas, monospace }
li button { display: flex; margin-left: auto; padding: 9px }
@media (max-width: 540px) {
  li { padding: 10px; gap: 6px }
  code { font-size: 14px }
}
</style>
