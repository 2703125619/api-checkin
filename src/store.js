// 本地存储：站点+账号，密码简单加密(非强加密，隐私提示)
const KEY = 'api_checkin_sites_v1'

function encode(str) {
  if (!str) return ''
  try { return btoa(unescape(encodeURIComponent(str))) } catch (e) { return str }
}
function decode(str) {
  if (!str) return ''
  try { return decodeURIComponent(escape(atob(str))) } catch (e) { return str }
}

export function loadSites() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) { return [] }
}

export function saveSites(sites) {
  localStorage.setItem(KEY, JSON.stringify(sites))
}

export function clearSites() {
  localStorage.removeItem(KEY)
}

export function encryptPwd(p) { return encode(p) }
export function decryptPwd(p) { return decode(p) }

// 站点 + 账号 增删改查
export function addSite(site) {
  const sites = loadSites()
  sites.push(site)
  saveSites(sites)
  return sites
}

export function updateSite(id, patch) {
  const sites = loadSites()
  const i = sites.findIndex(s => s.id === id)
  if (i >= 0) { sites[i] = { ...sites[i], ...patch }; saveSites(sites) }
  return sites
}

export function removeSite(id) {
  let sites = loadSites()
  sites = sites.filter(s => s.id !== id)
  saveSites(sites)
  return sites
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}
