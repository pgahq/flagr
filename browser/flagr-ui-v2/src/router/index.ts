import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/FlagsPage.vue'),
  },
  {
    path: '/flags/:flagId',
    name: 'flag',
    component: () => import('@/pages/FlagDetailPage.vue'),
  },
  {
    path: '/debug',
    name: 'debug',
    component: () => import('@/pages/DebugPage.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/pages/SettingsPage.vue'),
  },
  {
    path: '/dev/components',
    name: 'dev-components',
    component: () => import('@/pages/DevComponentsPage.vue'),
  },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
});
