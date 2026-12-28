<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NButton, NSelect, useMessage } from 'naive-ui'
import QRCode from 'qrcode'
import { Download, FlaskConical, Trash2 } from '@lucide/vue'

const example = '你好，WebTools！'
const content = ref(example)
const preview = ref('')
const error = ref('')
const size = ref(512)
const sizes = [512, 1024, 2048].map(value => ({ label: value + ' px', value }))
const levels = [
  { label: 'L · 低', value: 'L' },
  { label: 'M · 中', value: 'M' },
  { label: 'Q · 较高', value: 'Q' },
  { label: 'H · 高', value: 'H' },
]
const level = ref<'L' | 'M' | 'Q' | 'H'>('M')
const message = useMessage()
const bytes = computed(() => new TextEncoder().encode(content.value).length)
// 按二维码版本 40 的数字、字母数字和字节三种编码模式检查容量。
const capacity = computed(() => {
  if (/^[0-9]+$/.test(content.value)) return { L: 7089, M: 5596, Q: 3993, H: 3057 }[level.value]
  if (/^[A-Z0-9 $%*+./:-]+$/.test(content.value)) return { L: 4296, M: 3391, Q: 2420, H: 1852 }[level.value]
  return { L: 2953, M: 2331, Q: 1663, H: 1273 }[level.value]
})
const tooLong = computed(() => bytes.value > capacity.value)
const options = computed(() => ({
  width: size.value,
  errorCorrectionLevel: level.value,
  margin: 4,
}))

watch([content, options], async ([text, config], _, onCleanup) => {
  preview.value = ''
  error.value = ''
  if (!text.trim() || tooLong.value) return

  let cancelled = false
  onCleanup(() => { cancelled = true })
  try {
    const svg = await QRCode.toString(text, { ...config, type: 'svg' })
    if (!cancelled) preview.value = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  } catch {
    if (!cancelled) error.value = '二维码生成失败，请检查内容或降低纠错等级'
  }
}, { immediate: true })

async function download(type: 'png' | 'svg') {
  if (!preview.value) return
  try {
    const link = document.createElement('a')
    link.download = 'qrcode.' + type
    link.href = type === 'png'
      ? await QRCode.toDataURL(content.value, { ...options.value, type: 'image/png' })
      : preview.value
    link.click()
  } catch {
    message.error('导出失败，请重试或选择其他格式')
  }
}
</script>

<template>
  <div class="toolbar flex flex-wrap items-center gap-4">
    <div class="flex items-center gap-2">
      图片尺寸
      <NSelect v-model:value="size" :options="sizes" aria-label="图片尺寸" style="width: 118px" />
    </div>
    <div class="flex items-center gap-2">
      纠错等级
      <NSelect v-model:value="level" :options="levels" aria-label="纠错等级" style="width: 118px" />
    </div>
  </div>
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section>
      <div class="bar flex items-center gap-4">
        <strong class="mr-auto">二维码内容</strong>
        <button @click="content = example"><FlaskConical />示例</button>
        <button @click="content = ''"><Trash2 />清空</button>
      </div>
      <textarea v-model="content" aria-label="二维码内容" placeholder="输入网址或文本，实时生成二维码" spellcheck="false" />
      <div class="status" :class="{ error: tooLong }">{{ bytes }} / {{ capacity }} 字节</div>
    </section>
    <section class="flex flex-col">
      <div class="bar flex items-center"><strong>二维码预览</strong></div>
      <div class="preview" aria-live="polite">
        <img v-if="preview" :src="preview" alt="二维码" />
        <span v-else-if="error" class="error">{{ error }}</span>
        <span v-else-if="tooLong" class="error">内容过长，请缩短文本或降低纠错等级</span>
        <span v-else>输入内容后，二维码会显示在这里</span>
      </div>
      <div class="actions flex flex-wrap justify-center gap-3">
        <NButton type="primary" :disabled="!preview" @click="download('png')">
          <template #icon><Download /></template>下载 PNG
        </NButton>
        <NButton :disabled="!preview" @click="download('svg')">
          <template #icon><Download /></template>下载 SVG
        </NButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.preview {
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 280px;
  padding: 18px;
  text-align: center;
  color: var(--muted);
}
.preview img { display: block; width: min(100%, 304px); height: auto; border: 1px solid var(--line) }
.actions { padding: 14px; background: var(--subtle); border-top: 1px solid var(--line) }
</style>
