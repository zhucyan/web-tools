<script setup lang="ts">
import { computed, ref } from 'vue'
import { NInput, NSlider, useMessage } from 'naive-ui'
import { Copy, Pipette, RotateCcw } from '@lucide/vue'
import { useClipboard } from '@vueuse/core'

import { convert } from './convert'

const initial = '#345EE9'
const input = ref(initial)
const color = computed(() => convert(input.value))
const message = useMessage()
const { copy } = useClipboard({ legacy: true })
const swatches = ['#E53955', '#F97316', '#FACC15', '#16A34A', '#0D9488', '#0284C7', initial, '#8B5CF6', '#D946EF', '#171923']

function pick(event: Event) {
  const hex = (event.target as HTMLInputElement).value
  const alpha = color.value?.alpha ?? 1
  input.value = alpha === 1 ? hex : hex + Math.round(alpha * 255).toString(16).padStart(2, '0')
}

function changeAlpha(value: number) {
  if (!color.value) return
  input.value = color.value.rgbText(value / 100)
}

async function copyValue(label: string, value: string) {
  try {
    await copy(value)
    message.success('已复制 ' + label)
  } catch {
    message.error('无法访问剪贴板，请手动复制')
  }
}
</script>

<template>
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section>
      <div class="bar flex items-center justify-between">
        <strong>颜色预览</strong>
        <button @click="input = initial"><RotateCcw />重置</button>
      </div>
      <div class="controls">
        <div class="flex items-center gap-3">
          <NInput v-model:value="input" clearable placeholder="输入颜色值或 CSS 颜色名称"
            :status="input && !color ? 'error' : undefined" :input-props="{ 'aria-label': '颜色值' }" />
          <label class="picker" title="选择颜色">
            <Pipette />
            <input type="color" aria-label="选择颜色" :value="color?.hex ?? initial" @input="pick" />
          </label>
        </div>
        <div class="preview">
          <div v-if="color" :style="{ backgroundColor: color.values.RGB }"></div>
        </div>
        <div class="swatches">
          <button v-for="hex in swatches" :key="hex" :style="{ background: hex }"
            :aria-label="hex" :title="hex" @click="input = hex"></button>
        </div>
        <div class="flex items-center gap-3">
          <span>不透明度</span>
          <NSlider class="flex-1" :disabled="!color" :value="Math.round((color?.alpha ?? 1) * 100)"
            aria-label="不透明度" @update:value="changeAlpha" />
          <b>{{ color ? Math.round(color.alpha * 100) + '%' : '—' }}</b>
        </div>
        <p v-if="color?.clipped">颜色超出 sRGB 色域，预览和结果已限制在 sRGB 范围内。</p>
      </div>
    </section>
    <section>
      <div class="bar flex items-center"><strong>转换结果</strong></div>
      <div v-if="color">
        <div v-for="(value, label) in color.values" :key="label" class="output">
          <span>{{ label }}</span>
          <code>{{ value }}</code>
          <button :aria-label="'复制 ' + label" title="复制" @click="copyValue(label, value)"><Copy /></button>
        </div>
      </div>
      <p v-else class="p-5" role="status">{{ input ? '无法识别颜色，请检查格式，例如 #345EE9 或 rgb(52, 94, 233)' : '请输入或选择颜色' }}</p>
    </section>
  </div>
</template>

<style scoped>
.controls { display: grid; gap: 20px; padding: 20px }
.controls b { min-width: 42px; text-align: right }
.picker {
  position: relative; display: grid; place-items: center; flex: none;
  width: 36px; height: 34px; color: var(--accent); background: var(--tint);
  border-radius: 8px; overflow: hidden;
}
.picker:focus-within { outline: 2px solid var(--accent) }
.picker input { position: absolute; inset: 0; cursor: pointer; opacity: 0; width: 100%; height: 100% }
.preview {
  background: repeating-conic-gradient(#d1d5db 0 25%, #fff 0 50%) 0 0 / 20px 20px;
  height: 175px; border-radius: 10px; overflow: hidden;
}
.preview div { height: 100% }
.swatches { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px }
.swatches button { height: 26px; border-radius: 5px; border: 1px solid var(--line) }
.swatches button:hover { outline: 2px solid var(--accent); outline-offset: 1px }
.output { display: grid; grid-template-columns: 60px 1fr auto; align-items: center; gap: 10px; padding: 12px 18px; min-height: 62px }
.output + .output { border-top: 1px solid var(--line) }
.output span { color: var(--muted); font-size: 13px }
.output code { font: 14px/1.5 Consolas, monospace; overflow-wrap: anywhere; user-select: all }
.output button { display: flex; padding: 8px }
@media (max-width: 540px) {
  .controls { padding: 14px }
  .output { padding: 10px; gap: 5px; grid-template-columns: 50px 1fr auto }
}
</style>
