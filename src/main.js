import { createApp } from 'vue'
import App from './App.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

import Home from './views/Home.vue'
import Sites from './views/Sites.vue'
import SiteEdit from './views/SiteEdit.vue'
import History from './views/History.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/sites', component: Sites },
    { path: '/sites/:id', component: SiteEdit },
    { path: '/history', component: History }
  ]
})

createApp(App).use(router).mount('#app')
