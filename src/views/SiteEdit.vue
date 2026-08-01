<template>
  <div class="edit">
    <van-nav-bar :title="isNew ? '添加中转站' : '编辑中转站'" left-text="返回" left-arrow @click-left="$router.back()">
      <template #right v-if="!isNew">
        <van-icon name="delete-o" color="#ee0a24" size="20" @click="confirmDel" />
      </template>
    </van-nav-bar>

    <div class="body">
      <!-- 站点信息 -->
      <div class="card">
        <div class="card-title">站点信息</div>
        <van-field v-model="form.name" label="站点名称" placeholder="例如：Gemi 中转" />
        <van-field v-model="form.host" label="站点地址" placeholder="例如：api.gemai.cc 或 https://xxx.com" required>
          <template #button><span class="hint">只需填地址，不用 /sign-in</span></template>
        </van-field>
      </div>

      <!-- 账号列表 -->
      <div class="card">
        <div class="card-title">账号（{{ form.accounts.length }} 个）</div>
        <div class="empty-accounts" v-if="form.accounts.length === 0">还没有账号，点下方添加</div>
        <div v-for="(acc, i) in form.accounts" :key="i" class="acc-item">
          <div class="acc-body">
            <div class="acc-line"><span class="acc-label">账号</span>
              <input class="acc-input" v-model="acc.username" :placeholder="'第' + (i+1) + '个账号'" />
            </div>
            <div class="acc-line"><span class="acc-label">密码</span>
              <input class="acc-input" v-model="acc.password" type="password" placeholder="登录密码" />
            </div>
          </div>
          <van-icon name="delete-o" color="#ee0a24" size="18" class="acc-del" @click="removeAcc(i)" />
        </div>
        <van-button icon="plus" plain type="primary" block size="small" class="add-acc-btn" @click="addAcc">添加账号</van-button>
      </div>

      <!-- 底部按钮 -->
      <van-button type="primary" block round class="save-btn" @click="save">保存</van-button>
      <div class="privacy-tip">密码仅加密保存在本机浏览器中，不会上传。</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loadSites, saveSites, uid, encryptPwd, decryptPwd } from '../store'
import { showConfirmDialog, showToast } from 'vant'

const route = useRoute()
const router = useRouter()
const id = route.params.id

const isNew = computed(() => id === 'new' || !id)
const existing = ref(loadSites().find(s => s.id === id) || null)

const form = ref({
  name: existing.value?.name || '',
  host: existing.value?.host || '',
  accounts: existing.value?.accounts?.map(a => ({
    username: a.username,
    password: decryptPwd(a.password)
  })) || []
})

function addAcc() { form.value.accounts.push({ username: '', password: '' }) }
function removeAcc(i) { form.value.accounts.splice(i, 1) }

function save() {
  const host = form.value.host.trim().replace(/\/+$/, '')
  if (!host) { showToast('请填写站点地址'); return }
  // 去掉协议判断是否为有效host
  const accounts = form.value.accounts
    .filter(a => a.username && a.password)
    .map(a => ({ username: a.username.trim(), password: encryptPwd(a.password) }))
  if (!form.value.name) form.value.name = host

  const sites = loadSites()
  if (isNew.value) {
    const site = { id: uid(), name: form.value.name, host, accounts }
    // 防重复：同名host覆盖
    const idx = sites.findIndex(s => s.host.replace(/\/+$/,'').replace(/^https?:\/\//i,'') === host.replace(/^https?:\/\//i,''))
    if (idx >= 0) sites[idx] = site
    else sites.push(site)
  } else {
    const idx = sites.findIndex(s => s.id === id)
    if (idx >= 0) sites[idx] = { ...sites[idx], name: form.value.name, host, accounts }
  }
  saveSites(sites)
  showToast('已保存')
  router.push('/sites')
}

function confirmDel() {
  showConfirmDialog({ title: '删除该中转站？', message: '将删除此站点及全部账号，不可恢复。' })
    .then(() => {
      const sites = loadSites().filter(s => s.id !== id)
      saveSites(sites)
      showToast('已删除')
      router.push('/sites')
    })
    .catch(() => {})
}
</script>

<style scoped>
.body { padding: 16px; }
.card { background: #fff; border-radius: 12px; padding: 6px 8px 14px; margin-bottom: 14px; }
.card-title { font-size: 14px; font-weight: 600; color: #969799; padding: 12px 12px 4px; }
.hint { font-size: 11px; color: #969799; white-space: nowrap; }
.empty-accounts { text-align: center; color: #c8c9cc; font-size: 13px; padding: 12px 0; }
.acc-item { background: #f7f8fa; border-radius: 10px; padding: 10px 12px; margin: 0 8px 10px; display: flex; align-items: center; gap: 10px; }
.acc-body { flex: 1; min-width: 0; }
.acc-line { display: flex; align-items: center; border-bottom: 1px dashed #ebedf0; padding: 6px 0; }
.acc-line:last-child { border-bottom: none; }
.acc-label { width: 48px; font-size: 13px; color: #969799; }
.acc-input { flex: 1; border: none; outline: none; background: transparent; font-size: 14px; min-width: 0; }
.acc-del { padding: 4px; }
.add-acc-btn { width: calc(100% - 16px); margin: 4px 8px; }
.save-btn { margin-top: 8px; }
.privacy-tip { text-align: center; color: #c8c9cc; font-size: 11px; margin-top: 10px; }
</style>
