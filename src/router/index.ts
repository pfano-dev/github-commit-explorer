import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory('/'),
  // Vue router
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/repos/:username',
      name: 'repos',
      component: () => import('../views/RepoView.vue'),
      props: true
    }
  ]
})

export default router

