import { useState, useMemo } from 'react'
import { Plus, X, Flame, Droplets, Coffee, Sun, Moon, UtensilsCrossed, Search } from 'lucide-react'
import { useDiet, useProfile } from '@/hooks/useStorage'
import { COMMON_FOODS, MEAL_LABELS, type MealEntry } from '@/lib/types'
import { getTodayStr } from '@/lib/utils'

// 食物分类
type FoodCategory = 'all' | 'staple' | 'meat' | 'vegetable' | 'fruit' | 'dairy'
const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  all: '全部', staple: '主食', meat: '肉蛋', vegetable: '蔬菜', fruit: '水果', dairy: '乳品/坚果',
}
const FOOD_CATEGORY_COLORS: Record<FoodCategory, string> = {
  all: 'hsl(142 76% 50%)', staple: 'hsl(50 95% 55%)', meat: 'hsl(0 72% 58%)',
  vegetable: 'hsl(142 76% 50%)', fruit: 'hsl(30 95% 58%)', dairy: 'hsl(270 70% 62%)',
}

// 根据食物名称判断分类
function categorizeFood(name: string): FoodCategory {
  if (name.includes('饭') || name.includes('面') || name.includes('面包') || name.includes('馒头') || name.includes('红薯') || name.includes('玉米') || name.includes('燕麦')) return 'staple'
  if (name.includes('肉') || name.includes('鱼') || name.includes('虾') || name.includes('鸡') || name.includes('牛') || name.includes('猪') || name.includes('蛋') || name.includes('蛋白')) return 'meat'
  if (name.includes('菜') || name.includes('瓜') || name.includes('番茄') || name.includes('萝卜') || name.includes('椒') || name.includes('笋') || name.includes('菇') || name.includes('豆腐') || name.includes('菠菜') || name.includes('芦笋') || name.includes('生菜')) return 'vegetable'
  if (name.includes('果') || name.includes('蕉') || name.includes('橙') || name.includes('葡萄') || name.includes('苹果')) return 'fruit'
  if (name.includes('奶') || name.includes('酸奶') || name.includes('酱') || name.includes('仁') || name.includes('核桃') || name.includes('粉')) return 'dairy'
  return 'staple'
}

const MEAL_ICONS = {
  breakfast: <Coffee size={16} />,
  lunch: <Sun size={16} />,
  dinner: <Moon size={16} />,
  snack: <UtensilsCrossed size={16} />,
}

const MEAL_COLORS = {
  breakfast: 'hsl(50 95% 55%)',
  lunch: 'hsl(30 95% 58%)',
  dinner: 'hsl(270 70% 62%)',
  snack: 'hsl(195 80% 50%)',
}

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

function NutritionBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-[hsl(215_12%_55%)]">{label}</span>
        <span style={{ color }}>{value.toFixed(0)}g</span>
      </div>
      <div className="h-1.5 rounded-full bg-[hsl(220_14%_18%)] overflow-hidden">
        <div className="h-full rounded-full progress-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

function AddMealModal({ mealType, onAdd, onClose }: {
  mealType: MealType
  onAdd: (entry: MealEntry) => void
  onClose: () => void
}) {
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [tab, setTab] = useState<'quick' | 'custom'>('quick')
  const [foodCat, setFoodCat] = useState<FoodCategory>('all')
  const [foodSearch, setFoodSearch] = useState('')

  const handleQuickAdd = (food: typeof COMMON_FOODS[0]) => {
    onAdd({
      id: `meal_${Date.now()}`,
      mealType,
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
    })
  }

  const handleCustomAdd = () => {
    if (!name || !calories) return
    onAdd({
      id: `meal_${Date.now()}`,
      mealType,
      name,
      calories: parseInt(calories),
      protein: protein ? parseFloat(protein) : undefined,
      carbs: carbs ? parseFloat(carbs) : undefined,
      fat: fat ? parseFloat(fat) : undefined,
    })
  }

  const color = MEAL_COLORS[mealType]

  const filteredFoods = useMemo(() => {
    return COMMON_FOODS.filter(f => {
      const matchCat = foodCat === 'all' || categorizeFood(f.name) === foodCat
      const matchSearch = !foodSearch || f.name.includes(foodSearch)
      return matchCat && matchSearch
    })
  }, [foodCat, foodSearch])

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'hsl(220 20% 5%)' }}>
      <div className="flex items-center justify-between px-4 py-4 border-b border-[hsl(220_14%_18%)]">
        <h2 className="text-base font-bold text-[hsl(210_20%_95%)]">
          记录{MEAL_LABELS[mealType]}
        </h2>
        <button onClick={onClose}><X size={22} className="text-[hsl(215_12%_55%)]" /></button>
      </div>
      <div className="flex border-b border-[hsl(220_14%_18%)]">
        {(['quick', 'custom'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="flex-1 py-3 text-sm font-medium transition-colors"
            style={tab === t ? { color, borderBottom: `2px solid ${color}` } : { color: 'hsl(215 12% 55%)' }}>
            {t === 'quick' ? '快速选择' : '自定义输入'}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {tab === 'quick' ? (
          <>
            {/* 搜索框 */}
            <div className="flex items-center gap-2 bg-[hsl(220_14%_16%)] rounded-xl px-3 py-2 mb-3">
              <Search size={15} className="text-[hsl(215_12%_55%)]" />
              <input value={foodSearch} onChange={e => setFoodSearch(e.target.value)}
                placeholder="搜索食物..."
                className="flex-1 bg-transparent text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none" />
            </div>
            {/* 分类筛选 */}
            <div className="flex gap-2 mb-3 overflow-x-auto">
              {(Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]).map(cat => (
                <button key={cat} onClick={() => setFoodCat(cat)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={foodCat === cat ? {
                    background: FOOD_CATEGORY_COLORS[cat],
                    color: 'hsl(220 20% 6%)',
                  } : {
                    background: 'hsl(220 14% 16%)',
                    color: 'hsl(215 12% 55%)',
                  }}>
                  {FOOD_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {filteredFoods.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-[hsl(215_12%_55%)] text-sm">未找到匹配的食物</p>
                </div>
              )}
              {filteredFoods.map((food, i) => (
              <button key={i} onClick={() => { handleQuickAdd(food); onClose() }}
                className="w-full card-glass rounded-xl px-4 py-3 text-left">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[hsl(210_20%_95%)]">{food.name}</p>
                    <p className="text-xs text-[hsl(215_12%_55%)] mt-0.5">
                      蛋白质 {food.protein}g · 碳水 {food.carbs}g · 脂肪 {food.fat}g
                    </p>
                  </div>
                  <span className="text-sm font-bold" style={{ color }}>{food.calories} kcal</span>
                </div>
              </button>
            ))}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">食物名称 *</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="如：鸡胸肉 150g"
                className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none focus:border-[hsl(142_76%_50%_/_0.5)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">热量 (kcal) *</label>
              <input type="number" value={calories} onChange={e => setCalories(e.target.value)}
                placeholder="0"
                className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-3 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none focus:border-[hsl(142_76%_50%_/_0.5)]" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: '蛋白质(g)', val: protein, set: setProtein },
                { label: '碳水(g)', val: carbs, set: setCarbs },
                { label: '脂肪(g)', val: fat, set: setFat },
              ].map(({ label, val, set }) => (
                <div key={label}>
                  <label className="text-xs text-[hsl(215_12%_55%)] mb-1.5 block">{label}</label>
                  <input type="number" value={val} onChange={e => set(e.target.value)}
                    placeholder="0"
                    className="w-full bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-3 py-2.5 text-sm text-[hsl(210_20%_95%)] placeholder-[hsl(215_12%_40%)] focus:outline-none focus:border-[hsl(142_76%_50%_/_0.5)]" />
                </div>
              ))}
            </div>
            <button onClick={() => { handleCustomAdd(); onClose() }}
              disabled={!name || !calories}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
              style={{ background: 'hsl(142 76% 50%)', color: 'hsl(220 20% 6%)' }}>
              添加记录
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function DietPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayStr())
  const [addingMeal, setAddingMeal] = useState<MealType | null>(null)
  const { getOrCreateRecord, upsertRecord } = useDiet()
  const { profile } = useProfile()

  const record = useMemo(() => getOrCreateRecord(selectedDate), [getOrCreateRecord, selectedDate])
  const calorieGoal = profile.calorieGoal || 2000

  const totalCals = record.meals.reduce((s, m) => s + m.calories, 0)
  const totalProtein = record.meals.reduce((s, m) => s + (m.protein || 0), 0)
  const totalCarbs = record.meals.reduce((s, m) => s + (m.carbs || 0), 0)
  const totalFat = record.meals.reduce((s, m) => s + (m.fat || 0), 0)

  const handleAddMeal = (entry: MealEntry) => {
    upsertRecord({ ...record, meals: [...record.meals, entry] })
  }

  const handleDeleteMeal = (id: string) => {
    upsertRecord({ ...record, meals: record.meals.filter(m => m.id !== id) })
  }

  const handleWater = (delta: number) => {
    upsertRecord({ ...record, waterMl: Math.max(0, (record.waterMl || 0) + delta) })
  }

  const calPct = Math.min((totalCals / calorieGoal) * 100, 100)
  const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

  return (
    <div className="flex flex-col gap-5 pb-28 pt-2 px-4 animate-fade-in">
      {addingMeal && (
        <AddMealModal
          mealType={addingMeal}
          onAdd={handleAddMeal}
          onClose={() => setAddingMeal(null)} />
      )}

      {/* Date Selector */}
      <div className="flex items-center gap-2">
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          max={getTodayStr()}
          className="flex-1 bg-[hsl(220_14%_16%)] border border-[hsl(220_14%_22%)] rounded-xl px-4 py-2.5 text-sm text-[hsl(210_20%_95%)] focus:outline-none focus:border-[hsl(30_95%_58%_/_0.5)]"
          style={{ colorScheme: 'dark' }} />
        <button onClick={() => setSelectedDate(getTodayStr())}
          className="px-3 py-2.5 rounded-xl text-xs font-medium"
          style={{ background: 'hsl(30 95% 58% / 0.15)', color: 'hsl(30 95% 58%)' }}>
          今天
        </button>
      </div>

      {/* Calorie Summary */}
      <div className="card-glass rounded-2xl p-5 card-glow-green" style={{ borderColor: 'hsl(30 95% 58% / 0.3)' }}>
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-xs text-[hsl(215_12%_55%)] mb-1">今日摄入</p>
            <div className="flex items-end gap-1">
              <span className="text-4xl font-bold" style={{ color: 'hsl(30 95% 58%)' }}>{totalCals}</span>
              <span className="text-base text-[hsl(215_12%_55%)] mb-1">/{calorieGoal} kcal</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[hsl(215_12%_55%)]">剩余</p>
            <p className="text-2xl font-bold text-[hsl(210_20%_95%)]">{Math.max(0, calorieGoal - totalCals)}</p>
          </div>
        </div>
        <div className="h-2.5 rounded-full bg-[hsl(220_14%_18%)] overflow-hidden mb-4">
          <div className="h-full rounded-full progress-bar"
            style={{ width: `${calPct}%`, background: calPct > 100 ? 'hsl(0 72% 58%)' : 'hsl(30 95% 58%)' }} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <NutritionBar label="蛋白质" value={totalProtein} max={150} color="hsl(142 76% 50%)" />
          <NutritionBar label="碳水" value={totalCarbs} max={250} color="hsl(50 95% 55%)" />
          <NutritionBar label="脂肪" value={totalFat} max={65} color="hsl(270 70% 62%)" />
        </div>
      </div>

      {/* Water intake */}
      <div className="card-glass rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Droplets size={16} style={{ color: 'hsl(195 80% 50%)' }} />
            <div>
              <p className="text-sm font-semibold text-[hsl(210_20%_95%)]">饮水量</p>
              <p className="text-xs text-[hsl(215_12%_55%)]">{((record.waterMl || 0) / 1000).toFixed(1)} L</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleWater(-250)}
              className="w-8 h-8 rounded-xl bg-[hsl(220_14%_16%)] text-[hsl(215_12%_55%)] font-bold flex items-center justify-center">
              −
            </button>
            <span className="text-sm font-mono w-14 text-center text-[hsl(210_20%_95%)]">
              {record.waterMl || 0} ml
            </span>
            <button onClick={() => handleWater(250)}
              className="w-8 h-8 rounded-xl flex items-center justify-center font-bold"
              style={{ background: 'hsl(195 80% 50% / 0.2)', color: 'hsl(195 80% 50%)' }}>
              +
            </button>
          </div>
        </div>
      </div>

      {/* Meal sections */}
      {MEAL_TYPES.map(mealType => {
        const meals = record.meals.filter(m => m.mealType === mealType)
        const mealCals = meals.reduce((s, m) => s + m.calories, 0)
        const color = MEAL_COLORS[mealType]
        return (
          <div key={mealType} className="card-glass rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: meals.length > 0 ? '1px solid hsl(220 14% 18%)' : 'none' }}>
              <div className="flex items-center gap-2" style={{ color }}>
                {MEAL_ICONS[mealType]}
                <span className="text-sm font-semibold text-[hsl(210_20%_95%)]">{MEAL_LABELS[mealType]}</span>
                {mealCals > 0 && (
                  <span className="text-xs" style={{ color }}>{mealCals} kcal</span>
                )}
              </div>
              <button onClick={() => setAddingMeal(mealType)}
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: `${color}20`, color }}>
                <Plus size={14} />
              </button>
            </div>
            {meals.length > 0 && (
              <div className="px-4 py-2 space-y-1">
                {meals.map(meal => (
                  <div key={meal.id} className="flex items-center justify-between py-1.5">
                    <div className="flex-1">
                      <p className="text-sm text-[hsl(210_20%_90%)]">{meal.name}</p>
                      {meal.protein !== undefined && (
                        <p className="text-xs text-[hsl(215_12%_55%)]">
                          P {meal.protein}g · C {meal.carbs ?? 0}g · F {meal.fat ?? 0}g
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color }}>{meal.calories} kcal</span>
                      <button onClick={() => handleDeleteMeal(meal.id)}
                        className="text-[hsl(215_12%_40%)] hover:text-[hsl(0_72%_58%)]">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {meals.length === 0 && (
              <div />
            )}
          </div>
        )
      })}

      {/* Calorie breakdown */}
      {record.meals.length > 0 && (
        <div className="card-glass rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Flame size={15} style={{ color: 'hsl(30 95% 58%)' }} />
            <h3 className="text-sm font-semibold text-[hsl(210_20%_95%)]">热量分布</h3>
          </div>
          <div className="flex gap-1 h-4 rounded-full overflow-hidden">
            {MEAL_TYPES.map(t => {
              const cals = record.meals.filter(m => m.mealType === t).reduce((s, m) => s + m.calories, 0)
              const pct = totalCals > 0 ? (cals / totalCals) * 100 : 0
              if (pct === 0) return null
              return (
                <div key={t} className="h-full rounded-sm transition-all"
                  style={{ width: `${pct}%`, background: MEAL_COLORS[t] }} />
              )
            })}
          </div>
          <div className="flex gap-3 mt-2 flex-wrap">
            {MEAL_TYPES.map(t => {
              const cals = record.meals.filter(m => m.mealType === t).reduce((s, m) => s + m.calories, 0)
              if (cals === 0) return null
              return (
                <div key={t} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: MEAL_COLORS[t] }} />
                  <span className="text-xs text-[hsl(215_12%_55%)]">{MEAL_LABELS[t]} {cals}kcal</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
