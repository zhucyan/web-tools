<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useClipboard, useEventListener } from '@vueuse/core'
import { NButton, useMessage } from 'naive-ui'
import { Copy, Download, ImagePlus, Trash2 } from '@lucide/vue'

const picker = ref<HTMLInputElement>()
const image = ref<{ url: string; name: string; size: number; width: number; height: number }>()
const dragging = ref(false)
const busy = ref(false)
const error = ref('')
const raw = ref(false)
const message = useMessage()
const { copy } = useClipboard({ legacy: true })
const output = computed(() => {
  const url = image.value?.url ?? ''
  return raw.value ? url.slice(url.indexOf(',') + 1) : url
})
// 避免让浏览器为几百万个连续字符排版。复制和下载始终使用完整结果。
const previewLength = 8192
let active: FileReader | undefined

function clear() {
  const previous = active
  active = undefined
  previous?.abort()
  busy.value = false
  image.value = undefined
  error.value = ''
}
onBeforeUnmount(clear)

function convert(files: FileList | null | undefined) {
  debugger
  dragging.value = false
  if (!files?.length) return
  clear()
  const file = files[0]!
  if (files.length > 1 || !file.type.startsWith('image/')) {
    error.value = '请一次选择一张图片'
    return
  }

  const reader = new FileReader()
  active = reader
  busy.value = true
  function fail() {
    if (active !== reader) return
    clear()
    error.value = '无法读取图片，请检查文件是否损坏或浏览器是否支持该格式'
  }
  reader.onerror = fail
  reader.onload = async () => {
    const url = reader.result
    if (typeof url !== 'string') return fail()
    const img = new Image()
    img.src = url
    try {
      await img.decode()
      if (active !== reader) return
      image.value = {
        url, name: file.name, size: file.size,
        width: img.naturalWidth, height: img.naturalHeight,
      }
      busy.value = false
      active = undefined
    } catch {
      fail()
    }
  }
  reader.readAsDataURL(file)
}

function choose() {
  if (!picker.value) return
  convert(picker.value.files)
  picker.value.value = ''
}

useEventListener(window, 'paste', event => {
  if (event.clipboardData?.files.length) {
    event.preventDefault()
    convert(event.clipboardData.files)
  }
})

async function copyAll() {
  try {
    await copy(output.value)
    message.success('已复制完整结果')
  } catch {
    message.error('无法访问剪贴板，请下载文本文件')
  }
}

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([output.value], { type: 'text/plain' }))
  link.download = (image.value?.name ?? 'image') + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
</script>

<template>
  <input ref="picker" type="file" accept="image/*" hidden @change="choose" />
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section class="flex flex-col">
      <div class="bar flex items-center justify-between">
        <strong>本地图片</strong>
        <button :disabled="!image && !busy && !error" @click="clear"><Trash2 />清空</button>
      </div>
      <button class="drop" :class="{ dragging }" aria-label="选择本地图片"
        @click="picker?.click()" @dragover.prevent="dragging = true"
        @dragleave="dragging = false" @drop.prevent="convert($event.dataTransfer?.files)">
        <template v-if="image">
          <img :src="image.url" :alt="image.name" />
          <span class="filename">{{ image.name }}</span>
          <span>点击或拖入新图片替换</span>
        </template>
        <template v-else>
          <span class="badge"><ImagePlus /></span>
          <strong>{{ busy ? '正在读取图片…' : '点击选择图片，或拖到这里' }}</strong>
          <span>也可以直接粘贴剪贴板中的图片</span>
        </template>
      </button>
      <div class="info" :class="{ error }" role="status">
        <template v-if="image">{{ image.width }} × {{ image.height }} px · {{ image.size.toLocaleString() }} 字节</template>
        <template v-else>{{ error || '支持 PNG、JPEG、GIF、WebP、SVG 等格式' }}</template>
      </div>
    </section>
    <section class="flex flex-col">
      <div class="bar flex items-center gap-4">
        <button v-for="(label, i) in ['Data URL', '纯 Base64']" :key="label"
          :aria-pressed="raw === Boolean(i)" @click="raw = Boolean(i)">{{ label }}</button>
      </div>
      <textarea readonly aria-label="转换结果" spellcheck="false" :value="output.slice(0, previewLength)"
        :placeholder="raw ? '仅包含 Base64 编码，不带文件类型前缀' : '选择图片后，这里会显示可直接用于 img src 的 Data URL'" />
      <div class="info flex flex-wrap items-center gap-2">
        <span class="mr-auto">{{ output.length.toLocaleString() }} 字符{{ output.length > previewLength ? '（仅预览前 8192 字符）' : '' }}</span>
        <NButton size="small" :disabled="!output" @click="download">
          <template #icon><Download /></template>下载
        </NButton>
        <NButton size="small" type="primary" :disabled="!output" @click="copyAll">
          <template #icon><Copy /></template>复制全部
        </NButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.drop {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 220px;
  margin: 16px;
  padding: 16px;
  border: 1px dashed var(--line);
  border-radius: 10px;
  background: var(--subtle);
}
.drop > * { pointer-events: none }
.drop:hover, .dragging { border-color: var(--accent); background: var(--tint) }
.drop strong { font-size: 16px; color: var(--text) }
.drop svg { width: 28px; height: 28px }
.drop img { width: 100%; height: clamp(150px, 100dvh - 560px, 600px); object-fit: contain }
.filename { max-width: 100%; overflow-wrap: anywhere; color: var(--text) }
.bar button[aria-pressed="true"] { color: var(--accent); font-weight: 700; box-shadow: inset 0 -2px }
.bar button[aria-pressed] { height: 100%; font-size: 14px }
.info { padding: 11px 16px; min-height: 52px; background: var(--subtle); border-top: 1px solid var(--line); font-size: 13px }
.info:not(.error) { color: var(--muted) }
section .info { display: flex; align-items: center }
.editors textarea { flex: 1 0 auto; word-break: break-all }
</style>
