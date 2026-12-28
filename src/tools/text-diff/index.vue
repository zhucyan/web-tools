<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NButton, NCheckbox, NPagination } from 'naive-ui'
import { ArrowLeftRight, FlaskConical, Trash2 } from '@lucide/vue'
import { compare, highlight } from './compare'

const sample = ['项目：WebTools\n版本：1.0\n功能：文本编辑\n本地处理', '项目：WebTools\n版本：2.0\n功能：文本对比\n本地处理\n支持深色主题']
const original = ref(sample[0]!)
const revised = ref(sample[1]!)
const changesOnly = ref(false)
const page = ref(1)
const limit = 100
const result = computed(() => compare(original.value, revised.value))
const rows = computed(() => {
  const all = result.value?.rows ?? []
  return changesOnly.value ? all.filter(row => row.changed) : all
})
watch(rows, () => { page.value = 1 })
const visible = computed(() => {
  const data = result.value
  if (!data) return []
  return rows.value.slice((page.value - 1) * limit, page.value * limit)
    .map(row => ({ changed: row.changed, cells: highlight(row, data.left, data.right) }))
})

function setTexts(a: string, b: string) {
  original.value = a
  revised.value = b
}
</script>

<template>
  <div class="toolbar flex flex-wrap items-center gap-2">
    <NButton @click="setTexts(revised, original)">
      <template #icon><ArrowLeftRight :size="16" /></template>交换文本
    </NButton>
    <NButton @click="setTexts(sample[0]!, sample[1]!)">
      <template #icon><FlaskConical :size="16" /></template>示例
    </NButton>
    <NButton @click="setTexts('', '')">
      <template #icon><Trash2 :size="16" /></template>清空
    </NButton>
  </div>
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section>
      <div class="bar flex items-center"><strong>原始文本</strong></div>
      <textarea v-model="original" aria-label="原始文本" placeholder="粘贴原始内容" spellcheck="false" />
    </section>
    <section>
      <div class="bar flex items-center"><strong>新文本</strong></div>
      <textarea v-model="revised" aria-label="新文本" placeholder="粘贴修改后的内容" spellcheck="false" />
    </section>
  </div>
  <div class="editors mt-4 max-h-[600px] overflow-auto">
    <section>
      <div class="bar summary flex items-center flex-wrap gap-3">
        <strong>对比结果</strong>
        <span v-if="result" class="flex gap-3" aria-live="polite">
          <span class="error">− {{ result.removed }} 行</span>
          <span class="success">+ {{ result.added }} 行</span>
        </span>
        <NCheckbox v-model:checked="changesOnly" class="ml-auto">只看差异</NCheckbox>
      </div>
      <p v-if="!result" class="notice error">差异过多，请分段对比。</p>
      <p v-else-if="!original && !revised" class="notice">输入文本后自动对比</p>
      <p v-else-if="!result.added && !result.removed" class="notice success">两段文本完全一致</p>
      <template v-else>
        <div class="pair labels"><span>原始文本</span><span>新文本</span></div>
        <div v-for="(row, index) in visible" :key="index" class="pair">
          <div v-for="(cell, side) in row.cells" :key="side" class="cell"
            :class="{ changed: row.changed, blank: cell.index === null }">
            <template v-if="cell.index !== null">
              <span class="number">{{ cell.index + 1 }} {{ row.changed ? (side ? '+' : '−') : '' }}</span>
              <code v-if="cell.parts"><span v-for="(part, i) in cell.parts" :key="i" :class="{ marked: part.added || part.removed }">{{ part.value }}</span></code>
              <code v-else>{{ cell.text }}</code>
            </template>
          </div>
        </div>
        <NPagination v-if="rows.length > limit" v-model:page="page" simple
          :page-count="Math.ceil(rows.length / limit)" class="justify-center p-3" />
      </template>
    </section>
  </div>
</template>

<style scoped>
.editors textarea { height: 170px; padding: 12px 18px; resize: vertical }
.summary { height: auto; min-height: 52px; padding-block: 10px }
.notice { text-align: center; padding: 28px 10px }
.pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)) }
.pair > :last-child { border-left: 1px solid var(--line) }
.labels span { padding: 8px 16px; color: var(--muted); border-bottom: 1px solid var(--line) }
.cell { display: flex; padding: 4px 8px; gap: 10px; font: 14px/1.65 Consolas, monospace }
.number { min-width: 4ch; text-align: right; user-select: none; color: var(--muted); white-space: pre }
code { white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 4; font: inherit }
.changed { --tone: var(--danger); background: color-mix(in srgb, var(--tone) 10%, transparent) }
.changed:last-child { --tone: var(--ok) }
.changed .number { color: var(--tone) }
.marked { background: color-mix(in srgb, var(--tone) 28%, transparent); border-radius: 3px }
.blank { background: var(--subtle) }
@media (max-width: 600px) {
  .cell { gap: 5px; padding: 4px; font-size: 12px }
  .editors textarea { height: 124px }
}
</style>
