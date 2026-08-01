// New API 中转站签到核心逻辑
// 流程：登录拿 cookie+用户ID → 带鉴权请求 /api/user/checkin

function normHost(raw) {
  let h = (raw || '').trim()
  if (!h) return ''
  h = h.replace(/\/+$/, '')        // 去掉末尾斜杠
  if (!/^https?:\/\//i.test(h)) h = 'https://' + h  // 补协议
  return h
}

async function jfetch(url, opts = {}) {
  const res = await fetch(url, opts)
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch (e) { json = null }
  return { status: res.status, json, text, headers: res.headers, cookies: extractCookies(res) }
}

function extractCookies(res) {
  const setCookie = res.headers.get('set-cookie')
  if (setCookie) {
    const m = setCookie.match(/session=([^;]+)/)
    if (m) return m[1]
  }
  return ''
}

// 登录返回 { ok, userID, session, quota, message }
async function login(host, username, password) {
  const url = normHost(host) + '/api/user/login'
  try {
    const r = await jfetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (!r.json || !r.json.success) {
      return { ok: false, message: (r.json && (r.json.message || r.json.error)) || '登录失败' }
    }
    const data = r.json.data || {}
    return {
      ok: true,
      userID: data.id,
      displayName: data.display_name || data.username || username,
      session: r.cookies,
      quota: data.quota ?? null,
      total_quota: data.quota ?? null,
      message: '登录成功'
    }
  } catch (e) {
    return { ok: false, message: '网络错误: ' + (e.message || '无法连接') }
  }
}

// 单账号签到，返回完整结果
export async function checkinAccount(host, account) {
  const base = normHost(host)
  const loginRes = await login(base, account.username, account.password)
  if (!loginRes.ok) {
    return { ...loginRes, account: account.username, step: 'login' }
  }

  const headers = {
    'Content-Type': 'application/json'
  }
  if (loginRes.session) headers['Cookie'] = 'session=' + loginRes.session
  headers['New-Api-User'] = String(loginRes.userID)

  // 先试试 checkin
  let r = await jfetch(base + '/api/user/checkin', { method: 'POST', headers })
  let checkinOk = r.json && r.json.success
  let quotaAwarded = r.json && r.json.data && r.json.data.quota_awarded
  let message = (r.json && r.json.message) || '签到接口异常'

  // 如果账号登录错（session没拿到），再尝试带token方式
  if (!loginRes.session) {
    return { ok: false, account: account.username, message: '未获取到登录凭证，可能是站不支持或账号密码有误', step: 'auth' }
  }

  return {
    ok: checkinOk,
    account: account.username,
    displayName: loginRes.displayName,
    message,
    quotaAwarded: quotaAwarded ?? null,
    step: 'checkin'
  }
}

// 一键签到多个账号（多站×多账号）
export async function checkinAll(sites) {
  const results = []
  for (const site of sites) {
    for (const acc of site.accounts || []) {
      const r = await checkinAccount(site.host, acc)
      results.push({ site: site.name || site.host, account: acc.username, ...r })
    }
  }
  return results
}
