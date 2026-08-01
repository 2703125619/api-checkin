<template>
  <div class="sites">
    <van-nav-bar title="中转站管理" left-text="返回" left-arrow @click-left="$router.push('/')" />
    <div class="body">
      <van-empty v-if="sites.length === 0" description="还没有中转站">
        <van-button round type="primary" size="small" @click="$router.push('/sites/new')">添加第一个中转站</van-button>
      </van-empty>

      <div v-for="site in sites" :key="site.id" class="site-card" @click="$router.push('/sites/' + site.id)">
        <div class="site-icon"><van-icon name="cluster-o" size="22" color="#1989fa" /></div>
        <div class="site-info">
          <div class="site-name">{{ site.name || site.host }}</div>
          <div class="site-host">{{ site.host }}</div>
          <div class="site-accs">{{ (site.accounts || []).length }} 个账号</div>
        </div>
        <van-icon name="arrow" color="#c8c9cc" />
      </div>

      <van-button
        icon="plus" type="primary" block round
        class="add-btn"
        @click="$router.push('/sites/new')"
      >添加中转站</van-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { loadSites } from '../store'

const sites = ref(loadSites())
</script>

<style scoped>
.body { padding: 16px; }
.site-card {
  display: flex; align-items: center; gap: 12px;
  background: #fff; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.site-icon { width: 44px; height: 44px; background: #e8f3ff; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
.site-info { flex: 1; min-width: 0; }
.site-name { font-size: 15px; font-weight: 600; }
.site-host { font-size: 12px; color: #969799; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.site-accs { font-size: 12px; color: #1989fa; margin-top: 4px; }
.add-btn { margin-top: 20px; }
</style>
