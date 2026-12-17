import { createRouter, createWebHistory } from 'vue-router'
import { getStoredToken } from '@/services/api'

import AuthLayout from '@/layouts/AuthLayout.vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'

import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import DashboardView from '@/views/DashboardView.vue'
import MahasiswaView from '@/views/MahasiswaView.vue'
import DosenView from '@/views/DosenView.vue'
import StafView from '@/views/StafView.vue'
import NotifikasiView from '@/views/NotifikasiView.vue'
import PengaturanView from '@/views/PengaturanView.vue'

const routes = [
  {
    path: '/',
    redirect: () => (getStoredToken() ? '/dashboard' : '/login'),
  },
  {
    path: '/',
    component: AuthLayout,
    meta: { guestOnly: true },
    children: [
      {
        path: 'login',
        name: 'login',
        component: LoginView,
        meta: { title: 'Masuk — SIM-Akademik' },
      },
      {
        path: 'register',
        name: 'register',
        component: RegisterView,
        meta: { title: 'Daftar — SIM-Akademik' },
      },
    ],
  },
  {
    path: '/',
    component: DashboardLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: DashboardView,
        meta: { title: 'Dashboard — SIM-Akademik' },
      },
      {
        path: 'mahasiswa',
        name: 'mahasiswa',
        component: MahasiswaView,
        meta: { title: 'Data Mahasiswa — SIM-Akademik' },
      },
      {
        path: 'dosen',
        name: 'dosen',
        component: DosenView,
        meta: { title: 'Data Dosen — SIM-Akademik' },
      },
      {
        path: 'staf',
        name: 'staf',
        component: StafView,
        meta: { title: 'Staf Administrasi — SIM-Akademik' },
      },
      {
        path: 'notifikasi',
        name: 'notifikasi',
        component: NotifikasiView,
        meta: { title: 'Notifikasi — SIM-Akademik' },
      },
      {
        path: 'pengaturan',
        name: 'pengaturan',
        component: PengaturanView,
        meta: { title: 'Pengaturan — SIM-Akademik' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: () => (getStoredToken() ? '/dashboard' : '/login'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const hasToken = Boolean(getStoredToken())

  if (to.meta.requiresAuth && !hasToken) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && hasToken) {
    return { name: 'dashboard' }
  }

  if (to.meta.title) {
    document.title = to.meta.title
  }

  return true
})

export default router

