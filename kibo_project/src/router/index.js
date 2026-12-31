import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user.js'

import AuthView from '../views/AuthView.vue'
import FocusDashboard from '../views/FocusDashboard.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/auth',
      name: 'auth',
      component: AuthView,
      meta: { guestOnly: true }
    },
    {
      path: '/',
      name: 'home',
      component: FocusDashboard,
      meta: { requiresAuth: true }
    }
  ]
})

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.user) {
    return { name: 'auth' }
  }

  if (to.meta.guestOnly && userStore.user) {
    return { name: 'home' }
  }
})

export default router