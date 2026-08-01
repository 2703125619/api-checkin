<template>
  <div class="history">
    <van-nav-bar title="签到记录" left-text="返回" left-arrow @click-left="$router.push('/')" />
    <div class="body">
      <van-empty v-if="!browserSupport" description="当前环境不支持读取历史，已签结果会即时显示在首页" />
      <div v-for="(h, i) in history" :key="i" class="h-card">
        <div class="h-time">{{ h.time }}</div>
        <div class="h-result">
          <van-icon :name="h.ok ? 'checked' : 'cross'" :color="h.ok ? '#07c160' : '#ee0a24'" size="16" />
          <span>{{ h.site }}</span>
          <span class="h-acc">{{ h.account }}</span>
        </div>
        <div class="h-msg">{{ h.message }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const browserSupport = ref(false)
const history = ref([])
</script>

<style scoped>
.body { padding: 16px; }
.h-card { background: #fff; border-radius: 10px; padding: 12px 14px; margin-bottom: 10px; }
.h-time { font-size: 12px; color: #969799; }
.h-result { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 14px; font-weight: 500; }
.h-acc { color: #969799; font-size: 12px; }
.h-msg { font-size: 12px; color: #666; margin-top: 4px; }
</style>
