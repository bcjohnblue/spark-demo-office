import { createRouter, createWebHistory } from 'vue-router';
import Butterfly from '../components/Butterfly.vue';
import Office from '../components/Office.vue';
import SplatRevealEffects from '../components/SplatRevealEffects.vue';

const routes = [
  {
    path: '/',
    redirect: '/butterfly'
  },
  {
    path: '/butterfly',
    name: 'Butterfly',
    component: Butterfly
  },
  {
    path: '/reveal-effects',
    name: 'SplatRevealEffects',
    component: SplatRevealEffects
  },
  {
    path: '/office',
    name: 'Office',
    component: Office
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
