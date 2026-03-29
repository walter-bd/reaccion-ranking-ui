import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { MunicipioPage } from './pages/MunicipioPage'
import { RankingPage } from './pages/RankingPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<RankingPage />} />
        <Route path="/municipio/:slug" element={<MunicipioPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
