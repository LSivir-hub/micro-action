// 智谱 AI (GLM) 调用：批量生成微动作指令
// 前端直连 https://open.bigmodel.cn/api/paas/v4/chat/completions
// API Key 存在 localStorage，自用场景

import { getAiConfig } from './storage.js'

const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
const VALID_DIMENSIONS = [
  'body',
  'job',
  'skill',
  'social',
  'emotion',
  'environment',
  'money',
]

function buildPrompt(count) {
  return `你是一个为"低能量、轻度抑郁状态下"的用户设计微动作的助手。

请生成 ${count} 条"微动作指令"加入指令池。

【颗粒度原则 - 重要】
1. 情境化：每条指令要有具体"钩子"，不写抽象口号。
   错误示例：读3页书 / 整理房间 / 投一个岗位
   正确示例：翻到昨晚折角的那页读到下一个小标题 / 把床头柜上那个摆了三天的杯子拿回厨房 / 打开上次存了没投的那个职位，把简历里对应技能那段再改一句
2. 具体到量词：几句话 / 几分钟 / 几个 / 几次——禁止"适当""一些""随便""稍微"。
3. 可以用连锁/对比型：引用用户"过去的自己"（上次简历改过的那句、上次面试没答好的那题、昨天发给朋友但没回复的那条消息）。
4. 避免鸡汤和正能量口号，用日常平静的语气。
5. 每条一行，不要步骤拆解，不要小标题。

【分布要求】
- 等级覆盖 L1-L5，尽量均匀：
  - L1 仅身体在场（1-3 分钟，躺着坐着能做）
  - L2 微互动（3-10 分钟）
  - L3 轻输出（10-20 分钟）
  - L4 小完成（20-40 分钟）
  - L5 带挑战（40-90 分钟）
- 7 个维度也尽量覆盖：
  body 身体 / job 求职 / skill 技能 / social 社交 / emotion 情绪 / environment 环境 / money 经济

【输出格式】
只输出 JSON，不要解释、不要 markdown 代码块：
{
  "commands": [
    {"text": "...", "dimension": "job", "level": 3, "minutes": 15}
  ]
}

生成 ${count} 条，质量大于数量，不要凑数。`
}

function validateCommand(raw) {
  if (!raw || typeof raw !== 'object') return null
  const { text, dimension, level, minutes } = raw
  if (typeof text !== 'string' || text.trim().length < 2) return null
  if (!VALID_DIMENSIONS.includes(dimension)) return null
  const lv = Number(level)
  if (!Number.isInteger(lv) || lv < 1 || lv > 5) return null
  const mn = Number(minutes)
  if (!Number.isFinite(mn) || mn <= 0 || mn > 240) return null
  return {
    text: text.trim(),
    dimension,
    level: lv,
    minutes: Math.round(mn),
  }
}

function parseResponse(content) {
  let text = String(content || '').trim()
  // 兜底剥一下 markdown 代码块
  if (text.startsWith('```')) {
    text = text
      .replace(/^```(json)?/i, '')
      .replace(/```$/, '')
      .trim()
  }
  let obj
  try {
    obj = JSON.parse(text)
  } catch {
    throw new Error('AI 返回格式无法解析为 JSON')
  }
  const arr = Array.isArray(obj) ? obj : obj.commands
  if (!Array.isArray(arr)) throw new Error('AI 返回缺少 commands 数组')

  const accepted = []
  let rejected = 0
  for (const raw of arr) {
    const valid = validateCommand(raw)
    if (valid) accepted.push(valid)
    else rejected++
  }
  return { accepted, rejected }
}

export async function generateCommands(count = 20) {
  const { apiKey, model } = getAiConfig()
  if (!apiKey) throw new Error('请先填写 API Key')

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'glm-4-flash',
      messages: [{ role: 'user', content: buildPrompt(count) }],
      temperature: 0.8,
      response_format: { type: 'json_object' },
    }),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(
      `API 错误 ${res.status}${errText ? '：' + errText.slice(0, 200) : ''}`
    )
  }

  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new Error('AI 返回内容为空')

  return parseResponse(content)
}
