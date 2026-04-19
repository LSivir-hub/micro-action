import { useState } from 'react'
import { getCheckins, clearAll, exportAll } from '../lib/storage.js'
import { DIMENSIONS } from '../data/commands.js'

// ========= 日期工具 =========
function localDateStr(ts) {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function relativeDate(dateStr) {
  const today = localDateStr(Date.now())
  const d = new Date(dateStr + 'T00:00:00')
  const t = new Date(today + 'T00:00:00')
  const diff = Math.round((t - d) / 86400000)
  if (diff === 0) return '今天'
  if (diff === 1) return '昨天'
  if (diff === 2) return '前天'
  return dateStr
}

function formatTime(ts) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 前一天的日期字符串
function prevDateStr(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() - 1)
  return localDateStr(d.getTime())
}

// ========= 统计计算 =========
// "打卡日" = 这一天里至少有一次 done 或 half
// "重新站起来日" = 一个打卡日，且前一天不是打卡日
function computeStats(checkins) {
  // 本周 = 最近7天（包含今天）
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(weekStart.getDate() - 6)
  const weekStartMs = weekStart.getTime()

  const weekCheckins = checkins.filter((c) => c.timestamp >= weekStartMs)
  const done = weekCheckins.filter((c) => c.result === 'done').length
  const half = weekCheckins.filter((c) => c.result === 'half').length
  const skip = weekCheckins.filter((c) => c.result === 'skip').length

  // 所有打卡日集合
  const activeDates = new Set()
  checkins.forEach((c) => {
    if (c.result === 'done' || c.result === 'half') {
      activeDates.add(localDateStr(c.timestamp))
    }
  })

  // 计算"重新站起来"日期列表
  const bouncebackDates = []
  activeDates.forEach((dateStr) => {
    if (!activeDates.has(prevDateStr(dateStr))) {
      bouncebackDates.push(dateStr)
    }
  })

  // 本周的重新站起来数
  const weekStartStr = localDateStr(weekStartMs)
  const weekBouncebacks = bouncebackDates.filter(
    (d) => d >= weekStartStr
  ).length

  return {
    done,
    half,
    skip,
    weekBouncebacks,
    totalBouncebacks: bouncebackDates.length,
  }
}

// 按日期分组，日期内按时间倒序
function groupByDate(checkins) {
  const map = new Map()
  checkins.forEach((c) => {
    const key = localDateStr(c.timestamp)
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(c)
  })
  // 日期倒序，组内按时间戳倒序
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => [
      date,
      [...items].sort((a, b) => b.timestamp - a.timestamp),
    ])
}

// ========= 小组件 =========
function Stat({ label, value }) {
  return (
    <div className="text-center">
      <div className="text-2xl font-semibold text-stone-800">{value}</div>
      <div className="text-xs text-stone-400 mt-1">{label}</div>
    </div>
  )
}

function CheckinRow({ c }) {
  const marker = {
    done: { dot: 'bg-emerald-500', text: 'text-stone-700', strike: '' },
    half: { dot: 'bg-amber-500', text: 'text-stone-700', strike: '' },
    skip: { dot: 'bg-stone-300', text: 'text-stone-400', strike: 'line-through' },
  }[c.result] || { dot: 'bg-stone-300', text: 'text-stone-400', strike: '' }

  return (
    <div className="flex items-start gap-3 bg-white rounded-2xl px-4 py-3 border border-stone-100">
      <div
        className={`w-2 h-2 ${marker.dot} rounded-full mt-2.5 shrink-0`}
      ></div>
      <div className="flex-1 min-w-0">
        <div className={`text-base ${marker.text} ${marker.strike}`}>
          {c.commandText}
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400 mt-1">
          <span>{DIMENSIONS[c.dimension] || '自定义'}</span>
          <span>·</span>
          <span>L{c.level}</span>
          <span>·</span>
          <span>{formatTime(c.timestamp)}</span>
        </div>
      </div>
    </div>
  )
}

// ========= 主组件 =========
export default function HistoryView() {
  const [checkins, setCheckins] = useState(() => getCheckins())

  function handleExport() {
    const data = exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `micro-action-backup-${localDateStr(Date.now())}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleClear() {
    if (confirm('确定清空所有打卡记录和状态？此操作不可恢复。')) {
      clearAll()
      setCheckins([])
    }
  }

  if (checkins.length === 0) {
    return (
      <div className="py-20 text-center text-stone-400 leading-loose">
        还没打过卡。
        <br />
        今天先这样，不用很厉害。
      </div>
    )
  }

  const stats = computeStats(checkins)
  const groups = groupByDate(checkins)

  return (
    <div className="space-y-8">
      {/* 统计卡 */}
      <div className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm">
        <div className="text-xs text-stone-400 mb-4">本周</div>
        <div className="grid grid-cols-3 gap-4 mb-5">
          <Stat label="做到" value={stats.done} />
          <Stat label="一半" value={stats.half} />
          <Stat label="跳过" value={stats.skip} />
        </div>
        <div className="pt-4 border-t border-stone-100 flex items-baseline gap-2">
          <span className="text-sm text-stone-500">重新站起来</span>
          <span className="text-2xl font-semibold text-amber-600">
            {stats.weekBouncebacks}
          </span>
          <span className="text-sm text-stone-500">
            天（累计 {stats.totalBouncebacks} 次）
          </span>
        </div>
      </div>

      {/* 时间线 */}
      <div className="space-y-6">
        {groups.map(([date, items]) => (
          <div key={date}>
            <div className="text-sm font-medium text-stone-500 mb-3">
              {relativeDate(date)}
              <span className="text-xs text-stone-300 ml-2">{date}</span>
            </div>
            <div className="space-y-2">
              {items.map((c) => (
                <CheckinRow key={c.id} c={c} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 调试入口 */}
      <div className="pt-8 pb-4 text-center space-x-6 text-xs text-stone-400">
        <button onClick={handleExport} className="underline">
          导出 JSON
        </button>
        <button onClick={handleClear} className="underline">
          清空所有数据
        </button>
      </div>
    </div>
  )
}
