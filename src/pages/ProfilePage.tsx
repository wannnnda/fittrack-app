import { useState, useCallback } from 'react'
import { User, Target, ChevronRight, Save } from 'lucide-react'
import { useProfile } from '@/hooks/useStorage'
import type { UserProfile } from '@/lib/types'

type FormType = UserProfile

interface InputRowProps {
  label: string
  field: keyof FormType
  type?: string
  placeholder?: string
  editing: boolean
  form: FormType
  setForm: React.Dispatch<React.SetStateAction<FormType>>
}

function InputRow({ label, field, type = 'text', placeholder, editing, form, setForm }: InputRowProps) {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = type === 'number' ? (parseFloat(e.target.value) || undefined) : e.target.value
    setForm(f => ({ ...f, [field]: val }))
  }, [field, type, setForm])

  return (
    <div className="flex items-center justify-between py-3 border-b border-[hsl(220_14%_18%)] last:border-0">
      <span className="text-sm text-[hsl(215_12%_55%)]">{label}</span>
      {editing ? (
        <input
          type={type}
          value={String(form[field] ?? '')}
          onChange={handleChange}
          placeholder={placeholder}
          className="text-right bg-transparent text-sm text-[hsl(210_20%_95%)] focus:outline-none border-b border-[hsl(142_76%_50%_/_0.5)] pb-0.5 w-28"
        />
      ) : (
        <span className="text-sm text-[hsl(210_20%_95%)] font-medium">
          {String(form[field] ?? '--')}
        </span>
      )}
    </div>
  )
}

export default function ProfilePage() {
  const { profile, updateProfile } = useProfile()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<FormType>(() => ({ ...profile }))

  const handleSave = () => {
    updateProfile(form)
    setEditing(false)
  }

  return (
    <div className="flex flex-col gap-5 pb-28 pt-2 px-4 animate-fade-in">
      {/* Profile Card */}
      <div className="card-glass rounded-2xl p-5 text-center card-glow-green">
        <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-3"
          style={{ background: 'linear-gradient(135deg, hsl(142 76% 45%), hsl(195 80% 45%))' }}>
          <User size={36} color="hsl(220 20% 6%)" />
        </div>
        <h1 className="text-xl font-bold text-[hsl(210_20%_95%)]">{profile.name}</h1>
        <p className="text-xs text-[hsl(215_12%_55%)] mt-1">你的健康数据都在这里</p>
      </div>

      {/* Basic Info */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User size={15} style={{ color: 'hsl(142 76% 50%)' }} />
            <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">基本信息</h2>
          </div>
          <button onClick={() => editing ? handleSave() : setEditing(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ background: editing ? 'hsl(142 76% 50%)' : 'hsl(142 76% 50% / 0.15)', color: editing ? 'hsl(220 20% 6%)' : 'hsl(142 76% 50%)' }}>
            {editing ? <><Save size={12} /> 保存</> : <>编辑 <ChevronRight size={12} /></>}
          </button>
        </div>
        <InputRow label="昵称" field="name" placeholder="你的名字" editing={editing} form={form} setForm={setForm} />
        <InputRow label="身高 (cm)" field="height" type="number" placeholder="175" editing={editing} form={form} setForm={setForm} />
        <InputRow label="出生年份" field="birthYear" type="number" placeholder="1995" editing={editing} form={form} setForm={setForm} />
        <div className="flex items-center justify-between py-3 border-b border-[hsl(220_14%_18%)]">
          <span className="text-sm text-[hsl(215_12%_55%)]">性别</span>
          {editing ? (
            <div className="flex gap-2">
              {(['male', 'female'] as const).map(g => (
                <button key={g}
                  onClick={() => setForm(f => ({ ...f, gender: g }))}
                  className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
                  style={form.gender === g ? { background: 'hsl(142 76% 50%)', color: 'hsl(220 20% 6%)' } : { background: 'hsl(220 14% 18%)', color: 'hsl(215 12% 55%)' }}>
                  {g === 'male' ? '男' : '女'}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-sm font-medium text-[hsl(210_20%_95%)]">
              {form.gender === 'male' ? '男' : form.gender === 'female' ? '女' : '--'}
            </span>
          )}
        </div>
      </div>

      {/* Goals */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Target size={15} style={{ color: 'hsl(30 95% 58%)' }} />
          <h2 className="text-sm font-semibold text-[hsl(210_20%_95%)]">目标设定</h2>
        </div>
        <div className="flex items-center justify-between py-3 border-b border-[hsl(220_14%_18%)]">
          <span className="text-sm text-[hsl(215_12%_55%)]">目标体重 (kg)</span>
          {editing ? (
            <input type="number" step="0.1"
              value={String(form.weightGoal ?? '')}
              onChange={e => setForm(f => ({ ...f, weightGoal: parseFloat(e.target.value) || undefined }))}
              placeholder="70.0"
              className="text-right bg-transparent text-sm text-[hsl(210_20%_95%)] focus:outline-none border-b border-[hsl(30_95%_58%_/_0.5)] pb-0.5 w-20" />
          ) : (
            <span className="text-sm font-medium" style={{ color: 'hsl(30 95% 58%)' }}>
              {form.weightGoal ? `${form.weightGoal} kg` : '--'}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between py-3 border-b border-[hsl(220_14%_18%)]">
          <span className="text-sm text-[hsl(215_12%_55%)]">每日热量目标 (kcal)</span>
          {editing ? (
            <input type="number"
              value={String(form.calorieGoal ?? '')}
              onChange={e => setForm(f => ({ ...f, calorieGoal: parseInt(e.target.value) || undefined }))}
              placeholder="2000"
              className="text-right bg-transparent text-sm text-[hsl(210_20%_95%)] focus:outline-none border-b border-[hsl(30_95%_58%_/_0.5)] pb-0.5 w-20" />
          ) : (
            <span className="text-sm font-medium" style={{ color: 'hsl(30 95% 58%)' }}>
              {form.calorieGoal ? `${form.calorieGoal} kcal` : '--'}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between py-3">
          <span className="text-sm text-[hsl(215_12%_55%)]">每周训练目标 (次)</span>
          {editing ? (
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6].map(n => (
                <button key={n}
                  onClick={() => setForm(f => ({ ...f, workoutGoal: n }))}
                  className="w-7 h-7 rounded-lg text-xs font-bold transition-all"
                  style={form.workoutGoal === n ? { background: 'hsl(142 76% 50%)', color: 'hsl(220 20% 6%)' } : { background: 'hsl(220 14% 18%)', color: 'hsl(215 12% 55%)' }}>
                  {n}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-sm font-medium" style={{ color: 'hsl(142 76% 50%)' }}>
              {form.workoutGoal ? `${form.workoutGoal} 次/周` : '--'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
