// ========== Core Data Types ==========

export interface WorkoutSet {
  id: string
  reps: number
  weight?: number // kg, optional for bodyweight
  duration?: number // seconds for timed sets
  completed: boolean
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  exerciseName: string
  category: ExerciseCategory
  sets: WorkoutSet[]
  notes?: string
}

export interface WorkoutSession {
  id: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime?: string
  durationMinutes: number
  exercises: WorkoutExercise[]
  notes?: string
  mood: 'great' | 'good' | 'ok' | 'tired'
}

export type ExerciseCategory =
  | 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'legs' | 'cardio' | 'full_body'

export interface Exercise {
  id: string
  name: string
  category: ExerciseCategory
  muscleGroups: string[]
  equipment: 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'cardio'
  description?: string
}

export interface MealEntry {
  id: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  name: string
  calories: number
  protein?: number // grams
  carbs?: number
  fat?: number
  quantity?: number
  unit?: string
}

export interface DietRecord {
  id: string
  date: string
  meals: MealEntry[]
  waterMl?: number
  notes?: string
}

export interface WeightRecord {
  id: string
  date: string
  weight: number // kg
  bodyFat?: number // percentage
  muscleMass?: number // kg
  notes?: string
}

export interface UserProfile {
  name: string
  height?: number // cm
  birthYear?: number
  gender?: 'male' | 'female'
  weightGoal?: number // kg
  calorieGoal?: number // kcal/day
  workoutGoal?: number // sessions per week
}

// ========== Predefined exercise library ==========

export const EXERCISE_LIBRARY: Exercise[] = [
  // ===== 胸部 =====
  { id: 'bench_press', name: '卧推', category: 'chest', muscleGroups: ['胸大肌', '三角肌前束', '肱三头肌'], equipment: 'barbell' },
  { id: 'incline_press', name: '上斜卧推', category: 'chest', muscleGroups: ['胸大肌上束', '三角肌'], equipment: 'barbell' },
  { id: 'decline_press', name: '下斜卧推', category: 'chest', muscleGroups: ['胸大肌下束', '肱三头肌'], equipment: 'barbell' },
  { id: 'dumbbell_press', name: '哑铃卧推', category: 'chest', muscleGroups: ['胸大肌', '三角肌前束'], equipment: 'dumbbell' },
  { id: 'incline_dumbbell_press', name: '上斜哑铃卧推', category: 'chest', muscleGroups: ['胸大肌上束'], equipment: 'dumbbell' },
  { id: 'dumbbell_fly', name: '哑铃飞鸟', category: 'chest', muscleGroups: ['胸大肌'], equipment: 'dumbbell' },
  { id: 'cable_crossover', name: '绳索夹胸', category: 'chest', muscleGroups: ['胸大肌'], equipment: 'cable' },
  { id: 'pushup', name: '俯卧撑', category: 'chest', muscleGroups: ['胸大肌', '三角肌', '肱三头肌'], equipment: 'bodyweight' },
  { id: 'diamond_pushup', name: '钻石俯卧撑', category: 'chest', muscleGroups: ['胸大肌内侧', '肱三头肌'], equipment: 'bodyweight' },
  { id: 'chest_dip', name: '双杠臂屈伸', category: 'chest', muscleGroups: ['胸大肌下束', '肱三头肌'], equipment: 'bodyweight' },
  { id: 'machine_chest_press', name: '坐姿推胸', category: 'chest', muscleGroups: ['胸大肌'], equipment: 'machine' },
  { id: 'pec_deck', name: '蝴蝶机夹胸', category: 'chest', muscleGroups: ['胸大肌'], equipment: 'machine' },
  // ===== 背部 =====
  { id: 'deadlift', name: '硬拉', category: 'back', muscleGroups: ['竖脊肌', '腘绳肌', '臀大肌'], equipment: 'barbell' },
  { id: 'barbell_row', name: '俯身杠铃划船', category: 'back', muscleGroups: ['背阔肌', '斜方肌'], equipment: 'barbell' },
  { id: 'dumbbell_row', name: '单臂哑铃划船', category: 'back', muscleGroups: ['背阔肌', '菱形肌'], equipment: 'dumbbell' },
  { id: 'pullup', name: '引体向上', category: 'back', muscleGroups: ['背阔肌', '肱二头肌'], equipment: 'bodyweight' },
  { id: 'chinup', name: '反握引体向上', category: 'back', muscleGroups: ['背阔肌', '肱二头肌'], equipment: 'bodyweight' },
  { id: 'lat_pulldown', name: '高位下拉', category: 'back', muscleGroups: ['背阔肌'], equipment: 'cable' },
  { id: 'seated_row', name: '坐姿划船', category: 'back', muscleGroups: ['背阔肌', '菱形肌'], equipment: 'cable' },
  { id: 't_bar_row', name: 'T杠划船', category: 'back', muscleGroups: ['背阔肌', '斜方肌'], equipment: 'barbell' },
  { id: 'hyperextension', name: '山羊挺身', category: 'back', muscleGroups: ['竖脊肌', '臀大肌'], equipment: 'bodyweight' },
  { id: 'straight_arm_pulldown', name: '直臂下压', category: 'back', muscleGroups: ['背阔肌'], equipment: 'cable' },
  // ===== 肩部 =====
  { id: 'overhead_press', name: '杠铃推举', category: 'shoulders', muscleGroups: ['三角肌前中束', '肱三头肌'], equipment: 'barbell' },
  { id: 'dumbbell_press', name: '哑铃推举', category: 'shoulders', muscleGroups: ['三角肌前中束'], equipment: 'dumbbell' },
  { id: 'lateral_raise', name: '侧平举', category: 'shoulders', muscleGroups: ['三角肌中束'], equipment: 'dumbbell' },
  { id: 'front_raise', name: '前平举', category: 'shoulders', muscleGroups: ['三角肌前束'], equipment: 'dumbbell' },
  { id: 'reverse_fly', name: '反向飞鸟', category: 'shoulders', muscleGroups: ['三角肌后束', '菱形肌'], equipment: 'dumbbell' },
  { id: 'face_pull', name: '面拉', category: 'shoulders', muscleGroups: ['三角肌后束', '冈下肌'], equipment: 'cable' },
  { id: 'arnold_press', name: '阿诺德推举', category: 'shoulders', muscleGroups: ['三角肌前中束'], equipment: 'dumbbell' },
  { id: 'upright_row', name: '直立划船', category: 'shoulders', muscleGroups: ['三角肌', '斜方肌'], equipment: 'barbell' },
  { id: 'shrug', name: '耸肩', category: 'shoulders', muscleGroups: ['斜方肌上束'], equipment: 'dumbbell' },
  // ===== 手臂 =====
  { id: 'barbell_curl', name: '杠铃弯举', category: 'arms', muscleGroups: ['肱二头肌'], equipment: 'barbell' },
  { id: 'bicep_curl', name: '哑铃弯举', category: 'arms', muscleGroups: ['肱二头肌'], equipment: 'dumbbell' },
  { id: 'hammer_curl', name: '锤式弯举', category: 'arms', muscleGroups: ['肱肌', '肱二头肌'], equipment: 'dumbbell' },
  { id: 'concentration_curl', name: '集中弯举', category: 'arms', muscleGroups: ['肱二头肌'], equipment: 'dumbbell' },
  { id: 'preacher_curl', name: '牧师椅弯举', category: 'arms', muscleGroups: ['肱二头肌'], equipment: 'barbell' },
  { id: 'tricep_pushdown', name: '绳索下压', category: 'arms', muscleGroups: ['肱三头肌'], equipment: 'cable' },
  { id: 'overhead_tricep', name: '颈后臂屈伸', category: 'arms', muscleGroups: ['肱三头肌'], equipment: 'dumbbell' },
  { id: 'skull_crusher', name: '仰卧臂屈伸', category: 'arms', muscleGroups: ['肱三头肌'], equipment: 'barbell' },
  { id: 'tricep_dip', name: '凳上臂屈伸', category: 'arms', muscleGroups: ['肱三头肌'], equipment: 'bodyweight' },
  { id: 'wrist_curl', name: '腕弯举', category: 'arms', muscleGroups: ['前臂屈肌'], equipment: 'dumbbell' },
  // ===== 核心 =====
  { id: 'plank', name: '平板支撑', category: 'core', muscleGroups: ['腹横肌', '腹直肌'], equipment: 'bodyweight' },
  { id: 'side_plank', name: '侧平板支撑', category: 'core', muscleGroups: ['腹斜肌', '腹横肌'], equipment: 'bodyweight' },
  { id: 'crunch', name: '卷腹', category: 'core', muscleGroups: ['腹直肌'], equipment: 'bodyweight' },
  { id: 'reverse_crunch', name: '反向卷腹', category: 'core', muscleGroups: ['下腹'], equipment: 'bodyweight' },
  { id: 'leg_raise', name: '悬挂举腿', category: 'core', muscleGroups: ['下腹', '髂腰肌'], equipment: 'bodyweight' },
  { id: 'lying_leg_raise', name: '仰卧抬腿', category: 'core', muscleGroups: ['下腹'], equipment: 'bodyweight' },
  { id: 'russian_twist', name: '俄罗斯转体', category: 'core', muscleGroups: ['腹外斜肌'], equipment: 'bodyweight' },
  { id: 'mountain_climber', name: '登山者', category: 'core', muscleGroups: ['腹直肌', '髂腰肌'], equipment: 'bodyweight' },
  { id: 'bicycle_crunch', name: '自行车卷腹', category: 'core', muscleGroups: ['腹直肌', '腹斜肌'], equipment: 'bodyweight' },
  { id: 'ab_wheel', name: '健腹轮', category: 'core', muscleGroups: ['腹直肌', '腹横肌'], equipment: 'bodyweight' },
  { id: 'cable_crunch', name: '绳索卷腹', category: 'core', muscleGroups: ['腹直肌'], equipment: 'cable' },
  // ===== 腿部 =====
  { id: 'squat', name: '深蹲', category: 'legs', muscleGroups: ['股四头肌', '臀大肌', '腘绳肌'], equipment: 'barbell' },
  { id: 'front_squat', name: '前蹲', category: 'legs', muscleGroups: ['股四头肌', '臀大肌'], equipment: 'barbell' },
  { id: 'goblet_squat', name: '高脚杯深蹲', category: 'legs', muscleGroups: ['股四头肌', '臀大肌'], equipment: 'dumbbell' },
  { id: 'leg_press', name: '腿举', category: 'legs', muscleGroups: ['股四头肌'], equipment: 'machine' },
  { id: 'hack_squat', name: '哈克深蹲', category: 'legs', muscleGroups: ['股四头肌'], equipment: 'machine' },
  { id: 'lunges', name: '弓步蹲', category: 'legs', muscleGroups: ['股四头肌', '臀大肌'], equipment: 'bodyweight' },
  { id: 'bulgarian_split', name: '保加利亚分腿蹲', category: 'legs', muscleGroups: ['股四头肌', '臀大肌'], equipment: 'dumbbell' },
  { id: 'leg_extension', name: '腿屈伸', category: 'legs', muscleGroups: ['股四头肌'], equipment: 'machine' },
  { id: 'leg_curl', name: '腿弯举', category: 'legs', muscleGroups: ['腘绳肌'], equipment: 'machine' },
  { id: 'romanian_deadlift', name: '罗马尼亚硬拉', category: 'legs', muscleGroups: ['腘绳肌', '臀大肌'], equipment: 'barbell' },
  { id: 'hip_thrust', name: '臀推', category: 'legs', muscleGroups: ['臀大肌', '腘绳肌'], equipment: 'barbell' },
  { id: 'calf_raise', name: '站姿提踵', category: 'legs', muscleGroups: ['腓肠肌', '比目鱼肌'], equipment: 'machine' },
  { id: 'seated_calf_raise', name: '坐姿提踵', category: 'legs', muscleGroups: ['比目鱼肌'], equipment: 'machine' },
  { id: 'hip_abductor', name: '髋外展', category: 'legs', muscleGroups: ['臀中肌'], equipment: 'machine' },
  // ===== 有氧 =====
  { id: 'running', name: '跑步', category: 'cardio', muscleGroups: ['全身'], equipment: 'cardio' },
  { id: 'treadmill', name: '跑步机', category: 'cardio', muscleGroups: ['全身'], equipment: 'cardio' },
  { id: 'cycling', name: '动感单车', category: 'cardio', muscleGroups: ['腿部', '心肺'], equipment: 'cardio' },
  { id: 'swimming', name: '游泳', category: 'cardio', muscleGroups: ['全身'], equipment: 'cardio' },
  { id: 'jump_rope', name: '跳绳', category: 'cardio', muscleGroups: ['全身'], equipment: 'cardio' },
  { id: 'rowing', name: '划船机', category: 'cardio', muscleGroups: ['背部', '腿部', '心肺'], equipment: 'cardio' },
  { id: 'stair_climber', name: '爬楼机', category: 'cardio', muscleGroups: ['腿部', '心肺'], equipment: 'cardio' },
  { id: 'elliptical', name: '椭圆机', category: 'cardio', muscleGroups: ['全身', '心肺'], equipment: 'cardio' },
  { id: 'hiit', name: 'HIIT训练', category: 'cardio', muscleGroups: ['全身'], equipment: 'bodyweight' },
  { id: 'burpee', name: '波比跳', category: 'cardio', muscleGroups: ['全身'], equipment: 'bodyweight' },
  { id: 'jumping_jack', name: '开合跳', category: 'cardio', muscleGroups: ['全身'], equipment: 'bodyweight' },
  { id: 'walking', name: '快走', category: 'cardio', muscleGroups: ['腿部', '心肺'], equipment: 'cardio' },
]

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  chest: '胸部',
  back: '背部',
  shoulders: '肩部',
  arms: '手臂',
  core: '核心',
  legs: '腿部',
  cardio: '有氧',
  full_body: '全身',
}

export const CATEGORY_COLORS: Record<ExerciseCategory, string> = {
  chest: 'hsl(142 76% 50%)',
  back: 'hsl(195 80% 50%)',
  shoulders: 'hsl(270 70% 62%)',
  arms: 'hsl(30 95% 58%)',
  core: 'hsl(50 95% 55%)',
  legs: 'hsl(0 72% 58%)',
  cardio: 'hsl(320 70% 60%)',
  full_body: 'hsl(160 60% 50%)',
}

export const MEAL_LABELS: Record<string, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
}

export const MOOD_LABELS: Record<string, string> = {
  great: '状态极佳',
  good: '状态不错',
  ok: '一般',
  tired: '有些疲惫',
}

// Common food items for quick selection
export const COMMON_FOODS = [
  // 主食类
  { name: '白米饭 200g', calories: 260, protein: 5, carbs: 57, fat: 0.4 },
  { name: '糙米饭 200g', calories: 218, protein: 5, carbs: 45, fat: 1.6 },
  { name: '全麦面包 2片', calories: 160, protein: 8, carbs: 28, fat: 2.5 },
  { name: '白面包 2片', calories: 140, protein: 4.5, carbs: 26, fat: 1.5 },
  { name: '馒头 1个', calories: 220, protein: 7, carbs: 47, fat: 1 },
  { name: '面条(熟) 200g', calories: 280, protein: 8, carbs: 58, fat: 1.5 },
  { name: '红薯 200g', calories: 172, protein: 3, carbs: 40, fat: 0.2 },
  { name: '玉米 1根', calories: 150, protein: 5, carbs: 32, fat: 2.5 },
  { name: '燕麦 50g', calories: 190, protein: 6.5, carbs: 33, fat: 3.5 },
  // 肉蛋类
  { name: '鸡胸肉 100g', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: '鸡腿肉 100g', calories: 209, protein: 26, carbs: 0, fat: 11 },
  { name: '牛肉(瘦) 100g', calories: 250, protein: 26, carbs: 0, fat: 15 },
  { name: '猪里脊 100g', calories: 143, protein: 21, carbs: 1.5, fat: 6 },
  { name: '三文鱼 100g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: '虾仁 100g', calories: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { name: '鸡蛋 1个', calories: 78, protein: 6, carbs: 0.6, fat: 5 },
  { name: '蛋白 1个', calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1 },
  // 蔬菜类
  { name: '西兰花 100g', calories: 35, protein: 2.4, carbs: 7, fat: 0.4 },
  { name: '菠菜 100g', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: '番茄 1个', calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2 },
  { name: '黄瓜 1根', calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { name: '胡萝卜 100g', calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
  { name: '生菜 100g', calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2 },
  { name: '青椒 1个', calories: 24, protein: 1, carbs: 5.3, fat: 0.2 },
  { name: '芦笋 100g', calories: 20, protein: 2.2, carbs: 3.9, fat: 0.1 },
  { name: '蘑菇 100g', calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3 },
  { name: '豆腐 100g', calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  // 水果类
  { name: '苹果 1个', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { name: '香蕉 1根', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { name: '橙子 1个', calories: 62, protein: 1.2, carbs: 15, fat: 0.2 },
  { name: '葡萄 100g', calories: 69, protein: 0.7, carbs: 18, fat: 0.2 },
  // 乳制品/坚果/补剂
  { name: '全脂牛奶 250ml', calories: 155, protein: 8, carbs: 12, fat: 8 },
  { name: '脱脂牛奶 250ml', calories: 90, protein: 8.5, carbs: 12, fat: 0.5 },
  { name: '希腊酸奶 150g', calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { name: '花生酱 30g', calories: 188, protein: 8, carbs: 6, fat: 16 },
  { name: '杏仁 30g', calories: 170, protein: 6, carbs: 6, fat: 15 },
  { name: '核桃 30g', calories: 196, protein: 4.6, carbs: 4, fat: 20 },
  { name: '蛋白粉 30g', calories: 120, protein: 24, carbs: 3, fat: 1 },
]
