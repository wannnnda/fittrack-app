import { useMemo } from 'react'
import { Activity, Flame, Scale, TrendingUp, ChevronRight, Zap } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { useWorkouts, useDiet, useWeight, useProfile } from '@/hooks/useStorage'
import { getTodayStr, getDayOfWeekShort, formatWeight, formatDuration } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'

// Ring progress component
function RingProgress({ percent, size = 80, stroke = 8, color = 'hsl(142 76% 50%)' }: {
  percent: number; size?: number; stroke?: number; color?: string
}) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - Math.min(percent, 1))
  return (
    <svg width={size} height={size} className="ring-progress">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="hsl(220 14% 18%)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }} />
    </svg>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[hsl(220_18%_12%)] border border-[hsl(220_14%_22%)] rounded-xl px-3 py-2 text-xs shadow-xl">
        <p className="text-[hsl(215_12%_55%)] mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold" style={{ color: 'hsl(142 76% 50%)' }}>
            {p.value}{p.name === 'duration' ? '分钟' : p.name === 'calories' ? 'kcal' : ''}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { sessions, getWeeklyStats } = useWorkouts()
  const { getTotalCalories, getWeeklyCalories } = useDiet()
  const { getLatest } = useWeight()
  const { profile } = useProfile()

  const today = getTodayStr()
  const todaySessions = useMemo(() => sessions.filter(s => s.date === today), [sessions, today])
  const todayCalories = useMemo(() => getTotalCalories(today), [getTotalCalories, today])
  const latestWeight = useMemo(() => getLatest(), [getLatest])
  const weeklyStats = useMemo(() => getWeeklyStats(), [getWeeklyStats])
  const weeklyCalories = useMemo(() => getWeeklyCalories(), [getWeeklyCalories])

  const todayDuration = todaySessions.reduce((s, w) => s + w.durationMinutes, 0)
  const weekSessions = weeklyStats.filter(d => d.sessions > 0).length
  const calorieGoal = profile.calorieGoal || 2000
  const workoutGoal = profile.workoutGoal || 4

  const chartData = weeklyStats.map((d, i) => ({
    day: getDayOfWeekShort(new Date(d.date + 'T00:00:00')),
    duration: d.duration,
    calories: weeklyCalories[i]?.calories || 0,
    isToday: d.date === today,
  }))

  // Weekly summary stats
  const totalWeekDuration = weeklyStats.reduce((s, d) => s + d.duration, 0)
  const totalWeekSets = weeklyStats.reduce((s, d) => s + d.sets, 0)

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好'

  return (
    <div className="flex flex-col gap-5 pb-24 pt-2 px-4 animate-fade-in">
      {/* Hero Header */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg, hsl(220 18% 11%), hsl(220 16% 8%))' }}>
        <img src="/hero-banner.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
        <div className="relative z-10 px-5 py-6">
          <p className="text-[hsl(215_12%_55%)] text-sm mb-1">{greeting}，</p>
          <h1 className="text-2xl font-bold text-gradient mb-4">{profile.name} 💪</h1>
          <div className="flex gap-4">
            <div className="text-center">
              <RingProgress percent={todayDuration / 60} size={72} stroke={6} color="hsl(142 76% 50%)" />
              <p className="text-xs text-[hsl(215_12%_55%)] mt-1">今日训练</p>
              <p className="text-sm font-bold text-[hsl(210_20%_95%)]">{formatDuration(todayDuration)}</p>
            </div>
            <div className="text-center">
              <RingProgress percent={todayCalories / calorieGoal} size={72} stroke={6} color="hsl(30 95% 58%)" />
              <p className="text-xs text-[hsl(215_12%_55%)] mt-1">今日卡路里</p>
              <p className="text-sm font-bold text-[hsl(210_20%_95%)]">{todayCalories}kcal</p>
            </div>
            <div className="text-center">
              <RingProgress percent={weekSessions / workoutGoal} size={72} stroke={6} color="hsl(195 80% 50%)" />
              <p className="text-xs text-[hsl(215_12%_55%)] mt-1">本周训练</p>
              <p className="text-sm font-bold text-[hsl(210_20%_95%)]">{weekSessions}/{workoutGoal}次</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-glass rounded-2xl p-3 card-glow-green">
          <div className="flex items-center gap-1.5 mb-2">
            <Activity size={14} style={{ color: 'hsl(142 76% 50%)' }} />
            <span className="text-xs text-[hsl(215_12%_55%)]">本周时长</span>
          </div>
          <p className="text-xl font-bold text-[hsl(210_20%_95%)]">{totalWeekDuration}</p>
          <p className="text-xs text-[hsl(215_12%_55%)]">分钟</p>
        </div>
        <div className="card-glass rounded-2xl p-3 card-glow-cyan">
          <div className="flex items-center gap-1.5 mb-2">
            <Zap size={14} style={{ color: 'hsl(195 80% 50%)' }} />
            <span className="text-xs text-[hsl(215_12%_55%)]">本周组数</span>
          </div>
          <p className="text-xl font-bold text-[hsl(210_20%_95%)]">{totalWeekSets}</p>
          <p className="text-xs text-[hsl(215_12%_55%)]">组</p>
        </div>
        <div className="card-glass rounded-2xl p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Scale size={14} style={{ color: 'hsl(270 70% 62%)' }} />
            <span className="text-xs text-[hsl(215_12%_55%)]">体重</span>
          </div>
          <p className="text-xl font-bold text-[hsl(210_20%_95%)]">
            {latestWeight ? latestWeight.weight.toFixed(1) : '--'}
          </p>
          <p className="text-xs text-[hsl(215_12%_55%)]">kg</p>
        </div>
      </div>

      {/* Weekly Training Chart */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity size={16} style={{ color: 'hsl(142 76% 50%)' }} />
            <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">本周训练时长</h2>
          </div>
          <span className="text-xs text-[hsl(215_12%_55%)]">分钟</span>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={chartData} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: 'hsl(215 12% 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(215 12% 55%)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="duration" name="duration" radius={[4, 4, 0, 0]}
              fill="hsl(142 76% 50%)"
              opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly Calorie Chart */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Flame size={16} style={{ color: 'hsl(30 95% 58%)' }} />
            <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">本周摄入热量</h2>
          </div>
          <span className="text-xs text-[hsl(215_12%_55%)]">kcal</span>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={chartData} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="calorieGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(30 95% 58%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(30 95% 58%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: 'hsl(215 12% 55%)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'hsl(215 12% 55%)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="calories" name="calories"
              stroke="hsl(30 95% 58%)" strokeWidth={2}
              fill="url(#calorieGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Today's Activity */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} style={{ color: 'hsl(195 80% 50%)' }} />
            <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">今日记录</h2>
          </div>
          <button onClick={() => navigate('/workout')}
            className="flex items-center gap-1 text-xs text-[hsl(142_76%_50%)]">
            查看全部 <ChevronRight size={12} />
          </button>
        </div>
        {todaySessions.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-[hsl(215_12%_55%)] text-sm mb-3">今日暂无训练记录</p>
            <button onClick={() => navigate('/workout')}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[hsl(220_20%_6%)]"
              style={{ background: 'hsl(142 76% 50%)' }}>
              开始今日训练
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {todaySessions.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-[hsl(220_14%_18%)] last:border-0">
                <div>
                  <p className="text-sm font-medium text-[hsl(210_20%_95%)]">
                    {s.exercises.map(e => e.exerciseName).slice(0, 2).join('、')}
                    {s.exercises.length > 2 ? ` +${s.exercises.length - 2}` : ''}
                  </p>
                  <p className="text-xs text-[hsl(215_12%_55%)]">{s.startTime} · {formatDuration(s.durationMinutes)}</p>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[hsl(220_14%_16%)]">
                  <span className="text-xs font-semibold" style={{ color: 'hsl(142 76% 50%)' }}>
                    {s.exercises.reduce((sum, e) => sum + e.sets.filter(st => st.completed).length, 0)}组
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weight Trend Teaser */}
      {latestWeight && (
        <button onClick={() => navigate('/weight')}
          className="card-glass rounded-2xl p-4 text-left w-full hover:border-[hsl(270_70%_62%_/_0.4)] transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'hsl(270 70% 62% / 0.15)' }}>
                <Scale size={20} style={{ color: 'hsl(270 70% 62%)' }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[hsl(210_20%_95%)]">最新体重</p>
                <p className="text-xs text-[hsl(215_12%_55%)]">{latestWeight.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold" style={{ color: 'hsl(270 70% 62%)' }}>
                {formatWeight(latestWeight.weight)}
              </span>
              <ChevronRight size={16} style={{ color: 'hsl(215 12% 55%)' }} />
            </div>
          </div>
        </button>
      )}
    </div>
  )
}
