<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { NConfigProvider, NMessageProvider, darkTheme, zhCN } from 'naive-ui'
import { ShieldCheck } from '@lucide/vue'
import Navigation from './components/Navigation.vue'
import { useThemeStore } from './stores/theme'

const theme = useThemeStore()
const route = useRoute()
const overrides = computed(() => ({
  common: {
    borderRadius: '8px',
    primaryColor: theme.dark ? '#92acff' : '#345ee9',
    primaryColorHover: theme.dark ? '#afc3ff' : '#4971f8',
    primaryColorPressed: theme.dark ? '#749aff' : '#264ac8',
  },
}))
</script>

<template>
  <NConfigProvider :theme="theme.dark ? darkTheme : null" :theme-overrides="overrides" :locale="zhCN">
    <NMessageProvider>
      <div class="layout">
        <Navigation />
        <main class="shell">
          <div v-if="route.meta.icon" class="heading flex items-center gap-4">
            <span class="badge"><component :is="route.meta.icon" :size="28" /></span>
            <div><h1>{{ route.meta.title }}</h1><p>{{ route.meta.description }}</p></div>
          </div>
          <RouterView />
          <footer v-if="route.meta.icon" class="flex items-center justify-center gap-2">
            <ShieldCheck :size="16" />数据仅在当前浏览器中处理
          </footer>
        </main>
      </div>
    </NMessageProvider>
  </NConfigProvider>
</template>
