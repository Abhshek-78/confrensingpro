import './App.css'
import Landing from './pages/Landing'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from './contexts/Authcontex.jsx';
const Authentication = lazy(() => import('./pages/Authentication.jsx'));
const VideoMeet = lazy(() => import('./pages/VideoMeet.jsx'));
const History = lazy(() => import('./pages/History.jsx'));

function App() {
  

  return (
    <BrowserRouter>
    <AuthProvider>
      <Suspense fallback={<p role="status">Loading page...</p>}>
      <Routes>

        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Authentication />}/>
        <Route path="/history" element={<History />}/>
        <Route path="/:url" element={<VideoMeet />}/>
             
        
      </Routes>
      </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
