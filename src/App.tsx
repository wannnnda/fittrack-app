import { BrowserRouter, Routes, Route } from 'react-router-dom'
import TopBar from '@/components/TopBar'
import BottomNav from '@/components/BottomNav'
import Dashboard from '@/pages/Dashboard'
import WorkoutPage from '@/pages/WorkoutPage'
import DietPage from '@/pages/DietPage'
import WeightPage from '@/pages/WeightPage'
import ProfilePage from '@/pages/ProfilePage'

function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-background">
        <TopBar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workout" element={<WorkoutPage />} />
            <Route path="/diet" element={<DietPage />} />
            <Route path="/weight" element={<WeightPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}

export default App
