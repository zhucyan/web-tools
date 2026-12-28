<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useEventListener, useObjectUrl } from '@vueuse/core'
import { NButton, NInputNumber, NSelect, NSlider } from 'naive-ui'
import { Download, ImagePlus, Trash2 } from '@lucide/vue'
import { compress } from './compress'

const formats = [
  { label: 'WebP', value: 'image/webp', ext: 'webp' },
  { label: 'JPEG', value: 'image/jpeg', ext: 'jpg' },
  { label: 'PNG', value: 'image/png', ext: 'png' },
]
const format = ref('image/jpeg')
const quality = ref(80)
const maxEdge = ref<number | null>(null)
const picker = ref<HTMLInputElement>()
const dragging = ref(false)
const file = shallowRef<File>()
const source = useObjectUrl(file)
const image = shallowRef<HTMLImageElement>()
const result = shallowRef<Awaited<ReturnType<typeof compress>>>()
const output = useObjectUrl(computed(() => result.value?.blob))
const error = ref('')
const filename = computed(() => {
  const ext = formats.find(f => f.value === format.value)!.ext
  return file.value?.name.replace(/\.[^.]+$/, '') + '-compressed.' + ext
})
const difference = computed(() => {
  if (!file.value || !result.value) return ''
  const delta = 100 * (1 - result.value.blob.size / file.value.size)
  if (!delta) return '大小不变'
  return (delta > 0 ? '节省 ' : '增大 ') + Math.abs(delta).toFixed(1) + '%'
})

function size(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  return bytes < 1048576 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1048576).toFixed(2) + ' MB'
}

function clear() {
  file.value = undefined
  image.value = undefined
  result.value = undefined
  error.value = ''
}

function choose(files?: FileList | null) {
  dragging.value = false
  if (!files?.length) return
  clear()
  const item = files[0]!
  if (files.length !== 1 || !formats.some(f => f.value === item.type)) {
    error.value = '请一次选择一张 JPEG、PNG 或 WebP 图片'
    return
  }
  file.value = item
}

function pick() {
  if (!picker.value) return
  choose(picker.value.files)
  picker.value.value = ''
}

useEventListener(window, 'paste', event => {
  if (event.clipboardData?.files.length) {
    event.preventDefault()
    choose(event.clipboardData.files)
  }
})

watch(source, async (url, _, onCleanup) => {
  if (!url) return
  let cancelled = false
  onCleanup(() => { cancelled = true })
  const img = new Image()
  img.src = url
  try {
    await img.decode()
    if (!cancelled) image.value = img
  } catch {
    if (!cancelled) error.value = '无法读取图片，请检查文件是否损坏'
  }
})

// 每次都从原图编码，拖动滑块时只保留最后一次请求。
watch([image, format, quality, maxEdge], ([img, type, q, edge], _, onCleanup) => {
  result.value = undefined
  if (!img) return
  error.value = ''
  let cancelled = false
  const timer = setTimeout(async () => {
    try {
      const encoded = await compress(img, type, q, edge)
      if (!cancelled) result.value = encoded
    } catch (e) {
      if (!cancelled) error.value = e instanceof Error ? e.message : '图片压缩失败'
    }
  }, 180)
  onCleanup(() => {
    cancelled = true
    clearTimeout(timer)
  })
})
</script>

<template>
  <input ref="picker" hidden type="file" accept="image/jpeg,image/png,image/webp" @change="pick" />
  <div class="settings flex flex-wrap items-center gap-5">
    <div class="flex items-center gap-2">输出格式
      <NSelect v-model:value="format" :options="formats" style="width: 106px" aria-label="输出格式" />
    </div>
    <div v-if="format !== 'image/png'" class="flex items-center gap-3">
      质量 <NSlider v-model:value="quality" :min="1" :max="100" style="width: 135px" aria-label="输出质量" />
      <b>{{ quality }}%</b>
    </div>
    <label class="flex items-center gap-2">最长边
      <NInputNumber v-model:value="maxEdge" :min="1" :precision="0" clearable :show-button="false"
        placeholder="保持原尺寸" style="width: 146px">
        <template #suffix>px</template>
      </NInputNumber>
    </label>
    <NButton class="ml-auto" type="primary" tag="a" :href="result ? output : undefined"
      :download="filename" :disabled="!result || !output">
      <template #icon><Download /></template>下载图片
    </NButton>
  </div>
  <p class="hint">按比例缩小，不放大原图。动图仅导出静态帧。{{ format === 'image/jpeg' ? 'JPEG 会将透明区域填为白色。' : format === 'image/png' ? 'PNG 使用无损编码，可缩小尺寸以减小文件。' : '' }}</p>
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section>
      <div class="bar flex items-center gap-3">
        <strong>原图</strong>
        <span class="name" :title="file?.name">{{ file?.name }}</span>
        <button class="ml-auto" :disabled="!file && !error" @click="clear"><Trash2 />清空</button>
      </div>
      <button class="preview drop" :class="{ dragging }" aria-label="选择或替换图片"
        @click="picker?.click()" @dragover.prevent="dragging = true" @dragleave="dragging = false"
        @drop.prevent="choose($event.dataTransfer?.files)">
        <img v-if="image" :src="source" alt="原图" />
        <template v-else>
          <span class="badge"><ImagePlus /></span>
          <strong>点击选择图片，或拖到这里</strong>
          <span>也可以直接粘贴图片</span>
        </template>
      </button>
      <div class="details">
        <template v-if="image && file">{{ image.naturalWidth }} × {{ image.naturalHeight }} px · {{ size(file.size) }}</template>
        <template v-else>支持 JPEG、PNG 和 WebP</template>
      </div>
    </section>
    <section>
      <div class="bar flex items-center justify-between">
        <strong>压缩预览</strong>
        <b v-if="result && file" :class="result.blob.size < file.size ? 'success' : 'error'">{{ difference }}</b>
      </div>
      <div class="preview" role="status">
        <span v-if="error" class="error">{{ error }}</span>
        <img v-else-if="result && output" :src="output" alt="压缩结果" />
        <span v-else>{{ file ? '正在处理图片…' : '选择图片后自动压缩' }}</span>
      </div>
      <div class="details">
        <template v-if="result">{{ result.width }} × {{ result.height }} px · {{ size(result.blob.size) }}</template>
        <template v-if="result && file && result.blob.size > file.size"> · 建议保留原图或降低质量、尺寸</template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.settings b { min-width: 42px; color: var(--accent) }
.hint { margin: 14px 0; font-size: 13px }
.name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted) }
.bar strong, .bar button { flex-shrink: 0 }
.preview {
  width: calc(100% - 32px);
  height: clamp(230px, 100dvh - 465px, 600px);
  margin: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--muted);
  border-radius: 10px;
  text-align: center;
}
.preview img { width: 100%; height: 100%; object-fit: contain }
.drop { border: 1px dashed var(--line); background: var(--subtle) }
.drop > * { pointer-events: none }
.drop:hover, .dragging { border-color: var(--accent); background: var(--tint) }
.drop svg { width: 28px; height: 28px }
.drop strong { font-size: 16px; color: var(--text) }
.details { min-height: 44px; padding: 12px 18px; background: var(--subtle); color: var(--muted); font-size: 13px; border-top: 1px solid var(--line) }
@media (max-width: 767px) {
  .settings { gap: 12px }
  .preview { height: 220px }
}
</style>
