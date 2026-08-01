<template>
  <div class="home">
    <!-- 顶部 -->
    <div class="hero">
      <van-icon name="fire-o" size="28" color="#fff" />
      <div class="hero-title">API 中转站 · 自动签到</div>
      <div class="hero-sub">{{ statsText }}</div>
    </div>

    <!-- 一键签到按钮 -->
    <div class="checkin-wrap">
      <van-button
        type="primary" size="large" round block
        class="big-checkin"
        :loading="running"
        loading-text="正在签到..."
        :disabled="sites.length === 0"
        @click="runAll"
      >
        <template #default>
          <van-icon name="checked" style="margin-right:8px" />
          {{ sites.length === 0 ? '请先添加中转站' : (running ? '签到中' : '一键全部签到') }}
        </template>
      </van-button>
      <div class="checkin-sub" v-if="sites.length>0 && !running">{{ sites.length }} 站 / {{ totalAccounts }} 账号</div>
    </div>

    <!-- 概览统计 -->
    <div class="stat-grid" v-if="sites.length">
      <div class="stat"><div class="num success">{{ done }}</div><div class="label">已签到</div></div>
      <div class="stat"><div class="num warn">{{ signed }}</div><div class="label">今日已签</div></div>
      <div class="stat"><div class="num fail">{{ failed }}</div><div class="label">失败</div></div>
    </div>

    <!-- 空状态 -->
    <van-empty v-if="sites.length === 0" description="还没有中转站，先去添加吧">
      <van-button round type="primary" size="small" @click="$router.push('/sites')">添加中转站</van-button>
    </van-empty>

    <!-- 今日签到结果列表 -->
    <div class="card" v-if="results.length">
      <div class="card-title">今日签到结果</div>
      <div class="result-list">
        <div v-for="(r, i) in results" :key="i" class="result-item" :class="r.ok ? 'ok' : (r.message && String(r.message).includes('今日已签') ? 'signed' : 'fail')">
          <van-icon :name="r.ok ? 'checked' : (isSignedMsg(r) ? 'info-o' : 'cross')" :color="r.ok ? '#07c160' : (isSignedMsg(r) ? '#ff976a' : '#ee0a24')" size="20" />
          <div class="res-main">
            <div class="res-site">{{ r.site }} <span class="res-acc">{{ r.account }}</span></div>
            <div class="res-msg">{{ r.message }}</div>
          </div>
          <div class="res-quota" v-if="r.quotaAwarded">{{ fmtQuota(r.quotaAwarded) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { loadSites } from '../store'
import { checkinAll } from '../checkin'
import { showToast } from 'vant'

const sites = ref(loadSites())
const running = ref(false)
const results = ref([])

const totalAccounts = computed(() => sites.value.reduce((a, s) => a + (s.accounts || []).length, 0))
const done = computed(() => results.value.filter(r => r.ok).length)
const signed = computed(() => results.value.filter(r => isSignedMsg(r)).length)
const failed = computed(() => results.value.filter(r => !r.ok && !isSignedMsg(r)).length)
const statsText = computed(() => sites.value.length ? `${sites.value.length} 个中转站 · ${totalAccounts.value} 个账号` : '添加中转站后一键签到')

function isSignedMsg(r) { return r.message && String(r.message).includes('今日已签') }

function fmtQuota(n) {
  if (n == null) return ''
  const m = n / 1000000
  return m >= 1000 ? (m/1000).toFixed(1) + 'M' : m.toFixed(1) + 'M'
}

async function runAll() {
  running.value = true
  results.value = []
  showToast({ message: '开始签到', type: 'success' })
  try {
    const res = await checkinAll(sites.value)
    results.value = res
    const okCount = res.filter(r => r.ok).length
    showToast({
      message: okCount ? `签到完成，成功 ${okCount} 个` : '本次没有签到成功',
      type: okCount ? 'success' : 'fail'
    })
  } catch (e) {
    showToast({ message: '执行出错: ' + (e.message || ''), type: 'fail' })
  } finally {
    running.value = false
  }
}

// 供模板用
function isSignedMsgIn(r) { return r.message && String(r.message).includes('今日已签') }
</script>

<style scoped>
.home { padding-bottom: 16px; }
.hero {
  background: linear-gradient(135deg, #1989fa, #5ac8fa);
  padding: 40px 20px 60px;
  color: #fff;
}
.hero-title { font-size: 22px; font-weight: 700; margin-top: 8px; }
.hero-sub { font-size: 13px; opacity: .9; margin-top: 6px; }
.checkin-wrap { margin: -30px 16px 0; position: relative; }
.big-checkin { height: 52px; font-size: 17px; box-shadow: 0 6px 16px rgba(25,137,250,.3); }
.checkin-sub { text-align: center; color: #969799; font-size: 12px; margin-top: 8px; }
.stat-grid { display: flex; margin: 16px; background: #fff; border-radius: 12px; padding: 14px 0; }
.stat { flex: 1; text-align: center; }
.stat .num { font-size: 24px; font-weight: 700; }
.stat .label { font-size: 12px; color: #969799; margin-top: 4px; }
.stat .success { color: #07c160; }
.stat .warn { color: #ff976a; }
.stat .fail { color: #ee0a24; }
.card { margin: 16px; background: #fff; border-radius: 12px; padding: 14px; }
.card-title { font-weight: 600; font-size: 15px; margin-bottom: 10px; }
.result-list { display: flex; flex-direction: column; gap: 10px; }
.result-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; background: #f7f8fa; }
.result-item.ok { background: #e8faf0; }
.result-item.fail { background: #fef0f0; }
.res-main { flex: 1; min-width: 0; }
.res-site { font-size: 14px; font-weight: 500; }
.res-acc { font-size: 11px; color: #969799; margin-left: 4px; }
.res-msg { font-size: 12px; color: #666; margin-top: 2px; }
.res-quota { font-size: 14px; font-weight: 700; color: #07c160; }
</style>
