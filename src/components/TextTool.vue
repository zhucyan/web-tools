<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { NButton, useMessage } from 'naive-ui'
import { useClipboard } from '@vueuse/core'
import { Copy, Trash2, FlaskConical, CircleCheck, CircleAlert } from '@lucide/vue'

const props = defineProps<{
  example: string
  placeholder: string
  actions: { label: string; icon: Component; run: (input: string) => string }[]
}>()
const input = ref(props.example)
const selected = ref(0)
const message = useMessage()
const { copy } = useClipboard({ legacy: true })
const result = computed(() => {
  if (!input.value) return { text: '', error: '' }
  try {
    return { text: props.actions[selected.value]!.run(input.value), error: '' }
  } catch (error) {
    return { text: '', error: error instanceof Error ? error.message : '无法处理输入内容' }
  }
})

async function copyResult() {
  try {
    await copy(result.value.text)
    message.success('已复制结果')
  } catch {
    message.error('复制失败，请手动选择文本复制')
  }
}
</script>

<template>
  <div class="toolbar flex items-center flex-wrap gap-2">
    <NButton v-for="(action, i) in actions" :key="action.label" :aria-pressed="selected === i"
      :type="selected === i ? 'primary' : 'default'" @click="selected = i">
      <template #icon><component :is="action.icon" :size="16" /></template>
      {{ action.label }}
    </NButton>
    <slot />
  </div>
  <div class="editors grid grid-cols-1 md:grid-cols-2 gap-4">
    <section>
      <div class="bar flex items-center gap-4">
        <strong class="mr-auto">输入</strong>
        <button @click="input = example; selected = 0"><FlaskConical />示例</button>
        <button @click="input = ''"><Trash2 />清空</button>
      </div>
      <textarea v-model="input" aria-label="输入" :placeholder="placeholder" spellcheck="false" />
      <div class="status">{{ input.length }} 字符</div>
    </section>
    <section>
      <div class="bar flex items-center">
        <strong class="mr-auto">输出</strong>
        <button :disabled="!result.text" @click="copyResult"><Copy />复制结果</button>
      </div>
      <textarea readonly aria-label="输出" :value="result.text || result.error" :class="{ error: result.error }"
        placeholder="处理结果将在这里显示" spellcheck="false" />
      <div class="status flex items-center gap-2" aria-live="polite">
        <span v-if="result.error" class="error"><CircleAlert />输入有误</span>
        <span v-else-if="input" class="success"><CircleCheck />处理成功</span>
        <span class="ml-auto">{{ result.text.length }} 字符</span>
      </div>
    </section>
  </div>
</template>
