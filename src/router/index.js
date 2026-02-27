import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', component: () => import('../views/LoginView.vue'), meta: { guest: true } },
    { path: '/dashboard', component: () => import('../views/DashboardView.vue'), meta: { auth: true } },
    { path: '/users', component: () => import('../views/UsersView.vue'), meta: { auth: true } },
    { path: '/roles', component: () => import('../views/RolesView.vue'), meta: { auth: true } },
    { path: '/permissions', component: () => import('../views/PermissionsView.vue'), meta: { auth: true } },
    { path: '/alerts', component: () => import('../views/AlertsView.vue'), meta: { auth: true } },
    { path: '/activities', component: () => import('../views/ActivitiesView.vue'), meta: { auth: true } },
  ]
})

// Route guards
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.auth && !token) return next('/login')
  if (to.meta.guest && token) return next('/dashboard')
  next()
})

export default router
