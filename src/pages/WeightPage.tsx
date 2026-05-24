import { useState, useMemo } from 'react'
import { Plus, TrendingDown, TrendingUp, Minus, X } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts'
import { useWeight, useProfile } from '@/hooks/useStorage'
import { getTodayStr } from '@/lib/utils'
import type { WeightRecord } from '@/lib/types'

function AddWeightModal({ onAdd, onClose, latest }: {
  onAdd: (r: WeightRecord) => void
  onClose: () => void
  latest?: WeightRecord | null
}) {
  const [date, setDate] = useState(getTodayStr())
  const [weight, setWeight] = useState(latest?.weight?.toString() || '')
  const [bodyFat, setBodyFat] = useState(latest?.bodyFat?.toString() || '')
  const [notes, setNotes] = useState('')

  const handleAdd = () => {
    if (!weight) return
    onAdd({
      id: `weight_${Date.now()}`,
      date,
      weight: parseFloat(weight),
      bodyFat: bodyFat ? parseFloat(bodyFat) : undefined,
      notes: notes || undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'hsl(220 20% 5% / 0.85)' }}>
      <div className="w-full card-glass rounded-t-3xl p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-[hsl(210_20%_95%)]">记录体重</h3>
          <button onClick={onClose}><X size={20} className="text-[hsl(215_12%_55%)]" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">日期</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} max={getTodayStr()}
              className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] focus:outline-none"
              style={{ colorScheme: 'dark' }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">体重 (kg) *</label>
              <input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)}
                placeholder="70.0"
                className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">体脂率 (%)</label>
              <input type="number" step="0.1" value={bodyFat} onChange={e => setBodyFat(e.target.value)}
                placeholder="20.0"
                className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">备注</label>
            <input value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="如：空腹测量"
              className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none" />
          </div>
          <button onClick={() => { handleAdd(); onClose() }} disabled={!weight}
            className="w-full py-3 rounded-xl text-sm font-bold disabled:opacity-40 transition-all"
            style={{ background: 'hsl(270 70% 62%)', color: 'white' }}>
            保存记录
          </button>
        </div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    const w = payload.find(p => p.dataKey === 'weight')
    return (
      <div className="bg-[hsl(220_18%_12%)] border border-[hsl(220_14%_22%)] rounded-xl px-3 py-2 text-xs shadow-xl">
        <p className="text-[hsl(215_12%_55%)] mb-1">{label}</p>
        {w && <p className="font-bold" style={{ color: 'hsl(270 70% 62%)' }}>{w.value} kg</p>}
      </div>
    )
  }
  return null
}

export default function WeightPage() {
  const { records, addRecord, deleteRecord, getLatest, getLast30Days } = useWeight()
  const { profile } = useProfile()
  const [showAdd, setShowAdd] = useState(false)
  const [view, setView] = useState<'30d' | 'all'>('30d')

  const latest = useMemo(() => getLatest(), [getLatest])
  const last30 = useMemo(() => getLast30Days(), [getLast30Days])

  const chartData = useMemo(() => {
    const data = view === '30d' ? last30 : [...records].reverse()
    return data.map(r => ({
      date: r.date.slice(5),
      weight: r.weight,
      bodyFat: r.bodyFat,
    }))
  }, [view, last30, records])

  const weightGoal = profile.weightGoal
  const trend = useMemo(() => {
    if (records.length < 2) return null
    const diff = records[0].weight - records[Math.min(6, records.length - 1)].weight
    return { diff: Math.abs(diff).toFixed(1), up: diff > 0 }
  }, [records])

  const minW = chartData.length > 0 ? Math.min(...chartData.map(d => d.weight)) - 2 : 60
  const maxW = chartData.length > 0 ? Math.max(...chartData.map(d => d.weight)) + 2 : 80

  return (
    <div className="flex flex-col gap-5 pb-28 pt-2 px-4 animate-fade-in">
      {showAdd && (
        <AddWeightModal latest={latest} onAdd={addRecord} onClose={() => setShowAdd(false)} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[hsl(210_20%_95%)]">体重追踪</h1>
          {latest && (
            <p className="text-xs text-[hsl(215_12%_55%)] mt-0.5">最近记录：{latest.date}</p>
          )}
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold shadow-glow-purple"
          style={{ background: 'hsl(270 70% 62%)', color: 'white' }}>
          <Plus size={16} /> 记录
        </button>
      </div>

      {/* Current Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-glass rounded-2xl p-4 col-span-1 card-glow-purple flex flex-col justify-between">
          <p className="text-xs text-[hsl(215_12%_55%)]">当前体重</p>
          <p className="text-3xl font-bold mt-2" style={{ color: 'hsl(270 70% 62%)' }}>
            {latest?.weight.toFixed(1) ?? '--'}
          </p>
          <p className="text-xs text-[hsl(215_12%_55%)]">kg</p>
        </div>
        <div className="card-glass rounded-2xl p-4 col-span-1 flex flex-col justify-between">
          <p className="text-xs text-[hsl(215_12%_55%)]">体脂率</p>
          <p className="text-3xl font-bold mt-2 text-[hsl(210_20%_95%)]">
            {latest?.bodyFat?.toFixed(1) ?? '--'}
          </p>
          <p className="text-xs text-[hsl(215_12%_55%)]">%</p>
        </div>
        <div className="card-glass rounded-2xl p-4 col-span-1 flex flex-col justify-between">
          <p className="text-xs text-[hsl(215_12%_55%)]">近7日趋势</p>
          {trend ? (
            <>
              <div className="flex items-center gap-1 mt-2">
                {trend.up ? (
                  <TrendingUp size={20} style={{ color: 'hsl(0 72% 58%)' }} />
                ) : (
                  <TrendingDown size={20} style={{ color: 'hsl(142 76% 50%)' }} />
                )}
                <span className="text-2xl font-bold" style={{ color: trend.up ? 'hsl(0 72% 58%)' : 'hsl(142 76% 50%)' }}>
                  {trend.diff}
                </span>
              </div>
              <p className="text-xs text-[hsl(215_12%_55%)]">kg {trend.up ? '↑增加' : '↓减少'}</p>
            </>
          ) : (
            <>
              <Minus size={20} className="text-[hsl(215_12%_55%)] mt-2" />
              <p className="text-xs text-[hsl(215_12%_55%)]">数据不足</p>
            </>
          )}
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="card-glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">体重趋势</h2>
            <div className="flex gap-1">
              {(['30d', 'all'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
                  style={view === v ? { background: 'hsl(270 70% 62% / 0.2)', color: 'hsl(270 70% 62%)' } : { color: 'hsl(215 12% 55%)' }}>
                  {v === '30d' ? '30天' : '全部'}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(270 70% 62%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(270 70% 62%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'hsl(215 12% 55%)', fontSize: 10 }} axisLine={false} tickLine={false}
                interval="preserveStartEnd" />
              <YAxis domain={[minW, maxW]} tick={{ fill: 'hsl(215 12% 55%)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              {weightGoal && (
                <ReferenceLine y={weightGoal} stroke="hsl(142 76% 50%)" strokeDasharray="4 4" strokeWidth={1.5} />
              )}
              <Line type="monotone" dataKey="weight" stroke="hsl(270 70% 62%)" strokeWidth={2.5}
                dot={{ fill: 'hsl(270 70% 62%)', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'hsl(270 70% 62%)' }} />
            </LineChart>
          </ResponsiveContainer>
          {weightGoal && (
            <p className="text-xs text-[hsl(215_12%_55%)] mt-2 flex items-center gap-1">
              <span className="w-4 border-t border-dashed" style={{ borderColor: 'hsl(142 76% 50%)' }} />
              目标 {weightGoal} kg
            </p>
          )}
        </div>
      )}

      {chartData.length <= 1 && (
        <div className="card-glass rounded-2xl p-10 text-center">
          <p className="text-[hsl(215_12%_55%)] text-sm mb-1">记录更多数据后可查看趋势图</p>
          <p className="text-[hsl(215_12%_40%)] text-xs">至少需要 2 条记录</p>
        </div>
      )}

      {/* Records List */}
      <div>
        <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)] mb-3 px-1">历史记录</h2>
        {records.length === 0 ? (
          <div className="card-glass rounded-2xl p-8 text-center">
            <p className="text-[hsl(215_12%_55%)] text-sm">暂无体重记录</p>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((r, idx) => {
              const prev = records[idx + 1]
              const diff = prev ? r.weight - prev.weight : null
              return (
                <div key={r.id} className="card-glass rounded-xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[hsl(210_20%_95%)]">{r.date}</p>
                    <p className="text-xs text-[hsl(215_12%_55%)]">
                      {r.bodyFat !== undefined ? `体脂 ${r.bodyFat}%` : ''}
                      {r.notes ? ` · ${r.notes}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-base font-bold" style={{ color: 'hsl(270 70% 62%)' }}>
                        {r.weight.toFixed(1)} kg
                      </p>
                      {diff !== null && (
                        <p className="text-xs" style={{ color: diff > 0 ? 'hsl(0 72% 58%)' : diff < 0 ? 'hsl(142 76% 50%)' : 'hsl(215 12% 55%)' }}>
                          {diff > 0 ? '+' : ''}{diff.toFixed(1)}
                        </p>
                      )}
                    </div>
                    <button onClick={() => deleteRecord(r.id)}
                      className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)]">
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
