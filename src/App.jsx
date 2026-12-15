import { Route, Routes } from 'react-router-dom'
import Hero from './pages/Hero.jsx'
import World from './pages/World.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Hero />} />
      <Route path="/world" element={<World />} />
    </Routes>
  )
}
