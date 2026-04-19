import { useState, useEffect } from 'react'
import { pickCommand } from '../lib/matcher.js'
import {
  getTodayState,
  saveTodayState,
  addCheckin,
  pushRecent,
} from '../lib/storage.js'
import { DIMENSIONS } from '../data/commands.js'

// ========= 小型三选一按钮组 =========
function Segmented({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-3 rounded-xl text-sm transition ${
            value === opt.value
              ? 'bg-stone-800 text-white'
              : 'bg-white text-stone-600 border border-stone-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-sm text-stone-500 mb-2">{label}</div>
      {children}
    </div>
  )
}

// ========= 状态自评表单 =========
function AssessForm({ state, setState, onSubmit }) {
  const bodyOpts = [
    { value: 1, label: '瘫' },
    { value: 2, label: '一般' },
    { value: 3, label: '还行' },
  ]
  const emotionOpts = [
    { value: 1, label: '烦' },
    { value: 2, label: '平' },
    { value: 3, label: '不错' },
  ]
  const focusOpts = [
    { value: 1, label: '累' },
    { value: 2, label: '凑合' },
    { value: 3, label: '想干活' },
  ]
  const timeOpts = [
    { value: 10, label: '10分钟' },
    { value: 30, label: '30分钟' },
    { value: 60, label: '1小时' },
    { value: 120, label: '2小时+' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-medium text-stone-800 mb-1">今天感觉怎么样？</h2>
        <p className="text-sm text-stone-500">花30秒告诉我，我给你匹配一条能做到的。</p>
      </div>

      <div className="space-y-5">
        <Field label="体力">
          <Segmented
            options={bodyOpts}
            value={state.body}
            onChange={(v) => setState({ ...state, body: v })}
          />
        </Field>
        <Field label="情绪">
          <Segmented
            options={emotionOpts}
            value={state.emotion}
            onChange={(v) => setState({ ...state, emotion: v })}
          />
        </Field>
        <Field label="专注">
          <Segmented
            options={focusOpts}
            value={state.focus}
            onChange={(v) => setState({ ...state, focus: v })}
          />
        </Field>
        <Field label="可用时间">
          <Segmented
            options={timeOpts}
            value={state.timeMinutes}
            onChange={(v) => setState({ ...state, timeMinutes: v })}
          />
        </Field>
      </div>

      <button
        onClick={onSubmit}
        className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white text-lg rounded-2xl font-medium transition"
      >
        给我一条
      </button>
    </div>
  )
}

// ========= 任务卡 =========
function TaskCard({ cmd, onCheckin, onReassess }) {
  if (!cmd) return null
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-100 space-y-4">
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span className="px-2 py-0.5 bg-stone-100 rounded-full">
            {DIMENSIONS[cmd.dimension] || '自定义'}
          </span>
          <span>L{cmd.level}</span>
          <span>·</span>
          <span>{cmd.minutes}分钟</span>
        </div>
        <div className="text-2xl font-medium text-stone-800 leading-relaxed">
          {cmd.text}
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => onCheckin('done')}
          className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-medium transition"
        >
          做到了
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onCheckin('half')}
            className="py-3 bg-white border border-stone-200 rounded-2xl text-stone-700"
          >
            做了一半
          </button>
          <button
            onClick={() => onCheckin('skip')}
            className="py-3 bg-white border border-stone-200 rounded-2xl text-stone-500"
          >
            没做到
          </button>
        </div>
      </div>

      <button
        onClick={onReassess}
        className="block mx-auto text-sm text-stone-400 hover:text-stone-600"
      >
        重新自评
      </button>
    </div>
  )
}

// ========= 打卡后反馈 =========
function Feedback({ result, onNext, onReassess }) {
  const messages = {
    done: { title: '做到了，记一笔。', sub: '今天的你也值得。' },
    half: { title: '一半也算数。', sub: '不是非要完美。' },
    skip: { title: '没关系。', sub: '是不想，还是没力气？两种都行。' },
  }
  const msg = messages[result] || messages.skip

  return (
    <div className="space-y-8">
      <div className="text-center py-12">
        <div className="text-2xl font-medium text-stone-800 mb-2">
          {msg.title}
        </div>
        <div className="text-stone-500">{msg.sub}</div>
      </div>

      <div className="space-y-3">
        <button
          onClick={onNext}
          className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-medium transition"
        >
          再来一条
        </button>
        <button
          onClick={onReassess}
          className="w-full py-3 bg-white border border-stone-200 rounded-2xl text-stone-700"
        >
          重新自评
        </button>
      </div>
    </div>
  )
}

// ========= 今日页主组件（状态机） =========
// phase: 'assess' 自评中 | 'task' 看卡中 | 'feedback' 打卡后
export default function TodayView() {
  const [phase, setPhase] = useState(() =>
    getTodayState() ? 'task' : 'assess'
  )
  const [state, setState] = useState(
    () =>
      getTodayState() || { body: 2, emotion: 2, focus: 2, timeMinutes: 30 }
  )
  const [cmd, setCmd] = useState(null)
  const [lastResult, setLastResult] = useState(null)

  // 进入 task 阶段但还没抽卡时，抽一张
  useEffect(() => {
    if (phase === 'task' && !cmd) {
      const { command } = pickCommand(state)
      setCmd(command)
      pushRecent(command.id)
    }
  }, [phase, cmd, state])

  function submitAssess() {
    saveTodayState(state)
    setCmd(null)
    setPhase('task')
  }

  function checkin(result) {
    addCheckin({
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()) + Math.random(),
      commandId: cmd.id,
      commandText: cmd.text,
      dimension: cmd.dimension,
      level: cmd.level,
      result,
      note: '',
      timestamp: Date.now(),
      stateSnapshot: state,
    })
    setLastResult(result)
    setPhase('feedback')
  }

  function next() {
    setCmd(null)
    setLastResult(null)
    setPhase('task')
  }

  function reassess() {
    setCmd(null)
    setLastResult(null)
    setPhase('assess')
  }

  return (
    <div>
      {phase === 'assess' && (
        <AssessForm state={state} setState={setState} onSubmit={submitAssess} />
      )}
      {phase === 'task' && (
        <TaskCard cmd={cmd} onCheckin={checkin} onReassess={reassess} />
      )}
      {phase === 'feedback' && (
        <Feedback
          result={lastResult}
          onNext={next}
          onReassess={reassess}
        />
      )}
    </div>
  )
}
