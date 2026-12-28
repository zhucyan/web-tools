<script setup lang="ts">
import { ref, watchPostEffect } from 'vue'
import { useRoute } from 'vue-router'
import { House } from '@lucide/vue'
import { toolRoutes } from '../router/tools'

defineProps<{ compact?: boolean }>()
defineEmits<{ select: [] }>()
const route = useRoute()
const list = ref<HTMLElement>()

watchPostEffect(() => {
  if (route.path && list.value) {
    list.value.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }
})
</script>

<template>
  <nav ref="list" aria-label="工具导航" :class="{ compact }">
    <RouterLink to="/" aria-label="首页" title="首页" @click="$emit('select')">
      <House :size="18" /><span v-if="!compact">首页</span>
    </RouterLink>
    <div class="divider">
      <template v-if="!compact">全部工具</template>
    </div>
    <RouterLink v-for="tool in toolRoutes" :key="tool.name" :to="tool.path"
      :title="tool.meta.title" :aria-label="tool.meta.title" @click="$emit('select')">
      <component :is="tool.meta.icon" :size="18" />
      <span v-if="!compact">{{ tool.meta.title }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
nav { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; padding: 8px 12px 16px }
a {
  display: flex; align-items: center; gap: 11px;
  min-height: 42px; padding: 9px 12px; margin: 3px 0;
  border-radius: 9px; color: var(--muted); font-weight: 500;
}
a :deep(svg) { flex: none }
a:hover { background: var(--bg); color: var(--text) }
a.router-link-exact-active { color: var(--accent); background: var(--tint); font-weight: 650 }
.divider {
  display: flex; align-items: center; justify-content: space-between;
  margin: 14px 12px 6px; padding-top: 14px; border-top: 1px solid var(--line);
  color: var(--muted); font-size: 12px;
}
.divider span { background: var(--bg); padding: 1px 7px; border-radius: 6px }
.compact a { justify-content: center; padding-inline: 0 }
.compact .divider { padding-top: 6px }
</style>
