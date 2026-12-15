import { Route, Routes } from 'react-router-dom'
import Hub from './hub/Hub.jsx'
import Hero from './pages/Hero.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Hero />} />
      <Route path="/world" element={<Hub />} />
    </Routes>
  )
}
