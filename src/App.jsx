import { useState } from 'react'
import TodayView from './components/TodayView.jsx'
import HistoryView from './components/HistoryView.jsx'

function TabBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`py-4 text-sm transition ${
        active ? 'text-stone-800 font-medium' : 'text-stone-400'
      }`}
    >
      {children}
    </button>
  )
}

export default function App() {
  const [tab, setTab] = useState('today')

  return (
    <div className="min-h-screen">
      <div className="app-shell max-w-md mx-auto px-5 pb-24 min-h-screen sm:shadow-sm">
        <header className="py-6">
          <h1 className="text-xl font-semibold text-stone-800">micro-action</h1>
          <p className="text-sm text-stone-400">今天先这样，不用很厉害。</p>
        </header>

        <main>
          {tab === 'today' && <TodayView />}
          {tab === 'history' && <HistoryView />}
        </main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0">
        <div className="max-w-md mx-auto bg-white border-t border-stone-100">
          <div className="grid grid-cols-2">
            <TabBtn active={tab === 'today'} onClick={() => setTab('today')}>
              今日
            </TabBtn>
            <TabBtn active={tab === 'history'} onClick={() => setTab('history')}>
              历史
            </TabBtn>
          </div>
        </div>
      </nav>
    </div>
  )
}
