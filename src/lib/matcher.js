// 匹配引擎：按状态+可用时间 从池子里抽一条指令
// V1 纯规则，没有任何模型调用

import { BUILTIN_COMMANDS, FALLBACK_COMMAND } from '../data/commands.js'
import {
  getCustomCommands,
  getDeletedBuiltinIds,
  getRecentPushed,
} from './storage.js'

// 状态总分 → 允许的最高难度
// 分数范围 3-9（体力+情绪+专注，各1-3）
export function scoreToMaxLevel(score) {
  if (score <= 4) return 1
  if (score === 5) return 2
  if (score <= 7) return 3
  if (score === 8) return 4
  return 5
}

// 合并内置+自定义，并剔除已软删除的内置
export function getAllCommands() {
  const deletedIds = new Set(getDeletedBuiltinIds())
  const builtin = BUILTIN_COMMANDS.filter((c) => !deletedIds.has(c.id))
  const custom = getCustomCommands()
  return [...builtin, ...custom]
}

// 核心：按状态+时间抽一条
// state = { body, emotion, focus, timeMinutes }
// 返回 { command, fallback: boolean, reason?: string }
export function pickCommand(state) {
  const { body, emotion, focus, timeMinutes } = state
  const score = body + emotion + focus
  const maxLevel = scoreToMaxLevel(score)

  const pool = getAllCommands()
  const recent = new Set(getRecentPushed())

  // 第1轮：严格筛选（难度+时间+冷却）
  let candidates = pool.filter(
    (c) =>
      c.level <= maxLevel &&
      c.minutes <= timeMinutes &&
      !recent.has(c.id)
  )

  // 第2轮：放宽冷却（池子太小时）
  if (candidates.length === 0) {
    candidates = pool.filter(
      (c) => c.level <= maxLevel && c.minutes <= timeMinutes
    )
  }

  // 第3轮：只保留 L1 + 时间
  if (candidates.length === 0) {
    candidates = pool.filter((c) => c.level === 1 && c.minutes <= timeMinutes)
  }

  // 第4轮：兜底
  if (candidates.length === 0) {
    return {
      command: FALLBACK_COMMAND,
      fallback: true,
      reason: '当前状态和时间下没有合适指令，给你一条最小动作兜底',
    }
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)]
  return { command: pick, fallback: false }
}
