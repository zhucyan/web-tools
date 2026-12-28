import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import type { Component } from 'vue'
import Home from '../Home.vue'
import { toolRoutes } from './tools'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
    description?: string
    icon?: Component
  }
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: Home, meta: { title: '在线前端工具箱' } },
  ...toolRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: (_, __, saved) => saved ?? { top: 0 },
})

router.afterEach(to => {
  document.title = `${to.meta.title} · WebTools`
})

export default router
