<script setup lang="ts">
import { toolRoutes } from './router/tools'
</script>

<template>
  <div class="intro">
    <h1>在线前端工具箱</h1>
    <p>常用的前端开发工具，所有数据仅在浏览器本地处理，无需担心隐私问题。</p>
  </div>
  <div class="catalog" aria-label="全部工具">
    <RouterLink v-for="tool in toolRoutes" :key="tool.name" :to="tool.path" class="tool-card">
      <h2>{{ tool.meta.title }}</h2>
      <p>{{ tool.meta.description }}</p>
    </RouterLink>
  </div>
</template>

<style scoped>
.intro {
  text-align: center;
  padding: clamp(36px, 5vw, 72px) 0 clamp(38px, 6vw, 84px);
}
.intro h1 { font-size: clamp(26px, 3vw, 34px) }
.intro p { margin-top: 20px; font-size: 16px; line-height: 1.8 }
.catalog {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  padding-bottom: 48px;
}
.tool-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  min-height: 148px;
  padding: 26px;
  overflow-wrap: anywhere;
  transition: border-color .18s, box-shadow .18s;
}
.tool-card h2 { margin: 0 0 12px; font-size: 19px }
.tool-card p { line-height: 1.8; font-size: 15px }
.tool-card:hover, .tool-card:focus-visible {
  border-color: var(--accent);
  box-shadow: 0 5px 18px #1429560d;
  color: var(--accent);
}
@container (min-width: 901px) {
  .catalog:has(> :nth-child(2):last-child) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 900px;
    margin: auto;
  }
}
@container (max-width: 900px) {
  .catalog { grid-template-columns: repeat(2, minmax(0, 1fr)) }
}
@container (max-width: 600px) {
  .catalog { grid-template-columns: 1fr; gap: 14px }
  .tool-card { min-height: 0; padding: 20px }
  .intro p { font-size: 14px }
}
</style>
