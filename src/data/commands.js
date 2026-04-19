// 7个维度的中文标签
export const DIMENSIONS = {
  body: '身体',
  job: '求职',
  skill: '技能',
  social: '社交',
  emotion: '情绪',
  environment: '环境',
  money: '经济',
}

// 难度说明
export const LEVELS = {
  1: '仅身体在场',
  2: '微互动',
  3: '轻输出',
  4: '小完成',
  5: '带挑战',
}

// 初始32条指令
// 字段：
//   id         - 唯一标识
//   text       - 指令文案
//   dimension  - 维度（对应 DIMENSIONS 的 key）
//   level      - 难度 1-5
//   minutes    - 预估耗时（分钟）
//   tags       - 辅助标签，例如 '需出门' '需他人'
export const BUILTIN_COMMANDS = [
  // 身体维护
  { id: 'body-001', text: '喝一杯水', dimension: 'body', level: 1, minutes: 2, tags: [] },
  { id: 'body-002', text: '拉开窗帘看看外面', dimension: 'body', level: 1, minutes: 1, tags: [] },
  { id: 'body-003', text: '站起来伸个大懒腰', dimension: 'body', level: 1, minutes: 1, tags: [] },
  { id: 'body-004', text: '洗脸刷牙', dimension: 'body', level: 2, minutes: 5, tags: [] },
  { id: 'body-005', text: '给自己做一顿简餐', dimension: 'body', level: 3, minutes: 20, tags: [] },
  { id: 'body-006', text: '下楼走10分钟', dimension: 'body', level: 4, minutes: 15, tags: ['需出门'] },

  // 求职推进
  { id: 'job-001', text: '打开招聘网站看5分钟', dimension: 'job', level: 2, minutes: 5, tags: [] },
  { id: 'job-002', text: '收藏1个感兴趣的岗位', dimension: 'job', level: 3, minutes: 10, tags: [] },
  { id: 'job-003', text: '改简历里的一句话', dimension: 'job', level: 3, minutes: 10, tags: [] },
  { id: 'job-004', text: '投1个岗位', dimension: 'job', level: 4, minutes: 20, tags: [] },
  { id: 'job-005', text: '练习回答1道面试题', dimension: 'job', level: 5, minutes: 30, tags: [] },

  // 技能保温
  { id: 'skill-001', text: '打开代码编辑器看一眼', dimension: 'skill', level: 2, minutes: 2, tags: [] },
  { id: 'skill-002', text: '读3页书', dimension: 'skill', level: 3, minutes: 15, tags: [] },
  { id: 'skill-003', text: '看1个技术视频', dimension: 'skill', level: 3, minutes: 15, tags: [] },
  { id: 'skill-004', text: '写10行代码', dimension: 'skill', level: 4, minutes: 30, tags: [] },
  { id: 'skill-005', text: '完成1个小功能', dimension: 'skill', level: 5, minutes: 60, tags: [] },

  // 社交不断线
  { id: 'social-001', text: '打开微信看一眼', dimension: 'social', level: 1, minutes: 1, tags: [] },
  { id: 'social-002', text: '回1条未读消息', dimension: 'social', level: 2, minutes: 5, tags: [] },
  { id: 'social-003', text: '给1个前同事发"最近怎么样"', dimension: 'social', level: 3, minutes: 5, tags: ['需他人'] },
  { id: 'social-004', text: '约1个朋友周末喝咖啡', dimension: 'social', level: 4, minutes: 10, tags: ['需他人'] },

  // 情绪自救
  { id: 'emotion-001', text: '听1首喜欢的歌', dimension: 'emotion', level: 1, minutes: 3, tags: [] },
  { id: 'emotion-002', text: '深呼吸10次', dimension: 'emotion', level: 1, minutes: 2, tags: [] },
  { id: 'emotion-003', text: '写3句日记', dimension: 'emotion', level: 2, minutes: 5, tags: [] },
  { id: 'emotion-004', text: '晒10分钟太阳', dimension: 'emotion', level: 2, minutes: 10, tags: [] },
  { id: 'emotion-005', text: '看1集轻松的剧', dimension: 'emotion', level: 3, minutes: 30, tags: [] },

  // 环境整理
  { id: 'env-001', text: '扔掉桌上1样垃圾', dimension: 'environment', level: 1, minutes: 1, tags: [] },
  { id: 'env-002', text: '整理桌面一角', dimension: 'environment', level: 2, minutes: 10, tags: [] },
  { id: 'env-003', text: '洗1件衣服', dimension: 'environment', level: 3, minutes: 15, tags: [] },
  { id: 'env-004', text: '收拾房间15分钟', dimension: 'environment', level: 4, minutes: 15, tags: [] },

  // 经济感知
  { id: 'money-001', text: '打开记账App看一眼', dimension: 'money', level: 1, minutes: 1, tags: [] },
  { id: 'money-002', text: '记今天的1笔账', dimension: 'money', level: 2, minutes: 3, tags: [] },
  { id: 'money-003', text: '看1次账户余额', dimension: 'money', level: 3, minutes: 5, tags: [] },
]

// 兜底指令：所有条件都筛空时强推这一条，保证永远有事可做
export const FALLBACK_COMMAND = {
  id: 'fallback-001',
  text: '躺着深呼吸10次',
  dimension: 'emotion',
  level: 1,
  minutes: 2,
  tags: ['兜底'],
}
