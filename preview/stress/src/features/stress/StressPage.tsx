import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useStore } from '#/lib/useStore'
import { useAnchor } from './anchor'
import { Composer } from './Composer'
import { historyQuery, prepend } from './history'
import { History } from './MessageList'
import { rooms, titles, type Mode, type Room } from './model'
import { Star } from './Star'
import { tasks } from './tasks'
import './stress.css'

const labels = {
  idle: '就绪',
  running: '生成中',
  failed: '请求失败',
  interrupted: '连接中断',
  cancelled: '已停止',
  done: '已完成',
}

function RoomLink({ id, mode, active }: { id: Room; mode: Mode; active: boolean }) {
  const status = useStore(tasks[id], (t) => t.status)
  return (
    <Link
      data-testid={'room-' + id}
      to="/stress"
      search={{ room: id, mode }}
      resetScroll={false}
      className="lab-room"
      aria-current={active ? 'page' : undefined}
    >
      <span className="lab-initial">{id.toUpperCase()}</span>
      <span>
        {titles[id]}
        <small>{labels[status]}</small>
      </span>
      {status === 'running' && <span className="lab-running" />}
    </Link>
  )
}

function Meter({ room }: { room: Room }) {
  const task = useStore(tasks[room], (s) => s)
  return (
    <div className="lab-meter">
      <div className="flex items-center justify-between text-xs">
        <span role="status">{labels[task.status]}</span>
        <span className="font-mono tabular-nums">{task.seq} / 800</span>
      </div>
      <progress aria-label="已收到的片段" max={800} value={task.seq} />
      <Button
        size="sm"
        variant="outline"
        disabled={task.status !== 'running'}
        onClick={() => void fetch('/api/control?room=' + room + '&action=cut', { method: 'POST' })}
      >
        模拟断流
      </Button>
    </div>
  )
}

function Conversation({ room, mode }: { room: Room; mode: Mode }) {
  const { data: messages } = useSuspenseQuery(historyQuery(room))
  const [expanded, setExpanded] = useState(false)
  const { ref, following, jump } = useAnchor(room)
  return (
    <main className="lab-chat">
      <header className="lab-header">
        <div>
          <h1 className="text-base font-semibold">{titles[room]}</h1>
          <p className="text-xs text-muted-foreground">
            {messages.length.toLocaleString('en-US')} 条历史消息
          </p>
        </div>
        <Star room={room} />
      </header>
      <div className="lab-actions">
        <Button variant="ghost" size="sm" data-testid="older" onClick={() => void prepend(room)}>
          ↑ 加载 50 条
        </Button>
        <Button
          variant="ghost"
          size="sm"
          data-testid="expand"
          aria-pressed={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '收起' : '展开'}第 501 条配图
        </Button>
      </div>
      <div className="lab-timeline">
        <div
          data-testid="feed"
          aria-label="消息记录"
          role="region"
          tabIndex={0}
          className="lab-feed"
          ref={ref}
        >
          <div className="lab-column py-4">
            <History messages={messages} room={room} mode={mode} expanded={expanded} />
          </div>
        </div>
        {!following && (
          <div className="lab-jump">
            <Button variant="secondary" data-testid="jump" onClick={jump}>
              ↓ 回到最新
            </Button>
          </div>
        )}
      </div>
      <div className="lab-column">
        <Composer room={room} mode={mode} />
      </div>
    </main>
  )
}
export function StressPage() {
  const { room, mode } = useSearch({ from: '/stress' })
  return (
    <div lang="zh-CN" className="lab">
      <aside>
        <div className="lab-brand">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
            <rect width="26" height="26" rx="8" fill="currentColor" />
            <path
              d="M5 14h4l3-8 3 14 3-8h3"
              stroke="white"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <strong>交互实验室</strong>
        </div>
        <h2 className="text-xs text-muted-foreground">模拟会话</h2>
        <nav aria-label="模拟会话">
          {rooms.map((id) => (
            <RoomLink key={id} id={id} mode={mode} active={room === id} />
          ))}
        </nav>
        <div className="lab-config">
          <h2 className="text-xs text-muted-foreground">渲染策略</h2>
          <div className="lab-options">
            {(['base', 'live'] as const).map((m) => (
              <a
                key={m}
                href={'/stress?room=' + room + '&mode=' + m}
                aria-current={m === mode ? 'page' : undefined}
              >
                {m === 'base' ? '整列更新' : '逐帧分离'}
              </a>
            ))}
          </div>
          <p>切换策略会重置本轮会话。</p>
        </div>
        <Meter room={room} />
      </aside>
      <Conversation key={room} room={room} mode={mode} />
    </div>
  )
}
