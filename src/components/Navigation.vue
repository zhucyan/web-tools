<script setup lang="ts">
import { ref, watch } from 'vue'
import { useMediaQuery, useStorage } from '@vueuse/core'
import { NDrawer } from 'naive-ui'
import { CodeXml, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from '@lucide/vue'
import ToolNav from './ToolNav.vue'
import { useThemeStore } from '../stores/theme'

const theme = useThemeStore()
const narrow = useMediaQuery('(max-width: 1023px)')
const collapsed = useStorage('web-tools-sidebar-collapsed', false)
const open = ref(false)
watch(narrow, () => { open.value = false })
</script>

<template>
  <header v-if="narrow" class="mobile-bar">
    <button aria-label="打开导航" :aria-expanded="open" @click="open = true"><Menu :size="21" /></button>
    <RouterLink to="/" class="brand"><span class="logo"><CodeXml :size="21" /></span>WebTools</RouterLink>
    <button class="mode" :aria-label="theme.dark ? '切换亮色' : '切换暗色'" @click="theme.toggle()">
      <Sun v-if="theme.dark" :size="19" /><Moon v-else :size="19" />
    </button>
    <NDrawer v-model:show="open" placement="left" width="min(290px, 88vw)">
      <div class="drawer">
        <div class="drawer-title">
          <strong>工具导航</strong>
          <button aria-label="关闭导航" @click="open = false"><X :size="20" /></button>
        </div>
        <ToolNav @select="open = false" />
      </div>
    </NDrawer>
  </header>
  <aside v-else :class="{ collapsed }">
    <RouterLink to="/" class="brand" aria-label="WebTools 首页">
      <span class="logo"><CodeXml :size="23" /></span><span v-if="!collapsed">WebTools</span>
    </RouterLink>
    <ToolNav :compact="collapsed" />
    <div class="actions">
      <button class="mode" :title="theme.dark ? '切换亮色' : '切换暗色'" @click="theme.toggle()">
        <Sun v-if="theme.dark" :size="18" /><Moon v-else :size="18" />
        <span v-if="!collapsed">{{ theme.dark ? '切换亮色' : '切换暗色' }}</span>
      </button>
      <button :title="collapsed ? '展开导航' : '收起导航'" :aria-expanded="!collapsed" @click="collapsed = !collapsed">
        <PanelLeftOpen v-if="collapsed" :size="19" /><PanelLeftClose v-else :size="19" />
      </button>
    </div>
  </aside>
</template>

<style scoped>
aside, .drawer { display: flex; flex-direction: column; background: var(--surface); color: var(--text) }
aside { position: sticky; top: 0; height: 100dvh; width: 256px; flex: none; border-right: 1px solid var(--line) }
aside.collapsed { width: 72px }
.drawer { height: 100% }
.brand { display: flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 750; letter-spacing: -.7px }
aside .brand { min-height: 76px; padding: 0 23px }
.logo { display: grid; place-items: center; background: #345ee9; width: 34px; height: 34px; border-radius: 10px; color: white }
.actions, .mobile-bar, .drawer-title { display: flex; align-items: center; justify-content: space-between; padding: 12px 15px }
.actions { border-top: 1px solid var(--line) }
button { display: flex; align-items: center; justify-content: center; gap: 10px; min-width: 38px; min-height: 38px; padding: 0 9px; border-radius: 8px }
button:hover { background: var(--bg) }
.collapsed .brand { padding: 0; justify-content: center }
.collapsed .actions { flex-direction: column; gap: 6px }
.mobile-bar { background: var(--surface); border-bottom: 1px solid var(--line) }
.mobile-bar .brand { font-size: 18px }
.mobile-bar .logo { width: 30px; height: 30px }
.drawer-title { padding-left: 24px; font-size: 16px }
</style>
