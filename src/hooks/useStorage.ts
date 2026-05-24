import { useState, useCallback } from 'react'
import type {
  WorkoutSession, DietRecord, WeightRecord, UserProfile
} from '@/lib/types'
import { getTodayStr, formatDate } from '@/lib/utils'

// Generic localStorage hook
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initial
    } catch {
      return initial
    }
  })

  const set = useCallback((val: T | ((prev: T) => T)) => {
    setValue(prev => {
      const next = typeof val === 'function' ? (val as (p: T) => T)(prev) : val
      localStorage.setItem(key, JSON.stringify(next))
      return next
    })
  }, [key])

  return [value, set] as const
}

// ========== Workout Hook ==========
export function useWorkouts() {
  const [sessions, setSessions] = useLocalStorage<WorkoutSession[]>('fittrack_workouts', [])

  const addSession = useCallback((session: WorkoutSession) => {
    setSessions(prev => [session, ...prev])
  }, [setSessions])

  const updateSession = useCallback((id: string, updates: Partial<WorkoutSession>) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [setSessions])

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
  }, [setSessions])

  const getSessionByDate = useCallback((date: string) => {
    return sessions.filter(s => s.date === date)
  }, [sessions])

  const getSessionsByDateRange = useCallback((start: string, end: string) => {
    return sessions.filter(s => s.date >= start && s.date <= end)
  }, [sessions])

  const getTodaySessions = useCallback(() => {
    return sessions.filter(s => s.date === getTodayStr())
  }, [sessions])

  const getWeeklyStats = useCallback(() => {
    const today = new Date()
    const dates: string[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      dates.push(formatDate(d))
    }
    return dates.map(date => {
      const daySessions = sessions.filter(s => s.date === date)
      const totalDuration = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0)
      const totalSets = daySessions.reduce((sum, s) =>
        sum + s.exercises.reduce((es, e) => es + e.sets.filter(st => st.completed).length, 0), 0)
      return { date, sessions: daySessions.length, duration: totalDuration, sets: totalSets }
    })
  }, [sessions])

  const getMonthlyStats = useCallback((year: number, month: number) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const result = []
    for (let d = 1; d <= daysInMonth; d++) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const daySessions = sessions.filter(s => s.date === date)
      const totalDuration = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0)
      result.push({ date, day: d, sessions: daySessions.length, duration: totalDuration })
    }
    return result
  }, [sessions])

  return {
    sessions, addSession, updateSession, deleteSession,
    getSessionByDate, getSessionsByDateRange, getTodaySessions,
    getWeeklyStats, getMonthlyStats
  }
}

// ========== Diet Hook ==========
export function useDiet() {
  const [records, setRecords] = useLocalStorage<DietRecord[]>('fittrack_diet', [])

  const getOrCreateRecord = useCallback((date: string): DietRecord => {
    return records.find(r => r.date === date) || {
      id: `diet_${date}`, date, meals: [], waterMl: 0
    }
  }, [records])

  const upsertRecord = useCallback((record: DietRecord) => {
    setRecords(prev => {
      const idx = prev.findIndex(r => r.date === record.date)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = record
        return next
      }
      return [record, ...prev]
    })
  }, [setRecords])

  const getTodayRecord = useCallback(() => {
    return getOrCreateRecord(getTodayStr())
  }, [getOrCreateRecord])

  const getTotalCalories = useCallback((date: string) => {
    const record = records.find(r => r.date === date)
    if (!record) return 0
    return record.meals.reduce((sum, m) => sum + m.calories, 0)
  }, [records])

  const getWeeklyCalories = useCallback(() => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today)
      d.setDate(today.getDate() - (6 - i))
      const date = formatDate(d)
      return { date, calories: getTotalCalories(date) }
    })
  }, [getTotalCalories])

  return { records, getOrCreateRecord, upsertRecord, getTodayRecord, getTotalCalories, getWeeklyCalories }
}

// ========== Weight Hook ==========
export function useWeight() {
  const [records, setRecords] = useLocalStorage<WeightRecord[]>('fittrack_weight', [])

  const addRecord = useCallback((record: WeightRecord) => {
    setRecords(prev => {
      const filtered = prev.filter(r => r.date !== record.date)
      return [record, ...filtered].sort((a, b) => b.date.localeCompare(a.date))
    })
  }, [setRecords])

  const deleteRecord = useCallback((id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id))
  }, [setRecords])

  const getLatest = useCallback(() => {
    return records.length > 0 ? records[0] : null
  }, [records])

  const getLast30Days = useCallback(() => {
    const today = new Date()
    const start = new Date(today)
    start.setDate(today.getDate() - 29)
    const startStr = formatDate(start)
    return records.filter(r => r.date >= startStr).reverse()
  }, [records])

  return { records, addRecord, deleteRecord, getLatest, getLast30Days }
}

// ========== Profile Hook ==========
export function useProfile() {
  const [profile, setProfile] = useLocalStorage<UserProfile>('fittrack_profile', {
    name: '运动员',
    calorieGoal: 2000,
    workoutGoal: 4,
  })

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }))
  }, [setProfile])

  return { profile, updateProfile }
}

// ========== Active Workout Hook ==========
export function useActiveWorkout() {
  const [active, setActive] = useLocalStorage<WorkoutSession | null>('fittrack_active_workout', null)

  const startWorkout = useCallback(() => {
    const now = new Date()
    const session: WorkoutSession = {
      id: `workout_${Date.now()}`,
      date: formatDate(now),
      startTime: now.toTimeString().slice(0, 5),
      durationMinutes: 0,
      exercises: [],
      mood: 'good',
    }
    setActive(session)
    return session
  }, [setActive])

  const updateActive = useCallback((updates: Partial<WorkoutSession>) => {
    setActive(prev => prev ? { ...prev, ...updates } : null)
  }, [setActive])

  const clearActive = useCallback(() => {
    setActive(null)
  }, [setActive])

  return { active, startWorkout, updateActive, clearActive }
}
