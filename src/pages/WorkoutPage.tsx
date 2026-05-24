import { useState, useMemo, useEffect, useRef } from 'react'
import { Plus, Play, Square, ChevronDown, ChevronUp, X, Check, Search, Clock, Dumbbell, Trash2, Timer, Target } from 'lucide-react'
import { useWorkouts, useActiveWorkout, useProfile } from '@/hooks/useStorage'
import { EXERCISE_LIBRARY, CATEGORY_LABELS, CATEGORY_COLORS, MOOD_LABELS, type ExerciseCategory, type WorkoutSet, type WorkoutExercise, type WorkoutSession } from '@/lib/types'
import { getTodayStr, formatDuration } from '@/lib/utils'

const CATEGORIES: ExerciseCategory[] = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'cardio']

function SetRow({ set, isCardio, onUpdate, onDelete }: {
  set: WorkoutSet
  isCardio: boolean
  onUpdate: (updates: Partial<WorkoutSet>) => void
  onDelete: () => void
}) {
  return (
    <div className={`flex items-center gap-2 py-2 px-3 rounded-xl transition-all ${set.completed ? 'bg-[hsl(142_76%_50%_/_0.1)]' : 'bg-[hsl(220_14%_16%)]'}`}>
      <button onClick={() => onUpdate({ completed: !set.completed })}
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
        style={{ background: set.completed ? 'hsl(142 76% 50%)' : 'hsl(220 14% 22%)' }}>
        {set.completed && <Check size={12} color="hsl(220 20% 6%)" strokeWidth={3} />}
      </button>
      <div className="flex gap-2 flex-1">
        {isCardio ? (
          <>
            <input
              type="number" placeholder="时长(分)" value={set.duration || ''}
              onChange={e => onUpdate({ duration: parseInt(e.target.value) || 0 })}
              className="w-0 flex-1 bg-transparent text-sm text-center text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none border-b border-[hsl(220_14%_22%)] pb-0.5"
            />
            <input
              type="number" placeholder="距离(km)" value={set.weight || ''}
              onChange={e => onUpdate({ weight: parseFloat(e.target.value) || undefined })}
              className="w-0 flex-1 bg-transparent text-sm text-center text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none border-b border-[hsl(220_14%_22%)] pb-0.5"
            />
          </>
        ) : (
          <>
            <input
              type="number" placeholder="重量kg" value={set.weight || ''}
              onChange={e => onUpdate({ weight: parseFloat(e.target.value) || undefined })}
              className="w-0 flex-1 bg-transparent text-sm text-center text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none border-b border-[hsl(220_14%_22%)] pb-0.5"
            />
            <span className="text-[hsl(215_12%_40%)] text-xs self-end pb-0.5">×</span>
            <input
              type="number" placeholder="次数" value={set.reps || ''}
              onChange={e => onUpdate({ reps: parseInt(e.target.value) || 0 })}
              className="w-0 flex-1 bg-transparent text-sm text-center text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none border-b border-[hsl(220_14%_22%)] pb-0.5"
            />
          </>
        )}
      </div>
      <button onClick={onDelete} className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)] transition-colors">
        <X size={14} />
      </button>
    </div>
  )
}

function ExerciseCard({ exercise, onUpdateSets, onDelete }: {
  exercise: WorkoutExercise
  onUpdateSets: (sets: WorkoutSet[]) => void
  onDelete: () => void
}) {
  const [expanded, setExpanded] = useState(true)
  const completedSets = exercise.sets.filter(s => s.completed).length
  const color = CATEGORY_COLORS[exercise.category]
  const isCardio = exercise.category === 'cardio'

  const addSet = () => {
    const lastSet = exercise.sets[exercise.sets.length - 1]
    if (isCardio) {
      onUpdateSets([...exercise.sets, {
        id: `set_${Date.now()}`, reps: 0, weight: undefined,
        duration: lastSet?.duration || 30, completed: false,
      }])
    } else {
      onUpdateSets([...exercise.sets, {
        id: `set_${Date.now()}`, reps: lastSet?.reps || 10,
        weight: lastSet?.weight, completed: false,
      }])
    }
  }

  const updateSet = (idx: number, updates: Partial<WorkoutSet>) => {
    const next = exercise.sets.map((s, i) => i === idx ? { ...s, ...updates } : s)
    onUpdateSets(next)
  }

  const deleteSet = (idx: number) => {
    onUpdateSets(exercise.sets.filter((_, i) => i !== idx))
  }

  // 计算该动作的总体积（重量×次数总和）
  const totalVolume = exercise.sets
    .filter(s => s.completed)
    .reduce((sum, s) => sum + (s.weight || 0) * (s.reps || 0), 0)

  return (
    <div className="card-glass rounded-2xl overflow-hidden" style={{ borderColor: `${color}30` }}>
      <div className="flex items-center justify-between px-4 py-3">
        <button className="flex items-center gap-3 flex-1 text-left" onClick={() => setExpanded(!expanded)}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20` }}>
            <Dumbbell size={14} style={{ color }} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[hsl(210_20%_95%)]">{exercise.exerciseName}</p>
            <p className="text-xs" style={{ color }}>
              {CATEGORY_LABELS[exercise.category]} · {completedSets}/{exercise.sets.length} 组完成
              {totalVolume > 0 && ` · ${totalVolume.toFixed(0)}kg`}
            </p>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => setExpanded(!expanded)} className="text-[hsl(215_12%_55%)]">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <button onClick={onDelete} className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)]">
            <X size={16} />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-3 space-y-2">
          <div className="grid gap-2 text-xs text-[hsl(215_12%_55%)] px-3 mb-1"
            style={{ gridTemplateColumns: isCardio ? '40px 1fr 1fr 28px' : '40px 1fr 20px 1fr 28px' }}>
            <span className="text-center">完成</span>
            {isCardio ? (
              <>
                <span className="text-center">时长</span>
                <span className="text-center">距离</span>
              </>
            ) : (
              <>
                <span className="text-center">重量</span>
                <span />
                <span className="text-center">次数</span>
              </>
            )}
            <span />
          </div>
          {exercise.sets.map((set, idx) => (
            <SetRow key={set.id} set={set} isCardio={isCardio}
              onUpdate={u => updateSet(idx, u)}
              onDelete={() => deleteSet(idx)} />
          ))}
          <button onClick={addSet}
            className="w-full py-2 rounded-xl border border-dashed border-[hsl(220_14%_22%)] text-xs text-[hsl(215_12%_55%)] hover:border-[hsl(142_76%_50%_/_0.5)] hover:text-[hsl(142_76%_50%)] transition-colors flex items-center justify-center gap-1">
            <Plus size={12} /> 添加一组
          </button>
        </div>
      )}
    </div>
  )
}

function ExercisePicker({ onSelect, onClose }: {
  onSelect: (exercise: typeof EXERCISE_LIBRARY[0]) => void
  onClose: () => void
}) {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<ExerciseCategory | 'all'>('all')

  const filtered = useMemo(() => {
    return EXERCISE_LIBRARY.filter(e => {
      const matchCat = activeCategory === 'all' || e.category === activeCategory
      const matchSearch = !search || e.name.includes(search) || e.muscleGroups.some(m => m.includes(search)) || e.equipment.includes(search)
      return matchCat && matchSearch
    })
  }, [search, activeCategory])

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'hsl(220 20% 5%)' }}>
      <div className="flex items-center justify-between px-4 py-4 border-b border-[hsl(220_14%_18%)]">
        <h2 className="text-base font-bold text-[hsl(210_20%_95%)]">选择动作</h2>
        <button onClick={onClose} className="text-[hsl(215_12%_55%)]"><X size={22} /></button>
      </div>
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 bg-[hsl(220_14%_16%)] rounded-xl px-3 py-2">
          <Search size={15} className="text-[hsl(215_12%_55%)]" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="搜索动作、肌肉群或器械..."
            className="flex-1 bg-transparent text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none" />
        </div>
      </div>
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto">
        {(['all', ...CATEGORIES] as const).map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={activeCategory === cat ? {
              background: cat === 'all' ? 'hsl(142 76% 50%)' : CATEGORY_COLORS[cat as ExerciseCategory],
              color: 'hsl(220 20% 6%)',
            } : {
              background: 'hsl(220 14% 16%)',
              color: 'hsl(215 12% 55%)',
            }}>
            {cat === 'all' ? '全部' : CATEGORY_LABELS[cat as ExerciseCategory]}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[hsl(215_12%_55%)] text-sm">未找到匹配的动作</p>
          </div>
        )}
        {filtered.map(ex => (
          <button key={ex.id} onClick={() => { onSelect(ex); onClose() }}
            className="w-full card-glass rounded-xl px-4 py-3 text-left hover:border-[hsl(142_76%_50%_/_0.4)] transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[hsl(210_20%_95%)]">{ex.name}</p>
                <p className="text-xs text-[hsl(215_12%_55%)] mt-0.5">{ex.muscleGroups.join(' · ')}</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  background: `${CATEGORY_COLORS[ex.category]}20`,
                  color: CATEGORY_COLORS[ex.category],
                }}>
                {CATEGORY_LABELS[ex.category]}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// 完成训练的摘要弹窗
function FinishWorkoutModal({ session, elapsedMinutes, onConfirm, onContinue, onDiscard }: {
  session: WorkoutSession
  elapsedMinutes: number
  onConfirm: (mood: WorkoutSession['mood']) => void
  onContinue: () => void
  onDiscard: () => void
}) {
  const totalSets = session.exercises.reduce((s: number, e: WorkoutExercise) => s + e.sets.filter((st: WorkoutSet) => st.completed).length, 0)
  const totalVolume = session.exercises.reduce((s: number, e: WorkoutExercise) =>
    s + e.sets.filter((st: WorkoutSet) => st.completed).reduce((vs: number, st: WorkoutSet) => vs + (st.weight || 0) * (st.reps || 0), 0), 0)
  const completedExercises = session.exercises.filter((e: WorkoutExercise) => e.sets.some((s: WorkoutSet) => s.completed)).length

  return (
    <div className="fixed inset-0 z-40 flex items-end" style={{ background: 'hsl(220 20% 5% / 0.85)' }}>
      <div className="w-full card-glass rounded-t-3xl p-6 animate-slide-up max-h-[85vh] overflow-y-auto">
        <h3 className="text-lg font-bold text-[hsl(210_20%_95%)] mb-2">训练完成！</h3>

        {/* 训练摘要 */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="text-center p-3 rounded-xl bg-[hsl(220_14%_16%)]">
            <p className="text-2xl font-bold text-[hsl(142_76%_50%)]">{formatDuration(elapsedMinutes)}</p>
            <p className="text-xs text-[hsl(215_12%_55%)] mt-1">训练时长</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-[hsl(220_14%_16%)]">
            <p className="text-2xl font-bold text-[hsl(195_80%_50%)]">{completedExercises}</p>
            <p className="text-xs text-[hsl(215_12%_55%)] mt-1">完成动作</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-[hsl(220_14%_16%)]">
            <p className="text-2xl font-bold text-[hsl(30_95%_58%)]">{totalSets}</p>
            <p className="text-xs text-[hsl(215_12%_55%)] mt-1">完成组数</p>
          </div>
        </div>

        {totalVolume > 0 && (
          <div className="text-center mb-5 p-2 rounded-xl bg-[hsl(220_14%_16%)]">
            <span className="text-xs text-[hsl(215_12%_55%)]">总训练量 </span>
            <span className="text-sm font-bold text-[hsl(270_70%_62%)]">{totalVolume.toFixed(0)} kg</span>
          </div>
        )}

        {/* 训练内容回顾 */}
        <div className="space-y-2 mb-5">
          {session.exercises.map((ex: WorkoutExercise) => {
            const completed = ex.sets.filter((s: WorkoutSet) => s.completed).length
            if (completed === 0) return null
            const color = CATEGORY_COLORS[ex.category]
            return (
              <div key={ex.id} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-sm text-[hsl(210_20%_90%)]">{ex.exerciseName}</span>
                </div>
                <span className="text-xs" style={{ color }}>{completed}组</span>
              </div>
            )
          })}
        </div>

        {/* 选择心情 */}
        <p className="text-sm text-[hsl(215_12%_55%)] mb-3">你的状态如何？</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(MOOD_LABELS).map(([k, v]) => (
            <button key={k} onClick={() => onConfirm(k as WorkoutSession['mood'])}
              className="py-3 rounded-xl text-sm font-medium border border-[hsl(220_14%_22%)] text-[hsl(210_20%_90%)] hover:border-[hsl(142_76%_50%_/_0.5)] hover:text-[hsl(142_76%_50%)] transition-all active:scale-95">
              {v}
            </button>
          ))}
        </div>
        <button onClick={onContinue}
          className="w-full py-3 rounded-xl text-sm text-[hsl(215_12%_55%)] mb-2">
          继续训练
        </button>
        <button onClick={onDiscard}
          className="w-full py-2 rounded-xl text-xs text-[hsl(0_72%_58%)]">
          放弃本次训练
        </button>
      </div>
    </div>
  )
}

export default function WorkoutPage() {
  const { sessions, addSession, deleteSession } = useWorkouts()
  const { active, startWorkout, updateActive, clearActive } = useActiveWorkout()
  const { profile } = useProfile()
  const [showPicker, setShowPicker] = useState(false)
  const [showFinish, setShowFinish] = useState(false)
  const [showDiscard, setShowDiscard] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTsRef = useRef<number>(0) // 记录开始训练的时间戳

  // 从 localStorage 恢复计时：用 startTime 推算已过时间
  const [elapsed, setElapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('fittrack_active_workout')
      if (saved) {
        const s = JSON.parse(saved) as WorkoutSession | null
        if (s && s.date && s.startTime) {
          const start = new Date(`${s.date}T${s.startTime}`).getTime()
          const now = Date.now()
          return Math.max(0, Math.round((now - start) / 60000))
        }
      }
    } catch {}
    return 0
  })

  const todaySessions = sessions.filter(s => s.date === getTodayStr())
  const workoutGoal = profile.workoutGoal || 4
  // 本周训练次数：统计过去7天有训练记录的不同天数
  const weeklySessions = useMemo(() => {
    const today = new Date()
    const dates: string[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const dd = String(d.getDate()).padStart(2, '0')
      dates.push(`${y}-${m}-${dd}`)
    }
    return dates.filter(date => sessions.some(s => s.date === date)).length
  }, [sessions])

  // 启动计时器
  useEffect(() => {
    if (active) {
      timerRef.current = setInterval(() => {
        setElapsed(e => e + 1)
      }, 60000)
      return () => {
        if (timerRef.current) clearInterval(timerRef.current)
      }
    }
  }, [active])

  const handleStart = () => {
    const session = startWorkout()
    startTsRef.current = Date.now()
    setElapsed(0)
    void session
  }

  const handleAddExercise = (ex: typeof EXERCISE_LIBRARY[0]) => {
    if (!active) return
    const isCardio = ex.category === 'cardio'
    const newEx: WorkoutExercise = {
      id: `ex_${Date.now()}`,
      exerciseId: ex.id,
      exerciseName: ex.name,
      category: ex.category,
      sets: [isCardio
        ? { id: `set_${Date.now()}`, reps: 0, weight: undefined, duration: 30, completed: false }
        : { id: `set_${Date.now()}`, reps: 10, weight: undefined, completed: false }
      ],
    }
    updateActive({ exercises: [...active.exercises, newEx] })
  }

  const handleUpdateSets = (exId: string, sets: WorkoutSet[]) => {
    if (!active) return
    updateActive({ exercises: active.exercises.map(e => e.id === exId ? { ...e, sets } : e) })
  }

  const handleDeleteExercise = (exId: string) => {
    if (!active) return
    updateActive({ exercises: active.exercises.filter(e => e.id !== exId) })
  }

  const handleFinish = (mood: WorkoutSession['mood']) => {
    if (!active) return
    if (timerRef.current) clearInterval(timerRef.current)
    const now = new Date()
    // 使用 elapsed 或从 startTime 计算
    const duration = elapsed > 0 ? elapsed : Math.max(1, Math.round(
      (now.getTime() - new Date(`${active.date}T${active.startTime}`).getTime()) / 60000
    ))
    addSession({
      ...active,
      endTime: now.toTimeString().slice(0, 5),
      durationMinutes: duration,
      mood,
    })
    clearActive()
    setShowFinish(false)
    setElapsed(0)
  }

  const handleDiscard = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    clearActive()
    setShowDiscard(false)
    setShowFinish(false)
    setElapsed(0)
  }

  return (
    <div className="flex flex-col pb-28 pt-2 animate-fade-in">
      {showPicker && (
        <ExercisePicker
          onSelect={handleAddExercise}
          onClose={() => setShowPicker(false)} />
      )}

      {/* 完成训练弹窗 */}
      {showFinish && active && (
        <FinishWorkoutModal
          session={active}
          elapsedMinutes={elapsed}
          onConfirm={handleFinish}
          onContinue={() => setShowFinish(false)}
          onDiscard={() => setShowDiscard(true)}
        />
      )}

      {/* 放弃训练确认弹窗 */}
      {showDiscard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'hsl(220 20% 5% / 0.85)' }}>
          <div className="card-glass rounded-2xl p-6 mx-4 max-w-sm w-full animate-scale-in">
            <h3 className="text-base font-bold text-[hsl(210_20%_95%)] mb-2">确认放弃？</h3>
            <p className="text-sm text-[hsl(215_12%_55%)] mb-5">本次训练的所有记录将被丢弃，无法恢复。</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDiscard(false)}
                className="flex-1 py-3 rounded-xl text-sm font-medium border border-[hsl(220_14%_22%)] text-[hsl(210_20%_90%)]">
                继续训练
              </button>
              <button onClick={handleDiscard}
                className="flex-1 py-3 rounded-xl text-sm font-bold"
                style={{ background: 'hsl(0 72% 58%)', color: 'white' }}>
                确认放弃
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 space-y-4">
        {active ? (
          <>
            {/* 训练进行中状态栏 */}
            <div className="card-glass rounded-2xl p-4 card-glow-green">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[hsl(142_76%_50%)] animate-pulse" />
                  <span className="text-sm font-semibold text-[hsl(210_20%_95%)]">训练进行中</span>
                </div>
                <div className="flex items-center gap-1.5 text-[hsl(142_76%_50%)]">
                  <Timer size={14} />
                  <span className="text-sm font-mono">{formatDuration(elapsed)}</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <button onClick={() => setShowPicker(true)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold"
                  style={{ background: 'hsl(142 76% 50% / 0.15)', color: 'hsl(142 76% 50%)' }}>
                  <Plus size={14} /> 添加动作
                </button>
                <button onClick={() => setShowFinish(true)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold"
                  style={{ background: 'hsl(30 95% 58% / 0.15)', color: 'hsl(30 95% 58%)' }}>
                  <Square size={12} /> 完成训练
                </button>
                <button onClick={() => setShowDiscard(true)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold"
                  style={{ background: 'hsl(0 72% 58% / 0.1)', color: 'hsl(0 72% 58% / 0.7)' }}>
                  <Trash2 size={12} /> 放弃
                </button>
              </div>
            </div>

            {active.exercises.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-3"
                  style={{ background: 'hsl(142 76% 50% / 0.1)' }}>
                  <Dumbbell size={28} style={{ color: 'hsl(142 76% 50%)' }} />
                </div>
                <p className="text-[hsl(215_12%_55%)] text-sm mb-1">还没有添加动作</p>
                <p className="text-[hsl(215_12%_45%)] text-xs">点击"添加动作"开始记录训练</p>
              </div>
            ) : (
              <div className="space-y-3">
                {active.exercises.map(ex => (
                  <ExerciseCard key={ex.id} exercise={ex}
                    onUpdateSets={sets => handleUpdateSets(ex.id, sets)}
                    onDelete={() => handleDeleteExercise(ex.id)} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <button onClick={handleStart}
              className="w-full py-5 rounded-2xl font-bold text-base flex items-center justify-center gap-3 shadow-glow-green transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg, hsl(142 76% 45%), hsl(195 80% 45%))',
                color: 'hsl(220 20% 6%)' }}>
              <Play size={20} fill="currentColor" />
              开始今日训练
            </button>

            {/* Weekly Goal Progress */}
            <div className="card-glass rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Target size={15} style={{ color: 'hsl(142 76% 50%)' }} />
                  <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">本周训练目标</h2>
                </div>
                <span className="text-xs text-[hsl(215_12%_55%)]">
                  {weeklySessions}/{workoutGoal}次
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-[hsl(220_14%_18%)] overflow-hidden">
                <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (weeklySessions / workoutGoal) * 100)}%`,
                    background: weeklySessions >= workoutGoal ? 'hsl(142 76% 50%)' : 'linear-gradient(90deg, hsl(142 76% 50%), hsl(195 80% 50%))',
                  }} />
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-[hsl(215_12%_55%)]">
                  {weeklySessions >= workoutGoal ? '目标已达成！' : `还差 ${workoutGoal - weeklySessions} 次训练`}
                </span>
                <span className="text-xs" style={{ color: weeklySessions >= workoutGoal ? 'hsl(142 76% 50%)' : 'hsl(215 12% 55%)' }}>
                  {Math.round((weeklySessions / workoutGoal) * 100)}%
                </span>
              </div>
            </div>

            {/* Today's sessions */}
            <div>
              <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)] mb-3 px-1">今日训练记录</h2>
              {todaySessions.length === 0 ? (
                <div className="card-glass rounded-2xl p-6 text-center">
                  <p className="text-[hsl(215_12%_55%)] text-sm">今日暂无训练记录</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaySessions.map(s => (
                    <div key={s.id} className="card-glass rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Clock size={13} style={{ color: 'hsl(142 76% 50%)' }} />
                          <span className="text-xs text-[hsl(215_12%_55%)]">{s.startTime} - {s.endTime || ''}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'hsl(142 76% 50% / 0.15)', color: 'hsl(142 76% 50%)' }}>
                            {formatDuration(s.durationMinutes)}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'hsl(270 70% 62% / 0.15)', color: 'hsl(270 70% 62%)' }}>
                            {MOOD_LABELS[s.mood] || ''}
                          </span>
                          <button onClick={() => deleteSession(s.id)}
                            className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)] transition-colors p-1">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        {s.exercises.map(ex => (
                          <div key={ex.id} className="flex items-center justify-between">
                            <span className="text-sm text-[hsl(210_20%_90%)]">{ex.exerciseName}</span>
                            <span className="text-xs text-[hsl(215_12%_55%)]">
                              {ex.sets.filter(st => st.completed).length}/{ex.sets.length} 组
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent sessions */}
            <div>
              <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)] mb-3 px-1">历史记录</h2>
              <div className="space-y-3">
                {sessions.filter(s => s.date !== getTodayStr()).slice(0, 10).map(s => (
                  <div key={s.id} className="card-glass rounded-2xl px-4 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[hsl(215_12%_55%)]">{s.date}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[hsl(142_76%_50%)]">{formatDuration(s.durationMinutes)}</span>
                        <span className="text-xs text-[hsl(270_70%_62%)]">{MOOD_LABELS[s.mood]}</span>
                        <button onClick={() => deleteSession(s.id)}
                          className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)] transition-colors p-1">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[hsl(210_20%_90%)]">
                      {s.exercises.map(e => e.exerciseName).join(' · ')}
                    </p>
                  </div>
                ))}
                {sessions.filter(s => s.date !== getTodayStr()).length === 0 && (
                  <div className="card-glass rounded-2xl p-6 text-center">
                    <p className="text-[hsl(215_12%_55%)] text-sm">暂无历史记录</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
