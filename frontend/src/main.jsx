import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import TeacherHome from './pages/TeacherHome.jsx'
import AttendancePage from './pages/AttendancePage.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/enseignant" element={<TeacherHome />} />
        <Route path="/appel" element={<AttendancePage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
