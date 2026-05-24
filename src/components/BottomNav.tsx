import { useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Dumbbell, Utensils, Scale, User } from 'lucide-react'
import { useActiveWorkout } from '@/hooks/useStorage'

const NAV_ITEMS = [
  { path: '/', label: '概览', icon: LayoutDashboard },
  { path: '/workout', label: '训练', icon: Dumbbell },
  { path: '/diet', label: '饮食', icon: Utensils },
  { path: '/weight', label: '体重', icon: Scale },
  { path: '/profile', label: '我的', icon: User },
]

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { active } = useActiveWorkout()

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] safe-bottom z-30">
      <div className="mx-3 mb-3 rounded-2xl overflow-hidden"
        style={{ background: 'hsl(220 18% 9% / 0.95)', backdropFilter: 'blur(20px)', border: '1px solid hsl(220 14% 18%)' }}>
        <div className="flex items-center justify-around px-1 py-2">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path
            const isWorkout = path === '/workout'
            return (
              <button key={path} onClick={() => navigate(path)}
                className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all relative"
                style={isActive ? { background: 'hsl(142 76% 50% / 0.12)' } : {}}>
                <div className="relative">
                  <Icon size={22}
                    style={{ color: isActive ? 'hsl(142 76% 50%)' : 'hsl(215 12% 50%)' }}
                    strokeWidth={isActive ? 2.5 : 1.8} />
                  {isWorkout && active && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[hsl(142_76%_50%)] animate-pulse" />
                  )}
                </div>
                <span className="text-[10px] font-medium leading-none"
                  style={{ color: isActive ? 'hsl(142 76% 50%)' : 'hsl(215 12% 50%)' }}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
