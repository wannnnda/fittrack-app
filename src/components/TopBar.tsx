import { useLocation } from 'react-router-dom'

const TITLES: Record<string, string> = {
  '/': 'FitTrack',
  '/workout': '训练记录',
  '/diet': '饮食记录',
  '/weight': '体重追踪',
  '/profile': '个人资料',
}

export default function TopBar() {
  const location = useLocation()
  const title = TITLES[location.pathname] || 'FitTrack'

  return (
    <div className="sticky top-0 z-20 px-4 pt-4 pb-2"
      style={{ background: 'hsl(220 20% 6% / 0.9)', backdropFilter: 'blur(12px)' }}>
      <h1 className={`font-bold ${title === 'FitTrack' ? 'text-gradient text-2xl' : 'text-[hsl(210_20%_95%)] text-lg'}`}>
        {title}
      </h1>
    </div>
  )
}
