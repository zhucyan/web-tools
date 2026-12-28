<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { NButton } from 'naive-ui'
import { AlignLeft, Minimize2, Replace } from '@lucide/vue'
import { useMediaQuery } from '@vueuse/core'
import { useThemeStore } from '../../stores/theme'
import { editor } from './monaco'

const theme = useThemeStore()
const wide = useMediaQuery('(min-width: 768px)')
const container = ref<HTMLDivElement>()
const message = ref('')
const failed = ref(false)
let instance: editor.IStandaloneCodeEditor | undefined

const example = {
  name: 'JSON 工具',
  version: '1.0',
  features: ['格式化', '压缩', '查找替换'],
}

onMounted(() => {
  instance = editor.create(container.value!, {
    value: JSON.stringify(example, null, 4),
    language: 'json',
    theme: theme.dark ? 'vs-dark' : 'vs',
    automaticLayout: true,
    formatOnPaste: false,
    detectIndentation: false,
    tabSize: 4,
    insertSpaces: true,
    fontSize: 14,
    lineHeight: 23,
    padding: { top: 14 },
    minimap: { enabled: wide.value },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
  })
  // 仅在粘贴内容覆盖整份文档时自动处理，保留局部编辑的上下文。
  instance.onDidPaste(({ range }) => {
    const model = instance?.getModel()
    if (model?.getFullModelRange().equalsRange(range)) transform(false)
  })
  instance.onDidChangeModelContent(() => {
    message.value = ''
    failed.value = false
  })
})

watch(() => theme.dark, dark => editor.setTheme(dark ? 'vs-dark' : 'vs'))
watch(wide, enabled => instance?.updateOptions({ minimap: { enabled } }))
onBeforeUnmount(() => instance?.dispose())

function transform(compact: boolean) {
  const model = instance?.getModel()
  if (!instance || !model) return
  try {
    const text = JSON.stringify(JSON.parse(model.getValue()), null, compact ? 0 : 4)
    // 将一次转换作为独立的撤销步骤，保留之前的输入记录。
    instance.pushUndoStop()
    instance.executeEdits('json-transform', [{ range: model.getFullModelRange(), text }])
    instance.pushUndoStop()
    instance.setPosition({ lineNumber: 1, column: 1 })
    instance.revealLine(1)
    instance.focus()
    failed.value = false
    message.value = compact ? '压缩成功' : '格式化成功'
  } catch (error) {
    failed.value = true
    message.value = error instanceof Error ? error.message : '无效的 JSON'
  }
}

function replace() {
  instance?.focus()
  instance?.trigger('toolbar', 'editor.action.startFindReplaceAction', null)
}
</script>

<template>
  <div class="toolbar flex items-center flex-wrap gap-2">
    <NButton type="primary" @click="transform(false)">
      <template #icon><AlignLeft :size="16" /></template>格式化
    </NButton>
    <NButton @click="transform(true)">
      <template #icon><Minimize2 :size="16" /></template>压缩
    </NButton>
    <NButton @click="replace">
      <template #icon><Replace :size="16" /></template>查找替换
    </NButton>
  </div>
  <div class="workspace">
    <div ref="container" class="code-area"></div>
    <div role="status" :class="{ error: failed, success: message && !failed }">
      {{ message || '准备就绪' }}
    </div>
  </div>
</template>

<style scoped>
.workspace {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--subtle);
  color: var(--muted);
}
.code-area { height: max(360px, 100dvh - 365px) }
[role="status"] {
  padding: 10px 16px;
  border-top: 1px solid var(--line);
  font-size: 13px;
  overflow-wrap: anywhere;
}
</style>
