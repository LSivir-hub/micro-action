// localStorage 封装
// 只负责读写，不做业务判断。所有 key 前缀 'ma:' 避免和别的页面冲突。

const KEYS = {
  state: (dateStr) => `ma:state:${dateStr}`,
  checkins: 'ma:checkins',
  customCommands: 'ma:customCommands',
  deletedBuiltinIds: 'ma:deletedBuiltinIds',
  recentPushed: 'ma:recentPushed',
  aiConfig: 'ma:aiConfig',
}

// 本地日期 YYYY-MM-DD（避免 UTC 时区跨日问题）
export function todayKey() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ========= 今日状态自评 =========
// state = { body: 1-3, emotion: 1-3, focus: 1-3, timeMinutes: number }

export function getTodayState() {
  return readJSON(KEYS.state(todayKey()), null)
}

export function saveTodayState(state) {
  writeJSON(KEYS.state(todayKey()), state)
}

// ========= 打卡记录 =========
// checkin = { id, commandId, commandText, dimension, level, result, note, timestamp, stateSnapshot }
// result = 'done' | 'half' | 'skip'

export function getCheckins() {
  return readJSON(KEYS.checkins, [])
}

export function addCheckin(checkin) {
  const list = getCheckins()
  list.push(checkin)
  writeJSON(KEYS.checkins, list)
}

// ========= 自定义指令 =========

export function getCustomCommands() {
  return readJSON(KEYS.customCommands, [])
}

export function addCustomCommand(cmd) {
  const list = getCustomCommands()
  list.push(cmd)
  writeJSON(KEYS.customCommands, list)
}

// 批量追加（AI 生成一批后使用）
export function addCustomCommands(cmds) {
  if (!Array.isArray(cmds) || cmds.length === 0) return
  const list = getCustomCommands()
  list.push(...cmds)
  writeJSON(KEYS.customCommands, list)
}

export function deleteCustomCommand(id) {
  const list = getCustomCommands().filter((c) => c.id !== id)
  writeJSON(KEYS.customCommands, list)
}

// ========= AI 配置 =========
// { apiKey: string, model: string }

export function getAiConfig() {
  return readJSON(KEYS.aiConfig, { apiKey: '', model: 'glm-4-flash' })
}

export function saveAiConfig(cfg) {
  writeJSON(KEYS.aiConfig, cfg)
}

// ========= 内置指令的"软删除"记录 =========
// 不真删内置指令，只记一个屏蔽列表，方便后续恢复

export function getDeletedBuiltinIds() {
  return readJSON(KEYS.deletedBuiltinIds, [])
}

export function toggleBuiltinDeleted(id) {
  const list = getDeletedBuiltinIds()
  const idx = list.indexOf(id)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(id)
  writeJSON(KEYS.deletedBuiltinIds, list)
}

// ========= 最近推过的指令ID（冷却队列） =========
// 保留最近3条，避免连续抽到同一条

const RECENT_LIMIT = 3

export function getRecentPushed() {
  return readJSON(KEYS.recentPushed, [])
}

export function pushRecent(id) {
  const list = getRecentPushed()
  list.push(id)
  while (list.length > RECENT_LIMIT) list.shift()
  writeJSON(KEYS.recentPushed, list)
}

// ========= 导出/清空（调试用） =========

export function exportAll() {
  const data = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('ma:')) {
      data[key] = localStorage.getItem(key)
    }
  }
  return data
}

export function clearAll() {
  const keys = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith('ma:')) keys.push(key)
  }
  keys.forEach((k) => localStorage.removeItem(k))
}
