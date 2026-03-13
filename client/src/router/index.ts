import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GraphPage from '../views/GraphPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/graph', name: 'graph', component: GraphPage },
    { path: '/:userId', name: 'user', component: GraphPage },
  ],
})

export default router

