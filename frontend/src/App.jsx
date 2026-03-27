import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage   from './pages/HomePage'
import VideoPage  from './pages/VideoPage'
import ResultPage from './pages/ResultPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"       element={<HomePage />} />
        <Route path="/video"  element={<VideoPage />} />
        <Route path="/result" element={<ResultPage />} />
      </Routes>
    </BrowserRouter>
  )
}